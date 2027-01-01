import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, RotateCw } from 'lucide-react';
import { RAFFLE_PRIZES } from '../lib/auraData';
import type { RafflePrize } from '../lib/auraData';
import { evaluateWheelAccess, formatNgn, getRafflePrizeIndex } from '../lib/rules';

interface PrizeWheelProps {
  hasActivePlan: boolean;
  spinsRemaining: number;
  wheelEarningsNgn?: number;
  referralQualifiedCount?: number;
  onExplorePlans?: () => void;
  onPrizeWon?: (prize: RafflePrize) => Promise<void> | void;
}

export function PrizeWheel({
  hasActivePlan,
  spinsRemaining,
  wheelEarningsNgn = 0,
  referralQualifiedCount = 0,
  onExplorePlans,
  onPrizeWon,
}: PrizeWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonPrize, setWonPrize] = useState<RafflePrize | null>(null);

  const access = evaluateWheelAccess({ hasActivePlan, spinsRemaining });
  const sliceCount = RAFFLE_PRIZES.length;
  const sliceAngle = 360 / sliceCount;

  const handleSpin = () => {
    if (spinning || !access.canSpin) return;
    setWonPrize(null);
    setSpinning(true);

    const extraTurns = (5 + Math.floor(Math.random() * 3)) * 360;
    const randomOffset = Math.floor(Math.random() * 360);
    const targetRotation = rotation + extraTurns + randomOffset;

    setRotation(targetRotation);

    window.setTimeout(() => {
      const winnerIdx = getRafflePrizeIndex(targetRotation, sliceCount);
      const prize = RAFFLE_PRIZES[winnerIdx];
      setWonPrize(prize);
      setSpinning(false);
      void onPrizeWon?.(prize);
    }, 5200);
  };

  return (
    <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-12">
      {/* Wheel assembly with real cash & item photos inside each slice */}
      <div className="relative flex flex-col items-center shrink-0">
        {/* Top brass indicator needle */}
        <div
          aria-hidden="true"
          className="relative z-20 -mb-3 flex h-7 w-7 items-center justify-center"
        >
          <div className="h-0 w-0 border-l-[11px] border-r-[11px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#9A742B] drop-shadow-sm" />
        </div>

        {/* Crisp institutional outer ring */}
        <div className="relative flex h-[310px] w-[310px] items-center justify-center rounded-full border-4 border-[#0F2942] bg-white/80 backdrop-blur-md p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_16px_36px_-14px_rgba(15,23,42,0.22)] sm:h-[380px] sm:w-[380px]">
          <div
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? 'transform 5.1s cubic-bezier(0.14, 0.92, 0.22, 1)'
                : 'transform 0.35s ease-out',
            }}
            className={`h-full w-full overflow-hidden rounded-full transition-opacity duration-300 ${
              !hasActivePlan ? 'opacity-45 grayscale-[35%]' : ''
            }`}
            aria-label="Referral prize wheel with Nigerian Naira cash and item photography"
          >
            <svg viewBox="0 0 360 360" className="h-full w-full">
              <defs>
                {RAFFLE_PRIZES.map((prize, index) => (
                  <clipPath key={`clip-${prize.id}`} id={`wheel-photo-clip-${index}`}>
                    <circle cx="180" cy="88" r="24" />
                  </clipPath>
                ))}
              </defs>

              {RAFFLE_PRIZES.map((prize, index) => {
                const startRad = (index * sliceAngle - 90) * (Math.PI / 180);
                const endRad = ((index + 1) * sliceAngle - 90) * (Math.PI / 180);
                const x1 = 180 + 178 * Math.cos(startRad);
                const y1 = 180 + 178 * Math.sin(startRad);
                const x2 = 180 + 178 * Math.cos(endRad);
                const y2 = 180 + 178 * Math.sin(endRad);
                const midAngle = index * sliceAngle + sliceAngle / 2;

                return (
                  <g key={prize.id}>
                    <path
                      d={`M180,180 L${x1.toFixed(2)},${y1.toFixed(2)} A178,178 0 0,1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`}
                      fill={prize.color}
                      stroke="#CBD5E1"
                      strokeWidth="1.25"
                    />
                    <g transform={`rotate(${midAngle} 180 180)`}>
                      <circle
                        cx="180"
                        cy="88"
                        r="25.5"
                        fill="#FFFFFF"
                        stroke={prize.kind === 'cash' ? '#C8A458' : '#94A3B8'}
                        strokeWidth="2"
                      />
                      <image
                        href={prize.imageUrl}
                        x="156"
                        y="64"
                        width="48"
                        height="48"
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#wheel-photo-clip-${index})`}
                      />
                      <text
                        x="180"
                        y="39"
                        textAnchor="middle"
                        fill={prize.textColor}
                        fontSize="13.5"
                        fontWeight="700"
                        fontFamily="DM Sans, sans-serif"
                      >
                        {prize.shortLabel}
                      </text>
                      <text
                        x="180"
                        y="53"
                        textAnchor="middle"
                        fill={prize.kind === 'cash' ? '#E5C98B' : '#475569'}
                        fontSize="9.5"
                        fontWeight="600"
                        fontFamily="DM Sans, sans-serif"
                      >
                        {prize.kind === 'cash'
                          ? 'Cash prize'
                          : `${formatNgn(prize.cashValueNgn)} eq.`}
                      </text>
                    </g>
                  </g>
                );
              })}

              <circle
                cx="180"
                cy="180"
                r="178"
                fill="none"
                stroke="#9A742B"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          {/* Center spin hub */}
          {hasActivePlan ? (
            <button
              type="button"
              disabled={spinning || !access.canSpin}
              onClick={handleSpin}
              aria-label="Spin the referral prize wheel"
              className="absolute left-1/2 top-1/2 flex h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#C8A458] bg-[#0F2942] text-xs font-semibold tracking-wider text-white shadow-md transition-transform duration-200 hover:bg-[#0B1E30] active:scale-95 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
            >
              {access.canSpin ? (
                <>
                  <RotateCw className={`mb-0.5 h-4 w-4 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{spinning ? '...' : 'SPIN'}</span>
                </>
              ) : (
                <>
                  <Lock className="mb-0.5 h-4 w-4" aria-hidden="true" />
                  <span className="text-[10px]">0 LEFT</span>
                </>
              )}
            </button>
          ) : (
            <div className="aura-glass-strong absolute inset-4 flex flex-col items-center justify-center rounded-full bg-[#F8FAFC]/92 border border-white shadow-xl px-6 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0F2942]/18 bg-white/80 text-[#0F2942]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 font-serif text-lg font-semibold text-[#0F172A]">
                Wheel locked
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Activate an investment plan to unlock referral spins.
              </p>
              {onExplorePlans && (
                <button
                  type="button"
                  onClick={onExplorePlans}
                  className="aura-btn-primary mt-4 min-h-[38px] rounded-md px-5 text-xs font-semibold cursor-pointer"
                >
                  Explore plans
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rules, mutual spin summary, and photographic prize breakdown */}
      <div className="flex-1 space-y-6 text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Referral rewards
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
            Referral prize wheel
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            Exclusively for members on an active investment line. When you refer a friend who activates a plan,{' '}
            <strong className="font-semibold text-[#0F172A]">
              both you and your friend each receive 1 free spin
            </strong>
            . Every item won is credited as its cash equivalent — no shipping required.
          </p>
        </div>

        {/* Clean hairline KPI row */}
        <dl className="grid grid-cols-3 gap-4 border-y border-[#E2E6EC] py-4">
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Available spins</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              {hasActivePlan ? spinsRemaining : 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Wheel rewards</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#0F2942]">
              {formatNgn(wheelEarningsNgn)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#64748B]">Qualified invites</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              {referralQualifiedCount}
            </dd>
          </div>
        </dl>

        {/* Prize grid with thumbnail photography */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {RAFFLE_PRIZES.map((prize) => (
            <div
              key={prize.id}
              className="aura-glass-subtle flex items-center gap-2.5 rounded-md p-2"
            >
              <img
                src={prize.imageUrl}
                alt={prize.imageAlt}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded object-cover border border-[#E2E6EC]"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#0F172A]">
                  {prize.shortLabel}
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  {prize.kind === 'cash'
                    ? 'Direct cash'
                    : `${formatNgn(prize.cashValueNgn)} eq.`}
                </p>
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {wonPrize && (
            <motion.div
              key={wonPrize.id + String(rotation)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              className="aura-glass-subtle flex items-center gap-4 rounded-lg border border-emerald-300/70 bg-emerald-50/60 p-4"
            >
              <img
                src={wonPrize.imageUrl}
                alt={wonPrize.imageAlt}
                referrerPolicy="no-referrer"
                className="h-14 w-14 shrink-0 rounded-md border border-white/80 object-cover shadow-sm"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Credited to your balance
                </p>
                <p className="font-serif text-xl font-semibold text-[#0F172A]">
                  {wonPrize.label}
                </p>
                <p className="mt-0.5 text-sm text-[#334155]">
                  {wonPrize.kind === 'item'
                    ? `${formatNgn(wonPrize.cashValueNgn)} cash equivalent added to your available balance.`
                    : `${formatNgn(wonPrize.cashValueNgn)} added to your available balance.`}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap items-center gap-4">
          {hasActivePlan ? (
            <button
              type="button"
              disabled={spinning || !access.canSpin}
              onClick={handleSpin}
              className="aura-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-md px-6 text-sm font-medium disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
            >
              {access.canSpin ? (
                <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {spinning
                  ? 'Spinning…'
                  : access.canSpin
                    ? `Spin the wheel (${spinsRemaining} left)`
                    : 'No spins available'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onExplorePlans}
              className="aura-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-md px-6 text-sm font-medium cursor-pointer"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Activate a plan to unlock</span>
            </button>
          )}
          <span className="text-xs text-[#64748B]">{access.reason}</span>
        </div>
      </div>
    </div>
  );
}
