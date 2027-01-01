import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AURA_PLANS } from '../lib/auraData';
import type { AuraPlan } from '../lib/auraData';
import { formatNgn } from '../lib/rules';

interface CarouselProps {
  onInspectPlan: (plan: AuraPlan) => void;
}

export function Carousel({ onInspectPlan }: CarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % AURA_PLANS.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activePlan = AURA_PLANS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + AURA_PLANS.length) % AURA_PLANS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % AURA_PLANS.length);
  };

  return (
    <article
      aria-label="Featured investment lines"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-xl border border-white/75 bg-[#0F2942] shadow-[0_0_0_1px_rgba(15,41,66,0.10),0_18px_40px_-18px_rgba(15,23,42,0.28)] sm:min-h-[430px]"
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={activePlan.id}
          src={activePlan.imageUrl}
          alt={activePlan.imageAlt}
          referrerPolicy="no-referrer"
          initial={{ opacity: 0.25, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0A1622]/90 via-[#0A1622]/40 to-[#0A1622]/15"
      />

      <div className="relative z-10 flex items-center justify-between gap-3 p-5 sm:p-6">
        <span className="font-mono text-xs font-medium tracking-wider text-white/90">
          {String(activeIndex + 1).padStart(2, '0')} / {String(AURA_PLANS.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous investment line"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-white/30 bg-[#0A1622]/55 text-white transition-colors hover:bg-[#0A1622]/85 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next investment line"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-white/30 bg-[#0A1622]/55 text-white transition-colors hover:bg-[#0A1622]/85 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative z-10 mt-auto flex flex-col gap-5 p-6 pt-12 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePlan.id + '-copy'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0"
          >
            <p className="font-mono text-xs tracking-wide text-[#E5C98B]">
              {activePlan.ticker} · {activePlan.marketLabel}
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {activePlan.investmentLine}
            </h2>
            <p className="mt-1.5 text-sm text-slate-200">
              {activePlan.name} tier ·{' '}
              <span className="font-semibold tabular-nums text-white">
                {formatNgn(activePlan.referenceContributionNgn)}
              </span>
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onInspectPlan(activePlan)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-white px-5 py-2 text-sm font-medium text-[#0F2942] transition-colors hover:bg-[#F1F5F9] whitespace-nowrap cursor-pointer"
          >
            Explore {activePlan.name}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            role="group"
            aria-label="Choose a featured investment line"
            className="flex items-center gap-2"
          >
            {AURA_PLANS.map((plan, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={plan.id}
                  type="button"
                  aria-label={`Show ${plan.investmentLine}`}
                  aria-pressed={selected}
                  onClick={() => setActiveIndex(index)}
                  className={`h-1.5 rounded-sm transition-all duration-300 cursor-pointer ${
                    selected ? 'w-8 bg-[#C8A458]' : 'w-3 bg-white/40 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
