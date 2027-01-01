import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);

// Trusted server-side plan prices in NGN (never trust amounts sent from the browser).
const SERVER_PLAN_PRICES_NGN: Readonly<Record<string, number>> = {
  basic: 5000,
  plus: 10000,
  premium: 20000,
  growth: 50000,
  elite: 100000,
};

interface ProcessedPaystackRef {
  planId: string;
  amountNgn: number;
  userId: string;
  email: string;
  verifiedAt: string;
}

const processedPaystackRefs = new Map<string, ProcessedPaystackRef>();
const pendingPaystackRefs = new Map<string, { planId: string; amountNgn: number; userId: string; email: string; createdAt: number }>();

const PAYSTACK_REF_PATTERN = /^aura_(basic|plus|premium|growth|elite)_\d{10,16}_[a-f0-9]{12,24}$/;
const SAFE_UID_PATTERN = /^[a-zA-Z0-9_\-]{6,128}$/;

function getPaystackSecretKey(): string | null {
  const key = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!key || key === 'DISABLED_PENDING_COMPLIANCE_APPROVAL' || key.length < 12) {
    return null;
  }
  return key;
}

function getAllowedOrigins(): string[] {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter((entry) => {
      try {
        const parsed = new URL(entry);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    })
    .map((entry) => new URL(entry).origin);
}

function getSafeCallbackOrigin(req: express.Request): string {
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && /^https?:\/\//i.test(appUrl) && !appUrl.includes('MY_APP_URL')) {
    try {
      const parsed = new URL(appUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to sanitized request host check
    }
  }
  const protoRaw = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() || req.protocol || 'http';
  const proto = protoRaw === 'https' ? 'https' : 'http';
  const hostRaw = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim() || req.get('host') || `localhost:${PORT}`;
  const safeHost = /^[a-zA-Z0-9.\-]+(:\d{1,5})?$/.test(hostRaw) ? hostRaw : `localhost:${PORT}`;
  return `${proto}://${safeHost}`;
}

function getSafePaystackCallbackBase(req: express.Request, requestedReturnUrl: unknown): string {
  const fallback = `${getSafeCallbackOrigin(req)}/plans`;
  if (typeof requestedReturnUrl !== 'string' || !requestedReturnUrl.trim()) {
    return fallback;
  }
  try {
    const parsed = new URL(requestedReturnUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return fallback;
    const allowed = new Set<string>([getSafeCallbackOrigin(req), ...getAllowedOrigins()]);
    if (!allowed.has(parsed.origin)) return fallback;
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '') || parsed.origin;
  } catch {
    return fallback;
  }
}

// Lightweight in-memory rate limiters (general API + stricter payment/bank routes; no PII logged).
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 40;
const PAYSTACK_RATE_MAX_REQUESTS = 12;
const requestCounters = new Map<string, { count: number; resetAt: number }>();
const paystackCounters = new Map<string, { count: number; resetAt: number }>();

function makeRateLimiter(store: Map<string, { count: number; resetAt: number }>, maxRequests: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction): void => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const entry = store.get(key);
    if (!entry || entry.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
      next();
      return;
    }
    entry.count += 1;
    if (entry.count > maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a minute before trying again.',
        code: 'RATE_LIMITED',
      });
      return;
    }
    next();
  };
}

