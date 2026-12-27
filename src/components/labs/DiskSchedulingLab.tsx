import React, { useMemo, useState } from 'react';
import {
  HardDrive,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

export type DiskAlgo = 'fcfs' | 'sstf' | 'scan' | 'cscan' | 'look' | 'clook';

interface DiskPoint {
  cylinder: number;
  kind: 'start' | 'request' | 'boundary' | 'wrap_target';
  isReturnJump?: boolean;
}

interface DiskSimResult {
  algo: DiskAlgo;
  points: DiskPoint[];
  totalMovement: number;
  movementExclJump: number;
  avgSeek: number;
  stepsMath: { from: number; to: number; dist: number; isJump?: boolean }[];
}

const DISK_ALGO_META: Record<
  DiskAlgo,
  { label: string; short: string; desc: string }
> = {
  fcfs: {
    label: 'FCFS (First-Come, First-Served)',
    short: 'FCFS',
    desc: 'Services I/O requests strictly in arrival order. Fair and starvation-free, but wild head swings.',
  },
  sstf: {
    label: 'SSTF (Shortest Seek Time First)',
    short: 'SSTF',
    desc: 'Always moves to the nearest pending cylinder. Low seek distance, but can starve outer cylinders.',
  },
  scan: {
    label: 'SCAN (Elevator Algorithm)',
    short: 'SCAN',
    desc: 'Sweeps to the disk boundary (0 or Max), reverses, and sweeps back. Bounded wait time.',
  },
  cscan: {
    label: 'C-SCAN (Circular SCAN)',
    short: 'C-SCAN',
    desc: 'Sweeps in one direction to the boundary, immediately jumps to the opposite end, and resumes.',
  },
  look: {
    label: 'LOOK',
    short: 'LOOK',
    desc: 'Like SCAN, but reverses at the furthest request in the current direction without touching 0/Max.',
  },
  clook: {
    label: 'C-LOOK',
    short: 'C-LOOK',
    desc: 'Like C-SCAN, but jumps directly from the extreme request on one side to the extreme on the other.',
  },
};

const DISK_PRESETS = [
  {
    name: 'Silberschatz Classic (Head 53)',
    queue: '98, 183, 37, 122, 14, 124, 65, 67',
    head: 53,
    maxCyl: 199,
    dir: 'down' as 'up' | 'down',
    note: 'Iconic textbook queue (SCAN down = 236 cylinders!)',
  },
  {
    name: 'End-Sem Sweep Mix (Head 50)',
    queue: '82, 170, 43, 140, 24, 16, 190',
    head: 50,
    maxCyl: 199,
    dir: 'up' as 'up' | 'down',
    note: 'Classic university exam problem comparing SCAN vs LOOK vs C-SCAN.',
  },
  {
    name: 'SSTF Starvation Cluster',
    queue: '50, 54, 48, 57, 45, 60, 192, 4',
    head: 52,
    maxCyl: 199,
    dir: 'up' as 'up' | 'down',
    note: 'Dense middle cluster traps SSTF while edge cylinders 4 & 192 wait.',
  },
];

function parseDiskQueue(raw: string, maxCyl: number): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number(s))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= maxCyl)
    .slice(0, 25);
}

