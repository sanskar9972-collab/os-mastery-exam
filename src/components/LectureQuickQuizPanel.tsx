import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ListVideo,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import type { LectureCheckQuestion, YouTubeLecture } from '../types/os';
import { RichText } from './RichText';

export interface LectureQuickQuizPanelProps {
  lecture: YouTubeLecture;
  questions: LectureCheckQuestion[];
  savedResult?: { correct: number; total: number };
  onSaveResult: (lectureId: string, correct: number, total: number) => void;
  onCloseToPlaylist?: () => void;
  onNextLesson?: () => void;
  onAskAgent: (prompt: string) => void;
  compact?: boolean;
  moduleCompleted?: boolean;
  moduleQuizCount?: number;
  onJumpToModuleQuiz?: () => void;
}

export const LectureQuickQuizPanel: React.FC<LectureQuickQuizPanelProps> = ({
  lecture,
  questions,
  savedResult,
  onSaveResult,
  onCloseToPlaylist,
  onNextLesson,
  onAskAgent,
  compact = false,
  moduleCompleted = false,
  moduleQuizCount,
  onJumpToModuleQuiz,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [prevLectureId, setPrevLectureId] = useState<string>(lecture.id);
  const verdictRef = useRef<HTMLDivElement>(null);

  // Reset attempt state whenever the active lecture changes
  if (prevLectureId !== lecture.id) {
    setPrevLectureId(lecture.id);
    setSelectedAnswers({});
  }

  const total = questions.length;
  const answeredCount = useMemo(
    () => questions.reduce((acc, q) => acc + (selectedAnswers[q.id] !== undefined ? 1 : 0), 0),
    [questions, selectedAnswers]
  );
  const correctCount = useMemo(
    () => questions.reduce((acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0), 0),
    [questions, selectedAnswers]
  );

  const allAnswered = total > 0 && answeredCount === total;
  const passThreshold = Math.ceil(total * 0.66);
  const passed = allAnswered && correctCount >= passThreshold;

  const savedPassed = Boolean(
    savedResult && savedResult.total > 0 && savedResult.correct >= Math.ceil(savedResult.total * 0.66)
  );

  const isCourseLec = typeof lecture.courseLecNumber === 'number';
  const headerBadge = isCourseLec
    ? `Quick Check · Lec ${String(lecture.courseLecNumber).padStart(2, '0')}`
    : 'Practice Check';

  const handleSelectOption = (q: LectureCheckQuestion, optIdx: number) => {
    if (selectedAnswers[q.id] !== undefined) return;
    const nextAnswers = { ...selectedAnswers, [q.id]: optIdx };
    setSelectedAnswers(nextAnswers);

    const nextAnsweredCount = questions.reduce(
      (acc, item) => acc + (nextAnswers[item.id] !== undefined ? 1 : 0),
      0
    );
    if (total > 0 && nextAnsweredCount === total) {
      const finalCorrect = questions.reduce(
        (acc, item) => acc + (nextAnswers[item.id] === item.correctIndex ? 1 : 0),
        0
      );
      onSaveResult(lecture.id, finalCorrect, total);
      setTimeout(() => {
        verdictRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
  };

  const handleAskMissedReview = () => {
    const missed = questions.filter(
      (q) => selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] !== q.correctIndex
    );
    const missedLines = missed
      .map(
        (q, i) =>
          `${i + 1}. "${q.question}" (Correct: ${q.options[q.correctIndex]})`
      )
      .join('\n');
    onAskAgent(
      `I just finished watching "${lecture.title}" and scored ${correctCount}/${total} on the Quick Check. Please clearly explain the key concepts I missed with a crisp intuition and example:\n${missedLines}`
    );
  };

  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  return (
    <div
      className={
        compact
          ? 'flex flex-col min-h-0 flex-1 overflow-hidden'
          : 'overflow-hidden rounded-2xl border border-emerald-200/90 dark:border-emerald-500/30 bg-white dark:bg-slate-900 shadow-[0_2px_10px_rgba(8,189,128,0.06)]'
      }
    >
      {/* Crisp Emerald Header */}
      <div
        className={`shrink-0 border-b border-emerald-200/80 dark:border-emerald-500/25 bg-gradient-to-r from-[#ECFDF5] via-emerald-50/80 to-teal-50/50 dark:from-emerald-500/15 dark:via-emerald-500/10 dark:to-teal-500/10 ${
          compact ? 'p-3.5 space-y-2.5' : 'p-5 space-y-3'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#08BD80] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-xs">
                <Zap className="h-3 w-3 fill-current" />
                {headerBadge}
              </span>
              {savedResult && savedResult.total > 0 && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                    savedPassed
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-white/90 dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300'
                      : 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {savedPassed && <CheckCircle2 className="h-3 w-3 text-[#08BD80]" />}
                  Best {savedResult.correct}/{savedResult.total}
                </span>
              )}
            </div>
            <p
              className={`mt-1.5 font-semibold text-[#047857] dark:text-emerald-300 ${
                compact ? 'text-[11px]' : 'text-xs'
              }`}
            >
              Verify you understood this lecture before moving on
            </p>
            <p
              className={`mt-0.5 font-display font-extrabold text-[#1E293B] dark:text-white ${
                compact ? 'text-xs line-clamp-1' : 'text-base sm:text-lg leading-snug'
              }`}
              title={lecture.title}
            >
              {lecture.title}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleRetry}
                title="Reset Quick Check"
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 dark:border-emerald-500/35 bg-white/90 dark:bg-slate-900/90 px-2 py-1 text-[11px] font-bold text-[#3C4852] dark:text-slate-200 transition hover:border-[#08BD80] hover:text-[#047857] dark:hover:text-emerald-300"
              >
                <RotateCcw className="h-3 w-3" />
                {!compact && <span>Retry</span>}
              </button>
            )}
            {onCloseToPlaylist && (
              <button
                type="button"
                onClick={onCloseToPlaylist}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-extrabold text-[#3C4852] dark:text-slate-200 shadow-2xs transition hover:border-[#08BD80] hover:text-[#047857] dark:hover:text-emerald-300"
              >
                <ArrowLeft className="h-3 w-3" />
                Playlist
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {total > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#3C4852] dark:text-slate-300">
                {answeredCount === 0
                  ? `${total} targeted MCQs · click an option to check instantly`
                  : `Answered ${answeredCount}/${total}`}
              </span>
              <span className="font-mono text-[#047857] dark:text-emerald-300">
                {answeredCount > 0 ? `${correctCount}/${answeredCount} right` : '0%'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[#08BD80] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Questions Stack + Verdict */}
      <div
        className={
          compact
            ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain p-3.5 pb-6 space-y-3.5'
            : 'p-5 space-y-4'
        }
      >
        {total === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-950/60 p-5 text-center space-y-3">
            <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Quick Check questions for this lecture are loading or unavailable.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onAskAgent(
                    `Quiz me with 3 concise multiple-choice questions on "${lecture.title}" to verify my understanding.`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#08BD80] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#06A46F]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Quiz Me with Doubt Agent
              </button>
              {onCloseToPlaylist && (
                <button
                  type="button"
                  onClick={onCloseToPlaylist}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200"
                >
                  <ListVideo className="h-3.5 w-3.5" />
                  Back to Playlist
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {questions.map((q, qIdx) => {
              const picked = selectedAnswers[q.id];
              const isAnswered = picked !== undefined;
              const isCorrect = isAnswered && picked === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border transition ${
                    isAnswered
                      ? isCorrect
                        ? 'border-emerald-200 dark:border-emerald-500/35 bg-[#ECFDF5]/35 dark:bg-emerald-500/5'
                        : 'border-rose-200 dark:border-rose-500/35 bg-rose-50/30 dark:bg-rose-500/5'
                      : 'border-slate-200/90 dark:border-slate-800 bg-[#F7F9FB]/70 dark:bg-slate-950/40'
                  } ${compact ? 'p-3' : 'p-4 sm:p-5'}`}
                >
                  {/* Question Header Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 font-mono text-[10.5px] font-extrabold text-[#047857] dark:text-emerald-300">
                      Q{qIdx + 1} of {total}
                    </span>

                    {isAnswered && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                          isCorrect
                            ? 'bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-[#08BD80]" />
                            ✓ Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 text-rose-500" />
                            ✗ Incorrect
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Question Text */}
                  <div
                    className={`mt-2 font-bold leading-snug text-[#1E293B] dark:text-slate-100 ${
                      compact ? 'text-[12.5px]' : 'text-sm sm:text-base'
                    }`}
                  >
                    <RichText text={q.question} />
                  </div>

                  {q.codeBlock && (
                    <pre className="mt-2.5 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-emerald-200">
                      <code>{q.codeBlock}</code>
                    </pre>
                  )}

                  {/* Clickable A/B/C/D Options */}
                  <div className={`mt-2.5 grid gap-2 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
                    {q.options.map((opt, optIdx) => {
                      const isPicked = picked === optIdx;
                      const isRightOpt = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-[#08BD80] hover:bg-[#ECFDF5]/60 dark:hover:bg-emerald-500/10 text-[#3C4852] dark:text-slate-200 cursor-pointer';
                      if (isAnswered) {
                        if (isRightOpt) {
                          btnStyle =
                            'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-200 font-semibold ring-1 ring-[#08BD80]/35';
                        } else if (isPicked && !isRightOpt) {
                          btnStyle =
                            'border-rose-400 bg-rose-50 dark:bg-rose-500/20 text-rose-900 dark:text-rose-200 font-semibold';
                        } else {
                          btnStyle =
                            'border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-slate-400 dark:text-slate-400 opacity-75';
                        }
                      }

                      return (
                        <button
                          key={`${q.id}-opt-${optIdx}`}
                          type="button"
                          onClick={() => handleSelectOption(q, optIdx)}
                          disabled={isAnswered}
                          className={`flex items-start gap-2 rounded-xl border text-left transition ${
                            compact ? 'px-2.5 py-2 text-xs' : 'px-3 py-2.5 text-xs sm:text-sm'
                          } ${btnStyle}`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded font-mono text-[10px] font-extrabold border ${
                              isAnswered && isRightOpt
                                ? 'border-[#08BD80] bg-[#08BD80] text-white'
                                : isAnswered && isPicked && !isRightOpt
                                  ? 'border-rose-500 bg-rose-500 text-white'
                                  : 'border-current/30 text-current'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="flex-1 leading-snug">
                            <RichText text={opt} inline />
                          </span>
                          {isAnswered && isRightOpt && (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
                          )}
                          {isAnswered && isPicked && !isRightOpt && (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant Explanation + Ask Tutor Link */}
                  {isAnswered && (
                    <div
                      className={`mt-2.5 rounded-lg border px-3 py-2.5 text-[11.5px] leading-relaxed ${
                        isCorrect
                          ? 'border-emerald-200/90 dark:border-emerald-500/30 bg-white/90 dark:bg-slate-900/80 text-[#3C4852] dark:text-slate-200'
                          : 'border-amber-200 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 text-amber-950 dark:text-amber-100'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            isCorrect
                              ? 'text-[#047857] dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {isCorrect
                            ? 'Why this is right'
                            : `Correct: (${String.fromCharCode(65 + q.correctIndex)}) · Explanation`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAskAgent(
                              `Explain this Quick Check question from "${lecture.title}":\n"${q.question}"${
                                q.codeBlock ? `\nCode:\n${q.codeBlock}` : ''
                              }\nOptions: ${q.options
                                .map((o, i) => `(${String.fromCharCode(65 + i)}) ${o}`)
                                .join(' | ')}\nI chose (${String.fromCharCode(
                                65 + picked
                              )}) and the right answer is (${String.fromCharCode(
                                65 + q.correctIndex
                              )}). Walk me through why.`
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#047857] dark:text-[#08BD80] transition hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/20"
                        >
                          <Sparkles className="h-3 w-3" />
                          Doubt Agent
                        </button>
                      </div>
                      <RichText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Understanding Verdict Card once all questions are answered */}
            {allAnswered && (
              <div
                ref={verdictRef}
                className={`rounded-2xl border p-4 space-y-3 ${
                  passed
                    ? 'border-[#08BD80]/50 bg-[#ECFDF5] dark:bg-emerald-500/12'
                    : 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/12'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      passed
                        ? 'bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30'
                        : 'bg-amber-500 text-white shadow-sm shadow-amber-500/25'
                    }`}
                  >
                    {passed ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`font-display font-extrabold ${
                        compact ? 'text-sm' : 'text-base'
                      } text-[#1E293B] dark:text-white`}
                    >
                      {passed
                        ? `Concept Understood! (${correctCount}/${total})`
                        : `Let's Review This Lecture (${correctCount}/${total})`}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#3C4852] dark:text-slate-300">
                      {passed
                        ? 'Verified! Your lecture badge is saved. Ready to continue to the next lesson.'
                        : 'Revisit the explanations above or open Doubt Agent to walk through the missed concepts.'}
                    </p>
                  </div>
                </div>

                {passed ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {moduleCompleted && onJumpToModuleQuiz && (
                      <button
                        type="button"
                        onClick={onJumpToModuleQuiz}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#08BD80] to-teal-500 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm shadow-[#08BD80]/30 transition hover:from-[#06A46F] hover:to-teal-600"
                      >
                        <Award className="h-3.5 w-3.5" />
                        Jump to Module Mastery Quiz ({moduleQuizCount ?? '10+'} Qs)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onNextLesson && (
                      <button
                        type="button"
                        onClick={onNextLesson}
                        className={`inline-flex flex-1 min-w-[140px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                          moduleCompleted && onJumpToModuleQuiz
                            ? 'border border-emerald-300 dark:border-emerald-500/40 bg-white dark:bg-slate-900 text-[#047857] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-500/20'
                            : 'bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/25 hover:bg-[#06A46F]'
                        }`}
                      >
                        Next Lesson
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onCloseToPlaylist && (
                      <button
                        type="button"
                        onClick={onCloseToPlaylist}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/35 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-[#047857] dark:text-emerald-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-500/20"
                      >
                        Back to Playlist
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition hover:border-[#08BD80]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Retry
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex flex-1 min-w-[130px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm shadow-amber-500/25 transition hover:bg-amber-600"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry Quick Check
                    </button>
                    <button
                      type="button"
                      onClick={handleAskMissedReview}
                      className="inline-flex flex-1 min-w-[140px] items-center justify-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-extrabold text-amber-800 dark:text-amber-300 transition hover:bg-amber-100/70 dark:hover:bg-amber-500/20"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask Doubt Agent
                    </button>
                    {moduleCompleted && onJumpToModuleQuiz && (
                      <button
                        type="button"
                        onClick={onJumpToModuleQuiz}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/40 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-[#047857] dark:text-emerald-300 transition hover:bg-[#08BD80] hover:text-white dark:hover:bg-[#08BD80] dark:hover:text-white"
                      >
                        <Award className="h-3.5 w-3.5" />
                        Jump to Module Mastery Quiz ({moduleQuizCount ?? '10+'} Qs)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onCloseToPlaylist && (
                      <button
                        type="button"
                        onClick={onCloseToPlaylist}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition hover:border-[#08BD80]"
                      >
                        Playlist
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
