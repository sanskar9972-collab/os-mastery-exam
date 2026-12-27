import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Settings,
  KeyRound,
  Trash2,
  Copy,
  Check,
  BookOpen,
  Cpu,
  AlertCircle,
  Loader2,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import type {
  AgentContext,
  AgentMessage,
  CollegeExamQuestion,
  InterviewQuestion,
  OsTopicModule,
  PracticeSet,
  TopicId,
} from '../types/os';
import {
  generateBuiltInAgentReply,
  generateGeminiAgentReply,
} from '../utils/osAgentEngine';

const GEMINI_STORAGE_KEY = 'osexam_gemini_key';
const AGENT_MESSAGES_STORAGE_KEY = 'osexam_agent_messages';
const MAX_PERSISTED_MESSAGES = 40;

function createWelcomeMessage(): AgentMessage {
  return {
    id: 'welcome-msg',
    role: 'assistant',
    mode: 'builtin',
    timestamp: Date.now(),
    content: [
      '## Welcome to Your EXAM Operating Systems AI Tutor!',
      'Ask any doubt — I run **Built-in OS Expert Mode** instantly (zero setup, 100% offline-capable) with live numerical solvers & full course content & Lec 1–111 indexing, or switch to **Live Gemini 3.5 Flash-Lite** via the gear icon.',
      '',
      '- **Live Solvers:** TLB/Demand-Paging EAT math, FIFO/LRU/Optimal page replacement traces, `fork()` trees, and Virtual Address bit-splits.',
      '- **Exam & Interview Coaching:** Ask *"summarize this topic"*, *"key formulas"*, or *"interview traps here"* anytime!',
    ].join('\n'),
    suggestedPrompts: [
      'Compute EAT: 92% TLB hit, 10ns TLB, 100ns memory access',
      'Trace FIFO, LRU, Optimal for 7 0 1 2 0 3 0 4 with 3 frames',
      "Why can't we use mutex inside a Linux ISR?",
    ],
  };
}

function loadPersistedMessages(): AgentMessage[] {
  try {
    const raw = window.localStorage.getItem(AGENT_MESSAGES_STORAGE_KEY);
    if (!raw) return [createWelcomeMessage()];
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (m) =>
          m &&
          typeof m === 'object' &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string'
      )
    ) {
      return (parsed as AgentMessage[]).slice(-MAX_PERSISTED_MESSAGES);
    }
    return [createWelcomeMessage()];
  } catch {
    return [createWelcomeMessage()];
  }
}

export interface AgentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  context: AgentContext;
  modules: OsTopicModule[];
  interviewQuestions: InterviewQuestion[];
  examQuestions: CollegeExamQuestion[];
  practiceSets: PracticeSet[];
  externalPrompt?: { text: string; id: number } | null;
  onNavigateTopic: (topicId: TopicId) => void;
  embedded?: boolean;
}

// ============================================================
// ZERO-DEPENDENCY MARKDOWN RENDERER (TABLES, CODE COPY, LINKS)
// ============================================================

