import React, { useMemo, useState } from 'react';
import {
  Layers,
  Calculator,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  XCircle,
  Gauge,
  RefreshCw,
} from 'lucide-react';

export type PageAlgo = 'fifo' | 'lru' | 'optimal' | 'clock';

interface PageStep {
  step: number;
  page: number;
  frames: (number | null)[];
  refBits?: (number | null)[];
  clockHand?: number;
  isHit: boolean;
  evicted: number | null;
  loadedSlot: number;
}

interface PageSimResult {
  algo: PageAlgo;
  steps: PageStep[];
  faults: number;
  hits: number;
  hitRatio: number;
  faultRate: number;
}

const ALGO_INFO: Record<
  PageAlgo,
  { label: string; short: string; desc: string; stackAlgo: boolean }
> = {
  fifo: {
    label: 'FIFO (First-In, First-Out)',
    short: 'FIFO',
    desc: 'Evicts the oldest loaded page in memory. Simple queue, but suffers from Belady’s Anomaly.',
    stackAlgo: false,
  },
  lru: {
    label: 'LRU (Least Recently Used)',
    short: 'LRU',
    desc: 'Evicts the page untouched for the longest time. Stack algorithm — immune to Belady’s Anomaly.',
    stackAlgo: true,
  },
  optimal: {
    label: 'Optimal (Belady’s MIN)',
    short: 'Optimal',
    desc: 'Evicts the page not needed for the longest time in the future. Theoretical lower bound on faults.',
    stackAlgo: true,
  },
  clock: {
    label: 'Clock (Second-Chance)',
    short: 'Clock (2nd Chance)',
    desc: 'Hardware-friendly LRU approximation using a circular hand and Reference bit R (0/1).',
    stackAlgo: false,
  },
};

const BELADY_STRING = '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5';

const PAGE_PRESETS = [
  {
    name: "Belady's Anomaly Demo",
    refString: BELADY_STRING,
    frames: 3,
    algo: 'fifo' as PageAlgo,
    note: 'FIFO gets 9 faults with 3 frames → 10 faults with 4 frames!',
  },
  {
    name: 'Silberschatz Classic (20 refs)',
    refString: '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1',
    frames: 3,
    algo: 'lru' as PageAlgo,
    note: 'Standard textbook reference string comparing FIFO(15), LRU(12), Opt(9).',
  },
  {
    name: 'Locality Working Set',
    refString: '1, 2, 3, 1, 2, 4, 1, 2, 3, 1, 2, 5, 1, 2, 3',
    frames: 3,
    algo: 'clock' as PageAlgo,
    note: 'Hot pages {1, 2} show how LRU & Clock protect active working sets.',
  },
];

export function parseRefString(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 99)
    .slice(0, 40);
}

