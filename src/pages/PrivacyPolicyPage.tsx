import { AlertTriangle, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import type { AppRoute } from '../lib/rules';
import { ComplianceBanner } from '../components/ComplianceBanner';

interface PrivacyPolicyPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function PrivacyPolicyPage({ onNavigate }: PrivacyPolicyPageProps) {
  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Privacy &amp; disclosures
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Privacy policy &amp; risk notice
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Learn what information Aura Mobile Solutions keeps to personalize your experience and the risk information that applies to all plans shown on this site.
          </p>
        </div>
      </header>

      <ComplianceBanner onNavigate={onNavigate} compact />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Information we save
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                When you sign in, we save only the basic details needed to keep your account in sync across your phone and desktop:
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#475569]">
                <li>Your name, phone number, and country.</li>
                <li>Your chosen membership theme.</li>
                <li>Your daily learning progress.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                What we never ask for
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                To keep you safe, Aura Mobile Solutions never requests:
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#475569]">
                <li>Card PINs, CVV codes, or card numbers.</li>
                <li>Bank passwords, BVNs, or one-time codes (OTPs).</li>
                <li>Sensitive banking credentials of any kind.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section className="aura-surface rounded-lg p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Your account stays private
            </h2>
            <p className="text-sm leading-relaxed text-[#475569]">
              Only you can view or update your personal details. Member email addresses and phone numbers are never shared publicly or displayed in any public directory.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-[#D8DDE5] bg-[#F1F3F6] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Investment risk disclosure
            </h2>
            <p className="text-sm leading-relaxed text-[#334155]">
              Investment performance is variable and not guaranteed. Values can rise or fall, and losses are possible. No plan shown on this website promises or automatically pays fixed daily earnings.
            </p>
            <p className="text-sm leading-relaxed text-[#334155]">
              Amounts shown for Basic (₦5,000), Plus (₦10,000), Premium (₦20,000), Growth (₦50,000), and Elite (₦100,000) are reference tiers only and do not represent direct share ownership. Prize wheel items are never shipped and are valued in cash equivalent.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/investment-risks')}
                className="aura-btn-primary min-h-[42px] rounded-md px-5 text-sm font-medium cursor-pointer"
              >
                Read investment risks
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/help-centre')}
                className="aura-btn-secondary min-h-[42px] rounded-md px-5 text-sm font-medium cursor-pointer"
              >
                Visit help centre
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