const CodeBlock: React.FC<{ language: string; code: string }> = ({
  language,
  code,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800/90 border-b border-slate-700 text-[10px] font-mono text-slate-300">
        <span className="uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" /> Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" /> Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11.5px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches: [label](url), `code`, **bold**, *italic*
  const tokenRegex =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      // Markdown link
      nodes.push(
        <a
          key={`lnk-${keyIdx++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-indigo-600 dark:text-indigo-400 underline decoration-indigo-300 dark:decoration-indigo-700 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium"
        >
          {match[2]}
          <ExternalLink className="w-3 h-3 inline shrink-0" />
        </a>
      );
    } else if (match[4] !== undefined) {
      // Inline code
      nodes.push(
        <code
          key={`cd-${keyIdx++}`}
          className="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-mono text-[11.5px]"
        >
          {match[4]}
        </code>
      );
    } else if (match[5] !== undefined) {
      // Bold
      nodes.push(
        <strong
          key={`bd-${keyIdx++}`}
          className="font-bold text-slate-900 dark:text-white"
        >
          {renderInlineMarkdown(match[5])}
        </strong>
      );
    } else if (match[6] !== undefined) {
      // Italic
      nodes.push(
        <em key={`it-${keyIdx++}`} className="italic">
          {match[6]}
        </em>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  const blocks = useMemo(() => {
    const result: Array<
      | { type: 'code'; lang: string; code: string }
      | { type: 'markdown'; text: string }
    > = [];
    const fenceRe = /```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = fenceRe.exec(content)) !== null) {
      if (m.index > last) {
        result.push({ type: 'markdown', text: content.slice(last, m.index) });
      }
      result.push({
        type: 'code',
        lang: m[1] || 'text',
        code: m[2].replace(/\n$/, ''),
      });
      last = fenceRe.lastIndex;
    }
    if (last < content.length) {
      result.push({ type: 'markdown', text: content.slice(last) });
    }
    return result;
  }, [content]);

  const renderMarkdownSegment = (text: string, blockIdx: number) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const headingClass =
          level === 1
            ? 'text-base font-extrabold text-slate-900 dark:text-white mt-3 mb-1.5'
            : level === 2
            ? 'text-sm font-bold text-slate-900 dark:text-white mt-3 mb-1.5'
            : 'text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300 mt-3 mb-1';
        elements.push(
          <div key={`h-${blockIdx}-${i}`} className={headingClass}>
            {renderInlineMarkdown(hMatch[2])}
          </div>
        );
        i++;
        continue;
      }

      // Table detection: line with | followed by separator row | --- |
      if (
        trimmed.startsWith('|') &&
        i + 1 < lines.length &&
        /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(lines[i + 1].trim())
      ) {
        const parseCells = (row: string) =>
          row
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim());

        const headers = parseCells(lines[i]);
        i += 2; // skip header & divider
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseCells(lines[i]));
          i++;
        }

        elements.push(
          <div
            key={`tbl-${blockIdx}-${i}`}
            className="my-2.5 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700"
          >
            <table className="w-full text-[11.5px] border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  {headers.map((h, hi) => (
                    <th
                      key={hi}
                      className="py-1.5 px-2.5 text-left font-semibold border-b border-slate-200 dark:border-slate-700"
                    >
                      {renderInlineMarkdown(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900/60">
                {rows.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((cell, ci) => (
                      <td
                        key={ci}
                        className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300 align-top"
                      >
                        {renderInlineMarkdown(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(lines[i].trim().slice(2));
          i++;
        }
        elements.push(
          <blockquote
            key={`bq-${blockIdx}-${i}`}
            className="my-2 pl-3 py-1.5 pr-2 border-l-3 border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 rounded-r-lg text-xs text-slate-700 dark:text-slate-200"
          >
            {renderInlineMarkdown(quoteLines.join(' '))}
          </blockquote>
        );
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
          i++;
        }
        elements.push(
          <ul
            key={`ul-${blockIdx}-${i}`}
            className="my-1.5 pl-4 space-y-1 list-disc text-xs text-slate-700 dark:text-slate-200"
          >
            {items.map((it, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInlineMarkdown(it)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i++;
        }
        elements.push(
          <ol
            key={`ol-${blockIdx}-${i}`}
            className="my-1.5 pl-4 space-y-1 list-decimal text-xs text-slate-700 dark:text-slate-200"
          >
            {items.map((it, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInlineMarkdown(it)}
              </li>
            ))}
          </ol>
        );
        continue;
      }

      // Regular paragraph
      elements.push(
        <p
          key={`p-${blockIdx}-${i}`}
          className="my-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
        >
          {renderInlineMarkdown(trimmed)}
        </p>
      );
      i++;
    }

    return elements;
  };

  return (
    <div>
      {blocks.map((b, idx) =>
        b.type === 'code' ? (
          <CodeBlock key={`blk-${idx}`} language={b.lang} code={b.code} />
        ) : (
          <React.Fragment key={`blk-${idx}`}>
            {renderMarkdownSegment(b.text, idx)}
          </React.Fragment>
        )
      )}
    </div>
  );
};

// ============================================================
// MAIN AGENT DRAWER / EMBEDDED AI TUTOR WORKSPACE
// ============================================================

const STARTER_PROMPTS = [
  'Compute EAT: 92% TLB hit, 10ns TLB, 100ns memory access',
  'Trace FIFO, LRU, Optimal for 7 0 1 2 0 3 0 4 with 3 frames',
  'Trace fork() && fork() || fork() step-by-step',
  "Why can't we use mutex inside a Linux ISR?",
  'Calculate page table size for 32-bit virtual address and 4KB page size',
  'Compare Bully vs Ring election and Lamport vs Vector Clocks',
];

export const AgentDrawer: React.FC<AgentDrawerProps> = ({
  isOpen,
  onClose,
  context,
  modules,
  interviewQuestions,
  examQuestions,
  practiceSets,
  externalPrompt,
  onNavigateTopic,
  embedded = false,
}) => {
  const [messages, setMessages] = useState<AgentMessage[]>(loadPersistedMessages);

  useEffect(() => {
    try {
      if (messages.length <= 1 && messages[0]?.id === 'welcome-msg') {
        window.localStorage.removeItem(AGENT_MESSAGES_STORAGE_KEY);
      } else {
        const capped = messages.slice(-MAX_PERSISTED_MESSAGES);
        window.localStorage.setItem(AGENT_MESSAGES_STORAGE_KEY, JSON.stringify(capped));
      }
    } catch {
      // storage unavailable
    }
  }, [messages]);

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Settings / Mode State
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [mode, setMode] = useState<'builtin' | 'gemini'>('builtin');
  const [savedApiKey, setSavedApiKey] = useState<string>(() => {
    try {
      return window.localStorage.getItem(GEMINI_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [apiKeyDraft, setApiKeyDraft] = useState<string>(savedApiKey);

  const lastPromptIdRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const knowledgeSummary = useMemo(() => {
    const activeMod = context.activeTopicId
      ? modules.find((m) => m.id === context.activeTopicId)
      : null;
    const modList = modules
      .map(
        (m) =>
          `M${m.moduleNumber} (${m.id}): ${m.title} — ${m.syllabusCoverage.join(', ')}`
      )
      .join('\n');
    if (!activeMod) return modList;
    const activeDetail = [
      `\nACTIVE MODULE DETAILS (${activeMod.title}):`,
      activeMod.overview,
      ...activeMod.sections.map(
        (s) =>
          `- ${s.heading}: ${s.summary}${s.formula ? ` [Formula: ${s.formula}]` : ''}${
            s.examTip ? ` [Exam Tip: ${s.examTip}]` : ''
          }`
      ),
      ...activeMod.lectures.slice(0, 20).map(
        (l) => `- ${l.title} (${l.duration}): ${l.summary}`
      ),
    ].join('\n');
    const lecCatalog = modules
      .flatMap((m) =>
        m.lectures
          .filter((l) => typeof l.courseLecNumber === 'number')
          .map((l) => `L${l.courseLecNumber}: ${l.title.replace(/^Lec\s*\d+\s*·\s*/i, '')} [M${m.moduleNumber}]`)
      )
      .sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10))
      .join(' | ');
    return `${modList}\n${activeDetail}\n\nCourse Lecture 1–111 Index:\n${lecCatalog}`;
  }, [modules, context.activeTopicId]);

  const submitQuery = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    setErrorBanner(null);
    const userMsg: AgentMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const historySnapshot = [...messages, userMsg];
    setMessages(historySnapshot);
    setInput('');

    if (mode === 'gemini' && savedApiKey.trim()) {
      setIsLoading(true);
      try {
        const replyText = await generateGeminiAgentReply(
          savedApiKey,
          text,
          messages,
          knowledgeSummary,
          context
        );
        // Also run built-in lightweight topic lookup to provide clickable relatedTopicIds
        const builtinAux = generateBuiltInAgentReply(
          text,
          { modules, interviewQuestions, examQuestions, practiceSets },
          context
        );
        const aiMsg: AgentMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: 'gemini',
          content: replyText,
          timestamp: Date.now(),
          relatedTopicIds: builtinAux.relatedTopicIds,
          suggestedPrompts: builtinAux.suggestedPrompts,
        };
        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        const errMsg =
          err instanceof Error ? err.message : 'Gemini API call failed.';
        setErrorBanner(errMsg);
        // Fallback smoothly to Built-in OS Expert so the student still gets an immediate answer!
        const fallback = generateBuiltInAgentReply(
          text,
          { modules, interviewQuestions, examQuestions, practiceSets },
          context
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `a-fb-${Date.now()}`,
            role: 'assistant',
            mode: 'builtin',
            content: `*Fell back to Built-in OS Expert Mode due to Gemini API error.*\n\n${fallback.content}`,
            timestamp: Date.now(),
            relatedTopicIds: fallback.relatedTopicIds,
            suggestedPrompts: fallback.suggestedPrompts,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Built-in OS Expert Mode (instant)
    const reply = generateBuiltInAgentReply(
      text,
      { modules, interviewQuestions, examQuestions, practiceSets },
      context
    );
    const assistantMsg: AgentMessage = {
      id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'assistant',
      mode: 'builtin',
      content: reply.content,
      timestamp: Date.now(),
      relatedTopicIds: reply.relatedTopicIds,
      suggestedPrompts: reply.suggestedPrompts,
    };
    setMessages((prev) => [...prev, assistantMsg]);
  };

  // Handle external prompt triggers (e.g. "Ask OS Tutor" buttons across labs/topics)
  useEffect(() => {
    if (
      externalPrompt &&
      externalPrompt.text.trim() &&
      externalPrompt.id !== lastPromptIdRef.current
    ) {
      lastPromptIdRef.current = externalPrompt.id;
      void submitQuery(externalPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Close drawer on Escape key
  useEffect(() => {
    if (embedded || !isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [embedded, isOpen, onClose]);

  const handleSaveApiKey = () => {
    const cleaned = apiKeyDraft.trim();
    try {
      if (cleaned) {
        window.localStorage.setItem(GEMINI_STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(GEMINI_STORAGE_KEY);
      }
    } catch {
      // storage unavailable
    }
    setSavedApiKey(cleaned);
    if (cleaned) setMode('gemini');
    else setMode('builtin');
    setErrorBanner(null);
  };

  const handleClearApiKey = () => {
    try {
      window.localStorage.removeItem(GEMINI_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSavedApiKey('');
    setApiKeyDraft('');
    setMode('builtin');
    setErrorBanner(null);
  };

  const clearChat = () => {
    setErrorBanner(null);
    try {
      window.localStorage.removeItem(AGENT_MESSAGES_STORAGE_KEY);
    } catch {
      // ignore
    }
    setMessages([createWelcomeMessage()]);
  };

  const topicTitleMap = useMemo(() => {
    const map = new Map<TopicId, string>();
    modules.forEach((m) => map.set(m.id, `M${m.moduleNumber}: ${m.shortTitle}`));
    return map;
  }, [modules]);

  const contextQuickPrompts = useMemo(() => {
    if (context.activeTopicTitle) {
      return [
        `Summarize ${context.activeTopicTitle}`,
        `Key formulas in ${context.activeTopicTitle}`,
        `Top interview traps here`,
        ...STARTER_PROMPTS.slice(0, 2),
      ];
    }
    return STARTER_PROMPTS.slice(0, 4);
  }, [context.activeTopicTitle]);

  const panelBody = (
    <div
      className={`flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 ${
        embedded
          ? 'h-full min-h-[500px] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden'
          : 'h-full w-full shadow-2xl border-l border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/95 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                EXAM OS Doubt-Clearing Tutor
              </h2>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  mode === 'gemini' && savedApiKey
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                }`}
              >
                {mode === 'gemini' && savedApiKey
                  ? 'Gemini 3.5 Flash-Lite'
                  : 'Built-in Expert'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Context:{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {context.activeTopicTitle || context.activeView || 'OS Platform'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className={`p-2 rounded-xl transition-colors ${
              showSettings
                ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                : 'text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
            title="AI Engine & Gemini API Key Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={clearChat}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            title="Reset conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {!embedded && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              title="Close OS Tutor (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Engine & Gemini API Settings Panel */}
      {showSettings && (
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-indigo-50/50 dark:bg-slate-800/70 space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Tutor Engine Mode
            </span>
            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setMode('builtin')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  mode === 'builtin'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Built-in Expert
              </button>
              <button
                type="button"
                onClick={() => setMode('gemini')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  mode === 'gemini'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Live Gemini API
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gemini-api-key"
              className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1"
            >
              <KeyRound className="w-3 h-3" />
              Optional Gemini API Key (stored locally in browser{' '}
              <code className="font-mono">localStorage</code>)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="gemini-api-key"
                type="password"
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                placeholder="AIza..."
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleSaveApiKey}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                Save
              </button>
              {savedApiKey && (
                <button
                  type="button"
                  onClick={handleClearApiKey}
                  className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors"
                  title="Clear saved API key"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {mode === 'gemini' && !savedApiKey && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300">
                Save a Gemini API key above to use Live Gemini 2.5 Flash;
                otherwise queries run in Built-in OS Expert Mode.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Error Notice Banner */}
      {errorBanner && (
        <div className="px-4 py-2 bg-rose-50 dark:bg-rose-950/50 border-b border-rose-200 dark:border-rose-900 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 shrink-0">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="flex-1">{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-rose-500 hover:text-rose-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Chat Message History */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const isLatestAssistant =
            !isUser && idx === messages.length - 1 && !isLoading;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[94%] rounded-2xl px-4 py-3 ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-br-sm shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 rounded-bl-sm'
                }`}
              >
                {isUser ? (
                  <p className="text-xs leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                ) : (
                  <div>
                    <MarkdownContent content={msg.content} />

                    {/* Related Topic Navigation Pills */}
                    {msg.relatedTopicIds && msg.relatedTopicIds.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/70 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> Jump to Module:
                        </span>
                        {msg.relatedTopicIds.map((tid) => (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => {
                              onNavigateTopic(tid);
                              if (!embedded) onClose();
                            }}
                            className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                          >
                            {topicTitleMap.get(tid) ?? tid}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Clickable Suggested Follow-ups on Latest Assistant Message */}
              {isLatestAssistant &&
                msg.suggestedPrompts &&
                msg.suggestedPrompts.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                    {msg.suggestedPrompts.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => void submitQuery(sp)}
                        className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors text-left"
                      >
                        <Sparkles className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>{sp}</span>
                      </button>
                    ))}
                  </div>
                )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-3 py-2">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            <span>Thinking with Gemini 2.5 Flash...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Starter Chips + Input Composer */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/95 space-y-2.5 shrink-0">
        {messages.length <= 2 && (
          <div className="flex flex-wrap gap-1.5">
            {contextQuickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void submitQuery(qp)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors truncate max-w-full"
              >
                {qp}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuery(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void submitQuery(input);
              }
            }}
            placeholder="Ask an OS concept, paste a page string, TLB EAT math, or Linux ISR question..."
            className="flex-1 resize-none px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-h-28"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white shadow-sm transition-colors shrink-0"
            title="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );

  // Embedded full-workspace mode
  if (embedded) {
    return panelBody;
  }

  // Slide-over drawer mode (preserved mounted state so chat history persists across opens/closes)
  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
      />
      {/* Slide-over container */}
      <div
        className={`absolute top-0 right-0 h-full w-full max-w-xl transform transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {panelBody}
      </div>
    </div>
  );
};

export default AgentDrawer;
