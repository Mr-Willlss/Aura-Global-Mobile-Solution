import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Shield } from 'lucide-react';
import type { AuraPlan } from '../lib/auraData';
import type { AppRoute } from '../lib/rules';
import { Carousel } from '../components/Carousel';
import { PlanGrid } from '../components/PlanGrid';

interface HomePageProps {
  selectedPlanId: AuraPlan['id'] | null;
  onSelectPlan: (plan: AuraPlan) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function HomePage({
  selectedPlanId,
  onSelectPlan,
  onNavigate,
  onOpenAuth,
}: HomePageProps) {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Authoritative 2-Column Institutional Hero (no sci-fi visuals, no prize wheel) */}
      <section aria-label="Welcome to Aura Mobile Solutions" className="pt-2 sm:pt-4">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-5">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: EASE }}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A742B]"
            >
              Aura Mobile Solutions
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.06, ease: EASE }}
              className="mt-4 font-serif text-[clamp(2.35rem,4.1vw,3.45rem)] font-semibold leading-[1.08] tracking-tight text-[#0F172A]"
            >
              Grow with the right investment line.
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.14, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="aura-btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-md px-6 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                Open an account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/plans')}
                className="aura-btn-secondary min-h-[46px] rounded-md px-6 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                Explore plans
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
            className="lg:col-span-7"
          >
            <Carousel onInspectPlan={onSelectPlan} />
          </motion.div>
        </div>

        {/* Full-width hairline KPI overview strip below the split hero */}
        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-[#E2E6EC] py-6 sm:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Membership tiers</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              5 tiers
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Entry reference</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              ₦5,000
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Market coverage</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-[#0F172A]">
              Nigeria · Global
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Withdrawal schedule</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-[#0F172A]">
              Tue · Thu · Fri
            </dd>
          </div>
        </dl>
      </section>

      {/* Five Membership Tiers */}
      <section aria-labelledby="plans-heading">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
              Membership tiers
            </p>
            <h2
              id="plans-heading"
              className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]"
            >
              Featured investment themes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/plans')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F2942] transition-colors hover:text-[#9A742B] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            View full comparison
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <PlanGrid
          selectedPlanId={selectedPlanId}
          onSelectPlan={onSelectPlan}
          showDisclosures={false}
        />
      </section>

      {/* Three Clean Editorial Pathway Columns */}
      <section
        aria-label="Learn more"
        className="grid grid-cols-1 gap-8 border-t border-[#E2E6EC] pt-12 md:grid-cols-3"
      >
        {[
          {
            icon: Compass,
            title: 'How membership works',
            body: 'Review each step—from creating your account to selecting a theme, following daily briefings, and managing your profile.',
            cta: 'Read walkthrough',
            route: '/how-it-works' as AppRoute,
          },
          {
            icon: BookOpen,
            title: 'Daily learning tasks',
            body: 'Private narrated daily briefings shuffled for your account on Nigeria time to reinforce market literacy and account safety habits.',
            cta: 'Open daily tasks',
            route: '/tasks' as AppRoute,
          },
          {
            icon: Shield,
            title: 'Privacy & governance',
            body: 'Read our privacy notice, account safety standards, and clear risk disclosures before making financial decisions.',
            cta: 'View privacy policy',
            route: '/privacy-policy' as AppRoute,
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.article
              key={item.title}
              initial={{ opacity: 1, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE }}
              className="flex flex-col"
            >
              <Icon className="h-5 w-5 text-[#0F2942]" aria-hidden="true" />
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {item.body}
              </p>
              <button
                type="button"
                onClick={() => onNavigate(item.route)}
                className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-[#0F2942] transition-colors hover:text-[#9A742B] hover:underline underline-offset-4 cursor-pointer"
              >
                {item.cta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.article>
          );
        })}
      </section>

      {/* Refined Corporate Navy Liquid Glass CTA Band */}
      <section className="aura-glass-navy flex flex-col items-start justify-between gap-6 rounded-xl p-8 text-white md:flex-row md:items-center sm:p-10">
        <div className="max-w-xl">
          <h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            Manage everything in one place.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
            Sign in with Google to save your preferred membership tier, keep your profile updated across devices, and access member rewards on your dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenAuth('signup')}
          className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-md bg-white px-6 py-2.5 text-sm font-medium text-[#0F2942] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap cursor-pointer"
        >
          Open an account
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
