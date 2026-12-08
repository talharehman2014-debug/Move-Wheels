import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import helmet from 'helmet';
import type { Request, Response } from 'express';
import { env } from './config/env.ts';
import { UPLOADS_DIR } from './integrations/cloudinary.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { apiLimiter } from './middleware/rateLimit.ts';
import { v1Router } from './routes/v1.ts';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  const normalizeOrigin = (value: string) =>
    value.trim().replace(/\/+$/, '').toLowerCase();

  const rawCorsOrigin = process.env.CORS_ORIGIN ?? env.corsOrigin ?? '';
  const configuredOrigins = rawCorsOrigin
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  const rawAppUrl = process.env.APP_URL ?? env.appUrl ?? '';
  const normalizedAppUrl = rawAppUrl ? normalizeOrigin(rawAppUrl) : '';

  app.use(
    cors((req, callback) => {
      const requestOriginHeader = req.headers.origin;
      if (!requestOriginHeader) {
        callback(null, { origin: true, credentials: true });
        return;
      }

      const origin = normalizeOrigin(requestOriginHeader);
      const candidateHosts = [
        req.get('x-forwarded-host'),
        req.get('host'),
      ]
        .flatMap((header) => (header ? header.split(',') : []))
        .map((h) => h.trim().toLowerCase())
        .filter(Boolean);

      const isSameOrigin = candidateHosts.some(
        (host) => origin === `https://${host}` || origin === `http://${host}`
      );

      const isAppUrl = Boolean(normalizedAppUrl && origin === normalizedAppUrl);

      if (
        isSameOrigin ||
        isAppUrl ||
        configuredOrigins.length === 0 ||
        configuredOrigins.includes('*') ||
        configuredOrigins.includes(origin)
      ) {
        callback(null, { origin: true, credentials: true });
        return;
      }

      // Standard CORS denial without throwing a 500 error into errorHandler
      callback(null, { origin: false });
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Serve locally uploaded vehicle images from confined UPLOADS_DIR
  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  } catch {
    // Ignore directory creation errors on read-only serverless filesystems
  }
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Rate limit API endpoints
  app.use('/api', apiLimiter);

  // Versioned REST API
  app.use('/api/v1', v1Router);

  // Root health endpoint (preserved for compatibility)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      brand: 'Move Wheels',
      market: 'Pakistan',
      currency: 'PKR',
      apiVersion: 'v1',
      timestamp: new Date().toISOString(),
    });
  });

  // SEO endpoints
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const baseUrl = env.appUrl || 'https://movewheels.pk';
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /dashboard',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const host = `${req.protocol}://${req.get('host')}`;
    const urls = [
      '/',
      '/buy-cars',
      '/sell-car',
      '/new-cars',
      '/compare',
      '/news',
      '/dealers',
      '/about',
      '/contact',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${host}${u}</loc>
    <changefreq>daily</changefreq>
    <priority>${u === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.use(errorHandler);
  return app;
}
