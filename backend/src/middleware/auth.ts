import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import admin from '../config/firebase';
import { User } from '../models';
import { IUser } from '../models/user.model';
import { verifyAccessToken } from '../utils/tokens';

export interface AuthRequest extends Request {
  user: IUser;
  token?: string;
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];

    if (!token) {
      throw new AppError(401, 'No token provided');
    }

    try {
      // Essayer d'abord de vérifier le token Firebase
    const decodedToken = await admin.auth().verifyIdToken(token);
    const user = await User.findOne({ firebaseUid: decodedToken.uid });

    if (!user) {
      throw new AppError(401, 'User not found');
    }

    (req as AuthRequest).user = user;
    (req as AuthRequest).token = token;
    next();
    } catch (firebaseError) {
      // Si le token Firebase échoue, essayer le JWT
      try {
        const decoded = verifyAccessToken(token);
        const user = await User.findById(decoded.userId);
        
        if (!user) {
          throw new AppError(401, 'User not found');
        }

        (req as AuthRequest).user = user;
        (req as AuthRequest).token = token;
        next();
      } catch (jwtError) {
        throw new AppError(401, 'Invalid or expired token');
      }
    }
  } catch (error) {
    next(new AppError(401, 'Invalid or expired token'));
  }
};

export const authorize = (...roles: ('admin' | 'police' | 'citizen')[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthRequest;
    if (!authReq.user) {
      return next(new AppError(401, 'Not authenticated'));
    }

    if (!roles.includes(authReq.user.role)) {
      return next(new AppError(403, 'Not authorized'));
    }

    next();
  };
};