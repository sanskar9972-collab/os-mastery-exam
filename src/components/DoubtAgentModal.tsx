import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  ExternalLink,
  X,
  Copy,
  Check,
  MessageSquare,
} from 'lucide-react';

export type DoubtProvider = 'gemini' | 'chatgpt';

export interface DoubtAgentModalProps {
  isOpen: boolean;
  initialPrompt?: string;
  onClose: () => void;
  onRedirected?: (provider: DoubtProvider, copiedPrompt: boolean) => void;
}

const GEMINI_URL = 'https://gemini.google.com/app';
const CHATGPT_URL = 'https://chatgpt.com/';

function buildProviderUrl(provider: DoubtProvider, promptText: string): string {
  const trimmed = promptText.trim();
  if (provider === 'chatgpt') {
    if (trimmed.length > 0) {
      return `${CHATGPT_URL}?q=${encodeURIComponent(trimmed)}`;
    }
    return CHATGPT_URL;
  }
  return GEMINI_URL;
}

export const DoubtAgentModal: React.FC<DoubtAgentModalProps> = ({
  isOpen,
  initialPrompt = '',
  onClose,
  onRedirected,
}) => {
  const [promptText, setPromptText] = useState(initialPrompt);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPromptText(initialPrompt);
      setCopied(false);
    }
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedPrompt = promptText.trim();

  const handleCopyPrompt = () => {
    if (!trimmedPrompt) return;
    navigator.clipboard?.writeText(trimmedPrompt).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleOpenProvider = (provider: DoubtProvider) => {
    let didCopy = false;
    if (trimmedPrompt.length > 0) {
      try {
        navigator.clipboard?.writeText(trimmedPrompt).catch(() => {});
        didCopy = true;
      } catch {
        didCopy = false;
      }
    }

    const url = buildProviderUrl(provider, trimmedPrompt);
    window.open(url, '_blank', 'noopener,noreferrer');
    onRedirected?.(provider, didCopy);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doubt-agent-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-[#0F172A] shadow-2xl dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_64px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/90 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="doubt-agent-modal-title"
                className="font-display text-lg font-extrabold tracking-tight text-[#1E293B] dark:text-white"
              >
                Doubt Agent
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Choose Gemini or ChatGPT to ask your Operating Systems doubt
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Doubt Agent"
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Two Direct AI Redirect Cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Google Gemini Option */}
            <button
              type="button"
              onClick={() => handleOpenProvider('gemini')}
              className="group flex flex-col justify-between rounded-2xl border border-sky-200/90 dark:border-sky-500/30 bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/70 dark:from-sky-500/12 dark:via-slate-900 dark:to-indigo-500/12 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400 dark:hover:border-sky-400/70 hover:shadow-lg hover:shadow-sky-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-sm shadow-sky-500/30">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C12.4 7.2 16.8 11.6 22 12C16.8 12.4 12.4 16.8 12 22C11.6 16.8 7.2 12.4 2 12C7.2 11.6 11.6 7.2 12 2Z" />
                    </svg>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-500 dark:group-hover:text-sky-400" />
                </div>

                <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white">
                  Gemini
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                  Clear OS concepts, numericals, and exam questions on Google Gemini.
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400">
                <span>Open gemini.google.com</span>
                <span aria-hidden="true">→</span>
              </div>
            </button>

            {/* ChatGPT Option */}
            <button
              type="button"
              onClick={() => handleOpenProvider('chatgpt')}
              className="group flex flex-col justify-between rounded-2xl border border-emerald-200/90 dark:border-emerald-500/30 bg-gradient-to-br from-[#ECFDF5]/90 via-white to-teal-50/70 dark:from-emerald-500/12 dark:via-slate-900 dark:to-teal-500/12 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80] hover:shadow-lg hover:shadow-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#08BD80]" />
                </div>

                <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white">
                  ChatGPT
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                  Step-by-step derivations, C/Linux debugging, and interview prep on ChatGPT.
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#047857] dark:text-[#08BD80]">
                <span>Open chatgpt.com</span>
                <span aria-hidden="true">→</span>
              </div>
            </button>
          </div>

          {/* Optional Doubt Prompt Box (auto-populated when clicked from a lecture/quiz/exam/lab) */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-[#0B1120]/80 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="doubt-prompt-input"
                className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400"
              >
                {initialPrompt ? 'Ready-to-Ask Question (Editable)' : 'Optional: Type Your Doubt First'}
              </label>
              {trimmedPrompt && (
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:text-emerald-400 transition-colors hover:bg-emerald-500/10"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>
            <textarea
              id="doubt-prompt-input"
              rows={initialPrompt ? 3 : 2}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Optional — paste an OS question or leave blank to open Gemini / ChatGPT directly..."
              className="w-full resize-none rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3 py-2 text-xs leading-relaxed text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-[#08BD80]/70 focus:ring-2 focus:ring-[#08BD80]/20"
            />
            {trimmedPrompt && (
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Tip:</span>{' '}
                ChatGPT auto-fills your prompt; Gemini opens with your prompt copied (just press{' '}
                <kbd className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1 py-0.2 font-mono text-[10px]">
                  Ctrl+V
                </kbd>
                ).
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
