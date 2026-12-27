import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lock,
} from 'lucide-react';

interface SafetyStep {
  stepNumber: number;
  selectedProcess: number;
  workBefore: number[];
  needUsed: number[];
  allocationReleased: number[];
  workAfter: number[];
  skippedCandidates: { process: number; reason: string }[];
}

interface SafetyResult {
  isValidMatrix: boolean;
  invalidCells: { p: number; r: number }[];
  isSafe: boolean;
  safeSequence: number[];
  deadlockedProcesses: number[];
  steps: SafetyStep[];
  finalWork: number[];
  need: number[][];
}

interface BankerPreset {
  name: string;
  tagline: string;
  available: number[];
  allocation: number[][];
  max: number[][];
  sampleRequests: { label: string; processIdx: number; vector: number[] }[];
}

const RESOURCE_LABELS = ['R0 (A)', 'R1 (B)', 'R2 (C)'];

const BANKER_PRESETS: BankerPreset[] = [
  {
    name: 'Silberschatz Classic Safe',
    tagline: 'Textbook 5-process, 3-resource snapshot (Safe)',
    available: [3, 3, 2],
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2],
    ],
    max: [
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3],
    ],
    sampleRequests: [
      { label: 'P1 req (1,0,2) → Safe Grant', processIdx: 1, vector: [1, 0, 2] },
      { label: 'P2 req (4,0,0) → Must Wait', processIdx: 2, vector: [4, 0, 0] },
      { label: 'P4 req (3,3,0) → Unsafe Trap', processIdx: 4, vector: [3, 3, 0] },
    ],
  },
  {
    name: 'Unsafe Deadlock Trap',
    tagline: 'P0 finishes, then P1–P4 circularly block on insufficient Work',
    available: [1, 0, 1],
    allocation: [
      [0, 1, 0],
      [2, 1, 0],
      [1, 0, 2],
      [1, 1, 1],
      [0, 0, 2],
    ],
    max: [
      [1, 1, 1],
      [4, 3, 2],
      [3, 3, 3],
      [3, 2, 3],
      [2, 2, 4],
    ],
    sampleRequests: [
      { label: 'P0 req (1,0,1) → Exceeds Need? Check', processIdx: 0, vector: [1, 0, 1] },
      { label: 'P1 req (1,0,0) → Still Unsafe', processIdx: 1, vector: [1, 0, 0] },
    ],
  },
  {
    name: 'Tight Margin Safe',
    tagline: 'Razor-thin Available [1,1,0] — only one narrow escape path',
    available: [1, 1, 0],
    allocation: [
      [1, 0, 1],
      [2, 1, 0],
      [1, 1, 2],
      [0, 2, 1],
      [1, 0, 1],
    ],
    max: [
      [3, 2, 2],
      [5, 3, 3],
      [2, 2, 2],
      [3, 4, 3],
      [4, 3, 4],
    ],
    sampleRequests: [
      { label: 'P2 req (1,1,0) → Safe Grant', processIdx: 2, vector: [1, 1, 0] },
      { label: 'P0 req (1,1,0) → Unsafe (Blocks P2!)', processIdx: 0, vector: [1, 1, 0] },
    ],
  },
];

function vecLeq(a: number[], b: number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] > b[i]) return false;
  }
  return true;
}

function fmtVec(v: number[]): string {
  return `[${v.join(', ')}]`;
}

