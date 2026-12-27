import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Brain,
  Briefcase,
  ExternalLink,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Copy,
  Check,
  AlertCircle,
  FlaskConical,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Calculator,
  UserCheck,
  ListVideo,
  MessageCircleQuestion,
  Layers,
  Home,
  Search,
  X,
  Maximize2,
  Columns2,
  Keyboard,
  FileText,
  ListOrdered,
  Terminal,
  Zap,
  Award,
} from 'lucide-react';
import type {
  OsTopicModule,
  InterviewQuestion,
  CollegeExamQuestion,
  LectureCheckQuestion,
  TopicId,
  YouTubeLecture,
} from '../types/os';
import { getLectureQuizQuestions } from '../data/lectureQuizzes';
import { getLectureVisualNote } from '../data/lectureNotes';
import { TopicQuizPanel } from './TopicQuizPanel';
import { LectureQuickQuizPanel } from './LectureQuickQuizPanel';
import { LectureDiagram } from './LectureDiagram';
import { RichText } from './RichText';

type BelowTab = 'notes' | 'quiz' | 'questions' | 'lab';
type PlaylistMode = 'module' | 'sequential';
type PlaylistFilter = 'all' | 'core' | 'practice';
type RightPanelMode = 'playlist' | 'quiz';

interface TopicStudyViewProps {
  module: OsTopicModule;
  allModules: OsTopicModule[];
  interviewQuestions: InterviewQuestion[];
  examQuestions: CollegeExamQuestion[];
  watchedLectureIds: string[];
  quizScores: Partial<Record<TopicId, number>>;
  lectureQuizScores: Record<string, { correct: number; total: number }>;
  initialLectureId?: string;
  initialPlaylistMode?: PlaylistMode;
  autoPlayOnInit?: boolean;
  onActiveLectureChange?: (topicId: TopicId, lectureId: string) => void;
  onToggleWatchedLecture: (lectureId: string) => void;
  onCompleteQuiz: (topicId: TopicId, scorePct: number, correct: number, total: number) => void;
  onSaveLectureQuizResult: (lectureId: string, correct: number, total: number) => void;
  onSelectTopic: (topicId: TopicId, lectureId?: string) => void;
  onOpenLab: (labId: 'cpu' | 'banker' | 'memory' | 'disk' | 'distributed') => void;
  onNavigatePractice?: () => void;
  onAskAgent: (prompt: string) => void;
  onBackHome?: () => void;
}

interface GlobalLectureEntry {
  topicId: TopicId;
  moduleNumber: number;
  moduleShortTitle: string;
  lecture: YouTubeLecture;
  indexInModule: number;
}

const LAB_DESCRIPTIONS: Record<
  NonNullable<OsTopicModule['relatedLabId']>,
  { title: string; subtitle: string; bullets: string[] }
> = {
  cpu: {
    title: 'CPU Scheduling & Gantt Chart Simulator',
    subtitle: 'Experiment interactively with FCFS, SJF, SRTF, Priority, and Round Robin time quanta.',
    bullets: [
      'Real-time Gantt chart timeline with context-switch visualization',
      'Instant Waiting Time (WT), Turnaround Time (TAT), and Response Time calculation',
      'Compare preemptive vs non-preemptive schedules side-by-side',
    ],
  },
  banker: {
    title: "Deadlock & Banker's Safety Algorithm Lab",
    subtitle: 'Step through Need matrix calculation, safe sequence discovery, and resource-request validation.',
    bullets: [
      'Interactive Allocation, Max, Need, and Available matrices',
      'Test live resource requests to verify whether the resulting state remains safe',
      'Trace exact safe sequence steps as tested in EXAM Mid-Sem & End-Sem exams',
    ],
  },
  memory: {
    title: 'Virtual Memory & Page Replacement Simulator',
    subtitle: "Visualize FIFO, Optimal (Belady's MIN), LRU, and Clock algorithms frame-by-frame.",
    bullets: [
      "Demonstrate Belady's Anomaly live with customizable reference strings",
      'Inspect exact page-fault counts, hit ratios, and victim selections',
      'Practice numerical problems directly against simulator output',
    ],
  },
  disk: {
    title: 'Disk Head Scheduling Trajectory Lab',
    subtitle: 'Plot head-movement paths for FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK.',
    bullets: [
      'Visual seek-trajectory graph across cylinder tracks',
      'Exact total head movement calculation in cylinders',
      'Compare boundary sweep behavior of SCAN vs LOOK variants',
    ],
  },
  distributed: {
    title: 'Distributed Clocks & Election Simulator',
    subtitle: 'Trace Lamport logical timestamps, Vector clocks, and Bully / Ring leader election.',
    bullets: [
      'Step through inter-process message events and causality checks',
      'Simulate node failures and coordinator re-election rounds',
      'Verify distributed mutual exclusion and clock drift formulas',
    ],
  },
};

function isCoreLecture(lec: YouTubeLecture): boolean {
  return lec.sourceTrack === 'core-lectures' || typeof lec.courseLecNumber === 'number';
}

function isPracticeLecture(lec: YouTubeLecture): boolean {
  return (
    lec.sourceTrack === 'practice-session' ||
    Boolean(lec.isProblemSolving || lec.level === 'Problem Solving & PYQ')
  );
}

function getLevelBadgeStyle(lec: YouTubeLecture): {
  classes: string;
  label: string;
  isProblem: boolean;
} {
  if (lec.sourceTrack === 'practice-session' || lec.isProblemSolving || lec.level === 'Problem Solving & PYQ') {
    return {
      classes:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      label: lec.sourceTrack === 'practice-session' ? 'Practice Session' : 'Problem Solving & PYQ',
      isProblem: true,
    };
  }
  switch (lec.level) {
    case 'Deep Dive & Systems':
      return {
        classes:
          'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
        label: lec.level,
        isProblem: false,
      };
    case 'Hands-On Kernel':
      return {
        classes:
          'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
        label: lec.level,
        isProblem: false,
      };
    default:
      return {
        classes:
          'bg-[#ECFDF5] text-[#047857] border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
        label: lec.sourceTrack === 'core-lectures' ? 'Lecture' : lec.level,
        isProblem: false,
      };
  }
}

