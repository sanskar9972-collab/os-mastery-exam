import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  Youtube,
  Briefcase,
  GraduationCap,
  FlaskConical,
  FileText,
  X,
} from 'lucide-react';
import type {
  OsTopicModule,
  InterviewQuestion,
  CollegeExamQuestion,
  PracticeSet,
  TopicId,
} from '../types/os';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  modules: OsTopicModule[];
  interviewQuestions: InterviewQuestion[];
  examQuestions: CollegeExamQuestion[];
  practiceSets: PracticeSet[];
  onNavigateTopic: (topicId: TopicId) => void;
  onNavigateView: (view: 'dashboard' | 'vault' | 'practice' | 'labs' | 'agent') => void;
  onAskAgent: (prompt: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  modules,
  interviewQuestions,
  examQuestions,
  practiceSets,
  onNavigateTopic,
  onNavigateView,
  onAskAgent,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: Array<{
      id: string;
      kind: 'Module' | 'Lecture' | 'Interview' | 'Exam' | 'Practice' | 'Lab';
      badge?: string;
      title: string;
      subtitle: string;
      action: () => void;
    }> = [];

    if (
      q &&
      (q.includes('problem') ||
        q.includes('interview') ||
        q.includes('exam') ||
        q.includes('q&a') ||
        q.includes('vault'))
    ) {
      items.push({
        id: 'view-problems',
        kind: 'Interview',
        badge: 'PROBLEMS',
        title: `Open PROBLEMS (${interviewQuestions.length + examQuestions.length}+ Interview & Exam)`,
        subtitle: 'Browse all curated OS interview & university exam PROBLEMS with model answers',
        action: () => {
          onNavigateView('vault');
          onClose();
        },
      });
    }

    modules.forEach((m) => {
      if (
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.syllabusCoverage.some((s) => s.toLowerCase().includes(q)) ||
        m.sections.some((s) => s.heading.toLowerCase().includes(q))
      ) {
        items.push({
          id: `mod-${m.id}`,
          kind: 'Module',
          title: `Module ${String(m.moduleNumber).padStart(2, '0')}: ${m.title}`,
          subtitle: m.syllabusCoverage.slice(0, 4).join(' • '),
          action: () => {
            onNavigateTopic(m.id);
            onClose();
          },
        });
      }

      m.lectures.forEach((l) => {
        if (q && (l.title.toLowerCase().includes(q) || l.channel.toLowerCase().includes(q))) {
          items.push({
            id: `lec-${l.id}`,
            kind: 'Lecture',
            title: l.title,
            subtitle: `${l.channel} • ${m.shortTitle}`,
            action: () => {
              onNavigateTopic(m.id);
              onClose();
            },
          });
        }
      });
    });

    if (q) {
      interviewQuestions.forEach((iq) => {
        if (
          iq.question.toLowerCase().includes(q) ||
          iq.companies.some((c) => c.toLowerCase().includes(q))
        ) {
          items.push({
            id: `iq-${iq.id}`,
            kind: 'Interview',
            badge: 'PROBLEMS · Interview',
            title: iq.question,
            subtitle: `${iq.difficulty} • ${iq.companies.slice(0, 3).join(', ')}`,
            action: () => {
              onNavigateView('vault');
              onClose();
            },
          });
        }
      });

      examQuestions.forEach((eq) => {
        if (eq.question.toLowerCase().includes(q)) {
          items.push({
            id: `eq-${eq.id}`,
            kind: 'Exam',
            badge: 'PROBLEMS · Exam',
            title: eq.question,
            subtitle: `${eq.examType} (${eq.marks}M) • ${eq.questionStyle}`,
            action: () => {
              onNavigateView('vault');
              onClose();
            },
          });
        }
      });

      practiceSets.forEach((ps) => {
        if (ps.title.toLowerCase().includes(q) || ps.targetCoverage.toLowerCase().includes(q)) {
          items.push({
            id: `ps-${ps.id}`,
            kind: 'Practice',
            title: ps.title,
            subtitle: `${ps.level} • ${ps.totalMarks} marks`,
            action: () => {
              onNavigateView('practice');
              onClose();
            },
          });
        }
      });
    }

    return items.slice(0, 14);
  }, [query, modules, interviewQuestions, examQuestions, practiceSets, onNavigateTopic, onNavigateView, onClose]);

  if (!isOpen) return null;

  const iconFor = (kind: string) => {
    switch (kind) {
      case 'Module':
        return <BookOpen className="h-4 w-4 text-cyan-500" />;
      case 'Lecture':
        return <Youtube className="h-4 w-4 text-rose-500" />;
      case 'Interview':
        return <Briefcase className="h-4 w-4 text-emerald-500" />;
      case 'Exam':
        return <GraduationCap className="h-4 w-4 text-indigo-500" />;
      case 'Practice':
        return <FileText className="h-4 w-4 text-amber-500" />;
      default:
        return <FlaskConical className="h-4 w-4 text-purple-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 p-4 pt-[12vh] backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_60px_rgba(0,0,0,0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/80 dark:border-slate-800/90 px-4 py-3.5">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search OS topics, Banker's, Linux drivers, YouTube lectures, PROBLEMS..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-600 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">No direct content match for "{query}".</p>
              {query.trim() && (
                <button
                  onClick={() => {
                    onAskAgent(query.trim());
                    onClose();
                  }}
                  className="mt-3 rounded-xl bg-[#08BD80] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition-colors hover:bg-[#06A46F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/60"
                >
                  Ask OS Doubt-Clearing Agent: "{query.trim()}"
                </button>
              )}
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100/90 dark:hover:bg-slate-800/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08BD80]/50"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/70 dark:border-slate-700/70 bg-slate-100/80 dark:bg-slate-800/80">
                  {iconFor(item.kind)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {item.subtitle}
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-slate-200/70 dark:border-slate-700/70 bg-slate-100/80 dark:bg-slate-800/80 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                  {item.badge ?? item.kind}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
