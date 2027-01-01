import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, X } from 'lucide-react';
import type { AuraPlan } from '../lib/auraData';
import { formatNgn } from '../lib/rules';

export function shouldTriggerEnrollmentModal(params: {
  hasSelectedPlan: boolean;
  pageNavCount: number;
  isAuthModalOpen: boolean;
}): boolean {
  if (params.hasSelectedPlan || params.isAuthModalOpen) return false;
  return params.pageNavCount > 0 && params.pageNavCount % 2 === 0;
}

interface EnrollmentReminderModalProps {
  open: boolean;
  featuredPlan: AuraPlan;
  isAuthenticated: boolean;
  onClose: () => void;
  onBrowsePlans: () => void;
  onSelectFeaturedPlan: (plan: AuraPlan) => void;
}

export function EnrollmentReminderModal({
  open,
  featuredPlan,
  isAuthenticated,
  onClose,
  onBrowsePlans,
  onSelectFeaturedPlan,
}: EnrollmentReminderModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enrollment-reminder-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/85 bg-white/82 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_32px_70px_-20px_rgba(15,23,42,0.34)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss membership reminder"
              className="aura-btn-secondary absolute right-4 top-4 z-20 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative h-40 w-full overflow-hidden bg-[#0F2942]">
              <img
                src={featuredPlan.imageUrl}
                alt={featuredPlan.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2942] via-[#0F2942]/45 to-transparent" />
              <div className="absolute bottom-4 left-6 right-14 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C98B]">
                  Complete your registration
                </p>
                <h2
                  id="enrollment-reminder-title"
                  className="mt-1 font-serif text-2xl font-semibold tracking-tight"
                >
                  Choose an investment line
                </h2>
              </div>
            </div>

            <div className="space-y-4 px-6 pb-7 pt-5">
              <p className="text-sm leading-relaxed text-[#475569]">
                {isAuthenticated
                  ? 'Finish setting up your member account by selecting a tier to unlock your private daily narrated briefing and personalize your dashboard.'
                  : 'Select a membership tier to complete your application and unlock your private daily video briefing.'}
              </p>

              <div className="aura-glass-subtle flex items-center justify-between gap-4 rounded-xl p-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A742B]">
                    Suggested tier
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-semibold text-[#0F172A]">
                    {featuredPlan.name} — {featuredPlan.investmentLine}
                  </p>
                  <p className="text-xs text-[#64748B]">{featuredPlan.category}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-lg font-semibold tabular-nums text-[#0F2942]">
                    {formatNgn(featuredPlan.referenceContributionNgn)}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-[#64748B]">Reference</p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onSelectFeaturedPlan(featuredPlan)}
                  className="aura-btn-primary inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md px-5 text-sm font-medium cursor-pointer"
                >
                  Select {featuredPlan.name}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onBrowsePlans}
                  className="aura-btn-secondary min-h-[44px] rounded-md px-5 text-sm font-medium cursor-pointer"
                >
                  Compare all plans
                </button>
              </div>

              <div className="flex items-start justify-between gap-3 border-t border-[#0F2942]/10 pt-3 text-[11px] leading-relaxed text-[#64748B]">
                <span className="inline-flex items-start gap-1.5">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F2942]" aria-hidden="true" />
                  Live deposits and payments are paused until launch approval; selecting saves your preferred tier only.
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 font-medium text-[#475569] underline underline-offset-4 hover:text-[#0F172A] cursor-pointer"
                >
                  Later
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
