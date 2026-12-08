# Move Wheels — Pakistan Automotive Marketplace

Move Wheels is a full-stack automotive marketplace built for Pakistan (`PKR` currency, `+92` mobile formats, Pakistani cities, and right-hand-drive vehicle specifications).

## Architecture Overview

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite (`src/`)
- **Backend API**: Modular Node.js + Express + TypeScript REST API (`backend/src/` + `server.ts`)
  - **Auth Verification**: Firebase Admin ID Token verification (`Authorization: Bearer <token>`)
  - **Validation & Security**: Zod schemas, Helmet security headers, CORS policy, IP rate limiting
  - **Media Storage**: Cloudinary signed upload API (`CLOUDINARY_*`) with confined local `/uploads/` fallback
  - **Email Delivery**: Configurable Resend / SendGrid REST providers with development fallback
  - **API Documentation**: OpenAPI 3.0 spec (`/api/v1/openapi.json`) and interactive Swagger UI (`/api/v1/docs`)
- **Database & Rules**: Cloud Firestore with hardened Eight-Pillar `firestore.rules` and schema blueprint (`firebase-blueprint.json`)
- **Automated Tests**: Vitest + Supertest (`backend/tests/api.test.ts`)

## Key API Endpoints (`/api/v1`)

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | API health status |
| `GET` | `/api/v1/auth/me` | Bearer Token | Inspect verified Firebase user claims |
| `GET` | `/api/v1/makes` | Public | Pakistani automotive manufacturers |
| `GET` | `/api/v1/models` | Public | Models filtered by `?make=` |
| `GET` | `/api/v1/variants` | Public | Variants & generations filtered by `?make=&model=` |
| `GET` | `/api/v1/cities` | Public | Supported Pakistani cities & provinces |
| `GET` | `/api/v1/vehicle-features` | Public | Standard safety & comfort features |
| `GET` | `/api/v1/taxonomy` | Public | Categories, body types, fuel types, transmissions |
| `POST` | `/api/v1/listings/validate` | Public | Zod validation & slug/PKR normalization |
| `POST` | `/api/v1/comparisons/analyze` | Public | Compute objective multi-car comparison highlights |
| `POST` | `/api/v1/uploads/images` | Bearer Token | Upload up to 10 vehicle photos (JPEG/PNG/WebP) |
| `DELETE` | `/api/v1/uploads/images/:fileName` | Bearer Token | Delete owner-scoped local image |
| `POST` | `/api/v1/notifications/email` | Bearer Token | Dispatch transactional marketplace email |
| `GET` | `/api/v1/docs` | Public | Interactive Swagger UI API documentation |

## Local Development

```bash
npm install
npm run dev
```

## Verification & Testing

```bash
npm run lint
npm run build
npx vitest run
npx eslint firestore.rules
```

## Container Deployment

```bash
docker compose up --build
```
