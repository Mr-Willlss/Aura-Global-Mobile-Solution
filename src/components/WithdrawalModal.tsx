import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CalendarClock, ShieldCheck, X } from 'lucide-react';
import { formatNgn, validateWithdrawalApplication, WITHDRAWAL_DAYS_LABEL } from '../lib/rules';

const NIGERIAN_BANKS = [
  'Access Bank',
  'First Bank of Nigeria',
  'Guaranty Trust Bank (GTBank)',
  'United Bank for Africa (UBA)',
  'Zenith Bank',
  'Fidelity Bank',
  'Union Bank',
  'Stanbic IBTC Bank',
  'Sterling Bank',
  'Wema Bank',
  'First City Monument Bank (FCMB)',
  'Kuda Microfinance Bank',
  'OPay',
  'PalmPay',
  'Moniepoint MFB',
] as const;

export interface WithdrawalFormPayload {
  amountNgn: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

interface WithdrawalModalProps {
  open: boolean;
  onClose: () => void;
  availableBalanceNgn: number;
  isWithdrawalDay: boolean;
  dayName: string;
  formattedTime: string;
  alreadyRequestedThisWindow: boolean;
  defaultBankName?: string;
  defaultAccountNumber?: string;
  defaultAccountName?: string;
  onSubmit: (payload: WithdrawalFormPayload) => Promise<void>;
}

export function WithdrawalModal({
  open,
  onClose,
  availableBalanceNgn,
  isWithdrawalDay,
  dayName,
  formattedTime,
  alreadyRequestedThisWindow,
  defaultBankName = '',
  defaultAccountNumber = '',
  defaultAccountName = '',
  onSubmit,
}: WithdrawalModalProps) {
  const [amountInput, setAmountInput] = useState('');
  const [bankName, setBankName] = useState<string>(NIGERIAN_BANKS[0]);
  const [customBank, setCustomBank] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setAmountInput(availableBalanceNgn > 0 ? String(Math.min(availableBalanceNgn, 2000)) : '');
    if (defaultBankName) {
      const exact = NIGERIAN_BANKS.find(
        (b) => b.toLowerCase() === defaultBankName.trim().toLowerCase(),
      );
      if (exact) {
        setBankName(exact);
        setCustomBank('');
      } else {
        setBankName('Other');
        setCustomBank(defaultBankName.trim());
      }
    }
    if (defaultAccountNumber) setAccountNumber(defaultAccountNumber.replace(/\D/g, '').slice(0, 10));
    if (defaultAccountName) setAccountName(defaultAccountName.trim());
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, availableBalanceNgn, defaultBankName, defaultAccountNumber, defaultAccountName, onClose]);

  const resolvedBank = bankName === 'Other' ? customBank.trim() : bankName;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const numericAmount = Number(amountInput);
    const check = validateWithdrawalApplication({
      amountNgn: numericAmount,
      availableBalanceNgn,
      isWithdrawalDay,
      alreadyRequestedThisWindow,
      bankName: resolvedBank,
      accountNumber: accountNumber.trim(),
      accountName: accountName.trim(),
    });

    if (!check.valid) {
      setError(check.error || 'Please check your withdrawal details.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        amountNgn: Math.round(numericAmount),
        bankName: resolvedBank,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim(),
      });
      setAccountNumber('');
      setAccountName('');
      setCustomBank('');
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit your withdrawal application right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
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
          aria-labelledby="withdrawal-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="aura-glass-strong relative w-full max-w-lg rounded-2xl bg-[#F8FAFC]/95 border border-white shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close withdrawal form"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#0F2942]/12 bg-white/60 text-[#334155] transition-colors hover:bg-white hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
              Withdrawal application
            </p>
            <h2
              id="withdrawal-modal-title"
              className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-[#0F172A]"
            >
              Request payout
            </h2>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0F2942]/12 bg-white/55 px-4 py-3 text-sm">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Available balance</p>
                <p className="font-serif text-xl font-semibold tabular-nums text-[#0F2942]">
                  {formatNgn(availableBalanceNgn)}
                </p>
              </div>
              <div className="text-right">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#9A742B]" aria-hidden="true" />
                  {dayName} · {formattedTime}
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  Open {WITHDRAWAL_DAYS_LABEL}
                </p>
              </div>
            </div>

            {!isWithdrawalDay && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  Applications open every <strong>{WITHDRAWAL_DAYS_LABEL}</strong> (Nigeria time). You can preview the form below and submit when the next window opens.
                </span>
              </div>
            )}

            {alreadyRequestedThisWindow && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#0F2942]/18 bg-white/70 px-4 py-3 text-xs leading-relaxed text-[#0F2942]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A742B]" aria-hidden="true" />
                <span>
                  You already have a submitted application for today’s window. Only one application is allowed per window.
                </span>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
              <div>
                <label htmlFor="withdraw-modal-amount" className="block text-sm font-medium text-[#0F172A]">
                  Amount (₦)
                </label>
                <input
                  id="withdraw-modal-amount"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Enter amount in Naira"
                  className="aura-input mt-1.5 w-full min-h-[44px] rounded-md px-3.5 text-sm tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="withdraw-modal-bank" className="block text-sm font-medium text-[#0F172A]">
                  Bank name
                </label>
                <select
                  id="withdraw-modal-bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="aura-input mt-1.5 w-full min-h-[44px] rounded-md px-3.5 text-sm bg-white/80"
                >
                  {NIGERIAN_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                  <option value="Other">Other bank</option>
                </select>
              </div>

              {bankName === 'Other' && (
                <div>
                  <label htmlFor="withdraw-modal-custom-bank" className="block text-sm font-medium text-[#0F172A]">
                    Enter bank name
                  </label>
                  <input
                    id="withdraw-modal-custom-bank"
                    type="text"
                    maxLength={80}
                    value={customBank}
                    onChange={(e) => setCustomBank(e.target.value)}
                    placeholder="e.g. Providus Bank"
                    className="aura-input mt-1.5 w-full min-h-[44px] rounded-md px-3.5 text-sm"
                  />
                </div>
              )}

              <div>
                <label htmlFor="withdraw-modal-acct-num" className="block text-sm font-medium text-[#0F172A]">
                  Account number (10 digits)
                </label>
                <input
                  id="withdraw-modal-acct-num"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="0123456789"
                  className="aura-input mt-1.5 w-full min-h-[44px] rounded-md px-3.5 font-mono text-sm tracking-wide tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="withdraw-modal-acct-name" className="block text-sm font-medium text-[#0F172A]">
                  Account holder name
                </label>
                <input
                  id="withdraw-modal-acct-name"
                  type="text"
                  maxLength={100}
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Full name matching your bank account"
                  className="aura-input mt-1.5 w-full min-h-[44px] rounded-md px-3.5 text-sm"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800"
                >
                  {error}
                </p>
              )}

              <div className="flex items-start gap-2 pt-1 text-[11px] leading-relaxed text-[#475569]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F2942]" aria-hidden="true" />
                <span>
                  Only your payout bank name, 10-digit account number, and holder name are needed. Aura will never ask for your card PIN, BVN, OTP, or banking password.
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="aura-btn-secondary min-h-[42px] rounded-md px-5 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isWithdrawalDay || alreadyRequestedThisWindow}
                  className="aura-btn-primary min-h-[42px] rounded-md px-6 text-sm font-medium disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? 'Submitting…' : 'Submit application'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
