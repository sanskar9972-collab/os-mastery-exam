import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Crown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Plus,
  Send,
  Zap,
  GitCompare,
  Sparkles,
  Power,
} from 'lucide-react';

// ============================================================
// TAB 1: LAMPORT & VECTOR CLOCKS TYPES & ENGINE
// ============================================================

interface RawEvent {
  id: string;
  proc: 0 | 1 | 2;
  slot: number;
  type: 'internal' | 'send' | 'recv';
  msgId?: string;
}

interface ComputedEvent extends RawEvent {
  lamport: number;
  vector: [number, number, number];
}

interface ClockScenario {
  name: string;
  tagline: string;
  defaultPair: [string, string];
  events: RawEvent[];
}

const CLOCK_SCENARIOS: ClockScenario[] = [
  {
    name: 'Classic Causality & Concurrency',
    tagline: 'Mix of causal chain (P1→P2→P3) and concurrent events',
    defaultPair: ['e2', 'e6'],
    events: [
      { id: 'e1', proc: 0, slot: 1, type: 'internal' },
      { id: 'e2', proc: 0, slot: 2, type: 'send', msgId: 'm1' },
      { id: 'e3', proc: 1, slot: 3, type: 'recv', msgId: 'm1' },
      { id: 'e4', proc: 2, slot: 2, type: 'internal' },
      { id: 'e5', proc: 1, slot: 4, type: 'send', msgId: 'm2' },
      { id: 'e6', proc: 2, slot: 5, type: 'recv', msgId: 'm2' },
      { id: 'e7', proc: 2, slot: 6, type: 'send', msgId: 'm3' },
      { id: 'e8', proc: 0, slot: 7, type: 'recv', msgId: 'm3' },
      { id: 'e9', proc: 1, slot: 6, type: 'internal' },
    ],
  },
  {
    name: 'Lamport False-Ordering Trap',
    tagline: 'Proves L(a) < L(b) does NOT imply a → b! Compare e1 vs e5.',
    defaultPair: ['e1', 'e5'],
    events: [
      { id: 'e1', proc: 0, slot: 1, type: 'internal' },
      { id: 'e2', proc: 1, slot: 1, type: 'internal' },
      { id: 'e3', proc: 1, slot: 2, type: 'send', msgId: 'm1' },
      { id: 'e4', proc: 2, slot: 3, type: 'recv', msgId: 'm1' },
      { id: 'e5', proc: 2, slot: 4, type: 'internal' },
      { id: 'e6', proc: 0, slot: 4, type: 'send', msgId: 'm2' },
      { id: 'e7', proc: 1, slot: 5, type: 'recv', msgId: 'm2' },
    ],
  },
  {
    name: '3-Way Broadcast Sync',
    tagline: 'P1 broadcasts to P2 and P3, then P3 acknowledges P1',
    defaultPair: ['e1', 'e6'],
    events: [
      { id: 'e1', proc: 0, slot: 1, type: 'send', msgId: 'm1' },
      { id: 'e2', proc: 0, slot: 2, type: 'send', msgId: 'm2' },
      { id: 'e3', proc: 1, slot: 3, type: 'recv', msgId: 'm1' },
      { id: 'e4', proc: 2, slot: 4, type: 'recv', msgId: 'm2' },
      { id: 'e5', proc: 2, slot: 5, type: 'send', msgId: 'm3' },
      { id: 'e6', proc: 0, slot: 6, type: 'recv', msgId: 'm3' },
    ],
  },
];

function computeClocks(rawEvents: RawEvent[]): ComputedEvent[] {
  const sorted = [...rawEvents].sort((a, b) =>
    a.slot !== b.slot ? a.slot - b.slot : a.proc - b.proc
  );
  const lamport = [0, 0, 0];
  const vector: [number, number, number][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const sentLamport = new Map<string, number>();
  const sentVector = new Map<string, [number, number, number]>();

  return sorted.map((ev) => {
    const p = ev.proc;
    if (ev.type === 'recv' && ev.msgId) {
      const mL = sentLamport.get(ev.msgId) ?? 0;
      const mV = sentVector.get(ev.msgId) ?? [0, 0, 0];
      lamport[p] = Math.max(lamport[p], mL) + 1;
      vector[p] = [
        Math.max(vector[p][0], mV[0]),
        Math.max(vector[p][1], mV[1]),
        Math.max(vector[p][2], mV[2]),
      ];
      vector[p][p] += 1;
    } else {
      lamport[p] += 1;
      vector[p] = [...vector[p]] as [number, number, number];
      vector[p][p] += 1;
      if (ev.type === 'send' && ev.msgId) {
        sentLamport.set(ev.msgId, lamport[p]);
        sentVector.set(ev.msgId, [...vector[p]] as [number, number, number]);
      }
    }
    return {
      ...ev,
      lamport: lamport[p],
      vector: [...vector[p]] as [number, number, number],
    };
  });
}

function compareVectorClocks(
  a: [number, number, number],
  b: [number, number, number]
): 'a_before_b' | 'b_before_a' | 'equal' | 'concurrent' {
  let aLeqB = true;
  let bLeqA = true;
  let strictAB = false;
  let strictBA = false;
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) aLeqB = false;
    if (b[i] > a[i]) bLeqA = false;
    if (a[i] < b[i]) strictAB = true;
    if (b[i] < a[i]) strictBA = true;
  }
  if (aLeqB && strictAB) return 'a_before_b';
  if (bLeqA && strictBA) return 'b_before_a';
  if (aLeqB && bLeqA) return 'equal';
  return 'concurrent';
}