export function runDiskScheduling(
  requests: number[],
  head: number,
  maxCyl: number,
  direction: 'up' | 'down',
  algo: DiskAlgo
): DiskSimResult {
  const clampedHead = Math.max(0, Math.min(maxCyl, Math.floor(head) || 0));
  const points: DiskPoint[] = [{ cylinder: clampedHead, kind: 'start' }];

  if (requests.length > 0) {
    if (algo === 'fcfs') {
      for (const r of requests) {
        points.push({ cylinder: r, kind: 'request' });
      }
    } else if (algo === 'sstf') {
      const pending = [...requests];
      let curr = clampedHead;
      while (pending.length > 0) {
        let bestIdx = 0;
        let bestDist = Math.abs(pending[0] - curr);
        for (let i = 1; i < pending.length; i++) {
          const d = Math.abs(pending[i] - curr);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        const next = pending.splice(bestIdx, 1)[0];
        points.push({ cylinder: next, kind: 'request' });
        curr = next;
      }
    } else {
      const left = requests
        .filter((r) => r < clampedHead)
        .sort((a, b) => a - b);
      const right = requests
        .filter((r) => r >= clampedHead)
        .sort((a, b) => a - b);

      if (algo === 'scan') {
        if (direction === 'up') {
          for (const r of right) points.push({ cylinder: r, kind: 'request' });
          if (left.length > 0) {
            if (points[points.length - 1].cylinder !== maxCyl) {
              points.push({ cylinder: maxCyl, kind: 'boundary' });
            }
            for (let i = left.length - 1; i >= 0; i--) {
              points.push({ cylinder: left[i], kind: 'request' });
            }
          }
        } else {
          for (let i = left.length - 1; i >= 0; i--) {
            points.push({ cylinder: left[i], kind: 'request' });
          }
          if (right.length > 0) {
            if (points[points.length - 1].cylinder !== 0) {
              points.push({ cylinder: 0, kind: 'boundary' });
            }
            for (const r of right) points.push({ cylinder: r, kind: 'request' });
          }
        }
      } else if (algo === 'cscan') {
        if (direction === 'up') {
          for (const r of right) points.push({ cylinder: r, kind: 'request' });
          if (left.length > 0) {
            if (points[points.length - 1].cylinder !== maxCyl) {
              points.push({ cylinder: maxCyl, kind: 'boundary' });
            }
            points.push({
              cylinder: 0,
              kind: 'wrap_target',
              isReturnJump: true,
            });
            for (const r of left) points.push({ cylinder: r, kind: 'request' });
          }
        } else {
          for (let i = left.length - 1; i >= 0; i--) {
            points.push({ cylinder: left[i], kind: 'request' });
          }
          if (right.length > 0) {
            if (points[points.length - 1].cylinder !== 0) {
              points.push({ cylinder: 0, kind: 'boundary' });
            }
            points.push({
              cylinder: maxCyl,
              kind: 'wrap_target',
              isReturnJump: true,
            });
            for (let i = right.length - 1; i >= 0; i--) {
              points.push({ cylinder: right[i], kind: 'request' });
            }
          }
        }
      } else if (algo === 'look') {
        if (direction === 'up') {
          for (const r of right) points.push({ cylinder: r, kind: 'request' });
          for (let i = left.length - 1; i >= 0; i--) {
            points.push({ cylinder: left[i], kind: 'request' });
          }
        } else {
          for (let i = left.length - 1; i >= 0; i--) {
            points.push({ cylinder: left[i], kind: 'request' });
          }
          for (const r of right) points.push({ cylinder: r, kind: 'request' });
        }
      } else if (algo === 'clook') {
        if (direction === 'up') {
          for (const r of right) points.push({ cylinder: r, kind: 'request' });
          if (left.length > 0) {
            points.push({
              cylinder: left[0],
              kind: 'request',
              isReturnJump: right.length > 0,
            });
            for (let i = 1; i < left.length; i++) {
              points.push({ cylinder: left[i], kind: 'request' });
            }
          }
        } else {
          for (let i = left.length - 1; i >= 0; i--) {
            points.push({ cylinder: left[i], kind: 'request' });
          }
          if (right.length > 0) {
            points.push({
              cylinder: right[right.length - 1],
              kind: 'request',
              isReturnJump: left.length > 0,
            });
            for (let i = right.length - 2; i >= 0; i--) {
              points.push({ cylinder: right[i], kind: 'request' });
            }
          }
        }
      }
    }
  }

  const stepsMath: { from: number; to: number; dist: number; isJump?: boolean }[] = [];
  let totalMovement = 0;
  let movementExclJump = 0;

  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1].cylinder;
    const to = points[i].cylinder;
    const dist = Math.abs(to - from);
    const isJump = Boolean(points[i].isReturnJump);
    stepsMath.push({ from, to, dist, isJump });
    totalMovement += dist;
    if (!isJump) movementExclJump += dist;
  }

  return {
    algo,
    points,
    totalMovement,
    movementExclJump,
    avgSeek: requests.length > 0 ? totalMovement / requests.length : 0,
    stepsMath,
  };
}

