import fs from 'node:fs';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';

const TEST_STORE_PATH = `/tmp/mw-api-test-store-${Date.now()}.json`;
process.env.MOVE_WHEELS_AUTH_STORE_FILE = TEST_STORE_PATH;

const { createApp } = await import('../src/app.ts');
const app = createApp();

afterAll(() => {
  try {
    if (fs.existsSync(TEST_STORE_PATH)) fs.unlinkSync(TEST_STORE_PATH);
  } catch {
    // Ignore cleanup errors
  }
});

describe('Move Wheels REST API v1', () => {
  it('GET /api/health returns healthy Pakistan marketplace metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.brand).toBe('Move Wheels');
    expect(res.body.currency).toBe('PKR');
  });

  it('GET /api/v1/health returns v1 service health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.version).toBe('v1');
  });

  it('GET /api/v1/openapi.json serves OpenAPI 3.0 specification', async () => {
    const res = await request(app).get('/api/v1/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths['/makes']).toBeDefined();
    expect(res.body.paths['/listings/validate']).toBeDefined();
  });

  it('GET /api/v1/makes and /models and /variants return Pakistani vehicle master data', async () => {
    const makesRes = await request(app).get('/api/v1/makes');
    expect(makesRes.status).toBe(200);
    expect(makesRes.body.success).toBe(true);
    expect(makesRes.body.data.some((m: any) => m.name === 'Toyota')).toBe(true);

    const modelsRes = await request(app).get('/api/v1/models?make=Honda');
    expect(modelsRes.status).toBe(200);
    expect(modelsRes.body.data.every((m: any) => m.makeName === 'Honda')).toBe(true);

    const variantsRes = await request(app).get('/api/v1/variants?make=Suzuki&model=Alto');
    expect(variantsRes.status).toBe(200);
    expect(variantsRes.body.data[0].variants).toContain('VXL AGS');
  });

  it('GET /api/v1/cities, /vehicle-features, and /taxonomy return catalog metadata', async () => {
    const citiesRes = await request(app).get('/api/v1/cities');
    expect(citiesRes.status).toBe(200);
    expect(citiesRes.body.data.some((c: any) => c.name === 'Lahore')).toBe(true);

    const featuresRes = await request(app).get('/api/v1/vehicle-features');
    expect(featuresRes.status).toBe(200);
    expect(featuresRes.body.data).toContain('ABS + EBD');

    const taxRes = await request(app).get('/api/v1/taxonomy');
    expect(taxRes.status).toBe(200);
    expect(taxRes.body.data.fuelTypes).toContain('Hybrid');
  });

  it('Protected endpoints return 401 when Authorization Bearer token is missing', async () => {
    const meRes = await request(app).get('/api/v1/auth/me');
    expect(meRes.status).toBe(401);
    expect(meRes.body.success).toBe(false);

    const uploadRes = await request(app).post('/api/v1/uploads/images');
    expect(uploadRes.status).toBe(401);

    const emailRes = await request(app).post('/api/v1/notifications/email').send({});
    expect(emailRes.status).toBe(401);
  });

  it('POST /api/v1/listings/validate enforces Zod rules and normalizes valid listings', async () => {
    const badRes = await request(app).post('/api/v1/listings/validate').send({
      title: 'Car',
      pricePkr: 100,
    });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe('VALIDATION_ERROR');

    const goodRes = await request(app).post('/api/v1/listings/validate').send({
      title: 'Toyota Corolla Altis Grande X 1.8',
      make: 'Toyota',
      model: 'Corolla',
      variant: 'Altis Grande X',
      year: 2023,
      regYear: 2023,
      pricePkr: 7250000,
      negotiable: true,
      mileageKm: 18500,
      engineCc: 1800,
      transmission: 'CVT',
      fuelType: 'Petrol',
      bodyType: 'Sedan',
      assembly: 'Local',
      color: 'Super White',
      city: 'Lahore',
      regCity: 'Lahore',
      description: 'First owner, genuine bumper to bumper, complete Toyota dealership record.',
      sellerName: 'Usman Tariq',
      sellerPhone: '+923001234567',
      images: ['/uploads/sample.jpg'],
    });
    expect(goodRes.status).toBe(200);
    expect(goodRes.body.data.valid).toBe(true);
    expect(goodRes.body.data.slug).toBe('2023-toyota-corolla-lahore');
    expect(goodRes.body.data.formattedPricePkr).toContain('Rs.');
  });

  it('POST /api/v1/comparisons/analyze validates count and computes highlights', async () => {
    const badRes = await request(app)
      .post('/api/v1/comparisons/analyze')
      .send({ vehicles: [{ id: '1', label: 'Single Car', pricePkr: 3000000 }] });
    expect(badRes.status).toBe(400);

    const goodRes = await request(app)
      .post('/api/v1/comparisons/analyze')
      .send({
        vehicles: [
          {
            id: 'car1',
            label: 'Honda Civic RS',
            pricePkr: 9899000,
            engineCc: 1498,
            airbags: 6,
            groundClearanceMm: 165,
            fuelType: 'Petrol',
          },
          {
            id: 'car2',
            label: 'BYD Atto 3',
            pricePkr: 8990000,
            engineCc: 0,
            airbags: 7,
            groundClearanceMm: 175,
            fuelType: 'Electric',
          },
        ],
      });
    expect(goodRes.status).toBe(200);
    expect(goodRes.body.data.highlights.mostAffordableId).toBe('car2');
    expect(goodRes.body.data.highlights.mostAirbagsId).toBe('car2');
    expect(goodRes.body.data.highlights.mostEfficientId).toBe('car2');
  });

  it('Role-separated auth, admin disable/enable, and admin ad edit/delete work end-to-end', async () => {
    const statusBefore = await request(app).get('/api/v1/auth/status');
    expect(statusBefore.status).toBe(200);
    expect(statusBefore.body.data.adminUsername).toBe('administrator');

    // Configure initial administrator account for test store
    const adminSetup = await request(app)
      .post('/api/v1/auth/admin/setup')
      .send({ username: 'administrator', password: 'test-admin-password' });
    expect(adminSetup.status).toBe(201);
    const adminToken = adminSetup.body.data.token as string;
    expect(adminSetup.body.data.account.role).toBe('super_admin');

    // Register separate Normal User and Dealer accounts
    const userReg = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'ali_seller',
        password: 'user-pass-123',
        accountType: 'user',
        displayName: 'Ali Seller',
        phone: '+923001112233',
        city: 'Lahore',
      });
    expect(userReg.status).toBe(201);
    const userToken = userReg.body.data.token as string;
    const userId = userReg.body.data.account.id as string;

    const dealerReg = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'lahore_motors',
        password: 'dealer-pass-123',
        accountType: 'dealer',
        displayName: 'Kamran Malik',
        showroomName: 'Lahore Motors',
        phone: '+923004445566',
        city: 'Lahore',
      });
    expect(dealerReg.status).toBe(201);

    // Cross-role login is blocked (dealer cannot log into normal user tab and vice versa)
    const crossLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'lahore_motors',
        password: 'dealer-pass-123',
        expectedRole: 'user',
      });
    expect(crossLogin.status).toBe(403);

    // Normal user posts a vehicle ad
    const createAd = await request(app)
      .post('/api/v1/marketplace/vehicles')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Honda City Aspire 1.5',
        make: 'Honda',
        model: 'City',
        variant: 'Aspire 1.5',
        year: 2022,
        regYear: 2022,
        pricePkr: 4850000,
        negotiable: true,
        mileageKm: 24000,
        engineCc: 1500,
        transmission: 'CVT',
        fuelType: 'Petrol',
        bodyType: 'Sedan',
        assembly: 'Local',
        color: 'Taffeta White',
        city: 'Lahore',
        regCity: 'Lahore',
        description: 'Single owner neat condition vehicle available for inspection.',
        images: ['/uploads/city.jpg'],
        condition: {
          accidentHistory: 'None',
          engine: 9,
          exterior: 9,
          interior: 9,
          previousOwners: 1,
        },
        status: 'active',
        sellerName: 'Ali Seller',
        sellerPhone: '+923001112233',
      });
    expect(createAd.status).toBe(201);
    const adId = createAd.body.data.id as string;

    // Admin edits & features the listing
    const editAd = await request(app)
      .patch(`/api/v1/marketplace/vehicles/${adId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ pricePkr: 4750000, isFeatured: true, featuredStatus: 'featured' });
    expect(editAd.status).toBe(200);
    expect(editAd.body.data.pricePkr).toBe(4750000);
    expect(editAd.body.data.isFeatured).toBe(true);

    // Admin disables user's username & password -> active token and fresh login both fail
    const disableRes = await request(app)
      .patch(`/api/v1/auth/admin/accounts/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ disabled: true });
    expect(disableRes.status).toBe(200);
    expect(disableRes.body.data.disabled).toBe(true);

    const disabledLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'ali_seller', password: 'user-pass-123', expectedRole: 'user' });
    expect(disabledLogin.status).toBe(403);

    const disabledTokenUse = await request(app)
      .get('/api/v1/auth/session')
      .set('Authorization', `Bearer ${userToken}`);
    expect(disabledTokenUse.status).toBe(403);

    // Admin deletes the listing
    const deleteAd = await request(app)
      .delete(`/api/v1/marketplace/vehicles/${adId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteAd.status).toBe(200);

    const stateAfter = await request(app).get('/api/v1/marketplace/state');
    expect(stateAfter.body.data.deletedVehicleIds).toContain(adId);
  });

  it('CORS allows same-origin and proxy-host requests and denies disallowed origins without 500 errors', async () => {
    const prevCors = process.env.CORS_ORIGIN;
    const prevAppUrl = process.env.APP_URL;

    try {
      process.env.CORS_ORIGIN = 'https://MoveWheels.pk/';
      process.env.APP_URL = 'https://app.movewheels.pk';
      const restrictedApp = createApp();

      // Same-origin via Host header even when CORS_ORIGIN is restrictive
      const sameOriginRes = await request(restrictedApp)
        .get('/api/v1/health')
        .set('Host', 'preview.run.app')
        .set('Origin', 'https://preview.run.app');
      expect(sameOriginRes.status).toBe(200);
      expect(sameOriginRes.headers['access-control-allow-origin']).toBe(
        'https://preview.run.app'
      );

      // Same-origin via X-Forwarded-Host header
      const forwardedRes = await request(restrictedApp)
        .get('/api/v1/health')
        .set('X-Forwarded-Host', 'ais-dev.asia-southeast1.run.app, internal-proxy')
        .set('Origin', 'https://ais-dev.asia-southeast1.run.app');
      expect(forwardedRes.status).toBe(200);
      expect(forwardedRes.headers['access-control-allow-origin']).toBe(
        'https://ais-dev.asia-southeast1.run.app'
      );

      // Configured CORS_ORIGIN (normalized case/trailing slash)
      const configuredRes = await request(restrictedApp)
        .get('/api/v1/health')
        .set('Origin', 'https://movewheels.pk');
      expect(configuredRes.status).toBe(200);
      expect(configuredRes.headers['access-control-allow-origin']).toBe(
        'https://movewheels.pk'
      );

      // Unapproved cross-origin: omits ACAO header instead of throwing 500 CORS Error
      const blockedRes = await request(restrictedApp)
        .get('/api/v1/health')
        .set('Host', 'preview.run.app')
        .set('Origin', 'https://evil.example.com');
      expect(blockedRes.status).toBe(200);
      expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
    } finally {
      if (prevCors === undefined) delete process.env.CORS_ORIGIN;
      else process.env.CORS_ORIGIN = prevCors;

      if (prevAppUrl === undefined) delete process.env.APP_URL;
      else process.env.APP_URL = prevAppUrl;
    }
  });

  it('Non-Google user registration, forgot/reset password, and Add Funds -> Admin approval flow work end-to-end', async () => {
    // 1. Setup/reuse admin login
    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'administrator', password: 'test-admin-password', expectedRole: 'admin' });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.token as string;

    // 2. Register a non-Google Normal User with email address
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'bilal_buyer',
        password: 'initial-password-1',
        accountType: 'user',
        displayName: 'Bilal Ahmad',
        phone: '+923007778899',
        city: 'Islamabad',
        email: 'bilal.ahmad@gmail.com',
      });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.account.email).toBe('bilal.ahmad@gmail.com');
    expect(regRes.body.data.account.walletBalancePkr).toBe(0);
    expect(regRes.body.data.emailDelivery).toBeDefined();
    const userToken = regRes.body.data.token as string;

    // 3. Forgot password does NOT leak resetCode in HTTP response
    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ usernameOrEmail: 'bilal.ahmad@gmail.com' });
    expect(forgotRes.status).toBe(200);
    expect(forgotRes.body.data.requested).toBe(true);
    expect(JSON.stringify(forgotRes.body)).not.toContain('resetCode');

    // Invalid reset code must be rejected with 400
    const badReset = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({
        usernameOrEmail: 'bilal.ahmad@gmail.com',
        resetCode: '000000',
        newPassword: 'new-password-2',
      });
    expect(badReset.status).toBe(400);

    // 4. Unauthenticated user cannot submit funds
    const unauthPay = await request(app)
      .post('/api/v1/marketplace/payments')
      .send({
        requestType: 'wallet_topup',
        packageName: 'Account Balance Deposit',
        amountPkr: 5000,
        paymentMethod: 'Bank Transfer',
        transactionRef: 'TID-UNAUTH-01',
        senderAccount: 'Bilal Ahmad',
      });
    expect(unauthPay.status).toBe(401);

    // 5. Credential user (without Google login) adds Rs. 5,000 funds -> goes to Administrator
    const createPay = await request(app)
      .post('/api/v1/marketplace/payments')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        requestType: 'wallet_topup',
        packageName: 'Account Balance Deposit',
        amountPkr: 5000,
        paymentMethod: 'Easypaisa',
        transactionRef: 'TID-EP-556677',
        senderAccount: 'Bilal Ahmad 0300-7778899',
      });
    expect(createPay.status).toBe(201);
    expect(createPay.body.data.status).toBe('pending_verification');
    const paymentId = createPay.body.data.id as string;

    // Non-admin user cannot approve their own funds
    const nonAdminApprove = await request(app)
      .post(`/api/v1/marketplace/payments/${paymentId}/verify`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ decision: 'verified' });
    expect(nonAdminApprove.status).toBe(403);

    // Admin sees it in queue and approves it -> walletBalancePkr becomes 5000
    const adminList = await request(app)
      .get('/api/v1/marketplace/payments')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminList.status).toBe(200);
    expect(adminList.body.data.some((p: any) => p.id === paymentId)).toBe(true);

    const approveRes = await request(app)
      .post(`/api/v1/marketplace/payments/${paymentId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'verified', adminNote: 'Verified in company Easypaisa' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.payment.status).toBe('verified');
    expect(approveRes.body.data.updatedAccount.walletBalancePkr).toBe(5000);

    // Session endpoint reflects the credited Rs. 5,000 balance
    const sessionRes = await request(app)
      .get('/api/v1/auth/session')
      .set('Authorization', `Bearer ${userToken}`);
    expect(sessionRes.status).toBe(200);
    expect(sessionRes.body.data.account.walletBalancePkr).toBe(5000);
  });
});