const rateLimit = makeRateLimiter(requestCounters, RATE_MAX_REQUESTS);
const paystackRateLimit = makeRateLimiter(paystackCounters, PAYSTACK_RATE_MAX_REQUESTS);

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SYSTEM_INSTRUCTION = `You are a helpful, plain-language member guide for Aura Mobile Solutions.

KEY FACTS:
- Investment performance is variable and not guaranteed. Values can rise or fall, and losses are possible. Never promise fixed daily income or risk-free returns.
- Five membership tiers:
  - Basic: ₦5,000 (Dangote Cement theme)
  - Plus: ₦10,000 (MTN Nigeria theme)
  - Premium: ₦20,000 (Airtel Africa theme)
  - Growth: ₦50,000 (Tesla theme)
  - Elite: ₦100,000 (Dangote IPO theme)
- Referrals & Prize Wheel: The prize wheel unlocks exclusively for members with an active investment line. When a member refers a friend who activates a plan, BOTH the referrer and the referred member each receive 1 free spin. The wheel contains cash prizes and item prizes (Earbuds ₦25,000, Smart Watch ₦35,000, Smartphone ₦120,000, Laptop ₦250,000). Items are never shipped—they are always awarded in cash equivalent.
- Withdrawals follow Tuesday, Thursday, and Friday windows (Nigeria time), 1 application per window from available balance.
- Never mention backend systems, databases, APIs, servers, keys, or developer terms. Speak warmly and concisely directly to the member.`;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    const allowedOrigins = getAllowedOrigins();
    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  }, rateLimit);

  app.use('/api/paystack', paystackRateLimit);

  app.use(
    express.json({
      limit: '64kb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = Buffer.from(buf);
      },
    }),
  );

  app.get('/api/health', (_req, res) => {
    const firebaseConfigured = fs.existsSync(
      path.resolve(__dirname, 'firebase-applet-config.json'),
    );
    const paystackEnabled = Boolean(getPaystackSecretKey());
    res.json({
      ok: true,
      paystackEnabled,
      firebaseConfigured,
      withdrawalDays: ['Tuesday', 'Thursday', 'Friday'],
    });
  });

  // Real Paystack checkout initialization using trusted server-side plan pricing
  // and binding the transaction reference strictly to the authenticated member's UID & email.
  app.post('/api/paystack/initialize', async (req, res) => {
    const secretKey = getPaystackSecretKey();
    if (!secretKey) {
      res.status(503).json({
        error:
          'Online checkout is almost ready. Please add PAYSTACK_SECRET_KEY in Settings → Secrets to activate live payments.',
        code: 'PAYSTACK_NOT_CONFIGURED',
      });
      return;
    }

    const planId = typeof req.body?.planId === 'string' ? req.body.planId.trim().toLowerCase() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';

    const trustedPriceNgn = SERVER_PLAN_PRICES_NGN[planId];
    if (!trustedPriceNgn) {
      res.status(400).json({ error: 'Invalid investment plan selected.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!SAFE_UID_PATTERN.test(userId)) {
      res.status(400).json({ error: 'Please sign in before starting checkout.' });
      return;
    }

    const amountKobo = Math.round(trustedPriceNgn * 100);
    const reference = `aura_${planId}_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const callbackBase = getSafePaystackCallbackBase(req, req.body?.returnUrl);
    const callbackUrl = `${callbackBase}?paystack_ref=${encodeURIComponent(reference)}`;

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: amountKobo,
          currency: 'NGN',
          reference,
          callback_url: callbackUrl,
          metadata: {
            planId,
            userId,
            expectedPriceNgn: trustedPriceNgn,
          },
        }),
      });

      const payload = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; reference?: string; access_code?: string };
      };

      if (!response.ok || !payload.status || !payload.data?.authorization_url) {
        res.status(502).json({
          error: payload.message || 'Unable to initialize checkout with Paystack right now.',
        });
        return;
      }

      const issuedRef = String(payload.data.reference || reference);
      pendingPaystackRefs.set(issuedRef, {
        planId,
        amountNgn: trustedPriceNgn,
        userId,
        email,
        createdAt: Date.now(),
      });

      res.json({
        authorizationUrl: payload.data.authorization_url,
        reference: issuedRef,
        accessCode: payload.data.access_code || null,
        amountNgn: trustedPriceNgn,
        planId,
      });
    } catch {
      res.status(502).json({
        error: 'Could not connect to Paystack right now. Please try again in a moment.',
      });
    }
  });

  // Real Paystack server-side verification with strict format, currency, amount,
  // member ownership, and replay checks.
  app.get('/api/paystack/verify/:reference', async (req, res) => {
    const secretKey = getPaystackSecretKey();
    if (!secretKey) {
      res.status(503).json({
        error: 'Paystack verification is waiting on PAYSTACK_SECRET_KEY in Settings → Secrets.',
        code: 'PAYSTACK_NOT_CONFIGURED',
      });
      return;
    }

    const reference = String(req.params.reference || '').trim();
    const callerUserId = String(req.query.userId || '').trim();
    const callerEmail = String(req.query.email || '').trim().toLowerCase();

    if (!PAYSTACK_REF_PATTERN.test(reference)) {
      res.status(400).json({ verified: false, error: 'Invalid transaction reference format.' });
      return;
    }
    if (!SAFE_UID_PATTERN.test(callerUserId) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(callerEmail)) {
      res.status(401).json({ verified: false, error: 'Sign-in account details are required to verify this payment.' });
      return;
    }

    const existing = processedPaystackRefs.get(reference);
    if (existing) {
      if (
        (existing.userId && existing.userId !== callerUserId) ||
        (existing.email && existing.email !== callerEmail)
      ) {
        res.status(403).json({
          verified: false,
          code: 'PAYMENT_OWNER_MISMATCH',
          error: 'This payment reference belongs to a different account.',
        });
        return;
      }
      res.json({
        verified: true,
        duplicate: true,
        reference,
        planId: existing.planId,
        amountNgn: existing.amountNgn,
      });
      return;
    }

    try {
      const response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${secretKey}`,
          },
        },
      );
      const payload = (await response.json()) as {
        status?: boolean;
        data?: {
          status?: string;
          currency?: string;
          amount?: number;
          reference?: string;
          customer?: { email?: string };
          metadata?: { planId?: string; userId?: string };
        };
      };

      const data = payload.data;
      const planId = typeof data?.metadata?.planId === 'string' ? data.metadata.planId.trim().toLowerCase() : '';
      const txUserId = typeof data?.metadata?.userId === 'string' ? data.metadata.userId.trim() : '';
      const txEmail = typeof data?.customer?.email === 'string' ? data.customer.email.trim().toLowerCase() : '';
      const expectedNgn = SERVER_PLAN_PRICES_NGN[planId];

      if (!response.ok || !payload.status || data?.status !== 'success') {
        res.status(400).json({ verified: false, error: 'Payment has not succeeded yet.' });
        return;
      }
      if (data.reference && data.reference !== reference) {
        res.status(400).json({ verified: false, error: 'Payment reference mismatch.' });
        return;
      }
      if (data.currency !== 'NGN' || !expectedNgn || data.amount !== Math.round(expectedNgn * 100)) {
        res.status(400).json({ verified: false, error: 'Verified payment amount does not match the selected plan.' });
        return;
      }
      if (!txUserId || txUserId !== callerUserId || (txEmail && txEmail !== callerEmail)) {
        res.status(403).json({
          verified: false,
          code: 'PAYMENT_OWNER_MISMATCH',
          error: 'This payment reference does not belong to your signed-in account.',
        });
        return;
      }

      const pending = pendingPaystackRefs.get(reference);
      if (pending && (pending.userId !== callerUserId || pending.planId !== planId || pending.amountNgn !== expectedNgn)) {
        res.status(403).json({
          verified: false,
          code: 'PAYMENT_MISMATCH',
          error: 'Payment details did not match the checkout session.',
        });
        return;
      }

      pendingPaystackRefs.delete(reference);
      processedPaystackRefs.set(reference, {
        planId,
        amountNgn: expectedNgn,
        userId: txUserId,
        email: txEmail || callerEmail,
        verifiedAt: new Date().toISOString(),
      });

      res.json({
        verified: true,
        duplicate: false,
        reference,
        planId,
        amountNgn: expectedNgn,
      });
    } catch {
      res.status(502).json({ error: 'Could not verify payment right now.' });
    }
  });

  // HMAC-SHA512 Paystack webhook receiver using constant-time signature comparison.
  app.post('/api/paystack/webhook', (req, res) => {
    const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET?.trim() || getPaystackSecretKey();
    if (!webhookSecret) {
      res.status(503).json({ error: 'Webhook secret not configured.' });
      return;
    }

    const signature = String(req.headers['x-paystack-signature'] || '').trim();
    const rawBody = (req as express.Request & { rawBody?: Buffer }).rawBody;
    if (!signature || !rawBody) {
      res.status(401).json({ error: 'Missing webhook signature.' });
      return;
    }

    const computed = crypto
      .createHmac('sha512', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const compBuf = Buffer.from(computed, 'utf8');
    if (sigBuf.length !== compBuf.length || !crypto.timingSafeEqual(sigBuf, compBuf)) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const event = req.body?.event;
    const data = req.body?.data;
    if (event === 'charge.success' && typeof data?.reference === 'string' && PAYSTACK_REF_PATTERN.test(data.reference)) {
      const planId = typeof data?.metadata?.planId === 'string' ? data.metadata.planId.trim().toLowerCase() : '';
      const txUserId = typeof data?.metadata?.userId === 'string' ? data.metadata.userId.trim() : '';
      const txEmail = typeof data?.customer?.email === 'string' ? data.customer.email.trim().toLowerCase() : '';
      const expectedNgn = SERVER_PLAN_PRICES_NGN[planId];
      if (
        expectedNgn &&
        SAFE_UID_PATTERN.test(txUserId) &&
        data.currency === 'NGN' &&
        data.amount === Math.round(expectedNgn * 100) &&
        !processedPaystackRefs.has(data.reference)
      ) {
        pendingPaystackRefs.delete(data.reference);
        processedPaystackRefs.set(data.reference, {
          planId,
          amountNgn: expectedNgn,
          userId: txUserId,
          email: txEmail,
          verifiedAt: new Date().toISOString(),
        });
      }
    }

    res.status(200).json({ received: true });
  });

  // Curated Nigerian bank list fallback (real CBN codes) if Paystack bank directory is unreachable.
  const FALLBACK_NG_BANKS: ReadonlyArray<{ name: string; code: string }> = [
    { name: 'Access Bank', code: '044' },
    { name: 'Citibank Nigeria', code: '023' },
    { name: 'Ecobank Nigeria', code: '050' },
    { name: 'Fidelity Bank', code: '070' },
    { name: 'First Bank of Nigeria', code: '011' },
    { name: 'First City Monument Bank (FCMB)', code: '214' },
    { name: 'Globus Bank', code: '00103' },
    { name: 'Guaranty Trust Bank (GTBank)', code: '058' },
    { name: 'Heritage Bank', code: '030' },
    { name: 'Jaiz Bank', code: '301' },
    { name: 'Keystone Bank', code: '082' },
    { name: 'Kuda Microfinance Bank', code: '50211' },
    { name: 'Moniepoint MFB', code: '50515' },
    { name: 'OPay Digital Services Limited', code: '999992' },
    { name: 'PalmPay', code: '999991' },
    { name: 'Polaris Bank', code: '076' },
    { name: 'Providus Bank', code: '101' },
    { name: 'Stanbic IBTC Bank', code: '221' },
    { name: 'Standard Chartered Bank', code: '068' },
    { name: 'Sterling Bank', code: '232' },
    { name: 'Taj Bank', code: '302' },
    { name: 'Union Bank of Nigeria', code: '032' },
    { name: 'United Bank for Africa (UBA)', code: '033' },
    { name: 'Unity Bank', code: '215' },
    { name: 'Wema Bank', code: '035' },
    { name: 'Zenith Bank', code: '057' },
  ];

  let cachedBanks: { items: Array<{ name: string; code: string }>; expiresAt: number } | null = null;

  app.get('/api/paystack/banks', async (_req, res) => {
    const now = Date.now();
    if (cachedBanks && cachedBanks.expiresAt > now) {
      res.json({ banks: cachedBanks.items, source: 'cache' });
      return;
    }

    const secretKey = getPaystackSecretKey();
    if (!secretKey) {
      res.json({ banks: FALLBACK_NG_BANKS, source: 'fallback' });
      return;
    }

    try {
      const response = await fetch('https://api.paystack.co/bank?currency=NGN&perPage=100', {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      });
      const payload = (await response.json()) as {
        status?: boolean;
        data?: Array<{ name?: string; code?: string; active?: boolean }>;
      };
      if (!response.ok || !payload.status || !Array.isArray(payload.data) || payload.data.length === 0) {
        res.json({ banks: FALLBACK_NG_BANKS, source: 'fallback' });
        return;
      }

      const unique = new Map<string, { name: string; code: string }>();
      for (const item of payload.data) {
        if (!item?.name || !item?.code || item.active === false) continue;
        const code = String(item.code).trim();
        const name = String(item.name).trim();
        if (!unique.has(code)) {
          unique.set(code, { name, code });
        }
      }
      const items = Array.from(unique.values()).sort((a, b) => a.name.localeCompare(b.name));
      cachedBanks = { items, expiresAt: now + 60 * 60 * 1000 };
      res.json({ banks: items, source: 'paystack' });
    } catch {
      res.json({ banks: FALLBACK_NG_BANKS, source: 'fallback' });
    }
  });

  // Server-side Paystack NUBAN account name verification (never exposes secret key).
  app.get('/api/paystack/resolve-account', async (req, res) => {
    const accountNumber = String(req.query.account_number || '').trim();
    const bankCode = String(req.query.bank_code || '').trim();

    if (!/^\d{10}$/.test(accountNumber)) {
      res.status(400).json({ verified: false, error: 'Please enter a valid 10-digit account number.' });
      return;
    }
    if (!/^[a-zA-Z0-9]{2,12}$/.test(bankCode)) {
      res.status(400).json({ verified: false, error: 'Please select a valid bank.' });
      return;
    }

    const secretKey = getPaystackSecretKey();
    if (!secretKey) {
      res.status(503).json({
        verified: false,
        code: 'PAYSTACK_NOT_CONFIGURED',
        error: 'Automatic account verification is temporarily unavailable. You can still enter your bank details carefully below.',
      });
      return;
    }

    try {
      const url = `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(bankCode)}`;
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      });
      const payload = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: { account_number?: string; account_name?: string; bank_id?: number };
      };

      if (!response.ok || !payload.status || !payload.data?.account_name) {
        res.status(400).json({
          verified: false,
          error:
            payload.message ||
            'Could not verify this account number automatically right now. Double-check the bank and account number, or enter the holder name manually.',
        });
        return;
      }

      res.json({
        verified: true,
        accountNumber: String(payload.data.account_number || accountNumber),
        accountName: String(payload.data.account_name).trim(),
        bankCode,
      });
    } catch {
      res.status(502).json({
        verified: false,
        error: 'Could not reach the verification service right now. You may enter your account name manually and save.',
      });
    }
  });

  // Admin endpoints strictly return 403 until server-verified admin RBAC is configured.
  app.all('/api/admin', (_req, res) => {
    res.status(403).json({
      error: 'Admin access is restricted until server-verified admin role assignment and RLS policies are configured.',
      code: 'ADMIN_ROLE_NOT_VERIFIED',
    });
  });
  app.all('/api/admin/*', (_req, res) => {
    res.status(403).json({
      error: 'Admin access is restricted until server-verified admin role assignment and RLS policies are configured.',
      code: 'ADMIN_ROLE_NOT_VERIFIED',
    });
  });

  // High-thinking Policy & Risk Review endpoint (server-side Gemini Interactions API).
  app.post('/api/review', async (req, res) => {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 60) : 'general';

    if (!rawQuestion || rawQuestion.length < 4) {
      res.status(400).json({ error: 'Please enter a question of at least 4 characters.' });
      return;
    }
    if (rawQuestion.length > 1200) {
      res.status(400).json({ error: 'Question must be 1,200 characters or fewer.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Policy review assistant is currently unavailable because GEMINI_API_KEY is not configured on the server.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Topic: ${topic}\nUser question: ${rawQuestion}`,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'high',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: 'The policy review service returned an empty response. Please try again.',
        });
        return;
      }

      const thoughtSummaries = (interaction.steps ?? [])
        .filter((step) => step.type === 'thought')
        .map((step) => {
          const summary = (step as { summary?: Array<{ type: string; text?: string }> }).summary;
          if (!Array.isArray(summary)) return '';
          return summary
            .filter((block) => block.type === 'text' && typeof block.text === 'string')
            .map((block) => block.text)
            .join('');
        })
        .filter(Boolean);

      res.json({
        answer,
        reasoningNotes: thoughtSummaries.length > 0 ? thoughtSummaries.join('\n\n') : null,
        modelLabel: 'High-reasoning review',
      });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message =
        status === 429
          ? 'The policy review service is temporarily rate-limited. Please try again shortly.'
          : status === 401 || status === 403
            ? 'The server API key for the policy review service was rejected.'
            : 'Unable to complete the policy review right now. Please try again later.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aura Mobile Solutions server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
