import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, isCloudinaryConfigured } from '../config/env.ts';

const baseDir = import.meta?.url
  ? path.dirname(fileURLToPath(import.meta.url))
  : process.cwd();

const isServerlessRuntime = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);

export const UPLOADS_DIR = isServerlessRuntime
  ? path.resolve('/tmp', 'move-wheels-uploads')
  : import.meta?.url
    ? path.resolve(baseDir, '../../../uploads')
    : path.resolve(baseDir, 'uploads');

export interface UploadedImageResult {
  url: string;
  thumbnailUrl: string;
  provider: 'cloudinary' | 'local';
  publicId: string;
  bytes: number;
  mimeType: string;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const EXT_MAP: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function validateImageBuffer(file: {
  mimetype: string;
  size: number;
  buffer: Buffer;
}) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const err = new Error('Unsupported image format. Allowed formats: JPEG, PNG, WebP.');
    (err as any).statusCode = 400;
    (err as any).code = 'INVALID_IMAGE_TYPE';
    throw err;
  }
  if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
    const err = new Error('Image size must be between 1 byte and 5 MB.');
    (err as any).statusCode = 400;
    (err as any).code = 'INVALID_IMAGE_SIZE';
    throw err;
  }
}

export async function storeVehicleImage(
  file: { mimetype: string; size: number; buffer: Buffer },
  ownerUid: string
): Promise<UploadedImageResult> {
  validateImageBuffer(file);

  if (isCloudinaryConfigured()) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = 'move-wheels/vehicles';
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${env.cloudinaryApiSecret}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    const formData = new FormData();
    const base64Data = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    formData.append('file', base64Data);
    formData.append('api_key', env.cloudinaryApiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${env.cloudinaryCloudName}/image/upload`;
    const response = await fetch(endpoint, { method: 'POST', body: formData });
    if (!response.ok) {
      throw new Error('Cloudinary upload failed.');
    }
    const payload = (await response.json()) as {
      secure_url: string;
      public_id: string;
      bytes: number;
    };
    const thumbnailUrl = payload.secure_url.replace('/upload/', '/upload/w_480,h_360,c_fill,q_auto,f_auto/');
    return {
      url: payload.secure_url,
      thumbnailUrl,
      provider: 'cloudinary',
      publicId: payload.public_id,
      bytes: payload.bytes,
      mimeType: file.mimetype,
    };
  }

  // Local validated storage fallback inside confined UPLOADS_DIR
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const ext = EXT_MAP[file.mimetype] || '.jpg';
  const safeOwner = ownerUid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'user';
  const fileName = `mw_${safeOwner}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
  const resolved = path.resolve(UPLOADS_DIR, fileName);

  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  fs.writeFileSync(resolved, file.buffer);
  const publicUrl = `/uploads/${fileName}`;
  return {
    url: publicUrl,
    thumbnailUrl: publicUrl,
    provider: 'local',
    publicId: fileName,
    bytes: file.size,
    mimeType: file.mimetype,
  };
}

export function deleteLocalUpload(fileName: string): boolean {
  const cleanName = path.basename(fileName);
  const resolved = path.resolve(UPLOADS_DIR, cleanName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return false;
  }
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
    return true;
  }
  return false;
}
