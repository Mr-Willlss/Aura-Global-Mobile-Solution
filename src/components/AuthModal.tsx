import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';
import { AURA_LOGO_MARK_URL } from '../lib/auraData';
import { signInWithGoogle } from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onSignedIn?: () => void;
}

export function AuthModal({ open, initialMode, onClose, onSignedIn }: AuthModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const googleButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitting(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    window.setTimeout(() => googleButtonRef.current?.focus(), 60);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      onClose();
      onSignedIn?.();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Sign-in was cancelled before finishing.');
      } else if (code === 'auth/popup-blocked') {
        setError('Your browser blocked the sign-in window. Please allow popups and try again.');
      } else {
        setError('We could not sign you in right now. Please try again in a moment.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-white/85 bg-white/82 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_28px_60px_-20px_rgba(15,23,42,0.28)]"
          >
            <div className="relative px-7 pb-6 pt-8 text-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account dialog"
                className="aura-btn-secondary absolute right-4 top-4 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <img
                src={AURA_LOGO_MARK_URL}
                alt="Aura Mobile monogram"
                className="mx-auto mb-4 h-16 w-16 rounded-lg border border-[#E2E6EC] bg-white object-contain p-1.5"
              />

              <h2
                id="auth-modal-title"
                className="font-serif text-2xl font-semibold tracking-tight text-[#0F172A]"
              >
                {initialMode === 'login' ? 'Member sign in' : 'Open an account'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Sign in with Google to save your preferred tier, profile details, and daily progress across devices.
              </p>
            </div>

            <div className="space-y-4 border-t border-[#0F2942]/10 bg-white/45 px-7 pb-8 pt-6">
              <button
                ref={googleButtonRef}
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleSignIn()}
                className="aura-btn-primary flex w-full min-h-[46px] items-center justify-center gap-3 rounded-md px-5 py-3 text-sm font-medium disabled:opacity-65 cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-white text-xs font-bold text-[#0F2942]">
                  G
                </span>
                <span>{submitting ? 'Opening Google…' : 'Continue with Google'}</span>
              </button>

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
                >
                  {error}
                </p>
              )}

              <div className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#64748B]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" aria-hidden="true" />
                <p>Aura never asks for card PINs, BVNs, OTPs, or banking passwords.</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
