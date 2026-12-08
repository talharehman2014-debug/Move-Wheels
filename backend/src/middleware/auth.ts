import type { NextFunction, Response } from 'express';
import { adminAuth } from '../lib/firebaseAdmin.ts';
import { getAccountById, verifySessionToken } from '../services/authStoreService.ts';
import type { AuthRequest } from '../types/api.ts';

const BOOTSTRAP_ADMIN_EMAIL = 'talharehman2014@gmail.com';

async function resolveActorFromToken(token: string) {
  if (token.startsWith('mw.')) {
    const session = verifySessionToken(token);
    if (!session) {
      const err = new Error('Invalid or expired session token.');
      (err as any).statusCode = 401;
      (err as any).code = 'INVALID_TOKEN';
      throw err;
    }
    const freshAccount = getAccountById(session.sub);
    if (!freshAccount) {
      const err = new Error('Account no longer exists.');
      (err as any).statusCode = 401;
      (err as any).code = 'ACCOUNT_NOT_FOUND';
      throw err;
    }
    if (freshAccount.disabled) {
      const err = new Error('Your username and password have been disabled by the administrator.');
      (err as any).statusCode = 403;
      (err as any).code = 'ACCOUNT_DISABLED';
      throw err;
    }
    return {
      uid: freshAccount.id,
      email: freshAccount.email,
      email_verified: true,
      name: freshAccount.displayName,
      username: freshAccount.username,
      role: freshAccount.role,
      authSource: 'credentials' as const,
      canPostAds: freshAccount.canPostAds,
    };
  }

  const decoded = await adminAuth.verifyIdToken(token);
  const isBootstrap = Boolean(decoded.email_verified && decoded.email === BOOTSTRAP_ADMIN_EMAIL);
  return {
    ...decoded,
    uid: decoded.uid,
    role: isBootstrap ? ('super_admin' as const) : undefined,
    authSource: 'firebase' as const,
    canPostAds: true,
  };
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing or malformed Authorization Bearer token.',
      },
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication token is empty.',
      },
    });
    return;
  }

  try {
    req.user = await resolveActorFromToken(token);
    next();
  } catch (err: any) {
    const status = err?.statusCode || 401;
    res.status(status).json({
      success: false,
      error: {
        code: err?.code || 'INVALID_TOKEN',
        message: err?.message || 'Invalid or expired authentication token.',
      },
    });
  }
}

export async function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        req.user = await resolveActorFromToken(token);
      } catch {
        // Proceed unauthenticated if token is invalid on optional routes
      }
    }
  }
  next();
}

export function isActorAdmin(actor?: AuthRequest['user']): boolean {
  if (!actor) return false;
  if (actor.role === 'admin' || actor.role === 'super_admin') return true;
  if (actor.email_verified && actor.email === BOOTSTRAP_ADMIN_EMAIL) return true;
  return false;
}

export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Administrator authentication required.',
      },
    });
    return;
  }

  if (!isActorAdmin(req.user)) {
    res.status(403).json({
      success: false,
      error: {
        code: 'ADMIN_REQUIRED',
        message: 'Only authorized administrators can perform this action.',
      },
    });
    return;
  }

  next();
}
