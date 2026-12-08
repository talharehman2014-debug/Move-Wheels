/**
 * Move Wheels Firestore Rules Security Verification Suite
 * Validates the Dirty Dozen adversarial payloads against firestore.rules logic.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcingGate: string;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Privilege Escalation on User Create',
    collection: 'users/attacker_1',
    operation: 'create',
    payload: { uid: 'attacker_1', displayName: 'Evil', email: 'e@test.pk', role: 'super_admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().role == "buyer" || isBootstrapAdmin()'
  },
  {
    id: 2,
    name: 'Role Tampering on User Update',
    collection: 'users/user_1',
    operation: 'update',
    payload: { role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().role == existing().role && affectedKeys().hasOnly([...])'
  },
  {
    id: 3,
    name: 'PII Scraping on /users List',
    collection: 'users',
    operation: 'list',
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'allow list: if isBootstrapAdmin()'
  },
  {
    id: 4,
    name: 'Spoofed Vehicle Seller ID',
    collection: 'vehicles/veh_spoof',
    operation: 'create',
    payload: { id: 'veh_spoof', sellerId: 'victim_uid', status: 'pending' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().sellerId == request.auth.uid'
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Vehicle Create',
    collection: 'vehicles/veh_shadow',
    operation: 'create',
    payload: { id: 'veh_shadow', isFeatured: true, sellerVerified: true, shadowFlag: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'data.keys().hasOnly([...]) && incoming().isFeatured == false && incoming().sellerVerified == false'
  },
  {
    id: 6,
    name: 'Status Bypass on Vehicle Create',
    collection: 'vehicles/veh_bypass',
    operation: 'create',
    payload: { id: 'veh_bypass', status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().status in ["draft", "pending"]'
  },
  {
    id: 7,
    name: 'Terminal State Mutation on Sold Vehicle',
    collection: 'vehicles/veh_sold',
    operation: 'update',
    payload: { status: 'active', pricePkr: 9000000 },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'existing().status != "sold"'
  },
  {
    id: 8,
    name: 'Forged Timestamp on Create',
    collection: 'vehicles/veh_time',
    operation: 'create',
    payload: { id: 'veh_time', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().createdAt == request.time'
  },
  {
    id: 9,
    name: 'Path Variable ID Poisoning',
    collection: 'vehicles/bad$id..chars',
    operation: 'create',
    payload: { id: 'bad$id..chars' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'isValidId(vehicleId)'
  },
  {
    id: 10,
    name: 'Unverified Email Write',
    collection: 'inquiries/inq_1',
    operation: 'create',
    payload: { id: 'inq_1', message: 'Interested' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'isVerifiedEmail()'
  },
  {
    id: 11,
    name: 'Inquiry Hijacking by Third Party',
    collection: 'inquiries/inq_2',
    operation: 'update',
    payload: { status: 'closed', replyText: 'Fake' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'existing().recipientId == request.auth.uid || isAdmin()'
  },
  {
    id: 12,
    name: 'Dealer Self-Verification',
    collection: 'dealers/dealer_1',
    operation: 'update',
    payload: { verificationStatus: 'verified' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().verificationStatus == existing().verificationStatus'
  },
  {
    id: 13,
    name: 'Wallet Balance Tampering on User Update',
    collection: 'users/user_1',
    operation: 'update',
    payload: { walletBalancePkr: 999999 },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'affectedKeys().hasOnly(["displayName", "phone", "city", "photoURL", "updatedAt"])'
  },
  {
    id: 14,
    name: 'Featured Payment Self-Verification',
    collection: 'featuredPayments/pay_1',
    operation: 'create',
    payload: { id: 'pay_1', status: 'verified', amountPkr: 3500 },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().status == "pending_verification" && allow update: if isAdmin()'
  },
  {
    id: 15,
    name: 'Hijacked Featured Ad Request for Another User Vehicle',
    collection: 'featuredPayments/pay_2',
    operation: 'create',
    payload: { id: 'pay_2', requestType: 'featured_ad', vehicleId: 'victim_car_1', status: 'pending_verification' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingGate: 'get(/databases/$(database)/documents/vehicles/$(incoming().vehicleId)).data.sellerId == request.auth.uid'
  }
];
