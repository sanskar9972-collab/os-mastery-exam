export type TopicId =
  | 'os-overview-interrupts'
  | 'threads-concurrency'
  | 'process-synchronization'
  | 'ipc'
  | 'deadlocks'
  | 'cpu-scheduling'
  | 'memory-virtual-memory'
  | 'storage-file-systems'
  | 'distributed-os'
  | 'mobile-os'
  | 'unix-linux-kernel'
  | 'linux-device-drivers';

export interface YouTubeLecture {
  id: string;
  title: string;
  channel: string;
  youtubeId: string; // Exact verified 11-char YouTube video ID
  url: string;       // https://www.youtube.com/watch?v=<youtubeId>
  playlistUrl?: string;   // Optional verified full-unit YouTube playlist URL for 100% subtopic depth
  playlistTitle?: string;
  coveredSubtopics?: string[]; // Exact course content subtopics covered by this lecture/playlist
  duration: string;
  level: 'Core & Exam Focus' | 'Deep Dive & Systems' | 'Hands-On Kernel' | 'Problem Solving & PYQ';
  isProblemSolving?: boolean; // Highlights numerical / GATE / exam problem-solving lectures
  courseLecNumber?: number;   // 1..111 from the core OS lecture series
  sourceTrack?: 'core-lectures' | 'practice-session'; // Primary course (Lec 1-111) vs kept Practice Session
  summary: string;
  keyTakeaways: string[];
}

export interface ConceptSection {
  heading: string;
  summary: string;
  keyPoints: string[];
  formula?: string;
  codeSnippet?: {
    language: string;
    title: string;
    code: string;
  };
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
  examTip?: string;
}

export interface QuizQuestion {
  id: string;
  topicId: TopicId;
  question: string;
  codeBlock?: string;
  options: [string, string, string, string];
  correctIndex: number; // 0..3
  difficulty: 'Foundational' | 'Exam-Level' | 'Advanced / Interview';
  explanation: string;
  conceptTag: string;
}

export interface LectureCheckQuestion {
  id: string;
  lecNumber: number; // 1..111 exact lecture number
  question: string;
  codeBlock?: string;
  options: [string, string, string, string];
  correctIndex: number; // 0..3
  explanation: string;
}

export type LectureDiagramKind =
  | 'os-layered-architecture'
  | 'dual-mode-transition'
  | 'syscall-shell-fs'
  | 'fd-table-architecture'
  | 'fork-process-tree'
  | 'process-memory-layout'
  | 'process-state-diagram'
  | 'pcb-structure'
  | 'scheduling-queues'
  | 'context-switch-timeline'
  | 'cpu-scheduler-dispatcher'
  | 'gantt-fcfs'
  | 'gantt-sjf-srtf'
  | 'gantt-rr'
  | 'gantt-priority'
  | 'gantt-mlfq'
  | 'realtime-rms-edf'
  | 'ipc-shared-vs-msg'
  | 'ipc-pipe-flow'
  | 'threads-models'
  | 'critical-section-flow'
  | 'peterson-hardware-mutex'
  | 'semaphore-bounded-buffer'
  | 'classic-sync-problems'
  | 'deadlock-rag-cycle'
  | 'bankers-safety-flow'
  | 'mmu-contiguous-allocation'
  | 'paging-tlb-hardware'
  | 'multilevel-page-table'
  | 'hashed-inverted-pt'
  | 'virtual-memory-page-fault'
  | 'copy-on-write'
  | 'page-replacement-belady'
  | 'thrashing-working-set'
  | 'buddy-system-tree'
  | 'hdd-geometry-seek'
  | 'disk-scheduling-trajectory'
  | 'directory-structures'
  | 'file-allocation-methods';

export interface LectureVisualNote {
  lecNumber: number; // 1..111
  headline: string;
  summary: string;
  diagramKind: LectureDiagramKind;
  diagramCaption: string;
  diagramHighlights?: string[];
  keyConcepts: Array<{ title: string; detail: string }>;
  formulaOrTrace?: string;
  examTakeaway: string;
}

export interface OsTopicModule {
  id: TopicId;
  moduleNumber: number;
  unitGroup: 'Core OS Foundations' | 'Concurrency & Scheduling' | 'Memory & Storage' | 'Distributed & Mobile OS' | 'Linux Kernel & Drivers';
  title: string;
  shortTitle: string;
  syllabusCoverage: string[];
  estimatedMinutes: number;
  examWeightage: 'High' | 'Very High' | 'Medium-High';
  interviewFrequency: 'Very High' | 'High' | 'Medium';
  textbookRefs: string[];
  overview: string;
  lectures: YouTubeLecture[]; // Full structured lecture track (5–9 verified lectures per topic, 75–80 total across EXAM)
  sections: ConceptSection[];
  quiz: QuizQuestion[]; // 6-8 questions per topic
  relatedLabId?: 'cpu' | 'banker' | 'memory' | 'disk' | 'distributed';
}

export interface InterviewQuestion {
  id: string;
  topicId: TopicId;
  question: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  companies: string[];
  category: 'Conceptual' | 'Scenario / Debugging' | 'Coding / Kernel' | 'System Design';
  answer: string;
  codeSnippet?: string;
  followUpTrap: string;
  interviewerLooksFor: string[];
}

export interface CollegeExamQuestion {
  id: string;
  topicId: TopicId;
  question: string;
  examType: 'Mid-Sem' | 'End-Sem' | 'Quiz / Viva' | 'Lab / Kernel';
  marks: number;
  questionStyle: 'Numerical' | 'Derivation / Proof' | 'Conceptual / Long Answer' | 'Code / Trace';
  difficulty: 'Standard' | 'Tough' | 'Challenge+';
  solution: string;
  markingRubric: string[];
  sourceNote?: string;
}

export interface ExamPaperQuestion {
  id: string;
  qNumber: string; // e.g. 'Q1', 'Q1(a)', 'Q2'
  marks: number;
  topicId: TopicId;
  question: string;
  givenData?: string;
  hint1: string;
  hint2: string;
  solution: string;
}

export interface DrivePaperSummary {
  id: string;
  filename: string;
  examTitle: string;
  yearOrTerm: string;
  totalMarks: string;
  duration: string;
  difficultyRating: string;
  topicsTested: TopicId[];
  keyPatterns: string[];
  notableQuestions: string[];
}

export interface PracticeProblem {
  id: string;
  number: number;
  topicId: TopicId;
  marks: number;
  difficulty: 'Exam-Level' | 'Harder Than Exam' | 'Challenge+';
  prompt: string;
  givenData?: string;
  hints: string[];
  workedSolution: string;
  keyTakeaway: string;
  inspiredBy?: string;
}

export interface PracticeSet {
  id: string;
  title: string;
  subtitle: string;
  level: 'Exam-Level (Mid-Sem)' | 'Exam-Level (End-Sem)' | 'Beyond-Exam Challenge+' | 'Linux Kernel & Drivers Mastery';
  durationMinutes: number;
  totalMarks: number;
  targetCoverage: string;
  calibratedFrom: string;
  problems: PracticeProblem[];
}

export interface AgentContext {
  activeView: string;
  activeTopicId?: TopicId;
  activeTopicTitle?: string;
  activeQuestionPrompt?: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  mode?: 'builtin' | 'gemini';
  relatedTopicIds?: TopicId[];
  suggestedPrompts?: string[];
}
