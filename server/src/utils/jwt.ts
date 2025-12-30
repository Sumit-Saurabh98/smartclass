import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

export interface JWTPayload {
  id: string;
  role: 'student' | 'teacher';
}

export const generateAccessToken = (userId: Types.ObjectId | string, role: 'student' | 'teacher'): string => {
  const payload: JWTPayload = {
    id: userId.toString(),
    role
  };

  const secret = process.env['ACCESS_TOKEN_SECRET'];
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET environment variable is not defined');
  }

  return jwt.sign(payload, secret, { expiresIn: '15m' });
};

export const generateRefreshToken = (userId: Types.ObjectId | string): string => {
  const payload = {
    id: userId.toString()
  };

  const secret = process.env['REFRESH_TOKEN_SECRET'];
  if (!secret) {
    throw new Error('REFRESH_TOKEN_SECRET environment variable is not defined');
  }

  return jwt.sign(payload, secret, { expiresIn: '7d' });
};

export const verifyAccessToken = (token: string): JWTPayload => {
  const secret = process.env['ACCESS_TOKEN_SECRET'];
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET environment variable is not defined');
  }

  try {
    return jwt.verify(token, secret) as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired access token');
  }
};

export const verifyRefreshToken = (token: string): { id: string } => {
  const secret = process.env['REFRESH_TOKEN_SECRET'];
  if (!secret) {
    throw new Error('REFRESH_TOKEN_SECRET environment variable is not defined');
  }

  try {
    return jwt.verify(token, secret) as { id: string };
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};
