# CraftIQ Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only PII Isolation**: A player's private profile (`/players/{userId}`, which stores `email`) may only be read, created, or updated by the verified Google user whose `request.auth.uid == userId`. Listing `/players` is forbidden.
2. **Public Leaderboard Integrity**: `/leaderboard/{userId}` stores zero PII (no email). Only the verified owner (`request.auth.uid == userId`) may create, update, or delete their own leaderboard row (for 7-day deletion hiding), and `uid` inside the document must match both `{userId}` and `request.auth.uid`.
3. **Immutable Identity & Creation Time**: On `/players/{userId}`, `uid`, `email`, and `createdAt` cannot be modified after creation. `updatedAt` must always equal `request.time`. Only the verified owner (`isOwner(userId)`) may delete their own `/players/{userId}` document once the 7-day timer expires.
4. **Volumetric & Numeric Bounds**: `iqLevel` is bounded to `[70, 250]`, counters (`points`, `totalAnswered`, `easyCorrect`, `normalCorrect`, `hardCorrect`, `currentStreak`, `bestStreak`) are bounded non-negative numbers (`<= 100000`), `scheduledDeletionAt` is a bounded non-negative int (`0` when active, `<= 9999999999999`), `answeredIds` is bounded to at most `200` strings of `<= 64` chars, and all string fields have strict `.size()` limits.
5. **No Shadow Fields**: Both `create` and `update` enforce exact key allowlists (`hasAll`/`hasOnly` on create, `affectedKeys().hasOnly(...)` on update).

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read of `/players/user1`** -> Denied (`request.auth == null`).
2. **Cross-user PII read (`/players/victimUid` as `attackerUid`)** -> Denied (`!isOwner`).
3. **Collection-wide `/players` list scrape** -> Denied (`allow list: if false`).
4. **Unverified email write to `/players/user1`** -> Denied (`email_verified != true`).
5. **Shadow field injection (`isAdmin: true`) on `/players/user1` create** -> Denied (`keys().hasOnly`).
6. **Shadow field injection (`isModerator: true`) on `/leaderboard/user1` update** -> Denied (`affectedKeys().hasOnly`).
7. **UID spoofing (`uid: 'victimUid'` inside `/leaderboard/attackerUid`)** -> Denied (`data.uid == request.auth.uid`).
8. **IQ inflation overflow (`iqLevel: 9999`)** -> Denied (`iqLevel <= 250`).
9. **Negative points tampering (`points: -50`)** -> Denied (`points >= 0`).
10. **Client-forged timestamp (`updatedAt: Timestamp.fromMillis(0)`)** -> Denied (`updatedAt == request.time`).
11. **Mutating immutable `createdAt` or `email` on `/players/user1` update** -> Denied (`affectedKeys().hasOnly` + immutability check).
12. **Resource exhaustion via oversized `answeredIds` (> 200 items) or oversized `displayName` (> 80 chars)** -> Denied (`.size()` bounds).