export function runBankersSafety(
  allocation: number[][],
  max: number[][],
  available: number[]
): SafetyResult {
  const n = allocation.length;
  const m = available.length;
  const invalidCells: { p: number; r: number }[] = [];

  const need: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: m }, (_, j) => {
      const diff = max[i][j] - allocation[i][j];
      if (diff < 0) invalidCells.push({ p: i, r: j });
      return diff;
    })
  );

  if (invalidCells.length > 0) {
    return {
      isValidMatrix: false,
      invalidCells,
      isSafe: false,
      safeSequence: [],
      deadlockedProcesses: Array.from({ length: n }, (_, i) => i),
      steps: [],
      finalWork: [...available],
      need,
    };
  }

  const work = [...available];
  const finish: boolean[] = Array(n).fill(false);
  const safeSequence: number[] = [];
  const steps: SafetyStep[] = [];

  let progress = true;
  while (progress && safeSequence.length < n) {
    progress = false;
    const skipped: { process: number; reason: string }[] = [];

    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      if (vecLeq(need[i], work)) {
        const workBefore = [...work];
        for (let j = 0; j < m; j++) {
          work[j] += allocation[i][j];
        }
        finish[i] = true;
        safeSequence.push(i);
        steps.push({
          stepNumber: steps.length + 1,
          selectedProcess: i,
          workBefore,
          needUsed: [...need[i]],
          allocationReleased: [...allocation[i]],
          workAfter: [...work],
          skippedCandidates: [...skipped],
        });
        progress = true;
        break; // Standard lowest-index re-scan after releasing resources
      } else {
        const failingRes = need[i]
          .map((val, j) => (val > work[j] ? `R${j}:${val}>${work[j]}` : null))
          .filter(Boolean)
          .join(', ');
        skipped.push({ process: i, reason: failingRes });
      }
    }
  }

  const deadlockedProcesses = finish
    .map((f, idx) => (!f ? idx : -1))
    .filter((idx) => idx !== -1);

  return {
    isValidMatrix: true,
    invalidCells: [],
    isSafe: deadlockedProcesses.length === 0,
    safeSequence,
    deadlockedProcesses,
    steps,
    finalWork: work,
    need,
  };
}

interface BankersDeadlockLabProps {
  onAskAgent?: (prompt: string) => void;
}