export function runPageReplacement(
  refs: number[],
  frameCount: number,
  algo: PageAlgo
): PageSimResult {
  const f = Math.max(1, Math.min(8, frameCount));
  const frames: (number | null)[] = Array(f).fill(null);
  const steps: PageStep[] = [];
  let faults = 0;
  let hits = 0;

  // Auxiliary tracking
  let fifoPtr = 0;
  const lastUsed: number[] = Array(f).fill(-1);
  const loadedAt: number[] = Array(f).fill(-1);
  const refBits: (number | null)[] = Array(f).fill(null);
  let clockHand = 0;

  for (let i = 0; i < refs.length; i++) {
    const page = refs[i];
    const hitIdx = frames.indexOf(page);

    if (hitIdx !== -1) {
      hits++;
      lastUsed[hitIdx] = i;
      if (algo === 'clock') {
        refBits[hitIdx] = 1;
      }
      steps.push({
        step: i + 1,
        page,
        frames: [...frames],
        refBits: algo === 'clock' ? [...refBits] : undefined,
        clockHand: algo === 'clock' ? clockHand : undefined,
        isHit: true,
        evicted: null,
        loadedSlot: hitIdx,
      });
      continue;
    }

    // Page Fault
    faults++;
    const emptyIdx = frames.indexOf(null);
    let targetSlot = 0;
    let evicted: number | null = null;

    if (emptyIdx !== -1) {
      targetSlot = emptyIdx;
      frames[targetSlot] = page;
      lastUsed[targetSlot] = i;
      loadedAt[targetSlot] = i;
      if (algo === 'fifo') {
        fifoPtr = (emptyIdx + 1) % f;
      } else if (algo === 'clock') {
        refBits[targetSlot] = 1;
        clockHand = (emptyIdx + 1) % f;
      }
    } else if (algo === 'fifo') {
      targetSlot = fifoPtr;
      evicted = frames[targetSlot];
      frames[targetSlot] = page;
      loadedAt[targetSlot] = i;
      fifoPtr = (fifoPtr + 1) % f;
    } else if (algo === 'lru') {
      let minUsed = Infinity;
      for (let s = 0; s < f; s++) {
        if (lastUsed[s] < minUsed) {
          minUsed = lastUsed[s];
          targetSlot = s;
        }
      }
      evicted = frames[targetSlot];
      frames[targetSlot] = page;
      lastUsed[targetSlot] = i;
      loadedAt[targetSlot] = i;
    } else if (algo === 'optimal') {
      let farthestNext = -1;
      let tieOldest = Infinity;
      for (let s = 0; s < f; s++) {
        const curPage = frames[s]!;
        let nextUse = Infinity;
        for (let k = i + 1; k < refs.length; k++) {
          if (refs[k] === curPage) {
            nextUse = k;
            break;
          }
        }
        if (
          nextUse > farthestNext ||
          (nextUse === farthestNext && loadedAt[s] < tieOldest)
        ) {
          farthestNext = nextUse;
          tieOldest = loadedAt[s];
          targetSlot = s;
        }
      }
      evicted = frames[targetSlot];
      frames[targetSlot] = page;
      lastUsed[targetSlot] = i;
      loadedAt[targetSlot] = i;
    } else if (algo === 'clock') {
      while (true) {
        if (refBits[clockHand] === 0) {
          targetSlot = clockHand;
          evicted = frames[targetSlot];
          frames[targetSlot] = page;
          refBits[targetSlot] = 1;
          loadedAt[targetSlot] = i;
          clockHand = (clockHand + 1) % f;
          break;
        } else {
          refBits[clockHand] = 0;
          clockHand = (clockHand + 1) % f;
        }
      }
    }

    steps.push({
      step: i + 1,
      page,
      frames: [...frames],
      refBits: algo === 'clock' ? [...refBits] : undefined,
      clockHand: algo === 'clock' ? clockHand : undefined,
      isHit: false,
      evicted,
      loadedSlot: targetSlot,
    });
  }

  const total = refs.length || 1;
  return {
    algo,
    steps,
    faults,
    hits,
    hitRatio: (hits / total) * 100,
    faultRate: (faults / total) * 100,
  };
}

function formatBytesPower2(expBits: number, multiplierBytes: number): string {
  // Returns readable size for 2^expBits * multiplierBytes without JS precision blowup
  const mulBits = Math.log2(multiplierBytes);
  const totalBits = expBits + mulBits;
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
  const unitIdx = Math.min(units.length - 1, Math.floor(totalBits / 10));
  const remBits = totalBits - unitIdx * 10;
  if (remBits > 30) {
    return `2^${totalBits.toFixed(0)} B`;
  }
  const value = Math.pow(2, remBits);
  const formatted =
    value >= 1000
      ? value.toLocaleString(undefined, { maximumFractionDigits: 1 })
      : Number.isInteger(value)
      ? value.toString()
      : value.toFixed(2);
  return `${formatted} ${units[unitIdx]}`;
}

function formatTimeNs(ns: number): string {
  if (ns >= 1_000_000) return `${(ns / 1_000_000).toFixed(3)} ms`;
  if (ns >= 1_000) return `${(ns / 1_000).toFixed(2)} µs`;
  return `${ns.toFixed(2)} ns`;
}