interface DiskSchedulingLabProps {
  onAskAgent?: (prompt: string) => void;
}

export const DiskSchedulingLab: React.FC<DiskSchedulingLabProps> = ({
  onAskAgent,
}) => {
  const [algo, setAlgo] = useState<DiskAlgo>('scan');
  const [queueInput, setQueueInput] = useState<string>(DISK_PRESETS[0].queue);
  const [head, setHead] = useState<number>(DISK_PRESETS[0].head);
  const [maxCyl, setMaxCyl] = useState<number>(DISK_PRESETS[0].maxCyl);
  const [direction, setDirection] = useState<'up' | 'down'>(DISK_PRESETS[0].dir);

  const requests = useMemo(
    () => parseDiskQueue(queueInput, maxCyl),
    [queueInput, maxCyl]
  );

  const sim = useMemo(
    () => runDiskScheduling(requests, head, maxCyl, direction, algo),
    [requests, head, maxCyl, direction, algo]
  );

  const allComparison = useMemo(() => {
    const algos: DiskAlgo[] = ['fcfs', 'sstf', 'scan', 'cscan', 'look', 'clook'];
    return algos.map((a) =>
      runDiskScheduling(requests, head, maxCyl, direction, a)
    );
  }, [requests, head, maxCyl, direction]);

  const minTotal = useMemo(
    () =>
      allComparison.length > 0
        ? Math.min(...allComparison.map((c) => c.totalMovement))
        : 0,
    [allComparison]
  );
  const maxTotal = useMemo(
    () =>
      allComparison.length > 0
        ? Math.max(1, ...allComparison.map((c) => c.totalMovement))
        : 1,
    [allComparison]
  );

  // SVG Layout Geometry
  const svgWidth = 760;
  const padLeft = 48;
  const padRight = 36;
  const padTop = 52;
  const rowStep = 34;
  const svgHeight = Math.max(240, padTop + sim.points.length * rowStep + 26);
  const plotW = svgWidth - padLeft - padRight;

  const cylToX = (c: number) =>
    padLeft + (Math.max(0, Math.min(maxCyl, c)) / Math.max(1, maxCyl)) * plotW;

  const axisTicks = useMemo(() => {
    const set = new Set<number>([
      0,
      Math.round(maxCyl * 0.25),
      Math.round(maxCyl * 0.5),
      Math.round(maxCyl * 0.75),
      maxCyl,
    ]);
    return Array.from(set).sort((a, b) => a - b);
  }, [maxCyl]);

  return (
    <div className="space-y-6">
      {/* Top Controls + Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Disk Arm Scheduling Algorithm
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Cylinders 0 .. {maxCyl}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {(Object.keys(DISK_ALGO_META) as DiskAlgo[]).map((key) => {
              const active = algo === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAlgo(key)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {DISK_ALGO_META[key].short}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            {DISK_ALGO_META[algo].desc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="sm:col-span-6">
              <label
                htmlFor="disk-queue"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Cylinder Request Queue
              </label>
              <input
                id="disk-queue"
                type="text"
                value={queueInput}
                onChange={(e) => setQueueInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="disk-head"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Start Head
              </label>
              <input
                id="disk-head"
                type="number"
                min={0}
                max={maxCyl}
                value={head}
                onChange={(e) =>
                  setHead(
                    Math.max(0, Math.min(maxCyl, parseInt(e.target.value, 10) || 0))
                  )
                }
                className="w-full px-2.5 py-2 rounded-xl font-mono text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="disk-max"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Max Cyl
              </label>
              <input
                id="disk-max"
                type="number"
                min={50}
                max={999}
                value={maxCyl}
                onChange={(e) => {
                  const val = Math.max(
                    50,
                    Math.min(999, parseInt(e.target.value, 10) || 199)
                  );
                  setMaxCyl(val);
                  if (head > val) setHead(val);
                }}
                className="w-full px-2.5 py-2 rounded-xl font-mono text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Direction
              </span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setDirection('down')}
                  title="Toward 0 (Left / Down)"
                  className={`py-2 rounded-lg flex items-center justify-center border text-xs font-bold transition-colors ${
                    direction === 'down'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('up')}
                  title={`Toward ${maxCyl} (Right / Up)`}
                  className={`py-2 rounded-lg flex items-center justify-center border text-xs font-bold transition-colors ${
                    direction === 'up'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Disk Queue Presets
              </h3>
            </div>
            <div className="space-y-2">
              {DISK_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setQueueInput(p.queue);
                    setHead(p.head);
                    setMaxCyl(p.maxCyl);
                    setDirection(p.dir);
                  }}
                  className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-400 transition-colors"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {p.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {p.note}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {onAskAgent && (
            <button
              type="button"
              onClick={() =>
                onAskAgent(
                  `Compare ${DISK_ALGO_META[algo].short} (total movement = ${sim.totalMovement} cylinders) with LOOK and C-SCAN for head=${head}, direction=${direction}, queue [${requests.join(
                    ', '
                  )}]. Why does C-SCAN give more uniform wait times than SCAN?`
                )
              }
              className="mt-3 w-full py-2 px-3 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
            >
              Ask OS Tutor: SCAN vs C-SCAN vs LOOK
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Total Head Movement ({DISK_ALGO_META[algo].short})
          </div>
          <div className="mt-1 text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
            {sim.totalMovement}
            <span className="text-xs font-normal text-slate-400 ml-1.5">
              cylinders
            </span>
          </div>
          {(algo === 'cscan' || algo === 'clook') &&
            sim.movementExclJump !== sim.totalMovement && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Excl. circular return jump: {sim.movementExclJump} cylinders
              </div>
            )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Average Seek Distance
          </div>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {sim.avgSeek.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1.5">
              cyl/req
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Across {requests.length} pending requests
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Visit Order Sequence
          </div>
          <div className="mt-1.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 break-words leading-relaxed">
            {sim.points.map((p) => p.cylinder).join(' → ')}
          </div>
        </div>
      </div>

      {/* Main SVG Trajectory Plot + Seek Math */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Head-Movement Trajectory Plot — {DISK_ALGO_META[algo].label}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Horizontal axis = cylinder number (0 to {maxCyl}); vertical axis
                = step sequence (top to bottom).
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Start
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Request
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Boundary
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[540px] h-auto"
              role="img"
              aria-label="Disk head trajectory plot"
            >
              {/* Top Axis Line */}
              <line
                x1={padLeft}
                y1={padTop - 16}
                x2={svgWidth - padRight}
                y2={padTop - 16}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth={2}
              />

              {/* Vertical Gridlines & Axis Ticks */}
              {axisTicks.map((t) => {
                const x = cylToX(t);
                return (
                  <g key={t}>
                    <line
                      x1={x}
                      y1={padTop - 22}
                      x2={x}
                      y2={svgHeight - 16}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <text
                      x={x}
                      y={padTop - 28}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono font-semibold"
                    >
                      {t}
                    </text>
                  </g>
                );
              })}

              {/* Step segments */}
              {sim.points.map((pt, idx) => {
                if (idx === 0) return null;
                const prev = sim.points[idx - 1];
                const x1 = cylToX(prev.cylinder);
                const y1 = padTop + (idx - 1) * rowStep;
                const x2 = cylToX(pt.cylinder);
                const y2 = padTop + idx * rowStep;
                const isJump = Boolean(pt.isReturnJump);
                return (
                  <line
                    key={`seg-${idx}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className={
                      isJump
                        ? 'stroke-amber-500 dark:stroke-amber-400'
                        : 'stroke-indigo-500 dark:stroke-indigo-400'
                    }
                    strokeWidth={isJump ? 2 : 2.5}
                    strokeDasharray={isJump ? '6 4' : undefined}
                  />
                );
              })}

              {/* Numbered Visit Markers */}
              {sim.points.map((pt, idx) => {
                const x = cylToX(pt.cylinder);
                const y = padTop + idx * rowStep;
                const fillClass =
                  pt.kind === 'start'
                    ? 'fill-emerald-500'
                    : pt.kind === 'boundary' || pt.kind === 'wrap_target'
                    ? 'fill-amber-500'
                    : 'fill-indigo-600 dark:fill-indigo-500';
                const labelRight = x < svgWidth - 105;
                return (
                  <g key={`pt-${idx}`}>
                    {/* Left step index */}
                    <text
                      x={16}
                      y={y + 4}
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      #{idx}
                    </text>
                    <circle
                      cx={x}
                      cy={y}
                      r={7}
                      className={`${fillClass} stroke-white dark:stroke-slate-900`}
                      strokeWidth={2}
                    />
                    <text
                      x={labelRight ? x + 11 : x - 11}
                      y={y + 4}
                      textAnchor={labelRight ? 'start' : 'end'}
                      className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold"
                    >
                      {pt.cylinder}
                      {pt.kind === 'start'
                        ? ' (Head)'
                        : pt.isReturnJump
                        ? ' (Jump)'
                        : pt.kind === 'boundary'
                        ? ' (End)'
                        : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Step-by-Step Seek Math */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Step-by-Step Seek Distance Math
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words">
              {sim.stepsMath.length === 0 ? (
                <span>No pending requests.</span>
              ) : (
                <>
                  {sim.stepsMath.map((s, idx) => (
                    <span key={idx}>
                      <span
                        className={
                          s.isJump
                            ? 'text-amber-600 dark:text-amber-400 font-semibold'
                            : ''
                        }
                      >
                        |{s.from} − {s.to}|
                      </span>
                      <span className="text-slate-400"> ({s.dist})</span>
                      {idx < sim.stepsMath.length - 1 ? ' + ' : ''}
                    </span>
                  ))}
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {' '}
                    = {sim.totalMovement} cylinders
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Compare All 6 Algorithms Bar Chart */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Compare All 6 Algorithms
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Total cylinder head movement for current queue &amp; direction (
              {direction === 'up' ? `toward ${maxCyl}` : 'toward 0'}). Click any
              bar to inspect its trajectory.
            </p>

            <div className="space-y-3">
              {allComparison.map((res) => {
                const pct = Math.max(8, (res.totalMovement / maxTotal) * 100);
                const isBest = res.totalMovement === minTotal;
                const isSelected = res.algo === algo;
                return (
                  <button
                    key={res.algo}
                    type="button"
                    onClick={() => setAlgo(res.algo)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                        {DISK_ALGO_META[res.algo].short}
                        {isBest && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" /> Best
                          </span>
                        )}
                      </span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {res.totalMovement} cyl
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          isBest
                            ? 'bg-emerald-500'
                            : isSelected
                            ? 'bg-indigo-600'
                            : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong className="text-slate-800 dark:text-slate-200">
              Exam Tip:
            </strong>{' '}
            SCAN &amp; C-SCAN always hit disk boundaries (0 / {maxCyl}) when
            reversing; LOOK &amp; C-LOOK save unnecessary seeks by turning right
            at the extreme requested cylinder!
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiskSchedulingLab;
