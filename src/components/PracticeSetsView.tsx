import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Info,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  DrivePaperSummary,
  ExamPaperQuestion,
  OsTopicModule,
  PracticeSet,
  TopicId,
} from '../types/os';
import { getPaperQuestions } from '../data/pastPaperQuestions';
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
  routePaperId?: string | null;
  routeSetId?: string | null;
  onRoutePaperChange?: (paperId: string | null) => void;
  onRouteSetChange?: (setId: string | null) => void;
}

type DirectoryTab = 'papers' | 'sets';
type RevealPanel = 'hint1' | 'hint2' | 'solution';

type OpenedItem =
  | { kind: 'paper'; id: string }
  | { kind: 'set'; id: string }
  | null;

interface ReaderQuestion {
  id: string;
  qNumber: string;
  marks: number;
  topicId: TopicId;
  question: string;
  givenData?: string;
  hint1: string;
  hint2: string;
  solution: string;
  difficulty?: 'Exam-Level' | 'Harder Than Exam' | 'Challenge+';
  keyTakeaway?: string;
  inspiredBy?: string;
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

function parseDurationMinutes(durationText: string): number {
  const hrMatch = durationText.match(/([\d.]+)\s*(hr|hrs|hour|hours)/i);
  if (hrMatch) {
    const val = parseFloat(hrMatch[1]);
    if (!Number.isNaN(val) && val > 0) return Math.round(val * 60);
  }
  const minMatch = durationText.match(/([\d.]+)\s*(min|mins|minute|minutes)/i);
  if (minMatch) {
    const val = parseFloat(minMatch[1]);
    if (!Number.isNaN(val) && val > 0) return Math.round(val);
  }
  return 90;
}

function formatTimer(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function cleanDateLabel(yearOrTerm: string): string {
  const firstPart = yearOrTerm.split('•')[0]?.trim();
  return firstPart || yearOrTerm;
}

function difficultyPillClass(rating: string): string {
  const lower = rating.toLowerCase();
  if (lower.includes('gate')) {
    return 'border-violet-200 dark:border-violet-500/30 bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300';
  }
  if (lower.includes('moderate') || lower.includes('standard')) {
    return 'border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300';
  }
  return 'border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300';
}

function practiceLevelPillClass(level: PracticeSet['level']): string {
  if (level.includes('Challenge')) {
    return 'border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300';
  }
  if (level.includes('Kernel')) {
    return 'border-violet-200 dark:border-violet-500/30 bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300';
  }
  return 'border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300';
}

function isAsciiDiagramLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (/^[─━═\-+]{5,}$/.test(trimmed)) return false; // pure horizontal divider handled separately
  if (/[┌┐└┘├┤┬┴┼│]/.test(line)) return true;
  if (/^\s*\|.*\|\s*$/.test(line)) return true;
  if (/^\s*[-+=]{2,}\+[-+=]{2,}/.test(line)) return true;
  const pipeCount = (line.match(/\|/g) ?? []).length;
  if (pipeCount >= 2) return true;
  return false;
}

function isGanttRulerLine(line: string): boolean {
  return /^\s*\d+(?:\s+\d+){2,}\s*$/.test(line);
}

/**
 * Cleanly renders worked solutions containing both readable prose/markdown
 * and aligned monospace blocks (ASCII tables, Gantt charts, fenced code).
 */
const SolutionRenderer: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Pure horizontal rule dividers (e.g. ───────)
    if (/^[─━═]{5,}$/.test(trimmed)) {
      blocks.push(
        <hr
          key={key++}
          className="my-2.5 border-t border-emerald-200/70 dark:border-emerald-500/20"
        />
      );
      i++;
      continue;
    }

