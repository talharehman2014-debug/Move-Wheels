import type { NextFunction, Request, Response } from 'express';
import { dispatchTransactionalEmail } from '../integrations/email.ts';
import { isActorAdmin } from '../middleware/auth.ts';
import {
  createServerPayment,
  deleteServerVehicle,
  getPublicMarketplaceState,
  listAllServerPayments,
  listServerPaymentsForUser,
  patchServerVehicle,
  saveServerVehicle,
  verifyServerPayment,
} from '../services/authStoreService.ts';
import type { AuthRequest } from '../types/api.ts';

function isDeliverableEmail(email?: string): email is string {
  return Boolean(email && email.includes('@') && !email.endsWith('@movewheels.pk'));
}

export function handleGetMarketplaceState(_req: Request, res: Response) {
  res.json({
    success: true,
    data: getPublicMarketplaceState(),
  });
}

export function handleSaveServerVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Login and registration are required before posting an advertisement.' },
      });
      return;
    }

    if (req.user.canPostAds === false && !isActorAdmin(req.user)) {
      res.status(403).json({
        success: false,
        error: { code: 'POSTING_DISABLED', message: 'Your ad posting privileges have been restricted by the administrator.' },
      });
      return;
    }

    const admin = isActorAdmin(req.user);
    const body = req.body;
    const saved = saveServerVehicle({
      id: body.id || undefined,
      sellerId: req.user.uid,
      sellerName: body.sellerName,
      sellerType: req.user.role === 'dealer' ? 'dealer' : (body.sellerType || 'individual'),
      sellerPhone: body.sellerPhone,
      sellerVerified: Boolean(admin || req.user.role === 'dealer'),
      title: body.title,
      make: body.make,
      model: body.model,
      variant: body.variant || '',
      year: body.year,
      regYear: body.regYear,
      pricePkr: body.pricePkr,
      negotiable: body.negotiable,
      mileageKm: body.mileageKm,
      engineCc: body.engineCc,
      transmission: body.transmission,
      fuelType: body.fuelType,
      bodyType: body.bodyType,
      assembly: body.assembly,
      color: body.color,
      city: body.city,
      regCity: body.regCity,
      description: body.description,
      images: body.images,
      condition: body.condition || {
        accidentHistory: 'None',
        engine: 9,
        exterior: 9,
        interior: 9,
        previousOwners: 1,
      },
      status: body.status === 'draft' ? 'draft' : admin ? (body.status || 'active') : 'active',
      isFeatured: admin ? Boolean(body.isFeatured) : false,
    });

    res.status(201).json({
      success: true,
      data: saved,
    });
  } catch (err) {
    next(err);
  }
}

export function handlePatchServerVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
      return;
    }
    const vehicleId = String(req.params.vehicleId || '').trim();
    const admin = isActorAdmin(req.user);
    const updates = { ...req.body };
    if (!admin) {
      delete updates.isFeatured;
      delete updates.featuredStatus;
      delete updates.assignedBy;
      delete updates.assignedNote;
      delete updates.sellerId;
      delete updates.sellerType;
      delete updates.dealerId;
      delete updates.baseSnapshot;
    } else if (updates.sellerId) {
      updates.assignedBy = req.user.uid;
    }

    const updated = patchServerVehicle(vehicleId, req.user.uid, admin, updates);
    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export function handleDeleteServerVehicle(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
      return;
    }
    const vehicleId = String(req.params.vehicleId || '').trim();
    deleteServerVehicle(vehicleId, req.user.uid, isActorAdmin(req.user));
    res.json({
      success: true,
      data: { deleted: true, vehicleId },
    });
  } catch (err) {
    next(err);
  }
}

export function handleCreateServerPayment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Sign in first to add funds or request a featured ad.' },
      });
      return;
    }
    const payment = createServerPayment(
      {
        uid: req.user.uid,
        username: req.user.username,
        displayName: req.user.displayName || req.user.username || 'Move Wheels Member',
        email: req.user.email || '',
      },
      req.body
    );

    if (isDeliverableEmail(payment.userEmail)) {
      void dispatchTransactionalEmail({
        to: payment.userEmail,
        subject: `Payment Verification Pending: ${payment.packageName}`,
        text: `We received your ${payment.requestType === 'wallet_topup' ? 'account fund deposit' : 'featured ad payment'} of Rs. ${payment.amountPkr.toLocaleString()} (Ref: ${payment.transactionRef}). It has been sent to Move Wheels Administrator for approval.`,
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
}

export function handleListMyServerPayments(req: AuthRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
    });
    return;
  }
  res.json({
    success: true,
    data: listServerPaymentsForUser(req.user.uid),
  });
}

export function handleListAllServerPayments(_req: AuthRequest, res: Response) {
  res.json({
    success: true,
    data: listAllServerPayments(),
  });
}

export function handleVerifyServerPayment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user || !isActorAdmin(req.user)) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Administrator privilege required to approve payments.' },
      });
      return;
    }
    const paymentId = String(req.params.paymentId || '').trim();
    const { decision, adminNote } = req.body;
    const result = verifyServerPayment(paymentId, decision, req.user.uid, adminNote);

    if (isDeliverableEmail(result.payment.userEmail)) {
      void dispatchTransactionalEmail({
        to: result.payment.userEmail,
        subject:
          decision === 'verified'
            ? `Approved: ${result.payment.packageName} — Move Wheels`
            : `Update Needed: ${result.payment.packageName} — Move Wheels`,
        text:
          decision === 'verified'
            ? `Your transfer of Rs. ${result.payment.amountPkr.toLocaleString()} has been approved by Move Wheels Administrator.${result.payment.requestType === 'wallet_topup' ? ' Funds have been added to your account balance.' : ' Your vehicle advertisement is now live as a Featured Ad!'}`
            : `Your payment of Rs. ${result.payment.amountPkr.toLocaleString()} could not be approved. Note: ${result.payment.adminNote}`,
      }).catch(() => {});
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

