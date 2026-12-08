import type { NextFunction, Request, Response } from 'express';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isMulterError = err instanceof Error && err.name === 'MulterError';
  const statusCode =
    typeof (err as any)?.statusCode === 'number'
      ? (err as any).statusCode
      : isMulterError
        ? 400
        : 500;
  const code =
    typeof (err as any)?.code === 'string'
      ? (err as any).code
      : isMulterError
        ? 'UPLOAD_VALIDATION_ERROR'
        : 'INTERNAL_ERROR';
  const message =
    statusCode < 500 && err instanceof Error
      ? err.message
      : 'An unexpected server error occurred.';

  if (statusCode >= 500) {
    console.error('[Move Wheels API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}