    // Explicit fenced code blocks
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={key++}
          className="my-2.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-emerald-100"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Contiguous ASCII table / Gantt chart block
    if (isAsciiDiagramLine(line)) {
      const monoLines: string[] = [];
      while (
        i < lines.length &&
        (isAsciiDiagramLine(lines[i]) ||
          (monoLines.length > 0 && isGanttRulerLine(lines[i])))
      ) {
        monoLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <pre
          key={key++}
          className="my-2.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-emerald-100"
        >
          <code>{monoLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Collect regular prose / markdown lines until next special block
    const proseLines: string[] = [];
    while (
      i < lines.length &&
      !/^[─━═]{5,}$/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('```') &&
      !isAsciiDiagramLine(lines[i])
    ) {
      proseLines.push(lines[i]);
      i++;
    }

    const proseChunk = proseLines.join('\n').trim();
    if (proseChunk) {
      blocks.push(
        <RichText
          key={key++}
          text={proseChunk}
          className="text-sm leading-relaxed text-[#1E293B] dark:text-slate-200"
        />
      );
    }
  }

  return <div className="space-y-2">{blocks}</div>;
};

export const PracticeSetsView: React.FC<PracticeSetsViewProps> = ({
  drivePapers,
  practiceSets,
  modules,
  onAskAgent,
  onSelectTopic,
  routePaperId,
  routeSetId,
  onRoutePaperChange,
  onRouteSetChange,
}) => {
  const [directoryTab, setDirectoryTab] = useState<DirectoryTab>(() =>
    routeSetId && !routePaperId ? 'sets' : 'papers'
  );
  const [opened, setOpened] = useState<OpenedItem>(() => {
    if (routePaperId) return { kind: 'paper', id: routePaperId };
    if (routeSetId) return { kind: 'set', id: routeSetId };
    return null;
  });
  const [showTopicMatrix, setShowTopicMatrix] = useState(false);
  const [showOverview, setShowOverview] = useState(false);

  // Per-question active side reveal ('hint1' | 'hint2' | 'solution' | null)
  const [activePanels, setActivePanels] = useState<Record<string, RevealPanel | null>>({});

  // Persistent self-grading scores
  const [selfScores, setSelfScores] = useState<Record<string, number>>(loadPracticeScores);

  // Optional compact exam timer for the active reader
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (routePaperId) {
      const p = drivePapers.find((dp) => dp.id === routePaperId);
      if (p) return parseDurationMinutes(p.duration) * 60;
    }
    if (routeSetId) {
      const s = practiceSets.find((ps) => ps.id === routeSetId);
      if (s) return s.durationMinutes * 60;
    }
    return 90 * 60;
  });

  const drivePapersRef = useRef(drivePapers);
  drivePapersRef.current = drivePapers;
  const practiceSetsRef = useRef(practiceSets);
  practiceSetsRef.current = practiceSets;

  const lastSyncedRouteKeyRef = useRef<string>(
    routePaperId ? `paper:${routePaperId}` : routeSetId ? `set:${routeSetId}` : 'none'
  );

