import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  LayoutDashboard,
  Briefcase,
  FileText,
  FlaskConical,
  Sparkles,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  CheckCircle2,
  PlayCircle,
  ExternalLink,
} from 'lucide-react';
import type { OsTopicModule, TopicId } from './types/os';
import { MODULES_PART_1 } from './data/modulesPart1';
import { MODULES_PART_2 } from './data/modulesPart2';
import { INTERVIEW_QUESTIONS, COLLEGE_EXAM_QUESTIONS } from './data/questionBank';
import {
  DRIVE_FOLDER_URL,
  DRIVE_ACCESS_STATUS,
  DRIVE_STATUS_NOTE,
  DRIVE_PAPERS,
  PRACTICE_SETS,
} from './data/driveAnalysis';
import { DashboardView } from './components/DashboardView';
import { TopicStudyView } from './components/TopicStudyView';
import { LectureNotesView } from './components/LectureNotesView';
import { QuestionVaultView } from './components/QuestionVaultView';
import { PracticeSetsView } from './components/PracticeSetsView';
import { OsLabsHub } from './components/labs/OsLabsHub';
import { DoubtAgentModal, type DoubtProvider } from './components/DoubtAgentModal';
import { CommandPalette } from './components/CommandPalette';
import { OsBootSplash } from './components/OsBootSplash';
import {
  buildRoutePath,
  parseRoute,
  pushRoute,
  type AppRoute,
  type LabId,
} from './utils/router';

type MainView = 'dashboard' | 'topic' | 'notes' | 'vault' | 'practice' | 'labs';

const THEME_STORAGE_KEY = 'osexam_theme_v3';
const LAST_LECTURE_STORAGE_KEY = 'osexam_last_lecture';
const DEFAULT_TOPIC_ID: TopicId = 'os-overview-interrupts';
const DEFAULT_LECTURE_ID = 'lec-1';

const ALL_MODULES: OsTopicModule[] = [...MODULES_PART_1, ...MODULES_PART_2].sort(
  (a, b) => a.moduleNumber - b.moduleNumber
);
const VALID_TOPIC_IDS: TopicId[] = ALL_MODULES.map((m) => m.id);

