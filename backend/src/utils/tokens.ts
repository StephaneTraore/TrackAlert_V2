import jwt from 'jsonwebtoken';
import type { IUser } from '../models/user.model';

const ACCESS_EXPIRES_IN = '1h';
const REFRESH_EXPIRES_IN = '24h';

type TokenType = 'access' | 'refresh';

// Lu à chaque appel : le fichier .env est chargé après les imports
const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET est manquant dans le fichier .env');
  }
  return secret;
};

// Le type empêche d'utiliser un refresh token comme jeton d'accès, et inversement
const verify = (token: string, type: TokenType): { userId: string } => {
  const payload = jwt.verify(token, getSecret());
  if (typeof payload === 'string' || payload.type !== type) {
    throw new jwt.JsonWebTokenError('Invalid token type');
  }
  return { userId: payload.userId };
};

export const signAccessToken = (user: IUser): string =>
  jwt.sign(
    { userId: user._id, role: user.role, matricule: user.matricule, type: 'access' },
    getSecret(),
    { expiresIn: ACCESS_EXPIRES_IN }
  );

export const signRefreshToken = (user: IUser): string =>
  jwt.sign({ userId: user._id, type: 'refresh' }, getSecret(), { expiresIn: REFRESH_EXPIRES_IN });

export const verifyAccessToken = (token: string) => verify(token, 'access');
export const verifyRefreshToken = (token: string) => verify(token, 'refresh');
