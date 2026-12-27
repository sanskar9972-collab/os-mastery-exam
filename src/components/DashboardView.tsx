import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  PlayCircle,
  Brain,
  FlaskConical,
  Briefcase,
  FileText,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Award,
  BookMarked,
  Calculator,
  Video,
  MessageCircleQuestion,
  ListOrdered,
  Play,
  Compass,
  Clock,
} from 'lucide-react';
import type { OsTopicModule, TopicId, YouTubeLecture } from '../types/os';

interface DashboardViewProps {
  modules: OsTopicModule[];
  watchedLectureIds: string[];
  quizScores: Partial<Record<TopicId, number>>;
  solvedQuestionCount: number;
  totalInterviewCount: number;
  totalExamCount: number;
  practiceSetCount: number;
  lastLecture?: { topicId: TopicId; lectureId: string } | null;
  onResumeLecture?: (
    topicId: TopicId,
    lectureId: string,
    playlistMode?: 'module' | 'sequential'
  ) => void;
  onSelectTopic: (topicId: TopicId, lectureId?: string) => void;
  onNavigateView: (view: 'vault' | 'practice' | 'labs' | 'agent') => void;
  onOpenLab: (labId: 'cpu' | 'banker' | 'memory' | 'disk' | 'distributed') => void;
}

const REFERENCES = [
  { authors: 'Andrew S. Tanenbaum & Herbert Bos', title: 'Modern Operating Systems (4th Ed.)', pub: 'Pearson, 2015' },
  { authors: 'Abraham Silberschatz et al.', title: 'Operating System Concepts (9th Ed.)', pub: 'John Wiley, 2012' },
  { authors: 'Harvey M. Deitel et al.', title: 'Operating Systems (3rd Ed.)', pub: 'Pearson, 2007' },
  { authors: 'William Stallings', title: 'Operating Systems: Internals & Design Principles (9th Ed.)', pub: 'Pearson, 2017' },
  { authors: 'M. J. Bach', title: 'The Design of the UNIX Operating System (1st Ed.)', pub: 'Pearson, 2015' },
  { authors: 'Jonathan Corbet et al.', title: 'Linux Device Drivers (3rd/4th Ed.)', pub: "O'Reilly, 2013" },
];

const FILTER_OPTIONS: Array<{ id: string; label: string; unitMatch?: OsTopicModule['unitGroup'] }> = [
  { id: 'all', label: 'All 12 Modules' },
  { id: 'core', label: 'Core OS', unitMatch: 'Core OS Foundations' },
  { id: 'concurrency', label: 'Concurrency', unitMatch: 'Concurrency & Scheduling' },
  { id: 'memory', label: 'Memory & Storage', unitMatch: 'Memory & Storage' },
  { id: 'distributed', label: 'Distributed & Mobile', unitMatch: 'Distributed & Mobile OS' },
  { id: 'linux', label: 'Linux Kernel & Drivers', unitMatch: 'Linux Kernel & Drivers' },
];

function isCoreCourseLecture(lec: YouTubeLecture): boolean {
  return lec.sourceTrack === 'core-lectures' || typeof lec.courseLecNumber === 'number';
}

function isPracticeSessionLecture(lec: YouTubeLecture): boolean {
  return (
    lec.sourceTrack === 'practice-session' ||
    (!isCoreCourseLecture(lec) && Boolean(lec.isProblemSolving || lec.level === 'Problem Solving & PYQ'))
  );
}

