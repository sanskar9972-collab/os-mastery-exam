import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  AlertCircle,
  Home,
  PlayCircle,
  Sparkles,
  Clock,
  UserCheck,
} from 'lucide-react';
import type { OsTopicModule, TopicId, YouTubeLecture } from '../types/os';
import { getLectureVisualNote } from '../data/lectureNotes';
import { LectureDiagram } from './LectureDiagram';
import { RichText } from './RichText';

export interface LectureNotesViewProps {
  module: OsTopicModule;
  allModules: OsTopicModule[];
  lectureId?: string;
  onBackToClassroom: (topicId: TopicId, lectureId?: string) => void;
  onBackHome: () => void;
  onOpenNotes: (topicId: TopicId, lectureId?: string) => void;
  onAskAgent: (prompt: string) => void;
}

interface SequentialEntry {
  topicId: TopicId;
  lecture: YouTubeLecture;
}

export const LectureNotesView: React.FC<LectureNotesViewProps> = ({
  module,
  allModules,
  lectureId,
  onBackToClassroom,
  onBackHome,
  onOpenNotes,
  onAskAgent,
}) => {
  const [showFullModuleNotes, setShowFullModuleNotes] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeLecture = useMemo(() => {
    if (module.lectures.length === 0) return undefined;
    if (lectureId) {
      const exact = module.lectures.find((l) => l.id === lectureId);
      if (exact) return exact;
    }
    return module.lectures[0];
  }, [module.lectures, lectureId]);

  const lecNote = useMemo(
    () => getLectureVisualNote(activeLecture?.courseLecNumber),
    [activeLecture?.courseLecNumber]
  );

  // Sequential Lec 1..111 entries for Prev / Next lecture note navigation
  const sequentialEntries = useMemo<SequentialEntry[]>(() => {
    const list: SequentialEntry[] = [];
    for (const m of allModules) {
      for (const l of m.lectures) {
        if (typeof l.courseLecNumber === 'number') {
          list.push({ topicId: m.id, lecture: l });
        }
      }
    }
    return list.sort(
      (a, b) => (a.lecture.courseLecNumber ?? 0) - (b.lecture.courseLecNumber ?? 0)
    );
  }, [allModules]);

  const { prevNoteTarget, nextNoteTarget } = useMemo(() => {
    if (!activeLecture) {
      const modIdx = allModules.findIndex((m) => m.id === module.id);
      const prevMod = modIdx > 0 ? allModules[modIdx - 1] : null;
      const nextMod = modIdx < allModules.length - 1 ? allModules[modIdx + 1] : null;
      return {
        prevNoteTarget: prevMod
          ? {
              topicId: prevMod.id,
              lectureId: prevMod.lectures[0]?.id,
              label: `M${String(prevMod.moduleNumber).padStart(2, '0')} Notes`,
            }
          : null,
        nextNoteTarget: nextMod
          ? {
              topicId: nextMod.id,
              lectureId: nextMod.lectures[0]?.id,
              label: `M${String(nextMod.moduleNumber).padStart(2, '0')} Notes`,
            }
          : null,
      };
    }

    if (typeof activeLecture.courseLecNumber === 'number') {
      const idx = sequentialEntries.findIndex((e) => e.lecture.id === activeLecture.id);
      const prev = idx > 0 ? sequentialEntries[idx - 1] : null;
      const next =
        idx >= 0 && idx < sequentialEntries.length - 1 ? sequentialEntries[idx + 1] : null;
      return {
        prevNoteTarget: prev
          ? {
              topicId: prev.topicId,
              lectureId: prev.lecture.id,
              label: `Lec ${prev.lecture.courseLecNumber}`,
            }
          : null,
        nextNoteTarget: next
          ? {
              topicId: next.topicId,
              lectureId: next.lecture.id,
              label: `Lec ${next.lecture.courseLecNumber}`,
            }
          : null,
      };
    }

    const idxInMod = module.lectures.findIndex((l) => l.id === activeLecture.id);
    const prevLec = idxInMod > 0 ? module.lectures[idxInMod - 1] : null;
    const nextLec =
      idxInMod >= 0 && idxInMod < module.lectures.length - 1
        ? module.lectures[idxInMod + 1]
        : null;
    return {
      prevNoteTarget: prevLec
        ? { topicId: module.id, lectureId: prevLec.id, label: 'Prev Lesson' }
        : null,
      nextNoteTarget: nextLec
        ? { topicId: module.id, lectureId: nextLec.id, label: 'Next Lesson' }
        : null,
    };
  }, [activeLecture, allModules, module, sequentialEntries]);

  const copyCode = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const showModuleSections = !lecNote || showFullModuleNotes;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Notes Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
          <button
            type="button"
            onClick={() => onBackToClassroom(module.id, activeLecture?.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#08BD80] px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition-colors hover:bg-[#06A46F] shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Classroom
          </button>

          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>

          <button
            type="button"
            onClick={onBackHome}
            className="hidden sm:inline-flex items-center gap-1 font-bold text-[#64748B] dark:text-slate-300 hover:text-[#08BD80] transition-colors shrink-0"
          >
            <Home className="h-3.5 w-3.5" />
            Batch Home
          </button>

          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>

          <span className="rounded-md bg-[#ECFDF5] dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#047857] dark:text-emerald-300 shrink-0">
            M{String(module.moduleNumber).padStart(2, '0')}
          </span>
          <span className="font-display text-sm font-extrabold text-[#1E293B] dark:text-white truncate">
            {activeLecture && typeof activeLecture.courseLecNumber === 'number'
              ? `Lec ${String(activeLecture.courseLecNumber).padStart(2, '0')} Notes`
              : `${module.shortTitle} Notes`}
          </span>
        </div>

        {/* Prev / Next Notes Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!prevNoteTarget}
            onClick={() =>
              prevNoteTarget && onOpenNotes(prevNoteTarget.topicId, prevNoteTarget.lectureId)
            }
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors hover:border-[#08BD80]/55 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{prevNoteTarget?.label ?? 'Prev'}</span>
          </button>
          <button
            type="button"
            disabled={!nextNoteTarget}
            onClick={() =>
              nextNoteTarget && onOpenNotes(nextNoteTarget.topicId, nextNoteTarget.lectureId)
            }
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors hover:border-[#08BD80]/55 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <span className="hidden sm:inline">{nextNoteTarget?.label ?? 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Per-Lecture Visual Notes & Diagram Card (for Lec 1-111) */}
      {lecNote && activeLecture && (
        <div className="space-y-5">
          <article className="rounded-3xl border border-emerald-200/80 dark:border-emerald-500/35 bg-white dark:bg-slate-900/90 p-6 sm:p-8 shadow-[0_2px_12px_rgba(8,189,128,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#08BD80] px-3 py-0.5 font-mono text-[11px] font-extrabold text-white">
                    <BookOpen className="h-3 w-3" />
                    LEC {String(lecNote.lecNumber).padStart(2, '0')} VISUAL NOTES
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-bold text-[#64748B] dark:text-slate-300">
                    <UserCheck className="h-3 w-3 text-[#08BD80]" />
                    {activeLecture.channel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-[#F7F9FB] dark:bg-slate-800/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#64748B] dark:text-slate-300">
                    <Clock className="h-3 w-3" />
                    {activeLecture.duration}
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E293B] dark:text-white leading-snug">
                  {lecNote.headline}
                </h1>
                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                  Module {String(module.moduleNumber).padStart(2, '0')} · {module.title}
                </p>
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
                Ask Doubt Agent
              </button>
            </div>

            <div className="text-sm sm:text-base leading-relaxed text-[#3C4852] dark:text-slate-200">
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
              <div className="grid gap-3.5 sm:grid-cols-2">
                {lecNote.keyConcepts.map((kc, kIdx) => (
                  <div
                    key={kIdx}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-[#F7F9FB] dark:bg-slate-950/65 p-4 space-y-1.5 transition-colors duration-150 hover:border-[#08BD80]/45"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#08BD80]/15 font-mono text-[10px] font-extrabold text-[#047857] dark:text-emerald-300">
                        {kIdx + 1}
                      </span>
                      <h2 className="font-display text-sm font-extrabold text-[#1E293B] dark:text-white">
                        {kc.title}
                      </h2>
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
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-bold">Exam Takeaway: </span>
                <RichText text={lecNote.examTakeaway} inline />
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 dark:border-slate-800/80 pt-4">
              <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Ready to return to the video lecture or test yourself?
              </span>
              <button
                type="button"
                onClick={() => onBackToClassroom(module.id, activeLecture.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#08BD80] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition-colors hover:bg-[#06A46F]"
              >
                <PlayCircle className="h-4 w-4" />
                Back to Lecture Video
              </button>
            </div>
          </article>

          {/* Optional Collapsible Full Module Deep-Dive Reference Sheet */}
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[#3C4852] dark:text-slate-200 transition-colors hover:border-[#08BD80]/55"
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

      {/* Practice Session Header (when lecture has no Lec 1-111 visual note) */}
      {!lecNote && activeLecture && (
        <div className="rounded-2xl border border-amber-200/80 dark:border-amber-500/30 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
              PRACTICE SESSION NOTES
            </span>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              {activeLecture.channel} · {activeLecture.duration}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E293B] dark:text-white">
            {activeLecture.title}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300">{activeLecture.summary}</p>
        </div>
      )}

      {/* Full Module Deep-Dive Notes */}
      {showModuleSections && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Module {String(module.moduleNumber).padStart(2, '0')} Complete Study Notes
              </div>
              <button
                type="button"
                onClick={() =>
                  onAskAgent(
                    `Give me a crisp high-yield cheat sheet for "${module.title}" covering key formulas, exam traps, and top interview takeaways.`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-[#047857] dark:text-emerald-300 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#08BD80]" />
                Generate Quick Cheat Sheet
              </button>
            </div>
            {!lecNote && !activeLecture && (
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#1E293B] dark:text-white">
                {module.title}
              </h1>
            )}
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
                  type="button"
                  onClick={() =>
                    onAskAgent(
                      `Explain "${section.heading}" from ${module.title} in simpler terms with a concrete example.`
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#047857] dark:text-[#08BD80] transition hover:bg-[#ECFDF5] dark:hover:bg-emerald-500/15"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Doubt Agent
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
                      type="button"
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

          {/* Prescribed Textbooks & Return to Classroom Quiz CTA */}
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
              type="button"
              onClick={() => onBackToClassroom(module.id, activeLecture?.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#08BD80] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#08BD80]/25 transition hover:bg-[#06A46F]"
            >
              <Brain className="h-4 w-4" />
              Back to Classroom &amp; Quiz ({module.quiz.length} Qs)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
