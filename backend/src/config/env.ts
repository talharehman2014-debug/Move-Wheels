import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const inMemoryTokenSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  corsOrigin: process.env.CORS_ORIGIN || '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  emailProvider: process.env.EMAIL_PROVIDER || 'console',
  emailApiKey: process.env.EMAIL_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'no-reply@movewheels.pk',
  adminDefaultUsername: (process.env.ADMIN_DEFAULT_USERNAME || 'administrator').trim().toLowerCase(),
  adminDefaultPassword: process.env.ADMIN_DEFAULT_PASSWORD || '',
  authTokenSecret: process.env.AUTH_TOKEN_SECRET || inMemoryTokenSecret,
} as const;

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
  );
}
