import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  MessageCircleQuestion,
} from 'lucide-react';
import type { AgentContext, TopicId } from './types/os';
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
import { QuestionVaultView } from './components/QuestionVaultView';
import { PracticeSetsView } from './components/PracticeSetsView';
import { OsLabsHub } from './components/labs/OsLabsHub';
import { AgentDrawer } from './components/AgentDrawer';
import { CommandPalette } from './components/CommandPalette';

type MainView = 'dashboard' | 'topic' | 'vault' | 'practice' | 'labs' | 'agent';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const allModules = useMemo(
    () => [...MODULES_PART_1, ...MODULES_PART_2].sort((a, b) => a.moduleNumber - b.moduleNumber),
    []
  );

  const totalLectures = useMemo(
    () => allModules.reduce((sum, m) => sum + m.lectures.length, 0),
    [allModules]
  );

  // Light-first Unacademy default on first visit
  const [darkMode, setDarkMode] = useState<boolean>(() => loadJson('osexam_theme_v2', false));
  const [activeView, setActiveView] = useState<MainView>('dashboard');
  const [activeTopicId, setActiveTopicId] = useState<TopicId>('os-overview-interrupts');
  const [requestedLectureId, setRequestedLectureId] = useState<string | undefined>(undefined);
  const [requestedPlaylistMode, setRequestedPlaylistMode] = useState<'module' | 'sequential' | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<'cpu' | 'banker' | 'memory' | 'disk' | 'distributed'>('cpu');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<{ text: string; id: number } | null>(null);

  // Persistent student progress
  const [lastLecture, setLastLecture] = useState<{ topicId: TopicId; lectureId: string } | null>(() =>
    loadJson<{ topicId: TopicId; lectureId: string } | null>('osexam_last_lecture', null)
  );
  const [watchedLectureIds, setWatchedLectureIds] = useState<string[]>(() =>
    loadJson('osexam_watched_lectures', [])
  );
  const [quizScores, setQuizScores] = useState<Partial<Record<TopicId, number>>>(() =>
    loadJson('osexam_quiz_scores', {})
  );
  const [lectureQuizScores, setLectureQuizScores] = useState<
    Record<string, { correct: number; total: number }>
  >(() => loadJson('osexam_lecture_quiz_scores', {}));
  const [solvedQuestionIds, setSolvedQuestionIds] = useState<string[]>(() =>
    loadJson('osexam_solved_qs', [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    loadJson('osexam_bookmarked_qs', [])
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('osexam_theme_v2', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    try {
      if (lastLecture) {
        localStorage.setItem('osexam_last_lecture', JSON.stringify(lastLecture));
      } else {
        localStorage.removeItem('osexam_last_lecture');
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
    setActiveTopicId(topicId);
    setRequestedLectureId(lectureId);
    if (!lectureId) {
      setRequestedPlaylistMode(undefined);
    }
    setActiveView('topic');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeLecture = (
    topicId: TopicId,
    lectureId: string,
    playlistMode?: 'module' | 'sequential'
  ) => {
    setActiveTopicId(topicId);
    setRequestedLectureId(lectureId);
    setRequestedPlaylistMode(playlistMode);
    setActiveView('topic');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleActiveLectureChange = useCallback((topicId: TopicId, lectureId: string) => {
    setLastLecture((prev) =>
      prev && prev.topicId === topicId && prev.lectureId === lectureId
        ? prev
        : { topicId, lectureId }
    );
  }, []);

  const handleNavigateView = (view: MainView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (labId: 'cpu' | 'banker' | 'memory' | 'disk' | 'distributed') => {
    setActiveLabId(labId);
    setActiveView('labs');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskAgent = (prompt: string) => {
    setExternalPrompt({ text: prompt, id: Date.now() });
    if (activeView !== 'agent') {
      setAgentOpen(true);
    }
  };

  const handleToggleWatchedLecture = (lectureId: string) => {
    setWatchedLectureIds((prev) =>
      prev.includes(lectureId) ? prev.filter((id) => id !== lectureId) : [...prev, lectureId]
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
      setLectureQuizScores((prev) => {
        const existing = prev[lectureId];
        if (existing && existing.total === total && existing.correct > correct) {
          return prev;
        }
        return {
          ...prev,
          [lectureId]: { correct, total },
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

  const agentContext: AgentContext = {
    activeView,
    activeTopicId: activeView === 'topic' ? activeModule?.id : undefined,
    activeTopicTitle: activeView === 'topic' ? activeModule?.title : undefined,
  };

  const masteredCount = allModules.filter((m) => (quizScores[m.id] ?? 0) >= 75).length;

  const watchedInCourse = useMemo(
    () =>
      allModules.reduce(
        (sum, m) => sum + m.lectures.filter((l) => watchedLectureIds.includes(l.id)).length,
        0
      ),
    [allModules, watchedLectureIds]
  );

  const watchedPctHeader = Math.round((watchedInCourse / Math.max(1, totalLectures)) * 100);

  const navItems: Array<{ id: MainView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Batch Home', icon: LayoutDashboard },
    { id: 'topic', label: 'Classroom', icon: PlayCircle },
    { id: 'practice', label: 'Practice Sets', icon: FileText },
    { id: 'vault', label: 'Q&A Vault', icon: Briefcase },
    { id: 'labs', label: 'OS Labs', icon: FlaskConical },
    { id: 'agent', label: 'Doubt Agent', icon: Sparkles },
  ];

  return (
    <div
      className={`min-h-screen transition-colors ${
        darkMode
          ? 'bg-unacademy-dark text-slate-100'
          : 'bg-unacademy-light text-[#1E293B]'
      }`}
    >
      {/* Unacademy-style Crisp Sticky Top Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1480px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              onClick={() => handleNavigateView('dashboard')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/30 transition group-hover:bg-[#06A46F]">
                <Cpu className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-extrabold tracking-tight text-[#1E293B] dark:text-white whitespace-nowrap">
                  OS Mastery
                </span>
                <span className="hidden sm:inline-flex items-center rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#047857] dark:text-emerald-300 whitespace-nowrap">
                  EXAM PLUS BATCH
                </span>
              </div>
            </button>
          </div>

          {/* Center: Clean Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 p-1 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigateView(item.id)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl px-2.5 xl:px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-[#047857] dark:text-[#08BD80] shadow-xs ring-1 ring-emerald-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#08BD80]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Quick Progress Pill + Search Trigger + Theme Toggle + Ask a Doubt CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleNavigateView('topic')}
              title={`${watchedInCourse} of ${totalLectures} lectures completed (${watchedPctHeader}%)`}
              className="hidden 2xl:inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-emerald-200/90 dark:border-emerald-500/30 bg-[#ECFDF5]/80 dark:bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300 transition hover:border-[#08BD80]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#08BD80]" />
              <span className="font-mono">
                {watchedInCourse} / {totalLectures}
              </span>
            </button>

            <button
              onClick={() => setCmdOpen(true)}
              className="hidden 2xl:inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-[#F7F9FB] dark:bg-slate-800/80 px-3.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 transition hover:border-[#08BD80]/60 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Search {totalLectures} lessons, PYQs...</span>
              <kbd className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>
            <button
              onClick={() => setCmdOpen(true)}
              className="inline-flex 2xl:hidden items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 transition hover:border-[#08BD80]/60"
              title="Quick search (Ctrl+K)"
              aria-label="Quick search"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 transition hover:border-[#08BD80]/60"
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
              onClick={() => setAgentOpen(true)}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-[#08BD80] px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition hover:bg-[#06A46F]"
            >
              <MessageCircleQuestion className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Ask a Doubt</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation & Curriculum Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white dark:bg-slate-900 p-5 shadow-2xl border-r border-slate-200 dark:border-slate-800"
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
      <main className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8">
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
            onOpenLab={handleOpenLab}
          />
        )}

        {activeView === 'topic' && activeModule && (
          <TopicStudyView
            module={activeModule}
            allModules={allModules}
            interviewQuestions={INTERVIEW_QUESTIONS}
            examQuestions={COLLEGE_EXAM_QUESTIONS}
            watchedLectureIds={watchedLectureIds}
            quizScores={quizScores}
            lectureQuizScores={lectureQuizScores}
            initialLectureId={requestedLectureId}
            initialPlaylistMode={requestedPlaylistMode}
            onActiveLectureChange={handleActiveLectureChange}
            onToggleWatchedLecture={handleToggleWatchedLecture}
            onCompleteQuiz={handleCompleteQuiz}
            onSaveLectureQuizResult={handleSaveLectureQuizResult}
            onSelectTopic={handleSelectTopic}
            onOpenLab={handleOpenLab}
            onNavigatePractice={() => handleNavigateView('practice')}
            onAskAgent={handleAskAgent}
            onBackHome={() => handleNavigateView('dashboard')}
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
            onAskAgent={handleAskAgent}
            onSelectTopic={handleSelectTopic}
          />
        )}

        {activeView === 'labs' && (
          <OsLabsHub initialLabId={activeLabId} onAskAgent={handleAskAgent} />
        )}

        {activeView === 'agent' && (
          <div className="h-[calc(100vh-7.5rem)]">
            <AgentDrawer
              isOpen={true}
              onClose={() => handleNavigateView('dashboard')}
              context={agentContext}
              modules={allModules}
              interviewQuestions={INTERVIEW_QUESTIONS}
              examQuestions={COLLEGE_EXAM_QUESTIONS}
              practiceSets={PRACTICE_SETS}
              externalPrompt={externalPrompt}
              onNavigateTopic={handleSelectTopic}
              embedded={true}
            />
          </div>
        )}
      </main>

      {/* Persistent Slide-Over OS Doubt-Clearing Agent */}
      {activeView !== 'agent' && (
        <AgentDrawer
          isOpen={agentOpen}
          onClose={() => setAgentOpen(false)}
          context={agentContext}
          modules={allModules}
          interviewQuestions={INTERVIEW_QUESTIONS}
          examQuestions={COLLEGE_EXAM_QUESTIONS}
          practiceSets={PRACTICE_SETS}
          externalPrompt={externalPrompt}
          onNavigateTopic={handleSelectTopic}
          embedded={false}
        />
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