interface MemoryPagingLabProps {
  onAskAgent?: (prompt: string) => void;
}

const PAGE_SIZE_OPTIONS = [
  { label: '512 B', bytes: 512, bits: 9 },
  { label: '1 KB', bytes: 1024, bits: 10 },
  { label: '2 KB', bytes: 2048, bits: 11 },
  { label: '4 KB', bytes: 4096, bits: 12 },
  { label: '8 KB', bytes: 8192, bits: 13 },
  { label: '16 KB', bytes: 16384, bits: 14 },
  { label: '64 KB', bytes: 65536, bits: 16 },
  { label: '1 MB', bytes: 1048576, bits: 20 },
];

const PF_RATE_PRESETS = [
  { label: '0 (No faults)', val: 0 },
  { label: '10⁻⁷', val: 1e-7 },
  { label: '10⁻⁶', val: 1e-6 },
  { label: '10⁻⁵', val: 1e-5 },
  { label: '10⁻⁴', val: 1e-4 },
  { label: '10⁻³ (Thrashing)', val: 1e-3 },
];

export const MemoryPagingLab: React.FC<MemoryPagingLabProps> = ({
  onAskAgent,
}) => {
  const [subTab, setSubTab] = useState<'replacement' | 'tlb'>('replacement');

  // Tab 1: Page Replacement state
  const [algo, setAlgo] = useState<PageAlgo>('fifo');
  const [refInput, setRefInput] = useState<string>(BELADY_STRING);
  const [frames, setFrames] = useState<number>(3);
  const [showBeladyProof, setShowBeladyProof] = useState<boolean>(false);

  const refs = useMemo(() => parseRefString(refInput), [refInput]);

  const sim = useMemo(
    () => runPageReplacement(refs, frames, algo),
    [refs, frames, algo]
  );

  const allAlgoComparison = useMemo(() => {
    const algos: PageAlgo[] = ['fifo', 'lru', 'optimal', 'clock'];
    return algos.map((a) => runPageReplacement(refs, frames, a));
  }, [refs, frames]);

  const beladyComparison = useMemo(() => {
    const beladyRefs = parseRefString(BELADY_STRING);
    const algos: PageAlgo[] = ['fifo', 'lru', 'optimal', 'clock'];
    return algos.map((a) => ({
      algo: a,
      f3: runPageReplacement(beladyRefs, 3, a),
      f4: runPageReplacement(beladyRefs, 4, a),
    }));
  }, []);

  // Tab 2: Virtual Memory & TLB EAT state
  const [vaBits, setVaBits] = useState<number>(32);
  const [pageSizeBits, setPageSizeBits] = useState<number>(12); // 4 KB
  const [pteBytes, setPteBytes] = useState<number>(4);
  const [tlbHitPct, setTlbHitPct] = useState<number>(92);
  const [tlbTimeNs, setTlbTimeNs] = useState<number>(10);
  const [memTimeNs, setMemTimeNs] = useState<number>(100);
  const [pfRate, setPfRate] = useState<number>(1e-5);
  const [pfServiceMs, setPfServiceMs] = useState<number>(8);

  const vmMetrics = useMemo(() => {
    const offsetBits = Math.min(pageSizeBits, vaBits - 1);
    const vpnBits = Math.max(1, vaBits - offsetBits);
    const pageSizeBytes = Math.pow(2, offsetBits);
    const entriesPerPage = Math.max(1, Math.floor(pageSizeBytes / pteBytes));
    const innerBits = Math.floor(Math.log2(entriesPerPage));
    const outerBits = Math.max(0, vpnBits - innerBits);

    const alpha = tlbHitPct / 100;
    const tlbEatNs =
      alpha * (tlbTimeNs + memTimeNs) +
      (1 - alpha) * (tlbTimeNs + 2 * memTimeNs);
    const tlbSlowdownPct = ((tlbEatNs - memTimeNs) / memTimeNs) * 100;

    const pfServiceNs = pfServiceMs * 1_000_000;
    const demandEatWithTlbNs = (1 - pfRate) * tlbEatNs + pfRate * pfServiceNs;
    const demandEatPureMemNs = (1 - pfRate) * memTimeNs + pfRate * pfServiceNs;
    const slowdownFactor = demandEatWithTlbNs / memTimeNs;

    return {
      offsetBits,
      vpnBits,
      pageSizeBytes,
      numPagesLabel:
        vpnBits <= 30
          ? `${Math.pow(2, vpnBits).toLocaleString()} (2^${vpnBits})`
          : `2^${vpnBits} (~${Math.pow(2, vpnBits).toExponential(2)})`,
      singleLevelSize: formatBytesPower2(vpnBits, pteBytes),
      entriesPerPage,
      innerBits,
      outerBits,
      outerTableSize: formatBytesPower2(outerBits, pteBytes),
      minTwoLevelFootprint: formatBytesPower2(offsetBits, 2), // 1 outer + 1 inner page
      alpha,
      tlbEatNs,
      tlbSlowdownPct,
      pfServiceNs,
      demandEatWithTlbNs,
      demandEatPureMemNs,
      slowdownFactor,
    };
  }, [
    vaBits,
    pageSizeBits,
    pteBytes,
    tlbHitPct,
    tlbTimeNs,
    memTimeNs,
    pfRate,
    pfServiceMs,
  ]);

  const triggerBeladyDemo = () => {
    setRefInput(BELADY_STRING);
    setAlgo('fifo');
    setFrames(4);
    setShowBeladyProof(true);
  };

  return (
    <div className="space-y-5">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-sm">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('replacement')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'replacement'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            Page Replacement Simulator
          </button>
          <button
            type="button"
            onClick={() => setSubTab('tlb')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'tlb'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Calculator className="w-4 h-4" />
            Virtual Memory &amp; TLB EAT Calculator
          </button>
        </div>

        {onAskAgent && (
          <button
            type="button"
            onClick={() =>
              onAskAgent(
                subTab === 'replacement'
                  ? `Trace FIFO, LRU, and Optimal for reference string ${refs.join(
                      ' '
                    )} with ${frames} frames, and explain why Belady's Anomaly happens in FIFO but never in LRU or Optimal.`
                  : `Compute EAT for TLB hit ratio ${tlbHitPct}%, TLB lookup ${tlbTimeNs}ns, memory access ${memTimeNs}ns, page fault rate ${pfRate}, and ${vaBits}-bit virtual address with ${Math.pow(
                      2,
                      pageSizeBits
                    )}B page size.`
              )
            }
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-colors"
          >
            Ask OS Tutor About Current Setup
          </button>
        )}
      </div>

      {subTab === 'replacement' ? (
        <div className="space-y-5">
          {/* Belady's Anomaly One-Click Banner */}
          <div className="bg-gradient-to-r from-amber-50 via-rose-50 to-indigo-50 dark:from-amber-950/30 dark:via-rose-950/30 dark:to-indigo-950/30 border border-amber-300/80 dark:border-amber-800/70 rounded-2xl p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Belady&apos;s Anomaly Lab Experiment
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Can adding MORE physical RAM frames actually INCREASE page
                    faults? Test the classic string{' '}
                    <code className="font-mono font-semibold text-rose-700 dark:text-rose-300">
                      {BELADY_STRING}
                    </code>
                    .
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={triggerBeladyDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Prove Belady&apos;s Anomaly (3 vs 4 Frames)
              </button>
            </div>

            {showBeladyProof && (
              <div className="mt-4 pt-3 border-t border-amber-200/80 dark:border-amber-800/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {beladyComparison.map(({ algo: aKey, f3, f4 }) => {
                  const anomaly = f4.faults > f3.faults;
                  return (
                    <div
                      key={aKey}
                      className={`p-3 rounded-xl border text-xs ${
                        anomaly
                          ? 'bg-rose-100/80 dark:bg-rose-950/60 border-rose-400 dark:border-rose-700'
                          : 'bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                        <span>{ALGO_INFO[aKey].short}</span>
                        {anomaly ? (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-600 text-white">
                            ANOMALY +{f4.faults - f3.faults}
                          </span>
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                            IMMUNE
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between font-mono text-slate-700 dark:text-slate-300">
                        <span>3 frames: {f3.faults} faults</span>
                        <span>→</span>
                        <span
                          className={`font-bold ${
                            anomaly
                              ? 'text-rose-700 dark:text-rose-300'
                              : 'text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          4 frames: {f4.faults}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(ALGO_INFO) as PageAlgo[]).map((key) => {
                  const active = algo === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAlgo(key)}
                      className={`p-2.5 rounded-xl text-left text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      <div>{ALGO_INFO[key].short}</div>
                      <div
                        className={`text-[10px] font-normal mt-0.5 ${
                          active
                            ? 'text-indigo-100'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {ALGO_INFO[key].stackAlgo
                          ? 'Stack Algorithm'
                          : 'Non-Stack'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                {ALGO_INFO[algo].desc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-8">
                  <label
                    htmlFor="ref-string-input"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Page Reference String (comma or space separated, max 40)
                  </label>
                  <input
                    id="ref-string-input"
                    type="text"
                    value={refInput}
                    onChange={(e) => setRefInput(e.target.value)}
                    placeholder="7, 0, 1, 2, 0, 3, 0, 4"
                    className="w-full px-3 py-2 rounded-xl font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="sm:col-span-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <label htmlFor="frame-slider">Physical Frames</label>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 text-sm">
                      {frames}
                    </span>
                  </div>
                  <input
                    id="frame-slider"
                    type="range"
                    min={2}
                    max={6}
                    value={frames}
                    onChange={(e) => setFrames(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>2</span>
                    <span>3</span>
                    <span>4</span>
                    <span>5</span>
                    <span>6</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Presets + All 4 Summary */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Reference Presets
              </h4>
              <div className="space-y-1.5">
                {PAGE_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setRefInput(p.refString);
                      setFrames(p.frames);
                      setAlgo(p.algo);
                    }}
                    className="w-full text-left p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-400 transition-colors"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {p.note}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* KPI Strip + 4-Algo Fault Comparison */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Page Faults
              </div>
              <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">
                {sim.faults}
                <span className="text-xs font-normal text-slate-400 ml-1">
                  / {refs.length}
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Page Hits
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                {sim.hits}
                <span className="text-xs font-normal text-slate-400 ml-1">
                  / {refs.length}
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Hit Ratio
              </div>
              <div className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-1">
                {sim.hitRatio.toFixed(1)}%
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Fault Rate
              </div>
              <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                {sim.faultRate.toFixed(1)}%
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm col-span-2 lg:col-span-1">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Faults Across All 4 ({frames}F)
              </div>
              <div className="grid grid-cols-2 gap-1 text-[11px] font-mono">
                {allAlgoComparison.map((r) => (
                  <button
                    key={r.algo}
                    type="button"
                    onClick={() => setAlgo(r.algo)}
                    className={`px-1.5 py-0.5 rounded text-left ${
                      r.algo === algo
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {r.algo.toUpperCase().slice(0, 3)}: {r.faults}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step-by-Step Visual Frame Matrix */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Frame State Trace Matrix — {ALGO_INFO[algo].label} ({frames}{' '}
                  Frames)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Highlighted cells mark the loaded or hit frame at each
                  reference.{algo === 'clock' ? ' Clock shows R-bit (0/1) and ▸ pointer.' : ''}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> HIT
                </span>
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                  <XCircle className="w-3.5 h-3.5" /> FAULT
                </span>
              </div>
            </div>

            {refs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Enter at least one non-negative integer in the reference string
                above.
              </div>
            ) : (
              <div className="overflow-x-auto pb-2">
                <table className="border-collapse text-xs font-mono">
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 bg-white dark:bg-slate-900 py-2 pr-3 text-left font-sans font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 min-w-[92px]">
                        Reference
                      </th>
                      {sim.steps.map((st) => (
                        <th
                          key={st.step}
                          className="py-2 px-1.5 text-center border-b border-slate-200 dark:border-slate-800 min-w-[50px]"
                        >
                          <div className="text-[10px] text-slate-400 font-normal">
                            #{st.step}
                          </div>
                          <div className="mt-0.5 w-7 h-7 mx-auto rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center font-bold">
                            {st.page}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: frames }, (_, fIdx) => (
                      <tr
                        key={fIdx}
                        className="border-b border-slate-100 dark:border-slate-800/70"
                      >
                        <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 py-2 pr-3 font-sans font-semibold text-slate-600 dark:text-slate-300">
                          Frame {fIdx}
                        </td>
                        {sim.steps.map((st) => {
                          const val = st.frames[fIdx];
                          const isActiveSlot = st.loadedSlot === fIdx;
                          const rBit = st.refBits?.[fIdx];
                          const isHand =
                            algo === 'clock' && st.clockHand === fIdx;
                          return (
                            <td
                              key={`${fIdx}-${st.step}`}
                              className="py-1.5 px-1 text-center"
                            >
                              <div
                                className={`relative mx-auto w-11 py-1.5 rounded-lg border text-center font-bold transition-colors ${
                                  val === null
                                    ? 'bg-slate-50 dark:bg-slate-800/30 border-dashed border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600'
                                    : isActiveSlot && !st.isHit
                                    ? 'bg-rose-100 dark:bg-rose-950/70 border-rose-400 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                                    : isActiveSlot && st.isHit
                                    ? 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {isHand && (
                                  <span
                                    title="Next Clock Hand"
                                    className="absolute -left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-indigo-600 dark:text-indigo-400"
                                  >
                                    ▸
                                  </span>
                                )}
                                <span>{val === null ? '·' : val}</span>
                                {algo === 'clock' && val !== null && (
                                  <span
                                    className={`block text-[9px] leading-none mt-0.5 ${
                                      rBit === 1
                                        ? 'text-indigo-600 dark:text-indigo-400'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    R={rBit}
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}

                    {/* Status row */}
                    <tr className="border-b border-slate-100 dark:border-slate-800/70">
                      <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 py-2 pr-3 font-sans font-semibold text-slate-600 dark:text-slate-300">
                        Status
                      </td>
                      {sim.steps.map((st) => (
                        <td
                          key={`stat-${st.step}`}
                          className="py-2 px-1 text-center"
                        >
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              st.isHit
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {st.isHit ? 'HIT' : 'FLT'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Evicted row */}
                    <tr>
                      <td className="sticky left-0 z-10 bg-white dark:bg-slate-900 py-2 pr-3 font-sans font-semibold text-slate-600 dark:text-slate-300">
                        Evicted
                      </td>
                      {sim.steps.map((st) => (
                        <td
                          key={`ev-${st.step}`}
                          className="py-2 px-1 text-center text-[11px] text-slate-500 dark:text-slate-400"
                        >
                          {st.evicted !== null ? (
                            <span className="font-semibold text-amber-700 dark:text-amber-400">
                              {st.evicted}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TAB 2: Virtual Memory & TLB EAT Calculator */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Inputs */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Architecture &amp; Timing Parameters
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVaBits(32);
                  setPageSizeBits(12);
                  setPteBytes(4);
                  setTlbHitPct(92);
                  setTlbTimeNs(10);
                  setMemTimeNs(100);
                  setPfRate(1e-5);
                  setPfServiceMs(8);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 dark:text-slate-400"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Virtual Address Bits */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700 dark:text-slate-300">
                  Virtual Address Width
                </span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  {vaBits}-bit
                </span>
              </div>
              <input
                type="range"
                min={16}
                max={64}
                step={2}
                value={vaBits}
                onChange={(e) => setVaBits(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>16-bit</span>
                <span>32-bit</span>
                <span>48-bit (x86-64)</span>
                <span>64-bit</span>
              </div>
            </div>

            {/* Page Size & PTE Size */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="page-size-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Page Size
                </label>
                <select
                  id="page-size-select"
                  value={pageSizeBits}
                  onChange={(e) => setPageSizeBits(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {PAGE_SIZE_OPTIONS.map((opt) => (
                    <option key={opt.bits} value={opt.bits}>
                      {opt.label} (2^{opt.bits} B)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="pte-size-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  PTE Entry Size
                </label>
                <select
                  id="pte-size-select"
                  value={pteBytes}
                  onChange={(e) => setPteBytes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value={2}>2 Bytes (16-bit)</option>
                  <option value={4}>4 Bytes (32-bit)</option>
                  <option value={8}>8 Bytes (64-bit)</option>
                </select>
              </div>
            </div>

            {/* TLB Hit Ratio */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700 dark:text-slate-300">
                  TLB Hit Ratio (α)
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {tlbHitPct.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={tlbHitPct}
                onChange={(e) => setTlbHitPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* TLB Time & Memory Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="tlb-time"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  TLB Lookup (ns)
                </label>
                <input
                  id="tlb-time"
                  type="number"
                  min={1}
                  max={100}
                  value={tlbTimeNs}
                  onChange={(e) =>
                    setTlbTimeNs(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="mem-time"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Memory Access (ns)
                </label>
                <input
                  id="mem-time"
                  type="number"
                  min={10}
                  max={1000}
                  value={memTimeNs}
                  onChange={(e) =>
                    setMemTimeNs(Math.max(10, Number(e.target.value) || 10))
                  }
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Demand Paging Controls */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">
                    Page Fault Rate (p)
                  </span>
                  <span className="font-mono text-rose-600 dark:text-rose-400">
                    {pfRate === 0 ? '0' : pfRate.toExponential(1)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PF_RATE_PRESETS.map((pr) => (
                    <button
                      key={pr.label}
                      type="button"
                      onClick={() => setPfRate(pr.val)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
                        pfRate === pr.val
                          ? 'bg-rose-600 text-white border-rose-600 font-bold'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                      }`}
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">
                    Page Fault Service Time (Disk/SSD)
                  </span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">
                    {pfServiceMs} ms ({(pfServiceMs * 1_000_000).toLocaleString()}{' '}
                    ns)
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={0.5}
                  value={pfServiceMs}
                  onChange={(e) => setPfServiceMs(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Right Computed Results & Formulas */}
          <div className="lg:col-span-7 space-y-4">
            {/* Virtual Address Bit Split Visualizer */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Virtual Address Bit-Split ({vaBits}-bit Address Space)
              </h3>
              <div className="flex w-full h-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 text-white font-mono">
                <div
                  style={{
                    width: `${(vmMetrics.vpnBits / vaBits) * 100}%`,
                    minWidth: '90px',
                  }}
                  className="bg-indigo-600 flex flex-col items-center justify-center px-2"
                >
                  <span className="text-xs font-bold">
                    VPN: {vmMetrics.vpnBits} bits
                  </span>
                  <span className="text-[10px] text-indigo-100">
                    Page Number (p)
                  </span>
                </div>
                <div
                  style={{
                    width: `${(vmMetrics.offsetBits / vaBits) * 100}%`,
                    minWidth: '80px',
                  }}
                  className="bg-emerald-600 flex flex-col items-center justify-center px-2 border-l border-white/30"
                >
                  <span className="text-xs font-bold">
                    Offset: {vmMetrics.offsetBits} bits
                  </span>
                  <span className="text-[10px] text-emerald-100">
                    d = log₂(Page Size)
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">
                    Total Virtual Pages (2^VPN)
                  </div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white text-sm mt-1">
                    {vmMetrics.numPagesLabel}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">
                    Single-Level Page Table Size
                  </div>
                  <div className="font-mono font-bold text-rose-600 dark:text-rose-400 text-sm mt-1">
                    {vmMetrics.singleLevelSize}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                    2^{vmMetrics.vpnBits} × {pteBytes} B contiguous per process
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 sm:col-span-2">
                  <div className="font-semibold text-indigo-900 dark:text-indigo-200">
                    2-Level Hierarchical Page Table Breakdown
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    <span>
                      PTEs / Page:{' '}
                      <strong>
                        {vmMetrics.entriesPerPage.toLocaleString()}
                      </strong>{' '}
                      (2^{vmMetrics.innerBits})
                    </span>
                    <span>
                      Split: Outer <strong>{vmMetrics.outerBits}b</strong> ·
                      Inner <strong>{vmMetrics.innerBits}b</strong> · Offset{' '}
                      <strong>{vmMetrics.offsetBits}b</strong>
                    </span>
                    <span>
                      Outer Dir Size:{' '}
                      <strong>{vmMetrics.outerTableSize}</strong>
                    </span>
                    <span>
                      Min Active Footprint:{' '}
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        {vmMetrics.minTwoLevelFootprint}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* TLB EAT Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  TLB Effective Access Time (EAT<sub>TLB</sub>)
                </h3>
                <span className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                  {vmMetrics.tlbEatNs.toFixed(2)} ns
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <div>
                  EAT = α·(t<sub>TLB</sub> + t<sub>mem</sub>) + (1 − α)·(t
                  <sub>TLB</sub> + 2·t<sub>mem</sub>)
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  = {vmMetrics.alpha.toFixed(3)}·({tlbTimeNs} + {memTimeNs}) +{' '}
                  {(1 - vmMetrics.alpha).toFixed(3)}·({tlbTimeNs} +{' '}
                  {2 * memTimeNs})
                </div>
                <div className="text-indigo-700 dark:text-indigo-300 font-bold">
                  = {(vmMetrics.alpha * (tlbTimeNs + memTimeNs)).toFixed(2)} +{' '}
                  {(
                    (1 - vmMetrics.alpha) *
                    (tlbTimeNs + 2 * memTimeNs)
                  ).toFixed(2)}{' '}
                  = {vmMetrics.tlbEatNs.toFixed(2)} ns (
                  {vmMetrics.tlbSlowdownPct >= 0 ? '+' : ''}
                  {vmMetrics.tlbSlowdownPct.toFixed(1)}% vs raw RAM)
                </div>
              </div>
            </div>

            {/* Demand Paging EAT Card */}
            <div
              className={`border rounded-2xl p-5 shadow-sm ${
                vmMetrics.slowdownFactor > 5
                  ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Demand-Paging Effective Access Time (EAT<sub>DP</sub>)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Uses EAT<sub>TLB</sub> ({vmMetrics.tlbEatNs.toFixed(1)} ns)
                    as base memory access time
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400">
                    {formatTimeNs(vmMetrics.demandEatWithTlbNs)}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {vmMetrics.slowdownFactor.toFixed(2)}× slowdown vs raw RAM
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <div>
                  EAT<sub>DP</sub> = (1 − p)·EAT<sub>TLB</sub> + p·t
                  <sub>page_fault</sub>
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  = {(1 - pfRate).toFixed(7)}·{vmMetrics.tlbEatNs.toFixed(2)} ns
                  + {pfRate}·{vmMetrics.pfServiceNs.toLocaleString()} ns
                </div>
                <div className="font-bold text-slate-900 dark:text-white">
                  = {vmMetrics.demandEatWithTlbNs.toFixed(2)} ns (Pure-RAM
                  textbook without TLB:{' '}
                  {vmMetrics.demandEatPureMemNs.toFixed(2)} ns)
                </div>
              </div>

              {vmMetrics.slowdownFactor > 2 && (
                <div className="mt-3 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Even a tiny fault rate p = {pfRate.toExponential(0)} degrades
                  memory speed by {vmMetrics.slowdownFactor.toFixed(1)}×! Keep p
                  &lt; 10⁻⁶ for &lt;10% overhead.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryPagingLab;
