# Move Wheels Security Specification

## 1. Data Invariants
1. **Identity Integrity**: Every user-created document (`vehicles`, `favorites`, `inquiries`, `dealers`, `reports`, `newCarReviews`) must carry an owner/sender/reporter UID matching `request.auth.uid` on creation, and that ownership field is immutable on update.
2. **RBAC Privilege Protection**: Users cannot self-assign `role: "admin"`, `role: "super_admin"`, or `sellerVerified: true` / `isFeatured: true` / `verificationStatus: "verified"`. Only verified admins (bootstrap admin `talharehman2014@gmail.com` or documents in `/admins/{uid}`) can elevate roles, verify dealers, approve/reject listings, or manage platform catalog/settings.
3. **PII Isolation**: `/users/{userId}` contains email and phone PII and is strictly readable only by the document owner (`uid == request.auth.uid`) or verified admins. Blanket `isSignedIn()` reads or list queries on `/users` by non-admins are forbidden.
4. **State & Workflow Locks**: New vehicle advertisements created by users start in `'draft'` or `'pending'` status (unless created by an admin). Once a vehicle is marked `'sold'`, non-admins cannot revert or mutate it. Inquiries start `'unread'` and only the recipient or admin can reply/close.
5. **Temporal Integrity & Volumetric Bounds**: All `createdAt` and `updatedAt` timestamps on write must equal `request.time`. All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and all strings and arrays are strictly size-bounded.
6. **Query Enforcer**: Every `allow list` rule evaluates `resource.data` or verified bootstrap admin claims directly without invoking `get()` or `exists()`.
7. **Featured Ad Payment & Wallet Integrity**: Users can only create `/featuredPayments/{paymentId}` records in `'pending_verification'` status for their own `userId` (and referencing their own `vehicleId` if `requestType == 'featured_ad'`). Users cannot self-verify payments, alter `walletBalancePkr`, or set `isFeatured: true` / `canPostAds`. Only verified admins (`isAdmin()`) can approve/reject payments, adjust `walletBalancePkr`, assign listings (`sellerId`, `dealerId`), or toggle `isFeatured`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Privilege Escalation on User Create**: `{ uid: "attacker", role: "super_admin", walletBalancePkr: 50000 }` -> `PERMISSION_DENIED`
2. **Role & Wallet Tampering on User Update**: `{ role: "admin", walletBalancePkr: 999999, canPostAds: true }` by account owner -> `PERMISSION_DENIED`
3. **PII Scraping on `/users` List**: Non-admin running `getDocs(collection(db, "users"))` -> `PERMISSION_DENIED`
4. **Spoofed Vehicle Seller ID / Reassignment**: Creating or updating a vehicle with `sellerId: "victim_uid"` while authenticated as `"attacker_uid"` -> `PERMISSION_DENIED`
5. **Shadow Field Injection on Vehicle Create**: Adding `{ isFeatured: true, sellerVerified: true, featuredStatus: "featured", ghostField: 1 }` -> `PERMISSION_DENIED`
6. **Status Bypass on Vehicle Create**: Non-admin creating a vehicle directly with `status: "active"` -> `PERMISSION_DENIED`
7. **Terminal State Mutation**: Non-admin attempting to edit a vehicle after `status == "sold"` -> `PERMISSION_DENIED`
8. **Forged Timestamp**: Creating a vehicle with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`
9. **Path Variable ID Poisoning**: Creating `/vehicles/bad$id..chars` -> `PERMISSION_DENIED`
10. **Unverified Email Write**: Authenticated token with `email_verified: false` trying to post an inquiry -> `PERMISSION_DENIED`
11. **Inquiry Hijacking**: Third-party user reading or replying to an inquiry where neither `senderId` nor `recipientId` matches `auth.uid` -> `PERMISSION_DENIED`
12. **Dealer Self-Verification**: Dealer owner updating `verificationStatus: "verified"` directly -> `PERMISSION_DENIED`
13. **Featured Payment Self-Verification**: User creating or updating `/featuredPayments/{id}` with `status: "verified"` -> `PERMISSION_DENIED`
14. **Hijacked Featured Ad Request**: User creating a `/featuredPayments/{id}` for a `vehicleId` owned by another seller -> `PERMISSION_DENIED`