// ============================================================
// TAB 2: ELECTION ALGORITHMS (BULLY & RING) ENGINE
// ============================================================

type ElectionAlgo = 'bully' | 'ring';

interface ElectionArrow {
  from: number;
  to: number;
  kind: 'ELECTION' | 'OK' | 'TIMEOUT' | 'COORDINATOR';
  label: string;
}

interface ElectionStep {
  stepNum: number;
  title: string;
  detail: string;
  arrows: ElectionArrow[];
  activeNodes: number[];
  electedLeader: number | null;
  counts: {
    election: number;
    ok: number;
    coordinator: number;
    total: number;
  };
  ringToken?: number[];
}

const NODE_IDS = [1, 2, 3, 4, 5, 6];

function buildBullyTrace(aliveSet: Set<number>, initiator: number): ElectionStep[] {
  const steps: ElectionStep[] = [];
  let electionCnt = 0;
  let okCnt = 0;
  let coordCnt = 0;

  if (!aliveSet.has(initiator)) return steps;

  steps.push({
    stepNum: 0,
    title: `Node P${initiator} Detects Coordinator Failure`,
    detail: `P${initiator} times out waiting for the coordinator and starts a Bully election among alive nodes {${Array.from(
      aliveSet
    )
      .sort((a, b) => a - b)
      .map((n) => `P${n}`)
      .join(', ')}}.`,
    arrows: [],
    activeNodes: [initiator],
    electedLeader: null,
    counts: { election: 0, ok: 0, coordinator: 0, total: 0 },
  });

  let waveInitiators = [initiator];
  const hasInitiated = new Set<number>([initiator]);
  let winner: number | null = null;

  while (waveInitiators.length > 0 && winner === null) {
    // 1. Send ELECTION to all higher-ID nodes
    const elecArrows: ElectionArrow[] = [];
    const aliveResponders = new Map<number, number[]>(); // higherNode -> list of senders

    for (const u of waveInitiators) {
      for (const v of NODE_IDS) {
        if (v > u) {
          electionCnt++;
          if (aliveSet.has(v)) {
            elecArrows.push({
              from: u,
              to: v,
              kind: 'ELECTION',
              label: 'ELECTION',
            });
            const senders = aliveResponders.get(v) ?? [];
            senders.push(u);
            aliveResponders.set(v, senders);
          } else {
            elecArrows.push({
              from: u,
              to: v,
              kind: 'TIMEOUT',
              label: 'TIMEOUT',
            });
          }
        }
      }
    }

    if (elecArrows.length > 0) {
      steps.push({
        stepNum: steps.length,
        title: `ELECTION Wave from ${waveInitiators.map((n) => `P${n}`).join(', ')}`,
        detail: `${waveInitiators
          .map((n) => `P${n}`)
          .join(', ')} send(s) ELECTION to every higher-ID node. Crashed nodes time out (dashed red).`,
        arrows: elecArrows,
        activeNodes: [...waveInitiators],
        electedLeader: null,
        counts: {
          election: electionCnt,
          ok: okCnt,
          coordinator: coordCnt,
          total: electionCnt + okCnt + coordCnt,
        },
      });
    }

    // 2. Alive higher nodes reply OK
    if (aliveResponders.size > 0) {
      const okArrows: ElectionArrow[] = [];
      const nextWave: number[] = [];
      const sortedResponders = Array.from(aliveResponders.keys()).sort(
        (a, b) => a - b
      );
      for (const v of sortedResponders) {
        for (const u of aliveResponders.get(v)!) {
          okCnt++;
          okArrows.push({ from: v, to: u, kind: 'OK', label: 'OK' });
        }
        if (!hasInitiated.has(v)) {
          hasInitiated.add(v);
          nextWave.push(v);
        }
      }
      steps.push({
        stepNum: steps.length,
        title: `Higher Nodes Reply OK (${sortedResponders
          .map((n) => `P${n}`)
          .join(', ')})`,
        detail: `${sortedResponders
          .map((n) => `P${n}`)
          .join(', ')} bully lower initiators into stepping down and take over the election.`,
        arrows: okArrows,
        activeNodes: sortedResponders,
        electedLeader: null,
        counts: {
          election: electionCnt,
          ok: okCnt,
          coordinator: coordCnt,
          total: electionCnt + okCnt + coordCnt,
        },
      });
      waveInitiators = nextWave;
    } else {
      // Highest initiator in this wave got ZERO OKs -> wins!
      winner = Math.max(...waveInitiators);
    }
  }

  if (winner !== null) {
    const coordArrows: ElectionArrow[] = [];
    for (const k of NODE_IDS) {
      if (k !== winner && aliveSet.has(k)) {
        coordCnt++;
        coordArrows.push({
          from: winner,
          to: k,
          kind: 'COORDINATOR',
          label: `COORD(P${winner})`,
        });
      }
    }
    steps.push({
      stepNum: steps.length,
      title: `P${winner} Wins & Broadcasts COORDINATOR`,
      detail: `No higher alive node replied to P${winner}. P${winner} becomes the new coordinator and notifies ${coordArrows.length} alive peer(s).`,
      arrows: coordArrows,
      activeNodes: [winner],
      electedLeader: winner,
      counts: {
        election: electionCnt,
        ok: okCnt,
        coordinator: coordCnt,
        total: electionCnt + okCnt + coordCnt,
      },
    });
  }

  return steps;
}

