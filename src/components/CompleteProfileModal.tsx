import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import type { PayoutAccountDetails } from '../lib/authStore';
import { extractReferralCode } from '../lib/rules';
import { apiUrl, readApiJson } from '../lib/runtimeUrls';

interface BankOption {
  name: string;
  code: string;
}

const DEFAULT_BANKS: BankOption[] = [
  { name: 'Access Bank', code: '044' },
  { name: 'Fidelity Bank', code: '070' },
  { name: 'First Bank of Nigeria', code: '011' },
  { name: 'First City Monument Bank (FCMB)', code: '214' },
  { name: 'Guaranty Trust Bank (GTBank)', code: '058' },
  { name: 'Kuda Microfinance Bank', code: '50211' },
  { name: 'Moniepoint MFB', code: '50515' },
  { name: 'OPay Digital Services Limited', code: '999992' },
  { name: 'PalmPay', code: '999991' },
  { name: 'Stanbic IBTC Bank', code: '221' },
  { name: 'Sterling Bank', code: '232' },
  { name: 'Union Bank of Nigeria', code: '032' },
  { name: 'United Bank for Africa (UBA)', code: '033' },
  { name: 'Wema Bank', code: '035' },
  { name: 'Zenith Bank', code: '057' },
];

interface CompleteProfileModalProps {
  open: boolean;
  initialPayout?: Partial<PayoutAccountDetails>;
  defaultReferralValue?: string;
  onClose: () => void;
  onSave: (details: PayoutAccountDetails) => Promise<void>;
}

