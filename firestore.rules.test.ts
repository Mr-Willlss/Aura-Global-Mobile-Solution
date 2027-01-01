import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const RULES_PATH = new URL('./firestore.rules', import.meta.url);

test('firestore.rules enforces zero-trust invariants across all paths', () => {
  const rules = fs.readFileSync(RULES_PATH, 'utf8');

  // 1. Default deny safety net
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);

  // 2. Email verification requirement for ownership & admin access
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /request\.auth\.token\.email == 'samiduvimo@gmail\.com'/);

  // 3. No blanket user listing (prevents PII scraping)
  assert.match(rules, /match \/users\/\{userId\}[\s\S]*allow list: if false;/);

  // 4. Schema whitelisting via hasAll/hasOnly (including payout bank fields) and zero privilege keys
  assert.match(rules, /'bankName'/);
  assert.match(rules, /'accountNumber'/);
  assert.match(rules, /'accountName'/);
  assert.match(rules, /'payoutVerified'/);
  assert.match(rules, /'referredByCode'/);
  assert.doesNotMatch(rules, /'balance'|'walletBalance'|'isAdmin'|'role'/);

  // 5. Strict non-cash enforcement on taskCompletions
  assert.match(rules, /data\.completionType == 'educational_quiz'/);
  assert.match(rules, /data\.cashCreditNgn == 0/);

  // 6. Server timestamps & immutability on updates
  assert.match(rules, /incoming\(\)\.uid == existing\(\)\.uid/);
  assert.match(rules, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);

  // 7. Member state tamper guards & valid Paystack reference format enforcement
  assert.match(rules, /function isValidPaystackRef\(/);
  assert.match(rules, /function isSafeInitialMemberState\(/);
  assert.match(rules, /function isSafeOwnerMemberStateUpdate\(/);
  assert.match(rules, /next\.paidReference != 'admin_premium_line'/);
  assert.match(rules, /next\.pendingWithdrawalNgn >= prev\.pendingWithdrawalNgn/);

  // 8. Withdrawal queue create cannot pre-stamp reviewedBy/reviewedAt
  assert.match(rules, /function isValidWithdrawalQueueCreate\(/);
  assert.match(rules, /match \/withdrawalQueue\/\{requestId\}/);
  assert.match(rules, /incoming\(\)\.status in \['approved_paid', 'rejected'\]/);
  assert.match(rules, /allow delete: if false;/);
  assert.match(rules, /data\.accountNumber\.matches\('\^\[0-9\]\{10\}\$'\)/);
  assert.match(rules, /data\.status == 'pending_review'/);
  assert.match(rules, /match \/rewardEvents\/\{eventId\}/);

  // 9. Social task queue enforces fixed rewards, pending create, and admin-only approval
  assert.match(rules, /function isValidSocialTaskCreate\(/);
  assert.match(rules, /match \/socialTaskQueue\/\{submissionId\}/);
  assert.match(rules, /data\.taskType == 'like_post' && data\.rewardNgn == 50/);
  assert.match(rules, /data\.taskType == 'comment_post' && data\.rewardNgn == 100/);
  assert.match(rules, /data\.taskType == 'create_post' && data\.rewardNgn == 150/);
  assert.match(rules, /incoming\(\)\.status in \['approved', 'rejected'\]/);

  // 10. Zero client writes to admin registry and public plans
  assert.match(rules, /match \/admins\/\{adminId\}[\s\S]*allow list, write: if false;/);
  assert.match(rules, /match \/plans\/\{planId\}[\s\S]*allow write: if false;/);
});