function buildRingTrace(aliveSet: Set<number>, initiator: number): ElectionStep[] {
  const steps: ElectionStep[] = [];
  if (!aliveSet.has(initiator)) return steps;

  let electionCnt = 0;
  let coordCnt = 0;

  const nextAliveClockwise = (fromId: number): { target: number; skipped: number[] } => {
    const skipped: number[] = [];
    for (let offset = 1; offset <= 6; offset++) {
      const cand = ((fromId - 1 + offset) % 6) + 1;
      if (aliveSet.has(cand)) return { target: cand, skipped };
      skipped.push(cand);
    }
    return { target: fromId, skipped };
  };

  steps.push({
    stepNum: 0,
    title: `Node P${initiator} Starts Ring Election`,
    detail: `P${initiator} creates an ELECTION token carrying active list [${initiator}] and sends it clockwise around the logical ring.`,
    arrows: [],
    activeNodes: [initiator],
    electedLeader: null,
    counts: { election: 0, ok: 0, coordinator: 0, total: 0 },
    ringToken: [initiator],
  });

  // Special case: only 1 alive node
  if (aliveSet.size === 1) {
    steps.push({
      stepNum: 1,
      title: `P${initiator} is the Sole Alive Node — Self-Elected`,
      detail: `All other nodes are crashed. P${initiator} elects itself as Coordinator.`,
      arrows: [],
      activeNodes: [initiator],
      electedLeader: initiator,
      counts: { election: 0, ok: 0, coordinator: 0, total: 0 },
      ringToken: [initiator],
    });
    return steps;
  }

  // Phase 1: Circulate ELECTION([activeList]) around alive ring back to initiator
  let curr = initiator;
  const activeList = [initiator];

  while (true) {
    const { target, skipped } = nextAliveClockwise(curr);
    electionCnt++;
    const arrows: ElectionArrow[] = [
      ...skipped.map((s) => ({
        from: curr,
        to: s,
        kind: 'TIMEOUT' as const,
        label: 'SKIP',
      })),
      {
        from: curr,
        to: target,
        kind: 'ELECTION' as const,
        label: `[${activeList.join(',')}]`,
      },
    ];
    const returningHome = target === initiator;
    if (!returningHome) {
      activeList.push(target);
    }

    steps.push({
      stepNum: steps.length,
      title: returningHome
        ? `Token Returns to Initiator P${initiator}`
        : `ELECTION Token: P${curr} → P${target}`,
      detail: returningHome
        ? `P${curr} completes the ring back to P${initiator}. Full active list = [${activeList.join(
            ', '
          )}]. Highest ID is P${Math.max(...activeList)}!`
        : `${
            skipped.length > 0
              ? `Skipped crashed ${skipped.map((s) => `P${s}`).join(', ')}. `
              : ''
          }P${target} appends its ID → token list is now [${activeList.join(', ')}].`,
      arrows,
      activeNodes: [curr, target],
      electedLeader: null,
      counts: {
        election: electionCnt,
        ok: 0,
        coordinator: coordCnt,
        total: electionCnt + coordCnt,
      },
      ringToken: [...activeList],
    });

    curr = target;
    if (returningHome) break;
  }

  // Phase 2: Circulate COORDINATOR(leader) clockwise around alive ring
  const leader = Math.max(...activeList);
  curr = initiator;
  while (true) {
    const { target } = nextAliveClockwise(curr);
    coordCnt++;
    const done = target === initiator;
    steps.push({
      stepNum: steps.length,
      title: done
        ? `COORDINATOR(P${leader}) Completed Full Ring`
        : `COORDINATOR(P${leader}): P${curr} → P${target}`,
      detail: done
        ? `Announcement returns to P${initiator}. All alive nodes agree on Coordinator P${leader}!`
        : `P${curr} forwards COORDINATOR(P${leader}) clockwise to P${target}.`,
      arrows: [
        {
          from: curr,
          to: target,
          kind: 'COORDINATOR',
          label: `COORD(P${leader})`,
        },
      ],
      activeNodes: [curr, target],
      electedLeader: leader,
      counts: {
        election: electionCnt,
        ok: 0,
        coordinator: coordCnt,
        total: electionCnt + coordCnt,
      },
      ringToken: [...activeList],
    });
    curr = target;
    if (done) break;
  }

  return steps;
}

