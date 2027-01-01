import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import type { AuraPlan } from '../lib/auraData';
import { formatNgn, WITHDRAWAL_DAYS_LABEL } from '../lib/rules';

interface PlanShopModalProps {
  plan: AuraPlan | null;
  isSelected: boolean;
  isActivePaid: boolean;
  isAuthenticated: boolean;
  onClose: () => void;
  onSavePreference: (plan: AuraPlan) => Promise<void>;
  onBuyPlan: (plan: AuraPlan) => Promise<{ ok: boolean; message?: string }>;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function PlanShopModal({
  plan,
  isSelected,
  isActivePaid,
  isAuthenticated,
  onClose,
  onSavePreference,
  onBuyPlan,
  onOpenAuth,
}: PlanShopModalProps) {
  const [busyBuy, setBusyBuy] = useState(false);
  const [busySave, setBusySave] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    setFeedback(null);
    if (!plan) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [plan, onClose]);

  const handleBuy = async () => {
    if (!plan) return;
    if (!isAuthenticated) {
      onClose();
      onOpenAuth('signup');
      return;
    }
    setFeedback(null);
    setBusyBuy(true);
    try {
      const result = await onBuyPlan(plan);
      if (!result.ok) {
        setFeedback({
          kind: 'error',
          text: result.message || 'Online checkout is not available right now. Please try again shortly.',
        });
      }
    } catch (err: unknown) {
      setFeedback({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to start checkout right now. Please try again.',
      });
    } finally {
      setBusyBuy(false);
    }
  };

  const handleSave = async () => {
    if (!plan) return;
    setFeedback(null);
    setBusySave(true);
    try {
      await onSavePreference(plan);
      setFeedback({
        kind: 'success',
        text: `${plan.name} saved to your account preferences.`,
      });
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Could not save your selection right now.',
      });
    } finally {
      setBusySave(false);
    }
  };

  return (
    <AnimatePresence>
      {plan && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E30]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-shop-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="aura-glass-strong relative w-full max-w-2xl overflow-hidden rounded-2xl bg-[#F8FAFC]/95 border border-white shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            {/* Hero visual header */}
            <div className="relative h-32 w-full overflow-hidden bg-[#0F2942] sm:h-36">
              <img
                src={plan.imageUrl}
                alt={plan.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0A1622]/95 via-[#0A1622]/55 to-transparent"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close plan details"
                className="absolute right-4 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#0A1622]/55 text-white backdrop-blur-md transition-colors hover:bg-[#0A1622]/80 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="absolute bottom-3 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E5C98B]">
                    {plan.ticker} · {plan.marketLabel}
                  </p>
                  <h2
                    id="plan-shop-modal-title"
                    className="mt-0.5 font-serif text-2xl font-semibold tracking-tight"
                  >
                    {plan.name} — {plan.investmentLine}
                  </h2>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[10px] uppercase tracking-wider text-slate-300">Plan price</p>
                  <p className="font-serif text-2xl font-semibold tabular-nums leading-none text-white">
                    {formatNgn(plan.referenceContributionNgn)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 p-5">
              <p className="text-sm leading-snug text-[#334155]">
                {plan.description}
              </p>

              {/* Key figures row */}
              <dl className="grid grid-cols-1 gap-3 border-y border-[#0F2942]/12 py-2.5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">Daily task reward</dt>
                  <dd className="mt-1 font-serif text-xl font-semibold tabular-nums text-[#0F2942]">
                    {formatNgn(plan.dailyTaskRewardNgn)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">Category</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0F172A]">{plan.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#64748B]">Withdrawal days</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0F172A]">Tue · Thu · Fri</dd>
                </div>
              </dl>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                    What this line covers
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#475569]">
                    {plan.coveredAssets.map((asset) => (
                      <li key={asset} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A742B]"
                        />
                        <span>{asset}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                    Included benefits
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#475569]">
                    {plan.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-[#0F2942]/12 bg-white/55 px-4 py-3 text-xs leading-relaxed text-[#475569]">
                Investment values can rise or fall, losses are possible, and returns are not guaranteed. Displayed company names represent market themes for your membership tier rather than direct share ownership. Withdrawal applications open every {WITHDRAWAL_DAYS_LABEL} (Nigeria time).
              </div>

              {feedback && (
                <div
                  role={feedback.kind === 'error' ? 'alert' : 'status'}
                  className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm leading-relaxed ${
                    feedback.kind === 'error'
                      ? 'border-amber-300 bg-amber-50/90 text-amber-950'
                      : 'border-emerald-200 bg-emerald-50/90 text-emerald-900'
                  }`}
                >
                  {feedback.kind === 'error' ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {isActivePaid ? (
                  <div className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md border border-emerald-300 bg-emerald-50/90 px-5 text-sm font-semibold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Active on your account
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busyBuy}
                    onClick={() => void handleBuy()}
                    className="aura-btn-primary inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md px-6 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {busyBuy
                        ? 'Opening checkout…'
                        : isAuthenticated
                          ? `Buy ${plan.name} — ${formatNgn(plan.referenceContributionNgn)}`
                          : `Sign in to buy ${plan.name}`}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  disabled={busySave || isSelected}
                  onClick={() => void handleSave()}
                  className="aura-btn-secondary min-h-[46px] rounded-md px-5 text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  {isSelected ? 'Saved preference' : busySave ? 'Saving…' : 'Save preference'}
                </button>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F2942]" aria-hidden="true" />
                <span>Payments are processed securely via Paystack. Aura never stores card PINs or banking passwords.</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
