import type { Request, Response } from 'express';

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Move Wheels API',
    version: '1.0.0',
    description:
      'Production REST API for Move Wheels — Pakistan automotive marketplace backend supporting Firebase ID token verification, master vehicle taxonomy, listing validation, comparison analytics, image storage, and transactional email notifications.',
  },
  servers: [
    {
      url: '/api/v1',
      description: 'Move Wheels API v1',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'Firebase ID Token (JWT)',
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'API v1 health check',
        responses: {
          '200': { description: 'Service healthy' },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Verify Firebase ID token and inspect authenticated principal',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Verified user claims' },
          '401': { description: 'Missing or invalid Bearer token' },
        },
      },
    },
    '/makes': {
      get: {
        tags: ['Master Data'],
        summary: 'List Pakistani vehicle manufacturers and model tree',
        responses: {
          '200': { description: 'Array of vehicle makes' },
        },
      },
    },
    '/models': {
      get: {
        tags: ['Master Data'],
        summary: 'List vehicle models, optionally filtered by make',
        parameters: [
          {
            name: 'make',
            in: 'query',
            required: false,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Array of vehicle models' },
        },
      },
    },
    '/variants': {
      get: {
        tags: ['Master Data'],
        summary: 'List variants and generations filtered by make and/or model',
        parameters: [
          { name: 'make', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'model', in: 'query', required: false, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Array of variants and generations' },
        },
      },
    },
    '/cities': {
      get: {
        tags: ['Master Data'],
        summary: 'List supported Pakistani cities and provinces',
        responses: {
          '200': { description: 'Array of Pakistani cities' },
        },
      },
    },
    '/vehicle-features': {
      get: {
        tags: ['Master Data'],
        summary: 'List standard automotive safety and comfort features',
        responses: {
          '200': { description: 'Array of feature strings' },
        },
      },
    },
    '/taxonomy': {
      get: {
        tags: ['Master Data'],
        summary: 'Retrieve categories, body types, fuel types, transmissions, and colors',
        responses: {
          '200': { description: 'Vehicle taxonomy object' },
        },
      },
    },
    '/listings/validate': {
      post: {
        tags: ['Listings'],
        summary: 'Validate and normalize a Pakistan vehicle listing payload with Zod',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'make', 'model', 'year', 'regYear', 'pricePkr', 'negotiable', 'mileageKm', 'engineCc', 'transmission', 'fuelType', 'bodyType', 'assembly', 'color', 'city', 'regCity', 'description', 'sellerName', 'sellerPhone', 'images'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Validated and normalized listing metadata' },
          '400': { description: 'Validation error details' },
        },
      },
    },
    '/comparisons/analyze': {
      post: {
        tags: ['Comparisons'],
        summary: 'Compute objective comparison highlights across 2–4 vehicles',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['vehicles'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Comparison summary highlights' },
          '400': { description: 'Invalid vehicle array' },
        },
      },
    },
    '/uploads/images': {
      post: {
        tags: ['Media'],
        summary: 'Upload up to 10 vehicle photos (JPEG/PNG/WebP, max 5MB each)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Uploaded image URLs and metadata' },
          '400': { description: 'Invalid image payload' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/uploads/images/{fileName}': {
      delete: {
        tags: ['Media'],
        summary: 'Delete an uploaded local vehicle photo owned by the authenticated user',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: 'fileName',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Deleted image file' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Forbidden' },
          '404': { description: 'File not found' },
        },
      },
    },
    '/notifications/email': {
      post: {
        tags: ['Notifications'],
        summary: 'Dispatch a transactional marketplace email notification',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['type', 'recipientEmail', 'recipientName', 'subject', 'message'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Email dispatch status' },
          '400': { description: 'Validation failure' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
  },
} as const;

export function serveOpenApiJson(_req: Request, res: Response): void {
  res.json(openApiSpec);
}

export function serveSwaggerDocsHtml(_req: Request, res: Response): void {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Move Wheels API Documentation</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body { margin: 0; background: #f8fafc; font-family: system-ui, -apple-system, sans-serif; }
      .mw-topbar { background: #0B192C; color: #fff; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #EA580C; }
      .mw-topbar h1 { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -0.01em; }
      .mw-topbar a { color: #fdba74; font-size: 13px; text-decoration: none; font-weight: 600; }
    </style>
  </head>
  <body>
    <div class="mw-topbar">
      <h1>Move Wheels — REST API v1 Documentation</h1>
      <a href="/api/v1/openapi.json" target="_blank" rel="noreferrer">Download OpenAPI JSON</a>
    </div>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.addEventListener('load', () => {
        if (window.SwaggerUIBundle) {
          window.SwaggerUIBundle({
            url: '/api/v1/openapi.json',
            dom_id: '#swagger-ui',
            presets: [window.SwaggerUIBundle.presets.apis],
            layout: 'BaseLayout'
          });
        }
      });
    </script>
  </body>
</html>`;
  res.type('text/html').send(html);
}
