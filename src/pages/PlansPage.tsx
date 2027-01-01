import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AURA_PLANS } from '../lib/auraData';
import type { AuraPlan } from '../lib/auraData';
import { formatNgn, WITHDRAWAL_DAYS_LABEL } from '../lib/rules';
import type { AppRoute } from '../lib/rules';
import { ComplianceBanner } from '../components/ComplianceBanner';
import { PlanGrid } from '../components/PlanGrid';
import { PolicyReviewPanel } from '../components/PolicyReviewDrawer';

interface PlansPageProps {
  selectedPlanId: AuraPlan['id'] | null;
  activePaidPlanId: AuraPlan['id'] | null;
  onSelectPlan: (plan: AuraPlan) => void;
  onNavigate: (route: AppRoute) => void;
}

export function PlansPage({
  selectedPlanId,
  activePaidPlanId,
  onSelectPlan,
  onNavigate,
}: PlansPageProps) {
  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Membership shop
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Five investment plans &amp; market themes
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Select any plan below to view its full breakdown, covered assets, daily task reward, and checkout option. Withdrawal applications open every {WITHDRAWAL_DAYS_LABEL} (Nigeria time).
          </p>
        </div>
      </header>

      <ComplianceBanner onNavigate={onNavigate} compact />

      <PlanGrid
        selectedPlanId={activePaidPlanId ?? selectedPlanId}
        onSelectPlan={onSelectPlan}
        showDisclosures
      />

      <section aria-labelledby="comparison-heading" className="aura-surface rounded-lg p-6 sm:p-8">
        <div className="border-b border-[#E2E6EC] pb-4">
          <h2 id="comparison-heading" className="font-serif text-xl font-semibold text-[#0F172A]">
            Side-by-side comparison
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Investment performance is variable and not guaranteed. Values can rise or fall, and losses are possible.
          </p>
        </div>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E6EC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3.5 pr-4">Plan</th>
                <th className="py-3.5 pr-4">Price</th>
                <th className="py-3.5 pr-4">Daily task reward</th>
                <th className="py-3.5 pr-4">Featured theme</th>
                <th className="py-3.5 pr-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF2]">
              {AURA_PLANS.map((plan) => {
                const isActive = activePaidPlanId === plan.id;
                return (
                  <tr key={plan.id} className="text-[#334155] transition-colors hover:bg-[#F8F9FA]">
                    <td className="py-4 pr-4 font-serif text-base font-semibold text-[#0F172A]">
                      {plan.name}
                    </td>
                    <td className="py-4 pr-4 font-mono font-semibold tabular-nums text-[#0F2942]">
                      {formatNgn(plan.referenceContributionNgn)}
                    </td>
                    <td className="py-4 pr-4 font-mono font-semibold tabular-nums text-[#9A742B]">
                      {formatNgn(plan.dailyTaskRewardNgn)}
                    </td>
                    <td className="py-4 pr-4">
                      <span className="font-medium text-[#0F172A]">{plan.investmentLine}</span>
                      <span className="ml-2 font-mono text-xs text-[#64748B]">{plan.ticker}</span>
                    </td>
                    <td className="py-4">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Active plan
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectPlan(plan)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:text-[#9A742B] cursor-pointer"
                        >
                          <span>View &amp; buy</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <PolicyReviewPanel defaultTopic="plans" />
    </div>
  );
}
