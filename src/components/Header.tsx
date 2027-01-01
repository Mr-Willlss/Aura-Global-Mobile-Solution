import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import type { AppRoute } from '../lib/rules';
import type { MemberSessionUser } from '../lib/authStore';
import { AuraLogo } from './AuraLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  route: AppRoute;
  user: MemberSessionUser | null;
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
}

const PRIMARY_LINKS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Plans', route: '/plans' },
  { label: 'About', route: '/about' },
  { label: 'How it works', route: '/how-it-works' },
  { label: 'Tasks', route: '/tasks' },
  { label: 'Help centre', route: '/help-centre' },
];

const DRAWER_LINKS: Array<{ group: string; items: Array<{ label: string; route: AppRoute }> }> = [
  {
    group: 'Overview',
    items: [
      { label: 'Home', route: '/' },
      { label: 'Membership plans', route: '/plans' },
      { label: 'About Aura', route: '/about' },
      { label: 'How it works', route: '/how-it-works' },
      { label: 'Principles', route: '/promises' },
    ],
  },
  {
    group: 'Policies & Learning',
    items: [
      { label: 'Daily tasks', route: '/tasks' },
      { label: 'Referral rules', route: '/referral-rules' },
      { label: 'Withdrawal policy', route: '/withdrawal-policy' },
      { label: 'Investment risks', route: '/investment-risks' },
      { label: 'Privacy policy', route: '/privacy-policy' },
      { label: 'Help centre', route: '/help-centre' },
    ],
  },
  {
    group: 'Account',
    items: [
      { label: 'Dashboard', route: '/dashboard' },
      { label: 'Profile', route: '/profile' },
    ],
  },
];

export function Header({ route, user, onNavigate, onOpenAuth, onSignOut }: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleLinkClick = (target: AppRoute) => {
    setDrawerOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <header className="aura-glass-nav sticky top-0 z-30">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            className="whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2"
            aria-label="Aura Mobile Solutions home"
          >
            <AuraLogo />
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {PRIMARY_LINKS.map((item) => {
              const active = route === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.route);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors duration-200 ${
                    active ? 'text-[#0F2942]' : 'text-[#475569] hover:text-[#0F2942]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-0 -bottom-[22px] h-[2px] bg-[#0F2942]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            {user ? (
              <button
                type="button"
                onClick={() => handleLinkClick('/dashboard')}
                className="aura-btn-primary min-h-[40px] rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="aura-btn-primary min-h-[40px] rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Create account
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="aura-btn-secondary flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation menu"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-[#0F172A]/40"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-white/80 bg-white/80 backdrop-blur-2xl shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E2E6EC] px-6 py-4">
                <AuraLogo compact />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="aura-btn-secondary flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Full navigation" className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                {DRAWER_LINKS.map((section) => (
                  <div key={section.group}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      {section.group}
                    </p>
                    <ul className="space-y-0.5">
                      {section.items.map((item) => {
                        const active = route === item.route;
                        return (
                          <li key={item.route}>
                            <a
                              href={item.route}
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick(item.route);
                              }}
                              aria-current={active ? 'page' : undefined}
                              className={`flex min-h-[42px] items-center rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                                active
                                  ? 'bg-[#0F2942] text-white'
                                  : 'text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                              }`}
                            >
                              {item.label}
                            </a>
                          </li>
                        );
                      })}
                      {section.group === 'Account' && user?.isAdmin && (
                        <li>
                          <a
                            href="/admin"
                            onClick={(e) => {
                              e.preventDefault();
                              handleLinkClick('/admin');
                            }}
                            aria-current={route === '/admin' ? 'page' : undefined}
                            className={`flex min-h-[42px] items-center rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                              route === '/admin'
                                ? 'bg-[#0F2942] text-white'
                                : 'text-[#9A742B] hover:bg-[#F1F5F9] hover:text-[#0F2942]'
                            }`}
                          >
                            Admin console
                          </a>
                        </li>
                      )}
                    </ul>
                  </div>
                ))}
              </nav>

              <div className="border-t border-[#E2E6EC] px-6 py-4 space-y-3">
                <PWAInstallButton fullWidth />
                {user ? (
                  <div className="space-y-2.5">
                    <p className="truncate text-sm text-[#475569]">
                      Signed in as <span className="font-medium text-[#0F172A]">{user.email}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onSignOut();
                      }}
                      className="aura-btn-secondary w-full min-h-[42px] rounded-md px-4 py-2 text-sm font-medium cursor-pointer"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenAuth('login');
                      }}
                      className="aura-btn-secondary min-h-[42px] rounded-md px-4 py-2 text-sm font-medium cursor-pointer"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenAuth('signup');
                      }}
                      className="aura-btn-primary min-h-[42px] rounded-md px-4 py-2 text-sm font-medium cursor-pointer"
                    >
                      Create account
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
