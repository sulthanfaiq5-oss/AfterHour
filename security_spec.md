# Security Specification — AFTER HOUR Real-Time Order & Seller Sync

## 1. Data Invariants
1. **Order Identity & PII Isolation:** Public/kitchen order documents in `/orders/{orderId}` contain zero phone numbers or street addresses. Sensitive contact fields (`customerPhone`, `deliveryAddress`) live strictly in `/order_contacts/{orderId}`, readable only by verified Seller/Admin (`isAdmin()`) and created atomically alongside `/orders/{orderId}` using `existsAfter`.
2. **Buyer Order Creation Integrity:** Guests/customers can create orders only with initial statuses (`Order Received` or `Confirmed`), valid positive totals, bounded arrays (`items.size() >= 1 && items.size() <= 30`), server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and exact allowlisted keys (blocking shadow/ghost fields).
3. **Seller-Only Order Transitions & Catalog Mutations:** Only verified Owner (`isOwnerEmail()`, requiring `email_verified == true` and matching `nurlaelah88@guru.smp.belajar.id`) or an Owner-approved staff UID in `/admins/{uid}` (`isSignedIn()` + `exists(...)`, allowing both Google and Email/Password Seller accounts created in Firebase Auth and approved by Owner) may list all orders, update order status, edit catalog prices/stock, manage inventory, or view/write `/seller_ledger`.
4. **No Open Collection Listing of Customer Orders:** Unauthenticated clients cannot `list` `/orders`, `/order_contacts`, or `/reservations`. Buyers track only their own unguessable `orderId` via single-document `get`.
5. **Seller PIN Verification:** The Seller POV requires a server-verified Seller PIN (`scrypt` + `timingSafeEqual` on Express `/api/seller/*`, backed by `SELLER_PIN` or first-run claimed PIN hash) before unlocking Seller UI views, alongside Firebase Admin verification for cloud mutations.

## 2. Adversarial ("Dirty Dozen") Test Payloads
1. **Ghost Field on Order Create:** `{ ..., "isAdminApproved": true }` on `/orders/{orderId}` -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
2. **Fake Terminal Status on Create:** `{ ..., "status": "Completed" }` on `/orders/{orderId}` -> `PERMISSION_DENIED` (initial status restricted to `Order Received` / `Confirmed`).
3. **Client Timestamp Forgery:** `{ ..., "createdAt": "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED` (`createdAt == request.time` enforced).
4. **Oversized ID Poisoning:** `/orders/${'A'.repeat(200)}` -> `PERMISSION_DENIED` (`isValidId` rejects > 128 chars).
5. **Unbounded Items Array:** `/orders/{orderId}` with 50 items -> `PERMISSION_DENIED` (`items.size() <= 30`).
6. **Guest Updating Order Status:** Unauthenticated `update` setting `status: 'Completed'` on `/orders/{orderId}` -> `PERMISSION_DENIED` (`isAdmin()` required).
7. **Unverified Email Spoofing Admin:** `request.auth.token.email == 'nurlaelah88@guru.smp.belajar.id'` with `email_verified: false` -> `PERMISSION_DENIED`.
8. **Blanket List Scraping Orders:** Unauthenticated `list` on `/orders` -> `PERMISSION_DENIED` (`isAdmin()` required).
9. **PII Read Leak:** Unauthenticated or non-admin `get` on `/order_contacts/{orderId}` -> `PERMISSION_DENIED`.
10. **Orphaned Contact Write:** Creating `/order_contacts/{orderId}` without matching `/orders/{orderId}` in batch -> `PERMISSION_DENIED` (`existsAfter` check fails).
11. **Self-Assigned Admin Escalation:** Non-owner authenticated user attempting `create` on `/admins/{ownUid}` -> `PERMISSION_DENIED` (`isOwnerEmail()` required).
12. **Customer Reading Internal Ledger:** Unauthenticated `get` or `list` on `/seller_ledger` -> `PERMISSION_DENIED`.
