import React, { useMemo, useState } from 'react';
import {
  Play,
  Plus,
  Trash2,
  RotateCcw,
  BarChart3,
  Cpu,
  Clock,
  Activity,
  Zap,
  ArrowUpDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

export type SchedulingAlgo =
  | 'fcfs'
  | 'sjf'
  | 'srtf'
  | 'priority_np'
  | 'priority_p'
  | 'rr';

export interface ProcessInput {
  id: string;
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
}

interface GanttSegment {
  pid: string; // 'IDLE' for idle time
  start: number;
  end: number;
  colorIndex: number; // -1 for IDLE
}

interface ProcessResult {
  id: string;
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
  firstStart: number;
  completion: number;
  turnaround: number;
  waiting: number;
  response: number;
  colorIndex: number;
}

interface ScheduleSimulation {
  segments: GanttSegment[];
  results: ProcessResult[];
  avgWaiting: number;
  avgTurnaround: number;
  avgResponse: number;
  cpuUtilization: number;
  throughput: number;
  totalTime: number;
  totalBusy: number;
  contextSwitches: number;
}

const ALGO_META: Record<
  SchedulingAlgo,
  { label: string; short: string; badge: string; desc: string }
> = {
  fcfs: {
    label: 'FCFS (First-Come, First-Served)',
    short: 'FCFS',
    badge: 'Non-Preemptive',
    desc: 'Executes processes strictly in arrival order. Simple, starvation-free, but prone to the Convoy Effect.',
  },
  sjf: {
    label: 'SJF (Shortest Job First)',
    short: 'SJF (NP)',
    badge: 'Non-Preemptive',
    desc: 'Selects the ready process with minimum burst time. Optimal for non-preemptive Avg WT, can starve long jobs.',
  },
  srtf: {
    label: 'SRTF (Shortest Remaining Time First)',
    short: 'SRTF',
    badge: 'Preemptive',
    desc: 'Preemptive SJF — immediately preempts if a newly arriving process has a strictly shorter remaining burst.',
  },
  priority_np: {
    label: 'Priority Scheduling (Non-Preemptive)',
    short: 'Priority (NP)',
    badge: 'Non-Preemptive',
    desc: 'Picks the highest-priority ready process and runs it to completion. Subject to indefinite blocking (starvation).',
  },
  priority_p: {
    label: 'Priority Scheduling (Preemptive)',
    short: 'Priority (P)',
    badge: 'Preemptive',
    desc: 'Preempts the running process whenever a higher-priority process enters the ready queue. Aging prevents starvation.',
  },
  rr: {
    label: 'Round Robin (RR)',
    short: 'Round Robin',
    badge: 'Preemptive (Quantum)',
    desc: 'Each ready process gets at most Time Quantum q before returning to the tail of the ready queue. Great response time.',
  },
};

const PROCESS_COLORS = [
  {
    bg: 'bg-indigo-500 dark:bg-indigo-600',
    soft: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    dot: 'bg-indigo-500',
  },
  {
    bg: 'bg-emerald-500 dark:bg-emerald-600',
    soft: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    dot: 'bg-emerald-500',
  },
  {
    bg: 'bg-amber-500 dark:bg-amber-600',
    soft: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500',
  },
  {
    bg: 'bg-rose-500 dark:bg-rose-600',
    soft: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    dot: 'bg-rose-500',
  },
  {
    bg: 'bg-cyan-500 dark:bg-cyan-600',
    soft: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800',
    dot: 'bg-cyan-500',
  },
  {
    bg: 'bg-violet-500 dark:bg-violet-600',
    soft: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
    dot: 'bg-violet-500',
  },
  {
    bg: 'bg-orange-500 dark:bg-orange-600',
    soft: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
    dot: 'bg-orange-500',
  },
  {
    bg: 'bg-fuchsia-500 dark:bg-fuchsia-600',
    soft: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-950/60 dark:text-fuchsia-300 dark:border-fuchsia-800',
    dot: 'bg-fuchsia-500',
  },
];

interface PresetDef {
  name: string;
  tagline: string;
  recommendedAlgo: SchedulingAlgo;
  quantum: number;
  processes: Omit<ProcessInput, 'id'>[];
}

const PRESETS: PresetDef[] = [
  {
    name: 'EXAM Mid-Sem Mix',
    tagline: 'Staggered arrivals + varied priorities & bursts',
    recommendedAlgo: 'srtf',
    quantum: 2,
    processes: [
      { pid: 'P1', arrival: 0, burst: 7, priority: 2 },
      { pid: 'P2', arrival: 2, burst: 4, priority: 1 },
      { pid: 'P3', arrival: 4, burst: 1, priority: 4 },
      { pid: 'P4', arrival: 5, burst: 4, priority: 3 },
      { pid: 'P5', arrival: 6, burst: 3, priority: 2 },
    ],
  },
  {
    name: 'Convoy Effect Trap',
    tagline: '1 long CPU hog traps 3 short interactive jobs in FCFS',
    recommendedAlgo: 'fcfs',
    quantum: 3,
    processes: [
      { pid: 'P1', arrival: 0, burst: 24, priority: 3 },
      { pid: 'P2', arrival: 1, burst: 3, priority: 1 },
      { pid: 'P3', arrival: 2, burst: 3, priority: 2 },
      { pid: 'P4', arrival: 3, burst: 2, priority: 1 },
    ],
  },
  {
    name: 'SRTF Preemption Cascade',
    tagline: 'Rapid consecutive preemptions every arrival tick',
    recommendedAlgo: 'srtf',
    quantum: 2,
    processes: [
      { pid: 'P1', arrival: 0, burst: 8, priority: 4 },
      { pid: 'P2', arrival: 1, burst: 4, priority: 3 },
      { pid: 'P3', arrival: 2, burst: 2, priority: 2 },
      { pid: 'P4', arrival: 3, burst: 1, priority: 1 },
      { pid: 'P5', arrival: 5, burst: 3, priority: 2 },
    ],
  },
];

function pushOrMergeSegment(
  segments: GanttSegment[],
  pid: string,
  start: number,
  end: number,
  colorIndex: number
) {
  if (end <= start) return;
  const last = segments[segments.length - 1];
  if (last && last.pid === pid && last.end === start) {
    last.end = end;
  } else {
    segments.push({ pid, start, end, colorIndex });
  }
}

export function runCpuSimulation(
  rawProcesses: ProcessInput[],
  algo: SchedulingAlgo,
  quantum: number,
  lowerIsHigherPriority: boolean
): ScheduleSimulation {
  const valid = rawProcesses
    .map((p, idx) => ({
      ...p,
      arrival: Math.max(0, Math.floor(Number(p.arrival) || 0)),
      burst: Math.max(1, Math.floor(Number(p.burst) || 1)),
      priority: Math.floor(Number(p.priority) || 1),
      origIdx: idx,
      colorIndex: idx % PROCESS_COLORS.length,
    }))
    .filter((p) => p.burst > 0);

  if (valid.length === 0) {
    return {
      segments: [],
      results: [],
      avgWaiting: 0,
      avgTurnaround: 0,
      avgResponse: 0,
      cpuUtilization: 0,
      throughput: 0,
      totalTime: 0,
      totalBusy: 0,
      contextSwitches: 0,
    };
  }

  const n = valid.length;
  const remaining = valid.map((p) => p.burst);
  const firstStart: (number | null)[] = Array(n).fill(null);
  const completion: number[] = Array(n).fill(0);
  const done: boolean[] = Array(n).fill(false);
  const segments: GanttSegment[] = [];

  const isHigherPriority = (aIdx: number, bIdx: number) => {
    const pa = valid[aIdx].priority;
    const pb = valid[bIdx].priority;
    if (pa !== pb) {
      return lowerIsHigherPriority ? pa < pb : pa > pb;
    }
    if (valid[aIdx].arrival !== valid[bIdx].arrival) {
      return valid[aIdx].arrival < valid[bIdx].arrival;
    }
    return valid[aIdx].origIdx < valid[bIdx].origIdx;
  };

  let time = 0;
  let completed = 0;

  if (algo === 'fcfs') {
    const order = valid
      .map((_, i) => i)
      .sort((a, b) =>
        valid[a].arrival !== valid[b].arrival
          ? valid[a].arrival - valid[b].arrival
          : valid[a].origIdx - valid[b].origIdx
      );
    for (const idx of order) {
      if (time < valid[idx].arrival) {
        pushOrMergeSegment(segments, 'IDLE', time, valid[idx].arrival, -1);
        time = valid[idx].arrival;
      }
      firstStart[idx] = time;
      const end = time + valid[idx].burst;
      pushOrMergeSegment(
        segments,
        valid[idx].pid,
        time,
        end,
        valid[idx].colorIndex
      );
      time = end;
      completion[idx] = end;
      done[idx] = true;
    }
  } else if (algo === 'sjf' || algo === 'priority_np') {
    while (completed < n) {
      const ready: number[] = [];
      for (let i = 0; i < n; i++) {
        if (!done[i] && valid[i].arrival <= time) ready.push(i);
      }
      if (ready.length === 0) {
        const nextArr = Math.min(
          ...valid.filter((_, i) => !done[i]).map((p) => p.arrival)
        );
        pushOrMergeSegment(segments, 'IDLE', time, nextArr, -1);
        time = nextArr;
        continue;
      }
      let chosen = ready[0];
      for (let k = 1; k < ready.length; k++) {
        const cand = ready[k];
        if (algo === 'sjf') {
          if (
            valid[cand].burst < valid[chosen].burst ||
            (valid[cand].burst === valid[chosen].burst &&
              (valid[cand].arrival < valid[chosen].arrival ||
                (valid[cand].arrival === valid[chosen].arrival &&
                  valid[cand].origIdx < valid[chosen].origIdx)))
          ) {
            chosen = cand;
          }
        } else {
          if (isHigherPriority(cand, chosen)) {
            chosen = cand;
          }
        }
      }
      firstStart[chosen] = time;
      const end = time + valid[chosen].burst;
      pushOrMergeSegment(
        segments,
        valid[chosen].pid,
        time,
        end,
        valid[chosen].colorIndex
      );
      time = end;
      completion[chosen] = end;
      done[chosen] = true;
      completed++;
    }
  } else if (algo === 'srtf' || algo === 'priority_p') {
    // Event-driven preemptive simulation (exact for any integer burst size)
    while (completed < n) {
      const ready: number[] = [];
      for (let i = 0; i < n; i++) {
        if (!done[i] && valid[i].arrival <= time) ready.push(i);
      }
      if (ready.length === 0) {
        const nextArr = Math.min(
          ...valid.filter((_, i) => !done[i]).map((p) => p.arrival)
        );
        pushOrMergeSegment(segments, 'IDLE', time, nextArr, -1);
        time = nextArr;
        continue;
      }
      let chosen = ready[0];
      for (let k = 1; k < ready.length; k++) {
        const cand = ready[k];
        if (algo === 'srtf') {
          if (
            remaining[cand] < remaining[chosen] ||
            (remaining[cand] === remaining[chosen] &&
              (valid[cand].arrival < valid[chosen].arrival ||
                (valid[cand].arrival === valid[chosen].arrival &&
                  valid[cand].origIdx < valid[chosen].origIdx)))
          ) {
            chosen = cand;
          }
        } else {
          if (isHigherPriority(cand, chosen)) {
            chosen = cand;
          }
        }
      }

      if (firstStart[chosen] === null) firstStart[chosen] = time;

      // Next arrival strictly after current time
      let nextEventTime = time + remaining[chosen];
      for (let i = 0; i < n; i++) {
        if (!done[i] && valid[i].arrival > time && valid[i].arrival < nextEventTime) {
          nextEventTime = valid[i].arrival;
        }
      }

      const dt = nextEventTime - time;
      pushOrMergeSegment(
        segments,
        valid[chosen].pid,
        time,
        nextEventTime,
        valid[chosen].colorIndex
      );
      remaining[chosen] -= dt;
      time = nextEventTime;
      if (remaining[chosen] === 0) {
        done[chosen] = true;
        completion[chosen] = time;
        completed++;
      }
    }
  } else if (algo === 'rr') {
    const q = Math.max(1, Math.floor(quantum) || 1);
    const arrivalOrder = valid
      .map((_, i) => i)
      .sort((a, b) =>
        valid[a].arrival !== valid[b].arrival
          ? valid[a].arrival - valid[b].arrival
          : valid[a].origIdx - valid[b].origIdx
      );
    const enqueued: boolean[] = Array(n).fill(false);
    const queue: number[] = [];

    const enqueueUpTo = (t: number) => {
      for (const idx of arrivalOrder) {
        if (!enqueued[idx] && !done[idx] && valid[idx].arrival <= t) {
          queue.push(idx);
          enqueued[idx] = true;
        }
      }
    };

    enqueueUpTo(0);

    while (completed < n) {
      if (queue.length === 0) {
        const nextUnenqueued = arrivalOrder.find((idx) => !enqueued[idx] && !done[idx]);
        if (nextUnenqueued === undefined) break;
        const nextArr = valid[nextUnenqueued].arrival;
        if (nextArr > time) {
          pushOrMergeSegment(segments, 'IDLE', time, nextArr, -1);
          time = nextArr;
        }
        enqueueUpTo(time);
        continue;
      }

      const curr = queue.shift()!;
      if (firstStart[curr] === null) firstStart[curr] = time;

      const slice = Math.min(q, remaining[curr]);
      const end = time + slice;
      pushOrMergeSegment(
        segments,
        valid[curr].pid,
        time,
        end,
        valid[curr].colorIndex
      );
      time = end;
      remaining[curr] -= slice;

      // Standard Silberschatz / exam convention: enqueue arrivals up to t_end BEFORE re-queuing preempted process
      enqueueUpTo(time);

      if (remaining[curr] > 0) {
        queue.push(curr);
      } else {
        done[curr] = true;
        completion[curr] = time;
        completed++;
      }
    }
  }

  const results: ProcessResult[] = valid.map((p, i) => {
    const ct = completion[i];
    const tat = ct - p.arrival;
    const wt = tat - p.burst;
    const rt = (firstStart[i] ?? p.arrival) - p.arrival;
    return {
      id: p.id,
      pid: p.pid,
      arrival: p.arrival,
      burst: p.burst,
      priority: p.priority,
      firstStart: firstStart[i] ?? p.arrival,
      completion: ct,
      turnaround: tat,
      waiting: wt,
      response: rt,
      colorIndex: p.colorIndex,
    };
  });

  const totalTime = segments.length > 0 ? segments[segments.length - 1].end : 0;
  const totalBusy = valid.reduce((acc, p) => acc + p.burst, 0);
  const nonIdleSegments = segments.filter((s) => s.pid !== 'IDLE');
  let contextSwitches = 0;
  for (let i = 1; i < nonIdleSegments.length; i++) {
    if (nonIdleSegments[i].pid !== nonIdleSegments[i - 1].pid) {
      contextSwitches++;
    }
  }

  return {
    segments,
    results,
    avgWaiting: results.reduce((s, r) => s + r.waiting, 0) / n,
    avgTurnaround: results.reduce((s, r) => s + r.turnaround, 0) / n,
    avgResponse: results.reduce((s, r) => s + r.response, 0) / n,
    cpuUtilization: totalTime > 0 ? (totalBusy / totalTime) * 100 : 0,
    throughput: totalTime > 0 ? n / totalTime : 0,
    totalTime,
    totalBusy,
    contextSwitches,
  };
}

interface CpuSchedulingLabProps {
  onAskAgent?: (prompt: string) => void;
}

export const CpuSchedulingLab: React.FC<CpuSchedulingLabProps> = ({
  onAskAgent,
}) => {
  const [algo, setAlgo] = useState<SchedulingAlgo>('srtf');
  const [quantum, setQuantum] = useState<number>(2);
  const [lowerIsHigherPriority, setLowerIsHigherPriority] = useState<boolean>(true);
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [processes, setProcesses] = useState<ProcessInput[]>(() =>
    PRESETS[0].processes.map((p, idx) => ({ ...p, id: `proc-${idx + 1}` }))
  );

  const simulation = useMemo(
    () => runCpuSimulation(processes, algo, quantum, lowerIsHigherPriority),
    [processes, algo, quantum, lowerIsHigherPriority]
  );

  const comparison = useMemo(() => {
    if (!showCompare) return [];
    const algos: SchedulingAlgo[] = [
      'fcfs',
      'sjf',
      'srtf',
      'priority_np',
      'priority_p',
      'rr',
    ];
    return algos.map((a) => ({
      algo: a,
      meta: ALGO_META[a],
      sim: runCpuSimulation(processes, a, quantum, lowerIsHigherPriority),
    }));
  }, [showCompare, processes, quantum, lowerIsHigherPriority]);

  const bestAvgWt = useMemo(
    () =>
      comparison.length > 0
        ? Math.min(...comparison.map((c) => c.sim.avgWaiting))
        : 0,
    [comparison]
  );
  const bestAvgTat = useMemo(
    () =>
      comparison.length > 0
        ? Math.min(...comparison.map((c) => c.sim.avgTurnaround))
        : 0,
    [comparison]
  );

  const loadPreset = (preset: PresetDef) => {
    setProcesses(
      preset.processes.map((p, idx) => ({
        ...p,
        id: `proc-${Date.now()}-${idx}`,
      }))
    );
    setAlgo(preset.recommendedAlgo);
    setQuantum(preset.quantum);
  };

  const addProcess = () => {
    if (processes.length >= 10) return;
    const nextNum = processes.length + 1;
    const maxArr = processes.reduce((m, p) => Math.max(m, p.arrival), 0);
    setProcesses((prev) => [
      ...prev,
      {
        id: `proc-${Date.now()}`,
        pid: `P${nextNum}`,
        arrival: maxArr + 1,
        burst: 3,
        priority: 2,
      },
    ]);
  };

  const removeProcess = (id: string) => {
    if (processes.length <= 1) return;
    setProcesses((prev) => prev.filter((p) => p.id !== id));
  };

  const updateProcess = (
    id: string,
    field: 'pid' | 'arrival' | 'burst' | 'priority',
    value: string
  ) => {
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (field === 'pid') return { ...p, pid: value.slice(0, 6) };
        const parsed = parseInt(value, 10);
        const safeNum = Number.isNaN(parsed)
          ? field === 'burst'
            ? 1
            : 0
          : field === 'burst'
          ? Math.max(1, Math.min(99, parsed))
          : field === 'arrival'
          ? Math.max(0, Math.min(99, parsed))
          : Math.max(0, Math.min(20, parsed));
        return { ...p, [field]: safeNum };
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Algorithm selector & Exam Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Scheduling Algorithm
              </h3>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/70">
              {ALGO_META[algo].badge}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(ALGO_META) as SchedulingAlgo[]).map((key) => {
              const active = algo === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAlgo(key)}
                  className={`px-3 py-2 rounded-xl text-left text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                  }`}
                >
                  <div>{ALGO_META[key].short}</div>
                  <div
                    className={`text-[10px] font-normal mt-0.5 ${
                      active
                        ? 'text-indigo-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {ALGO_META[key].badge}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {ALGO_META[algo].desc}
          </p>

          {/* Conditional Controls: Quantum & Priority Convention */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="rr-quantum"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Time Quantum (RR):
              </label>
              <input
                id="rr-quantum"
                type="number"
                min={1}
                max={20}
                value={quantum}
                onChange={(e) =>
                  setQuantum(
                    Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1))
                  )
                }
                className="w-16 px-2.5 py-1 text-xs font-mono font-semibold rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setLowerIsHigherPriority((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-500" />
              Priority:{' '}
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {lowerIsHigherPriority
                  ? 'Lower # = Higher (1 is top)'
                  : 'Higher # = Higher'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowCompare((s) => !s)}
              className={`ml-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                showCompare
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              {showCompare ? 'Hide Comparison' : 'Compare All Algorithms'}
            </button>
          </div>
        </div>

        {/* Exam Presets */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Exam Presets
              </h3>
            </div>
            <div className="space-y-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => loadPreset(preset)}
                  className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {preset.name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      {ALGO_META[preset.recommendedAlgo].short}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {preset.tagline}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {onAskAgent && (
            <button
              type="button"
              onClick={() =>
                onAskAgent(
                  `Explain the ${ALGO_META[algo].label} schedule for processes ${processes
                    .map(
                      (p) =>
                        `${p.pid}(AT=${p.arrival},BT=${p.burst},Pr=${p.priority})`
                    )
                    .join(', ')}. Currently Avg WT=${simulation.avgWaiting.toFixed(
                    2
                  )}, Avg TAT=${simulation.avgTurnaround.toFixed(
                    2
                  )}. What exam traps should I watch out for?`
                )
              }
              className="mt-3 w-full py-2 px-3 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
            >
              Verify This Trace with Doubt Agent
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Avg Waiting Time</span>
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {simulation.avgWaiting.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1">ms</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            WT = TAT − BT
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Avg Turnaround</span>
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {simulation.avgTurnaround.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1">ms</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            TAT = CT − AT
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Avg Response Time</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {simulation.avgResponse.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1">ms</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            RT = First CPU − AT
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>CPU Utilization</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-500" />
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {simulation.cpuUtilization.toFixed(1)}
            <span className="text-sm font-normal text-slate-400 ml-0.5">%</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Busy {simulation.totalBusy} / {simulation.totalTime} units
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Throughput</span>
            <Play className="w-3.5 h-3.5 text-violet-500" />
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {simulation.throughput.toFixed(3)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            jobs/unit · {simulation.contextSwitches} switches
          </div>
        </div>
      </div>

      {/* Gantt Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Proportional Gantt Chart — {ALGO_META[algo].short}
              {algo === 'rr' ? ` (q = ${quantum})` : ''}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Block widths scale strictly with execution duration. Hover any
              slice for exact interval details.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {processes.map((p, idx) => (
              <span
                key={p.id}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                  PROCESS_COLORS[idx % PROCESS_COLORS.length].soft
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    PROCESS_COLORS[idx % PROCESS_COLORS.length].dot
                  }`}
                />
                {p.pid}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[540px]">
            {/* Bar row */}
            <div className="flex w-full h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50">
              {simulation.segments.map((seg, i) => {
                const dur = seg.end - seg.start;
                const widthPct =
                  simulation.totalTime > 0
                    ? (dur / simulation.totalTime) * 100
                    : 0;
                const isIdle = seg.pid === 'IDLE';
                const colorClass = isIdle
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  : `${PROCESS_COLORS[seg.colorIndex % PROCESS_COLORS.length].bg} text-white`;
                return (
                  <div
                    key={`${seg.pid}-${seg.start}-${i}`}
                    style={{
                      width: `${widthPct}%`,
                      minWidth: '34px',
                      backgroundImage: isIdle
                        ? 'repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(148,163,184,0.25) 6px, rgba(148,163,184,0.25) 12px)'
                        : undefined,
                    }}
                    title={`${seg.pid}: t=${seg.start} → t=${seg.end} (duration ${dur})`}
                    className={`${colorClass} relative flex flex-col items-center justify-center border-r border-white/30 dark:border-slate-900/40 last:border-r-0 transition-opacity hover:opacity-90 select-none`}
                  >
                    <span className="text-xs font-bold tracking-tight leading-none">
                      {seg.pid}
                    </span>
                    <span
                      className={`text-[10px] font-mono mt-1 ${
                        isIdle ? 'text-slate-500 dark:text-slate-400' : 'text-white/85'
                      }`}
                    >
                      Δ{dur}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Timestamp tick ruler */}
            <div className="flex w-full mt-1.5">
              {simulation.segments.map((seg, i) => {
                const dur = seg.end - seg.start;
                const widthPct =
                  simulation.totalTime > 0
                    ? (dur / simulation.totalTime) * 100
                    : 0;
                const isLast = i === simulation.segments.length - 1;
                return (
                  <div
                    key={`tick-${seg.start}-${i}`}
                    style={{ width: `${widthPct}%`, minWidth: '34px' }}
                    className="relative flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400"
                  >
                    <span className="-translate-x-1">{seg.start}</span>
                    {isLast && (
                      <span className="translate-x-1 font-semibold text-slate-700 dark:text-slate-200">
                        {seg.end}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Compare All Algorithms Panel */}
      {showCompare && (
        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/70 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                All-Algorithms Comparison (Current Workload, RR q = {quantum})
              </h3>
            </div>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
              Green badge = Lowest (Optimal)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-3 text-left font-semibold">Algorithm</th>
                  <th className="py-2 px-3 text-right font-semibold">Avg WT</th>
                  <th className="py-2 px-3 text-right font-semibold">Avg TAT</th>
                  <th className="py-2 px-3 text-right font-semibold">Avg RT</th>
                  <th className="py-2 px-3 text-right font-semibold">CPU Util</th>
                  <th className="py-2 px-3 text-right font-semibold">Switches</th>
                  <th className="py-2 px-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {comparison.map(({ algo: aKey, meta, sim }) => {
                  const isBestWt = Math.abs(sim.avgWaiting - bestAvgWt) < 1e-6;
                  const isBestTat =
                    Math.abs(sim.avgTurnaround - bestAvgTat) < 1e-6;
                  const isCurrent = aKey === algo;
                  return (
                    <tr
                      key={aKey}
                      className={
                        isCurrent
                          ? 'bg-indigo-50/60 dark:bg-indigo-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                        {meta.short}
                        {aKey === 'rr' ? ` (q=${quantum})` : ''}
                        {isCurrent && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold ${
                            isBestWt
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isBestWt && <CheckCircle2 className="w-3 h-3" />}
                          {sim.avgWaiting.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold ${
                            isBestTat
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isBestTat && <CheckCircle2 className="w-3 h-3" />}
                          {sim.avgTurnaround.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {sim.avgResponse.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {sim.cpuUtilization.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {sim.contextSwitches}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setAlgo(aKey)}
                          className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Editable Process Table & Per-Process Results */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Editable Inputs */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Process Workload ({processes.length})
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadPreset(PRESETS[0])}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                title="Reset to default preset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={addProcess}
                disabled={processes.length >= 10}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-2 text-left font-semibold">PID</th>
                  <th className="py-2 px-1.5 text-left font-semibold">Arrival</th>
                  <th className="py-2 px-1.5 text-left font-semibold">Burst</th>
                  <th className="py-2 px-1.5 text-left font-semibold">Priority</th>
                  <th className="py-2 pl-1 text-right font-semibold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {processes.map((p, idx) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            PROCESS_COLORS[idx % PROCESS_COLORS.length].dot
                          }`}
                        />
                        <input
                          type="text"
                          value={p.pid}
                          onChange={(e) =>
                            updateProcess(p.id, 'pid', e.target.value)
                          }
                          aria-label={`PID ${idx + 1}`}
                          className="w-14 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={p.arrival}
                        onChange={(e) =>
                          updateProcess(p.id, 'arrival', e.target.value)
                        }
                        aria-label={`${p.pid} arrival`}
                        className="w-16 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={p.burst}
                        onChange={(e) =>
                          updateProcess(p.id, 'burst', e.target.value)
                        }
                        aria-label={`${p.pid} burst`}
                        className="w-16 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="py-2 px-1.5">
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={p.priority}
                        onChange={(e) =>
                          updateProcess(p.id, 'priority', e.target.value)
                        }
                        aria-label={`${p.pid} priority`}
                        className="w-16 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="py-2 pl-1 text-right">
                      <button
                        type="button"
                        onClick={() => removeProcess(p.id)}
                        disabled={processes.length <= 1}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30 transition-colors"
                        title="Remove process"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Computed Metrics Table */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Per-Process Timing Table
            </h3>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              TAT = CT − AT · WT = TAT − BT · RT = Start − AT
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-2.5 text-left font-semibold">PID</th>
                  <th className="py-2 px-2 text-right font-semibold">AT</th>
                  <th className="py-2 px-2 text-right font-semibold">BT</th>
                  <th className="py-2 px-2 text-right font-semibold">Pr</th>
                  <th className="py-2 px-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                    CT
                  </th>
                  <th className="py-2 px-2 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    TAT
                  </th>
                  <th className="py-2 px-2 text-right font-semibold text-rose-600 dark:text-rose-400">
                    WT
                  </th>
                  <th className="py-2 px-2 text-right font-semibold text-amber-600 dark:text-amber-400">
                    RT
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono">
                {simulation.results.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 px-2.5 font-sans">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-semibold border ${
                          PROCESS_COLORS[r.colorIndex % PROCESS_COLORS.length]
                            .soft
                        }`}
                      >
                        {r.pid}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">
                      {r.arrival}
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">
                      {r.burst}
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">
                      {r.priority}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {r.completion}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                      {r.turnaround}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-rose-700 dark:text-rose-400">
                      {r.waiting}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-amber-700 dark:text-amber-400">
                      {r.response}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 font-mono font-bold text-slate-900 dark:text-slate-100">
                  <td colSpan={5} className="py-2.5 px-2.5 font-sans text-right">
                    Averages:
                  </td>
                  <td className="py-2.5 px-2 text-right text-emerald-700 dark:text-emerald-400">
                    {simulation.avgTurnaround.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-rose-700 dark:text-rose-400">
                    {simulation.avgWaiting.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-amber-700 dark:text-amber-400">
                    {simulation.avgResponse.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CpuSchedulingLab;
