import type { NextFunction, Response } from 'express';
import { dispatchTransactionalEmail } from '../integrations/email.ts';
import type { AuthRequest } from '../types/api.ts';

export function getAuthStatus(req: AuthRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Not authenticated.' },
    });
    return;
  }

  res.json({
    success: true,
    data: {
      uid: req.user.uid,
      email: req.user.email || null,
      emailVerified: Boolean(req.user.email_verified),
      name: req.user.name || null,
    },
  });
}

export async function sendEmailNotification(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.uid) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
      return;
    }

    const { type, recipientEmail, recipientName, subject, message } = req.body;
    const text = [
      `Assalam-o-Alaikum ${recipientName},`,
      '',
      message,
      '',
      `Event: ${type}`,
      'Move Wheels Pakistan — Automotive Marketplace',
    ].join('\n');

    const result = await dispatchTransactionalEmail({
      to: recipientEmail,
      subject: `[Move Wheels] ${subject}`,
      text,
    });

    res.json({
      success: true,
      data: {
        ...result,
        type,
      },
    });
  } catch (err) {
    next(err);
  }
}
