import type {
  AgentContext,
  AgentMessage,
  CollegeExamQuestion,
  InterviewQuestion,
  OsTopicModule,
  PracticeProblem,
  PracticeSet,
  TopicId,
} from '../types/os';

export interface AgentKnowledgeBase {
  modules: OsTopicModule[];
  interviewQuestions: InterviewQuestion[];
  examQuestions: CollegeExamQuestion[];
  practiceSets: PracticeSet[];
}

export interface BuiltInAgentReply {
  content: string;
  relatedTopicIds: TopicId[];
  suggestedPrompts: string[];
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'what', 'why', 'how', 'when', 'where', 'which', 'who', 'whom', 'this',
  'that', 'these', 'those', 'do', 'does', 'did', 'can', 'could', 'would',
  'should', 'will', 'shall', 'may', 'might', 'must', 'of', 'in', 'on', 'at',
  'to', 'for', 'with', 'about', 'against', 'between', 'into', 'through',
  'from', 'by', 'as', 'and', 'or', 'but', 'if', 'then', 'than', 'so', 'not',
  'no', 'yes', 'me', 'my', 'i', 'you', 'your', 'we', 'our', 'it', 'its',
  'give', 'tell', 'explain', 'please', 'help', 'understand', 'show', 'brief',
  'difference', 'compare', 'vs', 'versus', 'between', 'in', 'os',
]);

