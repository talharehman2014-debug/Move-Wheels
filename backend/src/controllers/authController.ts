import type { NextFunction, Request, Response } from 'express';
import { dispatchTransactionalEmail } from '../integrations/email.ts';
import {
  authenticateCredentialAccount,
  getAccountById,
  getAdminAuthStatus,
  listAllCredentialAccounts,
  registerCredentialAccount,
  requestAccountPasswordReset,
  resetAccountPasswordWithCode,
  setupInitialAdmin,
  updateCredentialAccountByAdmin,
} from '../services/authStoreService.ts';
import type { AuthRequest } from '../types/api.ts';

function isDeliverableEmail(email?: string): email is string {
  return Boolean(email && email.includes('@') && !email.endsWith('@movewheels.pk'));
}

export function getAuthSetupStatus(_req: Request, res: Response) {
  res.json({
    success: true,
    data: getAdminAuthStatus(),
  });
}

export function handleAdminSetup(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = req.body;
    const result = setupInitialAdmin(password, username);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleRegisterAccount(req: Request, res: Response, next: NextFunction) {
  try {
    const result = registerCredentialAccount(req.body);
    let emailDelivery: { delivered: boolean; provider: string; mode: string } | null = null;
    if (isDeliverableEmail(result.account.email)) {
      try {
        emailDelivery = await dispatchTransactionalEmail({
          to: result.account.email,
          subject: 'Welcome to Move Wheels',
          text: [
            `Welcome to Move Wheels, ${result.account.displayName}!`,
            '',
            `Your ${result.account.role === 'dealer' ? 'Dealer Showroom' : 'Normal User'} account (@${result.account.username}) has been successfully registered.`,
            'You can now log in to post car & bike advertisements, add funds, and manage your listings across Pakistan.',
            '',
            'Regards,',
            'Move Wheels Team',
          ].join('\n'),
        });
      } catch {
        emailDelivery = { delivered: false, provider: 'configured', mode: 'error' };
      }
    }

    res.status(201).json({
      success: true,
      data: {
        ...result,
        emailDelivery,
      },
    });
  } catch (err) {
    next(err);
  }
}

export function handleLoginAccount(req: Request, res: Response, next: NextFunction) {
  try {
    const result = authenticateCredentialAccount(req.body);
    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleForgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { usernameOrEmail } = req.body;
    const resetReq = requestAccountPasswordReset(usernameOrEmail);
    let emailDelivery: { delivered: boolean; provider: string; mode: string } | null = null;

    if (resetReq && isDeliverableEmail(resetReq.account.email)) {
      try {
        emailDelivery = await dispatchTransactionalEmail({
          to: resetReq.account.email,
          subject: 'Move Wheels — Password Reset Code',
          text: [
            `Hello ${resetReq.account.displayName},`,
            '',
            `A password reset was requested for your Move Wheels account (@${resetReq.account.username}).`,
            `Your password reset code is: ${resetReq.resetCode}`,
            '',
            'This code expires in 15 minutes. If you did not request this change, you can safely ignore this message.',
            '',
            'Regards,',
            'Move Wheels Security Team',
          ].join('\n'),
        });
      } catch {
        emailDelivery = { delivered: false, provider: 'configured', mode: 'error' };
      }
    }

    res.json({
      success: true,
      data: {
        requested: true,
        emailMode: emailDelivery?.mode || 'development-fallback',
        message:
          'If an active account matches that username or email, a password reset code has been dispatched to the registered email address.',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function handleResetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const account = resetAccountPasswordWithCode(req.body);
    let emailDelivery: { delivered: boolean; provider: string; mode: string } | null = null;
    if (isDeliverableEmail(account.email)) {
      try {
        emailDelivery = await dispatchTransactionalEmail({
          to: account.email,
          subject: 'Move Wheels — Password Reset Successful',
          text: [
            `Hello ${account.displayName},`,
            '',
            `Your Move Wheels password for account @${account.username} has been updated successfully.`,
            'You can now log in using your new password.',
            '',
            'Regards,',
            'Move Wheels Security Team',
          ].join('\n'),
        });
      } catch {
        emailDelivery = { delivered: false, provider: 'configured', mode: 'error' };
      }
    }

    res.json({
      success: true,
      data: {
        reset: true,
        account,
        emailDelivery,
      },
    });
  } catch (err) {
    next(err);
  }
}

export function handleGetCurrentSession(req: AuthRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Not authenticated.' },
    });
    return;
  }
  const account = req.user.authSource === 'credentials' ? getAccountById(req.user.uid) : null;
  res.json({
    success: true,
    data: {
      actor: req.user,
      account,
    },
  });
}

export function handleListCredentialAccounts(_req: AuthRequest, res: Response) {
  res.json({
    success: true,
    data: listAllCredentialAccounts(),
  });
}

export async function handleCreateCredentialAccountByAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { account } = registerCredentialAccount(req.body);
    if (isDeliverableEmail(account.email)) {
      void dispatchTransactionalEmail({
        to: account.email,
        subject: 'Welcome to Move Wheels',
        text: [
          `Welcome to Move Wheels, ${account.displayName}!`,
          '',
          `An administrator created your Move Wheels account (@${account.username}).`,
          'Please log in to post ads and manage your Move Wheels profile.',
        ].join('\n'),
      }).catch(() => {});
    }
    res.status(201).json({
      success: true,
      data: account,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateCredentialAccountByAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const accountId = String(req.params.accountId || '').trim();
    const updated = updateCredentialAccountByAdmin(accountId, req.body);
    if (req.body.newPassword && isDeliverableEmail(updated.email)) {
      void dispatchTransactionalEmail({
        to: updated.email,
        subject: 'Move Wheels — Password Updated by Administrator',
        text: [
          `Hello ${updated.displayName},`,
          '',
          `Your password for Move Wheels account @${updated.username} was reset by the platform administrator.`,
          'Please sign in with your updated credentials.',
        ].join('\n'),
      }).catch(() => {});
    }
    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
