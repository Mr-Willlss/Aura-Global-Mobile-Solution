import { AlertTriangle, ArrowUpRight, Gift, ShieldCheck } from 'lucide-react';
import { COMMUNITY_CHANNELS } from '../lib/auraData';
import type { AppRoute } from '../lib/rules';
import { ComplianceBanner } from '../components/ComplianceBanner';

function TelegramLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 text-white"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function WhatsAppLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 text-white"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

interface NavProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onNavigate }: NavProps) {
  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            About Aura
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Purpose, discipline &amp; member clarity
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Aura Mobile Solutions brings membership tiers, featured market themes, daily learning briefings, and member rewards together in a structured, transparent environment.
          </p>
        </div>
      </header>

      <ComplianceBanner onNavigate={onNavigate} compact />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Our commitment</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            We focus on plain-language disclosures, disciplined presentation, and keeping member details private and synchronized across every device you use.
          </p>
        </section>

        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Risk disclosure</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Market-linked values can rise or fall, losses are possible, and returns are never guaranteed. Please review our investment risks and privacy policy before making financial decisions.
          </p>
          <div className="mt-5 flex flex-wrap gap-5">
            <button
              type="button"
              onClick={() => onNavigate('/investment-risks')}
              className="text-sm font-medium text-[#0F2942] underline underline-offset-4 transition-colors hover:text-[#9A742B] cursor-pointer"
            >
              Read investment risks
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/privacy-policy')}
              className="text-sm font-medium text-[#0F2942] underline underline-offset-4 transition-colors hover:text-[#9A742B] cursor-pointer"
            >
              Privacy policy
            </button>
          </div>
        </section>
      </div>

