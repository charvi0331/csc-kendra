# Security Specification — Charvi Cyber Center

## 1. Data Invariants
1. **Identity & Role Integrity**: A user profile in `/users/{userId}` can only be created with `role == 'customer'` and `uid == request.auth.uid`. Users cannot self-assign admin privileges.
2. **PII Isolation**: Customer PII (`email`, `phone`, `customerEmail`, `customerPhone`) in `/users/{userId}` and `/requests/{requestId}` can only be read (`get` or `list`) by the owning user (`customerUid == request.auth.uid`) or a verified shop admin (`charvicyber2026@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`).
3. **Request Lifecycle & Terminal Locking**: Customers can only create requests with `status == 'submitted'` and `adminRemarks == ''`. Once a request moves out of `'submitted'`, customers can no longer cancel or modify it; only an admin can transition statuses or edit `adminRemarks` / `estimatedFee`.
4. **Temporal & Structural Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on both create and update. All document IDs must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and all strings/arrays have explicit `.size()` bounds.
5. **Catalog & Alerts Protection**: Only verified admins can create, update, or delete `/announcements/{announcementId}` and `/services/{serviceId}`. Public readers can only query active items (`resource.data.isActive == true`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: Creating `/users/u1` with `{ role: 'admin' }`. -> `PERMISSION_DENIED`
2. **Spoofed Owner Request**: Creating `/requests/r1` as `u1` with `{ customerUid: 'u2' }`. -> `PERMISSION_DENIED`
3. **Pre-Approved Status Injection**: Creating `/requests/r1` with `{ status: 'completed' }`. -> `PERMISSION_DENIED`
4. **Shadow Ghost Field**: Creating `/requests/r1` with extra `{ isPaid: true }`. -> `PERMISSION_DENIED`
5. **Unverified Email Spoof**: Admin action with `email: 'charvicyber2026@gmail.com'` and `email_verified: false`. -> `PERMISSION_DENIED`
6. **Cross-Customer PII Read**: User `u2` reading `/requests/r1` owned by `u1`. -> `PERMISSION_DENIED`
7. **Unscoped List Query**: User `u2` listing `/requests` without `where('customerUid', '==', 'u2')`. -> `PERMISSION_DENIED`
8. **Customer Status Tampering**: User `u1` updating their request from `'processing'` to `'completed'`. -> `PERMISSION_DENIED`
9. **Terminal State Modification**: User `u1` cancelling a request already in `'ready'` state. -> `PERMISSION_DENIED`
10. **ID Poisoning**: Creating `/requests/bad!id$123...` or 200-char ID. -> `PERMISSION_DENIED`
11. **Backdated Timestamp**: Creating `/requests/r1` with client-forged `createdAt` not matching `request.time`. -> `PERMISSION_DENIED`
12. **Public Announcement Tampering**: Non-admin user creating or deleting `/announcements/a1`. -> `PERMISSION_DENIED`
