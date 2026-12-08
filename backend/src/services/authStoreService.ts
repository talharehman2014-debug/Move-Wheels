import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.ts';

export type StoredUserRole = 'buyer' | 'seller' | 'dealer' | 'admin' | 'super_admin';

export interface StoredCredentialAccount {
  id: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  role: StoredUserRole;
  displayName: string;
  showroomName?: string;
  phone: string;
  city: string;
  email: string;
  disabled: boolean;
  canPostAds: boolean;
  walletBalancePkr: number;
  resetTokenHash?: string;
  resetTokenExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCredentialAccount {
  id: string;
  username: string;
  role: StoredUserRole;
  displayName: string;
  showroomName?: string;
  phone: string;
  city: string;
  email: string;
  disabled: boolean;
  canPostAds: boolean;
  walletBalancePkr: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServerVehicleRecord {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerType: 'individual' | 'dealer';
  sellerPhone: string;
  sellerVerified: boolean;
  dealerId?: string;
  title: string;
  make: string;
  model: string;
  variant?: string;
  year: number;
  regYear: number;
  pricePkr: number;
  negotiable: boolean;
  mileageKm: number;
  engineCc: number;
  transmission: 'Automatic' | 'Manual' | 'CVT' | 'DCT';
  fuelType: 'Petrol' | 'Hybrid' | 'Electric' | 'Diesel' | 'CNG';
  bodyType: 'Sedan' | 'Hatchback' | 'SUV' | 'Crossover' | 'Pickup' | 'MPV' | 'Coupe';
  assembly: 'Local' | 'Imported';
  color: string;
  city: string;
  regCity: string;
  description: string;
  images: string[];
  condition: {
    accidentHistory: 'None' | 'Minor Touchup' | 'Major Accident';
    engine: number;
    exterior: number;
    interior: number;
    previousOwners: number;
  };
  status: 'draft' | 'pending' | 'active' | 'rejected' | 'sold';
  rejectionReason?: string;
  isFeatured: boolean;
  featuredStatus?: 'none' | 'pending_payment' | 'featured' | 'rejected';
  assignedBy?: string;
  assignedNote?: string;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServerFeaturedPayment {
  id: string;
  userId: string;
  username?: string;
  userName: string;
  userEmail: string;
  requestType: 'featured_ad' | 'wallet_topup';
  vehicleId?: string;
  vehicleTitle?: string;
  packageName: string;
  amountPkr: number;
  paymentMethod: 'Bank Transfer' | 'Easypaisa' | 'JazzCash' | 'Raast' | 'Account Balance';
  transactionRef: string;
  senderAccount: string;
  proofImageUrl?: string;
  status: 'pending_verification' | 'verified' | 'rejected';
  adminNote?: string;
  verifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface PersistedMarketplaceStore {
  adminCredential?: {
    username: string;
    passwordHash: string;
    passwordSalt: string;
    updatedAt: string;
  };
  accounts: StoredCredentialAccount[];
  vehicles: ServerVehicleRecord[];
  vehicleOverlays: Record<string, Partial<ServerVehicleRecord>>;
  deletedVehicleIds: string[];
  payments: ServerFeaturedPayment[];
}

export interface SessionTokenPayload {
  sub: string;
  username: string;
  role: StoredUserRole;
  displayName: string;
  email: string;
  exp: number;
}

const baseDir = import.meta?.url
  ? path.dirname(fileURLToPath(import.meta.url))
  : process.cwd();

const isServerlessRuntime = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);

const STORE_FILE = process.env.MOVE_WHEELS_AUTH_STORE_FILE
  ? path.resolve(process.env.MOVE_WHEELS_AUTH_STORE_FILE)
  : isServerlessRuntime
    ? path.resolve('/tmp', 'move-wheels-auth-store.json')
    : import.meta?.url
      ? path.resolve(baseDir, '../../data/auth-store.json')
      : path.resolve(baseDir, 'backend/data/auth-store.json');

function createEmptyStore(): PersistedMarketplaceStore {
  return {
    accounts: [],
    vehicles: [],
    vehicleOverlays: {},
    deletedVehicleIds: [],
    payments: [],
  };
}

let cachedStore: PersistedMarketplaceStore | null = null;

function readStore(): PersistedMarketplaceStore {
  if (cachedStore) return cachedStore;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedMarketplaceStore>;
      cachedStore = {
        adminCredential: parsed.adminCredential,
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : [],
        vehicleOverlays:
          parsed.vehicleOverlays && typeof parsed.vehicleOverlays === 'object'
            ? parsed.vehicleOverlays
            : {},
        deletedVehicleIds: Array.isArray(parsed.deletedVehicleIds)
          ? parsed.deletedVehicleIds
          : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      };
      return cachedStore;
    }
  } catch {
    // Fall back to fresh in-memory store
  }
  cachedStore = createEmptyStore();
  return cachedStore;
}

function writeStore(store: PersistedMarketplaceStore): void {
  cachedStore = store;
  try {
    const dir = path.dirname(STORE_FILE);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Keep cached in-memory store if filesystem is restricted
  }
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function verifyEnvAdminPassword(candidate: string, configured: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const configuredDigest = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(candidateDigest, configuredDigest);
}

export function toPublicAccount(account: StoredCredentialAccount): PublicCredentialAccount {
  return {
    id: account.id,
    username: account.username,
    role: account.role,
    displayName: account.displayName,
    showroomName: account.showroomName,
    phone: account.phone,
    city: account.city,
    email: account.email,
    disabled: account.disabled,
    canPostAds: account.canPostAds,
    walletBalancePkr: account.walletBalancePkr,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

export function getAdminAuthStatus(): { adminConfigured: boolean; adminUsername: string } {
  const store = readStore();
  const configuredViaEnv = Boolean(process.env.ADMIN_DEFAULT_PASSWORD || env.adminDefaultPassword);
  const configuredViaClaim = Boolean(store.adminCredential?.passwordHash);
  return {
    adminConfigured: configuredViaEnv || configuredViaClaim,
    adminUsername: (process.env.ADMIN_DEFAULT_USERNAME || env.adminDefaultUsername || 'administrator')
      .trim()
      .toLowerCase(),
  };
}

export function issueSessionToken(payload: Omit<SessionTokenPayload, 'exp'>): string {
  const fullPayload: SessionTokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.authTokenSecret)
    .update(encoded)
    .digest('base64url');
  return `mw.${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token.startsWith('mw.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', env.authTokenSecret)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed?.sub || !parsed?.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAdminPublicAccount(): PublicCredentialAccount {
  const { adminUsername } = getAdminAuthStatus();
  const now = new Date().toISOString();
  return {
    id: 'local_admin_root',
    username: adminUsername,
    role: 'super_admin',
    displayName: 'Administrator',
    phone: '+923000000000',
    city: 'Islamabad',
    email: `${adminUsername}@movewheels.pk`,
    disabled: false,
    canPostAds: true,
    walletBalancePkr: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function setupInitialAdmin(password: string, requestedUsername?: string): {
  account: PublicCredentialAccount;
  token: string;
} {
  const status = getAdminAuthStatus();
  if (status.adminConfigured) {
    const err = new Error('Administrator account is already configured. Sign in with your username and password.');
    (err as any).statusCode = 409;
    (err as any).code = 'ADMIN_ALREADY_CONFIGURED';
    throw err;
  }
  const normalizedUsername = (requestedUsername || status.adminUsername).trim().toLowerCase();
  if (normalizedUsername !== status.adminUsername) {
    const err = new Error(`Initial administrator username must be "${status.adminUsername}".`);
    (err as any).statusCode = 400;
    (err as any).code = 'INVALID_ADMIN_USERNAME';
    throw err;
  }

  const store = readStore();
  const { salt, hash } = hashPassword(password);
  store.adminCredential = {
    username: status.adminUsername,
    passwordHash: hash,
    passwordSalt: salt,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);

  const account = getAdminPublicAccount();
  const token = issueSessionToken({
    sub: account.id,
    username: account.username,
    role: 'super_admin',
    displayName: account.displayName,
    email: account.email,
  });
  return { account, token };
}

export function registerCredentialAccount(input: {
  username: string;
  password: string;
  accountType: 'user' | 'dealer';
  displayName: string;
  showroomName?: string;
  phone: string;
  city: string;
  email?: string;
}): { account: PublicCredentialAccount; token: string } {
  const normalizedUsername = input.username.trim().toLowerCase();
  const { adminUsername } = getAdminAuthStatus();
  if (normalizedUsername === adminUsername || normalizedUsername === 'administrator') {
    const err = new Error('This username is reserved for platform administration.');
    (err as any).statusCode = 409;
    (err as any).code = 'USERNAME_RESERVED';
    throw err;
  }

  const store = readStore();
  if (store.accounts.some((acc) => acc.username === normalizedUsername)) {
    const err = new Error('This username is already registered. Please choose another username or sign in.');
    (err as any).statusCode = 409;
    (err as any).code = 'USERNAME_EXISTS';
    throw err;
  }

  const { salt, hash } = hashPassword(input.password);
  const now = new Date().toISOString();
  const id = `acc_${crypto.randomBytes(8).toString('hex')}`;
  const role: StoredUserRole = input.accountType === 'dealer' ? 'dealer' : 'seller';
  const account: StoredCredentialAccount = {
    id,
    username: normalizedUsername,
    passwordHash: hash,
    passwordSalt: salt,
    role,
    displayName: input.displayName.trim(),
    showroomName: input.accountType === 'dealer' ? (input.showroomName || input.displayName).trim() : undefined,
    phone: input.phone.trim(),
    city: input.city.trim(),
    email: (input.email || `${normalizedUsername}@movewheels.pk`).trim(),
    disabled: false,
    canPostAds: true,
    walletBalancePkr: 0,
    createdAt: now,
    updatedAt: now,
  };

  store.accounts.push(account);
  writeStore(store);

  const pub = toPublicAccount(account);
  const token = issueSessionToken({
    sub: pub.id,
    username: pub.username,
    role: pub.role,
    displayName: pub.displayName,
    email: pub.email,
  });
  return { account: pub, token };
}

export function authenticateCredentialAccount(input: {
  username: string;
  password: string;
  expectedRole?: 'user' | 'dealer' | 'admin';
}): { account: PublicCredentialAccount; token: string } {
  const normalizedUsername = input.username.trim().toLowerCase();
  const { adminConfigured, adminUsername } = getAdminAuthStatus();
  const store = readStore();

  // Check administrator credential first
  if (normalizedUsername === adminUsername) {
    if (input.expectedRole && input.expectedRole !== 'admin') {
      const err = new Error('Administrator accounts must sign in through the Administrator Login tab.');
      (err as any).statusCode = 403;
      (err as any).code = 'ROLE_MISMATCH';
      throw err;
    }
    if (!adminConfigured) {
      const err = new Error('Administrator password has not been initialized yet. Use First-Run Admin Setup below.');
      (err as any).statusCode = 401;
      (err as any).code = 'ADMIN_SETUP_REQUIRED';
      throw err;
    }

    const envPass = process.env.ADMIN_DEFAULT_PASSWORD || env.adminDefaultPassword;
    const valid = envPass
      ? verifyEnvAdminPassword(input.password, envPass)
      : Boolean(
          store.adminCredential &&
            verifyPassword(input.password, store.adminCredential.passwordSalt, store.adminCredential.passwordHash)
        );

    if (!valid) {
      const err = new Error('Invalid administrator username or password.');
      (err as any).statusCode = 401;
      (err as any).code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const account = getAdminPublicAccount();
    const token = issueSessionToken({
      sub: account.id,
      username: account.username,
      role: 'super_admin',
      displayName: account.displayName,
      email: account.email,
    });
    return { account, token };
  }

  // Standard or Dealer registered account
  const found = store.accounts.find((acc) => acc.username === normalizedUsername);
  if (!found || !verifyPassword(input.password, found.passwordSalt, found.passwordHash)) {
    const err = new Error('Invalid username or password.');
    (err as any).statusCode = 401;
    (err as any).code = 'INVALID_CREDENTIALS';
    throw err;
  }

  if (found.disabled) {
    const err = new Error('Your username and password have been disabled by the administrator.');
    (err as any).statusCode = 403;
    (err as any).code = 'ACCOUNT_DISABLED';
    throw err;
  }

  if (input.expectedRole === 'dealer' && found.role !== 'dealer') {
    const err = new Error('This is a Normal User account. Please sign in under Normal User Login.');
    (err as any).statusCode = 403;
    (err as any).code = 'ROLE_MISMATCH';
    throw err;
  }
  if (input.expectedRole === 'user' && (found.role === 'dealer' || found.role === 'admin' || found.role === 'super_admin')) {
    const err = new Error('Dealer and Admin accounts must sign in under their own login tab.');
    (err as any).statusCode = 403;
    (err as any).code = 'ROLE_MISMATCH';
    throw err;
  }
  if (input.expectedRole === 'admin' && found.role !== 'admin' && found.role !== 'super_admin') {
    const err = new Error('This account does not have Administrator access.');
    (err as any).statusCode = 403;
    (err as any).code = 'ADMIN_REQUIRED';
    throw err;
  }

  const pub = toPublicAccount(found);
  const token = issueSessionToken({
    sub: pub.id,
    username: pub.username,
    role: pub.role,
    displayName: pub.displayName,
    email: pub.email,
  });
  return { account: pub, token };
}

export function getAccountById(accountId: string): PublicCredentialAccount | null {
  if (accountId === 'local_admin_root') {
    return getAdminPublicAccount();
  }
  const store = readStore();
  const found = store.accounts.find((a) => a.id === accountId);
  return found ? toPublicAccount(found) : null;
}

export function listAllCredentialAccounts(): PublicCredentialAccount[] {
  const store = readStore();
  return store.accounts.map(toPublicAccount);
}

export function updateCredentialAccountByAdmin(
  accountId: string,
  updates: {
    disabled?: boolean;
    canPostAds?: boolean;
    role?: StoredUserRole;
    walletBalancePkr?: number;
    newPassword?: string;
  }
): PublicCredentialAccount {
  const store = readStore();
  const idx = store.accounts.findIndex((a) => a.id === accountId);
  if (idx === -1) {
    const err = new Error('User account not found.');
    (err as any).statusCode = 404;
    (err as any).code = 'ACCOUNT_NOT_FOUND';
    throw err;
  }
  const current = store.accounts[idx];
  const updated: StoredCredentialAccount = {
    ...current,
    disabled: updates.disabled !== undefined ? updates.disabled : current.disabled,
    canPostAds: updates.canPostAds !== undefined ? updates.canPostAds : current.canPostAds,
    role: updates.role !== undefined ? updates.role : current.role,
    walletBalancePkr:
      updates.walletBalancePkr !== undefined ? updates.walletBalancePkr : current.walletBalancePkr,
    updatedAt: new Date().toISOString(),
  };

  if (updates.newPassword) {
    const { salt, hash } = hashPassword(updates.newPassword);
    updated.passwordSalt = salt;
    updated.passwordHash = hash;
  }

  store.accounts[idx] = updated;
  writeStore(store);
  return toPublicAccount(updated);
}

export function getPublicMarketplaceState(): {
  vehicles: ServerVehicleRecord[];
  overlays: Record<string, Partial<ServerVehicleRecord>>;
  deletedVehicleIds: string[];
} {
  const store = readStore();
  return {
    vehicles: store.vehicles,
    overlays: store.vehicleOverlays,
    deletedVehicleIds: store.deletedVehicleIds,
  };
}

export function saveServerVehicle(
  record: Omit<ServerVehicleRecord, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount'> & { id?: string }
): ServerVehicleRecord {
  const store = readStore();
  const now = new Date().toISOString();
  const id = record.id || `veh_${crypto.randomBytes(6).toString('hex')}`;
  const existingIdx = store.vehicles.findIndex((v) => v.id === id);

  if (existingIdx !== -1) {
    const updated: ServerVehicleRecord = {
      ...store.vehicles[existingIdx],
      ...record,
      id,
      updatedAt: now,
    };
    store.vehicles[existingIdx] = updated;
    writeStore(store);
    return updated;
  }

  const created: ServerVehicleRecord = {
    ...record,
    id,
    viewsCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  store.vehicles.push(created);
  store.deletedVehicleIds = store.deletedVehicleIds.filter((delId) => delId !== id);
  writeStore(store);
  return created;
}

export function patchServerVehicle(
  vehicleId: string,
  actorUid: string,
  isActorAdmin: boolean,
  updates: Partial<ServerVehicleRecord>
): ServerVehicleRecord | Partial<ServerVehicleRecord> {
  const store = readStore();
  const now = new Date().toISOString();
  const existingIdx = store.vehicles.findIndex((v) => v.id === vehicleId);

  if (existingIdx !== -1) {
    const current = store.vehicles[existingIdx];
    if (!isActorAdmin && current.sellerId !== actorUid) {
      const err = new Error('You do not have permission to edit this advertisement.');
      (err as any).statusCode = 403;
      (err as any).code = 'FORBIDDEN';
      throw err;
    }
    const next: ServerVehicleRecord = {
      ...current,
      ...updates,
      id: vehicleId,
      sellerId: isActorAdmin && updates.sellerId ? updates.sellerId : current.sellerId,
      updatedAt: now,
    };
    store.vehicles[existingIdx] = next;
    writeStore(store);
    return next;
  }

  if (!isActorAdmin) {
    const err = new Error('Only administrators can modify external or featured catalog ads.');
    (err as any).statusCode = 403;
    (err as any).code = 'FORBIDDEN';
    throw err;
  }

  const overlay = {
    ...(store.vehicleOverlays[vehicleId] || {}),
    ...updates,
    id: vehicleId,
    updatedAt: now,
  };
  store.vehicleOverlays[vehicleId] = overlay;
  writeStore(store);
  return overlay;
}

export function deleteServerVehicle(
  vehicleId: string,
  actorUid: string,
  isActorAdmin: boolean
): void {
  const store = readStore();
  const existingIdx = store.vehicles.findIndex((v) => v.id === vehicleId);
  if (existingIdx !== -1) {
    const current = store.vehicles[existingIdx];
    if (!isActorAdmin && current.sellerId !== actorUid) {
      const err = new Error('You do not have permission to delete this advertisement.');
      (err as any).statusCode = 403;
      (err as any).code = 'FORBIDDEN';
      throw err;
    }
    store.vehicles.splice(existingIdx, 1);
  } else if (!isActorAdmin) {
    const err = new Error('Only administrators can remove external catalog listings.');
    (err as any).statusCode = 403;
    (err as any).code = 'FORBIDDEN';
    throw err;
  }

  delete store.vehicleOverlays[vehicleId];
  if (!store.deletedVehicleIds.includes(vehicleId)) {
    store.deletedVehicleIds.push(vehicleId);
  }
  writeStore(store);
}

function hashResetCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

export function requestAccountPasswordReset(usernameOrEmail: string): {
  account: PublicCredentialAccount;
  resetCode: string;
} | null {
  const normalized = usernameOrEmail.trim().toLowerCase();
  const store = readStore();
  const idx = store.accounts.findIndex(
    (a) => a.username === normalized || a.email.toLowerCase() === normalized
  );
  if (idx === -1) return null;
  const account = store.accounts[idx];
  if (account.disabled) {
    const err = new Error('This account has been disabled by the administrator.');
    (err as any).statusCode = 403;
    (err as any).code = 'ACCOUNT_DISABLED';
    throw err;
  }

  const resetCode = String(crypto.randomInt(100000, 999999));
  const updated: StoredCredentialAccount = {
    ...account,
    resetTokenHash: hashResetCode(resetCode),
    resetTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.accounts[idx] = updated;
  writeStore(store);
  return { account: toPublicAccount(updated), resetCode };
}

export function resetAccountPasswordWithCode(input: {
  usernameOrEmail: string;
  resetCode: string;
  newPassword: string;
}): PublicCredentialAccount {
  const normalized = input.usernameOrEmail.trim().toLowerCase();
  const store = readStore();
  const idx = store.accounts.findIndex(
    (a) => a.username === normalized || a.email.toLowerCase() === normalized
  );
  if (idx === -1) {
    const err = new Error('Invalid reset request or account not found.');
    (err as any).statusCode = 400;
    (err as any).code = 'INVALID_RESET_CODE';
    throw err;
  }

  const account = store.accounts[idx];
  if (account.disabled) {
    const err = new Error('This account has been disabled by the administrator.');
    (err as any).statusCode = 403;
    (err as any).code = 'ACCOUNT_DISABLED';
    throw err;
  }

  if (!account.resetTokenHash || !account.resetTokenExpiresAt) {
    const err = new Error('No active password reset code found. Request a new code first.');
    (err as any).statusCode = 400;
    (err as any).code = 'INVALID_RESET_CODE';
    throw err;
  }

  if (Date.now() > new Date(account.resetTokenExpiresAt).getTime()) {
    const err = new Error('Password reset code has expired. Please request a new code.');
    (err as any).statusCode = 400;
    (err as any).code = 'RESET_CODE_EXPIRED';
    throw err;
  }

  const candidateHash = Buffer.from(hashResetCode(input.resetCode), 'hex');
  const expectedHash = Buffer.from(account.resetTokenHash, 'hex');
  if (candidateHash.length !== expectedHash.length || !crypto.timingSafeEqual(candidateHash, expectedHash)) {
    const err = new Error('Invalid password reset code.');
    (err as any).statusCode = 400;
    (err as any).code = 'INVALID_RESET_CODE';
    throw err;
  }

  const { salt, hash } = hashPassword(input.newPassword);
  const updated: StoredCredentialAccount = {
    ...account,
    passwordHash: hash,
    passwordSalt: salt,
    resetTokenHash: undefined,
    resetTokenExpiresAt: undefined,
    updatedAt: new Date().toISOString(),
  };
  store.accounts[idx] = updated;
  writeStore(store);
  return toPublicAccount(updated);
}

export function createServerPayment(
  actor: { uid: string; username?: string; displayName: string; email: string },
  input: {
    requestType: 'featured_ad' | 'wallet_topup';
    vehicleId?: string;
    vehicleTitle?: string;
    packageName: string;
    amountPkr: number;
    paymentMethod: 'Bank Transfer' | 'Easypaisa' | 'JazzCash' | 'Raast' | 'Account Balance';
    transactionRef: string;
    senderAccount: string;
    proofImageUrl?: string;
  }
): ServerFeaturedPayment {
  const store = readStore();
  if (input.requestType === 'featured_ad' && !input.vehicleId) {
    const err = new Error('Please select a vehicle advertisement to promote.');
    (err as any).statusCode = 400;
    (err as any).code = 'VEHICLE_REQUIRED';
    throw err;
  }

  const account = store.accounts.find((a) => a.id === actor.uid);
  if (input.requestType === 'featured_ad' && input.paymentMethod === 'Account Balance') {
    const balance = account?.walletBalancePkr || 0;
    if (balance < input.amountPkr) {
      const err = new Error(
        `Insufficient verified account balance (Rs. ${balance.toLocaleString()}) to cover Rs. ${input.amountPkr.toLocaleString()}.`
      );
      (err as any).statusCode = 400;
      (err as any).code = 'INSUFFICIENT_BALANCE';
      throw err;
    }
  }

  const now = new Date().toISOString();
  const payment: ServerFeaturedPayment = {
    id: `spay_${crypto.randomBytes(6).toString('hex')}`,
    userId: actor.uid,
    username: actor.username,
    userName: actor.displayName,
    userEmail: actor.email || account?.email || 'member@movewheels.pk',
    requestType: input.requestType,
    vehicleId: input.vehicleId,
    vehicleTitle: input.vehicleTitle,
    packageName: input.packageName,
    amountPkr: Math.round(input.amountPkr),
    paymentMethod: input.paymentMethod,
    transactionRef: input.transactionRef,
    senderAccount: input.senderAccount,
    proofImageUrl: input.proofImageUrl,
    status: 'pending_verification',
    createdAt: now,
    updatedAt: now,
  };

  store.payments.push(payment);
  writeStore(store);
  return payment;
}

export function listServerPaymentsForUser(userId: string): ServerFeaturedPayment[] {
  const store = readStore();
  return store.payments.filter((p) => p.userId === userId);
}

export function listAllServerPayments(): ServerFeaturedPayment[] {
  const store = readStore();
  return store.payments;
}

export function verifyServerPayment(
  paymentId: string,
  decision: 'verified' | 'rejected',
  adminUid: string,
  adminNote?: string
): {
  payment: ServerFeaturedPayment;
  updatedAccount: PublicCredentialAccount | null;
} {
  const store = readStore();
  const idx = store.payments.findIndex((p) => p.id === paymentId);
  if (idx === -1) {
    const err = new Error('Payment record not found.');
    (err as any).statusCode = 404;
    (err as any).code = 'PAYMENT_NOT_FOUND';
    throw err;
  }

  const payment = store.payments[idx];
  if (payment.status !== 'pending_verification') {
    const err = new Error(`This payment has already been ${payment.status}.`);
    (err as any).statusCode = 409;
    (err as any).code = 'PAYMENT_ALREADY_PROCESSED';
    throw err;
  }

  const accIdx = store.accounts.findIndex((a) => a.id === payment.userId);
  const targetAccount = accIdx !== -1 ? store.accounts[accIdx] : null;
  const currentWallet = targetAccount?.walletBalancePkr || 0;

  if (
    decision === 'verified' &&
    payment.requestType === 'featured_ad' &&
    payment.paymentMethod === 'Account Balance' &&
    currentWallet < payment.amountPkr
  ) {
    const err = new Error(
      `Insufficient verified account balance (Rs. ${currentWallet.toLocaleString()}) to cover Rs. ${payment.amountPkr.toLocaleString()}.`
    );
    (err as any).statusCode = 400;
    (err as any).code = 'INSUFFICIENT_BALANCE';
    throw err;
  }

  const now = new Date().toISOString();
  const updatedPayment: ServerFeaturedPayment = {
    ...payment,
    status: decision,
    adminNote:
      (adminNote ||
        (decision === 'verified'
          ? 'Verified by Move Wheels Administrator'
          : 'Payment reference could not be verified'))
        .trim()
        .slice(0, 300),
    verifiedBy: adminUid,
    updatedAt: now,
  };
  store.payments[idx] = updatedPayment;

  let updatedAccountPublic: PublicCredentialAccount | null = null;
  if (decision === 'verified') {
    if (payment.requestType === 'wallet_topup' && accIdx !== -1 && targetAccount) {
      store.accounts[accIdx] = {
        ...targetAccount,
        walletBalancePkr: currentWallet + payment.amountPkr,
        updatedAt: now,
      };
      updatedAccountPublic = toPublicAccount(store.accounts[accIdx]);
    } else if (payment.requestType === 'featured_ad') {
      if (payment.paymentMethod === 'Account Balance' && accIdx !== -1 && targetAccount) {
        store.accounts[accIdx] = {
          ...targetAccount,
          walletBalancePkr: Math.max(0, currentWallet - payment.amountPkr),
          updatedAt: now,
        };
        updatedAccountPublic = toPublicAccount(store.accounts[accIdx]);
      }
      if (payment.vehicleId) {
        const vehIdx = store.vehicles.findIndex((v) => v.id === payment.vehicleId);
        if (vehIdx !== -1) {
          const v = store.vehicles[vehIdx];
          store.vehicles[vehIdx] = {
            ...v,
            isFeatured: true,
            featuredStatus: 'featured',
            status: v.status === 'pending' || v.status === 'draft' ? 'active' : v.status,
            updatedAt: now,
          };
        } else {
          store.vehicleOverlays[payment.vehicleId] = {
            ...(store.vehicleOverlays[payment.vehicleId] || {}),
            id: payment.vehicleId,
            isFeatured: true,
            featuredStatus: 'featured',
            status: 'active',
            updatedAt: now,
          };
        }
      }
    }
  } else if (decision === 'rejected' && payment.requestType === 'featured_ad' && payment.vehicleId) {
    const vehIdx = store.vehicles.findIndex((v) => v.id === payment.vehicleId);
    if (vehIdx !== -1) {
      store.vehicles[vehIdx] = {
        ...store.vehicles[vehIdx],
        featuredStatus: 'rejected',
        updatedAt: now,
      };
    }
  }

  writeStore(store);
  return { payment: updatedPayment, updatedAccount: updatedAccountPublic };
}

