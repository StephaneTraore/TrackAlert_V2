import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { TheftReport, Notification } from '../models';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Get all reports
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const userId = authReq.user?._id;
    const userRole = authReq.user?.role;

    let query = {};
    // Si c'est un citoyen, ne montrer que ses signalements
    if (userRole === 'citizen') {
      query = { userId };
    }

    const reports = await TheftReport.find(query)
      .populate('userId', 'displayName email phone')
      .populate('assignedTo', 'displayName email phone grade unite commissariat')
      .sort('-createdAt');
    res.json(reports);
  } catch (error) {
    next(error);
  }
});

// Get a specific report
router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await TheftReport.findById(req.params.id)
      .populate('userId', 'displayName email phone')
      .populate('assignedTo', 'displayName email');
    if (!report) {
      throw new AppError(404, 'Report not found');
    }
    res.json(report);
  } catch (error) {
    next(error);
  }
});

// Create a new report
router.post('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const reportData = {
      ...req.body,
      userId: authReq.user._id,
      status: 'pending'
    };

    const report = await TheftReport.create(reportData);
    res.status(201).json(report);
  } catch (error) {
    next(error);
  }
});

// Fonction pour traduire les statuts en français
const translateStatus = (status: string, toFrench: boolean = true): string => {
  const statusMap: { [key: string]: string } = {
    'pending': 'en attente',
    'en_cours': 'en cours',
    'retrouve': 'retrouvé',
    'clos': 'clos',
    'investigating': 'en cours d\'investigation'
  };

  const reverseMap: { [key: string]: string } = {
    'en attente': 'pending',
    'en cours': 'en_cours',
    'retrouvé': 'retrouve',
    'clos': 'clos',
    'en cours d\'investigation': 'investigating'
  };

  return toFrench ? statusMap[status] || status : reverseMap[status] || status;
};

// Update report status
router.patch('/:id/status', authenticate, authorize('police'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    // Convertir le statut en anglais pour la base de données
    const dbStatus = translateStatus(status, false);
    
    const report = await TheftReport.findByIdAndUpdate(
      req.params.id,
      { status: dbStatus },
      { new: true }
    );

    if (!report) {
      throw new AppError(404, 'Report not found');
    }

    // Create notification for the report owner
    await Notification.create({
      userId: report.userId,
      type: 'status_update',
      title: 'Mise à jour du statut',
      message: `Le statut de votre signalement #${report.reportId} a été mis à jour à "${status}"`,
      relatedToId: report._id
    });

    // Convertir le statut en français pour la réponse
    const responseReport = {
      ...report.toObject(),
      status: translateStatus(report.status)
    };

    res.json(responseReport);
  } catch (error) {
    next(error);
  }
});

// Assign report to police officer
router.patch('/:id/assign', authenticate, authorize('police'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const report = await TheftReport.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: authReq.user._id,
        status: 'investigating'
      },
      { new: true }
    );

    if (!report) {
      throw new AppError(404, 'Report not found');
    }

    // Create notification for the report owner
    await Notification.create({
      userId: report.userId,
      type: 'status_update',
      title: 'Mise à jour du statut',
      message: `Le statut de votre signalement #${report.reportId} a été mis à jour à "${translateStatus('investigating')}"`,
      relatedToId: report._id
    });

    // Convertir le statut en français pour la réponse
    const responseReport = {
      ...report.toObject(),
      status: translateStatus(report.status)
    };

    res.json(responseReport);
  } catch (error) {
    next(error);
  }
});

// Add notes to a report
router.post('/:id/notes', authenticate, authorize('police'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const { note } = req.body;
    const report = await TheftReport.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          notes: {
            content: note,
            userId: authReq.user._id,
            createdAt: new Date()
          }
        }
      },
      { new: true }
    );

    if (!report) {
      throw new AppError(404, 'Report not found');
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
});

// Update report priority
router.patch('/:id/priority', authenticate, authorize('police'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { priority } = req.body;
    const report = await TheftReport.findByIdAndUpdate(
      req.params.id,
      { priority },
      { new: true }
    );

    if (!report) {
      throw new AppError(404, 'Report not found');
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
});

// Get reports overview statistics
router.get('/stats/overview', authenticate, authorize('police'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await TheftReport.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// Search reports
router.get('/search', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { query } = req.query;
    const reports = await TheftReport.find({
      $or: [
        { 'vehicle.make': { $regex: query, $options: 'i' } },
        { 'vehicle.model': { $regex: query, $options: 'i' } },
        { 'vehicle.licensePlate': { $regex: query, $options: 'i' } }
      ]
    }).sort('-createdAt');
    res.json(reports);
  } catch (error) {
    next(error);
  }
});

export default router;