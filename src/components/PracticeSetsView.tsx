import React, { useEffect, useState } from 'react';
import {
  FileText,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  Sparkles,
  Award,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import type { DrivePaperSummary, OsTopicModule, PracticeSet, TopicId } from '../types/os';
import { RichText } from './RichText';

interface PracticeSetsViewProps {
  driveFolderUrl: string;
  driveAccessStatus: 'synced' | 'auth_required';
  driveStatusNote: string;
  drivePapers: DrivePaperSummary[];
  practiceSets: PracticeSet[];
  modules: OsTopicModule[];
  onAskAgent: (prompt: string) => void;
  onSelectTopic: (topicId: TopicId) => void;
}

const PRACTICE_SCORES_STORAGE_KEY = 'osexam_practice_scores';

function loadPracticeScores(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(PRACTICE_SCORES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export const PracticeSetsView: React.FC<PracticeSetsViewProps> = ({
  driveFolderUrl,
  driveAccessStatus,
  driveStatusNote,
  drivePapers,
  practiceSets,
  modules,
  onAskAgent,
  onSelectTopic,
}) => {
  const [selectedSetId, setSelectedSetId] = useState<string>(practiceSets[0]?.id ?? '');
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState((practiceSets[0]?.durationMinutes ?? 90) * 60);
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});
  const [shownSolutions, setShownSolutions] = useState<Record<string, boolean>>({});
  const [selfScores, setSelfScores] = useState<Record<string, number>>(loadPracticeScores);
  const [expandedPapers, setExpandedPapers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(PRACTICE_SCORES_STORAGE_KEY, JSON.stringify(selfScores));
    } catch {
      // localStorage unavailable
    }
  }, [selfScores]);

  const activeSet = practiceSets.find((s) => s.id === selectedSetId) ?? practiceSets[0];

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const switchSet = (setObj: PracticeSet) => {
    setSelectedSetId(setObj.id);
    setTimerRunning(false);
    setSecondsLeft(setObj.durationMinutes * 60);
  };

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  const earnedInActiveSet = activeSet
    ? activeSet.problems.reduce((sum, p) => sum + (selfScores[p.id] ?? 0), 0)
    : 0;

  // Topic frequency across papers & sets
  const topicCounts = modules.map((m) => {
    const inPapers = drivePapers.filter((dp) => dp.topicsTested.includes(m.id)).length;
    const inSets = practiceSets.reduce(
      (sum, ps) => sum + ps.problems.filter((pr) => pr.topicId === m.id).length,
      0
    );
    return { module: m, inPapers, inSets };
  });

  const maxBar = Math.max(1, ...topicCounts.map((t) => t.inPapers + t.inSets));

  return (
    <div className="space-y-6">
      {/* Drive Exam Paper Analysis Section */}
      <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                <TrendingUp className="h-3.5 w-3.5" />
                Past-Paper Calibration &amp; Practice Arena
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-emerald-300"
              >
                {`${drivePapers.length} Past Exam Papers Analyzed`}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#1E293B] dark:text-white">
              Exam Paper Analysis &amp; Above-Exam Practice Sets
            </h1>
            <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              {driveStatusNote}
            </p>
          </div>
        </div>

        {/* Analyzed Paper Cards */}
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {drivePapers.map((paper) => (
            <div
              key={paper.id}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-950/60 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#08BD80] shrink-0" />
                  <h3 className="font-display text-sm font-extrabold text-[#1E293B] dark:text-white leading-snug">
                    {paper.examTitle}
                  </h3>
                </div>
                <span className="shrink-0 rounded-md border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#047857] dark:text-emerald-300">
                  {paper.totalMarks}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400">
                {paper.yearOrTerm} • {paper.duration} • {paper.difficultyRating}
              </p>
              <ul className="mt-3 space-y-1 text-xs text-[#3C4852] dark:text-slate-300">
                {paper.keyPatterns.map((pat, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{pat}</span>
                  </li>
                ))}
              </ul>
              {paper.notableQuestions.length > 0 && (
                <div className="mt-3 border-t border-slate-200 dark:border-slate-800 pt-2.5">
                  <button
                    onClick={() =>
                      setExpandedPapers((prev) => ({ ...prev, [paper.id]: !prev[paper.id] }))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#047857] dark:text-[#08BD80] hover:underline"
                  >
                    {expandedPapers[paper.id] ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" /> Hide Paper Questions
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" /> View {paper.notableQuestions.length} Notable Paper Questions
                      </>
                    )}
                  </button>
                  {expandedPapers[paper.id] && (
                    <ul className="mt-2 space-y-1.5 text-[11px] text-[#3C4852] dark:text-slate-400">
                      {paper.notableQuestions.map((nq, qIdx) => (
                        <li
                          key={qIdx}
                          className="rounded-lg bg-white dark:bg-slate-900/90 px-2.5 py-1.5 border border-slate-200/80 dark:border-slate-800"
                        >
                          {nq}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Topic Weightage Heatmap */}
        <div className="mt-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-950/50 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              <Layers className="h-3.5 w-3.5 text-[#08BD80]" />
              EXAM Topic Coverage &amp; Exam Frequency Matrix
            </span>
            <span className="text-[11px] font-medium text-[#64748B]">Click any bar to open its classroom</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {topicCounts.map(({ module: m, inPapers, inSets }) => {
              const total = inPapers + inSets;
              const pct = Math.max(12, Math.round((total / maxBar) * 100));
              return (
                <button
                  key={m.id}
                  onClick={() => onSelectTopic(m.id)}
                  className="group rounded-xl border border-transparent p-2 text-left transition hover:border-[#08BD80]/40 hover:bg-white dark:hover:bg-slate-900"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-bold text-[#1E293B] dark:text-slate-200 group-hover:text-[#047857] dark:group-hover:text-[#08BD80]">
                      {String(m.moduleNumber).padStart(2, '0')}. {m.shortTitle}
                    </span>
                    <span className="ml-2 shrink-0 font-mono text-[10px] font-bold text-[#64748B]">
                      {inSets} Qs
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#08BD80]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Practice Set Selector Tabs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {practiceSets.map((ps) => {
          const active = activeSet?.id === ps.id;
          return (
            <button
              key={ps.id}
              onClick={() => switchSet(ps)}
              className={`rounded-2xl border p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition ${
                active
                  ? 'border-[#08BD80] bg-[#ECFDF5]/70 dark:bg-emerald-500/10 ring-1 ring-[#08BD80]/40'
                  : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#08BD80]/50'
              }`}
            >
              <span
                className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                  ps.level.includes('Challenge')
                    ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : ps.level.includes('Kernel')
                      ? 'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300'
                      : 'bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                }`}
              >
                {ps.level}
              </span>
              <h3 className="mt-2 font-display text-sm font-extrabold text-[#1E293B] dark:text-white leading-snug">
                {ps.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                {ps.problems.length} Problems • {ps.totalMarks} Marks • {ps.durationMinutes} min
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Timed Practice Set Workspace */}
      {activeSet && (
        <div className="space-y-5">
          {/* Exam Control Header */}
          <div className="sticky top-18 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-4 shadow-sm backdrop-blur-md">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1E293B] dark:text-white">
                {activeSet.title}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                {activeSet.subtitle} • Calibrated from: {activeSet.calibratedFrom}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Self Score Tracker */}
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-1.5">
                <Award className="h-4 w-4 text-[#08BD80]" />
                <div className="text-xs">
                  <span className="font-mono font-extrabold text-[#047857] dark:text-emerald-300">
                    {earnedInActiveSet} / {activeSet.totalMarks}
                  </span>
                  <span className="ml-1 text-[#64748B] dark:text-slate-400">self-score</span>
                </div>
              </div>

              {/* Exam Timer */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-1.5">
                <Clock className="h-4 w-4 text-[#08BD80]" />
                <span className="font-mono text-sm font-bold text-[#1E293B] dark:text-white">
                  {formatTime(secondsLeft)}
                </span>
                <button
                  onClick={() => setTimerRunning((v) => !v)}
                  className="rounded-lg bg-[#08BD80] p-1 text-white hover:bg-[#06A46F]"
                  title={timerRunning ? 'Pause timer' : 'Start timed exam'}
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(activeSet.durationMinutes * 60);
                  }}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                  title="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Problems */}
          <div className="space-y-4">
            {activeSet.problems.map((prob) => {
              const hintStep = hintLevels[prob.id] ?? 0;
              const solShown = Boolean(shownSolutions[prob.id]);
              const score = selfScores[prob.id] ?? 0;

              return (
                <div
                  key={prob.id}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#1E293B] dark:bg-white px-2.5 py-1 font-mono text-xs font-extrabold text-white dark:text-slate-950">
                        P{prob.number}
                      </span>
                      <span className="rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-[#047857] dark:text-emerald-300">
                        {prob.marks} Marks
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
                          prob.difficulty === 'Exam-Level'
                            ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                            : prob.difficulty === 'Harder Than Exam'
                              ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      {prob.inspiredBy && (
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                          • {prob.inspiredBy}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() =>
                        onAskAgent(
                          `Guide me through solving Practice Problem P${prob.number} (${prob.marks}M) without spoiling the final answer first:\n${prob.prompt}${
                            prob.givenData ? `\nGiven:\n${prob.givenData}` : ''
                          }`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask OS Agent for Guidance
                    </button>
                  </div>

                  <div className="mt-3 text-base font-bold leading-relaxed text-[#1E293B] dark:text-white">
                    <RichText text={prob.prompt} />
                  </div>

                  {prob.givenData && (
                    <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-200">
                      <code>{prob.givenData}</code>
                    </pre>
                  )}

                  {/* Progressive Hints */}
                  {hintStep > 0 && (
                    <div className="mt-4 space-y-2">
                      {prob.hints.slice(0, hintStep).map((h, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200"
                        >
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span>
                            <strong>Hint {i + 1}: </strong>
                            <RichText text={h} inline />
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Controls */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {hintStep < prob.hints.length && (
                        <button
                          onClick={() =>
                            setHintLevels((prev) => ({ ...prev, [prob.id]: (prev[prob.id] ?? 0) + 1 }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          Show Hint ({hintStep}/{prob.hints.length})
                        </button>
                      )}
                      <button
                        onClick={() =>
                          setShownSolutions((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#08BD80] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#06A46F]"
                      >
                        {solShown ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        {solShown ? 'Hide Worked Solution' : 'Reveal Worked Solution'}
                      </button>
                    </div>

                    {/* Self-grading slider */}
                    <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                      <span className="font-semibold">Self-Grade:</span>
                      <input
                        type="range"
                        min={0}
                        max={prob.marks}
                        value={score}
                        onChange={(e) =>
                          setSelfScores((prev) => ({ ...prev, [prob.id]: Number(e.target.value) }))
                        }
                        className="w-24 accent-[#08BD80]"
                      />
                      <span className="w-12 font-mono font-extrabold text-[#047857] dark:text-emerald-400">
                        {score}/{prob.marks}M
                      </span>
                    </div>
                  </div>

                  {/* Full Worked Solution */}
                  {solShown && (
                    <div className="mt-4 space-y-3 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-[#F7F9FB] dark:bg-slate-950/80 p-4">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4 text-[#08BD80]" />
                        Complete Worked Solution
                      </div>
                      <div className="whitespace-pre-line font-mono text-xs sm:text-sm leading-relaxed text-[#1E293B] dark:text-slate-200">
                        {prob.workedSolution}
                      </div>
                      <div className="rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 p-3 text-xs text-[#1E293B] dark:text-emerald-200">
                        <strong className="text-[#047857] dark:text-emerald-300">Key Concept Takeaway: </strong>
                        <RichText text={prob.keyTakeaway} inline />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
