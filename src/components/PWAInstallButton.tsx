import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  fullWidth?: boolean;
}

export function PWAInstallButton({ compact = false, fullWidth = false }: PWAInstallButtonProps) {
  const { canPromptInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const showButton = canPromptInstall || isIOS;
  if (!showButton) return null;

  const handleClick = () => {
    if (canPromptInstall) {
      void promptInstall();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`aura-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap cursor-pointer ${
          fullWidth ? 'w-full px-4 py-2' : compact ? 'px-3 py-2' : 'px-4 py-2'
        }`}
        aria-label="Install Aura app"
      >
        <Download className="h-4 w-4 text-[#0F2942]" aria-hidden="true" />
        <span>{compact ? 'Install' : 'Install app'}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add Aura to your Home Screen"
        >
          <div
            className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9A742B]">
                  Install on iPhone or iPad
                </p>
                <h3 className="mt-1 font-serif text-lg font-semibold text-[#0F172A]">
                  Add Aura to Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install instructions"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E6EC] text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#475569]">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-semibold text-white">
                  1
                </span>
                <span>
                  Tap the <strong className="font-semibold text-[#0F172A]">Share</strong>{' '}
                  <Share className="inline h-3.5 w-3.5 text-[#0F2942]" aria-hidden="true" /> button
                  in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-semibold text-white">
                  2
                </span>
                <span>
                  Scroll down and tap{' '}
                  <strong className="font-semibold text-[#0F172A]">Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-semibold text-white">
                  3
                </span>
                <span>
                  Tap <strong className="font-semibold text-[#0F172A]">Add</strong> to launch Aura
                  like an app.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="aura-btn-primary mt-5 min-h-[42px] w-full rounded-md text-sm font-medium cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
