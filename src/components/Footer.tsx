import type { AppRoute } from '../lib/rules';
import { AuraLogo } from './AuraLogo';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

const FOOTER_COLUMNS: Array<{
  title: string;
  links: Array<{ label: string; route: AppRoute }>;
}> = [
  {
    title: 'Explore',
    links: [
      { label: 'About', route: '/about' },
      { label: 'Principles', route: '/promises' },
      { label: 'Membership plans', route: '/plans' },
      { label: 'How it works', route: '/how-it-works' },
    ],
  },
  {
    title: 'Member hub',
    links: [
      { label: 'Withdrawal policy', route: '/withdrawal-policy' },
      { label: 'Referral rules', route: '/referral-rules' },
      { label: 'Help centre', route: '/help-centre' },
      { label: 'Daily tasks', route: '/tasks' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Privacy policy', route: '/privacy-policy' },
      { label: 'Investment risks', route: '/investment-risks' },
      { label: 'Dashboard', route: '/dashboard' },
      { label: 'Profile', route: '/profile' },
    ],
  },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="aura-glass-footer mt-8">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <AuraLogo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#475569]">
              Curated membership tiers paired with African and global market themes, structured learning resources, and clear member policies.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.route}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.route);
                      }}
                      className="text-sm text-[#475569] transition-colors hover:text-[#0F2942] hover:underline underline-offset-4"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E2E6EC] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Aura Mobile Solutions. All rights reserved.</p>
          <p>
            Read our{' '}
            <button
              type="button"
              onClick={() => onNavigate('/privacy-policy')}
              className="font-medium text-[#0F2942] underline underline-offset-4 hover:text-[#9A742B] cursor-pointer"
            >
              Privacy policy
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => onNavigate('/investment-risks')}
              className="font-medium text-[#0F2942] underline underline-offset-4 hover:text-[#9A742B] cursor-pointer"
            >
              Risk disclosures
            </button>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