// High-signal OS vocabulary weights for retrieval
const HIGH_SIGNAL_TERMS = new Set([
  'tlb', 'eat', 'lru', 'fifo', 'optimal', 'clock', 'belady', 'thrashing',
  'paging', 'segmentation', 'mmap', 'cow', 'fork', 'exec', 'zombie', 'orphan',
  'fcfs', 'sjf', 'srtf', 'rr', 'convoy', 'starvation', 'aging', 'cfs', 'mlfq',
  'deadlock', 'banker', 'coffman', 'ostrich', 'safe', 'unsafe',
  'semaphore', 'mutex', 'spinlock', 'monitor', 'peterson', 'cas', 'futex',
  'isr', 'interrupt', 'irq', 'softirq', 'tasklet', 'workqueue', 'syscall',
  'pipe', 'shm', 'socket', 'binder', 'zygote', 'lmk', 'xnu', 'gcd', 'jetsam',
  'inode', 'vfs', 'ext4', 'journal', 'raid', 'sstf', 'scan', 'cscan', 'look',
  'lamport', 'vector', 'causality', 'ricart', 'agrawala', 'bully', 'ring',
  'paxos', 'raft', 'rpc', 'nfs', 'lkm', 'ioctl', 'ioremap', 'dma', 'char',
  'file_operations', 'copy_to_user', 'copy_from_user', 'pcb', 'tcb', 'context',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_+-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function formatLecturesBlock(
  modules: OsTopicModule[],
  topicIds: TopicId[]
): string {
  const uniqueIds = Array.from(new Set(topicIds)).slice(0, 2);
  const picked = uniqueIds
    .map((id) => modules.find((m) => m.id === id))
    .filter((m): m is OsTopicModule => Boolean(m));
  if (picked.length === 0) return '';

  const lines: string[] = ['', '### Recommended Lectures'];
  for (const mod of picked) {
    for (const lec of mod.lectures) {
      lines.push(
        `- [${lec.title} — ${lec.channel} (${lec.duration})](${lec.url}) · *${lec.level}*`
      );
    }
  }
  return lines.join('\n');
}

// ============================================================
// LIVE NUMERICAL SOLVER 1: TLB & DEMAND-PAGING EAT CALCULATOR
// ============================================================

function trySolveEat(
  query: string,
  knowledge: AgentKnowledgeBase
): BuiltInAgentReply | null {
  const lower = query.toLowerCase();
  const isEatQuery =
    (/\beat\b/.test(lower) ||
      lower.includes('effective access time') ||
      (lower.includes('tlb') &&
        (lower.includes('hit') || lower.includes('ns') || lower.includes('access'))) ||
      (lower.includes('page fault') &&
        (lower.includes('rate') || lower.includes('ms')) &&
        /\d/.test(lower))) &&
    /\d/.test(lower);

  if (!isEatQuery) return null;

  // Extract hit ratio alpha
  let alpha: number | null = null;
  const pctMatch = lower.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pctMatch) {
    const val = parseFloat(pctMatch[1]);
    if (val >= 0 && val <= 100) alpha = val / 100;
  } else {
    const decMatch = lower.match(
      /(?:hit\s*(?:ratio|rate)|alpha|α)\s*(?:=|of|is)?\s*(0?\.\d+)/
    );
    if (decMatch) alpha = parseFloat(decMatch[1]);
  }

  // Extract TLB time (ns) and memory access time (ns)
  let tlbNs: number | null = null;
  let memNs: number | null = null;

  const tlbExplicit =
    lower.match(/tlb[^0-9]{0,20}?(\d+(?:\.\d+)?)\s*ns/) ||
    lower.match(/(\d+(?:\.\d+)?)\s*ns[^a-z]{0,10}tlb/);
  if (tlbExplicit) tlbNs = parseFloat(tlbExplicit[1]);

  const memExplicit =
    lower.match(/(?:mem(?:ory)?|ram|main\s+memory)[^0-9]{0,24}?(\d+(?:\.\d+)?)\s*ns/) ||
    lower.match(/(\d+(?:\.\d+)?)\s*ns[^a-z]{0,12}(?:mem|ram)/);
  if (memExplicit) memNs = parseFloat(memExplicit[1]);

  // Fallback: grab all "<num> ns" tokens sorted ascending (smaller = TLB, larger = RAM)
  if (tlbNs === null || memNs === null) {
    const nsMatches = Array.from(lower.matchAll(/(\d+(?:\.\d+)?)\s*ns/g)).map(
      (m) => parseFloat(m[1])
    );
    if (nsMatches.length >= 2) {
      const sorted = [...nsMatches].sort((a, b) => a - b);
      if (tlbNs === null) tlbNs = sorted[0];
      if (memNs === null) memNs = sorted[sorted.length - 1];
    } else if (nsMatches.length === 1) {
      if (memNs === null) memNs = nsMatches[0];
    }
  }

  // Extract optional page fault rate & service time
  let pfRate: number | null = null;
  const sciMatch = lower.match(
    /(?:fault\s*rate|p\s*=)[^0-9]{0,12}(\d+(?:\.\d+)?(?:e-?\d+)?|\d+\s*(?:\*|x|×)?\s*10\^?-?\d+)/
  );
  if (sciMatch) {
    const raw = sciMatch[1].replace(/\s+/g, '');
    if (raw.includes('10^') || raw.includes('10-')) {
      const pMatch = raw.match(/(\d+(?:\.\d+)?)?(?:\*|x|×)?10\^?(-?\d+)/);
      if (pMatch) {
        const coeff = pMatch[1] ? parseFloat(pMatch[1]) : 1;
        pfRate = coeff * Math.pow(10, parseInt(pMatch[2], 10));
      }
    } else {
      pfRate = parseFloat(raw);
    }
  } else {
    const plainSci = lower.match(/\b(\d+(?:\.\d+)?e-\d+)\b/);
    if (plainSci) pfRate = parseFloat(plainSci[1]);
  }

  let pfMs: number | null = null;
  const msMatch = lower.match(/(\d+(?:\.\d+)?)\s*ms/);
  if (msMatch) pfMs = parseFloat(msMatch[1]);

  if (alpha === null && pfRate === null) return null;

  const lines: string[] = ['## Live Effective Access Time (EAT) Solver'];

  let baseMemNs = memNs ?? 100;

  if (alpha !== null && memNs !== null) {
    const tTlb = tlbNs ?? 0;
    const hitCost = tTlb + memNs;
    const missCost = tTlb + 2 * memNs;
    const eatSeq = alpha * hitCost + (1 - alpha) * missCost;
    const eatParallel = alpha * memNs + (1 - alpha) * (tTlb + 2 * memNs);
    baseMemNs = eatSeq;

    lines.push(
      '',
      '### 1. TLB Effective Access Time (Standard Sequential Lookup)',
      `**Given:** TLB Hit Ratio \`α = ${(alpha * 100).toFixed(2)}%\` (\`${alpha.toFixed(4)}\`), TLB lookup \`t_TLB = ${tTlb} ns\`, Main Memory access \`t_mem = ${memNs} ns\`.`,
      '',
      '```text',
      'EAT_TLB = α · (t_TLB + t_mem) + (1 - α) · (t_TLB + 2 · t_mem)',
      `        = ${alpha.toFixed(4)} · (${tTlb} + ${memNs}) + ${(1 - alpha).toFixed(4)} · (${tTlb} + ${2 * memNs})`,
      `        = ${(alpha * hitCost).toFixed(3)} + ${((1 - alpha) * missCost).toFixed(3)}`,
      `        = ${eatSeq.toFixed(2)} ns`,
      '```',
      '',
      `- **TLB Hit Path:** 1 TLB lookup + 1 RAM access = \`${hitCost} ns\``,
      `- **TLB Miss Path:** 1 TLB lookup + 1 Page-Table RAM read + 1 Data RAM read = \`${missCost} ns\``,
      `- **Effective Slowdown vs Direct RAM:** \`${(((eatSeq - memNs) / memNs) * 100).toFixed(1)}%\``,
      tTlb > 0
        ? `- *Exam Convention Note:* If your professor assumes parallel/hidden TLB lookup on a hit, \`EAT = α·t_mem + (1-α)·(t_TLB + 2·t_mem) = ${eatParallel.toFixed(2)} ns\`. Always state your assumption explicitly!`
        : ''
    );
  }

  if (pfRate !== null && pfMs !== null) {
    const pfNs = pfMs * 1_000_000;
    const eatDp = (1 - pfRate) * baseMemNs + pfRate * pfNs;
    const slowdown = eatDp / baseMemNs;
    lines.push(
      '',
      '### 2. Demand-Paging Effective Access Time',
      `**Given:** Page Fault Rate \`p = ${pfRate}\`, Page Fault Service Time \`t_pf = ${pfMs} ms = ${pfNs.toLocaleString()} ns\`, Base Memory Access \`ma = ${baseMemNs.toFixed(2)} ns\`.`,
      '',
      '```text',
      'EAT_DP = (1 - p) · ma + p · t_pf',
      `       = ${(1 - pfRate).toFixed(7)} · ${baseMemNs.toFixed(2)} ns + ${pfRate} · ${pfNs.toLocaleString()} ns`,
      `       = ${eatDp.toFixed(2)} ns  (${(eatDp / 1000).toFixed(3)} µs)`,
      '```',
      '',
      `- **Slowdown Factor:** \`${slowdown.toFixed(2)}×\` compared to fault-free memory access.`
    );
  }

  lines.push(formatLecturesBlock(knowledge.modules, ['memory-virtual-memory']));

  return {
    content: lines.filter((l) => l !== undefined).join('\n'),
    relatedTopicIds: ['memory-virtual-memory'],
    suggestedPrompts: [
      'Why does even a 10^-4 page fault rate cause massive slowdown?',
      'Calculate page table size for 32-bit virtual address and 4KB page size',
      'Trace FIFO, LRU, and Optimal for 1 2 3 4 1 2 5 1 2 3 4 5 with 3 frames',
    ],
  };
}

// ============================================================
// LIVE NUMERICAL SOLVER 2: PAGE REPLACEMENT (FIFO, LRU, OPTIMAL)
// ============================================================

function runQuickPageAlgo(
  refs: number[],
  frameCount: number,
  algo: 'fifo' | 'lru' | 'optimal'
): { faults: number; hits: number; faultSteps: number[] } {
  const frames: number[] = [];
  const lastUsed = new Map<number, number>();
  let fifoPtr = 0;
  let faults = 0;
  let hits = 0;
  const faultSteps: number[] = [];

  for (let i = 0; i < refs.length; i++) {
    const p = refs[i];
    const idx = frames.indexOf(p);
    if (idx !== -1) {
      hits++;
      lastUsed.set(p, i);
      continue;
    }
    faults++;
    faultSteps.push(p);
    if (frames.length < frameCount) {
      frames.push(p);
      lastUsed.set(p, i);
    } else if (algo === 'fifo') {
      frames[fifoPtr] = p;
      fifoPtr = (fifoPtr + 1) % frameCount;
      lastUsed.set(p, i);
    } else if (algo === 'lru') {
      let victimIdx = 0;
      let minUse = Infinity;
      for (let s = 0; s < frames.length; s++) {
        const u = lastUsed.get(frames[s]) ?? -1;
        if (u < minUse) {
          minUse = u;
          victimIdx = s;
        }
      }
      frames[victimIdx] = p;
      lastUsed.set(p, i);
    } else {
      let victimIdx = 0;
      let farthest = -1;
      for (let s = 0; s < frames.length; s++) {
        const cur = frames[s];
        let nextIdx = Infinity;
        for (let k = i + 1; k < refs.length; k++) {
          if (refs[k] === cur) {
            nextIdx = k;
            break;
          }
        }
        if (nextIdx > farthest) {
          farthest = nextIdx;
          victimIdx = s;
        }
      }
      frames[victimIdx] = p;
      lastUsed.set(p, i);
    }
  }
  return { faults, hits, faultSteps };
}

function trySolvePageReplacement(
  query: string,
  knowledge: AgentKnowledgeBase
): BuiltInAgentReply | null {
  const lower = query.toLowerCase();
  const hasPageKeyword =
    /(fifo|lru|optimal|page\s*replace|page\s*fault|belady|frames?|reference\s*string)/.test(
      lower
    );
  if (!hasPageKeyword) return null;

  // Find a sequence of 4+ integers separated by commas/spaces
  const seqMatch = query.match(/(?:\b\d{1,2}\b[\s,;]+){3,}\b\d{1,2}\b/);
  if (!seqMatch) return null;

  const refs = seqMatch[0]
    .split(/[\s,;]+/)
    .map((x) => parseInt(x, 10))
    .filter((n) => !Number.isNaN(n));
  if (refs.length < 4) return null;

  // Detect frame count (outside the reference string)
  const restOfQuery = lower.replace(seqMatch[0].toLowerCase(), ' ');
  let frames = 3;
  const fMatch =
    restOfQuery.match(/(\d+)\s*frames?/) ||
    restOfQuery.match(/frames?\s*(?:=|of|is|:)?\s*(\d+)/) ||
    restOfQuery.match(/\bf\s*=\s*(\d+)/);
  if (fMatch) {
    frames = Math.max(1, Math.min(8, parseInt(fMatch[1], 10)));
  }

  const fifo = runQuickPageAlgo(refs, frames, 'fifo');
  const lru = runQuickPageAlgo(refs, frames, 'lru');
  const opt = runQuickPageAlgo(refs, frames, 'optimal');
  const fifoPlusOne = runQuickPageAlgo(refs, frames + 1, 'fifo');

  const n = refs.length;
  const beladyTriggered = fifoPlusOne.faults > fifo.faults;

  const content = [
    `## Live Page Replacement Trace (${frames} Frames, ${n} References)`,
    `**Reference String:** \`${refs.join('  ')}\``,
    '',
    '| Algorithm | Page Faults | Page Hits | Hit Ratio | Fault Rate |',
    '| --- | --- | --- | --- | --- |',
    `| **FIFO** | ${fifo.faults} | ${fifo.hits} | ${((fifo.hits / n) * 100).toFixed(1)}% | ${((fifo.faults / n) * 100).toFixed(1)}% |`,
    `| **LRU** | ${lru.faults} | ${lru.hits} | ${((lru.hits / n) * 100).toFixed(1)}% | ${((lru.faults / n) * 100).toFixed(1)}% |`,
    `| **Optimal (MIN)** | ${opt.faults} | ${opt.hits} | ${((opt.hits / n) * 100).toFixed(1)}% | ${((opt.faults / n) * 100).toFixed(1)}% |`,
    '',
    '### Pages That Triggered Faults',
    `- **FIFO (${fifo.faults}):** \`${fifo.faultSteps.join(', ')}\``,
    `- **LRU (${lru.faults}):** \`${lru.faultSteps.join(', ')}\``,
    `- **Optimal (${opt.faults}):** \`${opt.faultSteps.join(', ')}\``,
    '',
    beladyTriggered
      ? `> **Belady's Anomaly Detected!** Increasing FIFO frames from **${frames} → ${frames + 1}** actually *increased* faults from **${fifo.faults} → ${fifoPlusOne.faults}**! LRU and Optimal are **stack algorithms** (satisfy the inclusion property) and are mathematically immune.`
      : `- **Stack-Algorithm Check:** With \`${frames + 1}\` frames, FIFO yields \`${fifoPlusOne.faults}\` faults. Optimal always sets the theoretical lower bound (\`${opt.faults}\` faults).`,
    '',
    '*Tip:* Open the **Memory & Paging Lab** to step through the full frame-by-frame matrix and test Clock (Second-Chance) too!',
    formatLecturesBlock(knowledge.modules, ['memory-virtual-memory']),
  ].join('\n');

  return {
    content,
    relatedTopicIds: ['memory-virtual-memory'],
    suggestedPrompts: [
      "Why is LRU immune to Belady's Anomaly while FIFO is not?",
      'How does Clock (Second-Chance) approximate LRU in hardware?',
      'Compute EAT: 95% TLB hit, 10ns TLB, 100ns memory access',
    ],
  };
}

// ============================================================
// LIVE NUMERICAL SOLVER 3: fork() PROCESS COUNT SOLVER
// ============================================================

function trySolveFork(
  query: string,
  knowledge: AgentKnowledgeBase
): BuiltInAgentReply | null {
  const lower = query.toLowerCase();
  if (!/\bfork\b/.test(lower)) return null;

  // Check classic short-circuit interview trap: fork() && fork() || fork()
  if (lower.includes('&&') && lower.includes('||')) {
    const content = [
      '## Classic `fork() && fork() || fork()` Short-Circuit Trace',
      '',
      'Remember the two golden rules in C:',
      '1. `fork()` returns **`0`** to the **child** and **`> 0` (child PID)** to the **parent**.',
      '2. `&&` short-circuits when the left side is `0` (false); `||` short-circuits when the left side is non-zero (true).',
      '',
      '### Step-by-Step Process Tree (`(fork() && fork()) || fork()`)',
      '```text',
      'Start: P0 (1 process)',
      '  1) 1st fork(): creates C1',
      '       - P0 gets >0 (true)  -> evaluates 2nd fork() -> creates C2',
      '            * P0 gets >0 -> (true && true) = true -> SKIPS 3rd fork()!',
      '            * C2 gets 0  -> (true && false) = false -> runs 3rd fork() -> creates C3',
      '       - C1 gets 0 (false)  -> SKIPS 2nd fork()! -> runs 3rd fork() -> creates C4',
      '```',
      '',
      '| Metric | Exact Count |',
      '| --- | --- |',
      '| **Total Processes (including original parent)** | **5** (`P0, C1, C2, C3, C4`) |',
      '| **Newly Created Child Processes** | **4** |',
      '',
      '- **Interview Trap:** Always watch for `printf("hello\\n")` vs buffered `printf("hello")` (without `\\n`) — `fork()` duplicates the user-space `stdio` buffer, so unflushed text gets printed multiple times!',
      formatLecturesBlock(knowledge.modules, ['os-overview-interrupts', 'unix-linux-kernel']),
    ].join('\n');

    return {
      content,
      relatedTopicIds: ['os-overview-interrupts', 'unix-linux-kernel'],
      suggestedPrompts: [
        'How does Copy-on-Write (CoW) optimize fork() in Linux?',
        'Explain Zombie vs Orphan processes and how waitpid() prevents zombies',
        'How many processes are created by 4 consecutive fork() calls?',
      ],
    };
  }

  // Detect explicit n or count of fork() occurrences
  let n: number | null = null;
  const numBeforeFork = lower.match(
    /(\d+)\s*(?:consecutive|sequential|successive|nested|loop)?\s*fork/
  );
  const forkTimes = lower.match(/fork\s*(?:\(\))?\s*(?:is\s*)?(?:called|executed|invoked|in\s+a\s+loop)?\s*(?:of\s*)?(\d+)\s*times?/);
  const loopN = lower.match(/(?:n\s*=\s*|loop\s*(?:of\s*)?)(\d+)/);
  const forkOccurrences = (lower.match(/fork\s*\(/g) ?? []).length;

  if (numBeforeFork) n = parseInt(numBeforeFork[1], 10);
  else if (forkTimes) n = parseInt(forkTimes[1], 10);
  else if (loopN && /how many|count|total|child|process/.test(lower))
    n = parseInt(loopN[1], 10);
  else if (forkOccurrences >= 2) n = forkOccurrences;

  if (n === null || n < 1 || n > 30) return null;

  const total = Math.pow(2, n);
  const children = total - 1;

  const content = [
    `## Live \`fork()\` Process Count Solver (\`n = ${n}\`)`,
    '',
    `Each unconditional \`fork()\` call **doubles** the number of running processes because both the parent and every previously created child execute the remaining \`fork()\` calls.`,
    '',
    '```text',
    `Total Processes (including original parent) = 2^n     = 2^${n} = ${total.toLocaleString()}`,
    `Newly Created Child Processes               = 2^n - 1 = 2^${n} - 1 = ${children.toLocaleString()}`,
    '```',
    '',
    '### Binary Process Tree Growth',
    Array.from({ length: Math.min(n, 6) }, (_, i) => {
      const step = i + 1;
      return `- After \`fork() #${step}\`: **${Math.pow(2, step)}** total processes (+${Math.pow(2, step - 1)} newly spawned)`;
    }).join('\n') + (n > 6 ? `\n- ... continuing up to \`2^${n} = ${total.toLocaleString()}\` total processes.` : ''),
    '',
    '### Crucial Exam & Interview Gotchas',
    '- **Read carefully:** Exam MCQs love trapping students between *total processes* (`2^n`) vs *child processes created* (`2^n - 1`).',
    '- **Copy-on-Write (CoW):** Linux does NOT copy all RAM pages on `fork()`; parent & child share read-only PTEs until either writes, triggering a page fault that duplicates only the modified 4 KB page.',
    formatLecturesBlock(knowledge.modules, ['os-overview-interrupts', 'unix-linux-kernel']),
  ].join('\n');

  return {
    content,
    relatedTopicIds: ['os-overview-interrupts', 'unix-linux-kernel'],
    suggestedPrompts: [
      'Trace fork() && fork() || fork() step-by-step',
      'What happens to open file descriptors across fork() and exec()?',
      'Explain Zombie vs Orphan processes in UNIX/Linux',
    ],
  };
}

// ============================================================
// LIVE NUMERICAL SOLVER 4: PAGING / ADDRESS BIT-SPLIT & PT SIZE
// ============================================================

function formatPower2Size(bits: number, multBytes: number): string {
  const totalBits = bits + Math.log2(multBytes);
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const idx = Math.min(units.length - 1, Math.floor(totalBits / 10));
  const rem = totalBits - idx * 10;
  if (rem > 30) return `2^${totalBits} B`;
  const val = Math.pow(2, rem);
  return `${Number.isInteger(val) ? val.toLocaleString() : val.toFixed(2)} ${units[idx]}`;
}

function trySolvePagingBits(
  query: string,
  knowledge: AgentKnowledgeBase
): BuiltInAgentReply | null {
  const lower = query.toLowerCase();
  const vaMatch = lower.match(/(\d{2})\s*-?\s*bit/);
  const pageMatch = lower.match(
    /(\d+)\s*(kb|kib|mb|mib|bytes?|b)\s*(?:page|pages|frame)?/
  );
  const isPagingQuery =
    /(page\s*size|page\s*table|offset\s*bits?|virtual\s*address|logical\s*address|paging)/.test(
      lower
    );

  if (!isPagingQuery || !vaMatch || !pageMatch) return null;

  const vaBits = parseInt(vaMatch[1], 10);
  if (vaBits < 12 || vaBits > 64) return null;

  const pVal = parseInt(pageMatch[1], 10);
  const pUnit = pageMatch[2];
  let pageBytes = pVal;
  if (pUnit.startsWith('k')) pageBytes = pVal * 1024;
  else if (pUnit.startsWith('m')) pageBytes = pVal * 1024 * 1024;
  if (pageBytes < 64) return null;

  const offsetBits = Math.round(Math.log2(pageBytes));
  if (Math.pow(2, offsetBits) !== pageBytes || offsetBits >= vaBits) return null;

  const vpnBits = vaBits - offsetBits;
  let pteBytes = 4;
  const pteMatch = lower.match(/(?:pte|entry)[^0-9]{0,12}(\d+)\s*(?:bytes?|b)\b/);
  if (pteMatch) {
    const parsed = parseInt(pteMatch[1], 10);
    if (parsed >= 1 && parsed <= 16) pteBytes = parsed;
  }

  const entriesPerPage = Math.max(1, Math.floor(pageBytes / pteBytes));
  const innerBits = Math.floor(Math.log2(entriesPerPage));
  const outerBits = Math.max(0, vpnBits - innerBits);

  const content = [
    `## Live Paging & Virtual Address Bit-Split Solver`,
    `**Given:** \`${vaBits}-bit\` Virtual Address, Page Size = \`${pageMatch[1]} ${pUnit.toUpperCase()}\` (\`2^${offsetBits}\` bytes), PTE Size = \`${pteBytes} bytes\`.`,
    '',
    '| Parameter | Formula | Computed Value |',
    '| --- | --- | --- |',
    `| **Page Offset Bits (d)** | \`log₂(Page Size)\` | **${offsetBits} bits** |`,
    `| **Virtual Page Number Bits (p)** | \`VA Bits − d\` | **${vpnBits} bits** |`,
    `| **Total Virtual Pages** | \`2^p\` | **2^${vpnBits}** ${vpnBits <= 30 ? `(${Math.pow(2, vpnBits).toLocaleString()})` : ''} |`,
    `| **Single-Level Page Table Size** | \`2^p × PTE\` | **${formatPower2Size(vpnBits, pteBytes)}** per process |`,
    `| **PTEs Fitting in 1 Page** | \`Page Size / PTE\` | **${entriesPerPage.toLocaleString()}** (\`2^${innerBits}\`) |`,
    `| **2-Level PT Bit Split** | \`Outer / Inner / Offset\` | **${outerBits} / ${innerBits} / ${offsetBits} bits** |`,
    '',
    '### Why Multi-Level Paging Matters Here',
    `- A flat single-level page table requires **${formatPower2Size(vpnBits, pteBytes)}** of *contiguous* RAM per process even if the process uses only a few KB of memory.`,
    `- With 2-level paging (or 4-level on x86-64), only the outer directory (**${formatPower2Size(outerBits, pteBytes)}**) and active inner tables are allocated!`,
    formatLecturesBlock(knowledge.modules, ['memory-virtual-memory']),
  ].join('\n');

  return {
    content,
    relatedTopicIds: ['memory-virtual-memory'],
    suggestedPrompts: [
      'Compute EAT: 90% TLB hit, 10ns TLB lookup, 100ns RAM access',
      'Explain Inverted Page Tables vs Multi-Level Page Tables',
      'What causes Thrashing and how does the Working Set model stop it?',
    ],
  };
}

// ============================================================
// CURATED SIGNATURE OS CONCEPT BRIEFS (HIGH-PRECISION ANSWERS)
// ============================================================

interface CuratedBrief {
  id: string;
  patterns: RegExp[];
  topicIds: TopicId[];
  content: string;
  followUps: string[];
}

const CURATED_BRIEFS: CuratedBrief[] = [
  {
    id: 'spinlock-mutex-isr',
    patterns: [
      /spinlock.*(mutex|isr|interrupt|sleep)/i,
      /(mutex|sleep|semaphore).*(isr|interrupt\s*context|top\s*half)/i,
      /\bisr\b.*(lock|mutex|spinlock|sleep)/i,
    ],
    topicIds: ['process-synchronization', 'linux-device-drivers'],
    content: [
      '## Why You CANNOT Use a Mutex (or Sleep) Inside a Linux ISR',
      '',
      'Inside a **Top-Half Interrupt Service Routine (ISR)**, the CPU is executing in **atomic interrupt context**, NOT on behalf of any schedulable `task_struct` process:',
      '',
      '- **No Process Context to Sleep:** `mutex_lock()` puts the calling task into `TASK_UNINTERRUPTIBLE` state and invokes `schedule()`. An ISR has no backing task to put on a wait queue or wake up later — calling `schedule()` in interrupt context triggers an immediate **Linux Kernel Panic (`BUG: scheduling while atomic`)**.',
      '- **Deadlock on Same CPU:** If an ISR interrupted the thread currently holding the mutex on the same CPU, blocking in the ISR would prevent that thread from ever resuming to release the lock!',
      '',
      '| Primitive | Wait Behavior | Safe in ISR (Top-Half)? | Use When |',
      '| --- | --- | --- | --- |',
      '| **Spinlock (`spin_lock_irqsave`)** | Busy-waits (spins) + disables local IRQs | **YES** (mandatory if shared with ISR) | Ultra-short critical sections (< few µs) on SMP |',
      '| **Mutex (`mutex_lock`)** | Sleeps (context switches out) | **NO (Kernel Panic!)** | Long critical sections in process context / workqueues |',
      '| **Counting Semaphore** | Sleeps when count == 0 | **NO** (`down()` sleeps; only `up()` safe) | Resource pools, signaling |',
      '',
      '```c',
      '/* Correct ISR + Process shared lock pattern in Linux Drivers */',
      'unsigned long flags;',
      'spin_lock_irqsave(&dev->lock, flags);',
      '/* Critical section: touch hardware register / ring buffer */',
      'spin_unlock_irqrestore(&dev->lock, flags);',
      '```',
      '',
      '- **Exam & Interview Gold:** If you must perform sleeping work (like `kmalloc(..., GFP_KERNEL)`, disk I/O, or `mutex_lock`), defer it from the top-half ISR to a **Workqueue** (runs in kernel thread process context), NOT a SoftIRQ/Tasklet (which still run in atomic interrupt context)!',
    ].join('\n'),
    followUps: [
      'Compare SoftIRQs, Tasklets, and Workqueues in Linux drivers',
      'Explain Priority Inversion and how Priority Inheritance fixes it',
      'Compare Mutex vs Binary Semaphore in OS interviews',
    ],
  },
  {
    id: 'ricart-bully-ring',
    patterns: [
      /ricart.*agrawala/i,
      /(bully|ring)\s*(algorithm|election)/i,
      /lamport.*vector\s*clock/i,
      /vector\s*clock.*lamport/i,
    ],
    topicIds: ['distributed-os'],
    content: [
      '## Distributed Synchronization & Election Cheat Sheet (EXAM)',
      '',
      '### 1. Lamport Scalar Clocks vs Vector Clocks',
      '- **Lamport Clock:** Single integer `L(e)`. Guarantees **one-way implication**: `a → b ⇒ L(a) < L(b)`, but the converse is **FALSE** — you CANNOT tell whether two events are causally ordered or concurrent!',
      '- **Vector Clock:** Array `VC[1..N]`. Guarantees **exact isomorphism**: `a → b ⇔ VC(a) < VC(b)` (element-wise `≤` with at least one strict `<`). If neither `VC(a) < VC(b)` nor `VC(b) < VC(a)`, then **`a ∥ b` (strictly concurrent)**.',
      '',
      '### 2. Distributed Mutual Exclusion (Ricart-Agrawala)',
      '- Requesting site sends `REQUEST(T, id)` to all `N - 1` other sites.',
      '- A receiver replies `OK` immediately if not interested or if incoming timestamp `(T, id)` is smaller; otherwise it **defers** the `OK` until leaving its CS.',
      '- **Exact Message Complexity:** **`2(N − 1)` messages per CS entry** (`N − 1` requests + `N − 1` replies), down from Lamport’s `3(N − 1)`!',
      '',
      '### 3. Leader Election: Bully vs Ring',
      '| Algorithm | Best-Case Messages | Worst-Case Messages | Trigger Condition |',
      '| --- | --- | --- | --- |',
      '| **Bully** | `O(N)` (`N − 2` COORD when 2nd-highest initiates) | **`O(N²)`** (lowest-ID node P1 initiates!) | Highest alive ID always bullies lower nodes |',
      '| **Ring** | `2N` (`N` ELECTION + `N` COORD hops) | `2N` (or `3N - 1` if concurrent initiators) | Active-list token circulates clockwise; max ID wins |',
      '',
      '*Try the **Distributed OS Lab** to click nodes to crash/recover and watch exact Bully vs Ring message counts live!*',
    ].join('\n'),
    followUps: [
      'Why does Lamport mutual exclusion take 3(N-1) messages while Ricart-Agrawala takes 2(N-1)?',
      'What happens in Bully election when a crashed highest-ID node recovers?',
      'Explain the Two-Phase Commit (2PC) blocking problem',
    ],
  },
  {
    id: 'cpu-scheduling-summary',
    patterns: [
      /convoy\s*effect/i,
      /(fcfs|sjf|srtf|round\s*robin).*(compare|formula|difference|cheat|summary|starvation)/i,
      /compare.*(fcfs|sjf|srtf|round\s*robin)/i,
    ],
    topicIds: ['cpu-scheduling'],
    content: [
      '## CPU Scheduling Exam & Interview Comparison (EXAM)',
      '',
      '### Core Timing Formulas (Memorize Cold!)',
      '```text',
      'Turnaround Time (TAT) = Completion Time (CT) − Arrival Time (AT)',
      'Waiting Time    (WT)  = Turnaround Time (TAT) − Burst Time (BT)',
      'Response Time   (RT)  = First CPU Allocation  − Arrival Time (AT)',
      'CPU Utilization (%)   = (Total Busy Time / Total Makespan) × 100',
      '```',
      '',
      '| Algorithm | Preemptive? | Starvation? | Key Strength & Exam Trap |',
      '| --- | --- | --- | --- |',
      '| **FCFS** | No | No | Simple, but suffers from **Convoy Effect** (short jobs stuck behind one huge CPU-bound job). |',
      '| **SJF** | No | **Yes** | Provably optimal Avg WT among *non-preemptive* schedulers; requires predicting burst via exponential averaging `τ_{n+1} = α·t_n + (1−α)·τ_n`. |',
      '| **SRTF** | Yes | **Yes** | Provably **minimum Avg WT overall**; can starve long jobs under steady arrival of short jobs. |',
      '| **Priority** | Both | **Yes** | Starvation fixed by **Aging** (gradually raising priority of waiting jobs); beware **Priority Inversion**. |',
      '| **Round Robin** | Yes (Quantum `q`) | No | Best interactive response time. If `q → ∞`, degenerates to FCFS; if `q → 0`, context-switch thrashing! |',
      '',
      '- **EXAM Exam Rule for Round Robin Ties:** When a process finishes its time slice at `t` AND a new process arrives at `t`, the **newly arrived process enters the Ready Queue BEFORE the preempted process** is re-appended to the tail!',
    ].join('\n'),
    followUps: [
      'Explain Linux CFS (Completely Fair Scheduler) and vruntime with Red-Black Trees',
      'How does Priority Inheritance solve Priority Inversion (Mars Pathfinder bug)?',
      'Explain Multi-Level Feedback Queue (MLFQ) scheduling rules',
    ],
  },
  {
    id: 'deadlock-banker-summary',
    patterns: [
      /banker'?s?\s*algorithm/i,
      /unsafe\s*(?:state)?.*deadlock/i,
      /coffman\s*conditions/i,
      /deadlock.*(prevention|avoidance|detection|ostrich)/i,
    ],
    topicIds: ['deadlocks'],
    content: [
      '## Deadlocks & Banker’s Algorithm Mastery Guide',
      '',
      '### 1. The 4 Necessary Coffman Conditions (ALL 4 Must Hold)',
      '1. **Mutual Exclusion** — At least one non-shareable resource.',
      '2. **Hold and Wait** — Holding ≥1 resource while waiting for another.',
      '3. **No Preemption** — Resources can only be voluntarily released.',
      '4. **Circular Wait** — Closed cycle `P0 → P1 → ... → Pn → P0` (prevented in practice by **strict lock ordering**!).',
      '',
      '### 2. Unsafe State ≠ Deadlock (Top Viva Trap!)',
      '- **Safe State:** Guaranteed at least one sequence `<P_i1, ..., P_in>` where every process can finish even if all request their full `Max` claim. **No deadlock can happen.**',
      '- **Unsafe State:** No guaranteed safe sequence exists — deadlock is *possible* if processes ask for their max claim, though they *might* finish if they release resources early. Every deadlocked state is unsafe, but **not every unsafe state is deadlocked**.',
      '',
      '### 3. Banker’s Algorithm Formulas & Complexity',
      '- **Need Matrix:** `Need[i][j] = Max[i][j] − Allocation[i][j]`',
      '- **Safety Algorithm:** Repeatedly pick unfinished `Pi` with `Need[i] ≤ Work`, update `Work += Allocation[i]`. Complexity: **`O(m · n²)`** (`m` resource types, `n` processes).',
      '- **Resource-Request (`Request_i`):**',
      '  1. Verify `Request_i ≤ Need_i` (else error: exceeded max claim).',
      '  2. Verify `Request_i ≤ Available` (else wait).',
      '  3. Pretend to allocate (`Available -= Req`, `Alloc += Req`, `Need -= Req`) and run **Safety Algorithm**. Commit only if safe; otherwise rollback!',
    ].join('\n'),
    followUps: [
      'Why do real OSes like Linux & Windows use the Ostrich Algorithm instead of Banker’s?',
      'How does a Resource Allocation Graph (RAG) detect deadlock for single vs multi-instance resources?',
      'How does strict global lock ordering break Circular Wait?',
    ],
  },
];

// ============================================================
// CONTEXTUAL TOPIC INTENT HANDLER ("explain this", "formulas", "exam tips")
// ============================================================

function tryContextualTopicAnswer(
  query: string,
  knowledge: AgentKnowledgeBase,
  context: AgentContext
): BuiltInAgentReply | null {
  if (!context.activeTopicId) return null;
  const activeMod = knowledge.modules.find((m) => m.id === context.activeTopicId);
  if (!activeMod) return null;

  const lower = query.toLowerCase().trim();
  const isContextualAsk =
    /^(explain\s+this|summarize(\s+this)?|summary|overview|key\s+formulas?|formulas?|exam\s+tips?|interview\s+(traps?|questions?)|important\s+questions?|what\s+should\s+i\s+study|give\s+me\s+(an?\s+)?exam\s+tip|cheat\s*sheet)/.test(
      lower
    ) ||
    (lower.length < 48 &&
      /\b(this\s+(topic|module|chapter|unit)|here|current\s+topic)\b/.test(lower));

  if (!isContextualAsk) return null;

  const modInterviews = knowledge.interviewQuestions.filter(
    (q) => q.topicId === activeMod.id
  );
  const modExams = knowledge.examQuestions.filter(
    (q) => q.topicId === activeMod.id
  );

  const wantsFormulas = /formula|math|equation/.test(lower);
  const wantsInterview = /interview|trap|company/.test(lower);
  const wantsExam = /exam|mid-?sem|end-?sem|rubric|tip/.test(lower);

  const lines: string[] = [
    `## Module ${activeMod.moduleNumber}: ${activeMod.title}`,
    activeMod.overview,
    '',
  ];

  if (wantsFormulas) {
    lines.push('### Key Formulas & Equations');
    const withFormulas = activeMod.sections.filter((s) => s.formula);
    if (withFormulas.length > 0) {
      for (const sec of withFormulas) {
        lines.push(`- **${sec.heading}:** \`${sec.formula}\``);
      }
    } else {
      lines.push(
        'This module is primarily conceptual/architectural — here are the core takeaways:'
      );
      for (const sec of activeMod.sections.slice(0, 4)) {
        lines.push(`- **${sec.heading}:** ${sec.summary}`);
      }
    }
  } else if (wantsInterview && modInterviews.length > 0) {
    lines.push('### Top Interview Questions & Traps for This Module');
    for (const iq of modInterviews.slice(0, 3)) {
      lines.push(
        `- **Q (${iq.difficulty} · ${iq.companies.slice(0, 3).join(', ')}):** ${iq.question}`,
        `  - *Follow-up Trap:* ${iq.followUpTrap}`
      );
    }
  } else if (wantsExam) {
    lines.push('### High-Yield Exam Tips & Past Question Patterns');
    for (const sec of activeMod.sections) {
      if (sec.examTip) {
        lines.push(`- **${sec.heading}:** ${sec.examTip}`);
      }
    }
    if (modExams.length > 0) {
      lines.push('', '### Likely College Exam Questions');
      for (const eq of modExams.slice(0, 3)) {
        lines.push(
          `- **[${eq.examType} · ${eq.marks}M · ${eq.questionStyle}]** ${eq.question}`
        );
      }
    }
  } else {
    lines.push('### Core Sections at a Glance');
    for (const sec of activeMod.sections) {
      lines.push(`- **${sec.heading}:** ${sec.summary}`);
      if (sec.formula) lines.push(`  - *Formula:* \`${sec.formula}\``);
      if (sec.examTip) lines.push(`  - *Exam Tip:* ${sec.examTip}`);
    }
  }

  lines.push(formatLecturesBlock(knowledge.modules, [activeMod.id]));

  return {
    content: lines.join('\n'),
    relatedTopicIds: [activeMod.id],
    suggestedPrompts: [
      `What are the top interview traps in ${activeMod.shortTitle}?`,
      `Give me the key exam tips for ${activeMod.shortTitle}`,
      `Show me a tough college exam question on ${activeMod.shortTitle}`,
    ],
  };
}

// ============================================================
// WEIGHTED MULTI-TOKEN KNOWLEDGE RETRIEVER
// ============================================================

interface ScoredItem<T> {
  item: T;
  topicId: TopicId;
  score: number;
}

function scoreText(
  tokens: string[],
  rawLowerQuery: string,
  text: string,
  weight: number
): number {
  if (!text) return 0;
  const hay = text.toLowerCase();
  let score = 0;

  if (rawLowerQuery.length >= 4 && hay.includes(rawLowerQuery)) {
    score += 12 * weight;
  }

  for (const tok of tokens) {
    if (hay.includes(tok)) {
      const bonus = HIGH_SIGNAL_TERMS.has(tok) ? 2.8 : 1.0;
      // Whole-word match earns extra precision
      const wordRe = new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
      score += (wordRe.test(hay) ? 2.2 : 1.0) * bonus * weight;
    }
  }
  return score;
}

function tryLookupLecture(
  query: string,
  knowledge: AgentKnowledgeBase
): BuiltInAgentReply | null {
  const m = query.match(/\b(?:lecture|lec|lesson|video)\s*#?\s*0*(\d{1,3})\b/i);
  if (!m) return null;
  const lecNum = parseInt(m[1], 10);
  if (!Number.isFinite(lecNum) || lecNum < 1 || lecNum > 111) return null;

  for (const mod of knowledge.modules) {
    const lec = mod.lectures.find((l) => l.courseLecNumber === lecNum);
    if (!lec) continue;

    // Pick the most relevant deep-dive sections from the parent module
    const lecTokens = tokenize(
      `${lec.title} ${(lec.coveredSubtopics ?? []).join(' ')} ${lec.summary}`
    );
    const rankedSecs = mod.sections
      .map((sec) => ({
        sec,
        score:
          scoreText(lecTokens, lec.title.toLowerCase(), sec.heading, 3.0) +
          scoreText(lecTokens, lec.title.toLowerCase(), sec.summary, 1.5) +
          scoreText(lecTokens, lec.title.toLowerCase(), sec.keyPoints.join(' '), 1.2),
      }))
      .sort((a, b) => b.score - a.score);

    const topSec = rankedSecs[0]?.sec ?? mod.sections[0];
    const lines: string[] = [
      `## Summary: ${lec.title}`,
      `**Module ${String(mod.moduleNumber).padStart(2, '0')}:** ${mod.title} · **Educator:** ${lec.channel} · **Duration:** ${lec.duration}`,
      '',
      lec.summary,
      '',
    ];

    if (lec.coveredSubtopics && lec.coveredSubtopics.length > 0) {
      lines.push(`**Syllabus Subtopics Covered:** ${lec.coveredSubtopics.join(' · ')}`, '');
    }

    if (lec.keyTakeaways.length > 0) {
      lines.push('### Key Takeaways');
      for (const tk of lec.keyTakeaways) {
        lines.push(`- ${tk}`);
      }
      lines.push('');
    }

    if (topSec) {
      lines.push(`### Deep-Dive Concept Notes (${topSec.heading})`);
      lines.push(topSec.summary);
      for (const kp of topSec.keyPoints.slice(0, 4)) {
        lines.push(`- ${kp}`);
      }
      if (topSec.formula) {
        lines.push('', `**Key Formula:** \`${topSec.formula}\``);
      }
      if (topSec.examTip) {
        lines.push('', `> **Exam Tip:** ${topSec.examTip}`);
      }
    }

    lines.push(
      '',
      `**Watch Lecture:** [${lec.title}](${lec.url})`
    );

    const nextNum = lecNum < 111 ? lecNum + 1 : 1;
    return {
      content: lines.join('\n'),
      relatedTopicIds: [mod.id],
      suggestedPrompts: [
        `Give summary of Lecture ${nextNum}`,
        `Key exam tips for ${mod.shortTitle}`,
        `Top interview traps in ${mod.shortTitle}`,
      ],
    };
  }
  return null;
}

export function generateBuiltInAgentReply(
  query: string,
  knowledge: AgentKnowledgeBase,
  context: AgentContext
): BuiltInAgentReply {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      content:
        'Ask me any Operating Systems (EXAM) concept, lecture summary (e.g. "Summary of Lecture 1"), numerical problem (TLB EAT, Page Replacement, `fork()` trees, Virtual Address bit-splits), Linux kernel question, or exam/interview trap!',
      relatedTopicIds: context.activeTopicId ? [context.activeTopicId] : [],
      suggestedPrompts: [
        'Give summary of Lecture 1',
        'Compute EAT: 92% TLB hit, 10ns TLB, 100ns memory access',
        'Trace FIFO, LRU, Optimal for 7 0 1 2 0 3 0 4 with 3 frames',
      ],
    };
  }

  // 0. Direct Lecture # Lookup ("summary of lecture 1", "explain lec 45")
  const lecLookup = tryLookupLecture(trimmed, knowledge);
  if (lecLookup) return lecLookup;

  // 1. Live Numerical & Analytical Solvers (highest accuracy!)
  const eatSolved = trySolveEat(trimmed, knowledge);
  if (eatSolved) return eatSolved;

  const pageSolved = trySolvePageReplacement(trimmed, knowledge);
  if (pageSolved) return pageSolved;

  const forkSolved = trySolveFork(trimmed, knowledge);
  if (forkSolved) return forkSolved;

  const pagingBitsSolved = trySolvePagingBits(trimmed, knowledge);
  if (pagingBitsSolved) return pagingBitsSolved;

  // 2. Contextual Active-Topic Shortcuts ("explain this", "key formulas", "exam tips")
  const contextualReply = tryContextualTopicAnswer(trimmed, knowledge, context);
  if (contextualReply) return contextualReply;

  // 3. Curated Signature OS Concept Briefs
  for (const brief of CURATED_BRIEFS) {
    if (brief.patterns.some((re) => re.test(trimmed))) {
      const lectureBlock = formatLecturesBlock(knowledge.modules, brief.topicIds);
      return {
        content: brief.content + lectureBlock,
        relatedTopicIds: brief.topicIds,
        suggestedPrompts: brief.followUps,
      };
    }
  }

  // 4. Deep Weighted Multi-Token Retrieval Across Full EXAM Knowledge Graph
  const tokens = tokenize(trimmed);
  const lowerQuery = trimmed.toLowerCase();
  const activeBoostId = context.activeTopicId;

  const scoredSections: ScoredItem<{
    module: OsTopicModule;
    section: OsTopicModule['sections'][number];
  }>[] = [];

  for (const mod of knowledge.modules) {
    const modBase =
      scoreText(tokens, lowerQuery, mod.title, 2.2) +
      scoreText(tokens, lowerQuery, mod.syllabusCoverage.join(' '), 1.6) +
      scoreText(tokens, lowerQuery, mod.overview, 1.0) +
      (mod.id === activeBoostId ? 2.5 : 0);

    for (const sec of mod.sections) {
      const sScore =
        modBase * 0.4 +
        scoreText(tokens, lowerQuery, sec.heading, 3.0) +
        scoreText(tokens, lowerQuery, sec.summary, 1.8) +
        scoreText(tokens, lowerQuery, sec.keyPoints.join(' '), 1.5) +
        scoreText(tokens, lowerQuery, sec.formula ?? '', 1.6) +
        scoreText(tokens, lowerQuery, sec.examTip ?? '', 1.4) +
        scoreText(tokens, lowerQuery, sec.codeSnippet?.code ?? '', 1.0);
      if (sScore > 2.8) {
        scoredSections.push({
          item: { module: mod, section: sec },
          topicId: mod.id,
          score: sScore,
        });
      }
    }
  }

  const scoredInterviews: ScoredItem<InterviewQuestion>[] = [];
  for (const iq of knowledge.interviewQuestions) {
    const s =
      scoreText(tokens, lowerQuery, iq.question, 3.0) +
      scoreText(tokens, lowerQuery, iq.answer, 1.4) +
      scoreText(tokens, lowerQuery, iq.followUpTrap, 1.4) +
      (iq.topicId === activeBoostId ? 1.5 : 0);
    if (s > 3.5) {
      scoredInterviews.push({ item: iq, topicId: iq.topicId, score: s });
    }
  }

  const scoredExams: ScoredItem<CollegeExamQuestion>[] = [];
  for (const eq of knowledge.examQuestions) {
    const s =
      scoreText(tokens, lowerQuery, eq.question, 2.8) +
      scoreText(tokens, lowerQuery, eq.solution, 1.3) +
      scoreText(tokens, lowerQuery, eq.markingRubric.join(' '), 1.2) +
      (eq.topicId === activeBoostId ? 1.5 : 0);
    if (s > 3.5) {
      scoredExams.push({ item: eq, topicId: eq.topicId, score: s });
    }
  }

  const scoredPractice: ScoredItem<{ setTitle: string; problem: PracticeProblem }>[] = [];
  for (const ps of knowledge.practiceSets) {
    for (const prob of ps.problems) {
      const s =
        scoreText(tokens, lowerQuery, prob.prompt, 2.5) +
        scoreText(tokens, lowerQuery, prob.keyTakeaway, 1.5) +
        (prob.topicId === activeBoostId ? 1.0 : 0);
      if (s > 4.0) {
        scoredPractice.push({
          item: { setTitle: ps.title, problem: prob },
          topicId: prob.topicId,
          score: s,
        });
      }
    }
  }

  scoredSections.sort((a, b) => b.score - a.score);
  scoredInterviews.sort((a, b) => b.score - a.score);
  scoredExams.sort((a, b) => b.score - a.score);
  scoredPractice.sort((a, b) => b.score - a.score);

  const topSections = scoredSections.slice(0, 2);
  const topInterview = scoredInterviews[0];
  const topExam = scoredExams[0];
  const topPractice = scoredPractice[0];

  const topicScores = new Map<TopicId, number>();
  const addTopicScore = (id: TopicId, sc: number) =>
    topicScores.set(id, (topicScores.get(id) ?? 0) + sc);
  topSections.forEach((x) => addTopicScore(x.topicId, x.score));
  if (topInterview) addTopicScore(topInterview.topicId, topInterview.score * 0.8);
  if (topExam) addTopicScore(topExam.topicId, topExam.score * 0.8);

  const relatedTopicIds = Array.from(topicScores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)
    .slice(0, 3);

  // Graceful fallback if query didn't strongly match any OS topic
  if (topSections.length === 0 && !topInterview && !topExam) {
    const fallbackTopics = context.activeTopicId
      ? [context.activeTopicId]
      : (['cpu-scheduling', 'memory-virtual-memory', 'deadlocks'] as TopicId[]);

    return {
      content: [
        '## OS Tutor — Ready to Help with EXAM!',
        `I didn’t find a direct syllabus match for **"${trimmed}"**, so here are the quickest ways to get an exact worked answer:`,
        '',
        '- **Live Numerical Solvers:** Paste a TLB EAT problem, a Page Replacement reference string (e.g. `7 0 1 2 0 3 0 4 with 3 frames`), a `fork()` count puzzle, or a `32-bit 4KB` paging size question.',
        '- **Deep OS Concepts:** Ask about *SRTF vs RR*, *Banker’s Algorithm*, *Belady’s Anomaly*, *Spinlock vs Mutex in ISR*, *Lamport vs Vector Clocks*, *Bully vs Ring*, *Linux `file_operations`*, or *Android Binder IPC*.',
        '- **Need Free-Form Deep Reasoning?** Toggle **Live Gemini 2.5 Flash** in the settings gear above with your API key.',
      ].join('\n'),
      relatedTopicIds: fallbackTopics,
      suggestedPrompts: [
        'Compute EAT: 92% TLB hit, 10ns TLB, 100ns memory access',
        'Trace FIFO, LRU, Optimal for 7 0 1 2 0 3 0 4 with 3 frames',
        'Compare Banker’s Algorithm, Deadlock Prevention, and Ostrich Algorithm',
      ],
    };
  }

  // Build crisp structured Markdown answer
  const out: string[] = [];

  if (topSections.length > 0) {
    const primary = topSections[0].item;
    out.push(
      `## ${primary.section.heading}`,
      `*From Module ${primary.module.moduleNumber}: ${primary.module.title}*`,
      '',
      primary.section.summary,
      ''
    );

    if (primary.section.keyPoints.length > 0) {
      out.push('### Key Concepts');
      for (const kp of primary.section.keyPoints.slice(0, 5)) {
        out.push(`- ${kp}`);
      }
    }

    if (primary.section.formula) {
      out.push('', `**Key Formula:** \`${primary.section.formula}\``);
    }

    if (primary.section.codeSnippet) {
      out.push(
        '',
        `### ${primary.section.codeSnippet.title}`,
        `\`\`\`${primary.section.codeSnippet.language}`,
        primary.section.codeSnippet.code.trim(),
        '```'
      );
    }

    if (primary.section.examTip) {
      out.push('', `> **EXAM / EXAM Exam Tip:** ${primary.section.examTip}`);
    }

    if (
      topSections.length > 1 &&
      topSections[1].score >= topSections[0].score * 0.65
    ) {
      const sec2 = topSections[1].item;
      out.push(
        '',
        `### Related Concept: ${sec2.section.heading}`,
        sec2.section.summary
      );
      if (sec2.section.formula) {
        out.push(`- **Formula:** \`${sec2.section.formula}\``);
      }
      if (sec2.section.examTip) {
        out.push(`- **Exam Tip:** ${sec2.section.examTip}`);
      }
    }
  }

  if (topInterview && topInterview.score >= 5.5) {
    const iq = topInterview.item;
    out.push(
      '',
      `### Interview Angle (${iq.difficulty} · ${iq.companies.slice(0, 3).join(', ')})`,
      `**Q:** ${iq.question}`,
      '',
      iq.answer,
      '',
      `> **Follow-up Trap:** ${iq.followUpTrap}`
    );
  }

  if (topExam && topExam.score >= 5.5) {
    const eq = topExam.item;
    out.push(
      '',
      `### Exam Question Match (${eq.examType} · ${eq.marks} Marks)`,
      `**Q:** ${eq.question}`,
      `- **Key Marking Points:** ${eq.markingRubric.slice(0, 3).join(' · ')}`
    );
  } else if (topPractice && topPractice.score >= 6.5) {
    const { setTitle, problem } = topPractice.item;
    out.push(
      '',
      `### Practice Problem Spotlight (${setTitle} · Q${problem.number})`,
      `- **Takeaway:** ${problem.keyTakeaway}`
    );
  }

  if (relatedTopicIds.length > 0) {
    out.push(formatLecturesBlock(knowledge.modules, relatedTopicIds));
  }

  // Build smart contextual follow-up prompts
  const primaryMod = knowledge.modules.find((m) => m.id === relatedTopicIds[0]);
  const suggestedPrompts: string[] = [];
  if (primaryMod) {
    suggestedPrompts.push(
      `What are the top interview traps in ${primaryMod.shortTitle}?`,
      `Give me the key exam tips for ${primaryMod.shortTitle}`
    );
  }
  if (relatedTopicIds.includes('memory-virtual-memory')) {
    suggestedPrompts.push(
      'Compute EAT: 95% TLB hit, 10ns TLB, 100ns RAM access'
    );
  } else if (relatedTopicIds.includes('cpu-scheduling')) {
    suggestedPrompts.push('Compare FCFS, SJF, SRTF, Priority, and Round Robin');
  } else if (relatedTopicIds.includes('distributed-os')) {
    suggestedPrompts.push(
      'Compare Bully vs Ring election and Lamport vs Vector Clocks'
    );
  } else if (relatedTopicIds.includes('linux-device-drivers')) {
    suggestedPrompts.push("Why can't we use mutex inside a Linux ISR?");
  } else {
    suggestedPrompts.push('Trace fork() && fork() || fork() step-by-step');
  }

  return {
    content: out.join('\n'),
    relatedTopicIds,
    suggestedPrompts: suggestedPrompts.slice(0, 3),
  };
}

// ============================================================
// LIVE GEMINI API INTEGRATION (GEMINI 3.5 FLASH-LITE + FALLBACK)
// ============================================================

const PREFERRED_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
];

