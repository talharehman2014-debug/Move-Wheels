import { auth } from '../lib/firebase';
import {
  CredentialAccountSummary,
  FeaturedPayment,
  FeaturedPaymentMethod,
  FeaturedPaymentRequestType,
  LoginRoleIntent,
  UserRole,
  Vehicle,
} from '../types/marketplace';

export interface UploadedImageMetadata {
  url: string;
  thumbnailUrl: string;
  provider: 'cloudinary' | 'local';
  publicId: string;
  bytes: number;
  mimeType: string;
}

export interface ComparisonAnalysisResult {
  count: number;
  highlights: {
    mostAffordableId: string;
    mostAffordableLabel: string;
    mostAirbagsId: string;
    mostAirbagsLabel: string;
    highestGroundClearanceId: string;
    highestGroundClearanceLabel: string;
    mostEfficientId: string;
    mostEfficientLabel: string;
  };
}

export interface MasterMakeSummary {
  id: string;
  name: string;
  country: string;
  modelCount: number;
}

export interface MasterModelItem {
  makeId: string;
  makeName: string;
  id: string;
  name: string;
  bodyType: string;
  variants: string[];
  generations: string[];
}

export interface MasterCityItem {
  id: string;
  name: string;
  province: string;
}

export interface AuthSetupStatus {
  adminConfigured: boolean;
  adminUsername: string;
}

export interface EmailDeliveryInfo {
  delivered: boolean;
  provider: string;
  mode: string;
}

export interface CredentialAuthResponse {
  account: CredentialAccountSummary;
  token: string;
  emailDelivery?: EmailDeliveryInfo | null;
}

export interface ServerMarketplaceState {
  vehicles: Vehicle[];
  overlays: Record<string, Partial<Vehicle>>;
  deletedVehicleIds: string[];
}

let memoryTokenGetter: (() => string | null) | null = null;

export function setServerAuthTokenGetter(getter: () => string | null) {
  memoryTokenGetter = getter;
}

async function getAuthHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const memoryToken = memoryTokenGetter ? memoryTokenGetter() : null;
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
    return headers;
  }

  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const token = await currentUser.getIdToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Proceed without token if unavailable
    }
  }
  return headers;
}

async function parseApiJson<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok || !json?.success) {
    const details = Array.isArray(json?.error?.details)
      ? json.error.details.map((d: any) => d.message).join(', ')
      : '';
    throw new Error(
      details
        ? `${json?.error?.message || 'Request failed'} (${details})`
        : json?.error?.message || `API request failed (${res.status})`
    );
  }
  return json.data as T;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;

export async function fetchAuthSetupStatus(): Promise<AuthSetupStatus> {
  const res = await fetch(apiUrl('/api/v1/auth/status'));
  return parseApiJson<AuthSetupStatus>(res);
}

