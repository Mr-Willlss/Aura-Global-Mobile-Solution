# Aura Mobile Solutions — Firebase-Synced Portal

Responsive React + TypeScript + Express web application rebuilding Aura Mobile Solutions with refined visual design, focused risk disclosures, and **Firebase Authentication + Cloud Firestore** for real-time cross-device synchronization.

> **Note:** Earlier Supabase schema files under `supabase/` remain inactive/superseded by Firebase (`firebase-blueprint.json` and `firestore.rules`).

---

## Firebase Authentication & Cross-Device Sync
- **Authentication:** Google Sign-In (`signInWithPopup`) is live and configured via `firebase-applet-config.json`.
  - To also enable **Email/Password** sign-in, open your Firebase Console → **Authentication** → **Sign-in method** → enable **Email/Password**.
- **Cloud Firestore (`users/{userId}` & `users/{userId}/taskCompletions/{completionId}`):**
  - Syncs member profile details (`fullName`, `phone`, `country`), saved reference tier preference (`selectedPlanId`), and daily non-cash educational quiz completions (Nigeria time, `₦0` cash credited) across desktop and mobile in real time.
- **Security Rules (`firestore.rules`):**
  - Zero-trust default deny, email-verified ownership checks, strict field whitelisting, zero client deletes, zero public member directory listing, and ESLint clean (`@firebase/eslint-plugin-security-rules`).
  - **Important:** Review and harden `firestore.rules` before sharing this application broadly.

---

## Focused Disclosures & Privacy Policy
Risk and compliance disclosures are placed cleanly on:
- `/plans`
- `/about`
- `/help-centre`
- `/investment-risks`
- `/privacy-policy` (details Firebase storage, privacy protections, access controls, and risk notices)

Live financial operations remain safely disabled pending verifiable jurisdiction, custodian data/calculation rules, approved product terms, and provider authorization:
- `/api/payments/*`, `/api/paystack/*`, `/api/withdrawals/*`, `/api/referrals/*`, `/api/raffle/*`, `/api/tasks/claim`, `/api/earnings/*`, `/api/portfolio/*` → HTTP `503`
- `/api/admin/*` → HTTP `403`

---

## Local Run & Test Commands
```bash
npm install
npm test                    # unit tests in src/lib/rules.test.ts
npx eslint firestore.rules  # Firestore security rules audit
npm run lint                # TypeScript check
npm run build               # production Vite bundle
npm run dev                 # Express + Vite server on http://localhost:3000
```
