# Security Specification — Meridiano Sur (Iteración Comunitaria)

## Data Invariants
1. **Identity Integrity**: Every user document at `users/{userId}` and subcollections must match `request.auth.uid` and require `email_verified == true` for writes.
2. **PII Isolation**: `users/{userId}` holds only public profile attributes (`displayName`, `provincia`, `disciplinaFavorita`, `bioBreve`). Email is isolated strictly in `users/{userId}/private/info`.
3. **Immutable Ownership & Audit**: `authorUid`, `authorName`, `authorProvincia`, and `createdAt` are immutable on `community_recommendations`.
4. **Validation Synchronicity**: `summary` enforces `>= 30 && <= 600` characters, `pullQuote <= 300`, `bioBreve <= 240`, and categories/eras are validated against allowlisted enums.
5. **Atomic Endorsements**: `likesCount` updates on `community_recommendations/{recId}` are restricted strictly to `±1` deltas synced atomically via `existsAfter` / `getAfter` with `community_recommendations/{recId}/likes/{userId}`.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated create on `/community_recommendations/rec_1` -> PERMISSION_DENIED
2. Unverified email (`email_verified: false`) create on `/users/u1` -> PERMISSION_DENIED
3. Shadow field (`role: 'admin'`) on `/users/u1` -> PERMISSION_DENIED
4. Identity spoofing (`authorUid: 'other'`) on `/community_recommendations/rec_1` -> PERMISSION_DENIED
5. Reading another user's `/users/victim/private/info` -> PERMISSION_DENIED
6. Listing `/users` collection -> PERMISSION_DENIED
7. Summary shorter than 30 chars (`"Muy bueno"`) -> PERMISSION_DENIED
8. Inflating `likesCount: 999` directly without atomic like doc -> PERMISSION_DENIED
9. Author editing `likesCount` or `authorUid` -> PERMISSION_DENIED
10. Non-author attempting to edit or delete another user's recommendation -> PERMISSION_DENIED
11. Invalid category (`category: 'cripto'`) -> PERMISSION_DENIED
12. Poisoned oversized ID (`>128 chars`) -> PERMISSION_DENIED
