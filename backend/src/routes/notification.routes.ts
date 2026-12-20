import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { Notification } from '../models';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Get all notifications for the authenticated user
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const notifications = await Notification.find({ userId: authReq.user._id })
      .sort('-createdAt');
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

// Get unread notifications count
router.get('/unread/count', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const count = await Notification.countDocuments({
      userId: authReq.user._id,
      read: false
    });
    res.json({ count });
  } catch (error) {
    next(error);
  }
});

// Mark notification as read
router.put('/:id/read', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: authReq.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      throw new AppError(404, 'Notification not found');
    }

    res.json(notification);
  } catch (error) {
    next(error);
  }
});

// Mark all notifications as read
router.put('/read-all', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    await Notification.updateMany(
      { userId: authReq.user._id, read: false },
      { read: true }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
});

// Delete a notification
router.delete('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: authReq.user._id
    });

    if (!notification) {
      throw new AppError(404, 'Notification not found');
    }

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    next(error);
  }
});

// Delete all read notifications
router.delete('/clear/read', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    await Notification.deleteMany({
      userId: authReq.user._id,
      read: true
    });
    res.json({ message: 'All read notifications deleted' });
  } catch (error) {
    next(error);
  }
});

// Get notifications by type
router.get('/type/:type', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const notifications = await Notification.find({
      userId: authReq.user._id,
      type: req.params.type
    }).sort('-createdAt');
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

export default router;