import type { Request } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthenticatedActor extends Partial<DecodedIdToken> {
  uid: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  username?: string;
  role?: 'buyer' | 'seller' | 'dealer' | 'admin' | 'super_admin';
  authSource?: 'firebase' | 'credentials';
  canPostAds?: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedActor;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