interface DistributedSystemsLabProps {
  onAskAgent?: (prompt: string) => void;
}

const PROC_COLORS = [
  { name: 'P1', stroke: '#4f46e5', fill: '#4f46e5', badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300' },
  { name: 'P2', stroke: '#8b5cf6', fill: '#8b5cf6', badge: 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300' },
  { name: 'P3', stroke: '#10b981', fill: '#10b981', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300' },
];

export const DistributedSystemsLab: React.FC<DistributedSystemsLabProps> = ({
  onAskAgent,
}) => {
  const [subTab, setSubTab] = useState<'clocks' | 'election'>('clocks');

  // --- Tab 1: Clocks State ---
  const [rawEvents, setRawEvents] = useState<RawEvent[]>(
    CLOCK_SCENARIOS[0].events
  );
  const [selectedPair, setSelectedPair] = useState<[string, string]>(
    CLOCK_SCENARIOS[0].defaultPair
  );
  const [newInternalProc, setNewInternalProc] = useState<0 | 1 | 2>(0);
  const [msgFrom, setMsgFrom] = useState<0 | 1 | 2>(0);
  const [msgTo, setMsgTo] = useState<0 | 1 | 2>(1);

  const computedEvents = useMemo(() => computeClocks(rawEvents), [rawEvents]);
  const maxSlot = useMemo(
    () => Math.max(7, ...computedEvents.map((e) => e.slot)),
    [computedEvents]
  );

  const eventMap = useMemo(() => {
    const m = new Map<string, ComputedEvent>();
    computedEvents.forEach((e) => m.set(e.id, e));
    return m;
  }, [computedEvents]);

  const messagePairs = useMemo(() => {
    const sends = new Map<string, ComputedEvent>();
    const pairs: { msgId: string; send: ComputedEvent; recv: ComputedEvent }[] = [];
    for (const ev of computedEvents) {
      if (ev.type === 'send' && ev.msgId) sends.set(ev.msgId, ev);
    }
    for (const ev of computedEvents) {
      if (ev.type === 'recv' && ev.msgId && sends.has(ev.msgId)) {
        pairs.push({ msgId: ev.msgId, send: sends.get(ev.msgId)!, recv: ev });
      }
    }
    return pairs;
  }, [computedEvents]);

  const handleEventClick = (id: string) => {
    setSelectedPair((prev) => {
      if (prev[0] === id) return prev;
      return [prev[1], id];
    });
  };

  const addInternalEvent = () => {
    if (rawEvents.length >= 16) return;
    const nextSlot =
      rawEvents.reduce((m, e) => Math.max(m, e.slot), 0) + 1;
    const nextId = `e${rawEvents.length + 1}`;
    setRawEvents((prev) => [
      ...prev,
      { id: nextId, proc: newInternalProc, slot: nextSlot, type: 'internal' },
    ]);
  };

  const addMessageEvent = () => {
    if (rawEvents.length >= 15 || msgFrom === msgTo) return;
    const baseSlot =
      rawEvents.reduce((m, e) => Math.max(m, e.slot), 0) + 1;
    const msgId = `m${Date.now()}`;
    const sendId = `e${rawEvents.length + 1}`;
    const recvId = `e${rawEvents.length + 2}`;
    setRawEvents((prev) => [
      ...prev,
      { id: sendId, proc: msgFrom, slot: baseSlot, type: 'send', msgId },
      { id: recvId, proc: msgTo, slot: baseSlot + 1, type: 'recv', msgId },
    ]);
  };

  const loadScenario = (sc: ClockScenario) => {
    setRawEvents(sc.events);
    setSelectedPair(sc.defaultPair);
  };

  const evA = eventMap.get(selectedPair[0]) ?? computedEvents[0];
  const evB = eventMap.get(selectedPair[1]) ?? computedEvents[1];
  const causality =
    evA && evB ? compareVectorClocks(evA.vector, evB.vector) : 'equal';

  // --- Tab 2: Election State ---
  const [electionAlgo, setElectionAlgo] = useState<ElectionAlgo>('bully');
  const [aliveNodes, setAliveNodes] = useState<number[]>([1, 2, 3, 4, 5]); // P6 crashed by default!
  const [initiator, setInitiator] = useState<number>(3);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const aliveSet = useMemo(() => new Set(aliveNodes), [aliveNodes]);

  const bullySteps = useMemo(
    () => buildBullyTrace(aliveSet, initiator),
    [aliveSet, initiator]
  );
  const ringSteps = useMemo(
    () => buildRingTrace(aliveSet, initiator),
    [aliveSet, initiator]
  );

  const activeSteps = electionAlgo === 'bully' ? bullySteps : ringSteps;
  const clampedStepIdx = Math.min(stepIdx, Math.max(0, activeSteps.length - 1));
  const currentStep = activeSteps[clampedStepIdx];
  const bullyFinal = bullySteps[bullySteps.length - 1];
  const ringFinal = ringSteps[ringSteps.length - 1];

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStepIdx >= activeSteps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((s) => Math.min(s + 1, activeSteps.length - 1));
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedStepIdx, activeSteps.length]);

  const toggleNodeAlive = (id: number) => {
    setIsPlaying(false);
    setStepIdx(0);
    setAliveNodes((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev; // Keep at least 1 alive
        const next = prev.filter((n) => n !== id);
        if (initiator === id) setInitiator(next[0]);
        return next;
      }
      return [...prev, id].sort((a, b) => a - b);
    });
  };

  // Ring geometry for 6 nodes
  const cx = 210;
  const cy = 165;
  const radius = 115;
  const nodePos = (id: number) => {
    const angle = ((id - 1) * 60 - 90) * (Math.PI / 180);
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  // Clocks SVG geometry
  const clockW = Math.max(700, 120 + maxSlot * 78);
  const clockH = 310;
  const procY = [65, 155, 245];
  const slotToX = (s: number) => 75 + (s - 0.5) * ((clockW - 110) / maxSlot);

  return (
    <div className="space-y-5">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-sm">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('clocks')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'clocks'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            Lamport &amp; Vector Clocks
          </button>
          <button
            type="button"
            onClick={() => setSubTab('election')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'election'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Crown className="w-4 h-4" />
            Election Algorithms (Bully vs Ring)
          </button>
        </div>

        {onAskAgent && (
          <button
            type="button"
            onClick={() =>
              onAskAgent(
                subTab === 'clocks'
                  ? `Explain why Lamport scalar clocks cannot detect concurrency (L(a) < L(b) does not imply a -> b), whereas Vector Clocks achieve exact isomorphism with happened-before causality.`
                  : `Compare Bully vs Ring leader election algorithms in Distributed OS: message complexity (worst & best case), fault tolerance, and what happens when a crashed high-ID node recovers.`
              )
            }
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-colors"
          >
            Ask OS Tutor About Distributed Sync
          </button>
        )}
      </div>

      {subTab === 'clocks' ? (
        <div className="space-y-5">
          {/* Scenario Presets + Event Builder */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Space-Time Scenarios
                </h3>
              </div>
              <div className="space-y-1.5">
                {CLOCK_SCENARIOS.map((sc) => (
                  <button
                    key={sc.name}
                    type="button"
                    onClick={() => loadScenario(sc)}
                    className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-400 transition-colors"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {sc.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sc.tagline}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Customize Timeline Builder */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  Append Custom Events &amp; Messages
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Extend the 3-process timeline live — Lamport &amp; Vector
                  clocks recompute automatically.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Add Internal Event
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={newInternalProc}
                        onChange={(e) =>
                          setNewInternalProc(Number(e.target.value) as 0 | 1 | 2)
                        }
                        aria-label="Internal event process"
                        className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      >
                        <option value={0}>P1</option>
                        <option value={1}>P2</option>
                        <option value={2}>P3</option>
                      </select>
                      <button
                        type="button"
                        onClick={addInternalEvent}
                        disabled={rawEvents.length >= 16}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Add Send → Receive Message
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={msgFrom}
                        onChange={(e) => {
                          const v = Number(e.target.value) as 0 | 1 | 2;
                          setMsgFrom(v);
                          if (v === msgTo) setMsgTo(((v + 1) % 3) as 0 | 1 | 2);
                        }}
                        aria-label="Sender process"
                        className="px-2 py-1.5 rounded-lg text-xs font-mono font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      >
                        <option value={0}>P1</option>
                        <option value={1}>P2</option>
                        <option value={2}>P3</option>
                      </select>
                      <span className="text-xs text-slate-400">→</span>
                      <select
                        value={msgTo}
                        onChange={(e) =>
                          setMsgTo(Number(e.target.value) as 0 | 1 | 2)
                        }
                        aria-label="Receiver process"
                        className="px-2 py-1.5 rounded-lg text-xs font-mono font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      >
                        {[0, 1, 2]
                          .filter((p) => p !== msgFrom)
                          .map((p) => (
                            <option key={p} value={p}>
                              P{p + 1}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={addMessageEvent}
                        disabled={rawEvents.length >= 15 || msgFrom === msgTo}
                        className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white"
                      >
                        <Send className="w-3 h-3" /> Send
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Click any two nodes in the diagram below to check causality (
                  <code className="font-mono">→</code> vs{' '}
                  <code className="font-mono">∥</code>).
                </span>
                <button
                  type="button"
                  onClick={() => loadScenario(CLOCK_SCENARIOS[0])}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>
          </div>

          {/* Interactive SVG Space-Time Diagram */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                3-Process Space-Time Diagram (Lamport Scalar + Vector Clocks)
              </h3>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-semibold">
                  Selected: {selectedPair[0]} &amp; {selectedPair[1]}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${clockW} ${clockH}`}
                className="w-full min-w-[620px] h-auto"
                role="img"
                aria-label="Lamport and Vector Clock space-time diagram"
              >
                <defs>
                  <marker
                    id="msg-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                  </marker>
                </defs>

                {/* Process horizontal timelines */}
                {[0, 1, 2].map((p) => (
                  <g key={p}>
                    <rect
                      x={10}
                      y={procY[p] - 14}
                      width={36}
                      height={28}
                      rx={8}
                      fill={PROC_COLORS[p].fill}
                    />
                    <text
                      x={28}
                      y={procY[p] + 4}
                      textAnchor="middle"
                      className="fill-white text-xs font-mono font-bold"
                    >
                      P{p + 1}
                    </text>
                    <line
                      x1={52}
                      y1={procY[p]}
                      x2={clockW - 22}
                      y2={procY[p]}
                      stroke={PROC_COLORS[p].stroke}
                      strokeWidth={2.5}
                      strokeOpacity={0.35}
                    />
                    {/* Timeline direction arrowhead */}
                    <polygon
                      points={`${clockW - 22},${procY[p] - 5} ${clockW - 12},${procY[p]} ${clockW - 22},${procY[p] + 5}`}
                      fill={PROC_COLORS[p].stroke}
                      fillOpacity={0.5}
                    />
                  </g>
                ))}

                {/* Directed Message Arrows */}
                {messagePairs.map(({ msgId, send, recv }) => {
                  const x1 = slotToX(send.slot);
                  const y1 = procY[send.proc];
                  const x2 = slotToX(recv.slot);
                  const y2 = procY[recv.proc];
                  // Shorten slightly so arrowhead sits cleanly outside target circle
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const len = Math.hypot(dx, dy) || 1;
                  const sx = x1 + (dx / len) * 14;
                  const sy = y1 + (dy / len) * 14;
                  const ex = x2 - (dx / len) * 16;
                  const ey = y2 - (dy / len) * 16;
                  return (
                    <line
                      key={msgId}
                      x1={sx}
                      y1={sy}
                      x2={ex}
                      y2={ey}
                      stroke="#64748b"
                      strokeWidth={2}
                      strokeDasharray="4 2"
                      markerEnd="url(#msg-arrow)"
                    />
                  );
                })}

                {/* Clickable Event Nodes */}
                {computedEvents.map((ev) => {
                  const x = slotToX(ev.slot);
                  const y = procY[ev.proc];
                  const isSelA = ev.id === selectedPair[0];
                  const isSelB = ev.id === selectedPair[1];
                  const isSelected = isSelA || isSelB;
                  return (
                    <g
                      key={ev.id}
                      onClick={() => handleEventClick(ev.id)}
                      className="cursor-pointer group"
                    >
                      {isSelected && (
                        <circle
                          cx={x}
                          cy={y}
                          r={18}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth={3}
                          strokeDasharray="4 2"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={13}
                        fill={PROC_COLORS[ev.proc].fill}
                        className="stroke-white dark:stroke-slate-900 transition-transform"
                        strokeWidth={2.5}
                      />
                      <text
                        x={x}
                        y={y + 4}
                        textAnchor="middle"
                        className="fill-white text-[10px] font-mono font-bold select-none"
                      >
                        {ev.id}
                      </text>
                      {/* Lamport Label above */}
                      <text
                        x={x}
                        y={y - 22}
                        textAnchor="middle"
                        className="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold select-none"
                      >
                        L={ev.lamport}
                      </text>
                      {/* Vector Clock Label below */}
                      <text
                        x={x}
                        y={y + 29}
                        textAnchor="middle"
                        className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono font-semibold select-none"
                      >
                        [{ev.vector.join(',')}]
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Click-Any-Two-Events Causality Checker */}
          {evA && evB && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Interactive Causality Checker
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <select
                    value={evA.id}
                    onChange={(e) =>
                      setSelectedPair([e.target.value, selectedPair[1]])
                    }
                    aria-label="Event A"
                    className="px-2.5 py-1 rounded-lg font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    {computedEvents.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.id} (P{e.proc + 1})
                      </option>
                    ))}
                  </select>
                  <span className="text-slate-400 font-semibold">vs</span>
                  <select
                    value={evB.id}
                    onChange={(e) =>
                      setSelectedPair([selectedPair[0], e.target.value])
                    }
                    aria-label="Event B"
                    className="px-2.5 py-1 rounded-lg font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    {computedEvents.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.id} (P{e.proc + 1})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Event A: {evA.id} on P{evA.proc + 1}
                  </div>
                  <div className="mt-1.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
                    Lamport L({evA.id}) = {evA.lamport}
                  </div>
                  <div className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">
                    Vector VC({evA.id}) = [{evA.vector.join(', ')}]
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border flex flex-col justify-center items-center text-center ${
                    causality === 'concurrent'
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                  }`}
                >
                  <div className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                    {causality === 'a_before_b'
                      ? `${evA.id} → ${evB.id}`
                      : causality === 'b_before_a'
                      ? `${evB.id} → ${evA.id}`
                      : causality === 'equal'
                      ? `${evA.id} = ${evB.id}`
                      : `${evA.id} ∥ ${evB.id}`}
                  </div>
                  <div className="text-xs font-semibold mt-1 text-slate-700 dark:text-slate-200">
                    {causality === 'a_before_b'
                      ? `${evA.id} causally happened-before ${evB.id}`
                      : causality === 'b_before_a'
                      ? `${evB.id} causally happened-before ${evA.id}`
                      : causality === 'equal'
                      ? 'Same Event Selected'
                      : 'CONCURRENT (No Causal Path!)'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Event B: {evB.id} on P{evB.proc + 1}
                  </div>
                  <div className="mt-1.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
                    Lamport L({evB.id}) = {evB.lamport}
                  </div>
                  <div className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">
                    Vector VC({evB.id}) = [{evB.vector.join(', ')}]
                  </div>
                </div>
              </div>

              {causality === 'concurrent' && evA.lamport !== evB.lamport && (
                <div className="mt-3 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
                  <strong>Classic Exam Proof:</strong> Even though{' '}
                  <code className="font-mono font-bold">
                    L({evA.lamport < evB.lamport ? evA.id : evB.id}) ={' '}
                    {Math.min(evA.lamport, evB.lamport)} &lt; L(
                    {evA.lamport < evB.lamport ? evB.id : evA.id}) ={' '}
                    {Math.max(evA.lamport, evB.lamport)}
                  </code>
                  , the Vector Clocks{' '}
                  <code className="font-mono">[{evA.vector.join(',')}]</code>{' '}
                  and{' '}
                  <code className="font-mono">[{evB.vector.join(',')}]</code>{' '}
                  are incomparable — proving Lamport&apos;s implication is
                  strictly one-way (<code className="font-mono">a → b ⇒ L(a) &lt; L(b)</code>,
                  converse FALSE)!
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: BULLY vs RING ELECTION ALGORITHMS */
        <div className="space-y-5">
          {/* Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setElectionAlgo('bully');
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      electionAlgo === 'bully'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Bully Algorithm (O(N²))
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setElectionAlgo('ring');
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      electionAlgo === 'ring'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Ring Algorithm (2N msgs)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="election-initiator"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Initiator:
                  </label>
                  <select
                    id="election-initiator"
                    value={initiator}
                    onChange={(e) => {
                      setInitiator(Number(e.target.value));
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    {aliveNodes.map((id) => (
                      <option key={id} value={id}>
                        P{id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Node Alive / Crash Pills */}
              <div>
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Click any node to Crash / Recover (ID 6 = Highest Priority):
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {NODE_IDS.map((id) => {
                    const isAlive = aliveSet.has(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleNodeAlive(id)}
                        className={`p-2 rounded-xl border text-xs font-mono font-bold flex flex-col items-center gap-1 transition-all ${
                          isAlive
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400 line-through opacity-75'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>P{id}</span>
                        <span className="text-[9px] font-sans uppercase no-underline">
                          {isAlive ? 'Alive' : 'Crashed'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Bully vs Ring Complexity Comparison Card */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Exact Message Count Comparison (Initiator P{initiator})
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`p-3 rounded-xl border ${
                      electionAlgo === 'bully'
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Bully Algorithm
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400 mt-1">
                      {bullyFinal?.counts.total ?? 0}
                      <span className="text-[11px] font-normal text-slate-400 ml-1">
                        msgs
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                      E:{bullyFinal?.counts.election ?? 0} · OK:
                      {bullyFinal?.counts.ok ?? 0} · C:
                      {bullyFinal?.counts.coordinator ?? 0}
                    </div>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      electionAlgo === 'ring'
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Ring Algorithm
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                      {ringFinal?.counts.total ?? 0}
                      <span className="text-[11px] font-normal text-slate-400 ml-1">
                        msgs
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                      E:{ringFinal?.counts.election ?? 0} · C:
                      {ringFinal?.counts.coordinator ?? 0} (2 × Alive)
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                Try initiating from <strong>P1</strong> (worst case for Bully:
                quadratic explosion!) vs <strong>P5</strong> (best case!).
              </div>
            </div>
          </div>

          {/* Cluster Topology SVG + Step-by-Step Playback */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  6-Node Cluster Topology
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Step {clampedStepIdx + 1} / {activeSteps.length}
                </span>
              </div>

              <svg
                viewBox="0 0 420 330"
                className="w-full max-w-[420px] h-auto"
                role="img"
                aria-label="Distributed election cluster topology"
              >
                <defs>
                  <marker
                    id="arr-elec"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5" />
                  </marker>
                  <marker
                    id="arr-ok"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                  </marker>
                  <marker
                    id="arr-coord"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                  </marker>
                  <marker
                    id="arr-timeout"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                  </marker>
                </defs>

                {/* Base logical ring guide */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                />

                {/* Active step message arrows */}
                {currentStep?.arrows.map((ar, idx) => {
                  const p1 = nodePos(ar.from);
                  const p2 = nodePos(ar.to);
                  const dx = p2.x - p1.x;
                  const dy = p2.y - p1.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const sx = p1.x + (dx / len) * 26;
                  const sy = p1.y + (dy / len) * 26;
                  const ex = p2.x - (dx / len) * 28;
                  const ey = p2.y - (dy / len) * 28;
                  const color =
                    ar.kind === 'ELECTION'
                      ? '#4f46e5'
                      : ar.kind === 'OK'
                      ? '#10b981'
                      : ar.kind === 'COORDINATOR'
                      ? '#f59e0b'
                      : '#f43f5e';
                  const markerId =
                    ar.kind === 'ELECTION'
                      ? 'url(#arr-elec)'
                      : ar.kind === 'OK'
                      ? 'url(#arr-ok)'
                      : ar.kind === 'COORDINATOR'
                      ? 'url(#arr-coord)'
                      : 'url(#arr-timeout)';
                  return (
                    <g key={`${ar.from}-${ar.to}-${idx}`}>
                      <line
                        x1={sx}
                        y1={sy}
                        x2={ex}
                        y2={ey}
                        stroke={color}
                        strokeWidth={ar.kind === 'TIMEOUT' ? 1.8 : 2.6}
                        strokeDasharray={ar.kind === 'TIMEOUT' ? '5 4' : undefined}
                        markerEnd={markerId}
                      />
                    </g>
                  );
                })}

                {/* Center status readout */}
                <text
                  x={cx}
                  y={cy - 6}
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold uppercase"
                >
                  {electionAlgo === 'bully' ? 'Bully Mesh' : 'Logical Ring'}
                </text>
                <text
                  x={cx}
                  y={cy + 12}
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-200 text-xs font-mono font-bold"
                >
                  {currentStep?.electedLeader
                    ? `Leader: P${currentStep.electedLeader}`
                    : `${currentStep?.counts.total ?? 0} msgs sent`}
                </text>

                {/* 6 Clickable Cluster Nodes */}
                {NODE_IDS.map((id) => {
                  const pos = nodePos(id);
                  const isAlive = aliveSet.has(id);
                  const isInit = id === initiator;
                  const isLeader = currentStep?.electedLeader === id;
                  const isActive = currentStep?.activeNodes.includes(id);

                  return (
                    <g
                      key={id}
                      onClick={() => toggleNodeAlive(id)}
                      className="cursor-pointer"
                    >
                      {isActive && isAlive && (
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={29}
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth={2.5}
                          strokeOpacity={0.5}
                        />
                      )}
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={23}
                        className={
                          !isAlive
                            ? 'fill-rose-100 dark:fill-rose-950 stroke-rose-400 dark:stroke-rose-700'
                            : isLeader
                            ? 'fill-amber-500 stroke-amber-200 dark:stroke-amber-300'
                            : isInit
                            ? 'fill-indigo-600 stroke-indigo-200 dark:stroke-indigo-400'
                            : 'fill-emerald-600 stroke-white dark:stroke-slate-900'
                        }
                        strokeWidth={3}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + 4}
                        textAnchor="middle"
                        className={`text-xs font-mono font-extrabold select-none ${
                          isAlive
                            ? 'fill-white'
                            : 'fill-rose-600 dark:fill-rose-400'
                        }`}
                      >
                        P{id}
                      </text>
                      <text
                        x={pos.x}
                        y={pos.y + 36}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold select-none"
                      >
                        {!isAlive
                          ? 'CRASHED'
                          : isLeader
                          ? '★ LEADER'
                          : isInit
                          ? 'INITIATOR'
                          : 'ALIVE'}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Playback Bar */}
              <div className="mt-3 w-full flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                  disabled={clampedStepIdx === 0}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                  title="Previous Step"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (clampedStepIdx >= activeSteps.length - 1) {
                      setStepIdx(0);
                      setIsPlaying(true);
                    } else {
                      setIsPlaying((p) => !p);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Play Trace
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.min(activeSteps.length - 1, s + 1));
                  }}
                  disabled={clampedStepIdx >= activeSteps.length - 1}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                  title="Next Step"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(Math.max(0, activeSteps.length - 1));
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Jump to End
                </button>
              </div>
            </div>

            {/* Message Exchange Log */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Step-by-Step Message Exchanges
                </h3>
                <div className="flex items-center gap-2 text-[10px] font-semibold">
                  <span className="text-indigo-600 dark:text-indigo-400">
                    ● ELECTION
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    ● OK
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    ● COORD
                  </span>
                  <span className="text-rose-500">● TIMEOUT</span>
                </div>
              </div>

              <div className="space-y-2 overflow-y-auto max-h-[380px] pr-1">
                {activeSteps.map((st, idx) => {
                  const isCurrent = idx === clampedStepIdx;
                  const isPast = idx < clampedStepIdx;
                  return (
                    <button
                      key={st.stepNum}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-all text-xs ${
                        isCurrent
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-500 shadow-xs'
                          : isPast
                          ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-85'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {idx}. {st.title}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">
                          Σ {st.counts.total} msgs
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        {st.detail}
                      </p>
                      {st.ringToken && (
                        <div className="mt-1.5 font-mono text-[10px] text-indigo-700 dark:text-indigo-300">
                          Token Active List: [{st.ringToken.join(', ')}]
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DistributedSystemsLab;