async function discoverFallbackGeminiModel(cleanKey: string): Promise<string | null> {
  try {
    const listRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`
    );
    if (!listRes.ok) return null;
    const json = (await listRes.json()) as {
      models?: Array<{
        name?: string;
        supportedGenerationMethods?: string[];
      }>;
    };
    const candidates = (json.models ?? [])
      .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m) => (m.name ?? '').replace(/^models\//, ''))
      .filter((name) => name.includes('gemini') && name.includes('flash'));

    // Prefer newest flash-lite / flash model
    candidates.sort((a, b) => b.localeCompare(a));
    return candidates[0] ?? null;
  } catch {
    return null;
  }
}

export async function generateGeminiAgentReply(
  apiKey: string,
  query: string,
  history: AgentMessage[],
  knowledgeSummary: string,
  context: AgentContext
): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error(
      'Missing Gemini API key. Open settings to add your key or switch back to Built-in OS Expert Mode.'
    );
  }

  const systemInstruction = [
    'You are the EXAM Operating Systems Mastery Tutor for students preparing for university mid-sem/end-sem exams, GATE, and top systems-engineering interviews.',
    'Be crisp, mathematically rigorous, and practical. Show formulas, worked numerical steps, C/Linux kernel snippets, and exam/interview traps in clean GitHub-flavored Markdown.',
    `Active student context: view="${context.activeView}"${
      context.activeTopicTitle ? `, activeTopic="${context.activeTopicTitle}"` : ''
    }${
      context.activeQuestionPrompt
        ? `, activeQuestion="${context.activeQuestionPrompt}"`
        : ''
    }.`,
    'Course knowledge grounding summary (includes EZCSE Lecture 1–111 titles & syllabus modules):',
    knowledgeSummary.slice(0, 12000),
  ].join('\n');

  const contents = [
    ...history.slice(-8).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    {
      role: 'user',
      parts: [{ text: query }],
    },
  ];

  const payload = JSON.stringify({
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 1600,
    },
  });

  const modelsToTry = [...PREFERRED_GEMINI_MODELS];
  let lastError = 'Unknown Gemini API error';

  for (let i = 0; i < modelsToTry.length; i++) {
    const modelName = modelsToTry[i];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
      cleanKey
    )}`;

    let res: Response;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
    } catch {
      throw new Error(
        'Network error contacting Gemini API. Check your internet connection or switch to Built-in OS Expert Mode (works 100% offline!).'
      );
    }

    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim();

      if (!text) {
        throw new Error(
          'Gemini returned an empty response. Try rephrasing your question or switch to Built-in OS Expert Mode.'
        );
      }
      return text;
    }

    let errDetail = `HTTP ${res.status}`;
    try {
      const errJson = (await res.json()) as {
        error?: { message?: string };
      };
      if (errJson?.error?.message) errDetail = errJson.error.message;
    } catch {
      // ignore JSON parse failure
    }
    lastError = errDetail;

    const isModelUnavailable =
      res.status === 404 ||
      /no longer available|not found|not supported for generateContent|deprecated/i.test(errDetail);

    if (isModelUnavailable) {
      // If we're at the end of hardcoded models, dynamically discover one from the user's API key
      if (i === modelsToTry.length - 1) {
        const discovered = await discoverFallbackGeminiModel(cleanKey);
        if (discovered && !modelsToTry.includes(discovered)) {
          modelsToTry.push(discovered);
        }
      }
      continue;
    }

    if (res.status === 401 || res.status === 403 || (res.status === 400 && /API key/i.test(errDetail))) {
      throw new Error(
        `Invalid or unauthorized Gemini API key (${errDetail}). Verify your key in settings or switch to Built-in OS Expert Mode.`
      );
    }
    if (res.status === 429) {
      throw new Error(
        `Gemini API rate limit reached (${errDetail}). Wait a moment or use Built-in OS Expert Mode.`
      );
    }
    throw new Error(`Gemini API request failed: ${errDetail}`);
  }

  throw new Error(`Gemini API request failed: ${lastError}`);
}
