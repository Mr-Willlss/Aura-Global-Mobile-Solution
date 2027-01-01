import { AURA_LOGO_MARK_URL } from '../lib/auraData';

interface AuraLogoProps {
  compact?: boolean;
}

export function AuraLogo({ compact = false }: AuraLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <img
        src={AURA_LOGO_MARK_URL}
        alt=""
        aria-hidden="true"
        className="h-8 w-8 shrink-0 rounded-md border border-[#E2E6EC] bg-white object-contain p-0.5"
      />
      <span className="font-serif text-[19px] font-semibold tracking-tight text-[#0F172A]">
        {compact ? 'Aura' : 'Aura Mobile'}
      </span>
    </span>
  );
}
