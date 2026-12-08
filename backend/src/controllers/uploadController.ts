import multer from 'multer';
import path from 'node:path';
import type { NextFunction, Response } from 'express';
import { deleteLocalUpload, storeVehicleImage } from '../integrations/cloudinary.ts';
import type { AuthRequest } from '../types/api.ts';

const storage = multer.memoryStorage();

export const vehicleImageMulter = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
}).array('images', 10);

export async function uploadVehicleImages(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.uid) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required to upload images.' },
      });
      return;
    }

    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILES_PROVIDED',
          message: 'Please attach at least one JPEG, PNG, or WebP image under field "images".',
        },
      });
      return;
    }

    const results = [];
    for (const file of files) {
      const uploaded = await storeVehicleImage(
        {
          mimetype: file.mimetype,
          size: file.size,
          buffer: file.buffer,
        },
        req.user.uid
      );
      results.push(uploaded);
    }

    res.status(201).json({
      success: true,
      data: results,
      meta: { count: results.length },
    });
  } catch (err) {
    next(err);
  }
}

export function deleteUploadedImage(req: AuthRequest, res: Response): void {
  if (!req.user?.uid) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
    });
    return;
  }

  const rawName = String(req.params.fileName || '');
  const cleanName = path.basename(rawName);
  const safeOwner = req.user.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'user';

  if (!cleanName.startsWith(`mw_${safeOwner}_`)) {
    res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'You can only remove vehicle images uploaded by your account.',
      },
    });
    return;
  }

  const deleted = deleteLocalUpload(cleanName);
  if (!deleted) {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Uploaded image file not found.' },
    });
    return;
  }

  res.json({
    success: true,
    data: { fileName: cleanName, deleted: true },
  });
}
