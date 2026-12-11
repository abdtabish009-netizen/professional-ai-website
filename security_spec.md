# Security Specification — ENVIRO ENGINEERS SEO Ranking Intelligence System

## 1. Data Invariants
1. **Verified User Ownership**: Every document in `trackedKeywords`, `competitorAudits`, `seoTasks`, `backlinks`, and `gscSnapshots` MUST belong to a verified Google-authenticated user (`request.auth != null && request.auth.token.email_verified == true`) whose `ownerId` matches `request.auth.uid` on creation.
2. **Immortal Identity & Timestamps**: `ownerId` and `createdAt` MUST remain immutable after document creation (`incoming().ownerId == existing().ownerId`, `incoming().createdAt == existing().createdAt`). `createdAt` and `updatedAt` MUST equal server `request.time`.
3. **Strict Path ID & Payload Bounds**: Every document ID path variable (`keywordId`, `auditId`, `taskId`, `backlinkId`, `snapshotId`) MUST satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, length <= 128). Every string field has strict `.size()` upper bounds, and array fields (`queryRows`, `pageRows`, `dailyRows`) are strictly bounded (`<= 150`, `<= 50`, `<= 190`).
4. **No Client-Delegated List Queries**: Every `allow list` rule evaluates `resource.data.ownerId == request.auth.uid || isAdmin()`. Unverified accounts and unauthenticated clients receive `PERMISSION_DENIED`.
5. **No Blanket Public Reads & Admin Email Verification**: Admin bootstrap (`abdtabish009@gmail.com`) strictly mandates `request.auth.token.email_verified == true` alongside `/admins/{uid}` fallback.

## 2. The "Dirty Dozen" Red-Team Attack Payloads
1. **Unauthenticated List Read**: Unauthenticated client runs `list` on `/trackedKeywords` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof Admin**: User with `email: "abdtabish009@gmail.com"`, `email_verified: false` attempts read/write -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: User `uidA` attempts creating `/trackedKeywords/kw1` with `ownerId: "uidB"` -> `PERMISSION_DENIED`.
4. **Cross-Tenant List Scraping**: User `uidB` issues unfiltered collection query on `/competitorAudits` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field Injection**: Owner adds `{ "isVerified": true }` or `{ "adminOverride": true }` to `/seoTasks/t1` create -> `PERMISSION_DENIED` (`hasOnly` rejection).
6. **Update-Gap Owner Hijack**: Owner updates `/backlinks/b1` trying to mutate `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Owner creates `/trackedKeywords/kw2` with client `Date()` timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED` (`request.time` check).
8. **ID Poisoning**: Client writes `/seoTasks/../../bad$id` or 500-char ID -> `PERMISSION_DENIED` (`isValidId` check).
9. **Denial-of-Wallet String Overflow**: Owner writes 50KB string into `notes` -> `PERMISSION_DENIED` (`.size() <= 500` check).
10. **Type Poisoning on Update**: Owner sends `{ "status": true }` (boolean instead of enum string) on `/seoTasks/t1` -> `PERMISSION_DENIED`.
11. **Unbounded Array Injection**: Owner writes 500 elements to `gscSnapshots/s1.queryRows` -> `PERMISSION_DENIED` (`<= 150` guard).
12. **Privilege Escalation on Admins Collection**: Authenticated user attempts creating `/admins/$(uid)` -> `PERMISSION_DENIED` (no client writes to `/admins`).
