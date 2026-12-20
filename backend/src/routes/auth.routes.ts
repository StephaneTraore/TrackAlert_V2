import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { User } from '../models';
import { AppError } from '../middleware/errorHandler';
import admin from '../config/firebase';
import { logger } from '../utils/logger';
import { Error } from 'mongoose';
import bcrypt from 'bcrypt';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens';

const router = Router();

// Login route
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, role } = req.body;
    logger.info(`Tentative de connexion avec le rôle: ${role}`);

    if (!token || !role) {
      throw new AppError(400, 'Token and role are required');
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    logger.info(`Token décodé pour l'utilisateur: ${decodedToken.uid}`);
    
    let user = await User.findOne({ firebaseUid: decodedToken.uid });

    if (!user) {
      // Create new user if not exists
      const userData = {
        firebaseUid: decodedToken.uid,
        email: decodedToken.email,
        displayName: decodedToken.name || decodedToken.email?.split('@')[0],
        firstName: decodedToken.name?.split(' ')[0] || decodedToken.email?.split('@')[0],
        lastName: decodedToken.name?.split(' ').slice(1).join(' ') || decodedToken.email?.split('@')[0],
        photoURL: decodedToken.picture || '',
        role,
        status: role === 'citizen' || role === 'admin' ? 'approved' : 'pending'
      };
      
      logger.info(`Création d'un nouvel utilisateur:`, userData);
      
      try {
        user = await User.create(userData);
        logger.info(`Utilisateur créé avec succès: ${user._id}`);
      } catch (error) {
        if (error instanceof Error) {
          logger.error('Erreur lors de la création de l\'utilisateur:', error);
          throw new AppError(500, `Erreur lors de la création de l'utilisateur: ${error.message}`);
        }
        throw error;
      }
    }

    if (user.role !== role) {
      throw new AppError(403, 'Invalid role for this user');
    }

    if (role === 'police' && user.status !== 'approved') {
      throw new AppError(403, 'Account pending approval');
    }

    res.json({
      user,
      token
    });
  } catch (error) {
    logger.error('Erreur dans la route /login:', error);
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  res.json(authReq.user);
});

// Update user profile
router.put('/profile', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const { displayName, photoURL } = req.body;
    const user = await User.findByIdAndUpdate(
      authReq.user._id,
      { displayName, photoURL },
      { new: true }
    );
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Admin routes
router.get('/police-accounts', authenticate, authorize('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const accounts = await User.find({ role: 'police' }).sort('-createdAt');
    res.json(accounts);
  } catch (error) {
    next(error);
  }
});

router.post('/approve', authenticate, authorize('admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, approved } = req.body;
    const user = await User.findOneAndUpdate(
      { email },
      { status: approved ? 'approved' : 'rejected' },
      { new: true }
    );

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Police signup route
router.post('/signup', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      matricule,
      firstName,
      lastName,
      email,
      phone,
      grade,
      unite,
      commissariat,
      justification,
      password
    } = req.body;

    logger.info(`Tentative d'inscription d'un policier: ${email}`);

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ 
      $or: [
        { email },
        { matricule }
      ]
    });

    if (existingUser) {
      throw new AppError(400, 'Un utilisateur avec cet email ou ce matricule existe déjà');
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer le nouvel utilisateur avec uniquement les champs nécessaires
    const userData = {
      matricule,
      firstName,
      lastName,
      email,
      phone,
      grade,
      unite,
      commissariat,
      justification,
      password: hashedPassword,
      role: 'police',
      status: 'pending',
      displayName: `${firstName} ${lastName}`
    } as const;

    const user = await User.create(userData);
    logger.info(`Compte policier créé avec succès: ${user._id}`);

    res.status(201).json({
      message: 'Demande d\'inscription envoyée avec succès',
      user: {
        _id: user._id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    logger.error('Erreur lors de la création du compte:', error);
    next(error);
  }
});

// Police login route
router.post('/police/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { matricule, password } = req.body;
    logger.info(`Tentative de connexion policier avec matricule: ${matricule}`);

    if (!matricule || !password) {
      throw new AppError(400, 'Matricule et mot de passe requis');
    }

    const user = await User.findOne({ matricule, role: 'police' });

    if (!user) {
      throw new AppError(401, 'Matricule ou mot de passe incorrect');
    }

    if (user.status !== 'approved') {
      throw new AppError(403, 'Votre compte est en attente d\'approbation');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password!);
    if (!isPasswordValid) {
      throw new AppError(401, 'Matricule ou mot de passe incorrect');
    }

    // Jeton d'accès (1h) et jeton de rafraîchissement (24h)
    const token = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    res.json({
      message: 'Connexion réussie',
      token,
      refreshToken,
      user: {
        _id: user._id,
        email: user.email,
        displayName: `${user.firstName} ${user.lastName}`,
        role: user.role,
        status: user.status,
        matricule: user.matricule,
        grade: user.grade,
        unite: user.unite,
        commissariat: user.commissariat
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get list of approved police agents
router.get('/police-agents', authenticate, authorize('police'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agents = await User.find({ 
      role: 'police',
      status: 'approved'
    }).select('_id firstName lastName grade unite commissariat');
    
    res.json(agents);
  } catch (error) {
    next(error);
  }
});

// Renouveler le jeton d'accès (1h) avec le refresh token (24h).
// Pas de middleware authenticate : le jeton d'accès est justement expiré ici.
router.post('/refresh-token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError(401, 'Refresh token manquant');
    }

    let userId: string;
    try {
      ({ userId } = verifyRefreshToken(refreshToken));
    } catch {
      throw new AppError(401, 'Session expirée, veuillez vous reconnecter');
    }

    // Un compte supprimé ou rejeté entre-temps ne peut plus renouveler sa session
    const user = await User.findById(userId);
    if (!user || user.status !== 'approved') {
      throw new AppError(401, 'Session expirée, veuillez vous reconnecter');
    }

    res.json({ token: signAccessToken(user) });
  } catch (error) {
    next(error);
  }
});

export default router;