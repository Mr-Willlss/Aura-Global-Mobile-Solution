import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { AURA_PLANS } from '../lib/auraData';
import type { AuraPlan } from '../lib/auraData';
import { formatNgn } from '../lib/rules';

interface PlanGridProps {
  selectedPlanId?: AuraPlan['id'] | null;
  onSelectPlan: (plan: AuraPlan) => void;
  showDisclosures?: boolean;
}

export function PlanGrid({
  selectedPlanId,
  onSelectPlan,
  showDisclosures = false,
}: PlanGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {AURA_PLANS.map((plan, index) => {
        const isSelected = selectedPlanId === plan.id;
        return (
          <motion.article
            key={plan.id}
            initial={{ opacity: 1, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: 0.42,
              delay: index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`aura-surface-interactive group flex flex-col overflow-hidden rounded-lg ${
              isSelected ? 'border-[#0F2942] ring-1 ring-[#0F2942]/30' : ''
            }`}
          >
            <div className="relative h-32 w-full overflow-hidden bg-[#0F2942]">
              <img
                src={plan.imageUrl}
                alt={plan.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0A1622]/95 via-[#0A1622]/55 to-transparent"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <h3 className="font-serif text-lg font-semibold tracking-tight">
                  {plan.name}
                </h3>
                <span className="font-mono text-[10px] tracking-wide text-[#E5C98B] whitespace-nowrap shrink-0">
                  {plan.ticker}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="border-b border-[#E2E6EC] pb-4">
                <p className="font-serif text-[1.6rem] font-semibold leading-none tracking-tight tabular-nums text-[#0F172A]">
                  {formatNgn(plan.referenceContributionNgn)}
                </p>
                <p className="mt-1.5 text-xs text-[#64748B]">
                  Daily task: <span className="font-semibold text-[#0F2942]">{formatNgn(plan.dailyTaskRewardNgn)}</span>
                </p>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-[11px] font-medium text-[#64748B]">Market theme</p>
                <p className="text-sm font-semibold text-[#0F172A]">{plan.investmentLine}</p>
                <p className="text-xs text-[#475569]">{plan.category}</p>
              </div>

              {showDisclosures && (
                <p className="mt-4 rounded-md bg-[#F8F9FA] px-3 py-2.5 text-[11px] leading-relaxed text-[#475569] border border-[#E2E6EC]">
                  Performance is variable and not guaranteed. Values can rise or fall; does not confirm direct share ownership.
                </p>
              )}

              <div className="mt-auto pt-5">
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan)}
                  className={`flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium cursor-pointer ${
                    isSelected ? 'aura-btn-primary' : 'aura-btn-secondary'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>View {plan.name}</span>
                    </>
                  ) : (
                    <>
                      <span>Explore {plan.name}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