function normalizeLecId(id: string): string {
  return id.replace(/^[a-z]+-lec-(\d+)$/i, 'lec-$1');
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getDefaultLectureTarget(): { topicId: TopicId; lectureId: string } {
  const firstMod = ALL_MODULES.find((m) => m.id === DEFAULT_TOPIC_ID) ?? ALL_MODULES[0];
  const firstLec =
    firstMod?.lectures.find((l) => l.id === DEFAULT_LECTURE_ID) ?? firstMod?.lectures[0];
  return {
    topicId: firstMod?.id ?? DEFAULT_TOPIC_ID,
    lectureId: firstLec?.id ?? DEFAULT_LECTURE_ID,
  };
}

function resolveValidLastLecture(
  candidate: { topicId: TopicId; lectureId: string } | null
): { topicId: TopicId; lectureId: string } | null {
  if (!candidate || typeof candidate.lectureId !== 'string') return null;
  const mod = ALL_MODULES.find((m) => m.id === candidate.topicId);
  if (!mod) return null;
  const normalizedId = normalizeLecId(candidate.lectureId);
  const lec = mod.lectures.find((l) => l.id === normalizedId);
  if (!lec) return null;
  return { topicId: mod.id, lectureId: lec.id };
}

function resolveLectureForTopic(
  topicId: TopicId,
  lectureId?: string
): { topicId: TopicId; lectureId: string } {
  const mod = ALL_MODULES.find((m) => m.id === topicId) ?? ALL_MODULES[0];
  const normalizedLectureId = lectureId ? normalizeLecId(lectureId) : undefined;
  if (normalizedLectureId && mod.lectures.some((l) => l.id === normalizedLectureId)) {
    return { topicId: mod.id, lectureId: normalizedLectureId };
  }
  return {
    topicId: mod.id,
    lectureId: mod.lectures[0]?.id ?? DEFAULT_LECTURE_ID,
  };
}

function getPageTitle(view: MainView): string {
  switch (view) {
    case 'dashboard':
      return 'OS Mastery — Complete Operating Systems Course';
    case 'topic':
      return 'OS Mastery — Classroom';
    case 'notes':
      return 'OS Mastery — Lecture Notes';
    case 'practice':
      return 'OS Mastery — Practice Sets';
    case 'vault':
      return 'OS Mastery — PROBLEMS';
    case 'labs':
      return 'OS Mastery — OS Labs';
  }
}

export default function App() {
  const allModules = ALL_MODULES;

  const totalLectures = useMemo(
    () => allModules.reduce((sum, m) => sum + m.lectures.length, 0),
    [allModules]
  );

  // Persistent last watched lecture (loaded before initial route hydration)
  const [lastLecture, setLastLecture] = useState<{ topicId: TopicId; lectureId: string } | null>(() =>
    resolveValidLastLecture(
      loadJson<{ topicId: TopicId; lectureId: string } | null>(LAST_LECTURE_STORAGE_KEY, null)
    )
  );

  // Hydrate initial route synchronously from window.location.pathname
  const initialHydration = useMemo(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const parsed = parseRoute(pathname, VALID_TOPIC_IDS);
    const savedLast = resolveValidLastLecture(
      loadJson<{ topicId: TopicId; lectureId: string } | null>(LAST_LECTURE_STORAGE_KEY, null)
    );
    const resumeTarget = savedLast ?? getDefaultLectureTarget();

    if (parsed.view === 'topic' || parsed.view === 'notes') {
      const normalizedParsedLectureId = parsed.lectureId
        ? normalizeLecId(parsed.lectureId)
        : undefined;
      const target = parsed.topicId
        ? resolveLectureForTopic(parsed.topicId, normalizedParsedLectureId)
        : resumeTarget;
      const mod = ALL_MODULES.find((m) => m.id === target.topicId);
      const hasLectures = Boolean(mod && mod.lectures.length > 0);
      return {
        view: parsed.view as MainView,
        topicId: target.topicId,
        lectureId: hasLectures ? target.lectureId : undefined,
        paperId: undefined as string | undefined,
        setId: undefined as string | undefined,
        labId: 'cpu' as LabId,
        canonicalRoute: (hasLectures
          ? { view: parsed.view, topicId: target.topicId, lectureId: target.lectureId }
          : { view: parsed.view, topicId: target.topicId }) as AppRoute,
      };
    }

    if (parsed.view === 'practice') {
      return {
        view: 'practice' as MainView,
        topicId: resumeTarget.topicId,
        lectureId: resumeTarget.lectureId,
        paperId: parsed.paperId,
        setId: parsed.setId,
        labId: 'cpu' as LabId,
        canonicalRoute: parsed as AppRoute,
      };
    }

    if (parsed.view === 'labs') {
      return {
        view: 'labs' as MainView,
        topicId: resumeTarget.topicId,
        lectureId: resumeTarget.lectureId,
        paperId: undefined as string | undefined,
        setId: undefined as string | undefined,
        labId: parsed.labId ?? ('cpu' as LabId),
        canonicalRoute: parsed as AppRoute,
      };
    }

    return {
      view: parsed.view as MainView,
      topicId: resumeTarget.topicId,
      lectureId: resumeTarget.lectureId,
      paperId: undefined as string | undefined,
      setId: undefined as string | undefined,
      labId: 'cpu' as LabId,
      canonicalRoute: parsed as AppRoute,
    };
  }, []);

  // Dark-first default for all new visitors
  const [darkMode, setDarkMode] = useState<boolean>(() => loadJson(THEME_STORAGE_KEY, true));
  const [activeView, setActiveView] = useState<MainView>(initialHydration.view);
  const [activeTopicId, setActiveTopicId] = useState<TopicId>(initialHydration.topicId);
  const [requestedLectureId, setRequestedLectureId] = useState<string | undefined>(
    initialHydration.lectureId
  );
  const [requestedPlaylistMode, setRequestedPlaylistMode] = useState<'module' | 'sequential' | undefined>(
    undefined
  );
  const [autoPlayLecture, setAutoPlayLecture] = useState<boolean>(false);
  const [classroomKey, setClassroomKey] = useState<number>(0);
  const [activePaperId, setActivePaperId] = useState<string | undefined>(initialHydration.paperId);
  const [activeSetId, setActiveSetId] = useState<string | undefined>(initialHydration.setId);
  const [activeLabId, setActiveLabId] = useState<LabId>(initialHydration.labId);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [doubtModalOpen, setDoubtModalOpen] = useState(false);
  const [doubtPrompt, setDoubtPrompt] = useState<string>('');
  const [doubtToast, setDoubtToast] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const doubtToastTimerRef = useRef<number | null>(null);

  const activeViewRef = useRef<MainView>(activeView);
  activeViewRef.current = activeView;
  const lastLectureRef = useRef<{ topicId: TopicId; lectureId: string } | null>(lastLecture);
  lastLectureRef.current = lastLecture;
  const isPopstateSyncRef = useRef<boolean>(false);

  // Persistent student progress (auto-migrates legacy prefixed lecture IDs to 'lec-N')
  const [watchedLectureIds, setWatchedLectureIds] = useState<string[]>(() => {
    const raw = loadJson<unknown>('osexam_watched_lectures', []);
    if (!Array.isArray(raw)) return [];
    return Array.from(
      new Set(raw.filter((id): id is string => typeof id === 'string').map(normalizeLecId))
    );
  });
  const [quizScores, setQuizScores] = useState<Partial<Record<TopicId, number>>>(() =>
    loadJson('osexam_quiz_scores', {})
  );
  const [lectureQuizScores, setLectureQuizScores] = useState<
    Record<string, { correct: number; total: number }>
  >(() => {
    const raw = loadJson<Record<string, { correct: number; total: number }>>(
      'osexam_lecture_quiz_scores',
      {}
    );
    if (!raw || typeof raw !== 'object') return {};
    const migrated: Record<string, { correct: number; total: number }> = {};
    for (const [key, val] of Object.entries(raw)) {
      if (!val || typeof val.correct !== 'number' || typeof val.total !== 'number') continue;
      const normKey = normalizeLecId(key);
      const existing = migrated[normKey];
      if (!existing || val.correct > existing.correct) {
        migrated[normKey] = val;
      }
    }
    return migrated;
  });
  const [solvedQuestionIds, setSolvedQuestionIds] = useState<string[]>(() =>
    loadJson('osexam_solved_qs', [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    loadJson('osexam_bookmarked_qs', [])
  );

  // Normalize initial URL cleanly (e.g. /classroom -> /classroom/:topicId/:lectureId, /vault -> /problems, unknown -> /)
  useEffect(() => {
    const targetPath = buildRoutePath(initialHydration.canonicalRoute);
    if (window.location.pathname !== targetPath) {
      pushRoute(initialHydration.canonicalRoute, true);
    }
  }, [initialHydration]);

  // Update document.title cleanly per page
  useEffect(() => {
    document.title = getPageTitle(activeView);
  }, [activeView]);

  // Listen to Browser Back ← / Forward → (popstate)
  useEffect(() => {
    const handlePopState = () => {
      isPopstateSyncRef.current = true;
      const route = parseRoute(window.location.pathname, VALID_TOPIC_IDS);
      setMobileMenuOpen(false);
      setAutoPlayLecture(false);

      if (route.view === 'topic' || route.view === 'notes') {
        const resumeTarget =
          resolveValidLastLecture(lastLectureRef.current) ?? getDefaultLectureTarget();
        const normalizedRouteLectureId = route.lectureId
          ? normalizeLecId(route.lectureId)
          : undefined;
        const target = route.topicId
          ? resolveLectureForTopic(route.topicId, normalizedRouteLectureId)
          : resumeTarget;
        const mod = ALL_MODULES.find((m) => m.id === target.topicId);
        const hasLectures = Boolean(mod && mod.lectures.length > 0);
        setActiveTopicId(target.topicId);
        setRequestedLectureId(hasLectures ? target.lectureId : undefined);
        setRequestedPlaylistMode(undefined);
        if (route.view === 'topic') {
          setClassroomKey((k) => k + 1);
        }
        setActiveView(route.view);
      } else if (route.view === 'practice') {
        setActivePaperId(route.paperId);
        setActiveSetId(route.setId);
        setActiveView('practice');
      } else if (route.view === 'labs') {
        setActiveLabId(route.labId ?? 'cpu');
        setActiveView('labs');
      } else {
        setActiveView(route.view);
      }

      queueMicrotask(() => {
        isPopstateSyncRef.current = false;
      });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(darkMode));
    } catch {
      // storage unavailable
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      if (lastLecture) {
        localStorage.setItem(LAST_LECTURE_STORAGE_KEY, JSON.stringify(lastLecture));
      } else {
        localStorage.removeItem(LAST_LECTURE_STORAGE_KEY);
      }
    } catch {
      // storage unavailable
    }
  }, [lastLecture]);

  useEffect(() => {
    localStorage.setItem('osexam_watched_lectures', JSON.stringify(watchedLectureIds));
  }, [watchedLectureIds]);

  useEffect(() => {
    localStorage.setItem('osexam_quiz_scores', JSON.stringify(quizScores));
  }, [quizScores]);

  useEffect(() => {
    localStorage.setItem('osexam_lecture_quiz_scores', JSON.stringify(lectureQuizScores));
  }, [lectureQuizScores]);

  useEffect(() => {
    localStorage.setItem('osexam_solved_qs', JSON.stringify(solvedQuestionIds));
  }, [solvedQuestionIds]);

  useEffect(() => {
    localStorage.setItem('osexam_bookmarked_qs', JSON.stringify(bookmarkedIds));
  }, [bookmarkedIds]);

  // Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Scroll to top cleanly whenever activeView or activeTopicId changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeView, activeTopicId]);

  const activeModule = useMemo(
    () => allModules.find((m) => m.id === activeTopicId) ?? allModules[0],
    [allModules, activeTopicId]
  );

  const handleSelectTopic = (topicId: TopicId, lectureId?: string) => {
    const resolved = resolveLectureForTopic(topicId, lectureId);
    setActiveTopicId(resolved.topicId);
    setRequestedLectureId(resolved.lectureId);
    if (!lectureId) {
      setRequestedPlaylistMode(undefined);
    }
    setAutoPlayLecture(false);
    setActiveView('topic');
    setMobileMenuOpen(false);
    pushRoute({ view: 'topic', topicId: resolved.topicId, lectureId: resolved.lectureId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNotes = useCallback((topicId: TopicId, lectureId?: string) => {
    const mod = ALL_MODULES.find((m) => m.id === topicId) ?? ALL_MODULES[0];
    const hasLectures = mod.lectures.length > 0;
    const resolved = hasLectures ? resolveLectureForTopic(mod.id, lectureId) : null;
    setActiveTopicId(mod.id);
    setRequestedLectureId(resolved?.lectureId);
    setAutoPlayLecture(false);
    setActiveView('notes');
    setMobileMenuOpen(false);
    pushRoute(
      resolved
        ? { view: 'notes', topicId: mod.id, lectureId: resolved.lectureId }
        : { view: 'notes', topicId: mod.id }
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResumeLecture = (
    topicId: TopicId,
    lectureId: string,
    playlistMode?: 'module' | 'sequential'
  ) => {
    const resolved = resolveLectureForTopic(topicId, lectureId);
    setActiveTopicId(resolved.topicId);
    setRequestedLectureId(resolved.lectureId);
    setRequestedPlaylistMode(playlistMode);
    setAutoPlayLecture(true);
    setActiveView('topic');
    setMobileMenuOpen(false);
    pushRoute({ view: 'topic', topicId: resolved.topicId, lectureId: resolved.lectureId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleActiveLectureChange = useCallback((topicId: TopicId, lectureId: string) => {
    const normalizedId = normalizeLecId(lectureId);
    const nextLecture = { topicId, lectureId: normalizedId };
    try {
      localStorage.setItem(LAST_LECTURE_STORAGE_KEY, JSON.stringify(nextLecture));
    } catch {
      // storage unavailable
    }
    setLastLecture((prev) =>
      prev && prev.topicId === topicId && prev.lectureId === normalizedId ? prev : nextLecture
    );
    if (activeViewRef.current === 'topic') {
      pushRoute({ view: 'topic', topicId, lectureId: normalizedId }, isPopstateSyncRef.current);
    }
  }, []);

  const handleNavigateView = (view: MainView) => {
    setMobileMenuOpen(false);

    if (view === 'topic') {
      const target = resolveValidLastLecture(lastLecture) ?? getDefaultLectureTarget();
      setActiveTopicId(target.topicId);
      setRequestedLectureId(target.lectureId);
      setRequestedPlaylistMode(undefined);
      setAutoPlayLecture(false);
      setActiveView('topic');
      pushRoute({ view: 'topic', topicId: target.topicId, lectureId: target.lectureId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'practice') {
      setActivePaperId(undefined);
      setActiveSetId(undefined);
      setActiveView('practice');
      pushRoute({ view: 'practice' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'labs') {
      setActiveView('labs');
      pushRoute({ view: 'labs', labId: activeLabId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAutoPlayLecture(false);
    setActiveView(view);
    if (view === 'dashboard') {
      pushRoute({ view: 'dashboard' });
    } else if (view === 'vault') {
      pushRoute({ view: 'vault' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRoutePaperChange = useCallback((paperId?: string | null) => {
    const normalized = paperId || undefined;
    setActivePaperId(normalized);
    setActiveSetId(undefined);
    if (activeViewRef.current === 'practice') {
      pushRoute(normalized ? { view: 'practice', paperId: normalized } : { view: 'practice' });
    }
  }, []);

  const handleRouteSetChange = useCallback((setId?: string | null) => {
    const normalized = setId || undefined;
    setActiveSetId(normalized);
    setActivePaperId(undefined);
    if (activeViewRef.current === 'practice') {
      pushRoute(normalized ? { view: 'practice', setId: normalized } : { view: 'practice' });
    }
  }, []);

  const handleOpenLab = (labId: LabId) => {
    setActiveLabId(labId);
    setActiveView('labs');
    setMobileMenuOpen(false);
    pushRoute({ view: 'labs', labId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLabChange = useCallback((labId: LabId) => {
    setActiveLabId(labId);
    if (activeViewRef.current === 'labs') {
      pushRoute({ view: 'labs', labId });
    }
  }, []);

  const handleAskAgent = useCallback((prompt = '') => {
    setMobileMenuOpen(false);
    setDoubtPrompt(prompt);
    setDoubtModalOpen(true);
  }, []);

  const handleDoubtRedirected = useCallback((provider: DoubtProvider, copiedPrompt: boolean) => {
    if (!copiedPrompt) return;
    const msg =
      provider === 'gemini'
        ? 'Opened Gemini — your doubt is copied (press Ctrl+V to paste)'
        : 'Opened ChatGPT with your doubt ready';
    setDoubtToast(msg);
    if (doubtToastTimerRef.current) {
      window.clearTimeout(doubtToastTimerRef.current);
    }
    doubtToastTimerRef.current = window.setTimeout(() => {
      setDoubtToast(null);
    }, 3600);
  }, []);

  const handleToggleWatchedLecture = (lectureId: string) => {
    const normalizedId = normalizeLecId(lectureId);
    setWatchedLectureIds((prev) =>
      prev.includes(normalizedId) ? prev.filter((id) => id !== normalizedId) : [...prev, normalizedId]
    );
  };

  const handleCompleteQuiz = (topicId: TopicId, scorePct: number) => {
    setQuizScores((prev) => ({
      ...prev,
      [topicId]: Math.max(prev[topicId] ?? 0, scorePct),
    }));
  };

  const handleSaveLectureQuizResult = useCallback(
    (lectureId: string, correct: number, total: number) => {
      const normalizedId = normalizeLecId(lectureId);
      setLectureQuizScores((prev) => {
        const existing = prev[normalizedId];
        if (existing && existing.total === total && existing.correct > correct) {
          return prev;
        }
        return {
          ...prev,
          [normalizedId]: { correct, total },
        };
      });
    },
    []
  );

  const handleToggleSolved = (id: string) => {
    setSolvedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const masteredCount = allModules.filter((m) => (quizScores[m.id] ?? 0) >= 75).length;

  const navItems: Array<{ id: MainView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Batch Home', icon: LayoutDashboard },
    { id: 'topic', label: 'Classroom', icon: PlayCircle },
    { id: 'practice', label: 'Practice Sets', icon: FileText },
    { id: 'vault', label: 'PROBLEMS', icon: Briefcase },
    { id: 'labs', label: 'OS Labs', icon: FlaskConical },
  ];

  return (
    <div
      className={`min-h-screen overflow-x-clip transition-colors ${
        darkMode
          ? 'bg-unacademy-dark text-slate-100'
          : 'bg-unacademy-light text-[#1E293B]'
      }`}
    >
      {/* First-visit per-session Minimal OS Boot Splash */}
      <OsBootSplash />

      {/* Crisp Sticky Top Header (fluid fit across 360px -> 2560px) */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.03)] dark:shadow-[0_1px_0_rgba(255,255,255,0.04)]">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 min-w-0">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl p-1.5 text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              onClick={() => handleNavigateView('dashboard')}
              className="flex items-center gap-2 rounded-xl text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30 transition-colors group-hover:bg-[#06A46F]">
                <Cpu className="h-4.5 w-4.5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-[#1E293B] dark:text-white whitespace-nowrap">
                  OS Mastery
                </span>
                <span className="hidden xl:inline-flex items-center rounded-full border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#047857] dark:text-emerald-300 whitespace-nowrap">
                  EXAM
                </span>
              </div>
            </button>
          </div>

          {/* Center: Clean Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 bg-slate-100/80 dark:bg-slate-900/75 p-1 shrink-0 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                activeView === item.id || (activeView === 'notes' && item.id === 'topic');
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigateView(item.id)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50 ${
                    active
                      ? 'bg-white dark:bg-slate-800/95 text-[#047857] dark:text-[#08BD80] shadow-xs ring-1 ring-emerald-500/25 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#08BD80]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Compact Search Trigger + Theme Toggle + Ask a Doubt CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden xl:inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-slate-900/85 px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 transition-all duration-150 hover:border-[#08BD80]/55 hover:text-slate-700 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
              title={`Search all ${totalLectures} lessons, numericals, and PYQs (Ctrl+K)`}
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Search</span>
              <kbd className="rounded border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 px-1 py-0.2 font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>
            <button
              onClick={() => setCmdOpen(true)}
              className="inline-flex xl:hidden items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-2 text-slate-600 dark:text-slate-300 transition-all duration-150 hover:border-[#08BD80]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
              title="Quick search (Ctrl+K)"
              aria-label="Quick search"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/85 p-2 text-slate-600 dark:text-slate-300 transition-all duration-150 hover:border-[#08BD80]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle light/dark theme"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            <button
              onClick={() => handleAskAgent('')}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-[#08BD80] px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition-all duration-150 hover:bg-[#06A46F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0B1120]"
              title="Open Doubt Agent (Gemini or ChatGPT)"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Doubt Agent</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-85 hidden sm:inline" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation & Curriculum Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-xl p-5 shadow-2xl border-r border-slate-200/80 dark:border-slate-800/90"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#08BD80] text-white">
                  <Cpu className="h-4 w-4" />
                </div>
                <span className="font-display text-sm font-extrabold text-[#1E293B] dark:text-white">
                  EXAM Plus Batch
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pb-4 border-b border-slate-200 dark:border-slate-800">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigateView(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-[#08BD80] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
              <button
                onClick={() => handleAskAgent('')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 text-xs font-bold text-[#047857] dark:text-emerald-300 transition hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
                <span className="truncate">Doubt Agent</span>
              </button>
            </div>

            <div className="mt-4 mb-2.5 flex items-center justify-between px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Course Modules (12)
              </span>
              <span className="font-mono text-[11px] font-bold text-[#047857] dark:text-emerald-400">
                {masteredCount}/12 Mastered
              </span>
            </div>

            <div className="space-y-1">
              {allModules.map((mod) => {
                const isSelected = activeView === 'topic' && activeTopicId === mod.id;
                const score = quizScores[mod.id];
                const mastered = score !== undefined && score >= 75;
                return (
                  <button
                    key={mod.id}
                    onClick={() => handleSelectTopic(mod.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'bg-[#ECFDF5] dark:bg-emerald-500/15 font-bold text-[#047857] dark:text-emerald-300 ring-1 ring-[#08BD80]/35'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold ${
                        mastered
                          ? 'bg-[#08BD80]/20 text-[#047857] dark:text-emerald-300'
                          : isSelected
                            ? 'bg-[#08BD80] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {mastered ? <CheckCircle2 className="h-3.5 w-3.5" /> : String(mod.moduleNumber).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{mod.shortTitle}</div>
                      <div className="text-[10px] font-normal text-slate-400">
                        {mod.lectures.length} lessons
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* Main Airy Unacademy Content Container */}
      <main
        className={`mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-6 ${
          activeView === 'topic' ? 'py-3.5' : 'py-5'
        }`}
      >
        {activeView === 'dashboard' && (
          <DashboardView
            modules={allModules}
            watchedLectureIds={watchedLectureIds}
            quizScores={quizScores}
            solvedQuestionCount={solvedQuestionIds.length}
            totalInterviewCount={INTERVIEW_QUESTIONS.length}
            totalExamCount={COLLEGE_EXAM_QUESTIONS.length}
            practiceSetCount={PRACTICE_SETS.length}
            lastLecture={lastLecture}
            onResumeLecture={handleResumeLecture}
            onSelectTopic={handleSelectTopic}
            onNavigateView={(v) => handleNavigateView(v)}
            onOpenDoubtAgent={() => handleAskAgent('')}
            onOpenLab={handleOpenLab}
          />
        )}

        {activeView === 'topic' && activeModule && (
          <TopicStudyView
            key={classroomKey}
            module={activeModule}
            allModules={allModules}
            interviewQuestions={INTERVIEW_QUESTIONS}
            examQuestions={COLLEGE_EXAM_QUESTIONS}
            watchedLectureIds={watchedLectureIds}
            quizScores={quizScores}
            lectureQuizScores={lectureQuizScores}
            initialLectureId={requestedLectureId}
            initialPlaylistMode={requestedPlaylistMode}
            autoPlayOnInit={autoPlayLecture}
            onActiveLectureChange={handleActiveLectureChange}
            onToggleWatchedLecture={handleToggleWatchedLecture}
            onCompleteQuiz={handleCompleteQuiz}
            onSaveLectureQuizResult={handleSaveLectureQuizResult}
            onSelectTopic={handleSelectTopic}
            onOpenNotes={handleOpenNotes}
            onOpenLab={handleOpenLab}
            onNavigatePractice={() => handleNavigateView('practice')}
            onAskAgent={handleAskAgent}
            onBackHome={() => handleNavigateView('dashboard')}
          />
        )}

        {activeView === 'notes' && activeModule && (
          <LectureNotesView
            module={activeModule}
            allModules={allModules}
            lectureId={requestedLectureId}
            onBackToClassroom={handleSelectTopic}
            onBackHome={() => handleNavigateView('dashboard')}
            onOpenNotes={handleOpenNotes}
            onAskAgent={handleAskAgent}
          />
        )}

        {activeView === 'vault' && (
          <QuestionVaultView
            modules={allModules}
            interviewQuestions={INTERVIEW_QUESTIONS}
            examQuestions={COLLEGE_EXAM_QUESTIONS}
            solvedIds={solvedQuestionIds}
            bookmarkedIds={bookmarkedIds}
            onToggleSolved={handleToggleSolved}
            onToggleBookmark={handleToggleBookmark}
            onAskAgent={handleAskAgent}
          />
        )}

        {activeView === 'practice' && (
          <PracticeSetsView
            driveFolderUrl={DRIVE_FOLDER_URL}
            driveAccessStatus={DRIVE_ACCESS_STATUS}
            driveStatusNote={DRIVE_STATUS_NOTE}
            drivePapers={DRIVE_PAPERS}
            practiceSets={PRACTICE_SETS}
            modules={allModules}
            routePaperId={activePaperId}
            routeSetId={activeSetId}
            onRoutePaperChange={handleRoutePaperChange}
            onRouteSetChange={handleRouteSetChange}
            onAskAgent={handleAskAgent}
            onSelectTopic={handleSelectTopic}
          />
        )}

        {activeView === 'labs' && (
          <OsLabsHub
            initialLabId={activeLabId}
            onLabChange={handleLabChange}
            onAskAgent={handleAskAgent}
          />
        )}
      </main>

      {/* Doubt Agent Redirect Chooser Modal (Gemini or ChatGPT) */}
      <DoubtAgentModal
        isOpen={doubtModalOpen}
        initialPrompt={doubtPrompt}
        onClose={() => setDoubtModalOpen(false)}
        onRedirected={handleDoubtRedirected}
      />

      {/* Brief Clipboard Confirmation Toast */}
      {doubtToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-emerald-200 shadow-xl backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
          <span>{doubtToast}</span>
        </div>
      )}

      {/* Command Palette */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        modules={allModules}
        interviewQuestions={INTERVIEW_QUESTIONS}
        examQuestions={COLLEGE_EXAM_QUESTIONS}
        practiceSets={PRACTICE_SETS}
        onNavigateTopic={handleSelectTopic}
        onNavigateView={handleNavigateView}
        onAskAgent={handleAskAgent}
      />
    </div>
  );
}
