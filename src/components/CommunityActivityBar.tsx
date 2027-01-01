import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getShuffledCommunityFeed } from '../lib/demoCommunityFeed';

export function CommunityActivityBar() {
  const sessionSeed = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return `${today}-${Math.floor(Math.random() * 100000)}`;
  }, []);

  const feed = useMemo(() => getShuffledCommunityFeed(sessionSeed), [sessionSeed]);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    if (feed.length === 0) return;
    const timer = window.setInterval(() => {
      setCursor((prev) => (prev + 1) % feed.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [feed.length]);

  const current = feed[cursor];
  const nextOne = feed[(cursor + 1) % feed.length];
  const nextTwo = feed[(cursor + 2) % feed.length];

  if (!current) return null;

  return (
    <aside
      aria-label="Community activities"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-white/75 bg-white/62 backdrop-blur-2xl shadow-[0_-10px_32px_-18px_rgba(15,23,42,0.28)]"
    >
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#0F2942]">
          COMMUNITY ACTIVITIES
        </p>

        <div className="mt-1.5 grid grid-cols-1 gap-2 md:grid-cols-3">
          {[current, nextOne, nextTwo].map((item, slotIdx) => (
            <div
              key={`ticker-slot-${slotIdx}`}
              className={`min-h-[34px] overflow-hidden rounded-md border border-white/75 bg-white/40 px-3 py-1.5 ${
                slotIdx > 0 ? 'hidden md:block' : ''
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <p className="truncate text-[#334155]">
                    <span className="font-semibold text-[#0F172A]">{item.fullName}</span>{' '}
                    {item.action} · {item.city}
                  </p>
                  <span className="shrink-0 font-mono text-[10px] text-[#9A742B]">
                    {item.timeAgo}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
