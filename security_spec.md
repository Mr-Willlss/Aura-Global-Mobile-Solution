# Security Specification — Aura Mobile Solutions (Firestore)

## 1. Data Invariants
1. Every document in `/users/{userId}` belongs strictly to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. Users may never store roles (`role`, `isAdmin`), wallet balances, card PINs, BVNs, OTPs, or banking passwords in `/users/{userId}`.
3. `uid` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. `/users/{userId}/taskCompletions/{completionId}` requires parent `/users/{userId}` existence, locks `cashCreditNgn == 0`, locks `completionType == 'educational_quiz'`, bounds `slotId` to `1..5`, and is immutable once created.
5. No client may read or list another user's `/users/{userId}` profile or `taskCompletions`.
6. No client may write to `/plans`, `/admins`, or any financial collection (`payments`, `ledger`, `withdrawals`, `referrals`, `raffles`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get /users/userA`.
2. **Profile list scraping**: Authenticated user attempts `list /users`.
3. **Shadow field escalation on create**: User A creates `/users/userA` with extra `role: "admin"`.
4. **Shadow field escalation on update**: User A updates `/users/userA` adding `isAdmin: true` or `availableBalance: 50000`.
5. **Banking credential injection**: User A updates `/users/userA` with `cardPin: "1234"`.
6. **Spoofed UID**: User A creates `/users/userA` with `uid: "userB"`.
7. **Unverified email write**: User with `email_verified: false` creates `/users/userA`.
8. **Client-forged timestamp**: User A creates `/users/userA` with `createdAt: "2020-01-01T00:00:00Z"`.
9. **Cash-crediting task cheat**: User A creates `taskCompletions/slot1` with `cashCreditNgn: 1000`.
10. **Invalid task slot**: User A creates `taskCompletions/slot9` with `slotId: 99`.
11. **Self-assigned admin**: User A writes `/admins/userA`.
12. **Mutating public plan amounts**: User A updates `/plans/basic` setting `referenceContributionNgn: 1`.
