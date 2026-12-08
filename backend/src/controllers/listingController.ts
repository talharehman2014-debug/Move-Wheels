import type { Request, Response } from 'express';
import { analyzeVehicleComparison } from '../services/comparisonService.ts';
import { normalizeListingPayload } from '../services/listingService.ts';

export function validateListing(req: Request, res: Response): void {
  const normalized = normalizeListingPayload(req.body);
  res.json({
    success: true,
    data: {
      valid: true,
      ...normalized,
    },
  });
}

export function analyzeComparison(req: Request, res: Response): void {
  const result = analyzeVehicleComparison(req.body.vehicles);
  res.json({
    success: true,
    data: result,
  });
}
