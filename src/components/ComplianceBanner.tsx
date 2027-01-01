import { ShieldAlert } from 'lucide-react';
import { RISK_NOTICE } from '../lib/auraData';
import type { AppRoute } from '../lib/rules';

interface ComplianceBannerProps {
  onNavigate: (route: AppRoute) => void;
  compact?: boolean;
}

export function ComplianceBanner({ onNavigate, compact = false }: ComplianceBannerProps) {
  return (
    <aside
      aria-label="Risk information"
      className={`aura-glass-subtle rounded-lg ${
        compact ? 'px-5 py-4' : 'px-6 py-5 md:px-7 md:py-6'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#0F172A]">{RISK_NOTICE.heading}</p>
            <p className="mt-1 text-sm leading-relaxed text-[#475569]">
              {compact ? RISK_NOTICE.shortText : RISK_NOTICE.fullText}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/investment-risks')}
          className="self-start text-sm font-medium text-[#0F2942] underline underline-offset-4 transition-colors hover:text-[#9A742B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Read risks
        </button>
      </div>
    </aside>
  );
}
