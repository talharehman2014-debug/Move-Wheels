import { Router } from 'express';
import { serveOpenApiJson, serveSwaggerDocsHtml } from '../config/swagger.ts';
import {
  handleAdminSetup,
  handleCreateCredentialAccountByAdmin,
  handleForgotPassword,
  handleGetCurrentSession,
  handleListCredentialAccounts,
  handleLoginAccount,
  handleRegisterAccount,
  handleResetPassword,
  handleUpdateCredentialAccountByAdmin,
  getAuthSetupStatus,
} from '../controllers/authController.ts';
import { analyzeComparison, validateListing } from '../controllers/listingController.ts';
import {
  handleCreateServerPayment,
  handleDeleteServerVehicle,
  handleGetMarketplaceState,
  handleListAllServerPayments,
  handleListMyServerPayments,
  handlePatchServerVehicle,
  handleSaveServerVehicle,
  handleVerifyServerPayment,
} from '../controllers/marketplaceController.ts';
import {
  getCities,
  getFeatures,
  getMakes,
  getModels,
  getTaxonomy,
  getVariants,
} from '../controllers/masterController.ts';
import { getAuthStatus, sendEmailNotification } from '../controllers/notificationController.ts';
import {
  deleteUploadedImage,
  uploadVehicleImages,
  vehicleImageMulter,
} from '../controllers/uploadController.ts';
import { requireAdmin, requireAuth } from '../middleware/auth.ts';
import { authLimiter, uploadLimiter } from '../middleware/rateLimit.ts';
import { validateBody, validateQuery } from '../middleware/validate.ts';
import {
  adminAccountUpdateSchema,
  adminSetupSchema,
  comparisonAnalyzeSchema,
  forgotPasswordSchema,
  listingValidationSchema,
  loginAccountSchema,
  masterQuerySchema,
  notificationDispatchSchema,
  registerAccountSchema,
  resetPasswordSchema,
  serverPaymentCreateSchema,
  serverPaymentVerifySchema,
  serverVehiclePatchSchema,
  serverVehicleSaveSchema,
} from '../validators/schemas.ts';

export const v1Router = Router();

v1Router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'move-wheels-api',
      version: 'v1',
      market: 'Pakistan',
      currency: 'PKR',
      timestamp: new Date().toISOString(),
    },
  });
});

// Username/password & role-based authentication
v1Router.get('/auth/status', getAuthSetupStatus);
v1Router.post('/auth/admin/setup', authLimiter, validateBody(adminSetupSchema), handleAdminSetup);
v1Router.post('/auth/register', authLimiter, validateBody(registerAccountSchema), handleRegisterAccount);
v1Router.post('/auth/login', authLimiter, validateBody(loginAccountSchema), handleLoginAccount);
v1Router.post('/auth/forgot-password', authLimiter, validateBody(forgotPasswordSchema), handleForgotPassword);
v1Router.post('/auth/reset-password', authLimiter, validateBody(resetPasswordSchema), handleResetPassword);
v1Router.get('/auth/session', authLimiter, requireAuth, handleGetCurrentSession);

// Admin user account & credentials management (disable/enable username & password)
v1Router.get('/auth/admin/accounts', requireAuth, requireAdmin, handleListCredentialAccounts);
v1Router.post(
  '/auth/admin/accounts',
  requireAuth,
  requireAdmin,
  validateBody(registerAccountSchema),
  handleCreateCredentialAccountByAdmin
);
v1Router.patch(
  '/auth/admin/accounts/:accountId',
  requireAuth,
  requireAdmin,
  validateBody(adminAccountUpdateSchema),
  handleUpdateCredentialAccountByAdmin
);

// Auth verification inspection
v1Router.get('/auth/me', authLimiter, requireAuth, getAuthStatus);

// Server-side marketplace listings, edits & deletes
v1Router.get('/marketplace/state', handleGetMarketplaceState);
v1Router.post(
  '/marketplace/vehicles',
  requireAuth,
  validateBody(serverVehicleSaveSchema),
  handleSaveServerVehicle
);
v1Router.patch(
  '/marketplace/vehicles/:vehicleId',
  requireAuth,
  validateBody(serverVehiclePatchSchema),
  handlePatchServerVehicle
);
v1Router.delete('/marketplace/vehicles/:vehicleId', requireAuth, handleDeleteServerVehicle);

// Server-side fund deposits & featured ad payments (direct to Admin verification)
v1Router.get('/marketplace/payments/my', requireAuth, handleListMyServerPayments);
v1Router.get('/marketplace/payments', requireAuth, requireAdmin, handleListAllServerPayments);
v1Router.post(
  '/marketplace/payments',
  requireAuth,
  validateBody(serverPaymentCreateSchema),
  handleCreateServerPayment
);
v1Router.post(
  '/marketplace/payments/:paymentId/verify',
  requireAuth,
  requireAdmin,
  validateBody(serverPaymentVerifySchema),
  handleVerifyServerPayment
);

// Vehicle & location master data
v1Router.get('/makes', getMakes);
v1Router.get('/models', validateQuery(masterQuerySchema), getModels);
v1Router.get('/variants', validateQuery(masterQuerySchema), getVariants);
v1Router.get('/cities', getCities);
v1Router.get('/vehicle-features', getFeatures);
v1Router.get('/taxonomy', getTaxonomy);

// Listing validation & comparison analytics
v1Router.post('/listings/validate', validateBody(listingValidationSchema), validateListing);
v1Router.post('/comparisons/analyze', validateBody(comparisonAnalyzeSchema), analyzeComparison);

// Media upload & deletion (Token required)
v1Router.post(
  '/uploads/images',
  uploadLimiter,
  requireAuth,
  vehicleImageMulter,
  uploadVehicleImages
);
v1Router.delete('/uploads/images/:fileName', uploadLimiter, requireAuth, deleteUploadedImage);

// Transactional email notifications (Token required)
v1Router.post(
  '/notifications/email',
  requireAuth,
  validateBody(notificationDispatchSchema),
  sendEmailNotification
);

// OpenAPI & interactive Swagger UI documentation
v1Router.get('/openapi.json', serveOpenApiJson);
v1Router.get('/docs', serveSwaggerDocsHtml);