      <section className="aura-surface rounded-lg p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Official social channels
          </p>
          <h2 className="mt-1.5 font-serif text-xl font-semibold text-[#0F172A]">
            Community channels
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Connect with Aura directly on our official Telegram and WhatsApp channels for verified updates, payout schedule reminders, and member announcements.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {COMMUNITY_CHANNELS.map((channel) => {
            const isTelegram = channel.id === 'telegram';
            return (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="aura-surface-interactive group flex flex-col justify-between rounded-lg border border-white/80 bg-white/65 p-5 backdrop-blur-md transition-colors hover:border-[#0F2942]/30"
              >
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${
                          isTelegram ? 'bg-[#229ED9]' : 'bg-[#25D366]'
                        }`}
                      >
                        {isTelegram ? <TelegramLogo /> : <WhatsAppLogo />}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">{channel.name}</p>
                        <p className="text-xs text-[#64748B]">{channel.handle}</p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F2942]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3.5 text-sm leading-relaxed text-[#475569]">{channel.detail}</p>
                </div>

                <div className="relative z-10 mt-5 flex items-center gap-1.5 text-sm font-medium text-[#0F2942] group-hover:text-[#9A742B]">
                  <span>{channel.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function HowItWorksPage({ onNavigate }: NavProps) {
  const steps = [
    {
      num: '01',
      title: 'Create your account',
      body: 'Sign in with Google so your profile, preferred membership tier, and daily progress remain synchronized across mobile and desktop.',
    },
    {
      num: '02',
      title: 'Select a market theme',
      body: 'Explore the five membership tiers—Basic, Plus, Premium, Growth, and Elite—and save your preferred theme to your dashboard.',
    },
    {
      num: '03',
      title: 'Invite friends for free spins',
      body: 'When a friend you refer belongs to an active investment line, both you and your friend each receive 1 free spin on the prize wheel inside your dashboard.',
    },
    {
      num: '04',
      title: 'Receive cash or cash-equivalent awards',
      body: 'The referral wheel features cash prizes and featured items. Every item won is awarded as its cash equivalent—nothing is shipped.',
    },
  ];

  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            How it works
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Four structured steps
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            An overview of getting started and navigating Aura Mobile Solutions.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {steps.map((step) => (
          <article key={step.num} className="aura-surface aura-surface-interactive rounded-lg p-7">
            <p className="font-mono text-xs font-semibold tracking-widest text-[#9A742B]">
              STEP {step.num}
            </p>
            <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#0F172A]">
              {step.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{step.body}</p>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/plans')}
          className="aura-btn-primary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
        >
          Compare plans
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          className="aura-btn-secondary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
        >
          Open member dashboard
        </button>
      </div>
    </div>
  );
}

export function PromisesPage({ onNavigate }: NavProps) {
  const pillars = [
    {
      title: 'Clear, transparent language',
      body: 'No confusing jargon or buried fine print. Everything is written plainly so members always understand what is active and what is scheduled.',
    },
    {
      title: 'Mutual referral rewards',
      body: 'When a referred friend belongs to an investment line, both members earn 1 free spin on the dashboard prize wheel.',
    },
    {
      title: 'Cash-equivalent settlement',
      body: 'Every item prize on the referral wheel is valued and awarded in cash rather than shipped physically.',
    },
    {
      title: 'Privacy by design',
      body: 'We keep only basic contact details and never request card PINs, BVNs, OTPs, or banking passwords.',
    },
  ];

  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Our standards
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Principles behind Aura
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            The operating standards that shape our membership experience.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {pillars.map((item) => (
          <article key={item.title} className="aura-surface aura-surface-interactive rounded-lg p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E6EC] bg-[#F8F9FA] text-[#0F2942]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-serif text-lg font-semibold text-[#0F172A]">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.body}</p>
          </article>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onNavigate('/about')}
        className="aura-btn-secondary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
      >
        Read more on About Aura
      </button>
    </div>
  );
}

export function InvestmentRisksPage({ onNavigate }: NavProps) {
  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Investment risks
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Market risk &amp; no guaranteed returns
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Please read this notice carefully. Information shown on this site is general only and does not constitute personal financial, tax, or legal advice.
          </p>
        </div>
      </header>

      <div className="space-y-5">
        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                1. Values can rise or fall
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Equities, telecoms, industrial businesses, and global technology shares move up and down over time. Investment performance is variable and losses are possible.
              </p>
            </div>
          </div>
        </section>

        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
            2. No fixed daily income
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Returns are not guaranteed, and no plan automatically produces fixed daily earnings. Always base financial decisions on verified facts and your own risk tolerance.
          </p>
        </section>

        <section className="aura-surface rounded-lg p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
            3. Themes are informational
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Referenced company names represent market themes for exploration and do not confirm direct share ownership.
          </p>
        </section>
      </div>

      <ComplianceBanner onNavigate={onNavigate} compact />
    </div>
  );
}

export function ReferralRulesPage({ onNavigate }: NavProps) {
  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Referral rules
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Refer a friend &amp; both spin free
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Invite someone new to Aura. Once they belong to an active investment line, both you and your friend each receive one free spin on the prize wheel located inside your member dashboard.
          </p>
        </div>
      </header>

      <div className="aura-surface rounded-lg p-7 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E6EC] bg-[#F8F9FA] text-[#0F2942]">
            <Gift className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              How free spins are awarded
            </h2>
            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#475569]">
              <li>
                <strong className="font-semibold text-[#0F172A]">Both earn a spin:</strong> You get 1 free spin and your invited friend gets 1 free spin once they belong to an investment line.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Cash &amp; item prizes:</strong> The dashboard prize wheel features both Nigerian Naira cash awards and featured item prizes.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Paid in cash, no shipping:</strong> Items won on the wheel are never shipped—their cash equivalent value is awarded instead.
              </li>
              <li>
                <strong className="font-semibold text-[#0F172A]">Fair play:</strong> Self-referrals and duplicate accounts do not qualify for free spins.
              </li>
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="aura-btn-primary min-h-[42px] rounded-md px-5 text-sm font-medium cursor-pointer"
              >
                Go to dashboard prize wheel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WithdrawalPolicyPage() {
  return (
    <div className="space-y-10">
      <header className="border-b border-[#E2E6EC] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Withdrawal policy
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Schedule, limits &amp; account safety
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Withdrawal applications follow Tuesday, Thursday, and Friday windows (Nigeria time) from your available balance, with one application per window.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="aura-surface rounded-lg p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Application windows
          </p>
          <p className="mt-2.5 font-serif text-xl font-semibold text-[#0F172A]">
            Tue · Thu · Fri
          </p>
          <p className="mt-2 text-sm text-[#475569]">One application per Nigeria-time window.</p>
        </div>
        <div className="aura-surface rounded-lg p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Eligible balance
          </p>
          <p className="mt-2.5 font-serif text-xl font-semibold text-[#0F2942]">
            Available cash
          </p>
          <p className="mt-2 text-sm text-[#475569]">Includes credited task and prize wheel rewards.</p>
        </div>
        <div className="aura-surface rounded-lg p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Account safety
          </p>
          <p className="mt-2.5 font-serif text-xl font-semibold text-[#0F172A]">Protected</p>
          <p className="mt-2 text-sm text-[#475569]">
            Never share bank passwords, BVNs, PINs, or OTPs.
          </p>
        </div>
      </div>

      <section className="aura-surface rounded-lg p-6 sm:p-8">
        <h2 className="font-serif text-lg font-semibold text-[#0F172A]">How to apply</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          Open your member dashboard on Tuesday, Thursday, or Friday (Nigeria time) and select Apply for withdrawal. Provide only your payout bank name, 10-digit account number, and account holder name.
        </p>
      </section>
    </div>
  );
}

interface UnavailablePageProps {
  title: string;
  onNavigate: (route: AppRoute) => void;
}

export function UnavailablePage({ title, onNavigate }: UnavailablePageProps) {
  return (
    <div className="space-y-8">
      <section className="aura-surface max-w-xl rounded-lg p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
          Unavailable
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
          This section is not available yet. Check back soon or visit our help centre for more details.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="aura-btn-primary min-h-[42px] rounded-md px-5 py-2 text-sm font-medium cursor-pointer"
          >
            Return home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/help-centre')}
            className="aura-btn-secondary min-h-[42px] rounded-md px-5 py-2 text-sm font-medium cursor-pointer"
          >
            Help centre
          </button>
        </div>
      </section>
    </div>
  );
}