  // Sync open paper / practice set cleanly with URL route props (Browser Back / Forward & direct links)
  useEffect(() => {
    const targetKey = routePaperId
      ? `paper:${routePaperId}`
      : routeSetId
        ? `set:${routeSetId}`
        : 'none';

    if (targetKey === lastSyncedRouteKeyRef.current) {
      return;
    }
    lastSyncedRouteKeyRef.current = targetKey;

    if (routePaperId) {
      const matchedPaper = drivePapersRef.current.find((dp) => dp.id === routePaperId);
      setOpened({ kind: 'paper', id: routePaperId });
      setDirectoryTab('papers');
      setShowOverview(false);
      setTimerRunning(false);
      if (matchedPaper) {
        setSecondsLeft(parseDurationMinutes(matchedPaper.duration) * 60);
      }
      return;
    }

    if (routeSetId) {
      const matchedSet = practiceSetsRef.current.find((ps) => ps.id === routeSetId);
      setOpened({ kind: 'set', id: routeSetId });
      setDirectoryTab('sets');
      setShowOverview(false);
      setTimerRunning(false);
      if (matchedSet) {
        setSecondsLeft(matchedSet.durationMinutes * 60);
      }
      return;
    }

    // Both routePaperId and routeSetId became null/undefined (e.g. Browser Back to /practice)
    setOpened(null);
    setShowOverview(false);
    setTimerRunning(false);
  }, [routePaperId, routeSetId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRACTICE_SCORES_STORAGE_KEY, JSON.stringify(selfScores));
    } catch {
      // localStorage unavailable
    }
  }, [selfScores]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const moduleById = useMemo(() => {
    const map = new Map<TopicId, OsTopicModule>();
    for (const m of modules) {
      map.set(m.id, m);
    }
    return map;
  }, [modules]);

  // Topic frequency matrix (used inside collapsible Topic Weightage panel)
  const topicCounts = useMemo(() => {
    return modules.map((m) => {
      const inPapers = drivePapers.filter((dp) => dp.topicsTested.includes(m.id)).length;
      const inSets = practiceSets.reduce(
        (sum, ps) => sum + ps.problems.filter((pr) => pr.topicId === m.id).length,
        0
      );
      return { module: m, inPapers, inSets };
    });
  }, [modules, drivePapers, practiceSets]);

  const maxTopicCount = Math.max(1, ...topicCounts.map((t) => t.inPapers + t.inSets));

  // Resolve currently opened paper or practice set
  const activePaper = useMemo(
    () => (opened?.kind === 'paper' ? drivePapers.find((p) => p.id === opened.id) ?? null : null),
    [opened, drivePapers]
  );

  const activeSet = useMemo(
    () => (opened?.kind === 'set' ? practiceSets.find((s) => s.id === opened.id) ?? null : null),
    [opened, practiceSets]
  );

  const readerQuestions: ReaderQuestion[] = useMemo(() => {
    if (activePaper) {
      const paperQs: ExamPaperQuestion[] = getPaperQuestions(activePaper.id);
      return paperQs.map((q) => ({
        id: q.id,
        qNumber: q.qNumber,
        marks: q.marks,
        topicId: q.topicId,
        question: q.question,
        givenData: q.givenData,
        hint1: q.hint1,
        hint2: q.hint2,
        solution: q.solution,
      }));
    }
    if (activeSet) {
      return activeSet.problems.map((p) => ({
        id: p.id,
        qNumber: `Q${p.number}`,
        marks: p.marks,
        topicId: p.topicId,
        question: p.prompt,
        givenData: p.givenData,
        hint1:
          p.hints[0] ??
          'Identify the core OS theorem, scheduling/memory rule, or invariant governing this problem before computing values.',
        hint2:
          p.hints.length > 1
            ? p.hints.slice(1).join('\n\n')
            : 'Write down each intermediate step or timeline transition systematically, then verify boundary conditions.',
        solution: p.workedSolution,
        difficulty: p.difficulty,
        keyTakeaway: p.keyTakeaway,
        inspiredBy: p.inspiredBy,
      }));
    }
    return [];
  }, [activePaper, activeSet]);

  const activeDurationMinutes = useMemo(() => {
    if (activePaper) return parseDurationMinutes(activePaper.duration);
    if (activeSet) return activeSet.durationMinutes;
    return 90;
  }, [activePaper, activeSet]);

  const openPaper = (paper: DrivePaperSummary) => {
    lastSyncedRouteKeyRef.current = `paper:${paper.id}`;
    setOpened({ kind: 'paper', id: paper.id });
    setDirectoryTab('papers');
    setShowOverview(false);
    setTimerRunning(false);
    setSecondsLeft(parseDurationMinutes(paper.duration) * 60);
    onRoutePaperChange?.(paper.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPracticeSet = (ps: PracticeSet) => {
    lastSyncedRouteKeyRef.current = `set:${ps.id}`;
    setOpened({ kind: 'set', id: ps.id });
    setDirectoryTab('sets');
    setShowOverview(false);
    setTimerRunning(false);
    setSecondsLeft(ps.durationMinutes * 60);
    onRouteSetChange?.(ps.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeReader = () => {
    lastSyncedRouteKeyRef.current = 'none';
    setOpened(null);
    setShowOverview(false);
    setTimerRunning(false);
    onRoutePaperChange?.(null);
    onRouteSetChange?.(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleRevealPanel = (questionId: string, panel: RevealPanel) => {
    setActivePanels((prev) => ({
      ...prev,
      [questionId]: prev[questionId] === panel ? null : panel,
    }));
  };

  const jumpToQuestion = (questionId: string) => {
    const el = document.getElementById(`question-card-${questionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // =========================================================================
  // VIEW STATE B — SPACIOUS INTERACTIVE EXAM PAPER / PRACTICE SET READER
  // =========================================================================
  if (activePaper || activeSet) {
    const readerTitle = activePaper ? activePaper.examTitle : activeSet!.title;
    const readerDurationLabel = activePaper
      ? activePaper.duration
      : `${activeSet!.durationMinutes} Mins`;
    const totalPossibleMarks =
      readerQuestions.reduce((sum, q) => sum + q.marks, 0) ||
      (activeSet ? activeSet.totalMarks : 0);
    const earnedMarks = readerQuestions.reduce((sum, q) => sum + (selfScores[q.id] ?? 0), 0);
    const readerMarksLabel = activePaper
      ? activePaper.totalMarks
      : `${activeSet!.totalMarks} Marks`;

    return (
      <div className="space-y-5">
        {/* Clean Sticky Top Bar */}
        <div className="sticky top-14 z-10 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/95 dark:bg-slate-900/90 px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Back Button + Paper/Set Title + Badges */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={closeReader}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/90 px-3 py-1.5 text-xs font-bold text-[#1E293B] dark:text-slate-100 transition-colors duration-150 hover:border-[#08BD80]/55 hover:bg-[#ECFDF5] hover:text-[#047857] dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{activePaper ? 'All Papers' : 'All Sets'}</span>
              </button>

              <div className="min-w-0">
                <h1 className="truncate font-display text-base sm:text-lg font-extrabold text-[#1E293B] dark:text-white leading-snug">
                  {readerTitle}
                </h1>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  <span className="rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 px-2 py-0.5 font-mono font-bold text-[#047857] dark:text-emerald-300">
                    {readerMarksLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {readerDurationLabel}
                  </span>
                  <span>•</span>
                  <span>{readerQuestions.length} Questions</span>
                </div>
              </div>
            </div>

            {/* Right: Compact Timer + Self-Score Pill + Paper Overview Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Compact Exam Timer */}
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-950 px-2.5 py-1.5">
                <Clock className="h-3.5 w-3.5 text-[#08BD80]" />
                <span className="font-mono text-xs font-bold text-[#1E293B] dark:text-white tabular-nums">
                  {formatTimer(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((v) => !v)}
                  className="rounded-lg bg-[#08BD80] p-1 text-white transition hover:bg-[#06A46F]"
                  title={timerRunning ? 'Pause timer' : 'Start timer'}
                  aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                >
                  {timerRunning ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(activeDurationMinutes * 60);
                  }}
                  className="rounded-lg p-1 text-slate-500 dark:text-slate-400 transition hover:bg-slate-200 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  title="Reset timer"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>

              {/* Self-Score Pill */}
              {totalPossibleMarks > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-1.5 text-xs">
                  <Award className="h-3.5 w-3.5 text-[#08BD80]" />
                  <span className="font-mono font-extrabold text-[#047857] dark:text-emerald-300">
                    {earnedMarks} / {totalPossibleMarks} M
                  </span>
                </div>
              )}

              {/* Subtle Paper Overview Toggle */}
              <button
                type="button"
                onClick={() => setShowOverview((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                  showOverview
                    ? 'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                    : 'border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 text-slate-600 dark:text-slate-200 hover:border-[#08BD80]/55'
                }`}
              >
                <Info className="h-3.5 w-3.5" />
                <span>{activePaper ? 'Paper Overview' : 'Set Overview'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Paper / Set Overview (hidden by default) */}
        {showOverview && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-xs dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {activePaper ? 'Key Exam Patterns & Tested Topics' : 'Practice Set Calibration'}
                </h2>
                {activePaper ? (
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-300">
                    {activePaper.yearOrTerm} • Difficulty: {activePaper.difficultyRating}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[#3C4852] dark:text-slate-200">
                    {activeSet!.subtitle} — Calibrated from {activeSet!.calibratedFrom}.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Close overview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activePaper && activePaper.keyPatterns.length > 0 && (
              <ul className="mt-3.5 space-y-2 text-sm text-[#3C4852] dark:text-slate-200">
                {activePaper.keyPatterns.map((pat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#08BD80]" />
                    <span>{pat}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeSet && (
              <p className="mt-3 text-xs font-medium text-[#64748B] dark:text-slate-300">
                <strong className="text-[#1E293B] dark:text-slate-100">Coverage: </strong>
                {activeSet.targetCoverage}
              </p>
            )}

            {activePaper && activePaper.topicsTested.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 dark:border-slate-800/80 pt-3.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Topics:
                </span>
                {activePaper.topicsTested.map((tid) => {
                  const mod = moduleById.get(tid);
                  if (!mod) return null;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onSelectTopic(tid)}
                      className="rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55 hover:text-[#047857] dark:hover:text-[#08BD80]"
                    >
                      {mod.shortTitle}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Quick Question Jump Strip */}
        {readerQuestions.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs font-bold text-[#64748B] dark:text-slate-400">
              Questions:
            </span>
            {readerQuestions.map((q) => {
              const hasScore = (selfScores[q.id] ?? 0) > 0;
              const isOpen = Boolean(activePanels[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => jumpToQuestion(q.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold transition-colors duration-150 ${
                    hasScore
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                      : isOpen
                        ? 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-[#1E293B] dark:text-white'
                        : 'border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 text-[#64748B] dark:text-slate-300 hover:border-[#08BD80]/55 hover:text-[#047857] dark:hover:text-[#08BD80]'
                  }`}
                >
                  <span>{q.qNumber}</span>
                  <span className="text-[10px] opacity-70">{q.marks}M</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Spacious Question Cards */}
        {readerQuestions.length === 0 && activePaper ? (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-6 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#1E293B] dark:text-white">
              Question Summary
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-300">
              Detailed step-by-step question cards are being loaded for this paper. Key questions from this exam:
            </p>
            <ul className="space-y-2 text-sm text-[#1E293B] dark:text-slate-200">
              {activePaper.notableQuestions.map((nq, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/65 px-4 py-3"
                >
                  {nq}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-5">
            {readerQuestions.map((q) => {
              const activePanel = activePanels[q.id] ?? null;
              const mod = moduleById.get(q.topicId);
              const score = selfScores[q.id] ?? 0;

              return (
                <article
                  key={q.id}
                  id={`question-card-${q.id}`}
                  className="scroll-mt-36 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-150 hover:border-[#08BD80]/45"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_188px] gap-5 items-start">
                    {/* Left Main Column: Question + Active Reveal */}
                    <div className="min-w-0">
                      {/* Clean Meta Row */}
                      <div className="mb-3.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#1E293B] dark:bg-white px-2.5 py-1 font-mono text-xs font-extrabold text-white dark:text-slate-950">
                          {q.qNumber}
                        </span>
                        <span className="rounded-lg border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-emerald-300">
                          {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                        </span>
                        {mod && (
                          <button
                            type="button"
                            onClick={() => onSelectTopic(mod.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition hover:border-[#08BD80] hover:bg-[#ECFDF5] hover:text-[#047857] dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
                            title={`Open study module: ${mod.title}`}
                          >
                            <BookOpen className="h-3 w-3 text-[#08BD80]" />
                            <span>{mod.shortTitle}</span>
                          </button>
                        )}
                        {q.difficulty && (
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                              q.difficulty === 'Exam-Level'
                                ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                : q.difficulty === 'Harder Than Exam'
                                  ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {q.difficulty}
                          </span>
                        )}
                      </div>

                      {/* Full Formatted Question Stem */}
                      <div className="text-[15px] sm:text-base leading-relaxed text-[#1E293B] dark:text-slate-100">
                        <RichText text={q.question} />
                      </div>

                      {/* Optional Given Data Table / Code */}
                      {q.givenData && (
                        <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-emerald-100">
                          <code>{q.givenData}</code>
                        </pre>
                      )}

                      {/* Active Revealed Panel (Hint 1 OR Hint 2 OR Solution — zero clutter when closed) */}
                      {activePanel === 'hint1' && (
                        <div className="mt-5 rounded-xl border border-amber-200/90 dark:border-amber-500/30 bg-amber-50/85 dark:bg-amber-500/10 p-4 sm:p-5">
                          <div className="mb-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                              <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                              <span>Hint 1 — Conceptual Nudge</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleRevealPanel(q.id, 'hint1')}
                              className="rounded-lg p-1 text-amber-700/70 transition hover:bg-amber-100 dark:text-amber-300/70 dark:hover:bg-amber-500/20"
                              aria-label="Close Hint 1"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <RichText
                            text={q.hint1}
                            className="text-sm leading-relaxed text-amber-950 dark:text-amber-100"
                          />
                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleRevealPanel(q.id, 'hint2')}
                              className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline"
                            >
                              <span>Need more direction? Open Hint 2</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {activePanel === 'hint2' && (
                        <div className="mt-5 rounded-xl border border-sky-200/90 dark:border-sky-500/30 bg-sky-50/85 dark:bg-sky-500/10 p-4 sm:p-5">
                          <div className="mb-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                              <Compass className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                              <span>Hint 2 — Step-by-Step Direction</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleRevealPanel(q.id, 'hint2')}
                              className="rounded-lg p-1 text-sky-700/70 transition hover:bg-sky-100 dark:text-sky-300/70 dark:hover:bg-sky-500/20"
                              aria-label="Close Hint 2"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <RichText
                            text={q.hint2}
                            className="text-sm leading-relaxed text-sky-950 dark:text-sky-100"
                          />
                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleRevealPanel(q.id, 'solution')}
                              className="inline-flex items-center gap-1 text-xs font-bold text-sky-800 dark:text-sky-300 hover:underline"
                            >
                              <span>Ready to verify? View Full Solution</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {activePanel === 'solution' && (
                        <div className="mt-5 space-y-4 rounded-xl border border-emerald-200/90 dark:border-emerald-500/30 bg-[#F7FBF9] dark:bg-emerald-950/30 p-4 sm:p-5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                              <CheckCircle2 className="h-4 w-4 text-[#08BD80]" />
                              <span>Full Worked Solution</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleRevealPanel(q.id, 'solution')}
                              className="rounded-lg p-1 text-emerald-700/70 transition hover:bg-emerald-100 dark:text-emerald-300/70 dark:hover:bg-emerald-500/20"
                              aria-label="Close Solution"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <SolutionRenderer text={q.solution} />

                          {q.keyTakeaway && (
                            <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/25 bg-[#ECFDF5] dark:bg-emerald-500/10 p-3.5 text-xs sm:text-sm text-[#1E293B] dark:text-emerald-100">
                              <strong className="text-[#047857] dark:text-emerald-300">
                                Key Takeaway:{' '}
                              </strong>
                              <RichText text={q.keyTakeaway} inline />
                            </div>
                          )}

                          {/* Compact Self-Grading Control */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200/70 dark:border-emerald-500/20 pt-3.5">
                            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                              Self-Grade your answer
                            </span>
                            <div className="flex items-center gap-2.5">
                              <input
                                type="range"
                                min={0}
                                max={q.marks}
                                step={q.marks <= 2 ? 0.5 : 1}
                                value={score}
                                onChange={(e) =>
                                  setSelfScores((prev) => ({
                                    ...prev,
                                    [q.id]: Number(e.target.value),
                                  }))
                                }
                                className="w-28 accent-[#08BD80]"
                                aria-label={`Self-grade for ${q.qNumber}`}
                              />
                              <span className="min-w-[54px] text-right font-mono text-xs font-extrabold text-[#047857] dark:text-emerald-300">
                                {score} / {q.marks}M
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Side Action Column — 3 Side Options: Hint 1, Hint 2, Solution */}
                    <aside className="md:border-l md:border-slate-200/75 dark:md:border-slate-800/80 md:pl-5 flex flex-row md:flex-col flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleRevealPanel(q.id, 'hint1')}
                        aria-pressed={activePanel === 'hint1'}
                        className={`inline-flex flex-1 md:flex-none md:w-full items-center justify-center md:justify-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-[13px] font-bold transition ${
                          activePanel === 'hint1'
                            ? 'border-amber-400 dark:border-amber-500/60 bg-amber-50 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 ring-1 ring-amber-400/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800/70 text-[#3C4852] dark:text-slate-200 hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-800 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10 dark:hover:text-amber-300'
                        }`}
                      >
                        <Lightbulb
                          className={`h-4 w-4 shrink-0 ${
                            activePanel === 'hint1'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-amber-500'
                          }`}
                        />
                        <span>Hint 1</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleRevealPanel(q.id, 'hint2')}
                        aria-pressed={activePanel === 'hint2'}
                        className={`inline-flex flex-1 md:flex-none md:w-full items-center justify-center md:justify-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-[13px] font-bold transition ${
                          activePanel === 'hint2'
                            ? 'border-sky-400 dark:border-sky-500/60 bg-sky-50 dark:bg-sky-500/20 text-sky-900 dark:text-sky-200 ring-1 ring-sky-400/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800/70 text-[#3C4852] dark:text-slate-200 hover:border-sky-300 hover:bg-sky-50/70 hover:text-sky-800 dark:hover:border-sky-500/40 dark:hover:bg-sky-500/10 dark:hover:text-sky-300'
                        }`}
                      >
                        <Compass
                          className={`h-4 w-4 shrink-0 ${
                            activePanel === 'hint2'
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-sky-500'
                          }`}
                        />
                        <span>Hint 2</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleRevealPanel(q.id, 'solution')}
                        aria-pressed={activePanel === 'solution'}
                        className={`inline-flex flex-1 md:flex-none md:w-full items-center justify-center md:justify-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-[13px] font-bold transition ${
                          activePanel === 'solution'
                            ? 'border-[#08BD80] bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/25'
                            : 'border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800/70 text-[#3C4852] dark:text-slate-200 hover:border-[#08BD80] hover:bg-[#ECFDF5] hover:text-[#047857] dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            activePanel === 'solution' ? 'text-white' : 'text-[#08BD80]'
                          }`}
                        />
                        <span>Solution</span>
                      </button>

                      <div className="hidden md:block my-1 border-t border-slate-200/70 dark:border-slate-800/80" />

                      <button
                        type="button"
                        onClick={() =>
                          onAskAgent(
                            `Help me understand and solve ${q.qNumber} (${q.marks}M) from "${readerTitle}" step-by-step without immediately spoiling the final answer:\n\n${q.question}${
                              q.givenData ? `\n\nGiven Data:\n${q.givenData}` : ''
                            }`
                          )
                        }
                        className="inline-flex w-full md:w-full items-center justify-center md:justify-start gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#047857] dark:text-[#08BD80] transition hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>Doubt Agent</span>
                      </button>

                      {score > 0 && (
                        <div className="hidden md:flex items-center justify-between rounded-lg bg-[#ECFDF5]/80 dark:bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300">
                          <span>Scored</span>
                          <span className="font-mono">
                            {score}/{q.marks}M
                          </span>
                        </div>
                      )}
                    </aside>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW STATE A — CLEAN, SPACIOUS DIRECTORY HUB
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Crisp Top Header Card */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="max-w-3xl">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E293B] dark:text-white">
            Exam Paper Archive &amp; Practice Sets
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            Select any past exam paper or timed practice set to open a clean question-by-question
            workspace with Hint 1, Hint 2, and worked Solutions.
          </p>
        </div>

        {/* Clean Segmented Switcher + Optional Topic Weightage Toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Exam archive sections"
            className="inline-flex rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={directoryTab === 'papers'}
              onClick={() => setDirectoryTab('papers')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-150 ${
                directoryTab === 'papers'
                  ? 'bg-white dark:bg-slate-900 text-[#047857] dark:text-[#08BD80] shadow-xs ring-1 ring-emerald-500/20'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Past Exam Papers ({drivePapers.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={directoryTab === 'sets'}
              onClick={() => setDirectoryTab('sets')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-150 ${
                directoryTab === 'sets'
                  ? 'bg-white dark:bg-slate-900 text-[#047857] dark:text-[#08BD80] shadow-xs ring-1 ring-emerald-500/20'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>Practice Sets ({practiceSets.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTopicMatrix((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors duration-150 ${
              showTopicMatrix
                ? 'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                : 'border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 text-[#64748B] dark:text-slate-200 hover:border-[#08BD80]/55 hover:text-[#1E293B] dark:hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Topic Weightage</span>
          </button>
        </div>

        {/* Collapsible 12-Module Topic Weightage Matrix (hidden by default) */}
        {showTopicMatrix && (
          <div className="mt-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/65 p-4 sm:p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                <Layers className="h-3.5 w-3.5 text-[#08BD80]" />
                12-Module Topic Coverage Matrix
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Click any module to open its classroom
                </span>
                <button
                  type="button"
                  onClick={() => setShowTopicMatrix(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  aria-label="Close topic weightage"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {topicCounts.map(({ module: m, inPapers, inSets }) => {
                const total = inPapers + inSets;
                const pct = Math.max(12, Math.round((total / maxTopicCount) * 100));
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectTopic(m.id)}
                    className="group rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 p-2.5 text-left transition-colors duration-150 hover:border-[#08BD80]/55 hover:bg-white dark:hover:bg-slate-900"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-bold text-[#1E293B] dark:text-slate-100 group-hover:text-[#047857] dark:group-hover:text-[#08BD80]">
                        {String(m.moduleNumber).padStart(2, '0')}. {m.shortTitle}
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[10px] font-bold text-[#64748B] dark:text-slate-400">
                        {inPapers}P · {inSets}Q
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
        )}
      </div>

      {/* Past Exam Papers Directory (2-column airy card grid) */}
      {directoryTab === 'papers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drivePapers.map((paper) => {
            const paperQs = getPaperQuestions(paper.id);
            const questionCount = paperQs.length || paper.notableQuestions.length;
            const totalMarksNum = paperQs.reduce((s, q) => s + q.marks, 0);
            const earnedInPaper = paperQs.reduce((s, q) => s + (selfScores[q.id] ?? 0), 0);

            return (
              <button
                key={paper.id}
                type="button"
                onClick={() => openPaper(paper)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-6 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:border-[#08BD80]/55 hover:shadow-md hover:shadow-emerald-500/5"
              >
                <div>
                  {/* Paper Icon + Title */}
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#08BD80] transition group-hover:bg-[#08BD80] group-hover:text-white">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1E293B] dark:text-white leading-snug group-hover:text-[#047857] dark:group-hover:text-[#08BD80] transition-colors">
                        {paper.examTitle}
                      </h2>
                      <p className="mt-1.5 text-xs font-medium text-[#64748B] dark:text-slate-300">
                        {cleanDateLabel(paper.yearOrTerm)} · {paper.totalMarks} · {paper.duration}
                      </p>
                    </div>
                  </div>

                  {/* Clean Metadata Pills */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${difficultyPillClass(
                        paper.difficultyRating
                      )}`}
                    >
                      {paper.difficultyRating}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-[#3C4852] dark:text-slate-200">
                      {questionCount} {questionCount === 1 ? 'Question' : 'Questions'}
                    </span>
                    {earnedInPaper > 0 && totalMarksNum > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#047857] dark:text-emerald-300">
                        <Award className="h-3 w-3 text-[#08BD80]" />
                        {earnedInPaper}/{totalMarksNum}M
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Row with Clear Emerald CTA */}
                <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800/80 pt-3.5">
                  <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Hint 1 · Hint 2 · Solution
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#08BD80] transition-transform group-hover:translate-x-0.5">
                    <span>Open Paper</span>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Timed Practice Sets Directory (2-column airy card grid) */}
      {directoryTab === 'sets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {practiceSets.map((ps) => {
            const earnedInSet = ps.problems.reduce((sum, p) => sum + (selfScores[p.id] ?? 0), 0);
            const hasStarted = earnedInSet > 0;

            return (
              <button
                key={ps.id}
                type="button"
                onClick={() => openPracticeSet(ps)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-6 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:border-[#08BD80]/55 hover:shadow-md hover:shadow-emerald-500/5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${practiceLevelPillClass(
                        ps.level
                      )}`}
                    >
                      {ps.level}
                    </span>

                    {hasStarted && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#047857] dark:text-emerald-300">
                        <Award className="h-3 w-3 text-[#08BD80]" />
                        {earnedInSet} / {ps.totalMarks} M
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-display text-base sm:text-lg font-extrabold text-[#1E293B] dark:text-white leading-snug group-hover:text-[#047857] dark:group-hover:text-[#08BD80] transition-colors">
                    {ps.title}
                  </h2>

                  <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-2">
                    {ps.subtitle}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 dark:border-slate-800/80 pt-3.5">
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    {ps.totalMarks} Marks · {ps.durationMinutes} Mins · {ps.problems.length} Problems
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#08BD80] transition-transform group-hover:translate-x-0.5">
                    <span>Open Practice Set</span>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
