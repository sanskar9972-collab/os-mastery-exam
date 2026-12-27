import React, { useId } from 'react';
import { Layers } from 'lucide-react';
import type { LectureDiagramKind } from '../types/os';

export interface LectureDiagramProps {
  kind: LectureDiagramKind;
  caption: string;
  highlights?: string[];
  lectureTitle?: string;
}

interface DiagramMeta {
  title: string;
  domain: string;
}

const DIAGRAM_META: Record<LectureDiagramKind, DiagramMeta> = {
  'os-layered-architecture': {
    title: 'Layered Computer System & OS Architecture',
    domain: 'OS Foundations',
  },
  'dual-mode-transition': {
    title: 'Dual-Mode Execution & Trap Transition',
    domain: 'Kernel Protection',
  },
  'syscall-shell-fs': {
    title: 'System Call, Shell & Kernel VFS Path',
    domain: 'System Calls',
  },
  'fd-table-architecture': {
    title: 'File Descriptor, Open File & Inode Tables',
    domain: 'POSIX I/O',
  },
  'fork-process-tree': {
    title: 'fork() Process Tree & Process Primitives',
    domain: 'Process Creation',
  },
  'process-memory-layout': {
    title: 'Process Virtual Address Space Layout',
    domain: 'Process Anatomy',
  },
  'process-state-diagram': {
    title: '5-State Process Lifecycle Diagram',
    domain: 'Process States',
  },
  'pcb-structure': {
    title: 'Process Control Block (PCB) Structure',
    domain: 'Kernel Data Structures',
  },
  'scheduling-queues': {
    title: 'Process Scheduling Queues & Feedback Loops',
    domain: 'CPU Scheduling',
  },
  'context-switch-timeline': {
    title: 'Context Switch Execution Timeline',
    domain: 'Context Switching',
  },
  'cpu-scheduler-dispatcher': {
    title: 'Short-Term Scheduler & Dispatcher Pipeline',
    domain: 'CPU Dispatch',
  },
  'gantt-fcfs': {
    title: 'FCFS Scheduling & The Convoy Effect',
    domain: 'Scheduling Policies',
  },
  'gantt-sjf-srtf': {
    title: 'Non-Preemptive SJF vs Preemptive SRTF',
    domain: 'Scheduling Policies',
  },
  'gantt-rr': {
    title: 'Round Robin Time-Slicing (q = 4 ms)',
    domain: 'Scheduling Policies',
  },
  'gantt-priority': {
    title: 'Priority Scheduling, Starvation & Aging',
    domain: 'Scheduling Policies',
  },
  'gantt-mlfq': {
    title: 'Multilevel Feedback Queue (MLFQ)',
    domain: 'Advanced Scheduling',
  },
  'realtime-rms-edf': {
    title: 'Real-Time Scheduling: RMS vs EDF',
    domain: 'Real-Time Systems',
  },
  'ipc-shared-vs-msg': {
    title: 'IPC Architectures: Shared Memory vs Message Passing',
    domain: 'IPC',
  },
  'ipc-pipe-flow': {
    title: 'POSIX Anonymous Pipe Unidirectional Flow',
    domain: 'IPC Pipes',
  },
  'threads-models': {
    title: 'Thread Resources & User-to-Kernel Mappings',
    domain: 'Multithreading',
  },
  'critical-section-flow': {
    title: 'Critical Section Protocol & 3 Correctness Pillars',
    domain: 'Synchronization',
  },
  'peterson-hardware-mutex': {
    title: "Peterson's Algorithm & Atomic Hardware Locks",
    domain: 'Mutual Exclusion',
  },
  'semaphore-bounded-buffer': {
    title: 'Semaphores & Bounded-Buffer Synchronization',
    domain: 'Synchronization',
  },
  'classic-sync-problems': {
    title: 'Readers-Writers, Monitors & Dining Philosophers',
    domain: 'Classic Concurrency',
  },
  'deadlock-rag-cycle': {
    title: 'Resource Allocation Graph (RAG) & Coffman Conditions',
    domain: 'Deadlocks',
  },
  'bankers-safety-flow': {
    title: "Safe vs Unsafe States & Banker's Algorithm",
    domain: 'Deadlock Avoidance',
  },
  'mmu-contiguous-allocation': {
    title: 'MMU Relocation Hardware & External Fragmentation',
    domain: 'Memory Management',
  },
  'paging-tlb-hardware': {
    title: 'Paging Address Translation with TLB Cache',
    domain: 'Paging & TLB',
  },
  'multilevel-page-table': {
    title: 'Two-Level Hierarchical Page Table Lookup',
    domain: 'Page Tables',
  },
  'hashed-inverted-pt': {
    title: 'Hashed & Inverted Page Table Architectures',
    domain: 'Page Tables',
  },
  'virtual-memory-page-fault': {
    title: 'Demand Paging: 6-Step Page Fault Handling',
    domain: 'Virtual Memory',
  },
  'copy-on-write': {
    title: 'Copy-on-Write (COW) Shared Page Mechanics',
    domain: 'Virtual Memory',
  },
  'page-replacement-belady': {
    title: "FIFO Replacement & Belady's Anomaly",
    domain: 'Page Replacement',
  },
  'thrashing-working-set': {
    title: 'Thrashing Curve & Working-Set Window (Δ)',
    domain: 'Memory Stability',
  },
  'buddy-system-tree': {
    title: 'Kernel Buddy System Allocator Tree',
    domain: 'Kernel Memory',
  },
  'hdd-geometry-seek': {
    title: 'Hard Disk Geometry & Access Time Breakdown',
    domain: 'Mass Storage',
  },
  'disk-scheduling-trajectory': {
    title: 'Disk Head Trajectories: FCFS vs SSTF vs SCAN',
    domain: 'Disk Scheduling',
  },
  'directory-structures': {
    title: 'Directory Structures: Single, Tree & Acyclic Graph',
    domain: 'File Systems',
  },
  'file-allocation-methods': {
    title: 'Contiguous, Linked/FAT & Indexed (Inode) Allocation',
    domain: 'File Systems',
  },
};

type Tone = 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'slate' | 'dark' | 'white';

interface TonePalette {
  fill: string;
  stroke: string;
  text: string;
  sub: string;
  header: string;
  headerText: string;
}

const PALETTE: Record<Tone, TonePalette> = {
  emerald: {
    fill: '#ECFDF5',
    stroke: '#10B981',
    text: '#065F46',
    sub: '#047857',
    header: '#059669',
    headerText: '#FFFFFF',
  },
  sky: {
    fill: '#E0F2FE',
    stroke: '#0284C7',
    text: '#0C4A6E',
    sub: '#0369A1',
    header: '#0284C7',
    headerText: '#FFFFFF',
  },
  amber: {
    fill: '#FEF3C7',
    stroke: '#D97706',
    text: '#78350F',
    sub: '#B45309',
    header: '#D97706',
    headerText: '#FFFFFF',
  },
  violet: {
    fill: '#F3E8FF',
    stroke: '#7C3AED',
    text: '#4C1D95',
    sub: '#6D28D9',
    header: '#7C3AED',
    headerText: '#FFFFFF',
  },
  rose: {
    fill: '#FFE4E6',
    stroke: '#E11D48',
    text: '#881337',
    sub: '#BE123C',
    header: '#E11D48',
    headerText: '#FFFFFF',
  },
  slate: {
    fill: '#F1F5F9',
    stroke: '#64748B',
    text: '#0F172A',
    sub: '#334155',
    header: '#334155',
    headerText: '#FFFFFF',
  },
  dark: {
    fill: '#0F172A',
    stroke: '#334155',
    text: '#FFFFFF',
    sub: '#CBD5E1',
    header: '#1E293B',
    headerText: '#FFFFFF',
  },
  white: {
    fill: '#FFFFFF',
    stroke: '#94A3B8',
    text: '#0F172A',
    sub: '#475569',
    header: '#0F172A',
    headerText: '#FFFFFF',
  },
};

const FONT_SANS = 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

interface CardProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle?: string;
  subtitle2?: string;
  tone?: Tone;
  rx?: number;
  mono?: boolean;
  titleSize?: number;
  subSize?: number;
  dashed?: boolean;
}

const Card: React.FC<CardProps> = ({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  subtitle2,
  tone = 'slate',
  rx = 8,
  mono = false,
  titleSize = 12,
  subSize = 10,
  dashed = false,
}) => {
  const p = PALETTE[tone];
  const cx = x + w / 2;
  const lineCount = 1 + (subtitle ? 1 : 0) + (subtitle2 ? 1 : 0);
  const titleY =
    lineCount === 1
      ? y + h / 2 + titleSize * 0.35
      : lineCount === 2
        ? y + h / 2 - 2
        : y + h / 2 - 9;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={rx}
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth={1.6}
        strokeDasharray={dashed ? '5 3' : undefined}
      />
      <text
        x={cx}
        y={titleY}
        textAnchor="middle"
        fill={p.text}
        fontFamily={mono ? FONT_MONO : FONT_SANS}
        fontSize={titleSize}
        fontWeight={700}
      >
        {title}
      </text>
      {subtitle && (
        <text
          x={cx}
          y={titleY + subSize + 4}
          textAnchor="middle"
          fill={p.sub}
          fontFamily={mono ? FONT_MONO : FONT_SANS}
          fontSize={subSize}
          fontWeight={500}
        >
          {subtitle}
        </text>
      )}
      {subtitle2 && (
        <text
          x={cx}
          y={titleY + (subSize + 4) * 2}
          textAnchor="middle"
          fill={p.sub}
          fontFamily={mono ? FONT_MONO : FONT_SANS}
          fontSize={subSize}
          fontWeight={500}
        >
          {subtitle2}
        </text>
      )}
    </g>
  );
};

interface PillProps {
  cx: number;
  cy: number;
  text: string;
  tone?: Tone;
  w?: number;
  h?: number;
  fontSize?: number;
  mono?: boolean;
}

const Pill: React.FC<PillProps> = ({
  cx,
  cy,
  text,
  tone = 'white',
  w,
  h = 20,
  fontSize = 10,
  mono = false,
}) => {
  const p = PALETTE[tone];
  const width = w ?? Math.max(42, text.length * (fontSize * 0.62) + 14);
  return (
    <g>
      <rect
        x={cx - width / 2}
        y={cy - h / 2}
        width={width}
        height={h}
        rx={h / 2}
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth={1.25}
      />
      <text
        x={cx}
        y={cy + fontSize * 0.35}
        textAnchor="middle"
        fill={p.text}
        fontFamily={mono ? FONT_MONO : FONT_SANS}
        fontSize={fontSize}
        fontWeight={700}
      >
        {text}
      </text>
    </g>
  );
};

interface HeaderCardProps {
  x: number;
  y: number;
  w: number;
  h: number;
  header: string;
  tone?: Tone;
  headerH?: number;
  children?: React.ReactNode;
}

const HeaderCard: React.FC<HeaderCardProps> = ({
  x,
  y,
  w,
  h,
  header,
  tone = 'slate',
  headerH = 24,
  children,
}) => {
  const p = PALETTE[tone];
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={9}
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth={1.5}
      />
      <path
        d={`M ${x} ${y + headerH} L ${x} ${y + 9} Q ${x} ${y} ${x + 9} ${y} L ${x + w - 9} ${y} Q ${x + w} ${y} ${x + w} ${y + 9} L ${x + w} ${y + headerH} Z`}
        fill={p.header}
      />
      <text
        x={x + w / 2}
        y={y + headerH / 2 + 4}
        textAnchor="middle"
        fill={p.headerText}
        fontFamily={FONT_SANS}
        fontSize={11}
        fontWeight={700}
      >
        {header}
      </text>
      {children}
    </g>
  );
};

type ArrowColor = 'slate' | 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';

const ARROW_HEX: Record<ArrowColor, string> = {
  slate: '#475569',
  emerald: '#059669',
  sky: '#0284C7',
  amber: '#D97706',
  rose: '#E11D48',
  violet: '#7C3AED',
};