function formatLecRange(nums: number[]): string | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const pad = (n: number) => String(n).padStart(2, '0');
  if (sorted.length === 1 || sorted[0] === sorted[sorted.length - 1]) {
    return `Lec ${pad(sorted[0])}`;
  }
  return `Lec ${pad(sorted[0])}–${pad(sorted[sorted.length - 1])}`;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  modules,
  watchedLectureIds,
  quizScores,
  solvedQuestionCount,
  totalInterviewCount,
  totalExamCount,
  practiceSetCount,
  lastLecture,
  onResumeLecture,
  onSelectTopic,
  onNavigateView,
  onOpenLab,
}) => {
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const moduleStatsMap = useMemo(() => {
    const map = new Map<
      TopicId,
      {
        coreCount: number;
        practiceCount: number;
        lecRange: string | null;
        minLec: number | null;
        watchedCount: number;
      }
    >();

    for (const m of modules) {
      const lecNums = m.lectures
        .map((l) => l.courseLecNumber)
        .filter((n): n is number => typeof n === 'number');
      const coreCount = m.lectures.filter(isCoreCourseLecture).length;
      const practiceCount = m.lectures.filter(isPracticeSessionLecture).length;
      const watchedCount = m.lectures.filter((l) => watchedLectureIds.includes(l.id)).length;
      map.set(m.id, {
        coreCount,
        practiceCount,
        lecRange: formatLecRange(lecNums),
        minLec: lecNums.length > 0 ? Math.min(...lecNums) : null,
        watchedCount,
      });
    }
    return map;
  }, [modules, watchedLectureIds]);

  const {
    totalLectures,
    coreLectureCount,
    practiceSessionCount,
    maxCourseLec,
    firstSequentialEntry,
  } = useMemo(() => {
    let total = 0;
    let core = 0;
    let practice = 0;
    let maxLec = 0;
    let firstSeq: { topicId: TopicId; lectureId: string; lecNum: number } | null = null;

    for (const m of modules) {
      for (const l of m.lectures) {
        total += 1;
        if (isCoreCourseLecture(l)) core += 1;
        if (isPracticeSessionLecture(l)) practice += 1;
        if (typeof l.courseLecNumber === 'number') {
          if (l.courseLecNumber > maxLec) maxLec = l.courseLecNumber;
          if (!firstSeq || l.courseLecNumber < firstSeq.lecNum) {
            firstSeq = { topicId: m.id, lectureId: l.id, lecNum: l.courseLecNumber };
          }
        }
      }
    }

    return {
      totalLectures: total,
      coreLectureCount: core,
      practiceSessionCount: practice,
      maxCourseLec: maxLec || core,
      firstSequentialEntry: firstSeq,
    };
  }, [modules]);

  const watchedInCourse = useMemo(
    () =>
      modules.reduce(
        (sum, m) => sum + m.lectures.filter((l) => watchedLectureIds.includes(l.id)).length,
        0
      ),
    [modules, watchedLectureIds]
  );

  const totalQuizzes = useMemo(
    () => modules.reduce((sum, m) => sum + m.quiz.length, 0),
    [modules]
  );

  const masteredModules = useMemo(
    () => modules.filter((m) => (quizScores[m.id] ?? 0) >= 75).length,
    [modules, quizScores]
  );

  const readinessPct = Math.round(
    ((masteredModules / Math.max(1, modules.length)) * 0.45 +
      (watchedInCourse / Math.max(1, totalLectures)) * 0.35 +
      (Math.min(solvedQuestionCount, 40) / 40) * 0.2) *
      100
  );

  // Resolve last watched lecture for Continue Watching Banner
  const lastLectureInfo = useMemo(() => {
    if (!lastLecture) return null;
    const mod = modules.find((m) => m.id === lastLecture.topicId);
    if (!mod) return null;
    const lec = mod.lectures.find((l) => l.id === lastLecture.lectureId);
    if (!lec) return null;
    return { mod, lec };
  }, [lastLecture, modules]);

  const resumeModule = useMemo(() => {
    if (lastLectureInfo) return lastLectureInfo.mod;
    const nextUnfinished = modules.find(
      (m) => m.lectures.length > 0 && m.lectures.some((l) => !watchedLectureIds.includes(l.id))
    );
    return nextUnfinished ?? modules[0];
  }, [lastLectureInfo, modules, watchedLectureIds]);

  const filteredModules = useMemo(() => {
    const opt = FILTER_OPTIONS.find((f) => f.id === unitFilter);
    if (!opt || !opt.unitMatch) return modules;
    return modules.filter((m) => m.unitGroup === opt.unitMatch);
  }, [modules, unitFilter]);

  const handleStartSequential = () => {
    if (firstSequentialEntry && onResumeLecture) {
      onResumeLecture(firstSequentialEntry.topicId, firstSequentialEntry.lectureId, 'sequential');
      return;
    }
    const fallbackMod = modules.find((m) => m.lectures.length > 0) ?? modules[0];
    if (fallbackMod) {
      onSelectTopic(fallbackMod.id);
    }
  };

  const handleResumeLast = () => {
    if (!lastLectureInfo) return;
    if (onResumeLecture) {
      onResumeLecture(
        lastLectureInfo.mod.id,
        lastLectureInfo.lec.id,
        typeof lastLectureInfo.lec.courseLecNumber === 'number' ? 'sequential' : 'module'
      );
    } else {
      onSelectTopic(lastLectureInfo.mod.id, lastLectureInfo.lec.id);
    }
  };

  // SVG Ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (Math.min(100, Math.max(0, readinessPct)) / 100) * circumference;

  const hasSequentialCourse = coreLectureCount > 0;

  return (
    <div className="space-y-9">
      {/* Structured Batch Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-6 sm:p-8 lg:p-9 shadow-[0_4px_24px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_12px_36px_rgba(0,0,0,0.28)]">
        {/* Subtle calm emerald & sky ambient glows */}
        <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-[#08BD80]/10 dark:bg-[#08BD80]/12 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 -bottom-28 h-64 w-64 rounded-full bg-sky-500/5 dark:bg-sky-500/8 blur-3xl" />

        <div className="relative space-y-6">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-[#047857] dark:text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-[#08BD80]" />
                  EXAM STRUCTURED BATCH • OPERATING SYSTEMS
                </span>
                <span className="rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/85 px-3 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Credits (3-0-2) 4
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E293B] dark:text-white leading-[1.14]">
                Complete Course on Operating Systems{' '}
                <span className="text-[#08BD80]">(EXAM)</span>
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#64748B] dark:text-slate-300 max-w-2xl">
                {hasSequentialCourse
                  ? `Master all ${modules.length} OS modules with ${coreLectureCount} structured lectures (Lec 1–${maxCourseLec}), ${practiceSessionCount} focused problem-solving sessions, ${totalQuizzes} concept quizzes, 8 past exam papers, and an inbuilt 24×7 doubt tutor.`
                  : 'Complete coverage across all 12 OS modules from Interrupts & Deadlocks to Distributed OS, Mobile OS & Linux Device Drivers — with worked numerical sessions, 8 past exam papers, and an inbuilt 24×7 doubt tutor.'}
              </p>

              {/* 4 Clean Stat Pills */}
              <div className="flex flex-wrap gap-2 pt-0.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5]/70 dark:bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-[#047857] dark:text-emerald-300">
                  <Video className="h-4 w-4 text-[#08BD80]" />
                  <span>
                    {hasSequentialCourse
                      ? `${coreLectureCount} Lectures (Lec 1–${maxCourseLec})`
                      : `${totalLectures} Video Lectures`}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <Calculator className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>{practiceSessionCount} Practice Sessions</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-500/10 px-3.5 py-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                  <Brain className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <span>{totalQuizzes} Quiz Qs</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/80 px-3.5 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200">
                  <Briefcase className="h-4 w-4 text-slate-500 dark:text-slate-300" />
                  <span>{totalInterviewCount + totalExamCount}+ Exam &amp; Interview PROBLEMS</span>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={handleStartSequential}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#08BD80] px-5 py-3 text-sm font-bold text-white shadow-sm shadow-[#08BD80]/30 transition-all duration-200 hover:bg-[#06A46F] hover:shadow-md hover:shadow-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
                >
                  <ListOrdered className="h-4 w-4" />
                  {hasSequentialCourse
                    ? `Start Sequential Course (Lec 1 → ${maxCourseLec})`
                    : 'Start Lesson 1'}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => onNavigateView('practice')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 dark:border-slate-700/90 bg-white dark:bg-slate-800/85 px-4 py-3 text-sm font-bold text-[#1E293B] dark:text-slate-100 transition-all duration-200 hover:border-[#08BD80]/60 hover:text-[#047857] dark:hover:text-emerald-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
                >
                  <FileText className="h-4 w-4 text-amber-500" />
                  PYQ Practice Sets
                </button>

                <button
                  onClick={() => onNavigateView('agent')}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-4 py-3 text-sm font-bold text-[#047857] dark:text-emerald-300 transition-all duration-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
                >
                  <MessageCircleQuestion className="h-4 w-4 text-[#08BD80]" />
                  Ask a Doubt
                </button>
              </div>
            </div>

            {/* Right Side: Calm Batch Progress Card */}
            <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB]/90 dark:bg-[#0B1120]/75 p-5 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Batch Progress
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300">
                  <Award className="h-3.5 w-3.5 text-[#08BD80]" />
                  EXAM Track
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <div className="relative h-24 w-24 shrink-0">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 96 96">
                    <circle
                      cx="48"
                      cy="48"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-slate-200 dark:text-slate-800"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r={radius}
                      fill="none"
                      stroke="#08BD80"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-xl font-extrabold text-[#1E293B] dark:text-white">
                      {readinessPct}%
                    </span>
                    <span className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                      Ready
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#64748B] dark:text-slate-400">Watched</span>
                      <span className="font-mono font-bold text-[#1E293B] dark:text-white">
                        {watchedInCourse}/{totalLectures}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#08BD80] transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.round((watchedInCourse / Math.max(1, totalLectures)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#64748B] dark:text-slate-400">Quizzes</span>
                      <span className="font-mono font-bold text-[#1E293B] dark:text-white">
                        {masteredModules}/{modules.length}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-sky-500 transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.round((masteredModules / Math.max(1, modules.length)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 dark:border-slate-800/90 pt-3 text-xs">
                <span className="text-[#64748B] dark:text-slate-400">Next up:</span>
                <button
                  onClick={() => onSelectTopic(resumeModule?.id ?? 'os-overview-interrupts')}
                  className="font-bold text-[#047857] dark:text-[#08BD80] hover:underline truncate max-w-[185px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
                >
                  M{String(resumeModule?.moduleNumber ?? 1).padStart(2, '0')}: {resumeModule?.shortTitle}
                </button>
              </div>
            </div>
          </div>

          {/* Prominent Continue Watching Banner (shown when lastLecture exists) */}
          {lastLectureInfo && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-gradient-to-r from-[#ECFDF5] via-[#ECFDF5]/60 to-white dark:from-emerald-500/12 dark:via-emerald-500/8 dark:to-slate-900/80 px-5 py-4 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30">
                  <Play className="h-5 w-5 ml-0.5 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                    <span>Continue Watching</span>
                    <span className="text-emerald-300 dark:text-emerald-700">•</span>
                    <span className="font-mono">
                      Module {String(lastLectureInfo.mod.moduleNumber).padStart(2, '0')}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#64748B] dark:text-slate-400 normal-case">
                      <Clock className="h-3 w-3" />
                      {lastLectureInfo.lec.duration}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate font-display text-sm sm:text-base font-extrabold text-[#1E293B] dark:text-white">
                    {lastLectureInfo.lec.title.startsWith('Lec ')
                      ? `Continue ${lastLectureInfo.lec.title}`
                      : typeof lastLectureInfo.lec.courseLecNumber === 'number'
                        ? `Continue Lec ${lastLectureInfo.lec.courseLecNumber} · ${lastLectureInfo.lec.title}`
                        : `Continue · ${lastLectureInfo.lec.title}`}
                  </div>
                </div>
              </div>

              <button
                onClick={handleResumeLast}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#08BD80] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#08BD80]/25 transition-all duration-200 hover:bg-[#06A46F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
              >
                Resume Now
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Course Content Map */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-6 sm:p-7 shadow-[0_2px_12px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-100 dark:border-slate-800/90 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold tracking-wide text-[#047857] dark:text-emerald-300">
              <Compass className="h-3.5 w-3.5 text-[#08BD80]" />
              COURSE CONTENT
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E293B] dark:text-white">
              Content
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 max-w-2xl">
              Follow all {hasSequentialCourse ? coreLectureCount : totalLectures} sequential lectures across Modules 01–08, then master Modules 09–12 through curated Practice Sessions, Deep-Dive Notes, Quizzes &amp; Practice Set 4.
            </p>
          </div>

          {/* 4 Calm Summary Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5]/60 dark:bg-emerald-500/10 px-3.5 py-2 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
              <div className="font-mono text-base font-extrabold text-[#047857] dark:text-[#08BD80]">
                {hasSequentialCourse ? coreLectureCount : totalLectures}
              </div>
              <div className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                {hasSequentialCourse ? `Lectures (Lec 1–${maxCourseLec})` : 'Total Lectures'}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 px-3.5 py-2 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
              <div className="font-mono text-base font-extrabold text-amber-700 dark:text-amber-300">
                {practiceSessionCount}
              </div>
              <div className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                Practice Sessions
              </div>
            </div>
            <div className="rounded-xl border border-sky-200/80 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10 px-3.5 py-2 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
              <div className="font-mono text-base font-extrabold text-sky-700 dark:text-sky-300">
                {totalQuizzes}
              </div>
              <div className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                Concept Quiz Qs
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/80 px-3.5 py-2 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
              <div className="font-mono text-base font-extrabold text-[#1E293B] dark:text-white">
                {totalInterviewCount + totalExamCount}+
              </div>
              <div className="text-[10px] font-bold text-[#64748B] dark:text-slate-300 whitespace-nowrap">
                Exam &amp; Interview PROBLEMS
              </div>
            </div>
          </div>
        </div>

        {/* Clean 12-Module Roadmap Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {modules.map((m) => {
            const st = moduleStatsMap.get(m.id);
            const lecRange = st?.lecRange ?? null;
            const coreCnt = st?.coreCount ?? 0;
            const pracCnt = st?.practiceCount ?? 0;
            const watchedCnt = st?.watchedCount ?? 0;
            const modPct = m.lectures.length > 0 ? Math.round((watchedCnt / m.lectures.length) * 100) : 0;
            const quizScore = quizScores[m.id];

            return (
              <button
                key={`map-${m.id}`}
                onClick={() => onSelectTopic(m.id)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB]/85 dark:bg-[#0B1120]/65 p-3.5 text-left dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80]/55 hover:bg-white dark:hover:bg-slate-900/95 hover:shadow-lg hover:shadow-emerald-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-extrabold text-[#64748B] dark:text-slate-400">
                      M{String(m.moduleNumber).padStart(2, '0')}
                    </span>

                    {lecRange ? (
                      <span className="rounded-full border border-emerald-200/80 dark:border-emerald-500/35 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#047857] dark:text-emerald-300">
                        {lecRange}
                      </span>
                    ) : (
                      <span className="rounded-full border border-violet-200/90 dark:border-violet-500/30 bg-violet-50 dark:bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                        Practice &amp; Study Track
                      </span>
                    )}
                  </div>

                  <div className="mt-2 font-display text-xs sm:text-[13px] font-extrabold text-[#1E293B] dark:text-white group-hover:text-[#047857] dark:group-hover:text-[#08BD80] transition-colors line-clamp-1">
                    {m.shortTitle}
                  </div>
                </div>

                <div className="mt-2.5 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#64748B] dark:text-slate-400">
                    {coreCnt > 0 && (
                      <span className="font-semibold text-[#3C4852] dark:text-slate-300">
                        {coreCnt} Core
                      </span>
                    )}
                    {pracCnt > 0 && (
                      <span className="font-bold text-amber-700 dark:text-amber-400">
                        {pracCnt} Practice
                      </span>
                    )}
                    {coreCnt === 0 && pracCnt === 0 && (
                      <span className="font-medium text-violet-700 dark:text-violet-300">
                        {m.sections.length} Notes • Set 4
                      </span>
                    )}
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span>{m.quiz.length} Qs</span>
                    {quizScore !== undefined && (
                      <span className="ml-auto font-mono text-[10px] font-bold text-[#047857] dark:text-emerald-400">
                        {quizScore}%
                      </span>
                    )}
                  </div>

                  {m.lectures.length > 0 && (
                    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#08BD80] transition-all duration-300"
                        style={{ width: `${modPct}%` }}
                      />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Course Curriculum & Structured Modules */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E293B] dark:text-white">
              Course Curriculum &amp; Modules
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Open any module for sequential lectures, structured notes, formulas, interactive labs, and concept quizzes.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((opt) => {
              const active = unitFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setUnitFilter(opt.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50 ${
                    active
                      ? 'bg-[#08BD80] text-white shadow-xs shadow-emerald-500/20'
                      : 'border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 text-[#64748B] dark:text-slate-300 hover:border-[#08BD80]/55 hover:text-[#1E293B] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredModules.map((m) => {
            const st = moduleStatsMap.get(m.id);
            const lecRange = st?.lecRange ?? null;
            const coreCnt = st?.coreCount ?? 0;
            const pracCnt = st?.practiceCount ?? 0;
            const watchedCount = st?.watchedCount ?? 0;
            const score = quizScores[m.id];
            const mastered = score !== undefined && score >= 75;
            const hasVideos = m.lectures.length > 0;
            const modPct = hasVideos ? Math.round((watchedCount / m.lectures.length) * 100) : 0;

            return (
              <div
                key={m.id}
                onClick={() => onSelectTopic(m.id)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80]/55 hover:shadow-lg hover:shadow-emerald-500/5"
              >
                <div>
                  {/* Top Row: Module Number + Lec Range / Study Track + Quiz Score */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-slate-100 dark:bg-slate-800/90 px-2.5 py-1 font-mono text-[11px] font-extrabold text-[#3C4852] dark:text-slate-200">
                        M{String(m.moduleNumber).padStart(2, '0')}
                      </span>

                      {lecRange ? (
                        <span className="rounded-full border border-emerald-200/80 dark:border-emerald-500/35 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#047857] dark:text-emerald-300">
                          {lecRange}
                        </span>
                      ) : (
                        <span className="rounded-full border border-violet-200/80 dark:border-violet-500/35 bg-violet-50 dark:bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                          Practice &amp; Study Track
                        </span>
                      )}
                    </div>

                    {mastered ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3 text-[#08BD80]" /> {score}%
                      </span>
                    ) : score !== undefined ? (
                      <span className="shrink-0 rounded-full bg-amber-50 dark:bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        Quiz {score}%
                      </span>
                    ) : null}
                  </div>

                  {/* Module Title & Concise Overview */}
                  <h3 className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white group-hover:text-[#047857] dark:group-hover:text-[#08BD80] transition-colors leading-snug">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                    {m.overview}
                  </p>

                  {/* Top 3 Topic Chips */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.syllabusCoverage.slice(0, 3).map((chip) => (
                      <span
                        key={chip}
                        className="rounded-md border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-[#0B1120]/70 px-2 py-0.5 text-[10px] font-semibold text-[#3C4852] dark:text-slate-300"
                      >
                        {chip}
                      </span>
                    ))}
                    {m.syllabusCoverage.length > 3 && (
                      <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                        +{m.syllabusCoverage.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-3.5">
                  {/* Track Breakdown Pills */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    {coreCnt > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-1 text-[#047857] dark:text-emerald-300">
                        <PlayCircle className="h-3.5 w-3.5 text-[#08BD80]" />
                        {coreCnt} Lectures
                      </span>
                    )}
                    {pracCnt > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200/80 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 px-2.5 py-1 text-amber-700 dark:text-amber-300">
                        <Calculator className="h-3 w-3" />
                        {pracCnt} Practice
                      </span>
                    )}
                    {!hasVideos && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 dark:bg-violet-500/15 px-2.5 py-1 text-violet-700 dark:text-violet-300">
                        <BookOpen className="h-3 w-3" />
                        Notes, Code &amp; Practice Set 4
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 dark:bg-sky-500/15 px-2.5 py-1 text-sky-700 dark:text-sky-300">
                      <Brain className="h-3 w-3" />
                      {m.quiz.length} Quiz Qs
                    </span>
                  </div>

                  {/* Clean Progress Bar (Video Progress for M01–M09, Quiz & Study Track for M10–M12) */}
                  {hasVideos ? (
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#64748B] dark:text-slate-400">
                          {watchedCount} of {m.lectures.length} lessons completed
                        </span>
                        <span className="font-mono font-bold text-[#047857] dark:text-emerald-400">
                          {modPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#08BD80] transition-all duration-300"
                          style={{ width: `${modPct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#F7F9FB] dark:bg-[#0B1120]/70 border border-slate-200/80 dark:border-slate-800/90 px-3 py-2 text-[11px] text-[#64748B] dark:text-slate-400">
                      Beyond Lec 1–{maxCourseLec} • Mastered via Deep-Dive Notes, Quiz &amp; Set 4
                    </div>
                  )}

                  {/* Footer Row */}
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/90 pt-3">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                        {m.sections.length} Notes
                      </span>
                      {m.relatedLabId && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenLab(m.relatedLabId!);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-violet-200/80 dark:border-violet-500/30 bg-violet-50 dark:bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300 transition-colors hover:bg-violet-100 dark:hover:bg-violet-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50"
                        >
                          <FlaskConical className="h-3 w-3" /> Lab
                        </button>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#08BD80] group-hover:text-[#06A46F]">
                      {hasVideos ? 'Open Classroom' : 'Open Study Guide'}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Access Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          onClick={() => onNavigateView('labs')}
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-5 text-left shadow-[0_1px_4px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80]/55 hover:shadow-lg hover:shadow-emerald-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#08BD80]">
              <FlaskConical className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#08BD80]" />
          </div>
          <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white">
            Interactive OS Labs (5)
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
            CPU Gantt, Banker&apos;s Safety, Paging &amp; Belady, Disk Seeks, Lamport/Vector &amp; Elections.
          </p>
        </button>

        <button
          onClick={() => onNavigateView('practice')}
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-5 text-left shadow-[0_1px_4px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80]/55 hover:shadow-lg hover:shadow-emerald-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <FileText className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-amber-500" />
          </div>
          <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white">
            8-Paper Practice Sets ({practiceSetCount})
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
            EXAM PYQ-calibrated timed Mid-Sem, End-Sem, Challenge+ &amp; Linux Kernel exams.
          </p>
        </button>

        <button
          onClick={() => onNavigateView('vault')}
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-5 text-left shadow-[0_1px_4px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80]/55 hover:shadow-lg hover:shadow-emerald-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <Briefcase className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-sky-500 dark:group-hover:text-sky-400" />
          </div>
          <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white">
            PROBLEMS ({totalInterviewCount + totalExamCount}+)
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-300">
            {totalInterviewCount} FAANG/Kernel interviews &amp; {totalExamCount} university exam PROBLEMS with rubrics.
          </p>
        </button>

        <button
          onClick={() => onNavigateView('agent')}
          className="group rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-5 text-left shadow-[0_1px_4px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#08BD80]/55 hover:shadow-lg hover:shadow-emerald-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#08BD80]">
              <Sparkles className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#08BD80]" />
          </div>
          <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white">
            24×7 OS Doubt Tutor
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
            Instant offline numerical &amp; concept solver + optional live Gemini doubt clearing.
          </p>
        </button>
      </section>

      {/* Prescribed Textbooks Reference Shelf */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-6 shadow-[0_1px_4px_rgba(15,23,42,0.03)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex items-center gap-2">
          <BookMarked className="h-5 w-5 text-[#08BD80]" />
          <h3 className="font-display text-lg font-extrabold text-[#1E293B] dark:text-white">
            EXAM Prescribed Reference Texts
          </h3>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REFERENCES.map((ref) => (
            <div
              key={ref.title}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-[#0B1120]/65 p-3.5 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-colors hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="text-xs font-bold text-[#1E293B] dark:text-white">{ref.title}</div>
              <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">{ref.authors}</div>
              <div className="mt-1.5 font-mono text-[10px] font-bold text-[#047857] dark:text-[#08BD80]">
                {ref.pub}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