function matchesSearch(
  lec: YouTubeLecture,
  query: string,
  moduleNumber?: number,
  moduleShortTitle?: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const lecNumStr =
    typeof lec.courseLecNumber === 'number'
      ? `lec ${lec.courseLecNumber} lec ${String(lec.courseLecNumber).padStart(3, '0')} ${lec.courseLecNumber}`
      : '';
  const modStr =
    moduleNumber !== undefined
      ? `m${moduleNumber} m${String(moduleNumber).padStart(2, '0')} module ${moduleNumber} ${moduleShortTitle ?? ''}`
      : '';
  const haystack = [
    lec.title,
    lec.channel,
    lecNumStr,
    modStr,
    ...(lec.coveredSubtopics ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

function isLectureQuizPassed(result?: { correct: number; total: number }): boolean {
  return Boolean(result && result.total > 0 && result.correct >= Math.ceil(result.total * 0.66));
}

function buildLectureCheckQuestions(
  lecture: YouTubeLecture,
  module: OsTopicModule,
  lectureIndexInModule: number
): LectureCheckQuestion[] {
  if (typeof lecture.courseLecNumber === 'number') {
    const exact = getLectureQuizQuestions(lecture.courseLecNumber);
    if (exact.length > 0) return exact;
  }

  // Fallback for Practice Session lectures (or any lecture without courseLecNumber):
  // Select up to 3 most relevant module quiz questions mapped into LectureCheckQuestion format.
  if (module.quiz.length === 0) return [];

  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'what', 'when',
    'which', 'about', 'using', 'practice', 'session', 'problem', 'problems',
    'solving', 'gate', 'pyq', 'os', 'lecture', 'part',
  ]);

  const lecTokens = [
    lecture.title,
    lecture.summary,
    ...(lecture.coveredSubtopics ?? []),
    ...lecture.keyTakeaways,
  ]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  const tokenSet = new Set(lecTokens);

  const scored = module.quiz.map((q, idx) => {
    const qHaystack = `${q.question} ${q.conceptTag} ${q.explanation}`.toLowerCase();
    let score = 0;
    tokenSet.forEach((tok) => {
      if (qHaystack.includes(tok)) score += 1;
    });
    // Deterministic rotation tie-breaker so different practice sessions pick varied questions
    const rotatedOrder = (idx + lectureIndexInModule * 3) % module.quiz.length;
    return { q, score, rotatedOrder };
  });

  scored.sort((a, b) => b.score - a.score || a.rotatedOrder - b.rotatedOrder);

  return scored.slice(0, 3).map(({ q }) => ({
    id: `${lecture.id}-${q.id}`,
    lecNumber: lecture.courseLecNumber ?? 0,
    question: q.question,
    codeBlock: q.codeBlock,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));
}

const PLAYLIST_MODE_STORAGE_KEY = 'osexam_playlist_mode';

function loadSavedPlaylistMode(): PlaylistMode {
  try {
    const raw = localStorage.getItem(PLAYLIST_MODE_STORAGE_KEY);
    if (raw === 'sequential' || raw === '"sequential"') return 'sequential';
    if (raw === 'module' || raw === '"module"') return 'module';
  } catch {
    // storage unavailable
  }
  return 'module';
}

function savePlaylistMode(mode: PlaylistMode): void {
  try {
    localStorage.setItem(PLAYLIST_MODE_STORAGE_KEY, mode);
  } catch {
    // storage unavailable
  }
}

export const TopicStudyView: React.FC<TopicStudyViewProps> = ({
  module,
  allModules,
  interviewQuestions,
  examQuestions,
  watchedLectureIds,
  quizScores,
  lectureQuizScores,
  initialLectureId,
  initialPlaylistMode,
  autoPlayOnInit = false,
  onActiveLectureChange,
  onToggleWatchedLecture,
  onCompleteQuiz,
  onSaveLectureQuizResult,
  onSelectTopic,
  onOpenLab,
  onNavigatePractice,
  onAskAgent,
  onBackHome,
}) => {
  const resolveLectureIndex = useCallback(
    (mod: OsTopicModule, targetId?: string): number => {
      if (!targetId || mod.lectures.length === 0) return 0;
      const found = mod.lectures.findIndex((l) => l.id === targetId);
      return found >= 0 ? found : 0;
    },
    []
  );

  const [activeLectureIdx, setActiveLectureIdx] = useState<number>(() =>
    resolveLectureIndex(module, initialLectureId)
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(() => Boolean(autoPlayOnInit));
  const [playlistMode, setPlaylistMode] = useState<PlaylistMode>(() => {
    if (initialPlaylistMode) {
      savePlaylistMode(initialPlaylistMode);
      return initialPlaylistMode;
    }
    return loadSavedPlaylistMode();
  });
  const [playlistFilter, setPlaylistFilter] = useState<PlaylistFilter>('all');
  const [playlistSearch, setPlaylistSearch] = useState<string>('');
  const [cinemaMode, setCinemaMode] = useState<boolean>(false);
  const [rightPanelMode, setRightPanelMode] = useState<RightPanelMode>('playlist');
  const [moduleQuizAutoLoaded, setModuleQuizAutoLoaded] = useState<boolean>(false);
  const [showFullModuleQuiz, setShowFullModuleQuiz] = useState<boolean>(true);
  const [showLectureQuizInTab, setShowLectureQuizInTab] = useState<boolean>(true);
  const [showFullModuleNotes, setShowFullModuleNotes] = useState<boolean>(false);
  const [belowTab, setBelowTab] = useState<BelowTab>('notes');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedQIds, setExpandedQIds] = useState<Record<string, boolean>>({});
  const [pendingInternalNavKey, setPendingInternalNavKey] = useState<string | null>(null);
  const [externalSyncedKey, setExternalSyncedKey] = useState<string | null>(null);
  const lastReportedRef = useRef<string | null>(null);
  const tabsSectionRef = useRef<HTMLDivElement>(null);
  const playlistScrollRef = useRef<HTMLDivElement>(null);
  const rightSidebarRef = useRef<HTMLElement>(null);
  const moduleQuizRef = useRef<HTMLDivElement>(null);

  // Sync when module or explicit deep-link initialLectureId changes (Classroom resume, Browser Back/Forward, etc.)
  const [prevModId, setPrevModId] = useState<TopicId>(module.id);
  const [prevInitialLecId, setPrevInitialLecId] = useState<string | undefined>(initialLectureId);
  const [prevInitialMode, setPrevInitialMode] = useState<PlaylistMode | undefined>(initialPlaylistMode);

  if (prevModId !== module.id || prevInitialLecId !== initialLectureId) {
    const moduleChanged = prevModId !== module.id;
    setPrevModId(module.id);
    setPrevInitialLecId(initialLectureId);

    const nextIdx = resolveLectureIndex(module, initialLectureId);
    const nextLecId = module.lectures[nextIdx]?.id;
    const currentLecId = !moduleChanged ? module.lectures[activeLectureIdx]?.id : undefined;
    const alreadyOnTarget =
      !moduleChanged && Boolean(initialLectureId) && currentLecId === initialLectureId;

    if (!alreadyOnTarget) {
      const targetKey = `${module.id}::${nextLecId ?? ''}`;
      const wasInternalCrossModNav =
        pendingInternalNavKey !== null && pendingInternalNavKey === targetKey;
      if (pendingInternalNavKey !== null) {
        setPendingInternalNavKey(null);
      }

      setActiveLectureIdx(nextIdx);
      setIsPlaying(wasInternalCrossModNav ? true : Boolean(autoPlayOnInit));
      setRightPanelMode('playlist');
      setShowLectureQuizInTab(true);
      setShowFullModuleNotes(false);

      if (!wasInternalCrossModNav && initialLectureId && nextLecId) {
        setExternalSyncedKey(targetKey);
      } else {
        setExternalSyncedKey(null);
      }

      if (moduleChanged) {
        setModuleQuizAutoLoaded(false);
        setShowFullModuleQuiz(true);
        if (belowTab === 'lab' && !module.relatedLabId) {
          setBelowTab('notes');
        }
      }
    }
  }

  if (prevInitialMode !== initialPlaylistMode) {
    setPrevInitialMode(initialPlaylistMode);
    if (initialPlaylistMode) {
      setPlaylistMode(initialPlaylistMode);
    }
  }

  // Persist playlistMode ('module' | 'sequential') across navigation and reloads
  useEffect(() => {
    savePlaylistMode(playlistMode);
  }, [playlistMode]);

  // Global sequential list: all lectures with courseLecNumber sorted strictly 1 -> 111
  const allSequentialLectures = useMemo<GlobalLectureEntry[]>(() => {
    const entries: GlobalLectureEntry[] = [];
    for (const m of allModules) {
      m.lectures.forEach((lec, idx) => {
        if (typeof lec.courseLecNumber === 'number') {
          entries.push({
            topicId: m.id,
            moduleNumber: m.moduleNumber,
            moduleShortTitle: m.shortTitle,
            lecture: lec,
            indexInModule: idx,
          });
        }
      });
    }
    return entries.sort(
      (a, b) => (a.lecture.courseLecNumber ?? 0) - (b.lecture.courseLecNumber ?? 0)
    );
  }, [allModules]);

  // Global practice sessions across all modules (for Practice filter inside Lec 1-111 All mode)
  const allPracticeLectures = useMemo<GlobalLectureEntry[]>(() => {
    const entries: GlobalLectureEntry[] = [];
    for (const m of allModules) {
      m.lectures.forEach((lec, idx) => {
        if (isPracticeLecture(lec)) {
          entries.push({
            topicId: m.id,
            moduleNumber: m.moduleNumber,
            moduleShortTitle: m.shortTitle,
            lecture: lec,
            indexInModule: idx,
          });
        }
      });
    }
    return entries;
  }, [allModules]);

  const maxCourseLec = useMemo(() => {
    if (allSequentialLectures.length === 0) return 111;
    return allSequentialLectures[allSequentialLectures.length - 1]?.lecture.courseLecNumber ?? 111;
  }, [allSequentialLectures]);

  const totalLecturesInMod = module.lectures.length;
  const safeLectureIdx = Math.min(activeLectureIdx, Math.max(0, totalLecturesInMod - 1));
  const activeLecture = totalLecturesInMod > 0 ? module.lectures[safeLectureIdx] : undefined;

  // Report active lecture upward to App.tsx only when it actually changes to a different lecture ID
  // (avoids duplicate history push loops on re-renders or Back/Forward popstate syncs)
  useEffect(() => {
    if (!activeLecture) return;
    const key = `${module.id}::${activeLecture.id}`;
    if (externalSyncedKey === key) {
      lastReportedRef.current = key;
      setExternalSyncedKey(null);
      return;
    }
    if (lastReportedRef.current === key) return;
    lastReportedRef.current = key;
    onActiveLectureChange?.(module.id, activeLecture.id);
  }, [module.id, activeLecture?.id, externalSyncedKey, onActiveLectureChange]);

  // Keep active lecture cleanly scrolled into view inside the right-hand playlist
  useEffect(() => {
    if (rightPanelMode !== 'playlist' || !activeLecture) return;
    const container = playlistScrollRef.current;
    if (!container) return;
    const frameId = requestAnimationFrame(() => {
      const activeEl = container.querySelector<HTMLElement>('[data-active-lecture="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [activeLecture?.id, playlistMode, rightPanelMode]);

  const topicInterviews = useMemo(
    () => interviewQuestions.filter((q) => q.topicId === module.id),
    [interviewQuestions, module.id]
  );
  const topicExams = useMemo(
    () => examQuestions.filter((q) => q.topicId === module.id),
    [examQuestions, module.id]
  );

  const bestScore = quizScores[module.id];
  const isMastered = bestScore !== undefined && bestScore >= 75;

  const currentIndex = allModules.findIndex((m) => m.id === module.id);
  const prevModule = currentIndex > 0 ? allModules[currentIndex - 1] : null;
  const nextModule = currentIndex < allModules.length - 1 ? allModules[currentIndex + 1] : null;

  const watchedInTopic = module.lectures.filter((l) => watchedLectureIds.includes(l.id)).length;
  const watchedPct = Math.round((watchedInTopic / Math.max(1, totalLecturesInMod)) * 100);
  const isModuleCompleted = totalLecturesInMod > 0 && watchedInTopic === totalLecturesInMod;

  const activeLectureQuizQuestions = useMemo(() => {
    if (!activeLecture) return [];
    return buildLectureCheckQuestions(activeLecture, module, safeLectureIdx);
  }, [activeLecture, module, safeLectureIdx]);

  const activeLectureQuizResult = activeLecture
    ? lectureQuizScores[activeLecture.id]
    : undefined;
  const activeLectureQuizPassed = isLectureQuizPassed(activeLectureQuizResult);

  const watchedSequentialCount = useMemo(
    () =>
      allSequentialLectures.filter((e) => watchedLectureIds.includes(e.lecture.id)).length,
    [allSequentialLectures, watchedLectureIds]
  );
  const watchedSequentialPct = Math.round(
    (watchedSequentialCount / Math.max(1, allSequentialLectures.length)) * 100
  );

  // Current position inside sequential Lec 1-111 sequence
  const currentSeqIdx = useMemo(() => {
    if (!activeLecture) return -1;
    return allSequentialLectures.findIndex((e) => e.lecture.id === activeLecture.id);
  }, [allSequentialLectures, activeLecture]);

  const prevSequentialEntry = currentSeqIdx > 0 ? allSequentialLectures[currentSeqIdx - 1] : null;
  const nextSequentialEntry =
    currentSeqIdx >= 0 && currentSeqIdx < allSequentialLectures.length - 1
      ? allSequentialLectures[currentSeqIdx + 1]
      : null;

  // Filtered list for By Module mode
  const displayedModulePlaylist = useMemo(() => {
    return module.lectures
      .map((lec, originalIndex) => ({ lec, originalIndex }))
      .filter(({ lec }) => {
        if (playlistFilter === 'core' && !isCoreLecture(lec)) return false;
        if (playlistFilter === 'practice' && !isPracticeLecture(lec)) return false;
        return matchesSearch(lec, playlistSearch, module.moduleNumber, module.shortTitle);
      });
  }, [module.lectures, module.moduleNumber, module.shortTitle, playlistFilter, playlistSearch]);

  // Filtered list for Lec 1-111 (All) mode
  const displayedGlobalPlaylist = useMemo(() => {
    const source =
      playlistFilter === 'practice' ? allPracticeLectures : allSequentialLectures;
    return source.filter((entry) =>
      matchesSearch(
        entry.lecture,
        playlistSearch,
        entry.moduleNumber,
        entry.moduleShortTitle
      )
    );
  }, [allSequentialLectures, allPracticeLectures, playlistFilter, playlistSearch]);

  const copyCode = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const toggleExpand = (id: string) => {
    setExpandedQIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectModuleLecture = (index: number) => {
    setActiveLectureIdx(index);
    setIsPlaying(true);
    setRightPanelMode('playlist');
    setShowLectureQuizInTab(true);
    setShowFullModuleNotes(false);
  };

  const handleSelectGlobalLecture = (entry: GlobalLectureEntry) => {
    setRightPanelMode('playlist');
    setShowLectureQuizInTab(true);
    setShowFullModuleNotes(false);
    if (entry.topicId === module.id) {
      setActiveLectureIdx(entry.indexInModule);
      setIsPlaying(true);
    } else {
      setPendingInternalNavKey(`${entry.topicId}::${entry.lecture.id}`);
      onSelectTopic(entry.topicId, entry.lecture.id);
    }
  };

  const handlePrevLesson = useCallback(() => {
    setRightPanelMode('playlist');
    setShowLectureQuizInTab(true);
    setShowFullModuleNotes(false);
    if (playlistMode === 'sequential' && prevSequentialEntry) {
      if (prevSequentialEntry.topicId === module.id) {
        setActiveLectureIdx(prevSequentialEntry.indexInModule);
        setIsPlaying(true);
      } else {
        setPendingInternalNavKey(`${prevSequentialEntry.topicId}::${prevSequentialEntry.lecture.id}`);
        onSelectTopic(prevSequentialEntry.topicId, prevSequentialEntry.lecture.id);
      }
      return;
    }

    if (safeLectureIdx > 0) {
      setActiveLectureIdx(safeLectureIdx - 1);
      setIsPlaying(true);
    } else if (prevModule) {
      setPendingInternalNavKey(`${prevModule.id}::${prevModule.lectures[0]?.id ?? ''}`);
      onSelectTopic(prevModule.id);
    }
  }, [playlistMode, prevSequentialEntry, module.id, safeLectureIdx, prevModule, onSelectTopic]);

  const handleNextLesson = useCallback(() => {
    setRightPanelMode('playlist');
    setShowLectureQuizInTab(true);
    setShowFullModuleNotes(false);
    if (playlistMode === 'sequential' && nextSequentialEntry) {
      if (nextSequentialEntry.topicId === module.id) {
        setActiveLectureIdx(nextSequentialEntry.indexInModule);
        setIsPlaying(true);
      } else {
        setPendingInternalNavKey(`${nextSequentialEntry.topicId}::${nextSequentialEntry.lecture.id}`);
        onSelectTopic(nextSequentialEntry.topicId, nextSequentialEntry.lecture.id);
      }
      return;
    }

    if (safeLectureIdx < totalLecturesInMod - 1) {
      setActiveLectureIdx(safeLectureIdx + 1);
      setIsPlaying(true);
    } else if (nextModule) {
      setPendingInternalNavKey(`${nextModule.id}::${nextModule.lectures[0]?.id ?? ''}`);
      onSelectTopic(nextModule.id);
    }
  }, [
    playlistMode,
    nextSequentialEntry,
    module.id,
    safeLectureIdx,
    totalLecturesInMod,
    nextModule,
    onSelectTopic,
  ]);

  const openRightQuizPanel = useCallback(() => {
    setRightPanelMode('quiz');
    setCinemaMode(false);
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      setTimeout(() => {
        rightSidebarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, []);

  const handleJumpToModuleQuiz = useCallback(() => {
    setBelowTab('quiz');
    setShowFullModuleQuiz(true);
    setTimeout(() => {
      moduleQuizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, []);

  const handleMarkLessonCompleted = useCallback(() => {
    if (!activeLecture) return;
    const currentlyWatched = watchedLectureIds.includes(activeLecture.id);
    onToggleWatchedLecture(activeLecture.id);

    if (!currentlyWatched) {
      // Detect whether marking this lecture watched completes 100% of this module
      const remainingOtherUnwatched = module.lectures.filter(
        (l) => l.id !== activeLecture.id && !watchedLectureIds.includes(l.id)
      ).length;
      const completesEntireModule =
        module.lectures.length > 0 && remainingOtherUnwatched === 0;

      // Immediately open the right-side Quick Check and exit focus/cinema mode
      setRightPanelMode('quiz');
      setCinemaMode(false);

      if (completesEntireModule) {
        // Auto-load the Full Module Mastery Quiz (10–15 Qs)
        setBelowTab('quiz');
        setModuleQuizAutoLoaded(true);
        setShowFullModuleQuiz(true);
        setShowLectureQuizInTab(false);
        setTimeout(() => {
          moduleQuizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      } else if (typeof window !== 'undefined' && window.innerWidth < 1280) {
        setTimeout(() => {
          rightSidebarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    } else {
      setModuleQuizAutoLoaded(false);
    }
  }, [activeLecture, watchedLectureIds, onToggleWatchedLecture, module.lectures]);

  // Keyboard shortcuts: N = Next Lesson, P = Prev Lesson, M = Mark Completed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'n') {
        e.preventDefault();
        handleNextLesson();
      } else if (key === 'p') {
        e.preventDefault();
        handlePrevLesson();
      } else if (key === 'm' && activeLecture) {
        e.preventDefault();
        handleMarkLessonCompleted();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextLesson, handlePrevLesson, activeLecture, handleMarkLessonCompleted]);

  const scrollToBelowTab = (tab: BelowTab) => {
    setBelowTab(tab);
    setTimeout(() => {
      tabsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const activeBadge = activeLecture ? getLevelBadgeStyle(activeLecture) : null;
  const isActiveWatched = activeLecture ? watchedLectureIds.includes(activeLecture.id) : false;

  const canGoPrev =
    playlistMode === 'sequential' && currentSeqIdx >= 0
      ? Boolean(prevSequentialEntry)
      : safeLectureIdx > 0 || Boolean(prevModule);

  const canGoNext =
    playlistMode === 'sequential' && currentSeqIdx >= 0
      ? Boolean(nextSequentialEntry)
      : safeLectureIdx < totalLecturesInMod - 1 || Boolean(nextModule);

  const prevLabel =
    playlistMode === 'sequential' && prevSequentialEntry
      ? `Prev: Lec ${prevSequentialEntry.lecture.courseLecNumber}`
      : safeLectureIdx === 0 && prevModule
        ? 'Prev Module'
        : 'Prev Lesson';

  const nextLabel =
    playlistMode === 'sequential' && nextSequentialEntry
      ? `Next: Lec ${nextSequentialEntry.lecture.courseLecNumber}`
      : safeLectureIdx === totalLecturesInMod - 1 && nextModule
        ? 'Next Module'
        : 'Next Lesson';

  return (
    <div className="space-y-5">
      {/* Compact Classroom Top Breadcrumb & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
          {onBackHome && (
            <>
              <button
                onClick={onBackHome}
                className="inline-flex items-center gap-1 font-bold text-[#64748B] dark:text-slate-300 hover:text-[#08BD80] transition-colors duration-150 shrink-0"
              >
                <Home className="h-3.5 w-3.5" />
                Batch Home
              </button>
              <span className="text-slate-300 dark:text-slate-700">/</span>
            </>
          )}
          <span className="rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#047857] dark:text-emerald-300 shrink-0">
            M{String(module.moduleNumber).padStart(2, '0')}
          </span>
          <span className="font-display text-sm font-extrabold text-[#1E293B] dark:text-white truncate">
            {module.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Subtle Keyboard Shortcuts Hint Pill */}
          {activeLecture && (
            <span
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/75 px-2.5 py-1 text-[10px] font-semibold text-[#64748B] dark:text-slate-300"
              title="Keyboard shortcuts (when not typing)"
            >
              <Keyboard className="h-3 w-3 text-[#08BD80]" />
              <span>
                <kbd className="font-mono font-bold text-[#1E293B] dark:text-slate-100">P</kbd> Prev
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span>
                <kbd className="font-mono font-bold text-[#1E293B] dark:text-slate-100">N</kbd> Next
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span>
                <kbd className="font-mono font-bold text-[#1E293B] dark:text-slate-100">M</kbd> Done
              </span>
            </span>
          )}

          {/* Focus / Split View Toggle */}
          {activeLecture && (
            <button
              onClick={() => setCinemaMode((c) => !c)}
              className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold transition-colors duration-150 ${
                cinemaMode
                  ? 'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                  : 'border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-[#3C4852] dark:text-slate-200 hover:border-[#08BD80]/55'
              }`}
              title={cinemaMode ? 'Restore 2-column Split View' : 'Expand Video Player to Focus View'}
            >
              {cinemaMode ? (
                <>
                  <Columns2 className="h-3.5 w-3.5 text-[#08BD80]" />
                  Split View
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-[#08BD80]" />
                  Focus View
                </>
              )}
            </button>
          )}

          {isMastered && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#08BD80]" /> Quiz {bestScore}%
            </span>
          )}
        </div>
      </div>

      {/* Main Classroom Grid: Split View (2-col) vs Focus View (1-col with playlist underneath) */}
      <div
        className={`grid grid-cols-1 gap-4 xl:gap-5 items-start ${
          cinemaMode ? '' : 'lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]'
        }`}
      >
        {/* LEFT / PRIMARY COLUMN: VIDEO THEATRE OR SELF-STUDY BANNER + ACTIVE LESSON CARD + TABS */}
        <div className="min-w-0 space-y-4">
          {activeLecture ? (
            <>
              {/* Video Theatre Card — viewport-height capped so full video + controls fit cleanly on every laptop */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-950 shadow-md dark:shadow-[0_10px_28px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-slate-900/5 dark:ring-white/[0.04]">
                {/* Compact 16:9 Player bounded to fit cleanly above the fold */}
                <div
                  className={`relative w-full bg-slate-950 flex items-center justify-center ${
                    cinemaMode
                      ? 'aspect-video max-h-[calc(100vh-11rem)]'
                      : 'aspect-video max-h-[calc(100vh-14.5rem)]'
                  }`}
                >
                  {isPlaying ? (
                    <iframe
                      key={activeLecture.id}
                      src={`https://www.youtube-nocookie.com/embed/${activeLecture.youtubeId}?autoplay=1&rel=0`}
                      title={activeLecture.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      onClick={() => setIsPlaying(true)}
                      className="group relative flex h-full w-full items-center justify-center overflow-hidden text-left"
                    >
                      <img
                        src={`https://img.youtube.com/vi/${activeLecture.youtubeId}/hqdefault.jpg`}
                        alt={activeLecture.title}
                        className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/35" />

                      {/* Top Left Badges */}
                      <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-950/80 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur-md">
                          {typeof activeLecture.courseLecNumber === 'number'
                            ? `Lec ${activeLecture.courseLecNumber} of ${maxCourseLec}`
                            : `Lesson ${safeLectureIdx + 1} of ${totalLecturesInMod}`}
                        </span>
                        {activeBadge && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold shadow-xs ${
                              activeBadge.isProblem
                                ? 'border-amber-400/50 bg-amber-500/90 text-slate-950'
                                : 'border-emerald-400/40 bg-[#08BD80]/90 text-white'
                            }`}
                          >
                            {activeBadge.isProblem && <Calculator className="h-3 w-3" />}
                            {activeBadge.label}
                          </span>
                        )}
                      </div>

                      {/* Centered Play CTA */}
                      <div className="relative flex flex-col items-center gap-2.5">
                        <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#08BD80] text-white shadow-2xl shadow-[#08BD80]/50 ring-8 ring-white/20 transition duration-200 group-hover:scale-110 group-hover:bg-[#06A46F]">
                          <Play className="ml-1 h-7 w-7 sm:h-8 sm:w-8 fill-current" />
                        </div>
                        <span className="rounded-full bg-slate-950/75 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                          Click to Start Lesson
                        </span>
                      </div>

                      {/* Bottom Info Overlay */}
                      <div className="absolute bottom-4 left-4 right-20 hidden sm:block">
                        <div className="text-xs font-bold text-emerald-300">
                          {activeLecture.channel}
                        </div>
                        <div className="mt-0.5 line-clamp-1 font-display text-base font-extrabold text-white">
                          {activeLecture.title}
                        </div>
                      </div>

                      <span className="absolute bottom-4 right-4 rounded-lg bg-slate-950/85 px-2.5 py-1 font-mono text-xs font-bold text-white backdrop-blur-md">
                        {activeLecture.duration}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Active Lesson Details & Action Bar */}
              {activeBadge && (
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {typeof activeLecture.courseLecNumber === 'number' && (
                      <span className="rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2.5 py-1 font-mono text-xs font-extrabold text-[#047857] dark:text-emerald-300">
                        Lec {String(activeLecture.courseLecNumber).padStart(3, '0')}
                      </span>
                    )}
                    <span className="rounded-lg bg-slate-100 dark:bg-slate-800/90 px-2.5 py-1 font-mono text-xs font-bold text-[#3C4852] dark:text-slate-200">
                      M{String(module.moduleNumber).padStart(2, '0')} · {safeLectureIdx + 1}/{totalLecturesInMod}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${activeBadge.classes}`}
                    >
                      {activeBadge.isProblem && <Calculator className="h-3 w-3" />}
                      {activeBadge.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] dark:text-slate-300">
                      <UserCheck className="h-3.5 w-3.5 text-[#08BD80]" />
                      <strong className="text-[#1E293B] dark:text-slate-100">{activeLecture.channel}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                      <Clock className="h-3 w-3" />
                      {activeLecture.duration}
                    </span>
                  </div>

                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E293B] dark:text-white leading-snug">
                      {activeLecture.title}
                    </h1>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                      {activeLecture.summary}
                    </p>
                  </div>

                  {/* Covered Topics + Key Takeaways */}
                  <div className="grid gap-4 md:grid-cols-2 rounded-xl border border-slate-200/70 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/65 p-4">
                    {activeLecture.coveredSubtopics && activeLecture.coveredSubtopics.length > 0 && (
                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-400">
                          Topics Covered
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {activeLecture.coveredSubtopics.map((st) => (
                            <span
                              key={st}
                              className="rounded-md border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300"
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div
                      className={
                        activeLecture.coveredSubtopics && activeLecture.coveredSubtopics.length > 0
                          ? ''
                          : 'md:col-span-2'
                      }
                    >
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        Key Takeaways
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {activeLecture.keyTakeaways.map((tk, tIdx) => (
                          <li
                            key={tIdx}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#3C4852] dark:text-slate-200"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
                            <RichText text={tk} inline />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Classroom Action Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 dark:border-slate-800/80 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleMarkLessonCompleted}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-150 ${
                          isActiveWatched
                            ? 'border border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/15 text-[#047857] dark:text-emerald-300'
                            : 'bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/25 hover:bg-[#06A46F]'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {isActiveWatched ? 'Completed ✓' : 'Mark Lesson Completed'}
                      </button>

                      <button
                        onClick={openRightQuizPanel}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all duration-150 ${
                          rightPanelMode === 'quiz'
                            ? 'border-[#08BD80] bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300 ring-1 ring-[#08BD80]/30'
                            : activeLectureQuizPassed
                              ? 'border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5]/70 dark:bg-emerald-500/10 text-[#047857] dark:text-emerald-300 hover:border-[#08BD80]/55'
                              : 'border-emerald-200/90 dark:border-emerald-500/30 bg-white dark:bg-slate-800/90 text-[#047857] dark:text-emerald-300 hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15 hover:border-[#08BD80]/55'
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5 text-[#08BD80]" />
                        {activeLectureQuizPassed && activeLectureQuizResult
                          ? `Quiz ${activeLectureQuizResult.correct}/${activeLectureQuizResult.total} ✓`
                          : `Quick Quiz (${activeLectureQuizQuestions.length} Qs)`}
                      </button>

                      <button
                        onClick={handlePrevLesson}
                        disabled={!canGoPrev}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 px-3 py-2.5 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        {prevLabel}
                      </button>

                      <button
                        onClick={handleNextLesson}
                        disabled={!canGoNext}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 px-3 py-2.5 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {nextLabel}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={activeLecture.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 px-3 py-2 text-xs font-semibold text-[#3C4852] dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        YouTube
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      {activeLecture.playlistUrl && (
                        <a
                          href={activeLecture.playlistUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={activeLecture.playlistTitle ?? 'Full Course Playlist'}
                          className="inline-flex items-center gap-1 rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-700 dark:text-sky-300 transition-colors duration-150 hover:bg-sky-100 dark:hover:bg-sky-500/25"
                        >
                          Playlist
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}

                      <button
                        onClick={() =>
                          onAskAgent(
                            `I have a doubt in Module ${module.moduleNumber} (${module.title}) while watching "${activeLecture.title}" (${activeLecture.channel}). Give me a crisp intuition, key formulas, and exam traps to watch out for.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-[#047857] dark:text-emerald-300 transition-colors duration-150 hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
                      >
                        <MessageCircleQuestion className="h-3.5 w-3.5 text-[#08BD80]" />
                        Ask Doubt
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Graceful High-Utility Empty-Video State (Modules 10-12: Specialized Self-Study & Hands-On Track) */
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-6 sm:p-8 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-[#08BD80]/10 blur-3xl" />

              <div className="relative space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 dark:border-violet-500/35 bg-violet-50 dark:bg-violet-500/15 px-3 py-1 text-[11px] font-extrabold tracking-wide text-violet-700 dark:text-violet-300">
                    <Terminal className="h-3.5 w-3.5" />
                    SPECIALIZED SELF-STUDY &amp; HANDS-ON TRACK
                  </span>
                  <span className="rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800 px-3 py-1 text-[11px] font-bold text-[#64748B] dark:text-slate-300">
                    Module {String(module.moduleNumber).padStart(2, '0')} • {module.sections.length} Deep-Dive Notes
                  </span>
                </div>

                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E293B] dark:text-white leading-tight">
                    {module.title}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300 max-w-2xl">
                    The core sequential lectures (<strong className="text-[#1E293B] dark:text-white">Lec 1–{maxCourseLec}</strong>) conclude at Storage &amp; File Systems (<strong className="text-[#1E293B] dark:text-white">M08</strong>). Master this specialized unit directly through our annotated kernel code, structured content notes, concept quiz, and Practice Set 4.
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 pt-1">
                  <button
                    onClick={() => scrollToBelowTab('notes')}
                    className="flex items-center gap-3 rounded-2xl bg-[#08BD80] px-4 py-3.5 text-left text-white shadow-sm shadow-[#08BD80]/25 transition-all duration-150 hover:bg-[#06A46F]"
                  >
                    <BookOpen className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold">Study Deep-Dive Notes &amp; Linux Code</div>
                      <div className="text-[11px] text-emerald-100">
                        {module.sections.length} annotated sections &amp; tables below
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => scrollToBelowTab('quiz')}
                    className="flex items-center gap-3 rounded-2xl border border-sky-200/80 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-500/10 px-4 py-3.5 text-left text-sky-900 dark:text-sky-200 transition-all duration-150 hover:border-sky-400"
                  >
                    <Brain className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold">
                        Take the {module.quiz.length}-Question Concept Quiz
                      </div>
                      <div className="text-[11px] text-sky-700/80 dark:text-sky-300/80">
                        {bestScore !== undefined ? `Best score: ${bestScore}%` : 'Test exam & kernel mastery'}
                      </div>
                    </div>
                  </button>

                  {onNavigatePractice && (
                    <button
                      onClick={onNavigatePractice}
                      className="flex items-center gap-3 rounded-2xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-4 py-3.5 text-left text-amber-950 dark:text-amber-200 transition-all duration-150 hover:border-amber-400"
                    >
                      <FileText className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold">
                          Solve Practice Set 4 (Linux Kernel, Mobile OS &amp; Drivers)
                        </div>
                        <div className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                          Timed exam problems with worked solutions
                        </div>
                      </div>
                    </button>
                  )}

                  {allSequentialLectures.length > 0 && (
                    <button
                      onClick={() => {
                        setPlaylistMode('sequential');
                        setPlaylistFilter('all');
                      }}
                      className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5]/80 dark:bg-emerald-500/10 px-4 py-3.5 text-left text-[#047857] dark:text-emerald-200 transition-all duration-150 hover:border-[#08BD80]/55"
                    >
                      <ListOrdered className="h-5 w-5 shrink-0 text-[#08BD80]" />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold">
                          Switch to Sequential Lec 1–{maxCourseLec}
                        </div>
                        <div className="text-[11px] text-[#047857]/80 dark:text-emerald-300/80">
                          Browse all {allSequentialLectures.length} core lectures
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Below-Player Underline Tabs (Guaranteed Single Row at 1280px) */}
          <div ref={tabsSectionRef} className="space-y-5">
            <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 px-2.5 pt-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              {[
                {
                  id: 'notes' as const,
                  label: 'Lesson Notes',
                  icon: BookOpen,
                  badge: `${module.sections.length}`,
                },
                {
                  id: 'quiz' as const,
                  label: 'Concept Quiz',
                  icon: Brain,
                  badge: bestScore !== undefined ? `${bestScore}%` : `${module.quiz.length} Qs`,
                },
                {
                  id: 'questions' as const,
                  label: 'Exam & Interview Qs',
                  icon: Briefcase,
                  badge: `${topicExams.length + topicInterviews.length}`,
                },
                ...(module.relatedLabId
                  ? [
                      {
                        id: 'lab' as const,
                        label: 'Interactive Lab',
                        icon: FlaskConical,
                        badge: 'Sim',
                      },
                    ]
                  : []),
              ].map((tab) => {
                const Icon = tab.icon;
                const active = belowTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setBelowTab(tab.id)}
                    className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-t-xl px-3 py-2.5 text-xs font-bold transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'text-[#047857] dark:text-[#08BD80]'
                        : 'text-[#64748B] dark:text-slate-400 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 hover:text-[#1E293B] dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#08BD80]' : ''}`} />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                        active
                          ? 'bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {tab.badge}
                    </span>
                    {active && (
                      <span className="absolute bottom-0 left-2.5 right-2.5 h-[3px] rounded-t-full bg-[#08BD80]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: PER-LECTURE VISUAL SUMMARY & DIAGRAMS (+ OPTIONAL FULL MODULE NOTES) */}
            {belowTab === 'notes' && (() => {
              const lecNote = getLectureVisualNote(activeLecture?.courseLecNumber);
              const showModuleSections = !lecNote || showFullModuleNotes;

              return (
              <div className="space-y-5">
                {lecNote && activeLecture && (
                  <div className="space-y-5">
                    {/* Lecture Summary + Visual Diagram Hero Card */}
                    <article className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/35 bg-white dark:bg-slate-900/90 p-6 shadow-[0_2px_10px_rgba(8,189,128,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#08BD80] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-white">
                              LEC {String(lecNote.lecNumber).padStart(2, '0')} VISUAL NOTES
                            </span>
                            <span className="rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-bold text-[#64748B] dark:text-slate-300">
                              {activeLecture.channel} · {activeLecture.duration}
                            </span>
                          </div>
                          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E293B] dark:text-white leading-snug">
                            {lecNote.headline}
                          </h2>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onAskAgent(
                              `Explain Lecture ${lecNote.lecNumber} (${lecNote.headline}) step-by-step with an example and common exam traps.`
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-3.5 py-2 text-xs font-bold text-[#047857] dark:text-emerald-300 transition-colors duration-150 hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#08BD80]" />
                          Explain Deeper with Tutor
                        </button>
                      </div>

                      <div className="text-sm sm:text-[15px] leading-relaxed text-[#3C4852] dark:text-slate-200">
                        <RichText text={lecNote.summary} />
                      </div>

                      {/* Visual Lecture Diagram */}
                      <LectureDiagram
                        kind={lecNote.diagramKind}
                        caption={lecNote.diagramCaption}
                        highlights={lecNote.diagramHighlights}
                        lectureTitle={lecNote.headline}
                      />

                      {/* Core Concepts Breakdown Grid */}
                      <div>
                        <div className="mb-3 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          Key Concepts Covered in Lecture {String(lecNote.lecNumber).padStart(2, '0')}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {lecNote.keyConcepts.map((kc, kIdx) => (
                            <div
                              key={kIdx}
                              className="rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-slate-950/65 p-4 space-y-1.5 transition-colors duration-150 hover:border-[#08BD80]/45"
                            >
                              <div className="flex items-center gap-2">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#08BD80]/15 font-mono text-[10px] font-extrabold text-[#047857] dark:text-emerald-300">
                                  {kIdx + 1}
                                </span>
                                <h3 className="font-display text-sm font-extrabold text-[#1E293B] dark:text-white">
                                  {kc.title}
                                </h3>
                              </div>
                              <div className="text-xs sm:text-[13px] leading-relaxed text-[#3C4852] dark:text-slate-300">
                                <RichText text={kc.detail} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Formula / Worked Trace Block */}
                      {lecNote.formulaOrTrace && (
                        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5]/70 dark:bg-emerald-500/10 px-4 py-3.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                            Key Formula / Worked Trace
                          </div>
                          <pre className="mt-1.5 overflow-x-auto font-mono text-xs sm:text-[13px] font-semibold leading-relaxed text-[#1E293B] dark:text-emerald-100 whitespace-pre-wrap">
                            {lecNote.formulaOrTrace}
                          </pre>
                        </div>
                      )}

                      {/* Exam Takeaway Callout */}
                      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                          <span className="font-bold">Exam Takeaway: </span>
                          <RichText text={lecNote.examTakeaway} inline />
                        </div>
                      </div>

                      {/* Quick Action Strip: Check Understanding */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 dark:border-slate-800/80 pt-4">
                        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                          Finished reviewing Lecture {String(lecNote.lecNumber).padStart(2, '0')} notes?
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (cinemaMode) setCinemaMode(false);
                              setRightPanelMode('quiz');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#08BD80] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition-colors duration-150 hover:bg-[#06A46F]"
                          >
                            <Zap className="h-3.5 w-3.5 fill-current" />
                            Take Lecture {String(lecNote.lecNumber).padStart(2, '0')} Quick Check (3 Qs)
                          </button>
                        </div>
                      </div>
                    </article>

                    {/* Optional Collapsible Full Module Deep-Dive Reference Toggle */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-slate-900/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] px-5 py-3.5">
                      <div>
                        <div className="text-xs font-extrabold text-[#1E293B] dark:text-white">
                          Full Module {String(module.moduleNumber).padStart(2, '0')} Deep-Dive Reference Sheet
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                          Optional — expand all {module.sections.length} comprehensive module sections, code snippets &amp; comparison tables.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFullModuleNotes((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors duration-150 hover:border-[#08BD80]/55"
                      >
                        {showFullModuleNotes ? (
                          <>
                            Hide Module Reference
                            <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            View Full Module Notes ({module.sections.length})
                            <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {showModuleSections && (
                <>
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Module {String(module.moduleNumber).padStart(2, '0')} Content
                    </div>
                    <button
                      onClick={() =>
                        onAskAgent(
                          `Give me a crisp high-yield cheat sheet for "${module.title}" covering key formulas, exam traps, and top interview takeaways.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-[#047857] dark:text-emerald-300 transition-colors duration-150 hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#08BD80]" />
                      Generate Quick Cheat Sheet
                    </button>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {module.overview}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {module.syllabusCoverage.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/70 px-2.5 py-1 text-[11px] font-semibold text-[#3C4852] dark:text-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {module.sections.map((section, idx) => (
                  <section
                    key={`${module.id}-sec-${idx}`}
                    className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1E293B] dark:text-white">
                        <span className="mr-2 font-mono text-sm text-[#08BD80]">
                          {module.moduleNumber}.{idx + 1}
                        </span>
                        {section.heading}
                      </h2>
                      <button
                        onClick={() =>
                          onAskAgent(
                            `Explain "${section.heading}" from ${module.title} in simpler terms with a concrete example.`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] transition hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Clarify with Agent
                      </button>
                    </div>

                    <div className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#3C4852] dark:text-slate-300">
                      <RichText text={section.summary} />
                    </div>

                    <ul className="mt-4 space-y-2">
                      {section.keyPoints.map((pt, pIdx) => (
                        <li
                          key={pIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#3C4852] dark:text-slate-300"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#08BD80]" />
                          <RichText text={pt} inline />
                        </li>
                      ))}
                    </ul>

                    {section.formula && (
                      <div className="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5]/70 dark:bg-emerald-500/10 px-4 py-3.5">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                          Key Formula / Relation
                        </div>
                        <div className="mt-1 font-mono text-sm font-semibold text-[#1E293B] dark:text-emerald-100 whitespace-pre-wrap">
                          {section.formula}
                        </div>
                      </div>
                    )}

                    {section.comparisonTable && (
                      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="w-full border-collapse text-left text-xs sm:text-sm">
                          <thead>
                            <tr className="bg-[#F7F9FB] dark:bg-slate-800/90 text-[#1E293B] dark:text-white border-b border-slate-200 dark:border-slate-700">
                              {section.comparisonTable.headers.map((h, hIdx) => (
                                <th key={hIdx} className="px-4 py-2.5 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {section.comparisonTable.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="bg-white dark:bg-slate-900/50 hover:bg-[#F7F9FB] dark:hover:bg-slate-800/40"
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-2.5 text-[#3C4852] dark:text-slate-300 ${
                                      cIdx === 0 ? 'font-bold text-[#1E293B] dark:text-white' : ''
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {section.codeSnippet && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-[#08BD80]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                              {section.codeSnippet.language}
                            </span>
                            <span className="text-xs font-semibold text-slate-300">
                              {section.codeSnippet.title}
                            </span>
                          </div>
                          <button
                            onClick={() => copyCode(`${module.id}-${idx}`, section.codeSnippet!.code)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
                          >
                            {copiedKey === `${module.id}-${idx}` ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#08BD80]" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                          <code>{section.codeSnippet.code}</code>
                        </pre>
                      </div>
                    )}

                    {section.examTip && (
                      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                          <span className="font-bold">Exam &amp; Interview Edge: </span>
                          <RichText text={section.examTip} inline />
                        </div>
                      </div>
                    )}
                  </section>
                ))}

                {/* Prescribed Textbooks & Quiz CTA */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      EXAM Prescribed Textbook References
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {module.textbookRefs.map((ref) => (
                        <span
                          key={ref}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-[#3C4852] dark:text-slate-300"
                        >
                          {ref}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => scrollToBelowTab('quiz')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#08BD80] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition hover:bg-[#06A46F]"
                  >
                    <Brain className="h-4 w-4" />
                    Take Concept Quiz ({module.quiz.length} Qs)
                  </button>
                </div>
                </>
                )}
              </div>
              );
            })()}

            {/* TAB 2: CONCEPT MASTERY QUIZ (CURRENT LECTURE FIRST + FULL MODULE ASSESSMENT BELOW) */}
            {belowTab === 'quiz' && (
              <div className="space-y-6">
                {/* 1. Current Lecture Targeted Quick Check (3 MCQs) */}
                {activeLecture && (
                  showLectureQuizInTab ? (
                    <LectureQuickQuizPanel
                      lecture={activeLecture}
                      questions={activeLectureQuizQuestions}
                      savedResult={activeLectureQuizResult}
                      onSaveResult={onSaveLectureQuizResult}
                      onNextLesson={canGoNext ? handleNextLesson : undefined}
                      onAskAgent={onAskAgent}
                      compact={false}
                      moduleCompleted={isModuleCompleted}
                      moduleQuizCount={module.quiz.length}
                      onJumpToModuleQuiz={handleJumpToModuleQuiz}
                    />
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/90 dark:border-emerald-500/30 bg-[#ECFDF5]/60 dark:bg-emerald-500/10 px-4 py-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#08BD80] px-2.5 py-0.5 text-[11px] font-extrabold text-white shrink-0">
                          <Zap className="h-3 w-3 fill-current" />
                          {typeof activeLecture.courseLecNumber === 'number'
                            ? `Lec ${String(activeLecture.courseLecNumber).padStart(2, '0')} Quick Check`
                            : 'Practice Check'}
                        </span>
                        <span className="truncate text-xs font-bold text-[#1E293B] dark:text-slate-100">
                          {activeLecture.title} ({activeLectureQuizQuestions.length} MCQs · also open in right sidebar)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowLectureQuizInTab(true)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 dark:border-emerald-500/35 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-[#047857] dark:text-emerald-300 transition hover:border-[#08BD80]"
                      >
                        Show Here
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                )}

                {/* 2. Full Module Mastery Quiz (10–15 Qs) */}
                <div ref={moduleQuizRef} className="space-y-4 scroll-mt-20">
                  {moduleQuizAutoLoaded && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#08BD80]/60 bg-gradient-to-r from-[#ECFDF5] via-emerald-50 to-teal-50/70 dark:from-emerald-500/20 dark:via-emerald-500/12 dark:to-teal-500/10 p-4 shadow-sm shadow-[#08BD80]/10">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30">
                          <Award className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-display text-sm sm:text-base font-extrabold text-[#1E293B] dark:text-white">
                            🎉 Module {String(module.moduleNumber).padStart(2, '0')} Complete! All{' '}
                            {module.lectures.length} lectures finished
                          </div>
                          <p className="mt-0.5 text-xs sm:text-sm text-[#047857] dark:text-emerald-300 font-medium">
                            Your <strong>{module.quiz.length}-Question Module Mastery Quiz</strong> has been loaded automatically below.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Clear Section Separator Banner */}
                  <div
                    className={`rounded-2xl border p-4 sm:p-5 transition ${
                      moduleQuizAutoLoaded || isModuleCompleted
                        ? 'border-[#08BD80]/50 bg-white dark:bg-slate-900/90 ring-1 ring-[#08BD80]/20 shadow-[0_2px_12px_rgba(8,189,128,0.08)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                        : 'border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-slate-900/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
                            <Brain className="h-3.5 w-3.5" />
                            FULL MODULE ASSESSMENT · {module.quiz.length} Qs
                          </span>
                          {isModuleCompleted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#047857] dark:text-emerald-300">
                              <CheckCircle2 className="h-3 w-3 text-[#08BD80]" />
                              All {module.lectures.length} Lectures Completed
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-[#1E293B] dark:text-white">
                          Full Module Assessment (Covers All Lectures in Module{' '}
                          {String(module.moduleNumber).padStart(2, '0')})
                        </h3>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          Comprehensive {module.quiz.length}-question exam &amp; interview mastery test across every subtopic in{' '}
                          <strong className="text-[#3C4852] dark:text-slate-200">{module.title}</strong>.
                        </p>
                      </div>

                      {activeLecture && (
                        <button
                          type="button"
                          onClick={() => setShowFullModuleQuiz((v) => !v)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition hover:border-[#08BD80]"
                        >
                          {showFullModuleQuiz ? (
                            <>
                              Collapse
                              <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Expand Full Module Quiz ({module.quiz.length} Qs)
                              <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {(showFullModuleQuiz || !activeLecture) && (
                    <TopicQuizPanel
                      topicId={module.id}
                      topicTitle={module.title}
                      questions={module.quiz}
                      savedBestScore={bestScore}
                      onCompleteQuiz={onCompleteQuiz}
                      onAskAgent={onAskAgent}
                      onNextTopic={nextModule ? () => onSelectTopic(nextModule.id) : undefined}
                    />
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: TOPIC-FILTERED EXAM & INTERVIEW QS */}
            {belowTab === 'questions' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-[#08BD80]" />
                    <h3 className="font-display text-lg font-extrabold text-[#1E293B] dark:text-white">
                      College Exam Questions ({topicExams.length})
                    </h3>
                  </div>
                  {topicExams.map((eq) => {
                    const open = Boolean(expandedQIds[eq.id]);
                    return (
                      <div
                        key={eq.id}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-150 hover:border-[#08BD80]/55"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 text-xs font-bold text-[#047857] dark:text-emerald-300">
                              {eq.examType} • {eq.marks}M
                            </span>
                            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-[#64748B] dark:text-slate-300">
                              {eq.questionStyle}
                            </span>
                            <span className="rounded-md bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/30 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                              {eq.difficulty}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              onAskAgent(`Walk me step-by-step through this exam question:\n${eq.question}`)
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] hover:underline"
                          >
                            <Sparkles className="h-3.5 w-3.5" /> Ask Agent
                          </button>
                        </div>
                        <p className="mt-2.5 text-sm sm:text-base font-bold text-[#1E293B] dark:text-white whitespace-pre-line">
                          {eq.question}
                        </p>
                        <button
                          onClick={() => toggleExpand(eq.id)}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#08BD80] hover:underline"
                        >
                          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          {open
                            ? 'Hide Worked Solution & Marking Rubric'
                            : 'Reveal Worked Solution & Marking Rubric'}
                        </button>
                        {open && (
                          <div className="mt-3 space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-950/60 p-4 text-sm text-[#3C4852] dark:text-slate-300">
                            <RichText text={eq.solution} />
                            <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
                              <div className="text-xs font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-400">
                                Marking Scheme Breakdown
                              </div>
                              <ul className="mt-1.5 space-y-1 text-xs">
                                {eq.markingRubric.map((r, rIdx) => (
                                  <li key={rIdx}>• {r}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-sky-500" />
                    <h3 className="font-display text-lg font-extrabold text-[#1E293B] dark:text-white">
                      Technical Interview Questions ({topicInterviews.length})
                    </h3>
                  </div>
                  {topicInterviews.map((iq) => {
                    const open = Boolean(expandedQIds[iq.id]);
                    return (
                      <div
                        key={iq.id}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-150 hover:border-[#08BD80]/55"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                                iq.difficulty === 'Easy'
                                  ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-500/15 dark:text-emerald-300'
                                  : iq.difficulty === 'Medium'
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                              }`}
                            >
                              {iq.difficulty}
                            </span>
                            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-[#64748B] dark:text-slate-300">
                              {iq.category}
                            </span>
                            {iq.companies.slice(0, 4).map((c) => (
                              <span
                                key={c}
                                className="rounded-md border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                          <button
                            onClick={() =>
                              onAskAgent(
                                `Mock-interview me on this question and critique edge cases:\n${iq.question}`
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] hover:underline"
                          >
                            <Sparkles className="h-3.5 w-3.5" /> Practice with Agent
                          </button>
                        </div>
                        <p className="mt-2.5 text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                          {iq.question}
                        </p>
                        <button
                          onClick={() => toggleExpand(iq.id)}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#08BD80] hover:underline"
                        >
                          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          {open
                            ? 'Hide Model Answer & Follow-up Trap'
                            : 'Reveal Model Answer & Follow-up Trap'}
                        </button>
                        {open && (
                          <div className="mt-3 space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F9FB] dark:bg-slate-950/60 p-4 text-sm text-[#3C4852] dark:text-slate-300">
                            <RichText text={iq.answer} />
                            {iq.codeSnippet && (
                              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-emerald-200">
                                <code>{iq.codeSnippet}</code>
                              </pre>
                            )}
                            <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3 text-xs text-rose-900 dark:text-rose-200">
                              <strong>Follow-Up Trap: </strong>
                              {iq.followUpTrap}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: INTERACTIVE LAB CTA CARD */}
            {belowTab === 'lab' && module.relatedLabId && (
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-3 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 dark:border-violet-500/30 bg-violet-50 dark:bg-violet-500/15 px-3 py-1 text-xs font-extrabold text-violet-700 dark:text-violet-300">
                      <FlaskConical className="h-3.5 w-3.5" />
                      Hands-On Interactive OS Simulator
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-[#1E293B] dark:text-white">
                      {LAB_DESCRIPTIONS[module.relatedLabId].title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300">
                      {LAB_DESCRIPTIONS[module.relatedLabId].subtitle}
                    </p>
                    <ul className="space-y-2 pt-1">
                      {LAB_DESCRIPTIONS[module.relatedLabId].bullets.map((b, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-sm text-[#3C4852] dark:text-slate-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#08BD80]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => onOpenLab(module.relatedLabId!)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#08BD80] px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#08BD80]/25 transition hover:bg-[#06A46F]"
                  >
                    <FlaskConical className="h-4 w-4" />
                    Launch Interactive Simulator
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (OR UNDERNEATH IN FOCUS VIEW): PLAYLIST / LECTURE QUICK-QUIZ SIDEBAR */}
        <aside
          ref={rightSidebarRef}
          className={`${
            cinemaMode ? 'max-h-[75vh]' : 'lg:sticky lg:top-[4.25rem] lg:max-h-[calc(100vh-9.25rem)] max-h-[82vh]'
          } flex flex-col scroll-mt-16 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] overflow-hidden`}
        >
          {/* Top-Level Right Panel Switcher: Playlist | Lecture Quiz (3 Qs) */}
          {activeLecture && (
            <div className="shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 px-3 py-2">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
                <button
                  type="button"
                  onClick={() => setRightPanelMode('playlist')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                    rightPanelMode === 'playlist'
                      ? 'bg-white dark:bg-slate-900 text-[#1E293B] dark:text-white shadow-xs'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                  }`}
                >
                  <ListVideo className="h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
                  Playlist
                </button>
                <button
                  type="button"
                  onClick={() => setRightPanelMode('quiz')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                    rightPanelMode === 'quiz'
                      ? 'bg-[#08BD80] text-white shadow-xs'
                      : 'text-[#047857] dark:text-emerald-300 hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5 shrink-0" />
                  <span>Lecture Quiz</span>
                  <span
                    className={`rounded-full px-1.5 py-0 text-[10px] font-extrabold ${
                      rightPanelMode === 'quiz'
                        ? 'bg-white/25 text-white'
                        : activeLectureQuizPassed
                          ? 'bg-[#ECFDF5] dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300'
                          : 'bg-emerald-100/80 dark:bg-emerald-500/20 text-[#047857] dark:text-emerald-300'
                    }`}
                  >
                    {activeLectureQuizPassed && activeLectureQuizResult
                      ? `${activeLectureQuizResult.correct}/${activeLectureQuizResult.total} ✓`
                      : `${activeLectureQuizQuestions.length} Qs`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {rightPanelMode === 'quiz' && activeLecture ? (
            <LectureQuickQuizPanel
              lecture={activeLecture}
              questions={activeLectureQuizQuestions}
              savedResult={activeLectureQuizResult}
              onSaveResult={onSaveLectureQuizResult}
              onCloseToPlaylist={() => setRightPanelMode('playlist')}
              onNextLesson={canGoNext ? handleNextLesson : undefined}
              onAskAgent={onAskAgent}
              compact={true}
              moduleCompleted={isModuleCompleted}
              moduleQuizCount={module.quiz.length}
              onJumpToModuleQuiz={handleJumpToModuleQuiz}
            />
          ) : (
            <>
          {/* Dual Playlist Mode Switcher: By Module | Lec 1–111 (All) */}
          <div className="shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/65 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 p-1">
              <button
                onClick={() => setPlaylistMode('module')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                  playlistMode === 'module'
                    ? 'bg-white dark:bg-slate-900 text-[#047857] dark:text-[#08BD80] shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5 shrink-0" />
                By Module
              </button>
              <button
                onClick={() => setPlaylistMode('sequential')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                  playlistMode === 'sequential'
                    ? 'bg-white dark:bg-slate-900 text-[#047857] dark:text-[#08BD80] shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5 shrink-0" />
                Lec 1–{maxCourseLec} (All)
              </button>
            </div>

            {/* Module Switcher (visible in By Module mode) */}
            {playlistMode === 'module' && (
              <div className="flex items-center gap-1.5">
                <select
                  value={module.id}
                  onChange={(e) => onSelectTopic(e.target.value as TopicId)}
                  aria-label="Select Module"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-[#1E293B] dark:text-white outline-none transition-colors duration-150 focus:border-[#08BD80] cursor-pointer"
                >
                  {allModules.map((m) => (
                    <option
                      key={m.id}
                      value={m.id}
                      className="bg-white dark:bg-slate-900 text-[#1E293B] dark:text-white"
                    >
                      M{String(m.moduleNumber).padStart(2, '0')}: {m.shortTitle} ({m.lectures.length})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => prevModule && onSelectTopic(prevModule.id)}
                  disabled={!prevModule}
                  title="Previous Module"
                  className="rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 transition-colors duration-150 hover:border-[#08BD80]/55 disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => nextModule && onSelectTopic(nextModule.id)}
                  disabled={!nextModule}
                  title="Next Module"
                  className="rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 transition-colors duration-150 hover:border-[#08BD80]/55 disabled:opacity-35"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Progress, Search Box & 3 Filter Pills */}
          <div className="border-b border-slate-200/80 dark:border-slate-800/80 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ListVideo className="h-4 w-4 text-[#08BD80] shrink-0" />
                <h2 className="font-display text-xs font-extrabold text-[#1E293B] dark:text-white truncate">
                  {playlistMode === 'sequential'
                    ? `All Lectures (Lec 1–${maxCourseLec})`
                    : `Module ${String(module.moduleNumber).padStart(2, '0')} Playlist`}
                </h2>
              </div>
              <span className="font-mono text-xs font-extrabold text-[#047857] dark:text-emerald-400 shrink-0">
                {playlistMode === 'sequential'
                  ? `${watchedSequentialCount}/${allSequentialLectures.length}`
                  : `${watchedInTopic}/${totalLecturesInMod}`}
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[#08BD80] transition-all duration-300"
                style={{
                  width: `${playlistMode === 'sequential' ? watchedSequentialPct : watchedPct}%`,
                }}
              />
            </div>

            {/* Compact Playlist Search Box */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={playlistSearch}
                onChange={(e) => setPlaylistSearch(e.target.value)}
                placeholder="Filter lectures by # or topic..."
                className="w-full rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-950/80 py-1.5 pl-8 pr-7 text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 outline-none focus:border-[#08BD80] focus:bg-white dark:focus:bg-slate-900 transition-colors duration-150"
              />
              {playlistSearch && (
                <button
                  type="button"
                  onClick={() => setPlaylistSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* 3 Clean Filter Pills: All | Course (Lec 1–111) | Practice Sessions */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setPlaylistFilter('all')}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors duration-150 whitespace-nowrap ${
                  playlistFilter === 'all'
                    ? 'bg-[#08BD80] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setPlaylistFilter('core')}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors duration-150 whitespace-nowrap ${
                  playlistFilter === 'core'
                    ? 'bg-[#047857] text-white shadow-xs'
                    : 'border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5]/70 dark:bg-emerald-500/10 text-[#047857] dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-500/20'
                }`}
                title={`Core Course Lectures (Lec 1–${maxCourseLec})`}
              >
                Course (Lec 1–{maxCourseLec})
              </button>
              <button
                onClick={() => setPlaylistFilter('practice')}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors duration-150 whitespace-nowrap ${
                  playlistFilter === 'practice'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-500/20'
                }`}
                title="Practice & Numerical Problem-Solving Sessions"
              >
                Practice Sessions
              </button>
            </div>
          </div>

          {/* Scrollable Lesson List */}
          <div
            ref={playlistScrollRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-slate-800/80"
          >
            {playlistMode === 'sequential' ? (
              displayedGlobalPlaylist.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#64748B] dark:text-slate-400 space-y-2">
                  <p>
                    {allSequentialLectures.length === 0 && playlistFilter !== 'practice'
                      ? 'Sequential lecture numbers are not loaded yet. Use "By Module" to browse lessons.'
                      : 'No lectures matched your search or filter.'}
                  </p>
                  {playlistSearch && (
                    <button
                      onClick={() => setPlaylistSearch('')}
                      className="text-xs font-bold text-[#08BD80] hover:underline"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              ) : (
                displayedGlobalPlaylist.map((entry) => {
                  const isSelected = activeLecture?.id === entry.lecture.id;
                  const isWatched = watchedLectureIds.includes(entry.lecture.id);
                  const isProb = isPracticeLecture(entry.lecture);
                  const qRes = lectureQuizScores[entry.lecture.id];
                  const qPassed = isLectureQuizPassed(qRes);
                  const lecBadge =
                    typeof entry.lecture.courseLecNumber === 'number'
                      ? `Lec ${String(entry.lecture.courseLecNumber).padStart(3, '0')}`
                      : 'PS';

                  return (
                    <button
                      key={`${entry.topicId}-${entry.lecture.id}`}
                      data-active-lecture={isSelected ? 'true' : undefined}
                      onClick={() => handleSelectGlobalLecture(entry)}
                      className={`group flex w-full items-start gap-2.5 p-3 text-left transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[#ECFDF5] dark:bg-emerald-500/12 border-l-4 border-l-[#08BD80]'
                          : 'border-l-4 border-l-transparent hover:border-l-[#08BD80]/45 hover:bg-[#F7F9FB] dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {/* Lec 001..111 or Watched Check Badge */}
                      <div className="mt-0.5 flex flex-col items-center gap-1 shrink-0">
                        <span
                          className={`inline-flex items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-extrabold transition ${
                            isWatched
                              ? 'bg-[#08BD80] text-white'
                              : isSelected
                                ? 'bg-[#08BD80]/20 text-[#047857] dark:text-emerald-300 ring-1 ring-[#08BD80]/40'
                                : isProb
                                  ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-[#3C4852] dark:text-slate-300'
                          }`}
                        >
                          {lecBadge}
                        </span>
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-[1px] font-mono text-[9px] font-bold text-[#64748B] dark:text-slate-400">
                          M{String(entry.moduleNumber).padStart(2, '0')}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`text-xs font-bold leading-snug line-clamp-2 ${
                              isSelected
                                ? 'text-[#047857] dark:text-emerald-300'
                                : 'text-[#1E293B] dark:text-slate-100 group-hover:text-[#047857] dark:group-hover:text-emerald-300'
                            }`}
                          >
                            {entry.lecture.title}
                          </span>

                          {isWatched ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
                          ) : isSelected ? (
                            <div
                              className="mt-1 flex h-3.5 items-end gap-[2px] shrink-0"
                              title="Currently selected lesson"
                            >
                              <span className="w-[2.5px] h-full rounded-full bg-[#08BD80] animate-eq-1 origin-bottom" />
                              <span className="w-[2.5px] h-full rounded-full bg-[#08BD80] animate-eq-2 origin-bottom" />
                              <span className="w-[2.5px] h-full rounded-full bg-[#08BD80] animate-eq-3 origin-bottom" />
                            </div>
                          ) : null}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#64748B] dark:text-slate-400">
                          <span className="truncate max-w-[120px] font-medium">
                            {entry.moduleShortTitle}
                          </span>
                          <span>•</span>
                          <span className="font-mono">{entry.lecture.duration}</span>
                          {qPassed && qRes && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/35 bg-[#ECFDF5] dark:bg-emerald-500/15 px-1.5 py-0 text-[9.5px] font-extrabold text-[#047857] dark:text-emerald-300">
                              Quiz {qRes.correct}/{qRes.total} ✓
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )
            ) : totalLecturesInMod === 0 ? (
              <div className="p-6 text-center space-y-3">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Self-Study &amp; Kernel Code Module
                </div>
                <p className="text-[11px] leading-relaxed text-[#64748B] dark:text-slate-400">
                  Core video lectures (Lec 1–{maxCourseLec}) conclude at M08. Use the Notes, Quiz &amp; Practice Set 4 for this module, or switch to the full sequential playlist.
                </p>
                {allSequentialLectures.length > 0 && (
                  <button
                    onClick={() => {
                      setPlaylistMode('sequential');
                      setPlaylistFilter('all');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-3.5 py-2 text-xs font-extrabold text-[#047857] dark:text-emerald-300 hover:bg-[#08BD80] hover:text-white dark:hover:bg-[#08BD80] dark:hover:text-white transition"
                  >
                    <ListOrdered className="h-3.5 w-3.5" />
                    Browse Lec 1–{maxCourseLec}
                  </button>
                )}
              </div>
            ) : displayedModulePlaylist.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B] dark:text-slate-400 space-y-2">
                <p>No lessons matched this filter in Module {String(module.moduleNumber).padStart(2, '0')}.</p>
                <button
                  onClick={() => {
                    setPlaylistFilter('all');
                    setPlaylistSearch('');
                  }}
                  className="text-xs font-bold text-[#08BD80] hover:underline"
                >
                  Show all {totalLecturesInMod} lessons
                </button>
              </div>
            ) : (
              displayedModulePlaylist.map(({ lec, originalIndex }) => {
                const isSelected = originalIndex === safeLectureIdx;
                const isWatched = watchedLectureIds.includes(lec.id);
                const isProb = isPracticeLecture(lec);
                const qRes = lectureQuizScores[lec.id];
                const qPassed = isLectureQuizPassed(qRes);

                return (
                  <button
                    key={lec.id}
                    data-active-lecture={isSelected ? 'true' : undefined}
                    onClick={() => handleSelectModuleLecture(originalIndex)}
                    className={`group flex w-full items-start gap-2.5 p-3 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-emerald-500/12 border-l-4 border-l-[#08BD80]'
                        : 'border-l-4 border-l-transparent hover:border-l-[#08BD80]/45 hover:bg-[#F7F9FB] dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 min-w-[2.25rem] px-1 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-extrabold transition ${
                        isWatched
                          ? 'bg-[#08BD80] text-white'
                          : isSelected
                            ? 'bg-[#08BD80]/15 text-[#047857] dark:text-emerald-300 ring-1 ring-[#08BD80]/40'
                            : 'bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-slate-400 group-hover:bg-slate-200/80 dark:group-hover:bg-slate-700'
                      }`}
                    >
                      {isWatched ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : typeof lec.courseLecNumber === 'number' ? (
                        `#${lec.courseLecNumber}`
                      ) : (
                        `L${String(originalIndex + 1).padStart(2, '0')}`
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-xs font-bold leading-snug line-clamp-2 ${
                            isSelected
                              ? 'text-[#047857] dark:text-emerald-300'
                              : 'text-[#1E293B] dark:text-slate-100 group-hover:text-[#047857] dark:group-hover:text-emerald-300'
                          }`}
                        >
                          {lec.title}
                        </span>

                        {isSelected && (
                          <div
                            className="mt-1 flex h-3.5 items-end gap-[2px] shrink-0"
                            title="Currently selected lesson"
                          >
                            <span className="w-[2.5px] h-full rounded-full bg-[#08BD80] animate-eq-1 origin-bottom" />
                            <span className="w-[2.5px] h-full rounded-full bg-[#08BD80] animate-eq-2 origin-bottom" />
                            <span className="w-[2.5px] h-full rounded-full bg-[#08BD80] animate-eq-3 origin-bottom" />
                          </div>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#64748B] dark:text-slate-400">
                        <span className="truncate max-w-[125px] font-medium">{lec.channel}</span>
                        <span>•</span>
                        <span className="font-mono">{lec.duration}</span>
                        {qPassed && qRes && (
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/35 bg-[#ECFDF5] dark:bg-emerald-500/15 px-1.5 py-0 text-[9.5px] font-extrabold text-[#047857] dark:text-emerald-300">
                            Quiz {qRes.correct}/{qRes.total} ✓
                          </span>
                        )}
                        {isProb && (
                          <span className="inline-flex items-center gap-0.5 rounded border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 px-1.5 py-0 text-[9.5px] font-extrabold text-amber-700 dark:text-amber-300">
                            <Calculator className="h-2.5 w-2.5" />
                            Practice
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Playlist Footer Quick Quiz CTA */}
          <div className="shrink-0 border-t border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/65 p-3.5">
            <button
              onClick={handleJumpToModuleQuiz}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-4 py-2.5 text-xs font-extrabold text-[#047857] dark:text-emerald-300 transition-colors duration-150 hover:bg-[#08BD80] hover:text-white dark:hover:bg-[#08BD80] dark:hover:text-white"
            >
              <Brain className="h-4 w-4" />
              Attempt Module {String(module.moduleNumber).padStart(2, '0')} Quiz ({module.quiz.length} Qs)
            </button>
          </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