function renderDiagramBody(kind: LectureDiagramKind, uid: string): React.ReactNode {
  const mEnd = (c: ArrowColor) => `url(#${uid}-arr-${c})`;
  const mStart = (c: ArrowColor) => `url(#${uid}-arr-start-${c})`;

  switch (kind) {
    // 1. OS LAYERED ARCHITECTURE
    case 'os-layered-architecture':
      return (
        <g>
          {/* Users row */}
          {['User 1', 'User 2', 'User 3', 'User N'].map((u, idx) => (
            <g key={u}>
              <Card
                x={62 + idx * 165}
                y={14}
                w={120}
                h={30}
                title={u}
                tone="violet"
                rx={15}
                titleSize={11}
              />
              <line
                x1={122 + idx * 165}
                y1={44}
                x2={122 + idx * 165}
                y2={64}
                stroke={ARROW_HEX.violet}
                strokeWidth={1.8}
                markerEnd={mEnd('violet')}
              />
            </g>
          ))}

          {/* Applications layer */}
          <rect
            x={32}
            y={66}
            width={696}
            height={52}
            rx={10}
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth={1.6}
          />
          <text
            x={46}
            y={82}
            fill="#0369A1"
            fontFamily={FONT_SANS}
            fontSize={10}
            fontWeight={800}
            letterSpacing="0.06em"
          >
            SYSTEM &amp; APPLICATION PROGRAMS
          </text>
          {['Web Browser', 'PowerPoint', 'Text Editor', 'Compiler / Shell'].map((app, idx) => (
            <Card
              key={app}
              x={46 + idx * 168}
              y={88}
              w={152}
              h={24}
              title={app}
              tone="white"
              rx={6}
              titleSize={11}
            />
          ))}

          {/* Bidirectional arrows App <-> OS */}
          {[122, 290, 458, 626].map((x) => (
            <line
              key={x}
              x1={x}
              y1={121}
              x2={x}
              y2={137}
              stroke={ARROW_HEX.emerald}
              strokeWidth={1.8}
              markerStart={mStart('emerald')}
              markerEnd={mEnd('emerald')}
            />
          ))}

          {/* Operating System band */}
          <rect
            x={32}
            y={140}
            width={696}
            height={54}
            rx={10}
            fill="#059669"
            stroke="#047857"
            strokeWidth={1.8}
          />
          <text
            x={380}
            y={159}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT_SANS}
            fontSize={13}
            fontWeight={800}
            letterSpacing="0.04em"
          >
            OPERATING SYSTEM (Resource Allocator &amp; Control Program)
          </text>
          {['Process Mgmt', 'Memory Mgmt', 'File System', 'I/O & Drivers'].map((sub, idx) => (
            <Pill
              key={sub}
              cx={122 + idx * 172}
              cy={178}
              text={sub}
              tone="emerald"
              w={140}
              h={20}
              fontSize={10}
            />
          ))}

          {/* Bidirectional arrows OS <-> Hardware */}
          {[100, 240, 380, 520, 660].map((x) => (
            <line
              key={x}
              x1={x}
              y1={197}
              x2={x}
              y2={213}
              stroke={ARROW_HEX.slate}
              strokeWidth={1.8}
              markerStart={mStart('slate')}
              markerEnd={mEnd('slate')}
            />
          ))}

          {/* Hardware layer */}
          <rect
            x={32}
            y={216}
            width={696}
            height={52}
            rx={10}
            fill="#0F172A"
            stroke="#334155"
            strokeWidth={1.6}
          />
          <text
            x={46}
            y={232}
            fill="#94A3B8"
            fontFamily={FONT_SANS}
            fontSize={10}
            fontWeight={800}
            letterSpacing="0.06em"
          >
            COMPUTER HARDWARE
          </text>
          {['CPU', 'Memory (RAM)', 'Monitor', 'Keyboard', 'Hard Disk'].map((hw, idx) => (
            <Card
              key={hw}
              x={46 + idx * 136}
              y={238}
              w={124}
              h={24}
              title={hw}
              tone="amber"
              rx={6}
              titleSize={11}
            />
          ))}
        </g>
      );

    // 2. DUAL-MODE TRANSITION
    case 'dual-mode-transition':
      return (
        <g>
          {/* User space background band */}
          <rect
            x={20}
            y={14}
            width={720}
            height={112}
            rx={10}
            fill="#F0F9FF"
            stroke="#0284C7"
            strokeWidth={1.5}
          />
          <Pill cx={116} cy={31} text="USER SPACE (Mode Bit = 1)" tone="sky" w={172} h={22} />
          <Pill
            cx={618}
            cy={31}
            text="Non-Privileged Instructions"
            tone="white"
            w={188}
            h={22}
          />

          {/* Kernel space background band */}
          <rect
            x={20}
            y={152}
            width={720}
            height={114}
            rx={10}
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth={1.5}
          />
          <Pill cx={126} cy={248} text="KERNEL SPACE (Mode Bit = 0)" tone="amber" w={192} h={22} />
          <Pill
            cx={608}
            cy={248}
            text="Privileged I/O, Timer & MMU Ops"
            tone="dark"
            w={210}
            h={22}
          />

          {/* Boundary dashed line */}
          <line
            x1={20}
            y1={139}
            x2={740}
            y2={139}
            className="stroke-slate-700 dark:stroke-slate-300"
            strokeWidth={1.8}
            strokeDasharray="7 5"
          />
          <Pill cx={380} cy={139} text="Hardware Privilege Boundary" tone="dark" w={180} h={20} />

          {/* User blocks */}
          <Card
            x={42}
            y={54}
            w={200}
            h={56}
            title="User Process Executing"
            subtitle="Invokes read() / open() / fork()"
            tone="white"
            titleSize={12}
          />
          <Card
            x={518}
            y={54}
            w={200}
            h={56}
            title="Resume User Process"
            subtitle="Continues at next instruction"
            tone="emerald"
            titleSize={12}
          />

          {/* Kernel handler block */}
          <Card
            x={248}
            y={168}
            w={264}
            h={60}
            title="Kernel Trap / System Call Handler"
            subtitle="Validates args → Executes Privileged Service"
            subtitle2="Accesses hardware, page tables & I/O safely"
            tone="white"
            titleSize={12}
          />

          {/* Downward Trap Arrow */}
          <path
            d="M 142 110 L 142 198 L 244 198"
            fill="none"
            stroke={ARROW_HEX.rose}
            strokeWidth={2.4}
            markerEnd={mEnd('rose')}
          />
          <Pill cx={142} cy={140} text="Trap / SYSCALL" tone="rose" w={110} h={20} />
          <Pill cx={142} cy={164} text="Mode Bit: 1 → 0" tone="dark" w={106} h={18} mono fontSize={9.5} />

          {/* Upward Return Arrow */}
          <path
            d="M 512 198 L 618 198 L 618 114"
            fill="none"
            stroke={ARROW_HEX.emerald}
            strokeWidth={2.4}
            markerEnd={mEnd('emerald')}
          />
          <Pill cx={618} cy={140} text="Return (IRET)" tone="emerald" w={104} h={20} />
          <Pill cx={618} cy={164} text="Mode Bit: 0 → 1" tone="dark" w={106} h={18} mono fontSize={9.5} />

          {/* Top flow arrow across user space */}
          <line
            x1={242}
            y1={82}
            x2={514}
            y2={82}
            stroke="#94A3B8"
            strokeWidth={1.6}
            strokeDasharray="4 4"
            markerEnd={mEnd('slate')}
          />
          <Pill cx={380} cy={82} text="Blocked until kernel returns" tone="slate" w={164} h={20} />
        </g>
      );

    // 3. SYSCALL SHELL FS
    case 'syscall-shell-fs':
      return (
        <g>
          {/* User / Kernel vertical split */}
          <rect
            x={18}
            y={16}
            width={344}
            height={216}
            rx={10}
            fill="#F0F9FF"
            stroke="#0284C7"
            strokeWidth={1.4}
          />
          <Pill cx={98} cy={32} text="USER SPACE" tone="sky" w={110} h={20} />

          <rect
            x={378}
            y={16}
            width={364}
            height={216}
            rx={10}
            fill="#ECFDF5"
            stroke="#10B981"
            strokeWidth={1.4}
          />
          <Pill cx={462} cy={32} text="KERNEL SPACE" tone="emerald" w={120} h={20} />

          {/* 4 Pipeline stages */}
          <Card
            x={30}
            y={64}
            w={144}
            h={98}
            title="User Program"
            subtitle="CLI / App / glibc"
            subtitle2="e.g. cat report.txt"
            tone="white"
          />
          <Card
            x={204}
            y={64}
            w={146}
            h={98}
            title="Shell & Syscall API"
            subtitle="open(), read(),"
            subtitle2="write(), fork(), exec()"
            tone="sky"
            mono
            titleSize={11.5}
          />
          <Card
            x={392}
            y={64}
            w={156}
            h={98}
            title="Kernel Syscall & VFS"
            subtitle="sys_call_table[nr]"
            subtitle2="VFS Inode / dentry"
            tone="emerald"
          />
          <Card
            x={576}
            y={64}
            w={154}
            h={98}
            title="File System & Devices"
            subtitle="ext4 / NTFS / Block"
            subtitle2="Disk, TTY & Drivers"
            tone="amber"
          />

          {/* Forward arrows */}
          <line
            x1={174}
            y1={113}
            x2={200}
            y2={113}
            stroke={ARROW_HEX.sky}
            strokeWidth={2.2}
            markerEnd={mEnd('sky')}
          />
          <line
            x1={350}
            y1={113}
            x2={388}
            y2={113}
            stroke={ARROW_HEX.rose}
            strokeWidth={2.4}
            markerEnd={mEnd('rose')}
          />
          <Pill cx={369} cy={84} text="Trap" tone="rose" w={44} h={18} fontSize={9.5} />
          <line
            x1={548}
            y1={113}
            x2={572}
            y2={113}
            stroke={ARROW_HEX.emerald}
            strokeWidth={2.2}
            markerEnd={mEnd('emerald')}
          />

          {/* Return path along bottom */}
          <path
            d="M 653 162 L 653 198 L 102 198 L 102 166"
            fill="none"
            stroke={ARROW_HEX.slate}
            strokeWidth={2}
            strokeDasharray="6 3"
            markerEnd={mEnd('slate')}
          />
          <Pill
            cx={380}
            cy={198}
            text="Return Value: fd / bytes read / -errno (copied to user buffer)"
            tone="dark"
            w={360}
            h={22}
          />

          {/* Bottom summary strip */}
          <Card
            x={18}
            y={240}
            w={724}
            h={26}
            title="POSIX Uniformity: Files, pipes, sockets & devices all share open / read / write / close descriptors"
            tone="slate"
            titleSize={10.5}
          />
        </g>
      );

    // 4. FD TABLE ARCHITECTURE
    case 'fd-table-architecture':
      return (
        <g>
          {/* Per-process FD table */}
          <HeaderCard x={20} y={16} w={215} h={210} header="Per-Process FD Table" tone="sky">
            {[
              { fd: '0', label: 'stdin (TTY)', y: 50 },
              { fd: '1', label: 'stdout (TTY)', y: 82 },
              { fd: '2', label: 'stderr (TTY)', y: 114 },
              { fd: '3', label: 'data.txt', y: 146 },
              { fd: '4', label: 'dup(3) → shared', y: 178 },
            ].map((row) => (
              <g key={row.fd}>
                <rect
                  x={30}
                  y={row.y}
                  width={34}
                  height={26}
                  rx={4}
                  fill="#0F172A"
                />
                <text
                  x={47}
                  y={row.y + 17}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily={FONT_MONO}
                  fontSize={11}
                  fontWeight={700}
                >
                  {row.fd}
                </text>
                <rect
                  x={68}
                  y={row.y}
                  width={156}
                  height={26}
                  rx={4}
                  fill={row.fd === '3' || row.fd === '4' ? '#ECFDF5' : '#FFFFFF'}
                  stroke={row.fd === '3' || row.fd === '4' ? '#10B981' : '#94A3B8'}
                  strokeWidth={1.2}
                />
                <text
                  x={146}
                  y={row.y + 17}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontFamily={FONT_MONO}
                  fontSize={10.5}
                  fontWeight={600}
                >
                  {row.label}
                </text>
              </g>
            ))}
          </HeaderCard>

          {/* System Open File Table */}
          <HeaderCard x={278} y={16} w={218} h={210} header="System Open File Table" tone="emerald">
            <Card
              x={290}
              y={54}
              w={194}
              h={62}
              title="Entry #1: /dev/tty0"
              subtitle="flags: O_RDWR | ref: 3"
              subtitle2="offset: stream (N/A)"
              tone="white"
              mono
              titleSize={10.5}
              subSize={9.5}
            />
            <Card
              x={290}
              y={136}
              w={194}
              h={74}
              title="Entry #2: data.txt"
              subtitle="offset: 128 bytes (shared!)"
              subtitle2="flags: O_RDWR | refcnt = 2"
              tone="amber"
              mono
              titleSize={10.5}
              subSize={9.5}
            />
          </HeaderCard>

          {/* Inode Table */}
          <HeaderCard x={538} y={16} w={202} h={210} header="In-Memory Inode Table" tone="violet">
            <Card
              x={550}
              y={54}
              w={178}
              h={58}
              title="Inode #12 (char dev)"
              subtitle="driver: tty_ops"
              tone="white"
              mono
              titleSize={10.5}
              subSize={9.5}
            />
            <Card
              x={550}
              y={136}
              w={178}
              h={74}
              title="Inode #402 (file)"
              subtitle="size: 4096B | rw-r--r--"
              subtitle2="blocks: [71, 72, 85]"
              tone="white"
              mono
              titleSize={10.5}
              subSize={9.5}
            />
          </HeaderCard>

          {/* Arrows FD -> Open File */}
          <path
            d="M 224 95 L 286 85"
            fill="none"
            stroke={ARROW_HEX.sky}
            strokeWidth={1.8}
            markerEnd={mEnd('sky')}
          />
          <path
            d="M 224 159 L 286 168"
            fill="none"
            stroke={ARROW_HEX.emerald}
            strokeWidth={2.2}
            markerEnd={mEnd('emerald')}
          />
          <path
            d="M 224 191 L 286 178"
            fill="none"
            stroke={ARROW_HEX.emerald}
            strokeWidth={2.2}
            markerEnd={mEnd('emerald')}
          />

          {/* Arrows Open File -> Inode */}
          <line
            x1={484}
            y1={85}
            x2={546}
            y2={85}
            stroke={ARROW_HEX.violet}
            strokeWidth={2}
            markerEnd={mEnd('violet')}
          />
          <line
            x1={484}
            y1={173}
            x2={546}
            y2={173}
            stroke={ARROW_HEX.violet}
            strokeWidth={2}
            markerEnd={mEnd('violet')}
          />

          {/* Bottom note */}
          <Card
            x={20}
            y={238}
            w={720}
            h={28}
            title="dup(3) & fork() share the same Open File Table entry (shared file offset); a fresh open() creates an independent offset."
            tone="dark"
            titleSize={10.5}
          />
        </g>
      );

    // 5. FORK PROCESS TREE
    case 'fork-process-tree':
      return (
        <g>
          {/* Tree container */}
          <HeaderCard x={18} y={14} w={482} h={252} header="Binary Process Tree: n Calls to fork() → 2ⁿ Processes" tone="sky">
            {/* Level 0: Root P0 */}
            <Card x={198} y={48} w={122} h={36} title="Parent P0" subtitle="PID = 100" tone="dark" titleSize={11} subSize={9.5} />

            {/* Fork #1 edges */}
            <line x1={230} y1={84} x2={140} y2={122} stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
            <line x1={288} y1={84} x2={378} y2={122} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
            <Pill cx={155} cy={100} text="fork() > 0" tone="sky" w={72} h={17} fontSize={9} mono />
            <Pill cx={363} cy={100} text="fork() == 0" tone="emerald" w={76} h={17} fontSize={9} mono />

            {/* Level 1 */}
            <Card x={82} y={126} w={116} h={34} title="P0 (Parent)" subtitle="PID = 100" tone="sky" titleSize={11} subSize={9} />
            <Card x={320} y={126} w={116} h={34} title="Child C1" subtitle="PID = 101" tone="emerald" titleSize={11} subSize={9} />

            {/* Fork #2 edges */}
            <line x1={115} y1={160} x2={76} y2={198} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
            <line x1={165} y1={160} x2={204} y2={198} stroke={ARROW_HEX.amber} strokeWidth={1.8} markerEnd={mEnd('amber')} />
            <line x1={353} y1={160} x2={314} y2={198} stroke={ARROW_HEX.emerald} strokeWidth={1.8} markerEnd={mEnd('emerald')} />
            <line x1={403} y1={160} x2={442} y2={198} stroke={ARROW_HEX.violet} strokeWidth={1.8} markerEnd={mEnd('violet')} />

            {/* Level 2 leaves */}
            <Card x={32} y={202} w={92} h={34} title="P0" subtitle="Original" tone="sky" titleSize={11} subSize={9} />
            <Card x={156} y={202} w={96} h={34} title="Child C2" subtitle="PID = 102" tone="amber" titleSize={11} subSize={9} />
            <Card x={268} y={202} w={92} h={34} title="Child C1" subtitle="PID = 101" tone="emerald" titleSize={11} subSize={9} />
            <Card x={392} y={202} w={96} h={34} title="Child C3" subtitle="PID = 103" tone="violet" titleSize={11} subSize={9} />

            <Pill cx={259} cy={250} text="After 2 forks: 2² = 4 total processes (2ⁿ − 1 = 3 new children)" tone="dark" w={390} h={20} fontSize={9.5} />
          </HeaderCard>

          {/* Right side: Process control primitives */}
          <HeaderCard x={514} y={14} w={228} h={252} header="UNIX Process Primitives" tone="emerald">
            <Card x={526} y={48} w={204} h={44} title="fork()" subtitle="Clones address space (COW)" tone="white" mono titleSize={11} subSize={9.5} />
            <Card x={526} y={100} w={204} h={44} title="exec()" subtitle="Overlays new binary image" tone="amber" mono titleSize={11} subSize={9.5} />
            <Card x={526} y={152} w={204} h={44} title="wait()" subtitle="Parent reaps child (no zombie)" tone="sky" mono titleSize={11} subSize={9.5} />
            <Card x={526} y={204} w={204} h={44} title="exit()" subtitle="Terminates & returns status" tone="rose" mono titleSize={11} subSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 6. PROCESS MEMORY LAYOUT
    case 'process-memory-layout':
      return (
        <g>
          {/* High / Low Address markers */}
          <Pill cx={82} cy={28} text="0xFFFFFFFF (High)" tone="dark" w={122} h={22} mono fontSize={9.5} />
          <Pill cx={82} cy={254} text="0x00000000 (Low)" tone="dark" w={122} h={22} mono fontSize={9.5} />
          <line x1={82} y1={42} x2={82} y2={240} stroke="#64748B" strokeWidth={1.6} strokeDasharray="4 3" />

          {/* Memory stack column */}
          <Card x={162} y={16} w={254} h={44} title="Stack (Grows Downward ↓)" subtitle="Local variables, function args, return addr" tone="violet" titleSize={11.5} subSize={9.5} />
          <rect x={162} y={64} width={254} height={54} rx={8} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="6 4" />
          <text x={289} y={88} textAnchor="middle" fill="#475569" fontFamily={FONT_SANS} fontSize={11} fontWeight={700}>
            Free Virtual Address Space
          </text>
          <text x={289} y={104} textAnchor="middle" fill="#64748B" fontFamily={FONT_MONO} fontSize={10}>
            ↓ Stack Pointer (SP)   |   brk / mmap ↑
          </text>
          <Card x={162} y={122} w={254} h={40} title="Heap (Grows Upward ↑)" subtitle="Dynamic allocation: malloc(), calloc(), new" tone="sky" titleSize={11.5} subSize={9.5} />
          <Card x={162} y={166} w={254} h={30} title="Uninitialized Data (BSS)" subtitle="Zero-initialized globals & statics" tone="amber" titleSize={11} subSize={9} />
          <Card x={162} y={200} w={254} h={30} title="Initialized Data Segment" subtitle="Explicitly initialized globals & statics" tone="amber" titleSize={11} subSize={9} />
          <Card x={162} y={234} w={254} h={32} title="Text / Code Segment (Read-Only)" subtitle="Compiled machine instructions (PC points here)" tone="emerald" titleSize={11} subSize={9} />

          {/* Growth arrows inside free space */}
          <line x1={188} y1={60} x2={188} y2={84} stroke={ARROW_HEX.violet} strokeWidth={2.2} markerEnd={mEnd('violet')} />
          <line x1={390} y1={122} x2={390} y2={98} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />

          {/* Right side annotations */}
          <HeaderCard x={442} y={16} w={300} h={250} header="Key Memory Layout Properties" tone="slate">
            <Card x={456} y={50} w={272} h={46} title="Stack vs Heap Collision Prevention" subtitle="Growing toward each other maximizes unused space" tone="white" titleSize={10.5} subSize={9.5} />
            <Card x={456} y={104} w={272} h={46} title="BSS Saves Disk Binary Size" subtitle="OS zero-fills BSS at load time; not stored in ELF" tone="amber" titleSize={10.5} subSize={9.5} />
            <Card x={456} y={158} w={272} h={46} title="Text Segment is Shareable & RO" subtitle="Multiple instances of a program share one code copy" tone="emerald" titleSize={10.5} subSize={9.5} />
            <Card x={456} y={212} w={272} h={42} title="Hardware Protection (MMU)" subtitle="Writing Text or hitting guard page → SIGSEGV" tone="rose" titleSize={10.5} subSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 7. PROCESS STATE DIAGRAM
    case 'process-state-diagram':
      return (
        <g>
          {/* 5 State nodes */}
          <Card x={26} y={24} w={116} h={48} title="New" subtitle="Process created" tone="slate" rx={24} />
          <Card x={178} y={110} w={132} h={54} title="Ready" subtitle="In Ready Queue" tone="sky" rx={26} />
          <Card x={456} y={110} w={136} h={54} title="Running" subtitle="Executing on CPU" tone="emerald" rx={26} />
          <Card x={618} y={24} w={120} h={48} title="Terminated" subtitle="Resources freed" tone="rose" rx={24} />
          <Card x={314} y={208} w={148} h={52} title="Waiting / Blocked" subtitle="I/O or Event Wait" tone="amber" rx={24} />

          {/* New -> Ready */}
          <path d="M 84 72 L 84 137 L 174 137" fill="none" stroke={ARROW_HEX.slate} strokeWidth={2.2} markerEnd={mEnd('slate')} />
          <Pill cx={112} cy={104} text="Admit" tone="white" w={54} h={19} />

          {/* Ready -> Running (Dispatch) */}
          <line x1={310} y1={137} x2={452} y2={137} stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />
          <Pill cx={381} cy={137} text="Scheduler Dispatch" tone="emerald" w={122} h={20} />

          {/* Running -> Ready (Interrupt / Quantum) */}
          <path d="M 524 110 C 524 44, 244 44, 244 106" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
          <Pill cx={384} cy={52} text="Interrupt / Quantum Expired" tone="sky" w={166} h={21} />

          {/* Running -> Terminated */}
          <path d="M 592 137 L 678 137 L 678 76" fill="none" stroke={ARROW_HEX.rose} strokeWidth={2.2} markerEnd={mEnd('rose')} />
          <Pill cx={668} cy={108} text="Exit" tone="rose" w={46} h={19} />

          {/* Running -> Waiting */}
          <path d="M 524 164 L 524 234 L 466 234" fill="none" stroke={ARROW_HEX.amber} strokeWidth={2.2} markerEnd={mEnd('amber')} />
          <Pill cx={568} cy={204} text="I/O or Event Wait" tone="amber" w={114} h={20} />

          {/* Waiting -> Ready */}
          <path d="M 314 234 L 244 234 L 244 168" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
          <Pill cx={206} cy={204} text="I/O or Event Done" tone="sky" w={114} h={20} />
        </g>
      );

    // 8. PCB STRUCTURE
    case 'pcb-structure':
      return (
        <g>
          {/* Main PCB Card */}
          <HeaderCard x={24} y={14} w={450} h={252} header="Process Control Block (PCB / Linux task_struct)" tone="dark">
            {[
              { k: 'Process ID & State', v: 'PID = 1042  |  PPID = 812  |  State = READY', tone: 'emerald' as Tone, y: 46 },
              { k: 'Program Counter (PC)', v: '0x00401A8C (Next Instruction Address)', tone: 'sky' as Tone, y: 82 },
              { k: 'CPU Registers', v: 'AX, BX, CX, SP, BP, FLAGS, FPU/SIMD State', tone: 'violet' as Tone, y: 118 },
              { k: 'CPU Scheduling Info', v: 'Priority = 12, Nice = 0, Queue Ptrs, Time Used', tone: 'amber' as Tone, y: 154 },
              { k: 'Memory Management', v: 'Page Table Base (CR3/PTBR), Base & Limit', tone: 'sky' as Tone, y: 190 },
              { k: 'Open Files & I/O', v: 'FD Table Ptr (stdin/out/files), Accounting', tone: 'slate' as Tone, y: 226 },
            ].map((row) => (
              <g key={row.k}>
                <Card x={36} y={row.y} w={156} h={28} title={row.k} tone={row.tone} rx={5} titleSize={10.5} />
                <Card x={198} y={row.y} w={264} h={28} title={row.v} tone="white" rx={5} mono titleSize={9.5} />
              </g>
            ))}
          </HeaderCard>

          {/* Right panel: Kernel Queue of PCBs */}
          <HeaderCard x={496} y={14} w={244} h={252} header="Kernel Ready Queue (PCB List)" tone="emerald">
            <Card x={516} y={50} w={204} h={38} title="PCB₀ (PID 1042)" subtitle="next → PCB₁" tone="white" mono titleSize={10.5} subSize={9.5} />
            <line x1={618} y1={88} x2={618} y2={108} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
            <Card x={516} y={112} w={204} h={38} title="PCB₁ (PID 1048)" subtitle="next → PCB₂" tone="white" mono titleSize={10.5} subSize={9.5} />
            <line x1={618} y1={150} x2={618} y2={170} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
            <Card x={516} y={174} w={204} h={34} title="PCB₂ (PID 1055)" subtitle="next → NULL" tone="white" mono titleSize={10.5} subSize={9.5} />
            <Card x={510} y={220} w={216} h={36} title="Saved/Restored Every Switch" subtitle="Kept in protected kernel memory" tone="amber" titleSize={10} subSize={9} />
          </HeaderCard>
        </g>
      );

    // 9. SCHEDULING QUEUES
    case 'scheduling-queues':
      return (
        <g>
          {/* Top Main Line: Job Queue -> Ready Queue -> CPU -> Exit */}
          <Card x={20} y={42} w={122} h={52} title="Job Queue" subtitle="New programs" tone="slate" />
          <line x1={142} y1={68} x2={198} y2={68} stroke={ARROW_HEX.slate} strokeWidth={2} markerEnd={mEnd('slate')} />
          <Pill cx={170} cy={48} text="Long-Term" tone="white" w={72} h={18} fontSize={9} />

          <Card x={202} y={42} w={184} h={52} title="Ready Queue" subtitle="[PCB1] → [PCB2] → [PCB3]" tone="sky" />
          <line x1={386} y1={68} x2={456} y2={68} stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />
          <Pill cx={421} cy={48} text="Dispatch" tone="emerald" w={64} h={18} fontSize={9} />

          <Card x={460} y={36} w={132} h={64} title="CPU Core" subtitle="Running Process" tone="emerald" titleSize={13} />
          <line x1={592} y1={68} x2={644} y2={68} stroke={ARROW_HEX.rose} strokeWidth={2.2} markerEnd={mEnd('rose')} />
          <Card x={648} y={44} w={92} h={48} title="Exit" subtitle="Terminated" tone="rose" />

          {/* Feedback Loop 1: Time Slice Expired */}
          <path d="M 526 100 L 526 136 L 294 136 L 294 98" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
          <Pill cx={412} cy={136} text="Time Slice Expired (Preempted)" tone="sky" w={186} h={20} />

          {/* Feedback Loop 2: I/O Queue -> I/O Device -> Ready Queue */}
          <path d="M 562 100 L 562 192 L 504 192" fill="none" stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />
          <Pill cx={622} cy={156} text="I/O Request" tone="amber" w={84} h={19} />
          <Card x={356} y={168} w={144} h={48} title="I/O Wait Queue" subtitle="Disk / Net / TTY" tone="amber" />
          <line x1={356} y1={192} x2={312} y2={192} stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />
          <Card x={188} y={168} w={120} h={48} title="I/O Device" subtitle="DMA Transfer" tone="violet" />
          <path d="M 188 192 L 154 192 L 154 80 L 198 80" fill="none" stroke={ARROW_HEX.violet} strokeWidth={2} markerEnd={mEnd('violet')} />

          {/* Loop 3: Mid-term Swap note */}
          <Card x={20} y={232} w={720} h={32} title="Mid-Term Scheduler (Swapper) suspends & swaps blocked/excess processes to disk to control Degree of Multiprogramming" tone="dark" titleSize={10.2} />
        </g>
      );

    // 10. CONTEXT SWITCH TIMELINE
    case 'context-switch-timeline':
      return (
        <g>
          {/* Column headers */}
          <Card x={42} y={14} w={164} h={30} title="Process P0" tone="emerald" />
          <Card x={294} y={14} w={172} h={30} title="Operating System" tone="dark" />
          <Card x={554} y={14} w={164} h={30} title="Process P1" tone="sky" />

          {/* Vertical lifelines */}
          <line x1={124} y1={44} x2={124} y2={266} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="5 4" />
          <line x1={380} y1={44} x2={380} y2={266} stroke="#64748B" strokeWidth={1.6} strokeDasharray="5 4" />
          <line x1={636} y1={44} x2={636} y2={266} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="5 4" />

          {/* Shaded Overhead band */}
          <rect x={28} y={84} width={704} height={82} rx={8} fill="#FFFBEB" stroke="#D97706" strokeWidth={1.4} strokeDasharray="5 3" />
          <Pill cx={116} cy={125} text="P0 Idle" tone="white" w={72} h={20} />
          <Pill cx={644} cy={125} text="P1 Idle" tone="white" w={72} h={20} />

          {/* Step 1: P0 executing */}
          <Card x={54} y={50} w={140} h={30} title="P0 Executing" tone="emerald" titleSize={11} />
          <path d="M 194 74 L 288 94" fill="none" stroke={ARROW_HEX.rose} strokeWidth={2.2} markerEnd={mEnd('rose')} />
          <Pill cx={238} cy={70} text="Interrupt / Syscall" tone="rose" w={108} h={18} fontSize={9} />

          {/* Step 2: OS Save & Reload */}
          <Card x={292} y={90} w={176} h={30} title="Save State into PCB₀" tone="amber" titleSize={10.5} />
          <line x1={380} y1={120} x2={380} y2={130} stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />
          <Card x={292} y={132} w={176} h={30} title="Reload State from PCB₁" tone="amber" titleSize={10.5} />

          {/* Step 3: P1 Executing */}
          <path d="M 468 152 L 562 174" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
          <Card x={566} y={172} w={140} h={34} title="P1 Executing" tone="sky" titleSize={11} />

          {/* Step 4: Switch back */}
          <path d="M 566 202 L 472 220" fill="none" stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />
          <Card x={292} y={210} w={176} h={28} title="Save PCB₁ → Load PCB₀" tone="slate" titleSize={10} />
          <path d="M 292 228 L 198 242" fill="none" stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
          <Card x={54} y={232} w={140} h={30} title="P0 Resumes" tone="emerald" titleSize={11} />

          {/* Overhead callout */}
          <Pill cx={380} cy={254} text="Pure Overhead: CPU performs zero useful user work during save/reload" tone="dark" w={410} h={20} fontSize={9.5} />
        </g>
      );

    // 11. CPU SCHEDULER & DISPATCHER
    case 'cpu-scheduler-dispatcher':
      return (
        <g>
          {/* Ready Queue */}
          <HeaderCard x={18} y={26} w={162} h={146} header="Ready Queue" tone="sky">
            <Card x={32} y={60} w={134} h={24} title="P1 (Selected)" tone="emerald" titleSize={10.5} />
            <Card x={32} y={90} w={134} h={24} title="P2 (Waiting)" tone="white" titleSize={10.5} />
            <Card x={32} y={120} w={134} h={24} title="P3 (Waiting)" tone="white" titleSize={10.5} />
          </HeaderCard>

          <line x1={180} y1={98} x2={214} y2={98} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />

          {/* Short-term Scheduler */}
          <Card
            x={218}
            y={46}
            w={150}
            h={106}
            title="Short-Term"
            subtitle="CPU Scheduler"
            subtitle2="Policy: SJF / RR / CFS"
            tone="violet"
          />

          <line x1={368} y1={98} x2={402} y2={98} stroke={ARROW_HEX.violet} strokeWidth={2.2} markerEnd={mEnd('violet')} />

          {/* Dispatcher */}
          <HeaderCard x={406} y={26} w={196} h={146} header="Dispatcher Module" tone="amber">
            <Card x={418} y={58} w={172} h={28} title="1. Switch Context (PCBs)" tone="white" titleSize={10} />
            <Card x={418} y={92} w={172} h={28} title="2. Switch to User Mode" tone="white" titleSize={10} />
            <Card x={418} y={126} w={172} h={28} title="3. Jump to Saved PC" tone="white" titleSize={10} />
          </HeaderCard>

          <line x1={602} y1={98} x2={636} y2={98} stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />

          {/* CPU */}
          <Card x={640} y={46} w={102} h={106} title="CPU" subtitle="Executes P1" subtitle2="User Mode" tone="emerald" titleSize={14} />

          {/* Bottom Dispatch Latency bar */}
          <rect x={18} y={194} width={724} height={70} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.4} />
          <text x={34} y={214} fill="#0F172A" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>
            DISPATCH LATENCY BREAKDOWN
          </text>
          <Card x={34} y={224} w={170} h={28} title="Process P_old Running" tone="slate" titleSize={10.5} />
          <Card x={208} y={224} w={304} h={28} title="← Dispatch Latency (Stop P_old + Start P_new) →" tone="rose" titleSize={10} />
          <Card x={516} y={224} w={210} h={28} title="Process P1 Executing" tone="emerald" titleSize={10.5} />
        </g>
      );

    // 12. GANTT FCFS (CONVOY EFFECT)
    case 'gantt-fcfs':
      return (
        <g>
          {/* Case A */}
          <text x={24} y={32} className="fill-rose-700 dark:fill-rose-400" fontFamily={FONT_SANS} fontSize={12} fontWeight={800}>
            CASE A: Arrival Order P1 (24ms), P2 (3ms), P3 (3ms) — Convoy Effect!
          </text>
          {/* Scale: 30ms -> 660px => 22px per ms, x0=30 */}
          <Card x={30} y={42} w={528} h={42} title="P1 (Long CPU-Bound Burst = 24 ms)" tone="rose" titleSize={11.5} />
          <Card x={558} y={42} w={66} h={42} title="P2" subtitle="3ms" tone="sky" titleSize={11} subSize={9} />
          <Card x={624} y={42} w={66} h={42} title="P3" subtitle="3ms" tone="violet" titleSize={11} subSize={9} />
          {[
            { t: '0', x: 30 },
            { t: '24', x: 558 },
            { t: '27', x: 624 },
            { t: '30', x: 690 },
          ].map((tk) => (
            <text key={tk.t} x={tk.x} y={100} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontFamily={FONT_MONO} fontSize={10.5} fontWeight={700}>
              {tk.t}
            </text>
          ))}
          <Pill cx={380} cy={118} text="Waiting Times: P1=0, P2=24, P3=27  ⇒  Avg WT = 17.0 ms (Poor!)" tone="rose" w={430} h={22} mono fontSize={10} />

          {/* Case B */}
          <text x={24} y={156} className="fill-emerald-700 dark:fill-emerald-400" fontFamily={FONT_SANS} fontSize={12} fontWeight={800}>
            CASE B: Arrival Order P2 (3ms), P3 (3ms), P1 (24ms) — Short Jobs First
          </text>
          <Card x={30} y={166} w={66} h={42} title="P2" subtitle="3ms" tone="sky" titleSize={11} subSize={9} />
          <Card x={96} y={166} w={66} h={42} title="P3" subtitle="3ms" tone="violet" titleSize={11} subSize={9} />
          <Card x={162} y={166} w={528} h={42} title="P1 (CPU-Bound Burst = 24 ms)" tone="emerald" titleSize={11.5} />
          {[
            { t: '0', x: 30 },
            { t: '3', x: 96 },
            { t: '6', x: 162 },
            { t: '30', x: 690 },
          ].map((tk) => (
            <text key={tk.t} x={tk.x} y={224} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontFamily={FONT_MONO} fontSize={10.5} fontWeight={700}>
              {tk.t}
            </text>
          ))}
          <Pill cx={380} cy={248} text="Waiting Times: P2=0, P3=3, P1=6  ⇒  Avg WT = 3.0 ms (5.7× Lower!)" tone="emerald" w={430} h={22} mono fontSize={10} />
        </g>
      );

    // 13. GANTT SJF vs SRTF
    case 'gantt-sjf-srtf':
      return (
        <g>
          {/* Workload header pill */}
          <Pill cx={380} cy={22} text="Workload:  P1 (AT=0, BT=8)   |   P2 (AT=1, BT=4)   |   P3 (AT=2, BT=2)" tone="dark" w={520} h={22} mono fontSize={10} />

          {/* Non-preemptive SJF */}
          <text x={28} y={58} className="fill-sky-700 dark:fill-sky-400" fontFamily={FONT_SANS} fontSize={11.5} fontWeight={800}>
            1. Non-Preemptive SJF (No interruption once running)
          </text>
          {/* 14ms -> 700px => 50px per ms, x0=30 */}
          <Card x={30} y={66} w={400} h={38} title="P1 (runs to completion: 0 → 8)" tone="sky" titleSize={11} />
          <Card x={430} y={66} w={100} h={38} title="P3" subtitle="8→10" tone="emerald" titleSize={11} subSize={9} />
          <Card x={530} y={66} w={200} h={38} title="P2" subtitle="10→14" tone="amber" titleSize={11} subSize={9} />
          {[
            { t: '0', x: 30 },
            { t: '8', x: 430 },
            { t: '10', x: 530 },
            { t: '14', x: 730 },
          ].map((tk) => (
            <text key={tk.t} x={tk.x} y={118} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontFamily={FONT_MONO} fontSize={10} fontWeight={700}>
              {tk.t}
            </text>
          ))}
          <Pill cx={612} cy={52} text="Avg WT = 5.0 ms" tone="sky" w={122} h={20} mono fontSize={9.5} />

          {/* Preemptive SRTF */}
          <text x={28} y={152} className="fill-emerald-700 dark:fill-emerald-400" fontFamily={FONT_SANS} fontSize={11.5} fontWeight={800}>
            2. Preemptive SRTF (Preempts whenever remaining burst is shorter)
          </text>
          <Pill cx={612} cy={146} text="Avg WT = 2.67 ms (Optimal)" tone="emerald" w={172} h={20} mono fontSize={9.5} />

          <Card x={30} y={180} w={50} h={38} title="P1" subtitle="r=7" tone="sky" titleSize={10.5} subSize={8.5} />
          <Card x={80} y={180} w={50} h={38} title="P2" subtitle="r=3" tone="amber" titleSize={10.5} subSize={8.5} />
          <Card x={130} y={180} w={100} h={38} title="P3 (Done)" subtitle="2→4" tone="emerald" titleSize={10.5} subSize={8.5} />
          <Card x={230} y={180} w={150} h={38} title="P2 (Resumes)" subtitle="4→7" tone="amber" titleSize={10.5} subSize={8.5} />
          <Card x={380} y={180} w={350} h={38} title="P1 (Resumes Remaining 7ms)" subtitle="7→14" tone="sky" titleSize={11} subSize={9} />

          {/* Preemption markers at t=1 and t=2 */}
          <line x1={80} y1={162} x2={80} y2={178} stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />
          <line x1={130} y1={162} x2={130} y2={178} stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />
          <Pill cx={154} cy={256} text="Preempt @ t=1 (P2: 4<7) & t=2 (P3: 2<3)" tone="rose" w={252} h={20} fontSize={9.5} />
          <Pill cx={542} cy={256} text="SRTF minimizes Avg Waiting Time across all algorithms" tone="dark" w={340} h={20} fontSize={9.5} />

          {[
            { t: '0', x: 30 },
            { t: '1', x: 80 },
            { t: '2', x: 130 },
            { t: '4', x: 230 },
            { t: '7', x: 380 },
            { t: '14', x: 730 },
          ].map((tk) => (
            <text key={tk.t} x={tk.x} y={232} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontFamily={FONT_MONO} fontSize={10} fontWeight={700}>
              {tk.t}
            </text>
          ))}
        </g>
      );

    // 14. GANTT ROUND ROBIN
    case 'gantt-rr':
      return (
        <g>
          <Pill cx={380} cy={22} text="Round Robin (Quantum q = 4 ms)   •   P1 (BT=10), P2 (BT=3), P3 (BT=3)" tone="dark" w={490} h={22} mono fontSize={10} />

          {/* Gantt Bar: 16ms -> 688px => 43px per ms, x0=36 */}
          <Card x={36} y={48} w={172} h={46} title="P1" subtitle="0→4 (rem 6)" tone="emerald" />
          <Card x={208} y={48} w={129} h={46} title="P2 ✓" subtitle="4→7 (done)" tone="sky" />
          <Card x={337} y={48} w={129} h={46} title="P3 ✓" subtitle="7→10 (done)" tone="violet" />
          <Card x={466} y={48} w={172} h={46} title="P1" subtitle="10→14 (rem 2)" tone="emerald" />
          <Card x={638} y={48} w={86} h={46} title="P1 ✓" subtitle="14→16" tone="emerald" />

          {[
            { t: '0', x: 36 },
            { t: '4', x: 208 },
            { t: '7', x: 337 },
            { t: '10', x: 466 },
            { t: '14', x: 638 },
            { t: '16', x: 724 },
          ].map((tk) => (
            <text key={tk.t} x={tk.x} y={110} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontFamily={FONT_MONO} fontSize={10.5} fontWeight={700}>
              {tk.t}
            </text>
          ))}

          {/* Ready Queue Rotation Visual */}
          <HeaderCard x={24} y={128} w={422} h={132} header="Circular FIFO Ready Queue Rotation" tone="slate">
            <Card x={40} y={168} w={74} h={34} title="Head" subtitle="P2" tone="sky" titleSize={10.5} subSize={9.5} />
            <Card x={126} y={168} w={74} h={34} title="Next" subtitle="P3" tone="violet" titleSize={10.5} subSize={9.5} />
            <Card x={212} y={168} w={74} h={34} title="Tail" subtitle="P1 (r=6)" tone="emerald" titleSize={10.5} subSize={9} />
            <line x1={286} y1={185} x2={324} y2={185} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
            <Card x={328} y={162} w={102} h={46} title="CPU" subtitle="Timer q=4ms" tone="amber" titleSize={11.5} subSize={9} />
            <path d="M 379 208 L 379 238 L 249 238 L 249 206" fill="none" stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />
            <Pill cx={314} cy={238} text="Timer Interrupt → Tail" tone="rose" w={128} h={18} fontSize={9} />
          </HeaderCard>

          {/* Quantum Tradeoff panel */}
          <HeaderCard x={464} y={128} w={274} h={132} header="Quantum (q) Trade-off" tone="amber">
            <Card x={478} y={162} w={246} h={40} title="q Too Small (e.g. 0.1 ms)" subtitle="Context switch overhead dominates" tone="rose" titleSize={10.5} subSize={9} />
            <Card x={478} y={210} w={246} h={40} title="q Too Large (q → ∞)" subtitle="Degrades into non-preemptive FCFS" tone="sky" titleSize={10.5} subSize={9} />
          </HeaderCard>
        </g>
      );

    // 15. GANTT PRIORITY + AGING
    case 'gantt-priority':
      return (
        <g>
          <text x={24} y={28} className="fill-slate-900 dark:fill-slate-100" fontFamily={FONT_SANS} fontSize={11.5} fontWeight={800}>
            Preemptive Priority Gantt (Lower Number = Higher Priority)
          </text>
          {/* Scale: 13ms -> 676px => 52px per ms, x0=36 */}
          <Card x={36} y={44} w={104} h={46} title="P1 (Prio 3)" subtitle="Low • 0→2" tone="slate" titleSize={10.5} subSize={9} />
          <Card x={140} y={44} w={208} h={46} title="P2 (Prio 1 — HIGH)" subtitle="Preempts P1 • 2→6" tone="rose" titleSize={11} subSize={9} />
          <Card x={348} y={44} w={156} h={46} title="P3 (Prio 2)" subtitle="Med • 6→9" tone="amber" titleSize={11} subSize={9} />
          <Card x={504} y={44} w={208} h={46} title="P1 (Resumes)" subtitle="Low • 9→13" tone="emerald" titleSize={11} subSize={9} />

          {[
            { t: '0', x: 36 },
            { t: '2', x: 140 },
            { t: '6', x: 348 },
            { t: '9', x: 504 },
            { t: '13', x: 712 },
          ].map((tk) => (
            <text key={tk.t} x={tk.x} y={106} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontFamily={FONT_MONO} fontSize={10.5} fontWeight={700}>
              {tk.t}
            </text>
          ))}

          {/* Starvation -> Aging Fix */}
          <HeaderCard x={24} y={124} w={712} h={138} header="Hazard: Indefinite Blocking (Starvation)  →  Solution: Dynamic Aging" tone="violet">
            <Card x={42} y={162} w={184} h={66} title="Low-Priority Process" subtitle="Prio = 127 (Waiting)" subtitle2="High-prio jobs keep arriving" tone="rose" titleSize={11} subSize={9.5} />
            <line x1={226} y1={195} x2={288} y2={195} stroke={ARROW_HEX.violet} strokeWidth={2.4} markerEnd={mEnd('violet')} />
            <Pill cx={257} cy={175} text="Aging" tone="violet" w={54} h={19} />

            <Card x={292} y={162} w={194} h={66} title="Gradual Priority Boost" subtitle="priority ← priority − 1" subtitle2="every Δt (e.g., every 15 min)" tone="amber" mono titleSize={10.5} subSize={9.5} />
            <line x1={486} y1={195} x2={536} y2={195} stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />

            <Card x={540} y={162} w={180} h={66} title="Reaches Top Priority" subtitle="Dispatched to CPU!" subtitle2="Zero starvation guarantee" tone="emerald" titleSize={11} subSize={9.5} />
            <Pill cx={380} cy={246} text="Priority Inversion (Mars Pathfinder bug) is fixed via Priority Inheritance Protocol" tone="dark" w={500} h={20} fontSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 16. GANTT MLFQ
    case 'gantt-mlfq':
      return (
        <g>
          {/* New Job entry */}
          <Card x={18} y={32} w={96} h={46} title="New Job" subtitle="Enters Q0" tone="dark" titleSize={11} subSize={9.5} />
          <line x1={114} y1={55} x2={156} y2={55} stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />

          {/* Q0 */}
          <Card x={160} y={24} w={374} h={58} title="Queue Q0 (Highest Priority) — Round Robin (q = 8 ms)" subtitle="Interactive & I/O-bound jobs finish quickly & stay here" tone="emerald" titleSize={11.5} subSize={9.5} />
          {/* Q1 */}
          <Card x={160} y={108} w={374} h={58} title="Queue Q1 (Medium Priority) — Round Robin (q = 16 ms)" subtitle="Served only when Q0 is empty; longer quantum for mid-bursts" tone="sky" titleSize={11.5} subSize={9.5} />
          {/* Q2 */}
          <Card x={160} y={192} w={374} h={58} title="Queue Q2 (Lowest Priority) — FCFS" subtitle="Long CPU-bound batch jobs sink here" tone="amber" titleSize={11.5} subSize={9.5} />

          {/* Demotion arrows down */}
          <line x1={347} y1={82} x2={347} y2={104} stroke={ARROW_HEX.rose} strokeWidth={2.4} markerEnd={mEnd('rose')} />
          <Pill cx={434} cy={95} text="Used full 8ms → Demote" tone="rose" w={144} h={18} fontSize={9} />
          <line x1={347} y1={166} x2={347} y2={188} stroke={ARROW_HEX.rose} strokeWidth={2.4} markerEnd={mEnd('rose')} />
          <Pill cx={438} cy={179} text="Used full 16ms → Demote" tone="rose" w={152} h={18} fontSize={9} />

          {/* Exit to CPU / Done on right */}
          <line x1={534} y1={53} x2={608} y2={53} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
          <Card x={612} y={28} w={128} h={50} title="CPU / Done" subtitle="Fast response!" tone="emerald" titleSize={11} subSize={9.5} />

          {/* Aging promotion curved arrow on right */}
          <path d="M 534 221 L 676 221 L 676 92 L 542 92" fill="none" stroke={ARROW_HEX.violet} strokeWidth={2.4} strokeDasharray="6 3" markerEnd={mEnd('violet')} />
          <Card x={582} y={128} w={158} h={66} title="Aging Promotion" subtitle="Boost starving Q2 jobs" subtitle2="periodically back to Q0" tone="violet" titleSize={11} subSize={9} />

          {/* Left explanation badge */}
          <Card x={18} y={108} w={122} h={142} title="Auto-Learns" subtitle="Job Behavior" subtitle2="No prior burst estimate needed!" tone="slate" titleSize={10.5} subSize={9} />
        </g>
      );

    // 17. REALTIME RMS vs EDF
    case 'realtime-rms-edf':
      return (
        <g>
          <rect x={14} y={36} width={732} height={212} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.4} />
          <Pill cx={380} cy={20} text="Periodic Tasks:  T1 (p=4, e=1)   &   T2 (p=6, e=2)   •   U = 1/4 + 2/6 = 0.583 ≤ 0.828" tone="dark" w={566} h={22} mono fontSize={9.5} />

          {/* RMS Track: 0..12 => 54px per unit, x0=76 */}
          <text x={24} y={64} fill="#0369A1" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>RMS</text>
          <text x={24} y={78} fill="#475569" fontFamily={FONT_SANS} fontSize={9}>Static</text>
          <text x={24} y={90} fill="#475569" fontFamily={FONT_SANS} fontSize={9}>T1 &gt; T2</text>

          {/* Grid ticks 0..12 */}
          {Array.from({ length: 13 }, (_, t) => (
            <g key={t}>
              <line x1={76 + t * 54} y1={44} x2={76 + t * 54} y2={224} stroke="#CBD5E1" strokeWidth={1} strokeDasharray="3 3" />
              <text x={76 + t * 54} y={240} textAnchor="middle" fill="#334155" fontFamily={FONT_MONO} fontSize={10} fontWeight={700}>
                {t}
              </text>
            </g>
          ))}

          {/* RMS Blocks */}
          <Card x={76} y={54} w={54} h={38} title="T1" tone="emerald" titleSize={11} />
          <Card x={130} y={54} w={108} h={38} title="T2" tone="sky" titleSize={11} />
          <Card x={292} y={54} w={54} h={38} title="T1" tone="emerald" titleSize={11} />
          <Card x={400} y={54} w={108} h={38} title="T2" tone="sky" titleSize={11} />
          <Card x={508} y={54} w={54} h={38} title="T1" tone="emerald" titleSize={11} />

          {/* Deadline markers for RMS */}
          {[4, 8, 12].map((d) => (
            <line key={`rms-d1-${d}`} x1={76 + d * 54} y1={40} x2={76 + d * 54} y2={53} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
          ))}
          {[6, 12].map((d) => (
            <line key={`rms-d2-${d}`} x1={76 + d * 54} y1={108} x2={76 + d * 54} y2={95} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
          ))}

          {/* EDF Track */}
          <text x={24} y={160} fill="#6D28D9" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>EDF</text>
          <text x={24} y={174} fill="#64748B" fontFamily={FONT_SANS} fontSize={9}>Dynamic</text>
          <text x={24} y={186} fill="#64748B" fontFamily={FONT_SANS} fontSize={9}>Earliest d</text>

          <Card x={76} y={148} w={54} h={38} title="T1" subtitle="d=4" tone="emerald" titleSize={10.5} subSize={8.5} />
          <Card x={130} y={148} w={108} h={38} title="T2" subtitle="d=6" tone="violet" titleSize={10.5} subSize={8.5} />
          <Card x={292} y={148} w={54} h={38} title="T1" subtitle="d=8" tone="emerald" titleSize={10.5} subSize={8.5} />
          <Card x={400} y={148} w={108} h={38} title="T2" subtitle="d=12" tone="violet" titleSize={10.5} subSize={8.5} />
          <Card x={508} y={148} w={54} h={38} title="T1" subtitle="d=12" tone="emerald" titleSize={10.5} subSize={8.5} />

          {/* Bottom formula pills */}
          <Pill cx={200} cy={262} text="RMS Bound: U ≤ n(2^(1/n) − 1) ≈ 69.3%" tone="sky" w={290} h={20} mono fontSize={9.5} />
          <Pill cx={550} cy={262} text="EDF Optimal Bound: U ≤ 1.0 (100% CPU!)" tone="violet" w={300} h={20} mono fontSize={9.5} />
        </g>
      );

    // 18. IPC SHARED MEMORY vs MESSAGE PASSING
    case 'ipc-shared-vs-msg':
      return (
        <g>
          {/* Left Panel: Shared Memory */}
          <HeaderCard x={18} y={14} w={352} h={252} header="(A) Shared Memory IPC" tone="emerald">
            <Card x={36} y={50} w={146} h={48} title="Process A" subtitle="User Space" tone="white" />
            <Card x={206} y={50} w={146} h={48} title="Process B" subtitle="User Space" tone="white" />
            <Card x={80} y={120} w={228} h={44} title="Shared Memory Region" subtitle="Mapped into both address spaces" tone="amber" />
            <line x1={120} y1={98} x2={140} y2={116} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerStart={mStart('emerald')} markerEnd={mEnd('emerald')} />
            <line x1={268} y1={98} x2={248} y2={116} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerStart={mStart('emerald')} markerEnd={mEnd('emerald')} />
            <Card x={36} y={182} w={316} h={34} title="Kernel (Setup Only: shmget / mmap)" tone="slate" titleSize={10.5} />
            <Pill cx={194} cy={240} text="Fast (Memory speed) • User must synchronize" tone="emerald" w={306} h={22} fontSize={10} />
          </HeaderCard>

          {/* Right Panel: Message Passing */}
          <HeaderCard x={390} y={14} w={352} h={252} header="(B) Message Passing IPC" tone="sky">
            <Card x={408} y={50} w={146} h={48} title="Process A" subtitle="send(M)" tone="white" />
            <Card x={578} y={50} w={146} h={48} title="Process B" subtitle="recv(M)" tone="white" />

            <rect x={408} y={118} width={316} height={98} rx={8} fill="#0F172A" stroke="#334155" strokeWidth={1.5} />
            <text x={566} y={136} textAnchor="middle" fill="#94A3B8" fontFamily={FONT_SANS} fontSize={10} fontWeight={800}>
              KERNEL SPACE
            </text>
            <Card x={442} y={146} w={248} h={54} title="Kernel Message Queue / Mailbox" subtitle="[ M1 ] → [ M2 ] → [ M3 ]" tone="violet" mono titleSize={11} subSize={10} />

            <path d="M 481 98 L 481 142" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
            <path d="M 651 146 L 651 102" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />

            <Pill cx={566} cy={240} text="No shared-data race • Syscall overhead per msg" tone="sky" w={312} h={22} fontSize={10} />
          </HeaderCard>
        </g>
      );

    // 19. IPC PIPE FLOW
    case 'ipc-pipe-flow':
      return (
        <g>
          {/* Parent */}
          <HeaderCard x={20} y={32} w={184} h={168} header="Parent Process" tone="sky">
            <Card x={36} y={70} w={152} h={46} title="fd[1] (Write End)" subtitle='write(fd[1], "OS", 2)' tone="emerald" mono titleSize={10.5} subSize={9} />
            <Card x={36} y={130} w={152} h={44} title="fd[0] CLOSED" subtitle="close(fd[0])" tone="rose" dashed mono titleSize={10.5} subSize={9} />
          </HeaderCard>

          {/* Kernel Ring Buffer Pipe */}
          <HeaderCard x={248} y={40} w={264} h={152} header="Kernel Ring Buffer Pipe (FIFO)" tone="dark">
            <text x={380} y={84} textAnchor="middle" fill="#CBD5E1" fontFamily={FONT_SANS} fontSize={10} fontWeight={600}>
              Unidirectional Byte Stream (4 KB – 64 KB)
            </text>
            {['B0', 'B1', 'B2', 'B3', '…'].map((b, idx) => (
              <Card key={b} x={266 + idx * 46} y={96} w={40} h={38} title={b} tone={idx < 4 ? 'amber' : 'slate'} mono titleSize={11} />
            ))}
            <Pill cx={380} cy={164} text="Data flows strictly Left → Right" tone="emerald" w={210} h={20} fontSize={9.5} />
          </HeaderCard>

          {/* Child */}
          <HeaderCard x={556} y={32} w={184} h={168} header="Child Process" tone="violet">
            <Card x={572} y={70} w={152} h={46} title="fd[0] (Read End)" subtitle="read(fd[0], buf, n)" tone="emerald" mono titleSize={10.5} subSize={9} />
            <Card x={572} y={130} w={152} h={44} title="fd[1] CLOSED" subtitle="close(fd[1])" tone="rose" dashed mono titleSize={10.5} subSize={9} />
          </HeaderCard>

          {/* Flow Arrows */}
          <line x1={204} y1={115} x2={244} y2={115} stroke={ARROW_HEX.emerald} strokeWidth={2.6} markerEnd={mEnd('emerald')} />
          <line x1={512} y1={115} x2={552} y2={115} stroke={ARROW_HEX.emerald} strokeWidth={2.6} markerEnd={mEnd('emerald')} />

          {/* Bottom Semantics strip */}
          <Pill cx={196} cy={236} text="Blocks writer if pipe full; blocks reader if empty" tone="amber" w={310} h={24} fontSize={10} />
          <Pill cx={558} cy={236} text="Closing all fd[1] sends EOF (0) to reader" tone="dark" w={286} h={24} fontSize={10} />
        </g>
      );

    // 20. THREADS MODELS
    case 'threads-models':
      return (
        <g>
          {/* Left: Process Shared vs Thread Private */}
          <HeaderCard x={16} y={14} w={278} h={252} header="Multi-Threaded Process Anatomy" tone="emerald">
            <Card x={28} y={48} w={254} h={58} title="Shared Across All Threads" subtitle="Code (Text) • Global Data • Heap • Open Files" tone="white" titleSize={11} subSize={9.5} />
            <text x={155} y={124} textAnchor="middle" fill="#065F46" fontFamily={FONT_SANS} fontSize={10} fontWeight={800}>
              PER-THREAD PRIVATE STATE
            </text>
            {['Thread 1', 'Thread 2', 'Thread 3'].map((t, idx) => (
              <Card
                key={t}
                x={28 + idx * 86}
                y={132}
                w={80}
                h={118}
                title={t}
                subtitle="Stack"
                subtitle2="Regs & PC"
                tone={idx === 0 ? 'sky' : idx === 1 ? 'amber' : 'violet'}
                titleSize={10.5}
                subSize={9.5}
              />
            ))}
          </HeaderCard>

          {/* Right: 3 Thread Mapping Models */}
          <HeaderCard x={308} y={14} w={436} h={252} header="User-to-Kernel Thread Mapping Models" tone="dark">
            {/* Many-to-One */}
            <rect x={320} y={48} width={132} height={204} rx={8} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.2} />
            <text x={386} y={66} textAnchor="middle" fill="#0F172A" fontFamily={FONT_SANS} fontSize={10.5} fontWeight={800}>Many-to-One</text>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle cx={346 + i * 40} cy={100} r={12} fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
                <text x={346 + i * 40} y={104} textAnchor="middle" fill="#0C4A6E" fontFamily={FONT_MONO} fontSize={9.5} fontWeight={700}>U{i + 1}</text>
                <line x1={346 + i * 40} y1={112} x2={386} y2={170} stroke={ARROW_HEX.sky} strokeWidth={1.6} />
              </g>
            ))}
            <circle cx={386} cy={182} r={14} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.8} />
            <text x={386} y={186} textAnchor="middle" fill="#78350F" fontFamily={FONT_MONO} fontSize={10} fontWeight={700}>K1</text>
            <text x={386} y={222} textAnchor="middle" fill="#BE123C" fontFamily={FONT_SANS} fontSize={9} fontWeight={700}>1 block halts all</text>
            <text x={386} y={236} textAnchor="middle" fill="#64748B" fontFamily={FONT_SANS} fontSize={9}>No SMP parallelism</text>

            {/* One-to-One */}
            <rect x={460} y={48} width={132} height={204} rx={8} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.2} />
            <text x={526} y={66} textAnchor="middle" fill="#0F172A" fontFamily={FONT_SANS} fontSize={10.5} fontWeight={800}>One-to-One</text>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle cx={486 + i * 40} cy={100} r={12} fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
                <text x={486 + i * 40} y={104} textAnchor="middle" fill="#0C4A6E" fontFamily={FONT_MONO} fontSize={9.5} fontWeight={700}>U{i + 1}</text>
                <line x1={486 + i * 40} y1={112} x2={486 + i * 40} y2={166} stroke={ARROW_HEX.emerald} strokeWidth={1.8} markerEnd={mEnd('emerald')} />
                <circle cx={486 + i * 40} cy={182} r={12} fill="#ECFDF5" stroke="#10B981" strokeWidth={1.6} />
                <text x={486 + i * 40} y={186} textAnchor="middle" fill="#065F46" fontFamily={FONT_MONO} fontSize={9.5} fontWeight={700}>K{i + 1}</text>
              </g>
            ))}
            <text x={526} y={222} textAnchor="middle" fill="#047857" fontFamily={FONT_SANS} fontSize={9} fontWeight={700}>True multicore</text>
            <text x={526} y={236} textAnchor="middle" fill="#64748B" fontFamily={FONT_SANS} fontSize={9}>Linux / Windows</text>

            {/* Many-to-Many */}
            <rect x={600} y={48} width={132} height={204} rx={8} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.2} />
            <text x={666} y={66} textAnchor="middle" fill="#0F172A" fontFamily={FONT_SANS} fontSize={10.5} fontWeight={800}>Many-to-Many</text>
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <circle cx={621 + i * 30} cy={100} r={11} fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.5} />
                <text x={621 + i * 30} y={104} textAnchor="middle" fill="#0C4A6E" fontFamily={FONT_MONO} fontSize={8.5} fontWeight={700}>U{i + 1}</text>
              </g>
            ))}
            <line x1={621} y1={111} x2={636} y2={168} stroke={ARROW_HEX.violet} strokeWidth={1.5} />
            <line x1={651} y1={111} x2={636} y2={168} stroke={ARROW_HEX.violet} strokeWidth={1.5} />
            <line x1={651} y1={111} x2={666} y2={168} stroke={ARROW_HEX.violet} strokeWidth={1.5} />
            <line x1={681} y1={111} x2={666} y2={168} stroke={ARROW_HEX.violet} strokeWidth={1.5} />
            <line x1={711} y1={111} x2={696} y2={168} stroke={ARROW_HEX.violet} strokeWidth={1.5} />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle cx={636 + i * 30} cy={182} r={11} fill="#F3E8FF" stroke="#7C3AED" strokeWidth={1.5} />
                <text x={636 + i * 30} y={186} textAnchor="middle" fill="#4C1D95" fontFamily={FONT_MONO} fontSize={8.5} fontWeight={700}>K{i + 1}</text>
              </g>
            ))}
            <text x={666} y={222} textAnchor="middle" fill="#6D28D9" fontFamily={FONT_SANS} fontSize={9} fontWeight={700}>M:N Multiplexed</text>
            <text x={666} y={236} textAnchor="middle" fill="#64748B" fontFamily={FONT_SANS} fontSize={9}>Go / Fibers</text>
          </HeaderCard>
        </g>
      );

    // 21. CRITICAL SECTION FLOW
    case 'critical-section-flow':
      return (
        <g>
          {/* Left: Process Loop */}
          <HeaderCard x={20} y={14} w={420} h={252} header="Canonical Process Structure (do { ... } while (true))" tone="slate">
            <Card x={110} y={50} w={240} h={38} title="Entry Section" subtitle="Request permission / acquire lock" tone="amber" />
            <line x1={230} y1={88} x2={230} y2={102} stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />

            <Card x={90} y={106} w={280} h={46} title="CRITICAL SECTION" subtitle="Reads/writes shared variables (≤ 1 proc)" tone="rose" titleSize={12.5} />
            <line x1={230} y1={152} x2={230} y2={166} stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />

            <Card x={110} y={170} w={240} h={36} title="Exit Section" subtitle="Release lock / notify waiting" tone="emerald" />
            <line x1={230} y1={206} x2={230} y2={218} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />

            <Card x={110} y={220} w={240} h={32} title="Remainder Section" subtitle="Independent local work" tone="sky" titleSize={11} subSize={9} />

            {/* Loop back arrow */}
            <path d="M 110 236 L 48 236 L 48 69 L 106 69" fill="none" stroke={ARROW_HEX.slate} strokeWidth={2.2} markerEnd={mEnd('slate')} />
            <Pill cx={48} cy={150} text="Loop" tone="dark" w={44} h={19} fontSize={9.5} />
          </HeaderCard>

          {/* Right: 3 Required Pillars */}
          <HeaderCard x={458} y={14} w={284} h={252} header="3 Correctness Requirements" tone="emerald">
            <Card
              x={472}
              y={52}
              w={256}
              h={60}
              title="1. Mutual Exclusion"
              subtitle="At most ONE process executes in"
              subtitle2="its Critical Section at any instant."
              tone="rose"
              titleSize={11.5}
              subSize={9.5}
            />
            <Card
              x={472}
              y={122}
              w={256}
              h={60}
              title="2. Progress (No Deadlock)"
              subtitle="Only ready processes decide who"
              subtitle2="enters next; choice isn't postponed."
              tone="sky"
              titleSize={11.5}
              subSize={9.5}
            />
            <Card
              x={472}
              y={192}
              w={256}
              h={60}
              title="3. Bounded Waiting"
              subtitle="Finite bound on how many times"
              subtitle2="others enter after a request."
              tone="amber"
              titleSize={11.5}
              subSize={9.5}
            />
          </HeaderCard>
        </g>
      );

    // 22. PETERSON + HARDWARE MUTEX
    case 'peterson-hardware-mutex':
      return (
        <g>
          {/* Left: Peterson's Algorithm */}
          <HeaderCard x={18} y={14} w={354} h={252} header="Software: Peterson's Solution (Process Pi)" tone="violet">
            <rect x={32} y={50} width={326} height={152} rx={8} fill="#0F172A" stroke="#334155" strokeWidth={1.4} />
            {[
              { txt: 'flag[i] = true;          // I want in', y: 74, c: '#34D399' },
              { txt: 'turn = j;                // Polite yield', y: 96, c: '#38BDF8' },
              { txt: 'while (flag[j] && turn == j)', y: 120, c: '#FBBF24' },
              { txt: '    ;                    // Busy wait', y: 140, c: '#94A3B8' },
              { txt: '/* --- CRITICAL SECTION --- */', y: 164, c: '#FB7185' },
              { txt: 'flag[i] = false;         // Exit', y: 188, c: '#34D399' },
            ].map((l) => (
              <text key={l.y} x={46} y={l.y} fill={l.c} fontFamily={FONT_MONO} fontSize={10.5} fontWeight={600}>
                {l.txt}
              </text>
            ))}
            <Card
              x={32}
              y={212}
              w={326}
              h={42}
              title="Satisfies Mutual Exclusion, Progress & Bounded Wait"
              subtitle="Modern CPUs need Memory Barriers to stop reordering"
              tone="white"
              titleSize={10}
              subSize={9}
            />
          </HeaderCard>

          {/* Right: Hardware Atomic TestAndSet */}
          <HeaderCard x={388} y={14} w={354} h={252} header="Hardware: Atomic TestAndSet(&lock)" tone="amber">
            <Card x={404} y={50} w={132} h={42} title="Core 0 (P0)" subtitle="TestAndSet(&lock)" tone="sky" mono titleSize={10} subSize={9} />
            <Card x={594} y={50} w={132} h={42} title="Core 1 (P1)" subtitle="TestAndSet(&lock)" tone="violet" mono titleSize={10} subSize={9} />

            <line x1={470} y1={92} x2={520} y2={122} stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
            <line x1={660} y1={92} x2={610} y2={122} stroke={ARROW_HEX.violet} strokeWidth={2} markerEnd={mEnd('violet')} />

            <Card
              x={424}
              y={126}
              w={282}
              h={60}
              title="Atomic Memory Bus Lock (1 Indivisible Step)"
              subtitle="old = *lock;  *lock = true;  return old;"
              subtitle2="P0 gets false (Enters CS)  •  P1 gets true (Spins)"
              tone="dark"
              mono
              titleSize={10.2}
              subSize={9.2}
            />

            <Card
              x={404}
              y={202}
              w={322}
              h={50}
              title="Compare-and-Swap (CAS) & Spinlocks"
              subtitle="Fast for short kernel locks; wastes CPU if held long"
              tone="emerald"
              titleSize={10.5}
              subSize={9.5}
            />
          </HeaderCard>
        </g>
      );

    // 23. SEMAPHORE & BOUNDED BUFFER
    case 'semaphore-bounded-buffer':
      return (
        <g>
          {/* Left: Semaphore Operations */}
          <HeaderCard x={18} y={14} w={294} h={252} header="Counting Semaphore S" tone="violet">
            <Card
              x={30}
              y={50}
              w={270}
              h={74}
              title="wait(S)  /  P(S)"
              subtitle="S--;  if (S < 0) {"
              subtitle2="  enqueue(PCB); block(); }"
              tone="rose"
              mono
              titleSize={11}
              subSize={9.5}
            />
            <Card
              x={30}
              y={134}
              w={270}
              h={74}
              title="signal(S)  /  V(S)"
              subtitle="S++;  if (S <= 0) {"
              subtitle2="  wakeup(dequeue(PCB)); }"
              tone="emerald"
              mono
              titleSize={11}
              subSize={9.5}
            />
            <Pill cx={165} cy={238} text="Zero busy-waiting (Sleep/Wake)" tone="dark" w={236} h={22} fontSize={10} />
          </HeaderCard>

          {/* Right: Bounded Buffer Producer-Consumer */}
          <HeaderCard x={328} y={14} w={414} h={252} header="Bounded Buffer (N = 6 Slots)" tone="sky">
            {/* Semaphores Strip */}
            <Pill cx={406} cy={56} text="mutex = 1" tone="amber" w={86} h={22} mono fontSize={10} />
            <Pill cx={535} cy={56} text="empty = 3" tone="emerald" w={86} h={22} mono fontSize={10} />
            <Pill cx={664} cy={56} text="full = 3" tone="violet" w={86} h={22} mono fontSize={10} />

            {/* Producer */}
            <Card x={342} y={84} w={118} h={86} title="Producer" subtitle="wait(empty)" subtitle2="wait(mutex)" tone="emerald" mono titleSize={10.5} subSize={9.5} />

            {/* Buffer Slots */}
            <rect x={476} y={84} width={118} height={86} rx={8} fill="#FFFFFF" stroke="#64748B" strokeWidth={1.5} />
            {[0, 1, 2, 3, 4, 5].map((slot) => {
              const col = slot % 3;
              const row = Math.floor(slot / 3);
              const filled = slot < 3;
              return (
                <g key={slot}>
                  <rect
                    x={484 + col * 35}
                    y={94 + row * 34}
                    width={30}
                    height={28}
                    rx={4}
                    fill={filled ? '#FEF3C7' : '#F1F5F9'}
                    stroke={filled ? '#D97706' : '#94A3B8'}
                    strokeWidth={1.3}
                  />
                  <text
                    x={499 + col * 35}
                    y={112 + row * 34}
                    textAnchor="middle"
                    fill={filled ? '#78350F' : '#64748B'}
                    fontFamily={FONT_MONO}
                    fontSize={9.5}
                    fontWeight={700}
                  >
                    {filled ? `D${slot}` : '—'}
                  </text>
                </g>
              );
            })}

            {/* Consumer */}
            <Card x={610} y={84} w={118} h={86} title="Consumer" subtitle="wait(full)" subtitle2="wait(mutex)" tone="violet" mono titleSize={10.5} subSize={9.5} />

            {/* Arrows */}
            <line x1={460} y1={127} x2={474} y2={127} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
            <line x1={594} y1={127} x2={608} y2={127} stroke={ARROW_HEX.violet} strokeWidth={2.2} markerEnd={mEnd('violet')} />

            {/* Deadlock warning */}
            <Card
              x={342}
              y={186}
              w={386}
              h={64}
              title="Order Matters! (Classic Exam Trap)"
              subtitle="Swapping wait(mutex) before wait(empty/full)"
              subtitle2="causes immediate Producer-Consumer DEADLOCK!"
              tone="rose"
              titleSize={10.5}
              subSize={9.5}
            />
          </HeaderCard>
        </g>
      );

    // 24. CLASSIC SYNC PROBLEMS
    case 'classic-sync-problems':
      return (
        <g>
          {/* 1. Readers-Writers */}
          <HeaderCard x={16} y={14} w={234} h={252} header="1. Readers–Writers" tone="sky">
            <Card x={30} y={50} w={62} h={34} title="R1" tone="emerald" titleSize={11} />
            <Card x={102} y={50} w={62} h={34} title="R2" tone="emerald" titleSize={11} />
            <Card x={174} y={50} w={62} h={34} title="R3" tone="emerald" titleSize={11} />
            <line x1={133} y1={84} x2={133} y2={106} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
            <Card x={30} y={110} w={206} h={46} title="Shared Database" subtitle="rw_mutex + read_count" tone="white" titleSize={11} subSize={9.5} />
            <line x1={133} y1={178} x2={133} y2={160} stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />
            <Card x={64} y={180} w={138} h={34} title="Exclusive Writer" tone="rose" titleSize={10.5} />
            <Pill cx={133} cy={240} text="Many Readers OR 1 Writer" tone="dark" w={196} h={20} fontSize={9.5} />
          </HeaderCard>

          {/* 2. Monitor */}
          <HeaderCard x={263} y={14} w={234} h={252} header="2. Monitor (Hoare / Mesa)" tone="violet">
            <Card x={312} y={48} w={136} h={30} title="Entry Queue" tone="amber" titleSize={10.5} />
            <line x1={380} y1={78} x2={380} y2={94} stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />
            <Card x={278} y={98} w={204} h={64} title="Active Thread (Only 1)" subtitle="Encapsulated Shared Data" subtitle2="& Synchronized Procedures" tone="white" titleSize={10.5} subSize={9} />
            <Card x={278} y={174} w={98} h={44} title="Cond x" subtitle="x.wait()" tone="sky" mono titleSize={10} subSize={9} />
            <Card x={384} y={174} w={98} h={44} title="Cond y" subtitle="y.signal()" tone="emerald" mono titleSize={10} subSize={9} />
            <Pill cx={380} cy={240} text="Auto mutual exclusion" tone="dark" w={178} h={20} fontSize={9.5} />
          </HeaderCard>

          {/* 3. Dining Philosophers */}
          <HeaderCard x={510} y={14} w={234} h={252} header="3. Dining Philosophers" tone="amber">
            {/* Table circle */}
            <circle cx={627} cy={136} r={44} fill="#FEF3C7" stroke="#D97706" strokeWidth={2} />
            <text x={627} y={140} textAnchor="middle" fill="#78350F" fontFamily={FONT_SANS} fontSize={10} fontWeight={800}>
              TABLE
            </text>
            {/* 5 Philosophers + 5 Chopsticks */}
            {[0, 1, 2, 3, 4].map((i) => {
              const ang = ((i * 72 - 90) * Math.PI) / 180;
              const px = 627 + Math.cos(ang) * 70;
              const py = 136 + Math.sin(ang) * 70;
              const cAng = (((i * 72 - 54) * Math.PI) / 180);
              const cx1 = 627 + Math.cos(cAng) * 32;
              const cy1 = 136 + Math.sin(cAng) * 32;
              const cx2 = 627 + Math.cos(cAng) * 56;
              const cy2 = 136 + Math.sin(cAng) * 56;
              return (
                <g key={i}>
                  <line x1={cx1} y1={cy1} x2={cx2} y2={cy2} stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />
                  <circle cx={px} cy={py} r={14} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.8} />
                  <text x={px} y={py + 4} textAnchor="middle" fill="#0C4A6E" fontFamily={FONT_MONO} fontSize={9.5} fontWeight={700}>
                    P{i}
                  </text>
                </g>
              );
            })}
            <Pill cx={627} cy={240} text="Asymmetric pickup breaks cycle" tone="dark" w={206} h={20} fontSize={9.2} />
          </HeaderCard>
        </g>
      );

    // 25. DEADLOCK RAG CYCLE
    case 'deadlock-rag-cycle':
      return (
        <g>
          {/* Left: RAG Graph */}
          <HeaderCard x={18} y={14} w={422} h={252} header="Resource Allocation Graph (RAG) — Circular Wait" tone="rose">
            {/* Highlight cycle ring */}
            <ellipse cx={229} cy={142} rx={124} ry={66} fill="none" stroke="#E11D48" strokeWidth={1.8} strokeDasharray="6 4" />

            {/* P1 (Left) */}
            <circle cx={102} cy={142} r={28} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2.2} />
            <text x={102} y={147} textAnchor="middle" fill="#0C4A6E" fontFamily={FONT_MONO} fontSize={13} fontWeight={800}>P1</text>

            {/* P2 (Right) */}
            <circle cx={356} cy={142} r={28} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2.2} />
            <text x={356} y={147} textAnchor="middle" fill="#0C4A6E" fontFamily={FONT_MONO} fontSize={13} fontWeight={800}>P2</text>

            {/* R2 (Top) */}
            <rect x={199} y={56} width={60} height={42} rx={6} fill="#FEF3C7" stroke="#D97706" strokeWidth={2} />
            <text x={229} y={73} textAnchor="middle" fill="#78350F" fontFamily={FONT_MONO} fontSize={11} fontWeight={800}>R2</text>
            <circle cx={229} cy={87} r={4.5} fill="#0F172A" />

            {/* R1 (Bottom) */}
            <rect x={199} y={186} width={60} height={42} rx={6} fill="#FEF3C7" stroke="#D97706" strokeWidth={2} />
            <text x={229} y={203} textAnchor="middle" fill="#78350F" fontFamily={FONT_MONO} fontSize={11} fontWeight={800}>R1</text>
            <circle cx={229} cy={217} r={4.5} fill="#0F172A" />

            {/* Cycle arrows */}
            {/* P1 -> R2 (Request) */}
            <path d="M 124 122 L 194 84" fill="none" stroke={ARROW_HEX.rose} strokeWidth={2.4} markerEnd={mEnd('rose')} />
            <Pill cx={142} cy={88} text="Requests" tone="rose" w={68} h={18} fontSize={9} />

            {/* R2 -> P2 (Assigned) */}
            <path d="M 259 84 L 330 122" fill="none" stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />
            <Pill cx={318} cy={88} text="Held by" tone="emerald" w={62} h={18} fontSize={9} />

            {/* P2 -> R1 (Request) */}
            <path d="M 334 162 L 264 200" fill="none" stroke={ARROW_HEX.rose} strokeWidth={2.4} markerEnd={mEnd('rose')} />
            <Pill cx={318} cy={196} text="Requests" tone="rose" w={68} h={18} fontSize={9} />

            {/* R1 -> P1 (Assigned) */}
            <path d="M 199 200 L 128 162" fill="none" stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />
            <Pill cx={142} cy={196} text="Held by" tone="emerald" w={62} h={18} fontSize={9} />

            <Pill cx={229} cy={142} text="DEADLOCK CYCLE!" tone="dark" w={132} h={22} fontSize={10} />
            <text x={229} y={254} textAnchor="middle" fill="#881337" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={700}>
              Single-instance cycle ⇒ Necessary &amp; Sufficient for Deadlock
            </text>
          </HeaderCard>

          {/* Right: 4 Coffman Conditions */}
          <HeaderCard x={456} y={14} w={286} h={252} header="Coffman's 4 Necessary Conditions" tone="dark">
            <Card x={470} y={50} w={258} h={42} title="1. Mutual Exclusion" subtitle="Resource non-shareable (1 at a time)" tone="amber" titleSize={11} subSize={9} />
            <Card x={470} y={100} w={258} h={42} title="2. Hold and Wait" subtitle="Holds ≥1 resource while requesting more" tone="sky" titleSize={11} subSize={9} />
            <Card x={470} y={150} w={258} h={42} title="3. No Preemption" subtitle="Resources only released voluntarily" tone="violet" titleSize={11} subSize={9} />
            <Card x={470} y={200} w={258} h={48} title="4. Circular Wait" subtitle="Break ANY ONE to prevent deadlock!" tone="rose" titleSize={11} subSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 26. BANKER'S SAFETY FLOW
    case 'bankers-safety-flow':
      return (
        <g>
          {/* Left: Safe vs Unsafe vs Deadlock Venn */}
          <HeaderCard x={18} y={14} w={286} h={252} header="System State Space" tone="slate">
            {/* Unsafe region */}
            <rect x={34} y={50} width={254} height={198} rx={12} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.6} />
            <text x={161} y={70} textAnchor="middle" fill="#78350F" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>
              UNSAFE STATES
            </text>
            {/* Safe half */}
            <rect x={44} y={144} width={234} height={94} rx={10} fill="#ECFDF5" stroke="#10B981" strokeWidth={1.8} />
            <text x={161} y={178} textAnchor="middle" fill="#065F46" fontFamily={FONT_SANS} fontSize={12.5} fontWeight={800}>
              SAFE STATES
            </text>
            <text x={161} y={198} textAnchor="middle" fill="#047857" fontFamily={FONT_SANS} fontSize={10}>
              Guaranteed Safe Sequence exists
            </text>
            <text x={161} y={216} textAnchor="middle" fill="#047857" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={700}>
              (Banker keeps OS strictly here)
            </text>
            {/* Deadlock circle inside Unsafe */}
            <ellipse cx={161} cy={106} rx={84} ry={28} fill="#FFE4E6" stroke="#E11D48" strokeWidth={1.8} />
            <text x={161} y={104} textAnchor="middle" fill="#881337" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>
              DEADLOCK
            </text>
            <text x={161} y={118} textAnchor="middle" fill="#BE123C" fontFamily={FONT_SANS} fontSize={9}>
              Deadlock ⊂ Unsafe
            </text>
          </HeaderCard>

          {/* Right: Banker's Safety Algorithm */}
          <HeaderCard x={320} y={14} w={422} h={252} header="Banker's Safety Check Pipeline  —  O(m · n²)" tone="emerald">
            <Card x={338} y={50} w={386} h={36} title="Step 1: Compute Need[i] = Max[i] − Allocation[i]" subtitle="Initialize Work = Available, Finish[0..n-1] = false" tone="white" mono titleSize={10.2} subSize={9} />
            <line x1={531} y1={86} x2={531} y2={98} stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />

            <Card x={338} y={102} w={386} h={36} title="Step 2: Find i where Finish[i] == false AND Need[i] ≤ Work" tone="sky" mono titleSize={10.2} />
            <line x1={531} y1={138} x2={531} y2={150} stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />

            <Card x={338} y={154} w={386} h={36} title="Step 3: Simulate Finish → Work += Allocation[i]; Finish[i] = true" tone="amber" mono titleSize={10.2} />
            <line x1={531} y1={190} x2={531} y2={202} stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />

            <Card x={338} y={206} w={196} h={46} title="All Finish == true" subtitle="GRANT → Safe Sequence" tone="emerald" titleSize={10.5} subSize={9.5} />
            <Card x={546} y={206} w={178} h={46} title="Stuck (Unsafe!)" subtitle="ROLLBACK & Process Waits" tone="rose" titleSize={10.5} subSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 27. MMU CONTIGUOUS ALLOCATION
    case 'mmu-contiguous-allocation':
      return (
        <g>
          {/* Top: MMU Hardware Relocation */}
          <Card x={20} y={36} w={84} h={52} title="CPU" subtitle="Logical d" tone="dark" titleSize={12} subSize={9.5} />
          <line x1={104} y1={62} x2={152} y2={62} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />

          {/* Limit check */}
          <Card x={156} y={32} w={132} h={60} title="d < Limit Reg?" subtitle="Bounds Check" tone="amber" titleSize={11} subSize={9.5} />
          <line x1={222} y1={92} x2={222} y2={116} stroke={ARROW_HEX.rose} strokeWidth={2} markerEnd={mEnd('rose')} />
          <Pill cx={222} cy={126} text="No → Trap: Segfault!" tone="rose" w={144} h={20} fontSize={9.5} />

          <line x1={288} y1={62} x2={342} y2={62} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
          <Pill cx={314} cy={44} text="Yes" tone="emerald" w={36} h={17} fontSize={9} />

          {/* Relocation adder */}
          <Card x={346} y={32} w={156} h={60} title="+ Relocation (Base)" subtitle="Physical = Base + d" tone="emerald" titleSize={11} subSize={9.5} />
          <line x1={502} y1={62} x2={554} y2={62} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />

          {/* Physical Memory Target */}
          <Card x={558} y={32} w={182} h={60} title="Physical RAM" subtitle="Safe Contiguous Partition" tone="sky" titleSize={11.5} subSize={9.5} />

          {/* Bottom: External Fragmentation Strip */}
          <HeaderCard x={20} y={150} w={720} h={116} header="Physical RAM Partitions — External Fragmentation & Fit Policies (First / Best / Worst Fit)" tone="slate">
            <Card x={32} y={184} w={74} h={42} title="OS" tone="dark" titleSize={11} />
            <Card x={108} y={184} w={110} h={42} title="Proc P1" subtitle="64 KB" tone="sky" titleSize={10.5} subSize={9} />
            <Card x={220} y={184} w={84} h={42} title="Hole" subtitle="18 KB" tone="rose" dashed titleSize={10.5} subSize={9} />
            <Card x={306} y={184} w={122} h={42} title="Proc P2" subtitle="96 KB" tone="emerald" titleSize={10.5} subSize={9} />
            <Card x={430} y={184} w={72} h={42} title="Hole" subtitle="12 KB" tone="rose" dashed titleSize={10.5} subSize={9} />
            <Card x={504} y={184} w={126} h={42} title="Proc P3" subtitle="80 KB" tone="violet" titleSize={10.5} subSize={9} />
            <Card x={632} y={184} w={96} h={42} title="Hole" subtitle="20 KB" tone="rose" dashed titleSize={10.5} subSize={9} />
            <Pill cx={380} cy={246} text="Total Free = 50 KB, yet a 30 KB contiguous job FAILS! (Solved by Compaction or Paging)" tone="amber" w={560} h={20} fontSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 28. PAGING + TLB HARDWARE
    case 'paging-tlb-hardware':
      return (
        <g>
          {/* CPU & Logical Address */}
          <Card x={16} y={56} w={68} h={52} title="CPU" tone="dark" titleSize={12} />
          <line x1={84} y1={82} x2={106} y2={82} stroke={ARROW_HEX.slate} strokeWidth={2} markerEnd={mEnd('slate')} />
          <Card x={110} y={56} w={62} h={52} title="p" subtitle="Page #" tone="sky" mono titleSize={12} subSize={9} />
          <Card x={172} y={56} w={62} h={52} title="d" subtitle="Offset" tone="violet" mono titleSize={12} subSize={9} />

          {/* TLB Cache (Top center) */}
          <HeaderCard x={274} y={18} w={184} h={94} header="TLB (Fast Associative)" tone="emerald">
            <Card x={286} y={50} w={160} h={24} title="p → f   (Parallel Lookup)" tone="white" mono titleSize={9.5} />
            <Card x={286} y={78} w={160} h={24} title="Hit Rate α ≈ 98–99%" tone="emerald" titleSize={9.5} />
          </HeaderCard>

          {/* Page Table in RAM (Bottom center) */}
          <HeaderCard x={274} y={132} w={184} h={90} header="Page Table (in RAM)" tone="amber">
            <Card x={286} y={164} w={160} h={22} title="PT[p] → Frame # f" tone="white" mono titleSize={9.5} />
            <Card x={286} y={190} w={160} h={22} title="TLB Miss: +1 RAM access" tone="rose" titleSize={9.5} />
          </HeaderCard>

          {/* Routing p -> TLB & PT */}
          <path d="M 141 56 L 141 36 L 270 36" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
          <path d="M 141 108 L 141 176 L 270 176" fill="none" stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />

          {/* TLB Miss update arrow */}
          <line x1={366} y1={132} x2={366} y2={116} stroke={ARROW_HEX.amber} strokeWidth={1.8} strokeDasharray="4 2" markerEnd={mEnd('amber')} />

          {/* Physical Address */}
          <Card x={516} y={56} w={62} h={52} title="f" subtitle="Frame #" tone="emerald" mono titleSize={12} subSize={9} />
          <Card x={578} y={56} w={62} h={52} title="d" subtitle="Offset" tone="violet" mono titleSize={12} subSize={9} />

          {/* Hit & Miss to Frame f */}
          <path d="M 458 66 L 512 66" fill="none" stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />
          <Pill cx={486} cy={46} text="Hit" tone="emerald" w={34} h={17} fontSize={9} />
          <path d="M 458 176 L 547 176 L 547 112" fill="none" stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />
          <Pill cx={506} cy={176} text="Miss" tone="amber" w={40} h={17} fontSize={9} />

          {/* Offset d direct pass-through */}
          <path d="M 203 108 L 203 228 L 609 228 L 609 112" fill="none" stroke={ARROW_HEX.violet} strokeWidth={1.8} strokeDasharray="5 3" markerEnd={mEnd('violet')} />

          {/* Physical Memory */}
          <line x1={640} y1={82} x2={662} y2={82} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
          <Card x={666} y={36} w={78} h={118} title="RAM" subtitle="Frame f" subtitle2="+ d" tone="sky" titleSize={12} subSize={9.5} />

          {/* EAT Formula */}
          <Pill cx={380} cy={258} text="EAT = α · (t_TLB + t_mem) + (1 − α) · (t_TLB + 2 · t_mem)" tone="dark" w={450} h={22} mono fontSize={10} />
        </g>
      );

    // 29. MULTILEVEL PAGE TABLE
    case 'multilevel-page-table':
      return (
        <g>
          {/* Virtual Address Register */}
          <text x={380} y={22} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>
            32-Bit Logical Address (4 KB Pages → 12-bit Offset)
          </text>
          <Card x={162} y={32} w={146} h={36} title="p1 (10 bits)" subtitle="Outer Index" tone="emerald" mono titleSize={10.5} subSize={8.5} />
          <Card x={308} y={32} w={146} h={36} title="p2 (10 bits)" subtitle="Inner Index" tone="sky" mono titleSize={10.5} subSize={8.5} />
          <Card x={454} y={32} w={146} h={36} title="d (12 bits)" subtitle="Page Offset" tone="violet" mono titleSize={10.5} subSize={8.5} />

          {/* Outer Page Directory */}
          <HeaderCard x={40} y={102} w={172} h={124} header="Outer Page Directory" tone="emerald">
            <Card x={54} y={136} w={144} h={24} title="0: → PT_0" tone="white" mono titleSize={9.5} />
            <Card x={54} y={164} w={144} h={24} title="p1: → Inner PT" tone="emerald" mono titleSize={9.5} />
            <Card x={54} y={192} w={144} h={24} title="1023: Unmapped" tone="slate" dashed mono titleSize={9.5} />
          </HeaderCard>

          {/* Inner Page Table */}
          <HeaderCard x={274} y={102} w={176} h={124} header="Inner Page Table" tone="sky">
            <Card x={288} y={136} w={148} h={24} title="0: Frame 14" tone="white" mono titleSize={9.5} />
            <Card x={288} y={164} w={148} h={24} title="p2: Frame f (42)" tone="sky" mono titleSize={9.5} />
            <Card x={288} y={192} w={148} h={24} title="1023: Invalid" tone="slate" dashed mono titleSize={9.5} />
          </HeaderCard>

          {/* Physical Memory Frame */}
          <HeaderCard x={526} y={102} w={196} h={124} header="Physical Memory" tone="violet">
            <Card x={542} y={138} w={164} h={32} title="Physical Addr: [ f | d ]" tone="dark" mono titleSize={10.5} />
            <Card x={542} y={178} w={164} h={36} title="Frame 42 + Offset d" subtitle="Target Byte / Word" tone="white" titleSize={10.5} subSize={9} />
          </HeaderCard>

          {/* Arrows */}
          <path d="M 235 68 L 235 84 L 126 84 L 126 98" fill="none" stroke={ARROW_HEX.emerald} strokeWidth={2} markerEnd={mEnd('emerald')} />
          <path d="M 381 68 L 381 98" fill="none" stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
          <path d="M 527 68 L 624 68 L 624 98" fill="none" stroke={ARROW_HEX.violet} strokeWidth={2} markerEnd={mEnd('violet')} />
          <line x1={212} y1={176} x2={270} y2={176} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
          <line x1={450} y1={176} x2={522} y2={176} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />

          <Pill cx={380} cy={254} text="Saves RAM: Inner tables allocated on demand; Trade-off: k+1 memory accesses on TLB miss" tone="dark" w={610} h={22} fontSize={10} />
        </g>
      );

    // 30. HASHED & INVERTED PAGE TABLES
    case 'hashed-inverted-pt':
      return (
        <g>
          {/* Top Band: Hashed Page Table */}
          <HeaderCard x={18} y={12} w={724} h={122} header="Hashed Page Table (Common for 64-Bit Sparse Address Spaces)" tone="sky">
            <Card x={32} y={50} w={92} h={42} title="[ p | d ]" subtitle="Logical" tone="white" mono titleSize={10.5} subSize={9} />
            <line x1={124} y1={71} x2={156} y2={71} stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
            <Card x={160} y={50} w={94} h={42} title="Hash h(p)" subtitle="Bucket idx" tone="amber" mono titleSize={10.5} subSize={9} />
            <line x1={254} y1={71} x2={288} y2={71} stroke={ARROW_HEX.amber} strokeWidth={2} markerEnd={mEnd('amber')} />

            {/* Linked Collision Chain */}
            <Card x={292} y={48} w={118} h={46} title="(q, r, next)" subtitle="No match" tone="slate" mono titleSize={10} subSize={9} />
            <line x1={410} y1={71} x2={434} y2={71} stroke={ARROW_HEX.slate} strokeWidth={1.8} markerEnd={mEnd('slate')} />
            <Card x={438} y={48} w={128} h={46} title="(p, f, next)" subtitle="Match! → f" tone="emerald" mono titleSize={10} subSize={9} />
            <line x1={566} y1={71} x2={600} y2={71} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
            <Card x={604} y={50} w={122} h={42} title="[ f | d ]" subtitle="Physical Addr" tone="dark" mono titleSize={10.5} subSize={9} />

            <text x={380} y={120} textAnchor="middle" fill="#0369A1" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={700}>
              Separate chaining resolves hash collisions; Clustered Page Tables store 16 pages per node.
            </text>
          </HeaderCard>

          {/* Bottom Band: Inverted Page Table */}
          <HeaderCard x={18} y={146} w={724} h={122} header="Inverted Page Table (1 Global Table: 1 Entry per Physical Frame 0..M−1)" tone="violet">
            <Card x={32} y={184} w={142} h={44} title="[ PID | p | d ]" subtitle="CPU Logical" tone="white" mono titleSize={10.5} subSize={9} />
            <line x1={174} y1={206} x2={216} y2={206} stroke={ARROW_HEX.violet} strokeWidth={2} markerEnd={mEnd('violet')} />

            {/* Inverted Table */}
            <Card x={220} y={176} w={302} h={62} title="Global Inverted Table (M Entries)" subtitle="idx 0: <P2, 4> | idx i: <PID, p> ✓ | idx M−1: <P5, 1>" subtitle2="Matched row index i IS the physical frame number!" tone="violet" mono titleSize={10} subSize={8.8} />
            <line x1={522} y1={206} x2={566} y2={206} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
            <Card x={570} y={184} w={156} h={44} title="[ Frame i | d ]" subtitle="Physical Addr" tone="emerald" mono titleSize={10.5} subSize={9} />

            <text x={380} y={256} textAnchor="middle" fill="#4C1D95" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={700}>
              Dramatically shrinks page-table RAM; uses Hash Anchor Table + TLB to avoid O(M) linear search.
            </text>
          </HeaderCard>
        </g>
      );

    // 31. VIRTUAL MEMORY PAGE FAULT (6-STEP)
    case 'virtual-memory-page-fault':
      return (
        <g>
          {/* 5 Core Entities */}
          <Card x={22} y={24} w={144} h={52} title="CPU Instruction" subtitle="Load M[page p]" tone="dark" titleSize={11.5} subSize={9.5} />
          <Card x={218} y={24} w={164} h={52} title="Page Table" subtitle="Entry p: Valid = i → v" tone="sky" titleSize={11.5} subSize={9.5} />
          <Card x={442} y={24} w={156} h={52} title="OS Trap Handler" subtitle="Page Fault ISR" tone="rose" titleSize={11.5} subSize={9.5} />
          <Card x={568} y={168} w={168} h={64} title="Backing Store (Disk)" subtitle="Swap / Executable File" tone="amber" titleSize={11.5} subSize={9.5} />
          <Card x={218} y={168} w={218} h={64} title="Physical Memory (RAM)" subtitle="Load missing page into Free Frame" tone="emerald" titleSize={11.5} subSize={9.5} />

          {/* Step 1: CPU -> Page Table */}
          <line x1={166} y1={50} x2={214} y2={50} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
          <Pill cx={190} cy={30} text="① Ref" tone="sky" w={48} h={18} fontSize={9} />

          {/* Step 2: Page Table -> OS Trap */}
          <line x1={382} y1={50} x2={438} y2={50} stroke={ARROW_HEX.rose} strokeWidth={2.2} markerEnd={mEnd('rose')} />
          <Pill cx={410} cy={30} text="② Trap (i)" tone="rose" w={62} h={18} fontSize={9} />

          {/* Step 3: OS -> Backing Store */}
          <path d="M 598 50 L 652 50 L 652 164" fill="none" stroke={ARROW_HEX.amber} strokeWidth={2.2} markerEnd={mEnd('amber')} />
          <Pill cx={652} cy={112} text="③ Find on Disk" tone="amber" w={106} h={20} fontSize={9.5} />

          {/* Step 4: Disk -> RAM Free Frame */}
          <line x1={568} y1={200} x2={440} y2={200} stroke={ARROW_HEX.emerald} strokeWidth={2.4} markerEnd={mEnd('emerald')} />
          <Pill cx={504} cy={180} text="④ Swap In" tone="emerald" w={76} h={19} fontSize={9.5} />

          {/* Step 5: RAM -> Update Page Table */}
          <line x1={300} y1={168} x2={300} y2={80} stroke={ARROW_HEX.sky} strokeWidth={2.2} markerEnd={mEnd('sky')} />
          <Pill cx={366} cy={124} text="⑤ Set Valid = v" tone="sky" w={102} h={20} fontSize={9.5} />

          {/* Step 6: Restart Instruction */}
          <path d="M 218 200 L 94 200 L 94 80" fill="none" stroke={ARROW_HEX.violet} strokeWidth={2.4} markerEnd={mEnd('violet')} />
          <Pill cx={94} cy={140} text="⑥ Restart Instr" tone="violet" w={104} h={20} fontSize={9.5} />

          <Pill cx={380} cy={258} text="Effective Access Time: EAT = (1 − p)·ma + p · (Page Fault Service Time)" tone="dark" w={510} h={22} mono fontSize={10} />
        </g>
      );

    // 32. COPY-ON-WRITE (COW)
    case 'copy-on-write':
      return (
        <g>
          {/* Left: Before Write */}
          <HeaderCard x={18} y={14} w={350} h={252} header="Before Write (Right After fork())" tone="sky">
            <Card x={32} y={56} w={116} h={42} title="Parent" subtitle="Pages A, B, C" tone="white" titleSize={11} subSize={9} />
            <Card x={32} y={168} w={116} h={42} title="Child" subtitle="Pages A, B, C" tone="white" titleSize={11} subSize={9} />

            {/* Shared physical frames */}
            <Card x={228} y={54} w={122} h={42} title="Page A" subtitle="[Shared • RO]" tone="emerald" titleSize={11} subSize={9} />
            <Card x={228} y={108} w={122} h={42} title="Page B" subtitle="[Shared • RO]" tone="emerald" titleSize={11} subSize={9} />
            <Card x={228} y={162} w={122} h={42} title="Page C" subtitle="[Shared • RO]" tone="emerald" titleSize={11} subSize={9} />

            {/* Shared pointers */}
            <line x1={148} y1={72} x2={224} y2={72} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
            <line x1={148} y1={80} x2={224} y2={124} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
            <line x1={148} y1={88} x2={224} y2={176} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />

            <line x1={148} y1={182} x2={224} y2={82} stroke={ARROW_HEX.violet} strokeWidth={1.8} strokeDasharray="4 2" markerEnd={mEnd('violet')} />
            <line x1={148} y1={188} x2={224} y2={134} stroke={ARROW_HEX.violet} strokeWidth={1.8} strokeDasharray="4 2" markerEnd={mEnd('violet')} />
            <line x1={148} y1={194} x2={224} y2={186} stroke={ARROW_HEX.violet} strokeWidth={1.8} strokeDasharray="4 2" markerEnd={mEnd('violet')} />

            <Pill cx={193} cy={238} text="Zero pages copied on fork() — Ultra-fast!" tone="emerald" w={278} h={20} fontSize={9.5} />
          </HeaderCard>

          {/* Right: After Child Writes Page C */}
          <HeaderCard x={392} y={14} w={350} h={252} header="After Child Writes Page C" tone="amber">
            <Card x={406} y={56} w={116} h={42} title="Parent" subtitle="Keeps A, B, C" tone="white" titleSize={11} subSize={9} />
            <Card x={406} y={168} w={116} h={42} title="Child" subtitle="Writes C → C'" tone="rose" titleSize={11} subSize={9} />

            <Card x={602} y={48} w={122} h={36} title="Page A" subtitle="[Shared • RO]" tone="emerald" titleSize={10.5} subSize={8.5} />
            <Card x={602} y={92} w={122} h={36} title="Page B" subtitle="[Shared • RO]" tone="emerald" titleSize={10.5} subSize={8.5} />
            <Card x={602} y={136} w={122} h={36} title="Page C" subtitle="[Parent Only]" tone="sky" titleSize={10.5} subSize={8.5} />
            <Card x={602} y={180} w={122} h={38} title="Page C' (NEW)" subtitle="[Private • RW]" tone="amber" titleSize={10.5} subSize={8.5} />

            {/* Pointers */}
            <line x1={522} y1={70} x2={598} y2={66} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
            <line x1={522} y1={78} x2={598} y2={108} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
            <line x1={522} y1={86} x2={598} y2={152} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />

            <line x1={522} y1={178} x2={598} y2={74} stroke={ARROW_HEX.violet} strokeWidth={1.5} strokeDasharray="4 2" markerEnd={mEnd('violet')} />
            <line x1={522} y1={186} x2={598} y2={116} stroke={ARROW_HEX.violet} strokeWidth={1.5} strokeDasharray="4 2" markerEnd={mEnd('violet')} />
            <line x1={522} y1={194} x2={598} y2={199} stroke={ARROW_HEX.rose} strokeWidth={2.4} markerEnd={mEnd('rose')} />

            <Pill cx={567} cy={240} text="Write Fault triggers lazy copy of C → C' only" tone="dark" w={286} h={20} fontSize={9.5} />
          </HeaderCard>
        </g>
      );

    // 33. PAGE REPLACEMENT & BELADY'S ANOMALY
    case 'page-replacement-belady':
      return (
        <g>
          {/* Left: FIFO Frame Matrix */}
          <HeaderCard x={18} y={14} w={414} h={252} header="FIFO Trace (3 Frames) — Ref: 1, 2, 3, 4, 1, 2, 5, 1, 2" tone="sky">
            {[
              { ref: '1', f: ['1', '-', '-'], hit: false },
              { ref: '2', f: ['1', '2', '-'], hit: false },
              { ref: '3', f: ['1', '2', '3'], hit: false },
              { ref: '4', f: ['4', '2', '3'], hit: false },
              { ref: '1', f: ['4', '1', '3'], hit: false },
              { ref: '2', f: ['4', '1', '2'], hit: false },
              { ref: '5', f: ['5', '1', '2'], hit: false },
              { ref: '1', f: ['5', '1', '2'], hit: true },
              { ref: '2', f: ['5', '1', '2'], hit: true },
            ].map((col, idx) => {
              const cx = 34 + idx * 42;
              return (
                <g key={idx}>
                  <rect x={cx} y={48} width={34} height={24} rx={4} fill="#0F172A" />
                  <text x={cx + 17} y={64} textAnchor="middle" fill="#FFFFFF" fontFamily={FONT_MONO} fontSize={11} fontWeight={700}>
                    {col.ref}
                  </text>
                  {col.f.map((val, r) => (
                    <g key={r}>
                      <rect
                        x={cx}
                        y={78 + r * 30}
                        width={34}
                        height={26}
                        rx={4}
                        fill={col.hit ? '#ECFDF5' : '#FFFFFF'}
                        stroke={col.hit ? '#10B981' : '#94A3B8'}
                        strokeWidth={1.2}
                      />
                      <text x={cx + 17} y={95 + r * 30} textAnchor="middle" fill="#0F172A" fontFamily={FONT_MONO} fontSize={11} fontWeight={700}>
                        {val}
                      </text>
                    </g>
                  ))}
                  <Pill cx={cx + 17} cy={182} text={col.hit ? 'H' : 'F'} tone={col.hit ? 'emerald' : 'rose'} w={26} h={18} mono fontSize={9.5} />
                </g>
              );
            })}
            <Card
              x={32}
              y={204}
              w={386}
              h={48}
              title="Modify / Dirty Bit Optimization"
              subtitle="Dirty = 0 → Drop cleanly  |  Dirty = 1 → Write back to Disk"
              tone="amber"
              titleSize={10.5}
              subSize={9.2}
            />
          </HeaderCard>

          {/* Right: Belady's Anomaly Graph */}
          <HeaderCard x={448} y={14} w={294} h={252} header="Belady's Anomaly (FIFO Only)" tone="rose">
            {/* Axes */}
            <line x1={488} y1={206} x2={720} y2={206} stroke="#334155" strokeWidth={1.8} markerEnd={mEnd('slate')} />
            <line x1={488} y1={206} x2={488} y2={58} stroke="#334155" strokeWidth={1.8} markerEnd={mEnd('slate')} />
            <text x={474} y={132} textAnchor="middle" fill="#475569" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={700} transform="rotate(-90 474 132)">
              Page Faults
            </text>
            <text x={604} y={226} textAnchor="middle" fill="#475569" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={700}>
              Number of Allocated Frames
            </text>

            {/* Points: (1,12), (2,12), (3,9), (4,10!), (5,5) */}
            <polyline
              points="514,82 558,82 602,130 646,112 690,178"
              fill="none"
              stroke="#E11D48"
              strokeWidth={2.6}
            />
            {[
              { x: 514, y: 82, f: '1', v: '12' },
              { x: 558, y: 82, f: '2', v: '12' },
              { x: 602, y: 130, f: '3', v: '9' },
              { x: 646, y: 112, f: '4', v: '10!' },
              { x: 690, y: 178, f: '5', v: '5' },
            ].map((pt) => (
              <g key={pt.f}>
                <circle cx={pt.x} cy={pt.y} r={pt.f === '4' ? 6 : 4.5} fill={pt.f === '4' ? '#E11D48' : '#0F172A'} stroke="#FFFFFF" strokeWidth={1.5} />
                <text x={pt.x} y={pt.y - 10} textAnchor="middle" fill={pt.f === '4' ? '#BE123C' : '#334155'} fontFamily={FONT_MONO} fontSize={9.5} fontWeight={800}>
                  {pt.v}
                </text>
                <text x={pt.x} y={216} textAnchor="middle" fill="#475569" fontFamily={FONT_MONO} fontSize={9.5} fontWeight={700}>
                  {pt.f}
                </text>
              </g>
            ))}

            <Pill cx={596} cy={248} text="More frames (3→4) ⇒ MORE faults! (LRU/OPT immune)" tone="dark" w={274} h={20} fontSize={9} />
          </HeaderCard>
        </g>
      );

    // 34. THRASHING & WORKING SET
    case 'thrashing-working-set':
      return (
        <g>
          {/* Left: Thrashing Curve */}
          <HeaderCard x={18} y={14} w={424} h={252} header="CPU Utilization vs Degree of Multiprogramming" tone="rose">
            {/* Shaded Thrashing Zone */}
            <rect x={286} y={54} width={136} height={162} rx={6} fill="#FFE4E6" fillOpacity={0.75} />
            <text x={354} y={76} textAnchor="middle" fill="#BE123C" fontFamily={FONT_SANS} fontSize={10.5} fontWeight={800}>
              THRASHING
            </text>
            <text x={354} y={90} textAnchor="middle" fill="#881337" fontFamily={FONT_SANS} fontSize={9}>
              ZONE
            </text>

            {/* Axes */}
            <line x1={62} y1={216} x2={424} y2={216} stroke="#334155" strokeWidth={2} markerEnd={mEnd('slate')} />
            <line x1={62} y1={216} x2={62} y2={52} stroke="#334155" strokeWidth={2} markerEnd={mEnd('slate')} />
            <text x={42} y={136} textAnchor="middle" fill="#334155" fontFamily={FONT_SANS} fontSize={10} fontWeight={700} transform="rotate(-90 42 136)">
              CPU Utilization
            </text>
            <text x={242} y={236} textAnchor="middle" fill="#334155" fontFamily={FONT_SANS} fontSize={10} fontWeight={700}>
              Degree of Multiprogramming (Active Processes)
            </text>

            {/* Peak Curve */}
            <path d="M 64 212 Q 160 100, 266 78 Q 294 74, 308 124 Q 326 196, 408 206" fill="none" stroke="#059669" strokeWidth={3} />
            <circle cx={274} cy={78} r={5.5} fill="#059669" stroke="#FFFFFF" strokeWidth={2} />
            <Pill cx={182} cy={72} text="Optimal Peak" tone="emerald" w={98} h={20} fontSize={9.5} />
            <Pill cx={354} cy={156} text="Paging > Exec!" tone="rose" w={98} h={20} fontSize={9.5} />

            <text x={230} y={256} textAnchor="middle" fill="#64748B" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={600}>
              Adding more processes starves frames → page faults spike → CPU drops
            </text>
          </HeaderCard>

          {/* Right: Working Set Window */}
          <HeaderCard x={458} y={14} w={284} h={252} header="Working-Set Model (Window Δ)" tone="emerald">
            <text x={600} y={56} textAnchor="middle" fill="#065F46" fontFamily={FONT_SANS} fontSize={10.5} fontWeight={700}>
              Page Reference Stream (Δ = 5)
            </text>

            {/* Stream boxes */}
            {['2', '6', '1', '5', '7', '7', '5', '1'].map((p, idx) => {
              const inWin = idx >= 3;
              return (
                <g key={idx}>
                  <rect
                    x={472 + idx * 32}
                    y={68}
                    width={28}
                    height={30}
                    rx={5}
                    fill={inWin ? '#FEF3C7' : '#FFFFFF'}
                    stroke={inWin ? '#D97706' : '#94A3B8'}
                    strokeWidth={inWin ? 1.8 : 1.2}
                  />
                  <text x={486 + idx * 32} y={88} textAnchor="middle" fill="#0F172A" fontFamily={FONT_MONO} fontSize={11} fontWeight={700}>
                    {p}
                  </text>
                </g>
              );
            })}

            {/* Bracket under window */}
            <path d="M 568 104 L 568 112 L 724 112 L 724 104" fill="none" stroke="#D97706" strokeWidth={2} />
            <Pill cx={646} cy={126} text="Window Δ = 5  ⇒  WS = {1, 5, 7}" tone="amber" w={196} h={20} mono fontSize={9.2} />

            <Card
              x={472}
              y={148}
              w={256}
              h={46}
              title="Total Demand: D = Σ WSSᵢ"
              subtitle="If D > m (available frames) → Thrashing!"
              tone="white"
              mono
              titleSize={10}
              subSize={9}
            />
            <Card
              x={472}
              y={202}
              w={256}
              h={48}
              title="OS Remediation"
              subtitle="Suspend & swap out a process to restore"
              subtitle2="working sets; or enforce PFF bounds."
              tone="dark"
              titleSize={10.5}
              subSize={9}
            />
          </HeaderCard>
        </g>
      );

    // 35. BUDDY SYSTEM TREE
    case 'buddy-system-tree':
      return (
        <g>
          {/* Level 0: 256 KB */}
          <Card x={260} y={14} w={240} h={34} title="256 KB Initial Free Block" tone="dark" titleSize={11.5} />
          <line x1={330} y1={48} x2={220} y2={76} stroke={ARROW_HEX.slate} strokeWidth={1.8} markerEnd={mEnd('slate')} />
          <line x1={430} y1={48} x2={540} y2={76} stroke={ARROW_HEX.slate} strokeWidth={1.8} markerEnd={mEnd('slate')} />

          {/* Level 1: 128 | 128 */}
          <Card x={126} y={78} w={188} h={34} title="128 KB (Split)" tone="sky" titleSize={11} />
          <Card x={446} y={78} w={188} h={34} title="128 KB (Free Buddy)" tone="slate" dashed titleSize={11} />

          {/* Level 2: 64 | 64 */}
          <line x1={182} y1={112} x2={132} y2={140} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
          <line x1={258} y1={112} x2={316} y2={140} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
          <Card x={56} y={142} w={152} h={34} title="64 KB (Split)" tone="violet" titleSize={11} />
          <Card x={240} y={142} w={152} h={34} title="64 KB (Free Buddy)" tone="slate" dashed titleSize={11} />

          {/* Level 3: 32 [Alloc 21] | 32 [Free] */}
          <line x1={104} y1={176} x2={88} y2={204} stroke={ARROW_HEX.violet} strokeWidth={1.8} markerEnd={mEnd('violet')} />
          <line x1={164} y1={176} x2={240} y2={204} stroke={ARROW_HEX.violet} strokeWidth={1.8} markerEnd={mEnd('violet')} />

          <Card x={18} y={206} w={162} h={46} title="32 KB [Alloc: 21 KB]" subtitle="11 KB internal frag" tone="emerald" titleSize={10.5} subSize={9} />
          <Card x={196} y={206} w={146} h={46} title="32 KB (Buddy)" subtitle="Free • XOR addr" tone="amber" dashed titleSize={10.5} subSize={9} />

          {/* Coalescing curved arrow */}
          <path d="M 342 229 C 430 229, 430 160, 396 158" fill="none" stroke={ARROW_HEX.emerald} strokeWidth={2.2} strokeDasharray="5 3" markerEnd={mEnd('emerald')} />
          <Card x={446} y={142} w={294} h={110} title="Power-of-2 Split & Fast Coalescing" subtitle="• Alloc(21 KB) rounds up to 2⁵ = 32 KB" subtitle2="• Freeing merges adjacent buddies in O(log N)" tone="white" titleSize={11} subSize={9.5} />
          <Pill cx={593} cy={234} text="Buddy Addr = Addr ⊕ BlockSize" tone="dark" w={224} h={20} mono fontSize={9.5} />
        </g>
      );

    // 36. HDD GEOMETRY & SEEK
    case 'hdd-geometry-seek':
      return (
        <g>
          {/* Left: Platter Geometry */}
          <rect x={18} y={14} width={334} height={252} rx={12} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
          <text x={185} y={34} textAnchor="middle" fill="#0F172A" fontFamily={FONT_SANS} fontSize={11.5} fontWeight={800}>
            Magnetic Platter, Tracks &amp; Sectors
          </text>

          {/* Concentric tracks */}
          <circle cx={154} cy={146} r={96} fill="#F1F5F9" stroke="#64748B" strokeWidth={2} />
          <circle cx={154} cy={146} r={74} fill="#E0F2FE" stroke="#0284C7" strokeWidth={1.6} />
          <circle cx={154} cy={146} r={52} fill="#ECFDF5" stroke="#10B981" strokeWidth={1.6} />
          <circle cx={154} cy={146} r={30} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.5} />

          {/* Highlighted Sector Wedge */}
          <path d="M 154 146 L 222 98 A 84 84 0 0 1 238 146 Z" fill="#F59E0B" fillOpacity={0.45} stroke="#B45309" strokeWidth={1.6} />
          {/* Spindle */}
          <circle cx={154} cy={146} r={14} fill="#0F172A" />
          <circle cx={154} cy={146} r={4} fill="#FFFFFF" />

          {/* Actuator Arm */}
          <circle cx={312} cy={222} r={16} fill="#334155" stroke="#0F172A" strokeWidth={2} />
          <line x1={312} y1={222} x2={212} y2={132} stroke="#E11D48" strokeWidth={5} strokeLinecap="round" />
          <circle cx={210} cy={130} r={5.5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={1.5} />

          {/* Labels */}
          <Pill cx={76} cy={62} text="Track" tone="sky" w={54} h={18} fontSize={9.5} />
          <Pill cx={256} cy={78} text="Sector" tone="amber" w={58} h={18} fontSize={9.5} />
          <Pill cx={280} cy={180} text="R/W Head Arm" tone="rose" w={98} h={18} fontSize={9.5} />
          <text x={154} y={258} textAnchor="middle" fill="#64748B" fontFamily={FONT_SANS} fontSize={9.5} fontWeight={600}>
            Cylinder = Vertically aligned tracks across platters
          </text>

          {/* Right: Access Time Breakdown */}
          <HeaderCard x={368} y={14} w={374} h={252} header="Disk I/O Access Time Components" tone="dark">
            <Card x={384} y={50} w={342} h={46} title="1. Seek Time (Dominant: 3–10 ms)" subtitle="Actuator moves R/W head radially to target cylinder" tone="rose" titleSize={11} subSize={9.2} />
            <Card x={384} y={104} w={342} h={46} title="2. Rotational Latency (Avg = ½ Revolution)" subtitle="Wait for target sector to spin under head (½ × 60/RPM)" tone="amber" titleSize={11} subSize={9.2} />
            <Card x={384} y={158} w={342} h={46} title="3. Transfer Time (Bytes / Bandwidth)" subtitle="Time to stream sector bits off platter into controller" tone="emerald" titleSize={11} subSize={9.2} />
            <Pill cx={555} cy={234} text="Access Time = Seek + Rotational Latency + Transfer" tone="sky" w={342} h={26} mono fontSize={10} />
          </HeaderCard>
        </g>
      );

    // 37. DISK SCHEDULING TRAJECTORY
    case 'disk-scheduling-trajectory':
      return (
        <g>
          <rect x={14} y={10} width={732} height={260} rx={12} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
          {/* Ruler: Cylinders 0..199 -> x = 40 + (c / 199) * 680 */}
          <text x={380} y={28} textAnchor="middle" fill="#0F172A" fontFamily={FONT_SANS} fontSize={11} fontWeight={800}>
            Cylinder Track Ruler (0 – 199)   •   Head Start = 53   •   Queue: 98, 183, 37, 122, 14, 65
          </text>
          <line x1={40} y1={56} x2={720} y2={56} stroke="#0F172A" strokeWidth={2.5} />

          {[0, 14, 37, 53, 65, 98, 122, 183, 199].map((c) => {
            const x = 40 + (c / 199) * 680;
            return (
              <g key={c}>
                <line x1={x} y1={50} x2={x} y2={224} stroke={c === 53 ? '#0F172A' : '#CBD5E1'} strokeWidth={c === 53 ? 1.6 : 1} strokeDasharray="3 3" />
                <text x={x} y={45} textAnchor="middle" fill={c === 53 ? '#BE123C' : '#334155'} fontFamily={FONT_MONO} fontSize={9.5} fontWeight={800}>
                  {c}
                </text>
              </g>
            );
          })}

          {/* Helper mapping: x(c) = 40 + (c/199)*680 */}
          {/* 1. FCFS (Rose): 53 -> 98 -> 183 -> 37 -> 122 -> 14 -> 65 */}
          <polyline
            points={[
              [53, 64],
              [98, 86],
              [183, 108],
              [37, 134],
              [122, 160],
              [14, 188],
              [65, 212],
            ]
              .map(([c, y]) => `${(40 + (c / 199) * 680).toFixed(1)},${y}`)
              .join(' ')}
            fill="none"
            stroke="#E11D48"
            strokeWidth={2.3}
          />

          {/* 2. SSTF (Sky): 53 -> 65 -> 37 -> 14 -> 98 -> 122 -> 183 */}
          <polyline
            points={[
              [53, 64],
              [65, 86],
              [37, 108],
              [14, 134],
              [98, 164],
              [122, 188],
              [183, 212],
            ]
              .map(([c, y]) => `${(40 + (c / 199) * 680).toFixed(1)},${y}`)
              .join(' ')}
            fill="none"
            stroke="#0284C7"
            strokeWidth={2.3}
            strokeDasharray="6 3"
          />

          {/* 3. SCAN Elevator (Emerald): 53 -> 65 -> 98 -> 122 -> 183 -> 199 -> 37 -> 14 */}
          <polyline
            points={[
              [53, 64],
              [65, 80],
              [98, 98],
              [122, 116],
              [183, 134],
              [199, 152],
              [37, 184],
              [14, 212],
            ]
              .map(([c, y]) => `${(40 + (c / 199) * 680).toFixed(1)},${y}`)
              .join(' ')}
            fill="none"
            stroke="#059669"
            strokeWidth={2.8}
          />

          {/* Start head dot */}
          <circle cx={40 + (53 / 199) * 680} cy={64} r={5.5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={2} />

          {/* Legend pills */}
          <Pill cx={142} cy={250} text="━━ FCFS (Wild zig-zag: 554 cyl)" tone="rose" w={228} h={22} fontSize={9.5} />
          <Pill cx={384} cy={250} text="╌╌ SSTF (Nearest-first: 208 cyl)" tone="sky" w={228} h={22} fontSize={9.5} />
          <Pill cx={622} cy={250} text="━━ SCAN Elevator (No starvation)" tone="emerald" w={226} h={22} fontSize={9.5} />
        </g>
      );

    // 38. DIRECTORY STRUCTURES
    case 'directory-structures':
      return (
        <g>
          {/* 1. Single-Level */}
          <HeaderCard x={16} y={14} w={224} h={252} header="1. Single-Level Directory" tone="slate">
            <Card x={76} y={52} w={104} h={32} title="Root Dir" tone="dark" titleSize={11} />
            {['a', 'b', 'c', 'd'].map((f, i) => {
              const fx = 34 + i * 48;
              return (
                <g key={f}>
                  <line x1={128} y1={84} x2={fx + 18} y2={132} stroke={ARROW_HEX.slate} strokeWidth={1.6} markerEnd={mEnd('slate')} />
                  <Card x={fx} y={136} w={36} h={34} title={f} tone="white" mono titleSize={11} />
                </g>
              );
            })}
            <Card x={28} y={194} w={200} h={56} title="Flat Namespace" subtitle="Fast lookup, but name collisions" subtitle2="& zero user grouping" tone="rose" titleSize={10.5} subSize={9} />
          </HeaderCard>

          {/* 2. Tree-Structured */}
          <HeaderCard x={256} y={14} w={236} h={252} header="2. Tree-Structured" tone="sky">
            <Card x={334} y={48} w={80} h={28} title="/ (root)" tone="dark" mono titleSize={10.5} />
            <line x1={354} y1={76} x2={312} y2={100} stroke={ARROW_HEX.sky} strokeWidth={1.6} markerEnd={mEnd('sky')} />
            <line x1={394} y1={76} x2={434} y2={100} stroke={ARROW_HEX.sky} strokeWidth={1.6} markerEnd={mEnd('sky')} />
            <Card x={274} y={104} w={80} h={28} title="bin/" tone="sky" mono titleSize={10.5} />
            <Card x={392} y={104} w={84} h={28} title="home/" tone="sky" mono titleSize={10.5} />
            <line x1={314} y1={132} x2={304} y2={156} stroke={ARROW_HEX.slate} strokeWidth={1.5} markerEnd={mEnd('slate')} />
            <line x1={416} y1={132} x2={394} y2={156} stroke={ARROW_HEX.slate} strokeWidth={1.5} markerEnd={mEnd('slate')} />
            <line x1={452} y1={132} x2={462} y2={156} stroke={ARROW_HEX.slate} strokeWidth={1.5} markerEnd={mEnd('slate')} />
            <Card x={270} y={160} w={68} h={26} title="ls" tone="white" mono titleSize={10} />
            <Card x={350} y={160} w={66} h={26} title="a/doc" tone="emerald" mono titleSize={9.5} />
            <Card x={422} y={160} w={62} h={26} title="b/doc" tone="emerald" mono titleSize={9.5} />
            <Card x={268} y={200} w={212} h={50} title="Hierarchical Paths" subtitle="Allows same names in subdirs;" subtitle2="pure tree forbids file sharing" tone="white" titleSize={10.5} subSize={9} />
          </HeaderCard>

          {/* 3. Acyclic-Graph */}
          <HeaderCard x={508} y={14} w={236} h={252} header="3. Acyclic-Graph (Links)" tone="emerald">
            <Card x={524} y={54} w={92} h={30} title="projA/" tone="sky" mono titleSize={10.5} />
            <Card x={636} y={54} w={92} h={30} title="projB/" tone="violet" mono titleSize={10.5} />

            {/* Hard link & Soft link to shared file */}
            <line x1={570} y1={84} x2={606} y2={138} stroke={ARROW_HEX.emerald} strokeWidth={2.2} markerEnd={mEnd('emerald')} />
            <line x1={682} y1={84} x2={648} y2={138} stroke={ARROW_HEX.amber} strokeWidth={2.2} strokeDasharray="5 3" markerEnd={mEnd('amber')} />
            <Pill cx={554} cy={114} text="Hard Link" tone="emerald" w={68} h={17} fontSize={8.8} />
            <Pill cx={698} cy={114} text="Soft Link" tone="amber" w={66} h={17} fontSize={8.8} />

            <Card x={556} y={142} w={140} h={42} title="Shared util.c" subtitle="Inode #88 (ref=2)" tone="emerald" mono titleSize={10.5} subSize={9} />
            <Card x={520} y={200} w={212} h={50} title="Hard vs Symbolic Links" subtitle="Hard: same inode (ref count)" subtitle2="Soft: pathname ptr (can dangle)" tone="white" titleSize={10.5} subSize={9} />
          </HeaderCard>
        </g>
      );

    // 39. FILE ALLOCATION METHODS
    case 'file-allocation-methods':
      return (
        <g>
          {/* 1. Contiguous */}
          <HeaderCard x={16} y={14} w={228} h={252} header="1. Contiguous Allocation" tone="sky">
            <Card x={30} y={50} w={200} h={36} title="Dir: (start=2, len=3)" tone="dark" mono titleSize={10.5} />
            <line x1={130} y1={86} x2={130} y2={106} stroke={ARROW_HEX.sky} strokeWidth={2} markerEnd={mEnd('sky')} />
            {/* Disk blocks 0..5 */}
            {[0, 1, 2, 3, 4, 5].map((b) => {
              const used = b >= 2 && b <= 4;
              return (
                <Card
                  key={b}
                  x={28 + b * 34}
                  y={112}
                  w={30}
                  h={42}
                  title={`${b}`}
                  subtitle={used ? 'F' : ''}
                  tone={used ? 'emerald' : 'white'}
                  mono
                  titleSize={10}
                  subSize={8.5}
                />
              );
            })}
            <Card x={30} y={176} w={200} h={74} title="O(1) Direct & Seq Access" subtitle="✓ Minimal head movement" subtitle2="✗ External frag & hard to grow" tone="white" titleSize={10.5} subSize={9.2} />
          </HeaderCard>

          {/* 2. Linked / FAT */}
          <HeaderCard x={260} y={14} w={232} h={252} header="2. Linked List & FAT" tone="amber">
            <Card x={274} y={50} w={204} h={36} title="Dir: (start=9, end=25)" tone="dark" mono titleSize={10.5} />
            <Card x={274} y={102} w={42} h={34} title="9" tone="amber" mono titleSize={10.5} />
            <line x1={316} y1={119} x2={326} y2={119} stroke={ARROW_HEX.amber} strokeWidth={1.8} markerEnd={mEnd('amber')} />
            <Card x={328} y={102} w={42} h={34} title="16" tone="amber" mono titleSize={10.5} />
            <line x1={370} y1={119} x2={380} y2={119} stroke={ARROW_HEX.amber} strokeWidth={1.8} markerEnd={mEnd('amber')} />
            <Card x={382} y={102} w={42} h={34} title="1" tone="amber" mono titleSize={10.5} />
            <line x1={424} y1={119} x2={434} y2={119} stroke={ARROW_HEX.amber} strokeWidth={1.8} markerEnd={mEnd('amber')} />
            <Card x={436} y={102} w={42} h={34} title="25" tone="emerald" mono titleSize={10.5} />

            <Pill cx={376} cy={156} text="FAT caches chain in RAM" tone="sky" w={184} h={20} fontSize={9.5} />
            <Card x={274} y={176} w={204} h={74} title="Zero External Frag" subtitle="✓ Easy file growth anywhere" subtitle2="✗ O(n) random seek (without FAT)" tone="white" titleSize={10.5} subSize={9.2} />
          </HeaderCard>

          {/* 3. Indexed / UNIX Inode */}
          <HeaderCard x={508} y={14} w={236} h={252} header="3. Indexed (UNIX Inode)" tone="violet">
            <Card x={522} y={48} w={98} h={114} title="Inode" subtitle="Direct (12)" subtitle2="1x/2x/3x Ind" tone="dark" mono titleSize={10.5} subSize={9} />
            <line x1={620} y1={70} x2={646} y2={70} stroke={ARROW_HEX.emerald} strokeWidth={1.8} markerEnd={mEnd('emerald')} />
            <line x1={620} y1={105} x2={646} y2={105} stroke={ARROW_HEX.sky} strokeWidth={1.8} markerEnd={mEnd('sky')} />
            <line x1={620} y1={140} x2={646} y2={140} stroke={ARROW_HEX.violet} strokeWidth={1.8} markerEnd={mEnd('violet')} />

            <Card x={650} y={54} w={82} h={28} title="Data Blks" tone="emerald" titleSize={9.5} />
            <Card x={650} y={91} w={82} h={28} title="1× Indir" tone="sky" titleSize={9.5} />
            <Card x={650} y={128} w={82} h={28} title="2×/3× Ind" tone="violet" titleSize={9.5} />

            <Card x={522} y={176} w={210} h={74} title="Fast Direct + Huge Files" subtitle="✓ Small files fast via direct ptrs" subtitle2="✓ Multi-TB via triple-indirect" tone="white" titleSize={10.5} subSize={9.2} />
          </HeaderCard>
        </g>
      );

    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

export const LectureDiagram: React.FC<LectureDiagramProps> = ({
  kind,
  caption,
  highlights,
  lectureTitle,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const meta = DIAGRAM_META[kind];

  return (
    <figure className="my-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/95 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 shrink-0">
            <Layers className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {meta.title}
            </div>
            {lectureTitle && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {lectureTitle}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700">
            {meta.domain}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70">
            Visual Lecture Diagram
          </span>
        </div>
      </div>

      {/* Blueprint SVG Canvas */}
      <div className="p-3 sm:p-4 bg-[#F8FAFC] dark:bg-slate-950/80">
        <svg
          viewBox="0 0 760 280"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`${meta.title}: ${caption}`}
        >
          <defs>
            {/* Subtle engineering blueprint dot grid */}
            <pattern id={`${uid}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="1" fill="#94A3B8" fillOpacity="0.22" />
            </pattern>

            {/* Colored crisp arrowheads */}
            {(Object.keys(ARROW_HEX) as ArrowColor[]).map((color) => (
              <React.Fragment key={color}>
                <marker
                  id={`${uid}-arr-${color}`}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={ARROW_HEX[color]} />
                </marker>
                <marker
                  id={`${uid}-arr-start-${color}`}
                  viewBox="0 0 10 10"
                  refX="1.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 9 1.5 L 1.5 5 L 9 8.5 z" fill={ARROW_HEX[color]} />
                </marker>
              </React.Fragment>
            ))}
          </defs>

          {/* Adaptive blueprint canvas backdrop */}
          <rect
            x={0}
            y={0}
            width={760}
            height={280}
            rx={12}
            className="fill-[#F8FAFC] dark:fill-[#0B1220]"
          />
          <rect x={0} y={0} width={760} height={280} rx={12} fill={`url(#${uid}-grid)`} />

          {/* Exact diagram body */}
          {renderDiagramBody(kind, uid)}
        </svg>
      </div>

      {/* Caption & Highlights Footer */}
      <figcaption className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
        <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {caption}
        </p>

        {highlights && highlights.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {highlights.map((item, idx) => {
              const colonIdx = item.indexOf(':');
              const hasKV = colonIdx > 0 && colonIdx < item.length - 1;
              return (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50/90 text-emerald-900 border border-emerald-200/80 dark:bg-slate-800/90 dark:text-slate-200 dark:border-slate-700"
                >
                  {hasKV ? (
                    <>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        {item.slice(0, colonIdx)}:
                      </span>
                      <span>{item.slice(colonIdx + 1).trim()}</span>
                    </>
                  ) : (
                    <span>{item}</span>
                  )}
                </span>
              );
            })}
          </div>
        )}
      </figcaption>
    </figure>
  );
};

export default LectureDiagram;
