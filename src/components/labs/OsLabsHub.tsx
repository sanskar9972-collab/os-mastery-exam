import React, { useEffect, useState } from 'react';
import {
  Cpu,
  ShieldAlert,
  Layers,
  HardDrive,
  Network,
  Bot,
  FlaskConical,
} from 'lucide-react';
import { CpuSchedulingLab } from './CpuSchedulingLab';
import { BankersDeadlockLab } from './BankersDeadlockLab';
import { MemoryPagingLab } from './MemoryPagingLab';
import { DiskSchedulingLab } from './DiskSchedulingLab';
import { DistributedSystemsLab } from './DistributedSystemsLab';

export type OsLabId = 'cpu' | 'banker' | 'memory' | 'disk' | 'distributed';

export interface OsLabsHubProps {
  initialLabId?: OsLabId;
  onLabChange?: (labId: OsLabId) => void;
  onAskAgent?: (prompt: string) => void;
}

interface LabTabMeta {
  id: OsLabId;
  label: string;
  shortLabel: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  tutorPrompt: string;
}

const LAB_TABS: LabTabMeta[] = [
  {
    id: 'cpu',
    label: 'CPU Scheduling',
    shortLabel: 'CPU',
    subtitle: 'FCFS · SJF · SRTF · Priority · RR',
    icon: Cpu,
    tutorPrompt:
      'Give me a crisp EXAM exam cheat-sheet for CPU Scheduling (FCFS Convoy Effect, SRTF optimality, Round Robin ready-queue tie-breaking rule, and formulas for CT, TAT, WT, RT).',
  },
  {
    id: 'banker',
    label: "Banker's Deadlock",
    shortLabel: 'Deadlock',
    subtitle: 'Safety Trace · Request Tester',
    icon: ShieldAlert,
    tutorPrompt:
      "Explain Banker's Algorithm step-by-step (Safety Algorithm vs Resource-Request Algorithm), its O(m·n²) complexity, and the difference between an Unsafe State and Deadlock.",
  },
  {
    id: 'memory',
    label: 'Memory & Paging',
    shortLabel: 'Memory',
    subtitle: "Page Replacement · Belady's · TLB EAT",
    icon: Layers,
    tutorPrompt:
      "Explain Page Replacement (FIFO, LRU, Optimal, Clock), why Belady's Anomaly happens in FIFO but never in stack algorithms, and walk through the TLB + Demand-Paging EAT formula.",
  },
  {
    id: 'disk',
    label: 'Disk Scheduling',
    shortLabel: 'Disk',
    subtitle: 'FCFS · SSTF · SCAN · C-SCAN · LOOK',
    icon: HardDrive,
    tutorPrompt:
      'Compare FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK disk scheduling algorithms — including starvation risks, boundary seeks, and common end-sem exam traps.',
  },
  {
    id: 'distributed',
    label: 'Distributed OS',
    shortLabel: 'Distributed',
    subtitle: 'Lamport · Vector Clocks · Bully & Ring',
    icon: Network,
    tutorPrompt:
      'Explain Lamport vs Vector Clocks (with the concurrency detection proof) and compare Bully vs Ring leader election message complexities for EXAM.',
  },
];

export const OsLabsHub: React.FC<OsLabsHubProps> = ({
  initialLabId = 'cpu',
  onLabChange,
  onAskAgent,
}) => {
  const [activeLab, setActiveLab] = useState<OsLabId>(initialLabId);

  useEffect(() => {
    if (initialLabId) {
      setActiveLab(initialLabId);
    }
  }, [initialLabId]);

  const handleSelectLab = (labId: OsLabId) => {
    setActiveLab(labId);
    onLabChange?.(labId);
  };

  const currentTab =
    LAB_TABS.find((t) => t.id === activeLab) ?? LAB_TABS[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Interactive OS Simulation Labs
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Hands-on exam-grade simulators for Operating Systems —
                verify numerical problems, edge cases, and traces live.
              </p>
            </div>
          </div>

          {onAskAgent && (
            <button
              type="button"
              onClick={() => onAskAgent(currentTab.tutorPrompt)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
            >
              <Bot className="w-4 h-4" />
              Doubt Agent: {currentTab.label}
            </button>
          )}
        </div>

        {/* 5-Lab Tab Navigation */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {LAB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeLab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectLab(tab.id)}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-400'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    active
                      ? 'text-white'
                      : 'text-indigo-600 dark:text-indigo-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{tab.label}</div>
                  <div
                    className={`text-[10px] truncate mt-0.5 ${
                      active
                        ? 'text-indigo-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {tab.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Simulator */}
      <div>
        {activeLab === 'cpu' && <CpuSchedulingLab onAskAgent={onAskAgent} />}
        {activeLab === 'banker' && (
          <BankersDeadlockLab onAskAgent={onAskAgent} />
        )}
        {activeLab === 'memory' && <MemoryPagingLab onAskAgent={onAskAgent} />}
        {activeLab === 'disk' && <DiskSchedulingLab onAskAgent={onAskAgent} />}
        {activeLab === 'distributed' && (
          <DistributedSystemsLab onAskAgent={onAskAgent} />
        )}
      </div>
    </div>
  );
};

export default OsLabsHub;
