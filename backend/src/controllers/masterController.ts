import type { Request, Response } from 'express';
import {
  PAKISTAN_MASTER_CITIES,
  VEHICLE_MAKES_TREE,
  VEHICLE_MASTER_FEATURES,
  VEHICLE_MASTER_TAXONOMY,
} from '../repositories/masterDataRepo.ts';

export function getMakes(_req: Request, res: Response): void {
  res.json({
    success: true,
    data: VEHICLE_MAKES_TREE.map((m) => ({
      id: m.id,
      name: m.name,
      country: m.country,
      modelCount: m.models.length,
    })),
    meta: { total: VEHICLE_MAKES_TREE.length },
  });
}

export function getModels(req: Request, res: Response): void {
  const makeQuery = typeof req.query.make === 'string' ? req.query.make.trim().toLowerCase() : '';
  const matchedMakes = makeQuery
    ? VEHICLE_MAKES_TREE.filter(
        (m) => m.id.toLowerCase() === makeQuery || m.name.toLowerCase() === makeQuery
      )
    : VEHICLE_MAKES_TREE;

  const models = matchedMakes.flatMap((m) =>
    m.models.map((mod) => ({
      makeId: m.id,
      makeName: m.name,
      ...mod,
    }))
  );

  res.json({
    success: true,
    data: models,
    meta: { total: models.length, make: makeQuery || 'all' },
  });
}

export function getVariants(req: Request, res: Response): void {
  const makeQuery = typeof req.query.make === 'string' ? req.query.make.trim().toLowerCase() : '';
  const modelQuery = typeof req.query.model === 'string' ? req.query.model.trim().toLowerCase() : '';

  const makes = makeQuery
    ? VEHICLE_MAKES_TREE.filter(
        (m) => m.id.toLowerCase() === makeQuery || m.name.toLowerCase() === makeQuery
      )
    : VEHICLE_MAKES_TREE;

  const items = makes.flatMap((m) =>
    m.models
      .filter(
        (mod) =>
          !modelQuery ||
          mod.id.toLowerCase() === modelQuery ||
          mod.name.toLowerCase() === modelQuery
      )
      .map((mod) => ({
        make: m.name,
        model: mod.name,
        bodyType: mod.bodyType,
        variants: mod.variants,
        generations: mod.generations,
      }))
  );

  res.json({
    success: true,
    data: items,
    meta: { total: items.length },
  });
}

export function getCities(_req: Request, res: Response): void {
  res.json({
    success: true,
    data: PAKISTAN_MASTER_CITIES,
    meta: { total: PAKISTAN_MASTER_CITIES.length },
  });
}

export function getFeatures(_req: Request, res: Response): void {
  res.json({
    success: true,
    data: VEHICLE_MASTER_FEATURES,
    meta: { total: VEHICLE_MASTER_FEATURES.length },
  });
}

export function getTaxonomy(_req: Request, res: Response): void {
  res.json({
    success: true,
    data: VEHICLE_MASTER_TAXONOMY,
  });
}
