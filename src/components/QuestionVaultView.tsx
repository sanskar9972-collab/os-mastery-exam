import React, { useMemo, useState } from 'react';
import {
  Search,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Filter,
  AlertTriangle,
} from 'lucide-react';
import type {
  InterviewQuestion,
  CollegeExamQuestion,
  OsTopicModule,
  TopicId,
} from '../types/os';
import { RichText } from './RichText';

interface QuestionVaultViewProps {
  modules: OsTopicModule[];
  interviewQuestions: InterviewQuestion[];
  examQuestions: CollegeExamQuestion[];
  solvedIds: string[];
  bookmarkedIds: string[];
  onToggleSolved: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onAskAgent: (prompt: string) => void;
}

export const QuestionVaultView: React.FC<QuestionVaultViewProps> = ({
  modules,
  interviewQuestions,
  examQuestions,
  solvedIds,
  bookmarkedIds,
  onToggleSolved,
  onToggleBookmark,
  onAskAgent,
}) => {
  const [vaultTab, setVaultTab] = useState<'interview' | 'exam'>('interview');
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<TopicId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const topicMap = useMemo(() => {
    const map: Record<string, OsTopicModule> = {};
    modules.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [modules]);

  const filteredInterviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return interviewQuestions.filter((item) => {
      if (selectedTopic !== 'all' && item.topicId !== selectedTopic) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (onlyBookmarked && !bookmarkedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.companies.some((c) => c.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [interviewQuestions, search, selectedTopic, difficultyFilter, onlyBookmarked, bookmarkedIds]);

  const filteredExams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return examQuestions.filter((item) => {
      if (selectedTopic !== 'all' && item.topicId !== selectedTopic) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter && item.examType !== difficultyFilter) {
        return false;
      }
      if (onlyBookmarked && !bookmarkedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.solution.toLowerCase().includes(q) ||
        item.questionStyle.toLowerCase().includes(q) ||
        item.examType.toLowerCase().includes(q)
      );
    });
  }, [examQuestions, search, selectedTopic, difficultyFilter, onlyBookmarked, bookmarkedIds]);

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const solvedInterviewCount = interviewQuestions.filter((q) => solvedIds.includes(q.id)).length;
  const solvedExamCount = examQuestions.filter((q) => solvedIds.includes(q.id)).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-1 text-xs font-extrabold tracking-wide text-[#047857] dark:text-emerald-300">
              <Briefcase className="h-3.5 w-3.5 text-[#08BD80]" />
              PROBLEMS · INTERVIEW &amp; UNIVERSITY EXAM
            </span>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#1E293B] dark:text-white">
              {interviewQuestions.length + examQuestions.length}+ Curated OS PROBLEMS with Model Answers
            </h1>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
              Master FAANG &amp; Systems Engineering interviews alongside University EXAM Mid-Sem, End-Sem, and Kernel Lab problems.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/70 px-4 py-2.5 text-center">
              <div className="font-mono text-lg font-extrabold text-[#047857] dark:text-[#08BD80]">
                {solvedInterviewCount}/{interviewQuestions.length}
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                Interview Mastered
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/70 px-4 py-2.5 text-center">
              <div className="font-mono text-lg font-extrabold text-sky-600 dark:text-sky-400">
                {solvedExamCount}/{examQuestions.length}
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                Exam Solved
              </div>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/70 dark:border-slate-800/80 pt-4">
          <button
            onClick={() => {
              setVaultTab('interview');
              setDifficultyFilter('all');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors duration-150 ${
              vaultTab === 'interview'
                ? 'bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/25'
                : 'bg-slate-100 dark:bg-slate-800 text-[#3C4852] dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Technical Interviews ({interviewQuestions.length})
          </button>
          <button
            onClick={() => {
              setVaultTab('exam');
              setDifficultyFilter('all');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors duration-150 ${
              vaultTab === 'exam'
                ? 'bg-[#08BD80] text-white shadow-sm shadow-[#08BD80]/25'
                : 'bg-slate-100 dark:bg-slate-800 text-[#3C4852] dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            College Exams — EXAM ({examQuestions.length})
          </button>
        </div>

        {/* Filters */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                vaultTab === 'interview'
                  ? 'Search question, NVIDIA, Linux, deadlock...'
                  : 'Search numerical, Banker, inode, driver...'
              }
              className="w-full rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-950/75 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#1E293B] dark:text-white outline-none transition-colors duration-150 focus:border-[#08BD80]"
            />
          </div>

          <div className="relative flex items-center">
            <Filter className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value as TopicId | 'all')}
              className="w-full rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-950 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#1E293B] dark:text-slate-100 outline-none transition-colors duration-150 focus:border-[#08BD80]"
            >
              <option value="all" className="bg-white dark:bg-slate-900">All 12 EXAM Modules</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id} className="bg-white dark:bg-slate-900">
                  {String(m.moduleNumber).padStart(2, '0')}. {m.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm text-[#1E293B] dark:text-slate-100 outline-none transition-colors duration-150 focus:border-[#08BD80]"
          >
            <option value="all" className="bg-white dark:bg-slate-900">All Difficulties / Types</option>
            {vaultTab === 'interview' ? (
              <>
                <option value="Easy" className="bg-white dark:bg-slate-900">Easy</option>
                <option value="Medium" className="bg-white dark:bg-slate-900">Medium</option>
                <option value="Hard" className="bg-white dark:bg-slate-900">Hard</option>
              </>
            ) : (
              <>
                <option value="Mid-Sem" className="bg-white dark:bg-slate-900">Mid-Sem</option>
                <option value="End-Sem" className="bg-white dark:bg-slate-900">End-Sem</option>
                <option value="Lab / Kernel" className="bg-white dark:bg-slate-900">Lab / Kernel</option>
                <option value="Standard" className="bg-white dark:bg-slate-900">Difficulty: Standard</option>
                <option value="Tough" className="bg-white dark:bg-slate-900">Difficulty: Tough</option>
                <option value="Challenge+" className="bg-white dark:bg-slate-900">Difficulty: Challenge+</option>
              </>
            )}
          </select>

          <button
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold transition-colors duration-150 ${
              onlyBookmarked
                ? 'border-amber-400 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-950/75 text-[#3C4852] dark:text-slate-200 hover:border-[#08BD80]/55 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${onlyBookmarked ? 'fill-current' : ''}`} />
            Bookmarked Only ({bookmarkedIds.length})
          </button>
        </div>
      </div>

      {/* INTERVIEW LIST */}
      {vaultTab === 'interview' && (
        <div className="space-y-3.5">
          <p className="text-xs font-bold text-[#64748B] dark:text-slate-300">
            Showing {filteredInterviews.length} of {interviewQuestions.length} interview PROBLEMS
          </p>
          {filteredInterviews.map((iq) => {
            const isOpen = Boolean(expandedIds[iq.id]);
            const isSolved = solvedIds.includes(iq.id);
            const isBookmarked = bookmarkedIds.includes(iq.id);
            const mod = topicMap[iq.topicId];

            return (
              <div
                key={iq.id}
                className={`rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-150 ${
                  isSolved
                    ? 'border-[#08BD80]/45 bg-[#ECFDF5]/40 dark:bg-emerald-500/[0.07] dark:shadow-[inset_0_1px_0_rgba(8,189,128,0.08)] hover:border-[#08BD80]/65'
                    : 'border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-[#08BD80]/55'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        iq.difficulty === 'Easy'
                          ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-500/15 dark:text-emerald-300'
                          : iq.difficulty === 'Medium'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                      }`}
                    >
                      {iq.difficulty}
                    </span>
                    {mod && (
                      <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-[#3C4852] dark:text-slate-300">
                        M{String(mod.moduleNumber).padStart(2, '0')}: {mod.shortTitle}
                      </span>
                    )}
                    <span className="rounded-md bg-violet-50 dark:bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                      {iq.category}
                    </span>
                    {iq.companies.map((c) => (
                      <span
                        key={c}
                        className="rounded-md border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300"
                      >
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onToggleBookmark(iq.id)}
                      title="Bookmark question"
                      className={`rounded-lg p-1.5 transition ${
                        isBookmarked
                          ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-500'
                          : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => onToggleSolved(iq.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        isSolved
                          ? 'bg-[#08BD80] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isSolved ? 'Mastered' : 'Mark Done'}
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white leading-snug">
                  <RichText text={iq.question} inline />
                </h3>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => toggleExpand(iq.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08BD80] hover:underline"
                  >
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    {isOpen ? 'Hide Detailed Answer' : 'Show Model Answer, Code & Follow-Up Trap'}
                  </button>

                  <button
                    onClick={() =>
                      onAskAgent(
                        `Help me master this interview question and simulate follow-up probes:\n"${iq.question}"`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ask OS Agent
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/75 p-4 text-sm text-[#3C4852] dark:text-slate-200">
                    <RichText text={iq.answer} />

                    {iq.codeSnippet && (
                      <pre className="overflow-x-auto rounded-xl bg-slate-950 border border-slate-800/90 p-3.5 font-mono text-xs text-emerald-200">
                        <code>{iq.codeSnippet}</code>
                      </pre>
                    )}

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-rose-200/80 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Interviewer Follow-Up Trap
                        </div>
                        <div className="mt-1.5 text-xs leading-relaxed text-rose-950 dark:text-rose-100">
                          <RichText text={iq.followUpTrap} inline />
                        </div>
                      </div>
                      <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/10 p-3.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                          What Strong Answers Signal
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-[#1E293B] dark:text-emerald-100">
                          {iq.interviewerLooksFor.map((pt, i) => (
                            <li key={i}>• <RichText text={pt} inline /></li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* COLLEGE EXAM LIST */}
      {vaultTab === 'exam' && (
        <div className="space-y-3.5">
          <p className="text-xs font-bold text-[#64748B] dark:text-slate-300">
            Showing {filteredExams.length} of {examQuestions.length} university exam PROBLEMS
          </p>
          {filteredExams.map((eq) => {
            const isOpen = Boolean(expandedIds[eq.id]);
            const isSolved = solvedIds.includes(eq.id);
            const isBookmarked = bookmarkedIds.includes(eq.id);
            const mod = topicMap[eq.topicId];

            return (
              <div
                key={eq.id}
                className={`rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-150 ${
                  isSolved
                    ? 'border-[#08BD80]/45 bg-[#ECFDF5]/40 dark:bg-emerald-500/[0.07] dark:shadow-[inset_0_1px_0_rgba(8,189,128,0.08)] hover:border-[#08BD80]/65'
                    : 'border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-[#08BD80]/55'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:text-emerald-300">
                      {eq.examType} • {eq.marks} Marks
                    </span>
                    <span className="rounded-md bg-sky-50 dark:bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                      {eq.questionStyle}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        eq.difficulty === 'Standard'
                          ? 'bg-[#ECFDF5] text-[#047857] dark:bg-emerald-500/15 dark:text-emerald-300'
                          : eq.difficulty === 'Tough'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                      }`}
                    >
                      {eq.difficulty}
                    </span>
                    {mod && (
                      <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-[#3C4852] dark:text-slate-300">
                        M{String(mod.moduleNumber).padStart(2, '0')}: {mod.shortTitle}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onToggleBookmark(eq.id)}
                      className={`rounded-lg p-1.5 transition ${
                        isBookmarked
                          ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-500'
                          : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => onToggleSolved(eq.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        isSolved
                          ? 'bg-[#08BD80] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isSolved ? 'Solved' : 'Mark Solved'}
                    </button>
                  </div>
                </div>

                <div className="mt-3 font-display text-base font-extrabold text-[#1E293B] dark:text-white leading-snug">
                  <RichText text={eq.question} />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => toggleExpand(eq.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08BD80] hover:underline"
                  >
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    {isOpen ? 'Hide Step-by-Step Solution' : 'Reveal Step-by-Step Solution & Marking Rubric'}
                  </button>

                  <button
                    onClick={() =>
                      onAskAgent(
                        `Explain how to solve this ${eq.marks}-mark EXAM exam question step by step:\n"${eq.question}"`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ask OS Agent
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-3 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-[#F7F9FB] dark:bg-slate-950/75 p-4 text-sm text-[#3C4852] dark:text-slate-200">
                    <RichText text={eq.solution} />
                    <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-[#ECFDF5] dark:bg-emerald-500/10 p-3.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                        Examiner Marking Rubric ({eq.marks} Marks)
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#1E293B] dark:text-emerald-100">
                        {eq.markingRubric.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