export const BankersDeadlockLab: React.FC<BankersDeadlockLabProps> = ({
  onAskAgent,
}) => {
  const [activePresetIdx, setActivePresetIdx] = useState<number>(0);
  const [available, setAvailable] = useState<number[]>([
    ...BANKER_PRESETS[0].available,
  ]);
  const [allocation, setAllocation] = useState<number[][]>(
    BANKER_PRESETS[0].allocation.map((r) => [...r])
  );
  const [max, setMax] = useState<number[][]>(
    BANKER_PRESETS[0].max.map((r) => [...r])
  );

  // Resource Request Tester state
  const [reqProcess, setReqProcess] = useState<number>(1);
  const [reqVector, setReqVector] = useState<number[]>([1, 0, 2]);

  const safety = useMemo(
    () => runBankersSafety(allocation, max, available),
    [allocation, max, available]
  );

  const requestEvaluation = useMemo(() => {
    if (!safety.isValidMatrix) {
      return {
        validBase: false,
        leqNeed: false,
        leqAvail: false,
        hypotheticalSafety: null as SafetyResult | null,
        verdict: 'invalid' as 'invalid' | 'exceeds_need' | 'must_wait' | 'unsafe_deny' | 'grant',
      };
    }
    const needRow = safety.need[reqProcess] ?? [0, 0, 0];
    const leqNeed = vecLeq(reqVector, needRow);
    const leqAvail = vecLeq(reqVector, available);

    if (!leqNeed) {
      return {
        validBase: true,
        leqNeed: false,
        leqAvail,
        hypotheticalSafety: null,
        verdict: 'exceeds_need' as const,
      };
    }
    if (!leqAvail) {
      return {
        validBase: true,
        leqNeed: true,
        leqAvail: false,
        hypotheticalSafety: null,
        verdict: 'must_wait' as const,
      };
    }

    const newAvail = available.map((v, j) => v - reqVector[j]);
    const newAlloc = allocation.map((row, i) =>
      i === reqProcess ? row.map((v, j) => v + reqVector[j]) : [...row]
    );
    const hypotheticalSafety = runBankersSafety(newAlloc, max, newAvail);
    return {
      validBase: true,
      leqNeed: true,
      leqAvail: true,
      hypotheticalSafety,
      verdict: hypotheticalSafety.isSafe
        ? ('grant' as const)
        : ('unsafe_deny' as const),
    };
  }, [safety, reqProcess, reqVector, available, allocation, max]);

  const loadPreset = (idx: number) => {
    const preset = BANKER_PRESETS[idx];
    setActivePresetIdx(idx);
    setAvailable([...preset.available]);
    setAllocation(preset.allocation.map((r) => [...r]));
    setMax(preset.max.map((r) => [...r]));
    if (preset.sampleRequests[0]) {
      setReqProcess(preset.sampleRequests[0].processIdx);
      setReqVector([...preset.sampleRequests[0].vector]);
    }
  };

  const updateCell = (
    matrix: 'allocation' | 'max',
    p: number,
    r: number,
    val: string
  ) => {
    const n = Math.max(0, Math.min(30, parseInt(val, 10) || 0));
    if (matrix === 'allocation') {
      setAllocation((prev) =>
        prev.map((row, i) => (i === p ? row.map((c, j) => (j === r ? n : c)) : row))
      );
    } else {
      setMax((prev) =>
        prev.map((row, i) => (i === p ? row.map((c, j) => (j === r ? n : c)) : row))
      );
    }
  };

  const updateAvail = (r: number, val: string) => {
    const n = Math.max(0, Math.min(30, parseInt(val, 10) || 0));
    setAvailable((prev) => prev.map((c, j) => (j === r ? n : c)));
  };

  const updateReqVec = (r: number, val: string) => {
    const n = Math.max(0, Math.min(30, parseInt(val, 10) || 0));
    setReqVector((prev) => prev.map((c, j) => (j === r ? n : c)));
  };

  const applyGrantedRequest = () => {
    if (requestEvaluation.verdict !== 'grant') return;
    setAvailable((prev) => prev.map((v, j) => v - reqVector[j]));
    setAllocation((prev) =>
      prev.map((row, i) =>
        i === reqProcess ? row.map((v, j) => v + reqVector[j]) : row
      )
    );
  };

  const currentPreset = BANKER_PRESETS[activePresetIdx];

  return (
    <div className="space-y-6">
      {/* Top Bar: Presets + Verdict Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Deadlock Snapshots
              </h3>
            </div>
            <button
              type="button"
              onClick={() => loadPreset(activePresetIdx)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
          <div className="space-y-2">
            {BANKER_PRESETS.map((preset, idx) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => loadPreset(idx)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                  activePresetIdx === idx
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-indigo-400'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {preset.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {preset.tagline}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Safety Verdict */}
        <div
          className={`lg:col-span-7 rounded-2xl p-5 border shadow-sm flex flex-col justify-between ${
            !safety.isValidMatrix
              ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
              : safety.isSafe
              ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
              : 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {!safety.isValidMatrix ? (
                  <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
                ) : safety.isSafe ? (
                  <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {!safety.isValidMatrix
                      ? 'Invalid State: Allocation Exceeds Max Claim'
                      : safety.isSafe
                      ? 'SAFE STATE VERIFIED'
                      : 'UNSAFE STATE — DEADLOCK POSSIBLE'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {!safety.isValidMatrix
                      ? 'Ensure Allocation[i][j] ≤ Max[i][j] for every highlighted red cell.'
                      : safety.isSafe
                      ? `All ${allocation.length} processes can complete without deadlock. Final Work = ${fmtVec(safety.finalWork)}.`
                      : `Safety algorithm stalled after ${safety.safeSequence.length} process(es). Remaining processes cannot satisfy Need ≤ Work ${fmtVec(safety.finalWork)}.`}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shrink-0">
                O(m·n²)
              </span>
            </div>

            {/* Safe Sequence or Deadlocked Set */}
            {safety.isValidMatrix && (
              <div className="mt-4">
                {safety.isSafe ? (
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-2">
                      Safe Execution Sequence
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {safety.safeSequence.map((pIdx, i) => (
                        <React.Fragment key={pIdx}>
                          <span className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-mono text-xs font-bold shadow-xs">
                            P{pIdx}
                          </span>
                          {i < safety.safeSequence.length - 1 && (
                            <ArrowRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {safety.safeSequence.length > 0 && (
                      <div className="text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-semibold">Completed before stall:</span>{' '}
                        <span className="font-mono">
                          {safety.safeSequence.map((p) => `P${p}`).join(' → ')}
                        </span>
                      </div>
                    )}
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300 mb-1.5">
                        Unfinished / Deadlocked Process Set
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {safety.deadlockedProcesses.map((pIdx) => (
                          <span
                            key={pIdx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-mono text-xs font-bold"
                          >
                            <Lock className="w-3 h-3" />P{pIdx} (Need{' '}
                            {fmtVec(safety.need[pIdx])})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {onAskAgent && (
            <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onAskAgent(
                    `Explain Banker's Algorithm safety vs unsafe state! In my current lab snapshot Available=${fmtVec(
                      available
                    )}, state is ${
                      safety.isSafe
                        ? `SAFE with sequence <${safety.safeSequence
                            .map((p) => `P${p}`)
                            .join(', ')}>`
                        : `UNSAFE with blocked set {${safety.deadlockedProcesses
                            .map((p) => `P${p}`)
                            .join(', ')}}`
                    }. Why does Unsafe not always mean immediate Deadlock?`
                  )
                }
                className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline"
              >
                Ask OS Tutor: Unsafe vs Deadlock →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Editable Matrices: Available, Allocation, Max, Need */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              System Resource Matrices (Editable)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Modify Available, Allocation, or Max values — Need = Max −
              Allocation and Safety Trace recompute instantaneously.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-indigo-50/80 dark:bg-indigo-950/40 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800">
            <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300 mr-1">
              Available:
            </span>
            {available.map((val, j) => (
              <div key={j} className="flex items-center gap-1">
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  R{j}
                </span>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={val}
                  onChange={(e) => updateAvail(j, e.target.value)}
                  aria-label={`Available R${j}`}
                  className="w-12 px-1.5 py-1 text-center font-mono text-xs font-bold rounded-lg bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 px-2 text-left font-semibold">Process</th>
                <th
                  colSpan={3}
                  className="py-2 px-2 text-center font-semibold border-l border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400"
                >
                  Allocation
                </th>
                <th
                  colSpan={3}
                  className="py-2 px-2 text-center font-semibold border-l border-slate-200 dark:border-slate-800 text-violet-600 dark:text-violet-400"
                >
                  Max Claim
                </th>
                <th
                  colSpan={3}
                  className="py-2 px-2 text-center font-semibold border-l border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400"
                >
                  Need (Max − Alloc)
                </th>
              </tr>
              <tr className="text-[10px] font-mono text-slate-400 border-b border-slate-100 dark:border-slate-800/80">
                <th className="py-1.5 px-2 text-left">ID</th>
                {[0, 1, 2].map((r) => (
                  <th
                    key={`al-${r}`}
                    className={`py-1.5 px-1 text-center ${
                      r === 0 ? 'border-l border-slate-200 dark:border-slate-800' : ''
                    }`}
                  >
                    {RESOURCE_LABELS[r]}
                  </th>
                ))}
                {[0, 1, 2].map((r) => (
                  <th
                    key={`mx-${r}`}
                    className={`py-1.5 px-1 text-center ${
                      r === 0 ? 'border-l border-slate-200 dark:border-slate-800' : ''
                    }`}
                  >
                    {RESOURCE_LABELS[r]}
                  </th>
                ))}
                {[0, 1, 2].map((r) => (
                  <th
                    key={`nd-${r}`}
                    className={`py-1.5 px-1 text-center ${
                      r === 0 ? 'border-l border-slate-200 dark:border-slate-800' : ''
                    }`}
                  >
                    {RESOURCE_LABELS[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {allocation.map((allocRow, pIdx) => {
                const isDeadlocked =
                  safety.isValidMatrix &&
                  safety.deadlockedProcesses.includes(pIdx);
                return (
                  <tr
                    key={pIdx}
                    className={
                      isDeadlocked
                        ? 'bg-rose-50/50 dark:bg-rose-950/20'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                    }
                  >
                    <td className="py-2 px-2 font-mono font-bold text-slate-900 dark:text-slate-100">
                      P{pIdx}
                    </td>
                    {allocRow.map((val, rIdx) => (
                      <td
                        key={`a-${pIdx}-${rIdx}`}
                        className={`py-1.5 px-1 text-center ${
                          rIdx === 0
                            ? 'border-l border-slate-200 dark:border-slate-800'
                            : ''
                        }`}
                      >
                        <input
                          type="number"
                          min={0}
                          max={30}
                          value={val}
                          onChange={(e) =>
                            updateCell('allocation', pIdx, rIdx, e.target.value)
                          }
                          aria-label={`Allocation P${pIdx} R${rIdx}`}
                          className="w-12 px-1 py-1 text-center font-mono text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                    ))}
                    {max[pIdx].map((val, rIdx) => (
                      <td
                        key={`m-${pIdx}-${rIdx}`}
                        className={`py-1.5 px-1 text-center ${
                          rIdx === 0
                            ? 'border-l border-slate-200 dark:border-slate-800'
                            : ''
                        }`}
                      >
                        <input
                          type="number"
                          min={0}
                          max={30}
                          value={val}
                          onChange={(e) =>
                            updateCell('max', pIdx, rIdx, e.target.value)
                          }
                          aria-label={`Max P${pIdx} R${rIdx}`}
                          className="w-12 px-1 py-1 text-center font-mono text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                      </td>
                    ))}
                    {safety.need[pIdx].map((val, rIdx) => (
                      <td
                        key={`n-${pIdx}-${rIdx}`}
                        className={`py-1.5 px-1 text-center font-mono font-bold ${
                          rIdx === 0
                            ? 'border-l border-slate-200 dark:border-slate-800'
                            : ''
                        } ${
                          val < 0
                            ? 'text-rose-600 dark:text-rose-400 bg-rose-100/80 dark:bg-rose-950/60'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Step-by-Step Safety Trace & Resource Request Tester */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Step-by-Step Safety Trace */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Banker&apos;s Safety Algorithm Execution Trace
            </h3>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Initial Work = {fmtVec(available)}
            </span>
          </div>

          {!safety.isValidMatrix ? (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-200">
              Fix negative Need entries (Allocation &gt; Max) to run the safety
              trace.
            </div>
          ) : safety.steps.length === 0 ? (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200">
              <strong>Immediate Stall at Step 1:</strong> No process satisfies{' '}
              <code>Need[i] ≤ Work {fmtVec(available)}</code>. All{' '}
              {allocation.length} processes are deadlocked!
            </div>
          ) : (
            <div className="space-y-2.5">
              {safety.steps.map((st) => (
                <div
                  key={st.stepNumber}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-[11px] font-bold flex items-center justify-center">
                        {st.stepNumber}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        Select P{st.selectedProcess}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 font-mono text-[11px]">
                        Need {fmtVec(st.needUsed)} ≤ Work {fmtVec(st.workBefore)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      Work ← {fmtVec(st.workBefore)} + Alloc{' '}
                      {fmtVec(st.allocationReleased)} ={' '}
                      <strong className="text-indigo-600 dark:text-indigo-400">
                        {fmtVec(st.workAfter)}
                      </strong>
                    </span>
                  </div>
                  {st.skippedCandidates.length > 0 && (
                    <div className="mt-1.5 pl-8 text-[11px] text-slate-500 dark:text-slate-400">
                      Skipped earlier:{' '}
                      {st.skippedCandidates
                        .map((s) => `P${s.process} (${s.reason})`)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              ))}

              {!safety.isSafe && (
                <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/80 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200">
                  <strong>Stall after Step {safety.steps.length}:</strong> With
                  Work = <code>{fmtVec(safety.finalWork)}</code>, none of{' '}
                  <code>
                    {safety.deadlockedProcesses.map((p) => `P${p}`).join(', ')}
                  </code>{' '}
                  can proceed.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interactive Resource Request Tester */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Play className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Resource-Request Algorithm Tester
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Test whether granting a dynamic request from P<sub>i</sub> keeps
              the system safe.
            </p>

            {/* Sample Quick Tests */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {currentPreset.sampleRequests.map((sr) => (
                <button
                  key={sr.label}
                  type="button"
                  onClick={() => {
                    setReqProcess(sr.processIdx);
                    setReqVector([...sr.vector]);
                  }}
                  className="text-[11px] px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  {sr.label}
                </button>
              ))}
            </div>

            {/* Request Picker */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-3 mb-4">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="req-proc"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Process:
                </label>
                <select
                  id="req-proc"
                  value={reqProcess}
                  onChange={(e) => setReqProcess(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg text-xs font-mono font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {allocation.map((_, idx) => (
                    <option key={idx} value={idx}>
                      P{idx}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Request:
                </span>
                {reqVector.map((v, j) => (
                  <input
                    key={j}
                    type="number"
                    min={0}
                    max={30}
                    value={v}
                    onChange={(e) => updateReqVec(j, e.target.value)}
                    aria-label={`Request R${j}`}
                    className="w-12 px-1.5 py-1 text-center font-mono text-xs font-bold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                ))}
              </div>
            </div>

            {/* 3-Step Verification Checklist */}
            <div className="space-y-2 text-xs">
              <div
                className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                  requestEvaluation.leqNeed
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                    : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900'
                }`}
              >
                {requestEvaluation.leqNeed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Step 1: Request ≤ Need[P{reqProcess}]
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {fmtVec(reqVector)} ≤{' '}
                    {fmtVec(safety.need[reqProcess] ?? [0, 0, 0])} →{' '}
                    {requestEvaluation.leqNeed
                      ? 'PASS'
                      : 'ERROR (Exceeded max claim!)'}
                  </div>
                </div>
              </div>

              <div
                className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                  !requestEvaluation.leqNeed
                    ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                    : requestEvaluation.leqAvail
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                    : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900'
                }`}
              >
                {requestEvaluation.leqAvail && requestEvaluation.leqNeed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Step 2: Request ≤ Available
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {fmtVec(reqVector)} ≤ {fmtVec(available)} →{' '}
                    {!requestEvaluation.leqNeed
                      ? 'Skipped'
                      : requestEvaluation.leqAvail
                      ? 'PASS'
                      : 'WAIT (Insufficient resources right now)'}
                  </div>
                </div>
              </div>

              <div
                className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                  !requestEvaluation.hypotheticalSafety
                    ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                    : requestEvaluation.hypotheticalSafety.isSafe
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                    : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900'
                }`}
              >
                {requestEvaluation.hypotheticalSafety?.isSafe ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Step 3: Hypothetical Allocation Safety Check
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    {!requestEvaluation.hypotheticalSafety ? (
                      'Requires Steps 1 & 2 to pass.'
                    ) : requestEvaluation.hypotheticalSafety.isSafe ? (
                      <span>
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          GRANT IMMEDIATELY!
                        </strong>{' '}
                        New Safe Sequence:{' '}
                        <code className="font-mono font-bold">
                          &lt;
                          {requestEvaluation.hypotheticalSafety.safeSequence
                            .map((p) => `P${p}`)
                            .join(', ')}
                          &gt;
                        </code>
                      </span>
                    ) : (
                      <span>
                        <strong className="text-rose-700 dark:text-rose-400">
                          DENY &amp; ROLLBACK!
                        </strong>{' '}
                        Granting leads to unsafe state (blocked:{' '}
                        <code className="font-mono">
                          {requestEvaluation.hypotheticalSafety.deadlockedProcesses
                            .map((p) => `P${p}`)
                            .join(', ')}
                        </code>
                        ). P{reqProcess} must wait.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {requestEvaluation.verdict === 'grant' && (
            <button
              type="button"
              onClick={applyGrantedRequest}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Commit Grant: Allocate {fmtVec(reqVector)} to P{reqProcess}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BankersDeadlockLab;