export async function setupInitialAdminApi(payload: {
  username?: string;
  password: string;
}): Promise<CredentialAuthResponse> {
  const res = await fetch(apiUrl('/api/v1/auth/admin/setup'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiJson<CredentialAuthResponse>(res);
}

export async function registerAccountApi(payload: {
  username: string;
  password: string;
  accountType: 'user' | 'dealer';
  displayName: string;
  showroomName?: string;
  phone: string;
  city: string;
  email?: string;
}): Promise<CredentialAuthResponse> {
  const res = await fetch(apiUrl('/api/v1/auth/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiJson<CredentialAuthResponse>(res);
}

export async function loginAccountApi(payload: {
  username: string;
  password: string;
  expectedRole?: LoginRoleIntent;
}): Promise<CredentialAuthResponse> {
  const res = await fetch(apiUrl('/api/v1/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiJson<CredentialAuthResponse>(res);
}

export async function fetchCurrentSessionApi(): Promise<{
  actor: { uid: string; role: UserRole; authSource: string };
  account: CredentialAccountSummary | null;
}> {
  const headers = await getAuthHeaders();
  const res = await fetch(apiUrl('/api/v1/auth/session'), { headers });
  return parseApiJson(res);
}

export async function forgotPasswordApi(payload: {
  usernameOrEmail: string;
}): Promise<{ requested: boolean; emailMode: string; message: string }> {
  const res = await fetch(apiUrl('/api/v1/auth/forgot-password'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiJson(res);
}

export async function resetPasswordApi(payload: {
  usernameOrEmail: string;
  resetCode: string;
  newPassword: string;
}): Promise<{
  reset: boolean;
  account: CredentialAccountSummary;
  emailDelivery?: EmailDeliveryInfo | null;
}> {
  const res = await fetch(apiUrl('/api/v1/auth/reset-password'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseApiJson(res);
}

export async function fetchAdminAccountsApi(): Promise<CredentialAccountSummary[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(apiUrl('/api/v1/auth/admin/accounts'), { headers });
  return parseApiJson<CredentialAccountSummary[]>(res);
}

export async function createAdminAccountApi(payload: {
  username: string;
  password: string;
  accountType: 'user' | 'dealer';
  displayName: string;
  showroomName?: string;
  phone: string;
  city: string;
  email?: string;
}): Promise<CredentialAccountSummary> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl('/api/v1/auth/admin/accounts'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiJson<CredentialAccountSummary>(res);
}

export async function updateAdminAccountApi(
  accountId: string,
  updates: {
    disabled?: boolean;
    canPostAds?: boolean;
    role?: UserRole;
    walletBalancePkr?: number;
    newPassword?: string;
  }
): Promise<CredentialAccountSummary> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl(`/api/v1/auth/admin/accounts/${encodeURIComponent(accountId)}`), {
    method: 'PATCH',
    headers,
    body: JSON.stringify(updates),
  });
  return parseApiJson<CredentialAccountSummary>(res);
}

export async function fetchServerMarketplaceState(): Promise<ServerMarketplaceState> {
  const res = await fetch(apiUrl('/api/v1/marketplace/state'));
  return parseApiJson<ServerMarketplaceState>(res);
}

export async function saveServerVehicleApi(payload: Record<string, any>): Promise<Vehicle> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl('/api/v1/marketplace/vehicles'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiJson<Vehicle>(res);
}

export async function patchServerVehicleApi(
  vehicleId: string,
  updates: Record<string, any>
): Promise<Partial<Vehicle>> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl(`/api/v1/marketplace/vehicles/${encodeURIComponent(vehicleId)}`), {
    method: 'PATCH',
    headers,
    body: JSON.stringify(updates),
  });
  return parseApiJson<Partial<Vehicle>>(res);
}

export async function deleteServerVehicleApi(vehicleId: string): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(apiUrl(`/api/v1/marketplace/vehicles/${encodeURIComponent(vehicleId)}`), {
    method: 'DELETE',
    headers,
  });
  await parseApiJson<{ deleted: boolean }>(res);
}

export async function submitServerPaymentApi(payload: {
  requestType: FeaturedPaymentRequestType;
  vehicleId?: string;
  vehicleTitle?: string;
  packageName: string;
  amountPkr: number;
  paymentMethod: FeaturedPaymentMethod;
  transactionRef: string;
  senderAccount: string;
  proofImageUrl?: string;
}): Promise<FeaturedPayment> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl('/api/v1/marketplace/payments'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiJson<FeaturedPayment>(res);
}

export async function fetchMyServerPaymentsApi(): Promise<FeaturedPayment[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(apiUrl('/api/v1/marketplace/payments/my'), { headers });
  return parseApiJson<FeaturedPayment[]>(res);
}

export async function fetchAdminServerPaymentsApi(): Promise<FeaturedPayment[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(apiUrl('/api/v1/marketplace/payments'), { headers });
  return parseApiJson<FeaturedPayment[]>(res);
}

export async function verifyServerPaymentApi(
  paymentId: string,
  decision: 'verified' | 'rejected',
  adminNote?: string
): Promise<{ payment: FeaturedPayment; updatedAccount: CredentialAccountSummary | null }> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl(`/api/v1/marketplace/payments/${encodeURIComponent(paymentId)}/verify`), {
    method: 'POST',
    headers,
    body: JSON.stringify({ decision, adminNote }),
  });
  return parseApiJson(res);
}

export async function uploadVehicleImagesToApi(
  files: File[]
): Promise<UploadedImageMetadata[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('images', file);
  }
  const headers = await getAuthHeaders();
  const res = await fetch(apiUrl('/api/v1/uploads/images'), {
    method: 'POST',
    headers,
    body: formData,
  });
  return parseApiJson<UploadedImageMetadata[]>(res);
}

export async function validateListingOnServer(payload: {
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
  transmission: string;
  fuelType: string;
  bodyType: string;
  assembly: string;
  color: string;
  city: string;
  regCity: string;
  description: string;
  sellerName: string;
  sellerPhone: string;
  images: string[];
}): Promise<{
  valid: boolean;
  slug: string;
  formattedPricePkr: string;
  sanitizedTitle: string;
  sanitizedDescription: string;
}> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl('/api/v1/listings/validate'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiJson(res);
}

export async function analyzeComparisonOnServer(
  vehicles: {
    id: string;
    label: string;
    pricePkr: number;
    engineCc?: number;
    airbags?: number;
    groundClearanceMm?: number;
    fuelType?: string;
  }[]
): Promise<ComparisonAnalysisResult> {
  const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(apiUrl('/api/v1/comparisons/analyze'), {
    method: 'POST',
    headers,
    body: JSON.stringify({ vehicles }),
  });
  return parseApiJson<ComparisonAnalysisResult>(res);
}

export async function fetchMasterMakes(): Promise<MasterMakeSummary[]> {
  const res = await fetch(apiUrl('/api/v1/makes'));
  return parseApiJson<MasterMakeSummary[]>(res);
}

export async function fetchMasterModels(make?: string): Promise<MasterModelItem[]> {
  const qs = make ? `?make=${encodeURIComponent(make)}` : '';
  const res = await fetch(apiUrl(`/api/v1/models${qs}`));
  return parseApiJson<MasterModelItem[]>(res);
}

export async function fetchMasterCities(): Promise<MasterCityItem[]> {
  const res = await fetch(apiUrl('/api/v1/cities'));
  return parseApiJson<MasterCityItem[]>(res);
}

export async function fetchMasterFeatures(): Promise<string[]> {
  const res = await fetch(apiUrl('/api/v1/vehicle-features'));
  return parseApiJson<string[]>(res);
}

export async function dispatchEmailNotification(payload: {
  type:
    | 'listing_submitted'
    | 'listing_approved'
    | 'listing_rejected'
    | 'buyer_inquiry'
    | 'dealer_verification'
    | 'support_ticket'
    | 'featured_payment';
  recipientEmail: string;
  recipientName: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (!auth.currentUser && !(memoryTokenGetter && memoryTokenGetter())) return;
  try {
    const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
    await fetch(apiUrl('/api/v1/notifications/email'), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking email dispatch
  }
}
