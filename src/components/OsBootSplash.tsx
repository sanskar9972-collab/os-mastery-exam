import React, { useCallback, useEffect, useState } from 'react';
import { Cpu } from 'lucide-react';

const BOOT_SEEN_SESSION_KEY = 'osexam_boot_seen_v1';

const BOOT_PHASES = [
  'Starting OS Kernel…',
  'Mounting Modules & Labs…',
  'Ready',
];

function shouldShowBootSplash(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(BOOT_SEEN_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

function markBootSplashSeen(): void {
  try {
    window.sessionStorage.setItem(BOOT_SEEN_SESSION_KEY, '1');
  } catch {
    // sessionStorage unavailable
  }
}

export const OsBootSplash: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => shouldShowBootSplash());
  const [exiting, setExiting] = useState<boolean>(false);
  const [phaseIdx, setPhaseIdx] = useState<number>(0);

  const dismiss = useCallback(() => {
    markBootSplashSeen();
    setExiting((already) => {
      if (already) return already;
      window.setTimeout(() => {
        setVisible(false);
      }, 380);
      return true;
    });
  }, []);

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const phaseTimer1 = window.setTimeout(
      () => setPhaseIdx(1),
      prefersReduced ? 220 : 760
    );
    const phaseTimer2 = window.setTimeout(
      () => setPhaseIdx(2),
      prefersReduced ? 450 : 1620
    );
    const finishTimer = window.setTimeout(
      () => dismiss(),
      prefersReduced ? 700 : 2050
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(phaseTimer1);
      window.clearTimeout(phaseTimer2);
      window.clearTimeout(finishTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading OS Mastery"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 select-none transition-all duration-[380ms] ease-out ${
        exiting ? 'opacity-0 scale-[1.018] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        backgroundColor: '#0B1120',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(8, 189, 128, 0.16), transparent 54%), radial-gradient(circle at 50% 75%, rgba(14, 165, 233, 0.07), transparent 50%)',
      }}
    >
      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-5 top-5 rounded-xl border border-slate-800/90 bg-slate-900/75 px-3 py-1.5 text-xs font-semibold text-slate-400 backdrop-blur-sm transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/60"
      >
        Skip
      </button>

      {/* Center Minimal OS Splash Composition */}
      <div className="flex flex-col items-center gap-5">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="animate-splash-glow pointer-events-none absolute h-24 w-24 rounded-3xl bg-[#08BD80]/25 blur-2xl"
          />
          <div className="animate-splash-icon relative flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-gradient-to-br from-[#08BD80] to-emerald-600 text-white shadow-[0_16px_48px_rgba(8,189,128,0.38),inset_0_1px_0_rgba(255,255,255,0.3)] ring-1 ring-emerald-300/35">
            <Cpu className="h-10 w-10 stroke-[2]" />
          </div>
        </div>

        <div className="animate-splash-fade text-center">
          <div className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
            OS Mastery
          </div>
          <div className="mt-1 text-xs sm:text-sm font-medium text-slate-400">
            Complete Operating Systems Platform
          </div>
        </div>

        {/* Crisp Minimal Boot Progress Track */}
        <div className="animate-splash-fade flex flex-col items-center gap-2.5 pt-1">
          <div className="h-1.5 w-52 sm:w-56 overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-white/5">
            <div className="animate-splash-bar h-full rounded-full bg-gradient-to-r from-[#08BD80] via-emerald-400 to-emerald-200 shadow-[0_0_12px_rgba(8,189,128,0.65)]" />
          </div>
          <span className="font-mono text-[11px] font-medium tracking-wide text-slate-500 transition-opacity duration-200">
            {BOOT_PHASES[phaseIdx]}
          </span>
        </div>
      </div>
    </div>
  );
};