export function CompleteProfileModal({
  open,
  initialPayout,
  defaultReferralValue = '',
  onClose,
  onSave,
}: CompleteProfileModalProps) {
  const [banks, setBanks] = useState<BankOption[]>(DEFAULT_BANKS);
  const [selectedBankCode, setSelectedBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [verifiedBankName, setVerifiedBankName] = useState('');
  const [verifiedAccountName, setVerifiedAccountName] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [allowManualEntry, setAllowManualEntry] = useState(false);
  const [referralInput, setReferralInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch(apiUrl('/api/paystack/banks'))
      .then(async (res) => {
        if (!res.ok) return;
        const parsed = await readApiJson<{ banks?: BankOption[] }>(res);
        if (!cancelled && Array.isArray(parsed.data?.banks) && parsed.data.banks.length > 0) {
          setBanks(parsed.data.banks);
        }
      })
      .catch(() => {
        // Keep curated fallback list silently
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setVerifyNotice(null);
    setAccountNumber(initialPayout?.accountNumber || '');
    setVerifiedBankName(initialPayout?.bankName || '');
    setVerifiedAccountName(initialPayout?.accountName || '');
    setIsVerified(Boolean(initialPayout?.payoutVerified));
    setAllowManualEntry(Boolean(initialPayout?.accountName && !initialPayout?.payoutVerified));
    setSelectedBankCode(initialPayout?.bankCode || '');
    setReferralInput(initialPayout?.referredByCode || defaultReferralValue || '');
  }, [open, initialPayout, defaultReferralValue]);

  const selectedBank = useMemo(
    () => banks.find((b) => b.code === selectedBankCode) || null,
    [banks, selectedBankCode],
  );

  const handleBankChange = (code: string) => {
    setSelectedBankCode(code);
    setIsVerified(false);
    setVerifyNotice(null);
    setFormError(null);
    const match = banks.find((b) => b.code === code);
    if (allowManualEntry && match) {
      setVerifiedBankName(match.name);
    } else if (!match) {
      setVerifiedBankName('');
      setVerifiedAccountName('');
    }
  };

  const handleAccountNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    setAccountNumber(digits);
    setIsVerified(false);
    setVerifyNotice(null);
    setFormError(null);
  };

  const handleVerifyWithPaystack = async () => {
    setFormError(null);
    setVerifyNotice(null);

    if (!selectedBankCode || !selectedBank) {
      setVerifyNotice({ type: 'error', text: 'Please select your bank first.' });
      return;
    }
    if (!/^\d{10}$/.test(accountNumber)) {
      setVerifyNotice({ type: 'error', text: 'Please enter a valid 10-digit account number.' });
      return;
    }

    setVerifying(true);
    try {
      const url = apiUrl(
        `/api/paystack/resolve-account?account_number=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(selectedBankCode)}`,
      );
      const res = await fetch(url);
      const parsed = await readApiJson<{
        verified?: boolean;
        accountName?: string;
        accountNumber?: string;
        error?: string;
      }>(res);
      const data = parsed.data;

      if (!res.ok || !data?.verified || !data.accountName) {
        setIsVerified(false);
        setAllowManualEntry(true);
        setVerifiedBankName(selectedBank.name);
        setVerifyNotice({
          type: 'error',
          text:
            data?.error ||
            (parsed.isStaticHostError
              ? 'Automatic account verification requires the live app backend. You can enter your exact account name below and save.'
              : parsed.error ||
                'Could not verify automatically right now. You can enter your exact account name below and save.'),
        });
        return;
      }

      setVerifiedBankName(selectedBank.name);
      setVerifiedAccountName(data.accountName);
      setIsVerified(true);
      setAllowManualEntry(false);
      setVerifyNotice({
        type: 'success',
        text: 'Account verified successfully.',
      });
    } catch {
      setIsVerified(false);
      setAllowManualEntry(true);
      setVerifiedBankName(selectedBank.name);
      setVerifyNotice({
        type: 'error',
        text: 'Verification service could not be reached. Please enter your exact account name below to continue.',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const bankNameFinal = (verifiedBankName || selectedBank?.name || '').trim();
    const accountNameFinal = verifiedAccountName.trim();

    if (!bankNameFinal || bankNameFinal.length < 2) {
      setFormError('Please select your bank.');
      return;
    }
    if (!/^\d{10}$/.test(accountNumber)) {
      setFormError('Please enter a valid 10-digit account number.');
      return;
    }
    if (accountNameFinal.length < 3) {
      setFormError('Please verify your account first, or enter your full account holder name.');
      return;
    }

    const referredByCode = extractReferralCode(referralInput);

    setSaving(true);
    try {
      await onSave({
        bankName: bankNameFinal.slice(0, 80),
        bankCode: selectedBankCode.slice(0, 12),
        accountNumber,
        accountName: accountNameFinal.slice(0, 100),
        payoutVerified: isVerified,
        referredByCode,
      });
      onClose();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not save your payout account details right now. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E30]/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="complete-profile-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="aura-glass-strong relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white bg-[#F8FAFC]/95 p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close complete profile dialog"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#0F2942]/12 bg-white/75 text-[#334155] transition-colors hover:bg-white hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
              Complete your profile
            </p>
            <h2
              id="complete-profile-title"
              className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#0F172A]"
            >
              Set up your payout account
            </h2>
            <p className="mt-2 pr-4 text-sm leading-relaxed text-[#475569]">
              Verify your payout account securely with Paystack. Your bank and account name are filled from the verified account.
            </p>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
              <div>
                <label htmlFor="profile-bank-select" className="block text-sm font-medium text-[#0F172A]">
                  Bank
                </label>
                <select
                  id="profile-bank-select"
                  value={selectedBankCode}
                  onChange={(e) => handleBankChange(e.target.value)}
                  className="aura-input mt-1.5 min-h-[44px] w-full rounded-xl bg-white/90 px-3.5 text-sm"
                >
                  <option value="">Select your bank</option>
                  {banks.map((bank) => (
                    <option key={`${bank.code}-${bank.name}`} value={bank.code}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="profile-account-number" className="block text-sm font-medium text-[#0F172A]">
                  Account number
                </label>
                <input
                  id="profile-account-number"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => handleAccountNumberChange(e.target.value)}
                  placeholder="10-digit account number"
                  className="aura-input mt-1.5 min-h-[44px] w-full rounded-xl bg-white/90 px-3.5 font-mono text-sm tracking-wide tabular-nums"
                />
              </div>

              <button
                type="button"
                onClick={() => void handleVerifyWithPaystack()}
                disabled={verifying}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#0F2942]/20 bg-white/85 px-5 text-sm font-semibold text-[#0F2942] shadow-sm transition hover:border-[#0F2942]/40 hover:bg-white disabled:opacity-60 cursor-pointer"
              >
                {verifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Verifying with Paystack…
                  </>
                ) : (
                  'Verify account with Paystack'
                )}
              </button>

              {verifyNotice && (
                <div
                  role={verifyNotice.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                    verifyNotice.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50/90 text-emerald-900'
                      : 'border-amber-200 bg-amber-50/90 text-amber-950'
                  }`}
                >
                  {verifyNotice.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  )}
                  <span>{verifyNotice.text}</span>
                </div>
              )}

              <div>
                <label htmlFor="profile-verified-bank" className="block text-sm font-medium text-[#0F172A]">
                  Verified bank name
                </label>
                <input
                  id="profile-verified-bank"
                  type="text"
                  readOnly
                  value={verifiedBankName}
                  placeholder="Verify account first"
                  className="aura-input mt-1.5 min-h-[44px] w-full rounded-xl bg-[#F1F5F9]/90 px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="profile-verified-name" className="block text-sm font-medium text-[#0F172A]">
                    Verified account name
                  </label>
                  {!allowManualEntry && !isVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        setAllowManualEntry(true);
                        if (selectedBank) setVerifiedBankName(selectedBank.name);
                      }}
                      className="text-[11px] font-medium text-[#0F2942] underline underline-offset-2 hover:text-[#9A742B] cursor-pointer"
                    >
                      Enter manually
                    </button>
                  )}
                </div>
                <input
                  id="profile-verified-name"
                  type="text"
                  readOnly={!allowManualEntry}
                  maxLength={100}
                  value={verifiedAccountName}
                  onChange={(e) => setVerifiedAccountName(e.target.value)}
                  placeholder={allowManualEntry ? 'Full name on your bank account' : 'Verify account first'}
                  className={`aura-input mt-1.5 min-h-[44px] w-full rounded-xl px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] ${
                    allowManualEntry ? 'bg-white/95' : 'bg-[#F1F5F9]/90'
                  }`}
                />
              </div>

              <div>
                <label htmlFor="profile-referral-link" className="block text-sm font-medium text-[#0F172A]">
                  Referral link
                </label>
                <p className="mt-0.5 text-xs text-[#64748B]">Optional</p>
                <input
                  id="profile-referral-link"
                  type="text"
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value)}
                  placeholder="Paste referral link"
                  className="aura-input mt-1.5 min-h-[44px] w-full rounded-xl bg-white/90 px-3.5 text-sm"
                />
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  If someone invited you, keep or paste their referral link. Both you and your referrer receive 1 free spin after your first active investment line.
                </p>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="aura-btn-primary inline-flex min-h-[46px] w-full items-center justify-center rounded-full px-6 text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving…' : 'Save and continue'}
              </button>

              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0F2942]" aria-hidden="true" />
                  No PIN, BVN, or OTP ever requested
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Later
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
