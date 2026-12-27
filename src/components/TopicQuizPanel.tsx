import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Award,
  AlertTriangle,
  ArrowRight,
  Brain,
  HelpCircle,
} from 'lucide-react';
import type { QuizQuestion, TopicId } from '../types/os';
import { RichText } from './RichText';

interface TopicQuizPanelProps {
  topicId: TopicId;
  topicTitle: string;
  questions: QuizQuestion[];
  savedBestScore?: number; // percentage 0..100
  onCompleteQuiz: (topicId: TopicId, scorePct: number, correctCount: number, totalCount: number) => void;
  onAskAgent: (prompt: string) => void;
  onNextTopic?: () => void;
}

export const TopicQuizPanel: React.FC<TopicQuizPanelProps> = ({
  topicId,
  topicTitle,
  questions,
  savedBestScore,
  onCompleteQuiz,
  onAskAgent,
  onNextTopic,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [reviewWrongOnly, setReviewWrongOnly] = useState(false);

  // Reset local state when topic changes
  const [prevTopicId, setPrevTopicId] = useState<TopicId>(topicId);
  if (prevTopicId !== topicId) {
    setPrevTopicId(topicId);
    setSelectedAnswers({});
    setRevealedIds({});
    setQuizSubmitted(false);
    setReviewWrongOnly(false);
  }

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = useMemo(() => {
    return questions.reduce((acc, q) => {
      return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [questions, selectedAnswers]);

  const scorePct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const conceptMastered = quizSubmitted && scorePct >= 75;

  const weakTags = useMemo(() => {
    const tags = new Set<string>();
    questions.forEach((q) => {
      if (selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] !== q.correctIndex) {
        tags.add(q.conceptTag);
      }
    });
    return Array.from(tags);
  }, [questions, selectedAnswers]);

  const handleSelect = (q: QuizQuestion, idx: number) => {
    if (quizSubmitted || (instantFeedback && revealedIds[q.id])) return;
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }));
    if (instantFeedback) {
      setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
    }
  };

  const handleSubmitAll = () => {
    const allRevealed: Record<string, boolean> = {};
    questions.forEach((q) => {
      allRevealed[q.id] = true;
    });
    setRevealedIds(allRevealed);
    setQuizSubmitted(true);
    onCompleteQuiz(topicId, scorePct, correctCount, questions.length);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setRevealedIds({});
    setQuizSubmitted(false);
    setReviewWrongOnly(false);
  };

  const visibleQuestions = reviewWrongOnly
    ? questions.filter((q) => selectedAnswers[q.id] !== q.correctIndex)
    : questions;

  return (
    <div className="space-y-6">
      {/* Top Quiz Control Bar */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-[#047857] dark:text-emerald-300">
                <Brain className="h-3.5 w-3.5 text-[#08BD80]" />
                Concept Mastery Check
              </span>
              {savedBestScore !== undefined && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                    savedBestScore >= 75
                      ? 'bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                      : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  Best: {savedBestScore}%
                </span>
              )}
            </div>
            <h3 className="mt-2 font-display text-lg font-extrabold text-[#1E293B] dark:text-white">
              Verify Your Understanding: {topicTitle}
            </h3>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
              Score <span className="font-bold text-[#047857] dark:text-[#08BD80]">≥ 75%</span> across all{' '}
              {questions.length} conceptual &amp; numerical questions to earn the{' '}
              <span className="font-bold text-[#1E293B] dark:text-slate-100">Concept Understood</span> badge.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/80 px-3 py-2 text-xs font-semibold text-[#3C4852] dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55">
              <input
                type="checkbox"
                checked={instantFeedback}
                onChange={(e) => setInstantFeedback(e.target.checked)}
                disabled={answeredCount > 0}
                className="h-3.5 w-3.5 rounded accent-[#08BD80]"
              />
              Instant Feedback Mode
            </label>

            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Quiz
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#64748B] dark:text-slate-400">
            <span>
              Answered {answeredCount} of {questions.length}
            </span>
            <span className="font-mono font-bold text-[#047857] dark:text-emerald-400">
              {Math.round((answeredCount / Math.max(1, questions.length)) * 100)}% completed
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-[#08BD80] transition-all duration-300"
              style={{ width: `${(answeredCount / Math.max(1, questions.length)) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Diagnostic Result Banner after submission */}
      {quizSubmitted && (
        <div
          className={`rounded-2xl border p-6 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
            conceptMastered
              ? 'border-[#08BD80]/55 bg-[#ECFDF5] dark:bg-emerald-500/12'
              : 'border-amber-300 dark:border-amber-500/45 bg-amber-50 dark:bg-amber-500/12'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                {conceptMastered ? (
                  <Award className="h-7 w-7 text-[#08BD80]" />
                ) : (
                  <AlertTriangle className="h-7 w-7 text-amber-500" />
                )}
                <div>
                  <h4 className="font-display text-xl font-extrabold text-[#1E293B] dark:text-white">
                    {conceptMastered
                      ? `Concept Understood! (${scorePct}%)`
                      : `Needs Quick Revision (${scorePct}%)`}
                  </h4>
                  <p className="text-sm text-[#3C4852] dark:text-slate-300">
                    You got <strong>{correctCount}</strong> out of <strong>{questions.length}</strong> right.
                    {conceptMastered
                      ? ' Your grasp of this EXAM module is exam-ready!'
                      : ' Review the highlighted weak sub-concepts below or open Doubt Agent to walk through them.'}
                  </p>
                </div>
              </div>

              {weakTags.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Targeted Sub-Concepts to Revisit:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {weakTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() =>
                          onAskAgent(
                            `I missed a quiz question on "${tag}" in ${topicTitle}. Explain this concept intuitively with an example and common traps.`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 transition hover:bg-amber-100 dark:hover:bg-amber-500/20"
                      >
                        <Sparkles className="h-3 w-3" />
                        Explain: {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {correctCount < questions.length && (
                <button
                  onClick={() => setReviewWrongOnly((v) => !v)}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-[#1E293B] dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {reviewWrongOnly ? 'Show All Questions' : `Review Missed (${questions.length - correctCount})`}
                </button>
              )}
              {onNextTopic && (
                <button
                  onClick={onNextTopic}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#08BD80] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition hover:bg-[#06A46F]"
                >
                  Next Module
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {visibleQuestions.map((q) => {
          const picked = selectedAnswers[q.id];
          const isRevealed = Boolean(revealedIds[q.id]) || quizSubmitted;
          const isCorrect = picked === q.correctIndex;
          const originalIdx = questions.findIndex((item) => item.id === q.id) + 1;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-150 hover:border-[#08BD80]/55"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/15 font-mono text-xs font-extrabold text-[#047857] dark:text-emerald-300">
                    Q{originalIdx}
                  </span>
                  <span className="rounded-md bg-sky-50 dark:bg-sky-500/15 border border-sky-200/80 dark:border-sky-500/30 px-2 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    {q.conceptTag}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      q.difficulty === 'Foundational'
                        ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-500/15 dark:text-emerald-300'
                        : q.difficulty === 'Exam-Level'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    }`}
                  >
                    {q.difficulty}
                  </span>
                </div>

                <button
                  onClick={() =>
                    onAskAgent(
                      `Help me understand this quiz question from ${topicTitle}:\n"${q.question}"${
                        q.codeBlock ? `\nCode:\n${q.codeBlock}` : ''
                      }\nOptions: ${q.options.map((o, i) => `(${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}`
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] transition hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Doubt Agent
                </button>
              </div>

              <div className="mt-3 text-base font-bold leading-relaxed text-[#1E293B] dark:text-slate-100">
                <RichText text={q.question} />
              </div>

              {q.codeBlock && (
                <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
                  <code>{q.codeBlock}</code>
                </pre>
              )}

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRightOpt = optIdx === q.correctIndex;

                  let style =
                    'border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/50 hover:border-[#08BD80]/55 hover:bg-[#ECFDF5]/60 dark:hover:bg-emerald-500/12 text-[#3C4852] dark:text-slate-100';
                  if (isRevealed) {
                    if (isRightOpt) {
                      style =
                        'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-200 font-semibold';
                    } else if (isPicked && !isRightOpt) {
                      style =
                        'border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200';
                    } else {
                      style =
                        'border-slate-200/70 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 opacity-75';
                    }
                  } else if (isPicked) {
                    style =
                      'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-100 font-semibold ring-1 ring-[#08BD80]/40';
                  }

                  return (
                    <button
                      key={`${q.id}-opt-${optIdx}`}
                      onClick={() => handleSelect(q, optIdx)}
                      disabled={quizSubmitted || (instantFeedback && isRevealed)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors duration-150 ${style}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-[11px] font-bold">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1 leading-snug">
                        <RichText text={opt} inline />
                      </span>
                      {isRevealed && isRightOpt && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#08BD80]" />
                      )}
                      {isRevealed && isPicked && !isRightOpt && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isRevealed && (
                <div
                  className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5]/70 dark:bg-emerald-500/10 text-[#1E293B] dark:text-emerald-100'
                      : 'border-amber-200 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 text-amber-950 dark:text-amber-100'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                    {isCorrect ? (
                      <span className="text-[#047857] dark:text-emerald-400">
                        Correct! Step-by-Step Reasoning
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-300">
                        Correct Answer: ({String.fromCharCode(65 + q.correctIndex)}) — Explanation
                      </span>
                    )}
                  </div>
                  <RichText text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Final Evaluate & Save Mastery Button */}
      {!quizSubmitted && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-500/35 bg-[#ECFDF5]/80 dark:bg-emerald-500/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-5">
          <div className="text-sm text-[#3C4852] dark:text-slate-200">
            {answeredCount === questions.length ? (
              <span className="font-bold text-[#047857] dark:text-emerald-400">
                All {questions.length} questions answered! Evaluate to record your concept mastery.
              </span>
            ) : (
              <span>
                You have answered <strong>{answeredCount}/{questions.length}</strong> questions. Answer all questions or submit now for a diagnostic score.
              </span>
            )}
          </div>
          <button
            onClick={handleSubmitAll}
            disabled={answeredCount === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-[#08BD80] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#08BD80]/25 transition hover:bg-[#06A46F] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 className="h-4 w-4" />
            Evaluate &amp; Check Concept Mastery
          </button>
        </div>
      )}
    </div>
  );
};
