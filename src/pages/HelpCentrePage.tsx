import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { COMMUNITY_CHANNELS, FAQ_ITEMS } from '../lib/auraData';
import type { FaqItem } from '../lib/auraData';
import type { AppRoute } from '../lib/rules';
import { ComplianceBanner } from '../components/ComplianceBanner';
import { PolicyReviewPanel } from '../components/PolicyReviewDrawer';

interface HelpCentrePageProps {
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: Array<{ id: 'all' | FaqItem['category']; label: string }> = [
  { id: 'all', label: 'All topics' },
  { id: 'plans', label: 'Plans' },
  { id: 'referrals', label: 'Referrals & spins' },
  { id: 'account', label: 'Account' },
  { id: 'withdrawals', label: 'Withdrawals' },
  { id: 'general', label: 'General' },
];

export function HelpCentrePage({ onNavigate }: HelpCentrePageProps) {
  const [filter, setFilter] = useState<'all' | FaqItem['category']>('all');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const visibleFaqs =
    filter === 'all' ? FAQ_ITEMS : FAQ_ITEMS.filter((item) => item.category === filter);

  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Help centre
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Straightforward answers about membership tiers, free prize wheel spins inside your dashboard, privacy, and your account.
          </p>
        </div>
      </header>

      <ComplianceBanner onNavigate={onNavigate} compact />

      <section aria-label="FAQ topics">
        <div className="mb-5 flex flex-wrap gap-1 rounded-md border border-[#E2E6EC] bg-[#F1F3F6] p-1 sm:inline-flex">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`min-h-[36px] rounded px-3.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filter === cat.id
                  ? 'bg-[#0F2942] text-white'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="aura-surface divide-y divide-[#ECEEF2] overflow-hidden rounded-lg">
          {visibleFaqs.map((item) => {
            const expanded = openId === item.id;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => setOpenId(expanded ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-medium text-[#0F172A] transition-colors hover:bg-[#F8F9FA] cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#0F2942] transition-transform duration-300 ease-out ${
                        expanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[#475569]">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      <PolicyReviewPanel defaultTopic="help-centre" />

      <section className="aura-surface rounded-lg p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-semibold text-[#0F172A]">Support channels</h2>
          <button
            type="button"
            onClick={() => onNavigate('/privacy-policy')}
            className="text-sm font-medium text-[#0F2942] underline underline-offset-4 transition-colors hover:text-[#9A742B] cursor-pointer"
          >
            Read privacy policy
          </button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {COMMUNITY_CHANNELS.map((channel) => (
            <div key={channel.name} className="rounded-md border border-[#E2E6EC] bg-[#F8F9FA] p-5">
              <p className="text-sm font-semibold text-[#0F172A]">{channel.name}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{channel.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
