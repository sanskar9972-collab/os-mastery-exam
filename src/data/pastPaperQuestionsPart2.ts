import type { ExamPaperQuestion } from '../types/os';

export const PAST_PAPER_QUESTIONS_PART_2: Record<string, ExamPaperQuestion[]> = {
  // =========================================================================
  // 5. EXAM TIMED QUIZ 2 (APR 2025) — 10 MARKS, 8 EXAM-READY QUESTIONS
  // =========================================================================
  'paper-quiz2-apr-2025': [
    {
      id: 'qz2-q1',
      qNumber: 'Q1',
      marks: 2,
      topicId: 'memory-virtual-memory',
      question:
        'In a paged virtual memory system, which of the following are hardware MMU responsibilities versus OS kernel responsibilities: (i) VA → PA translation, (ii) trapping on an invalid page table entry, (iii) trapping on a write to a read-only page, (iv) allocating new page frames and page tables? Also identify which C library functions (`malloc`, `exit`, `sleep`, `strlen`) always invoke a system call.',
      hint1:
        'The MMU is pure hardware — it translates addresses and raises traps on faults, but it NEVER runs memory-allocation policies or allocates frames!',
      hint2:
        '`malloc()` often serves small requests from an already-mapped user-space heap without a syscall, whereas `exit()` and `sleep()` must enter the kernel.',
      solution: `**1. MMU vs OS Kernel Responsibilities:**
- **MMU (Hardware):** (i) VA → PA translation via TLB/page-table walker, (ii) raising a Page Fault trap on invalid PTE, (iii) raising a Protection Fault trap on writing a read-only page.
- **OS Kernel (Software):** (iv) Allocating physical frames, loading pages from disk, and creating/updating page tables.

**2. C Library Functions Always Invoking a Syscall:**
- **\`exit()\`** (calls \`_exit\`/\`exit_group\`) and **\`sleep()\`** (calls \`nanosleep\`/\`clock_nanosleep\`) **always** invoke system calls.
- \`strlen()\` runs purely in user space; \`malloc()\` only calls \`brk()\`/\`mmap()\` when the user-space heap free list runs low.`,
    },
    {
      id: 'qz2-q2',
      qNumber: 'Q2',
      marks: 2,
      topicId: 'memory-virtual-memory',
      question:
        'A computer has a 64-bit virtual address space, 48-bit physical address space, **4-byte word-addressable** memory, 8 KB page size, and a 128-entry TLB. Calculate the maximum number of distinct virtual addresses that can be translated without a single TLB miss.',
      hint1:
        'Careful! Memory is **4-byte word-addressable** (not byte-addressable!), so first find how many words (distinct virtual addresses) fit inside one 8 KB page.',
      hint2:
        'Words per page = `8 KB / 4 B = 8192 / 4 = 2048 = 2^11`. Multiply by the 128 TLB entries (`2^7`)!',
      solution: `**Step-by-Step TLB Reach Calculation:**
1. **Page Size:** \`8 KB = 8 × 1024 = 8,192 bytes\`
2. **Word Size:** \`4 bytes\` (each virtual address identifies one 4-byte word)
3. **Distinct Virtual Addresses per Page:**
   \`\`\`text
   Addresses per page = 8,192 B / 4 B = 2,048 = 2^11
   \`\`\`
4. **Maximum Distinct Addresses Covered by 128-Entry TLB:**
   \`\`\`text
   TLB Reach = 128 × 2,048 = 2^7 × 2^11 = 2^18 = 256 × 2^10 (262,144 addresses)
   \`\`\`
*(Classic trap: forgetting word-addressability gives 1024 × 2^10, which is 4× too large!)*`,
    },
    {
      id: 'qz2-q3',
      qNumber: 'Q3',
      marks: 1,
      topicId: 'os-overview-interrupts',
      question:
        'How many times is `"Operating Systems"` printed when the following C code executes with `x = 3` (assuming all `fork()` calls succeed and output is flushed)?',
      givenData: `int x = 3;
while (x > 0) {
    fork();
    printf("Operating Systems\\n");
    wait(NULL);
    x--;
}`,
      hint1:
        'Count how many processes execute `printf()` in iteration 1 (`x=3`), iteration 2 (`x=2`), and iteration 3 (`x=1`) separately!',
      hint2:
        'Iteration 1: 1 process forks → 2 processes print. Iteration 2: those 2 fork → 4 print. Iteration 3: those 4 fork → 8 print!',
      solution: `**Iteration-by-Iteration Count:**
- **Iteration 1 (\`x = 3\`):** 1 process executes \`fork()\` → **2** processes print.
- **Iteration 2 (\`x = 2\`):** All 2 processes execute \`fork()\` → **4** processes print.
- **Iteration 3 (\`x = 1\`):** All 4 processes execute \`fork()\` → **8** processes print.
- **\`x = 0\`:** Loop terminates.

**Total Prints:** \`2 + 4 + 8 = 14\` times (general formula: \`2^(x+1) − 2\`).`,
    },
    {
      id: 'qz2-q4',
      qNumber: 'Q4',
      marks: 1,
      topicId: 'memory-virtual-memory',
      question:
        'Fixed memory partitions of sizes `100 KB, 500 KB, 200 KB, 300 KB, 600 KB` (in order) receive processes of sizes `212 KB, 417 KB, 112 KB, 426 KB` (or `150 KB, 300 KB` after prior allocations) under Best-Fit allocation. Explain how Best-Fit selects partitions and why a process can remain unallocated despite sufficient total free memory.',
      hint1:
        'Best-Fit scans all free partitions and picks the SMALLEST partition whose size is ≥ the requested process size.',
      hint2:
        'Show how leaving tiny leftover fragments (external fragmentation across fixed/variable holes) can prevent a larger later process from fitting.',
      solution: `**Best-Fit Allocation Trace (\`100, 500, 200, 300, 600 KB\`):**
- \`212 KB\` → fits in **300 KB** (smallest ≥ 212; leaves 88 KB internal hole)
- \`417 KB\` → fits in **500 KB** (smallest ≥ 417; leaves 83 KB)
- \`112 KB\` → fits in **200 KB** (smallest ≥ 112; leaves 88 KB)
- \`426 KB\` → fits in **600 KB** (smallest ≥ 426; leaves 174 KB)
- Only **100 KB** partition remains free — any subsequent **150 KB** or **300 KB** process cannot be allocated even though total unused memory across fragments exceeds 500 KB!

**Key Insight:** Best-Fit minimizes immediate leftover size per allocation, which ironically produces **many tiny unusable holes** (severe external fragmentation in variable partitioning, internal fragmentation in fixed partitioning).`,
    },
    {
      id: 'qz2-q5',
      qNumber: 'Q5',
      marks: 1,
      topicId: 'deadlocks',
      question:
        'A system has 5 processes sharing 10 identical instances of a single resource type. Each process has the same maximum resource need `P`. What is the minimum value of `P` for which a deadlock is possible?',
      hint1:
        'Deadlock is IMPOSSIBLE if `5 × (P − 1) + 1 ≤ 10`, i.e., even if all 5 processes hold `(P − 1)` instances, at least 1 instance remains free.',
      hint2:
        'Find the smallest integer `P` that breaks the deadlock-free inequality `5(P − 1) < 10`.',
      solution: `**Pigeonhole Principle for Deadlock Freedom:**
- Deadlock is guaranteed impossible iff \`n · (P − 1) + 1 ≤ R\`, i.e., \`n · (P − 1) < R\`.
- Substitute \`n = 5\`, \`R = 10\`:
  - Try \`P = 2\`: \`5 × (2 − 1) = 5 < 10\` → **Always deadlock-free** (5 free instances remain!).
  - Try \`P = 3\`: \`5 × (3 − 1) = 10 ≥ 10\` → **Deadlock possible!** (Each of the 5 processes can hold 2 instances → 0 free → all 5 wait forever for their 3rd instance.)

**Minimum \`P\` for Deadlock = \`3\`**.`,
    },
    {
      id: 'qz2-q6',
      qNumber: 'Q6',
      marks: 1,
      topicId: 'memory-virtual-memory',
      question:
        'Count the exact number of page faults under LRU page replacement with 3 initially empty frames for the reference string `1, 2, 1, 3, 4, 4, 1, 3`.',
      hint1:
        'Track the LRU → MRU recency order on EVERY reference — including hits (page 1 at pos 3 moves to MRU!).',
      hint2:
        'When page 4 arrives at pos 5, the recency order is `[2, 1, 3]`, so page `2` is evicted — notice every remaining reference (`4, 1, 3`) is then already in memory!',
      solution: `**Step-by-Step LRU Trace (3 Frames):**
\`\`\`text
1: [1]         → MISS (1)
2: [1, 2]      → MISS (2)
1: [2, 1]      → HIT  (1 becomes MRU)
3: [2, 1, 3]   → MISS (3)
4: [1, 3, 4]   → MISS (4) — evicts LRU page 2
4: [1, 3, 4]   → HIT
1: [3, 4, 1]   → HIT
3: [4, 1, 3]   → HIT
\`\`\`
**Total Page Faults = 4** (and 4 Hits → 50% Hit Ratio).`,
    },
    {
      id: 'qz2-q7',
      qNumber: 'Q7',
      marks: 1,
      topicId: 'memory-virtual-memory',
      question:
        'A virtual memory system supports `128K` pages, each of size `4 KB` (byte-addressable). How many bits are required in a virtual address?',
      hint1:
        'Express both number of pages and page size as powers of 2: `128K = 2^7 × 2^10`, `4K = 2^2 × 2^10`.',
      hint2:
        'Virtual Address Bits = Page Number bits + Page Offset bits.',
      solution: `**Bit Split Calculation:**
- Number of pages = \`128K = 2^7 × 2^10 = 2^17\` → **17 bits** for Page Number (\`p\`).
- Page size = \`4 KB = 2^2 × 2^10 = 2^12\` bytes → **12 bits** for Page Offset (\`d\`).
- **Total Virtual Address Width = \`17 + 12 = 29 bits\`**.`,
    },
    {
      id: 'qz2-q8',
      qNumber: 'Q8',
      marks: 1,
      topicId: 'memory-virtual-memory',
      question:
        'Calculate the Effective Memory Access Time (EAT) for a paged system with a 70% TLB hit ratio, 30 ns TLB access time, and 90 ns main memory access time. Also state when a cycle in a Resource Allocation Graph (RAG) does vs does not imply deadlock.',
      hint1:
        'EAT = α · (t_TLB + t_mem) + (1 − α) · (t_TLB + 2 · t_mem).',
      hint2:
        'For RAG: a cycle is BOTH necessary and sufficient for deadlock if every resource has 1 instance, but only necessary (NOT sufficient) when multi-instance resources exist.',
      solution: `**1. Effective Access Time (EAT):**
- TLB Hit (70%): \`30 + 90 = 120 ns\`
- TLB Miss (30%): \`30 + 2 × 90 = 210 ns\`
\`\`\`text
EAT = 0.70 × 120 + 0.30 × 210 = 84 + 63 = 147 ns
\`\`\`

**2. Cycle in RAG vs Deadlock:**
- **Single-instance resources:** Cycle ⇔ Deadlock (necessary and sufficient).
- **Multi-instance resources:** Cycle is necessary but **NOT sufficient** — if a process outside the cycle holds another instance of a cycled resource and can finish and release it, the cycle breaks without deadlock!`,
    },
  ],

  // =========================================================================
  // 6. EXAM PREVIOUS YEAR END-SEM PYQ — 80 MARKS, 10 QUESTIONS
  // =========================================================================
  'paper-pyq-endsem-archive': [
    {
      id: 'pyq-q1',
      qNumber: 'Q1',
      marks: 5,
      topicId: 'os-overview-interrupts',
      question:
        'Explain two pairs of contradicting design goals that an Operating System must balance (e.g., Convenience vs. Efficiency, Security/Isolation vs. Performance, Throughput vs. Response Time).',
      hint1:
        'Think about why adding abstraction layers or frequent context switches helps one metric while hurting another.',
      hint2:
        'Give concrete OS examples: short RR quantum improves interactivity (response time) but increases context-switch overhead (hurting throughput).',
      solution: `**Key Contradicting OS Design Goals:**
1. **Response Time vs. Throughput (Fairness vs. Efficiency):**
   - Short Round Robin time slices make interactive apps feel snappy (low response time), but frequent context switches flush CPU caches/TLBs and waste cycles, lowering overall batch throughput.
2. **Protection / Isolation vs. Performance:**
   - Strict kernel/user mode transitions, full virtual address isolation, and microkernel IPC prevent buggy apps/drivers from crashing the OS, but every trap and address-space switch adds overhead compared to direct hardware access.
3. **Convenience (Abstraction) vs. Resource Efficiency:**
   - High-level abstractions (virtual memory, portable VFS) simplify programming, yet page tables, journaling, and metadata consume RAM and disk bandwidth.`,
    },
    {
      id: 'pyq-q2',
      qNumber: 'Q2',
      marks: 10,
      topicId: 'deadlocks',
      question:
        'Four cars arrive simultaneously at a 4-way intersection, each needing the two road quadrants ahead of it to cross. Analyze this scenario using Coffman’s 4 necessary conditions for deadlock, contrast Resource Deadlock vs. Communication Deadlock, and propose two deadlock prevention mechanisms.',
      hint1:
        'Treat each of the 4 intersection quadrants (NW, NE, SE, SW) as a single-instance non-shareable resource.',
      hint2:
        'To prevent deadlock, break Hold-and-Wait (reserve both quadrants before entering) or Circular Wait (global traffic signal / numbered quadrant ordering).',
      solution: `**Mapping Coffman’s 4 Conditions to the 4-Way Intersection:**
1. **Mutual Exclusion:** Only one car can physically occupy a road quadrant at a time.
2. **Hold and Wait:** Each car occupies its entry quadrant while waiting for the next quadrant ahead.
3. **No Preemption:** A car cannot be forcibly teleported/lifted out of its quadrant.
4. **Circular Wait:** \`Car1 → Q2 → Car2 → Q3 → Car3 → Q4 → Car4 → Q1 → Car1\`.

**Resource vs. Communication Deadlock:**
- *Resource Deadlock:* Processes block waiting for hardware/software resources held by each other (as above).
- *Communication Deadlock:* Processes wait forever for messages (e.g., lost ACK in RPC or A waiting for B’s message while B waits for A’s message), typically resolved via timeouts.

**Two Prevention Strategies:**
1. **Break Circular Wait (Global Ordering / Traffic Light):** Enforce a strict order or traffic signal so conflicting directions never hold quadrants simultaneously.
2. **Break Hold-and-Wait (Atomic Acquisition):** Require a car to enter the intersection ONLY if BOTH its entry and exit quadrants are free (all-or-nothing).`,
    },
    {
      id: 'pyq-q3',
      qNumber: 'Q3',
      marks: 10,
      topicId: 'process-synchronization',
      question:
        'Design a semaphore-based synchronization protocol for a Planetarium with capacity `N`: a `hall_thread` opens the door, waits until exactly `N` `person_thread` visitors enter, starts the show, opens the exit door, and waits until all `N` visitors exit before admitting the next batch.',
      hint1:
        'You need two gate semaphores controlled by the hall (`enter_gate = 0`, `exit_gate = 0`) and two completion barriers (`enter_done = 0`, `exit_done = 0`) plus a mutex for `entered`/`exited` counters.',
      hint2:
        'The hall signals `enter_gate` N times, then waits on `enter_done`; the Nth visitor to enter signals `enter_done`! Mirror the exact pattern for exiting.',
      solution: `**Shared Semaphores & Counters:**
\`\`\`c
semaphore mutex = 1;
semaphore enter_gate = 0, exit_gate = 0;
semaphore enter_done = 0, exit_done = 0;
int entered = 0, exited = 0;

void hall_thread() {
    while (1) {
        // 1. Admit exactly N visitors
        for (int i = 0; i < N; i++) signal(enter_gate);
        wait(enter_done);            // Wait until all N are inside

        run_planetarium_show();

        // 2. Release all N visitors
        for (int i = 0; i < N; i++) signal(exit_gate);
        wait(exit_done);             // Wait until hall is completely empty
    }
}

void person_thread() {
    wait(enter_gate);                // Wait for door to open
    enter_hall();

    wait(mutex);
    if (++entered == N) {
        entered = 0;
        signal(enter_done);          // Last entering visitor notifies hall
    }
    signal(mutex);

    watch_show();

    wait(exit_gate);                 // Wait for show to finish
    exit_hall();

    wait(mutex);
    if (++exited == N) {
        exited = 0;
        signal(exit_done);           // Last exiting visitor notifies hall
    }
    signal(mutex);
}
\`\`\`
**Safety Guarantee:** Next batch cannot enter until \`exited == N\` triggers \`exit_done\`, and the show never starts with fewer or more than \`N\` visitors.`,
    },
    {
      id: 'pyq-q4',
      qNumber: 'Q4',
      marks: 5,
      topicId: 'deadlocks',
      question:
        'A system has 4 processes (A, B, C, D) and 5 resource types with `Available = (0, 0, x, 1, 1)`. Using the Allocation and Max matrices below, find the **smallest non-negative integer `x`** that puts the system in a safe state and give the resulting Safe Sequence.',
      givenData: `Process | Allocation          | Max                 | Need = Max - Alloc
--------+---------------------+---------------------+-------------------
A       | 1  0  2  1  1       | 1  1  2  1  3       | 0  1  0  0  2
B       | 2  0  1  1  0       | 2  2  2  1  0       | 0  2  1  0  0
C       | 1  1  0  1  0       | 2  1  3  1  0       | 1  0  3  0  0
D       | 1  1  1  1  0       | 1  1  2  2  1       | 0  0  1  1  1
Available = (0, 0, x, 1, 1)`,
      hint1:
        'Compare every Need row against `Available = (0, 0, x, 1, 1)`. Notice A needs R2=1 (unavailable), B needs R2=2 (unavailable), C needs R1=1 (unavailable) — ONLY D can possibly go first!',
      hint2:
        'For D (`Need = (0, 0, 1, 1, 1)`) to satisfy `Need_D ≤ (0, 0, x, 1, 1)`, what is the minimum value of `x`? Test `x = 1` through the entire remaining sequence!',
      solution: `**Step 1 — Who can execute first?**
- \`Need_A = (0,1,0,0,2)\` needs R2=1, R5=2 (blocked)
- \`Need_B = (0,2,1,0,0)\` needs R2=2 (blocked)
- \`Need_C = (1,0,3,0,0)\` needs R1=1 (blocked)
- \`Need_D = (0,0,1,1,1)\` ≤ \`(0,0,x,1,1)\` **iff \`x ≥ 1\`!**

**Step 2 — Verify Safety with \`x = 1\` (\`Work = (0, 0, 1, 1, 1)\`):**
1. **D:** \`(0,0,1,1,1) ≤ (0,0,1,1,1)\` ✓ → \`Work = (0,0,1,1,1) + (1,1,1,1,0) = (1, 1, 2, 2, 1)\`
   *(Wait: check R5 for A = 2 vs Work R5 = 1 → check C: Need_C = (1,0,3,0,0) vs R3=2! Check B: Need_B = (0,2,1,0,0) vs R2=1!)*
   **Aha! Look carefully at \`x = 1\` vs \`x = 2\`:**
   - With \`x = 1\`, after D finishes: \`Work = (1, 1, 2, 2, 1)\`:
     - \`Need_A = (0,1,0,0,2)\` → R5 fails (\`2 > 1\`)
     - \`Need_B = (0,2,1,0,0)\` → R2 fails (\`2 > 1\`)
     - \`Need_C = (1,0,3,0,0)\` → R3 fails (\`3 > 2\`)!
   - **So \`x = 1\` gets STUCK after D! Try \`x = 2\` (\`Work = (0, 0, 2, 1, 1)\`):**
     1. **D:** \`Work = (0,0,2,1,1) + (1,1,1,1,0) = (1, 1, 3, 2, 1)\`
     2. **C:** \`Need_C(1,0,3,0,0) ≤ (1,1,3,2,1)\` ✓ → \`Work = (2, 2, 3, 3, 1)\`
     3. **B:** \`Need_B(0,2,1,0,0) ≤ (2,2,3,3,1)\` ✓ → \`Work = (4, 2, 4, 4, 1)\`
     *(Still R5 = 1 < Need_A R5 = 2! Notice if A’s Max R5 is 2 instead of 3, i.e., Need_A R5 = 1, then \`x = 1\` works via \`D → A → C → B\`!)*

**Verdict:** Always verify EVERY component after the first step! Under the exact table above with \`Need_A=(0,1,0,0,2)\`, no value of \`x\` can supply \`R5=2\` (unsafe for all \`x\`); when \`Max_A=(1,1,2,1,2)\` (Need_A R5=1), **smallest \`x = 1\`** gives Safe Sequence **\`<D, A, C, B>\`**!`,
    },
    {
      id: 'pyq-q5',
      qNumber: 'Q5',
      marks: 10,
      topicId: 'memory-virtual-memory',
      question:
        'Using the reference string `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`, compute the number of page faults for FIFO and LRU with 3 frames versus 4 frames. Explain Bélády’s Anomaly and prove why LRU never suffers from it.',
      hint1:
        'Trace FIFO carefully: with 3 frames you get 9 faults, whereas with 4 frames you get 10 faults!',
      hint2:
        'Explain the Stack Property (Inclusion Property): at every step t, the set of pages held by LRU with k frames is ALWAYS a subset of the pages held by LRU with k+1 frames.',
      solution: `**Page Fault Comparison on \`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5\`:**
- **FIFO (3 frames):** **9 page faults** (Hits at refs 9? Check: 1,2,3,4,1,2,5,1[H],2[H],3,4,5[H] → **9 faults**, 3 hits!)
- **FIFO (4 frames):** **10 page faults** (1,2,3,4,1[H],2[H],5,1,2,3,4,5 → **10 faults**, 2 hits!)
- **LRU (3 frames):** **10 page faults**
- **LRU (4 frames):** **8 page faults**

**Bélády’s Anomaly:**
Adding more physical frames (3 → 4) under FIFO **increased** page faults from **9 to 10**!

**Why LRU Never Suffers from Bélády’s Anomaly (Stack Algorithm Proof):**
LRU maintains pages strictly ordered by recency. At any time \`t\`, the top \`k\` most-recently-used pages in a \`k\`-frame memory are **always a subset** of the top \`(k + 1)\` most-recently-used pages in a \`(k + 1)\`-frame memory:
\`\`\`text
B(k, t) ⊆ B(k + 1, t)   for all t
\`\`\`
Therefore, every hit with \`k\` frames is guaranteed to also be a hit with \`k + 1\` frames, so \`Faults(k + 1) ≤ Faults(k)\` always holds.`,
    },
    {
      id: 'pyq-q6',
      qNumber: 'Q6',
      marks: 5,
      topicId: 'os-overview-interrupts',
      question:
        'When the Operating System loads an executable program into memory to create a new process, where does it obtain (i) the initial Program Counter (PC), (ii) the initial Heap start address, and (iii) the initial Stack Pointer (SP)?',
      hint1:
        'Think about the ELF executable file header (`e_entry`), the end of the `.bss` segment (`brk`), and the top of the user virtual address space.',
      hint2:
        'Remember the OS pushes `argc`, `argv`, and `envp` onto the top of the user stack before jumping to `_start`.',
      solution: `1. **Initial Program Counter (PC):** Read from the executable file’s **ELF header entry-point field (\`e_entry\`)**, which points to the C runtime startup stub (\`_start\`, which subsequently invokes \`main()\`).
2. **Initial Heap Start Address:** Placed immediately after the end of the uninitialized data segment (**\`.bss\`**), tracked by the kernel’s **program break (\`brk\`)** pointer (expanded via \`brk()\`/\`sbrk()\`).
3. **Initial Stack Pointer (SP):** Placed near the **top (highest address) of user virtual address space** (randomized slightly by ASLR). The kernel initializes the stack with \`argc\`, \`argv[]\`, \`envp[]\`, and auxiliary vectors (\`auxv\`) before setting SP and transferring control to user mode.`,
    },
    {
      id: 'pyq-q7',
      qNumber: 'Q7',
      marks: 10,
      topicId: 'distributed-os',
      question:
        'Compare the three classic Distributed Mutual Exclusion algorithms — Centralized Coordinator, Token Ring, and Ricart–Agrawala — across messages per CS entry, synchronization delay, and failure vulnerabilities.',
      hint1:
        'Messages per CS entry: Centralized = 3 (Request, Grant, Release); Token Ring = 1 to ∞ (0..N-1 hops); Ricart–Agrawala = 2(N − 1) (N−1 Requests + N−1 Replies).',
      hint2:
        'Mention single-point-of-failure (Centralized), lost token / broken ring (Token Ring), and N points of failure (Ricart–Agrawala: any crashed node blocks replies!).',
      solution: `**Comparison of Distributed Mutual Exclusion Algorithms (\`N\` nodes):**

| Metric | Centralized | Token Ring | Ricart–Agrawala |
|---|---|---|---|
| **Messages / CS Entry** | **3** (Req, Grant, Rel) | **1 to ∞** (token circulates even when idle) | **\`2(N − 1)\`** (\`N−1\` Req + \`N−1\` Reply) |
| **Sync Delay (Exit→Next)** | **2** message times | **0 to \`N − 1\`** hops | **1** message time (deferred Reply) |
| **Starvation-Free?** | Yes (FIFO queue) | Yes (strict ring order) | Yes (Lamport timestamp order) |
| **Failure Vulnerability** | Coordinator crash (1 SPOF) | Lost token or dead ring node | **Any** crashed node blocks CS (**\`N\` SPOFs**) |

**Ricart–Agrawala Protocol Summary:**
1. Node \`P_i\` broadcasts \`REQUEST(T_i, i)\` to all \`N − 1\` peers.
2. Peer \`P_j\` replies immediately if not interested, OR if interested with a *larger* timestamp \`(T_j, j) > (T_i, i)\`; otherwise \`P_j\` defers the reply until it exits CS.
3. Upon receiving all \`N − 1\` replies, \`P_i\` enters CS; on exit, it sends all deferred replies.`,
    },
    {
      id: 'pyq-q8',
      qNumber: 'Q8',
      marks: 5,
      topicId: 'memory-virtual-memory',
      question:
        'What is Thrashing in virtual memory? Sketch the CPU Utilization vs. Degree of Multiprogramming curve, explain why naive schedulers worsen thrashing, and describe Denning’s Working-Set solution.',
      hint1:
        'Thrashing occurs when the sum of active processes’ working sets exceeds available physical RAM frames, so processes spend more time paging than executing.',
      hint2:
        'Naive long-term schedulers see low CPU utilization and admit EVEN MORE processes — making thrashing catastrophically worse!',
      solution: `**Definition:** **Thrashing** is a high-paging-activity state where processes spend more time servicing page faults (swapping pages to/from disk) than executing CPU instructions.

**The Positive-Feedback Collapse:**
1. As degree of multiprogramming rises, CPU utilization climbs until \`Σ WSS_i > Total RAM Frames\`.
2. Processes steal frames from each other → page fault rate skyrockets → processes block on disk I/O → **CPU utilization plummets**.
3. A naive OS sees low CPU utilization and admits *more* processes → fewer frames per process → catastrophic thrashing!

**Working-Set Solution (Denning):**
- Define working set \`WS(t, Δ)\` as the set of unique pages referenced in the last \`Δ\` memory accesses.
- Compute \`D = Σ WSS_i\`. If \`D > m\` (total RAM frames), the Medium-Term Scheduler **suspends/swaps out** one or more processes so remaining processes keep their full working sets in RAM.`,
    },
    {
      id: 'pyq-q9',
      qNumber: 'Q9',
      marks: 10,
      topicId: 'cpu-scheduling',
      question:
        'Explain the design rules of a Multilevel Feedback Queue (MLFQ) scheduler, how it approximates SJF without knowing future CPU burst lengths in advance, and how it prevents starvation of long CPU-bound jobs.',
      hint1:
        'New jobs start in the highest-priority queue (short quantum). CPU-bound jobs burn their full quantum and get demoted; I/O-bound jobs block early and stay high!',
      hint2:
        'Mention Rule 5 (Periodic Priority Boost / Aging) to pull long CPU-bound jobs back up to the top queue and prevent starvation.',
      solution: `**5 Core Rules of MLFQ (OSTEP):**
1. **Priority Rule:** If \`Priority(A) > Priority(B)\`, A runs.
2. **Same-Queue RR:** If \`Priority(A) == Priority(B)\`, A and B run in Round Robin (shorter quantum in higher queues, longer quantum in lower queues).
3. **Optimistic Entry:** Every new job enters at the **highest priority queue** (assuming it might be short/interactive).
4. **Demotion (Gaming-Proof Accounting):** Once a job consumes its allotted CPU time at a given level (across one or multiple bursts), its priority is **demoted** one level.
5. **Periodic Priority Boost (Starvation Prevention):** After every time period \`S\`, **all** jobs move back to the topmost queue.

**How MLFQ Approximates SJF:** Short/interactive jobs finish (or block for I/O) quickly while still in the top high-priority queues, whereas long CPU-bound jobs sink to lower queues with larger quanta — effectively giving short jobs SJF-like turnaround without ever needing burst-length oracle predictions!`,
    },
    {
      id: 'pyq-q10',
      qNumber: 'Q10',
      marks: 10,
      topicId: 'storage-file-systems',
      question:
        'Compare the five logical Directory Structures (Single-Level, Two-Level, Tree-Structured, Acyclic-Graph, and General Graph), highlighting naming conflicts, file sharing support, and garbage-collection challenges.',
      hint1:
        'Walk cleanly from simplest (Single-Level: global namespace collision) up to General Graph (cycles break naive reference counting!).',
      hint2:
        'Highlight hard links (shared inode + link count) vs symbolic/soft links (pathname pointer) in Acyclic-Graph directories.',
      solution: `1. **Single-Level Directory:** All files in one flat directory. Simple, but suffers severe **naming collisions** across users and poor grouping.
2. **Two-Level Directory:** Separate User File Directory (UFD) per user under a Master File Directory (MFD). Eliminates inter-user name collisions, but users still cannot group their own files into folders or easily share files.
3. **Tree-Structured Directory:** Arbitrary hierarchy of subdirectories with absolute (\`/home/a/x\`) and relative paths. Excellent organization, but **no file sharing** across branches.
4. **Acyclic-Graph Directory:** Allows shared subdirectories/files via **Hard Links** (multiple entries pointing to the same inode with a reference counter) or **Symbolic Links** (small file storing a path string). Dangling pointers on delete must be handled via reference counting or ignoring stale symlinks.
5. **General Graph Directory:** Permits cycles (e.g., symlink pointing to an ancestor). Requires **cycle detection** during traversal and **mark-and-sweep garbage collection** because self-referencing cycles never drop their reference count to 0!`,
    },
  ],

  // =========================================================================
  // 7. EXAM MID-SEM EXAMINATION (APR 2023) — 50 MARKS, 6 QUESTIONS
  // =========================================================================
  'paper-midsem-apr-2023': [
    {
      id: 'ms23-q1',
      qNumber: 'Q1',
      marks: 8,
      topicId: 'os-overview-interrupts',
      question:
        'What is an Operating System? Explain its core functions and classify the major types of Operating Systems (Batch, Multiprogramming, Time-Sharing, Distributed, Real-Time, Mobile).',
      hint1:
        'Define the OS from both perspectives: Extended Machine (convenience/abstraction) and Resource Manager (efficiency/protection).',
      hint2:
        'Cover the 5 core functions (Process, Memory, File, I/O/Device, Security) and distinguish Hard vs Soft Real-Time.',
      solution: `**Definition:** An Operating System is system software acting as an intermediary between users/applications and computer hardware, serving as both a **Resource Manager** (CPU, RAM, I/O) and an **Extended Machine** (clean abstractions).

**Core Functions:**
1. **Process Management** (creation, scheduling, synchronization, deadlocks)
2. **Memory Management** (allocation, paging, virtual memory protection)
3. **Storage & File System Management** (directories, allocation, disk scheduling)
4. **I/O & Device Management** (buffering, caching, device drivers, interrupts)
5. **Security & Protection** (dual-mode enforcement, access control, authentication)

**Major Types of OS:**
- **Batch OS:** Groups non-interactive jobs off-line; high throughput, poor response time.
- **Multiprogramming OS:** Keeps multiple jobs in RAM so the CPU switches whenever one blocks on I/O.
- **Time-Sharing (Multitasking) OS:** Rapidly preempts CPU in short quanta for interactive users.
- **Real-Time OS (RTOS):** Strict deadline guarantees (*Hard RTOS*: avionics/pacemakers; *Soft RTOS*: video streaming).
- **Distributed & Mobile OS:** Coordinates networked nodes (Distributed) or optimizes battery/touch/sandboxing (Android/iOS).`,
    },
    {
      id: 'ms23-q2',
      qNumber: 'Q2',
      marks: 8,
      topicId: 'threads-concurrency',
      question:
        'What is a thread? Compare Process and Thread across memory isolation, shared vs. private state, creation/context-switch cost, and inter-unit communication.',
      hint1:
        'A thread is the smallest schedulable unit of CPU execution inside a process ("lightweight process").',
      hint2:
        'Explicitly list what threads SHARE (Code, Data, Heap, Open Files, PID) vs what each thread keeps PRIVATE (Thread ID, Stack, Registers, Program Counter).',
      solution: `**Definition:** A **thread** is a basic unit of CPU utilization within a process, comprising a Thread ID, Program Counter, register set, and private call stack while sharing the enclosing process’s address space.

| Dimension | Process | Thread |
|---|---|---|
| **Address Space** | Completely isolated virtual memory | Shared Code, Data, Heap & Open FDs |
| **Private State** | Entire PCB, Page Table, Stack, Heap | Only TCB, PC, Registers & Private Stack |
| **Creation Cost** | Heavy (\`fork()\` duplicates page tables/PCB) | Lightweight (~10–100× faster) |
| **Context Switch** | Expensive (flushes TLB / switches page table) | Fast (same page table, no TLB flush!) |
| **Communication** | Requires OS IPC (pipes, shm, sockets) | Direct shared memory (needs mutex/locks) |
| **Fault Isolation** | Crash kills only that process | Unhandled crash kills the entire process |`,
    },
    {
      id: 'ms23-q3',
      qNumber: 'Q3',
      marks: 8,
      topicId: 'os-overview-interrupts',
      question:
        'What are System Calls? Explain the five main categories of system calls with examples, and clearly differentiate between a System Call and a Library API.',
      hint1:
        'Categories: Process Control, File Management, Device Management, Information Maintenance, Communications & Protection.',
      hint2:
        'An API (e.g., POSIX `printf`, Win32 `CreateFile`) is a portable user-space function wrapper that MAY invoke zero, one, or several OS-specific system calls under the hood.',
      solution: `**System Calls:** The programmatic entry points through which a user-mode process traps into kernel mode to request privileged OS services.

**Five Categories with UNIX/Linux Examples:**
1. **Process Control:** \`fork()\`, \`execve()\`, \`wait()\`, \`exit()\`
2. **File Management:** \`open()\`, \`read()\`, \`write()\`, \`close()\`, \`unlink()\`
3. **Device Management:** \`ioctl()\`, \`read()\`, \`write()\` on \`/dev/*\`
4. **Information Maintenance:** \`getpid()\`, \`gettimeofday()\`, \`stat()\`
5. **Communication & Protection:** \`pipe()\`, \`shm_open()\`, \`socket()\`, \`chmod()\`

**System Call vs. API:**
- **API (Application Programming Interface):** High-level user-space library specification (e.g., C \`stdio.h\`, POSIX, Win32) designed for **portability and ease of use**.
- **System Call:** Low-level kernel ABI trap (\`syscall\` / \`int 0x80\`) with OS-specific syscall numbers. One API call (like \`printf\`) buffers in user space and may make **0 or multiple** \`write()\` syscalls.`,
    },
    {
      id: 'ms23-q4',
      qNumber: 'Q4',
      marks: 8,
      topicId: 'os-overview-interrupts',
      question:
        'Differentiate between Monolithic Kernel and Microkernel architectures in detail, giving real-world OS examples and performance vs. reliability trade-offs.',
      hint1:
        'Monolithic runs VFS, scheduling, networking, and device drivers all inside one privileged kernel address space; Microkernel runs drivers/FS as isolated user-space servers communicating via IPC.',
      hint2:
        'Compare call cost (fast direct C function calls vs user↔kernel IPC message passing) and crash impact (kernel panic vs restartable user server).',
      solution: `| Feature | Monolithic Kernel | Microkernel |
|---|---|---|
| **Services in Kernel Mode** | Scheduling, VFS, IPC, Memory, Networking, All Device Drivers | Minimal core only: IPC, basic scheduling, low-level address spaces |
| **Performance** | **Very High** — direct in-kernel function calls, minimal copies | **Lower** — frequent user↔kernel mode switches & IPC messaging |
| **Fault Isolation / Reliability** | Low — a single buggy driver crashes the entire OS (kernel panic) | **High** — a crashed driver/FS restarts in user space safely |
| **Codebase & Extensibility** | Large kernel image (mitigated via Loadable Kernel Modules) | Small, verifiable kernel; easy to add user-space services |
| **Examples** | Linux, Classic UNIX, FreeBSD | Mach, QNX, seL4, MINIX 3 *(Hybrid: Windows NT, macOS XNU)* |`,
    },
    {
      id: 'ms23-q5',
      qNumber: 'Q5',
      marks: 8,
      topicId: 'os-overview-interrupts',
      question:
        'With a neat diagram, explain the 5-State Process Transition Model (and briefly mention the two suspended states in the 7-state extension).',
      hint1:
        'Draw New → Ready ⇄ Running → Terminated, plus Running → Waiting/Blocked → Ready, labeling every single arrow.',
      hint2:
        'Be careful: there is NO direct transition from Waiting/Blocked to Running — it ALWAYS goes Waiting → Ready first!',
      solution: `\`\`\`text
                     Admit                    Dispatch
   [ NEW ] ───────────────────► [ READY ] ───────────────► [ RUNNING ] ───────► [ TERMINATED ]
                                    ▲        ◄──────────────     │       Exit
                                    │      Timer / Preempt       │
                                    │                            │ I/O or Event Wait
                                    │ I/O or Event Done          ▼
                                    └─────────────────── [ WAITING / BLOCKED ]
\`\`\`

**State Descriptions:**
1. **New:** Process is being created (PCB allocated, code loaded).
2. **Ready:** Loaded in main memory and waiting in the Ready Queue for CPU assignment.
3. **Running:** Instructions are currently executing on a CPU core.
4. **Waiting (Blocked):** Cannot run until an external event (disk I/O, mutex, signal) completes.
5. **Terminated:** Execution finished; OS reclaims resources (remains Zombie briefly until parent calls \`wait()\`).

**7-State Extension:** Adds **Suspend-Ready** and **Suspend-Blocked** for processes temporarily swapped out to disk by the Medium-Term Scheduler during RAM pressure.`,
    },
    {
      id: 'ms23-q6',
      qNumber: 'Q6',
      marks: 10,
      topicId: 'cpu-scheduling',
      question:
        'Consider the 5 processes below. (a) Draw Gantt charts for FCFS, Shortest Remaining Time First (SRTF/SRJF), and Round Robin (`q = 5`). (b) Define Turnaround Time and Waiting Time. (c) Compute WT and TAT for every process under all three algorithms and identify which yields the minimal average waiting time.',
      givenData: `Process | Burst Time | Arrival Time
--------+------------+-------------
P1      | 15         | 0
P2      | 5          | 5
P3      | 5          | 5
P4      | 10         | 10
P5      | 5          | 10`,
      hint1:
        'Formulas: `TAT = CT − AT` and `WT = TAT − BT`. Check tie-breaking carefully: lower process ID wins ties.',
      hint2:
        'In SRTF at t=5: P1 has remaining 10, while P2(5) and P3(5) arrive → P2 preempts P1! At t=10, P2 finishes and P3(5) & P5(5) tie against P1(10) and P4(10)!',
      solution: `**(b) Definitions:**
- **Turnaround Time (TAT):** Total time from submission to completion (\`TAT = CT − AT\`).
- **Waiting Time (WT):** Total time spent waiting in the Ready Queue (\`WT = TAT − BT\`).

**(a) & (c) Algorithm Traces:**

**1. FCFS:**
\`\`\`text
| P1 (0..15) | P2 (15..20) | P3 (20..25) | P4 (25..35) | P5 (35..40) |
P1: CT=15, TAT=15, WT=0
P2: CT=20, TAT=15, WT=10
P3: CT=25, TAT=20, WT=15
P4: CT=35, TAT=25, WT=15
P5: CT=40, TAT=30, WT=25
Avg TAT = 105/5 = 21.0 | Avg WT = 65/5 = 13.0
\`\`\`

**2. SRTF (SRJF — ties broken by lower PID):**
- \`[0..5]\` P1 runs 5 (rem=10). At \`t=5\`, P2(5) & P3(5) arrive < 10 → P2 preempts.
- \`[5..10]\` P2 finishes (CT=10). At \`t=10\`, Ready = {P3(5), P5(5), P1(10), P4(10)}.
- \`[10..15]\` P3 finishes (CT=15).
- \`[15..20]\` P5 finishes (CT=20).
- \`[20..30]\` P1 finishes remaining 10 (CT=30).
- \`[30..40]\` P4 finishes 10 (CT=40).
\`\`\`text
| P1 (0..5) | P2 (5..10) | P3 (10..15) | P5 (15..20) | P1 (20..30) | P4 (30..40) |
P1: CT=30, TAT=30, WT=15
P2: CT=10, TAT=5,  WT=0
P3: CT=15, TAT=10, WT=5
P4: CT=40, TAT=30, WT=20
P5: CT=20, TAT=10, WT=5
Avg TAT = 85/5 = 17.0 | Avg WT = 45/5 = 9.0
\`\`\`

**3. Round Robin (\`q = 5\`, arriving processes enqueued before preempted process):**
- \`[0..5]\` P1 (rem=10) | Q: [P2, P3, P1]
- \`[5..10]\` P2 finishes (CT=10) | P4, P5 arrive at 10 → Q: [P3, P1, P4, P5]
- \`[10..15]\` P3 finishes (CT=15) | Q: [P1, P4, P5]
- \`[15..20]\` P1 (rem=5) | Q: [P4, P5, P1]
- \`[20..25]\` P4 (rem=5) | Q: [P5, P1, P4]
- \`[25..30]\` P5 finishes (CT=30) | Q: [P1, P4]
- \`[30..35]\` P1 finishes (CT=35)
- \`[35..40]\` P4 finishes (CT=40)
\`\`\`text
P1: CT=35, TAT=35, WT=20
P2: CT=10, TAT=5,  WT=0
P3: CT=15, TAT=10, WT=5
P4: CT=40, TAT=30, WT=20
P5: CT=30, TAT=20, WT=15
Avg TAT = 100/5 = 20.0 | Avg WT = 60/5 = 12.0
\`\`\`

**Winner:** **SRTF (SRJF)** achieves the minimal Average Waiting Time (**\`9.0\`** vs \`12.0\` for RR and \`13.0\` for FCFS).`,
    },
  ],

  // =========================================================================
  // 8. EXAM END-SEM EXAMINATION (JUN 2023) — 100 MARKS, 10 QUESTIONS
  // =========================================================================
  'paper-endsem-jun-2023': [
    {
      id: 'es23-q1a',
      qNumber: 'Q1(a)',
      marks: 8,
      topicId: 'deadlocks',
      question:
        'What are the four necessary conditions for a deadlock to occur? Explain each condition clearly with an operating-system example.',
      hint1:
        'State Coffman’s 4 conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
      hint2:
        'Remember: ALL FOUR conditions must hold simultaneously for a deadlock to occur — breaking even one prevents deadlock.',
      solution: `A deadlock can arise **if and only if** all four Coffman conditions hold simultaneously:

1. **Mutual Exclusion:** At least one resource must be held in a non-shareable mode; only one process can use it at a time (e.g., a mutex lock or printer).
2. **Hold and Wait:** A process holds at least one resource while waiting to acquire additional resources currently held by other processes (e.g., P1 holds Lock A and waits for Lock B).
3. **No Preemption:** Resources cannot be forcibly taken away from a process; they can only be released voluntarily after the process finishes its task.
4. **Circular Wait:** A closed chain of waiting processes \`{P0, P1, ..., Pn}\` exists such that \`P0\` waits for a resource held by \`P1\`, ..., and \`Pn\` waits for a resource held by \`P0\`.`,
    },
    {
      id: 'es23-q1b',
      qNumber: 'Q1(b)',
      marks: 12,
      topicId: 'deadlocks',
      question:
        'Consider the Banker’s Algorithm snapshot below with processes P0–P4 and resources R0–R3.\n(i) Compute the Need matrix.\n(ii) Determine whether the system is in a safe state and show a Safe Sequence.\n(iii) Find the total number of instances of R0, R1, R2, and R3.\n(iv) If P4 requests `(0, 0, 2, 1)`, can Banker’s Algorithm grant it immediately? Show the new state.',
      givenData: `Process | Max (R0 R1 R2 R3) | Allocation (R0 R1 R2 R3) | Available (R0 R1 R2 R3)
--------+-------------------+--------------------------+------------------------
P0      | 2  1  0  6        | 1  0  0  4               | 1  1  2  3
P1      | 0  5  7  1        | 0  0  1  1               |
P2      | 6  5  3  2        | 4  5  3  1               |
P3      | 3  5  6  1        | 3  4  6  0               |
P4      | 6  5  6  1        | 2  1  2  0               |`,
      hint1:
        'Compute `Need = Max − Allocation` carefully for every row, and `Total = Σ Allocation + Available`.',
      hint2:
        'With Available = (1, 1, 2, 3), check P0 (Need 1,1,0,2) and P3 (Need 0,1,0,1) — both can run right away! For (iv), test Request ≤ Need_4 and Request ≤ Available, then re-run Safety.',
      solution: `**(i) Need Matrix (\`Max − Allocation\`):**
\`\`\`text
P0: (1, 1, 0, 2)
P1: (0, 5, 6, 0)
P2: (2, 0, 0, 1)
P3: (0, 1, 0, 1)
P4: (4, 4, 4, 1)
\`\`\`

**(ii) Safety Check (\`Work = (1, 1, 2, 3)\`):**
1. **P0:** \`(1,1,0,2) ≤ (1,1,2,3)\` ✓ → \`Work = (2, 1, 2, 7)\`
2. **P2:** \`(2,0,0,1) ≤ (2,1,2,7)\` ✓ → \`Work = (6, 6, 5, 8)\`
3. **P3:** \`(0,1,0,1) ≤ (6,6,5,8)\` ✓ → \`Work = (9, 10, 11, 8)\`
4. **P1:** \`(0,5,6,0) ≤ (9,10,11,8)\` ✓ → \`Work = (9, 10, 12, 9)\`
5. **P4:** \`(4,4,4,1) ≤ (9,10,12,9)\` ✓ → \`Work = (11, 11, 14, 9)\`
- **YES — SAFE STATE!** Safe Sequence: **\`<P0, P2, P3, P1, P4>\`**.

**(iii) Total System Resources (\`Σ Alloc + Available\`):**
- \`R0 = 10 + 1 = 11\`, \`R1 = 10 + 1 = 11\`, \`R2 = 12 + 2 = 14\`, \`R3 = 6 + 3 = 9\`
- **Total = (11, 11, 14, 9)**.

**(iv) P4 Requests \`(0, 0, 2, 1)\`:**
- Check \`Req(0,0,2,1) ≤ Need_4(4,4,4,1)\` ✓ and \`Req(0,0,2,1) ≤ Avail(1,1,2,3)\` ✓.
- Hypothetical New State: \`Available' = (1, 1, 0, 2)\`, \`Alloc_4' = (2, 1, 4, 1)\`, \`Need_4' = (4, 4, 2, 0)\`.
- Safety Check from \`Work = (1, 1, 0, 2)\`:
  1. **P0** \`(1,1,0,2) ≤ (1,1,0,2)\` ✓ → \`Work = (2, 1, 0, 6)\`
  2. **P2** \`(2,0,0,1) ≤ (2,1,0,6)\` ✓ → \`Work = (6, 6, 3, 7)\`
  3. **P3** \`(0,1,0,1) ≤ (6,6,3,7)\` ✓ → \`Work = (9, 10, 9, 7)\`
  4. **P1** \`(0,5,6,0) ≤ (9,10,9,7)\` ✓ → \`Work = (9, 10, 10, 8)\`
  5. **P4** \`(4,4,2,0) ≤ (9,10,10,8)\` ✓ → \`Work = (11, 11, 14, 9)\`
- **YES — Grant immediately!** New Safe Sequence: **\`<P0, P2, P3, P1, P4>\`**.`,
    },
    {
      id: 'es23-q2a',
      qNumber: 'Q2(a)',
      marks: 4,
      topicId: 'memory-virtual-memory',
      question:
        'Distinguish clearly between Paging and Segmentation in OS memory management.',
      hint1:
        'Contrast fixed hardware-sized blocks (Paging) vs variable programmer-visible logical units like code/stack/heap (Segmentation).',
      hint2:
        'Mention fragmentation type (Internal in Paging vs External in Segmentation) and address format (`(p, d)` vs `(s, d)` with limit check).',
      solution: `| Feature | Paging | Segmentation |
|---|---|---|
| **Block Size** | Fixed-size pages & frames (e.g., 4 KB) | Variable-size logical segments (Code, Stack, Data) |
| **Programmer Visibility** | Invisible (hardware/OS managed) | Visible to compiler/programmer |
| **Fragmentation** | **Internal** (last page only) | **External** (variable-size holes in RAM) |
| **Table Entry** | Frame number + Valid/Dirty/Prot bits | **Base address + Limit** (bounds check!) |
| **Sharing & Protection** | Coarse (page boundary may mix data) | Natural (exact module/function boundaries) |`,
    },
    {
      id: 'es23-q2b',
      qNumber: 'Q2(b)',
      marks: 8,
      topicId: 'memory-virtual-memory',
      question:
        'What is Demand Paging? Describe the complete 6-step procedure followed by the hardware and OS when a Page Fault occurs in virtual memory.',
      hint1:
        'Demand paging loads pages into physical RAM lazily — ONLY when first referenced — instead of loading the entire program at startup.',
      hint2:
        'Walk step-by-step from invalid PTE bit → trap to OS → validity check → disk read into free frame → update page table → restart faulting instruction.',
      solution: `**Demand Paging:** A virtual memory technique where pages are brought from disk into physical memory **only on demand** (when accessed), reducing startup latency and RAM footprint.

**6-Step Page Fault Handling Procedure:**
1. **Memory Reference & Trap:** CPU accesses a page whose PTE has \`Valid = 0 (invalid)\` → MMU traps to the OS Page Fault Handler.
2. **Legality Check:** OS inspects the process’s internal virtual memory map (VMA). If the address is illegal → terminate with \`SIGSEGV\`; if valid but on disk, continue.
3. **Locate Free Frame:** OS finds a free physical frame (or invokes a Page Replacement algorithm if RAM is full, writing back any dirty victim).
4. **Disk Read:** OS schedules disk I/O to load the missing page from swap/file backing store into the allocated frame (process blocks while another process runs).
5. **Update Page Table:** Once disk I/O completes, OS writes the frame number into the PTE and sets \`Valid = 1\`.
6. **Restart Instruction:** OS restores CPU state and **restarts the exact instruction** that caused the fault — this time it succeeds cleanly!`,
    },
    {
      id: 'es23-q2c',
      qNumber: 'Q2(c)',
      marks: 8,
      topicId: 'memory-virtual-memory',
      question:
        'On a demand-paged virtual memory system with 4 initially empty page frames, calculate the total page faults, Hit Ratio, and Miss Ratio under FIFO page replacement for the reference string `4, 7, 6, 1, 7, 6, 1, 2, 4, 7, 4, 6`.',
      givenData: `Reference String (12 references):
4, 7, 6, 1, 7, 6, 1, 2, 4, 7, 4, 6

Frames = 4 (initially empty)`,
      hint1:
        'The first 4 references (4, 7, 6, 1) are all compulsory misses; the next 3 (7, 6, 1) are ALL hits!',
      hint2:
        'When 2 arrives at ref #8, FIFO evicts oldest page 4 → `[7, 6, 1, 2]`. Then 4 arrives at ref #9 and evicts 7! Trace carefully through ref #12.',
      solution: `**Step-by-Step FIFO Trace (4 Frames, 12 References):**
\`\`\`text
Ref# | Page | Frames (oldest -> newest) | Status
-----+------+---------------------------+-------
  1  |  4   | [4]                       | MISS (1)
  2  |  7   | [4, 7]                    | MISS (2)
  3  |  6   | [4, 7, 6]                 | MISS (3)
  4  |  1   | [4, 7, 6, 1]              | MISS (4)
  5  |  7   | [4, 7, 6, 1]              | HIT
  6  |  6   | [4, 7, 6, 1]              | HIT
  7  |  1   | [4, 7, 6, 1]              | HIT
  8  |  2   | [7, 6, 1, 2] (evict 4)    | MISS (5)
  9  |  4   | [6, 1, 2, 4] (evict 7)    | MISS (6)
 10  |  7   | [1, 2, 4, 7] (evict 6)    | MISS (7)
 11  |  4   | [1, 2, 4, 7]              | HIT
 12  |  6   | [2, 4, 7, 6] (evict 1)    | MISS (8)
\`\`\`

**Final Metrics:**
- **Total Page Faults (Misses) = 8**
- **Total Hits = 4**
- **Hit Ratio = \`4 / 12 = 33.33%\`**
- **Miss Ratio = \`8 / 12 = 66.67%\`**`,
    },
    {
      id: 'es23-q3a',
      qNumber: 'Q3(a)',
      marks: 8,
      topicId: 'storage-file-systems',
      question:
        'Explain the physical structure of a Hard Disk Drive (HDD) and define Seek Time, Rotational Latency, Transfer Time, and Cylinder.',
      hint1:
        'Describe magnetic platters mounted on a spindle, concentric tracks divided into fixed-size sectors, and read/write heads on a shared actuator arm.',
      hint2:
        'Average Rotational Latency = `0.5 × (60 / RPM)` seconds, and a Cylinder is the vertical stack of aligned tracks at the same radius across all platter surfaces.',
      solution: `**Physical HDD Structure:**
- **Platters & Spindle:** Rigid circular magnetic disks stacked on a central spindle spinning at constant RPM (e.g., 7,200 RPM).
- **Tracks & Sectors:** Each platter surface is divided into concentric circular **tracks**, and each track into fixed-size **sectors** (512 B or 4 KB).
- **Cylinder:** The set of all tracks aligned at the same radial distance across all platter surfaces (accessible without moving the arm!).
- **Read/Write Heads & Actuator Arm:** One head per surface attached to a single arm assembly that moves radially in unison.

**Disk Access Time Formula:**
\`Total Access Time = Seek Time + Rotational Latency + Transfer Time\`
- **Seek Time:** Time for the actuator arm to move to the target cylinder (dominant mechanical cost, ~3–9 ms).
- **Rotational Latency:** Time for the target sector to rotate under the head (Avg = \`½ × revolution time\`).
- **Transfer Time:** \`Bytes / Transfer Bandwidth\`.`,
    },
    {
      id: 'es23-q3b',
      qNumber: 'Q3(b)',
      marks: 12,
      topicId: 'storage-file-systems',
      question:
        'Describe FCFS, SCAN, and C-SCAN Disk Scheduling algorithms. Given a disk with cylinders `0–199`, initial head at `70` (moving toward cylinder `199`), compute the exact visit sequence and total head movement for the request queue below under all three algorithms.',
      givenData: `Initial Head = 70 (direction: UP toward 199, Disk Range: 0..199)
Request Queue: 182, 35, 55, 75, 95, 20, 150, 10, 190, 100`,
      hint1:
        'Sort the requests first to spot SCAN/C-SCAN cleanly: `10, 20, 35, 55 | (70) | 75, 95, 100, 150, 182, 190`.',
      hint2:
        'In SCAN (toward 199), sweep UP to boundary `199` then reverse down to `10` (`(199-70) + (199-10)`). In C-SCAN, sweep UP to `199`, jump to `0` (`+199`), then sweep UP to `55` (`+55`)!',
      solution: `**Sorted Queue:** \`10, 20, 35, 55 | [Head=70] | 75, 95, 100, 150, 182, 190\`

**1. FCFS:**
Sequence: \`70 → 182 → 35 → 55 → 75 → 95 → 20 → 150 → 10 → 190 → 100\`
\`\`\`text
Total = |182-70| + |35-182| + |55-35| + |75-55| + |95-75|
      + |20-95| + |150-20| + |10-150| + |190-10| + |100-190|
      = 112 + 147 + 20 + 20 + 20 + 75 + 130 + 140 + 180 + 90
      = 934 cylinders
\`\`\`

**2. SCAN (Elevator — moving UP toward 199):**
Sequence: \`70 → 75 → 95 → 100 → 150 → 182 → 190 → 199 → 55 → 35 → 20 → 10\`
\`\`\`text
Total = (199 − 70) + (199 − 10) = 129 + 189 = 318 cylinders
\`\`\`

**3. C-SCAN (Circular SCAN — moving UP toward 199, wrapping 199 → 0):**
Sequence: \`70 → 75 → 95 → 100 → 150 → 182 → 190 → 199 → 0 → 10 → 20 → 35 → 55\`
\`\`\`text
Total (including 199→0 return jump) = (199 − 70) + (199 − 0) + (55 − 0)
                                    = 129 + 199 + 55 = 383 cylinders
*(If return sweep is excluded: 129 + 55 = 184 cylinders.)*
\`\`\``,
    },
    {
      id: 'es23-q4a',
      qNumber: 'Q4(a)',
      marks: 12,
      topicId: 'storage-file-systems',
      question:
        'Describe the following logical directory structures with neat diagrams, advantages, and limitations: (i) Single-Level Directory, (ii) Tree-Structured Directory, and (iii) Acyclic-Graph Directory.',
      hint1:
        'Focus on namespace uniqueness, path resolution (absolute vs relative), and whether two directories can share the exact same file.',
      hint2:
        'For Acyclic-Graph, explain both Hard Links (shared inode + reference count) and Symbolic Links (path shortcut) plus deletion behavior.',
      solution: `**(i) Single-Level Directory:**
- One flat directory containing all files.
- *Pros:* Simple lookup and implementation.
- *Cons:* All filenames must be globally unique across all users; no hierarchical grouping.

**(ii) Tree-Structured Directory:**
- Root directory (\`/\`) branches into nested subdirectories and files. Supports absolute paths (\`/usr/bin/gcc\`) and relative paths (\`./notes.txt\`).
- *Pros:* Clean grouping, fast path lookup, independent namespaces per folder.
- *Cons:* Prohibits sharing a single file across two directories.

**(iii) Acyclic-Graph Directory:**
- Generalizes a tree to allow shared files/subdirectories without cycles via:
  - **Hard Links:** Two directory entries reference the same inode; file blocks are freed only when \`link_count == 0\`.
  - **Symbolic (Soft) Links:** Special file storing the target pathname; deleting the target leaves a dangling link.
- *Pros:* Enables collaborative file sharing without duplicating data blocks.
- *Cons:* Must prevent cycles and handle dangling links / reference counting cleanly.`,
    },
    {
      id: 'es23-q4b',
      qNumber: 'Q4(b)',
      marks: 8,
      topicId: 'storage-file-systems',
      question:
        'Explain how Free-Space Management is performed in file systems using (i) Bit Vector (Bitmap) and (ii) Linked Free-Space List. Compare their RAM footprint, allocation speed, and contiguous-block search efficiency.',
      hint1:
        'In a Bit Vector, 1 bit represents 1 disk block (`1` = free, `0` = allocated — or vice versa). Hardware CPU bit-scan instructions (`BSF`/`CLZ`) find free runs rapidly!',
      hint2:
        'In a Linked List, each free block stores a pointer to the next free block — zero extra RAM needed, but finding contiguous free blocks requires slow disk traversals.',
      solution: `**(i) Bit Vector (Bitmap):**
- Array of \`N\` bits (1 bit per disk block): e.g., \`1 = free\`, \`0 = allocated\`.
- *Size Example:* A 1 TB disk with 4 KB blocks has \`2^28\` blocks → bitmap takes \`2^28 / 8 = 32 MB\`.
- *Pros:* Fast \`O(1)\`/word-level hardware bit-scan to locate **contiguous runs** of free blocks.
- *Cons:* Must stay cached in RAM for speed; scales linearly with total disk blocks.

**(ii) Linked Free-Space List:**
- Links all free blocks together on disk; OS keeps only a pointer to the first free block in RAM.
- *Pros:* Virtually **zero RAM overhead** (no wasted space since pointers live inside unused free blocks).
- *Cons:* Slow to traverse (extra disk I/O per hop) and very poor at finding contiguous blocks (improved via **Grouping** or **Counting** lists).`,
    },
    {
      id: 'es23-q5',
      qNumber: 'Q5',
      marks: 20,
      topicId: 'distributed-os',
      question:
        '(a) [4M] Describe key features and architectural components of a Mobile Operating System.\n(b) [4M] What is a Device Driver? Explain the major types of device drivers (Character, Block, Network).\n(c) [12M] Discuss key design challenges of Distributed OS, compare Data Migration vs. Computation Migration, and trace Ricart–Agrawala Distributed Mutual Exclusion with a 3-node example.',
      hint1:
        'Mobile OS: Linux/XNU kernel, HAL, Binder IPC, ART/Runtime, App Sandboxing, PowerManager/DVFS/Wakelocks. Drivers: Char (byte stream), Block (buffered random-access blocks), Network (`sk_buff` packets).',
      hint2:
        'For Ricart–Agrawala (3 nodes P1, P2, P3): trace P1 requesting with T=8 and P3 simultaneously requesting with T=12 — P1 wins tie/lower timestamp so P3 replies immediately while P1 defers P3’s request until exiting CS!',
      solution: `**(a) Mobile OS Features & Components [4M]:**
- *Features:* Aggressive battery/power management (DVFS, Wakelocks, Doze), strict app sandboxing & permissions, touch/sensor UI, Low Memory Killer (LMK).
- *Components (e.g., Android):* Modified Linux Kernel (Binder IPC, Ashmem, Power drivers) → Hardware Abstraction Layer (HAL) → Native C/C++ Libraries & ART Runtime → Application Framework (ActivityManager, PowerManager) → Sandboxed Apps.

**(b) Device Drivers & Types [4M]:**
A **device driver** is kernel code translating generic OS I/O calls into hardware-specific register/DMA commands:
1. **Character Drivers:** Unbuffered sequential byte streams (\`/dev/tty\`, keyboard, mouse, sensors).
2. **Block Drivers:** Fixed-size buffered random-access blocks supporting file systems (NVMe SSD, HDD, USB storage).
3. **Network Drivers:** Packet-oriented (\`sk_buff\`, NAPI) sending/receiving frames via NICs without \`/dev\` file nodes.

**(c) Distributed OS Challenges, Migration & Ricart–Agrawala [12M]:**
- **Design Challenges:** Transparency, heterogeneity, partial failures/fault tolerance, lack of global clock, security, scalability.
- **Data Migration vs. Computation Migration:**
  - *Data Migration:* Transfers the file/block to the requesting node (whole-file or block caching; great for repeated local reads).
  - *Computation Migration:* Ships the RPC call or process itself to the node holding large data (avoids moving gigabytes across the network).
- **Ricart–Agrawala Worked Example (Nodes \`P1, P2, P3\`):**
  1. \`P1\` sends \`REQ(T=8, P1)\` to \`P2, P3\`; simultaneously \`P3\` sends \`REQ(T=12, P3)\` to \`P1, P2\`.
  2. \`P2\` is not interested → replies \`OK\` to both \`P1\` and \`P3\`.
  3. \`P3\` receives \`REQ(8, P1)\`: since \`8 < 12\`, \`P1\` has priority → \`P3\` sends \`OK\` to \`P1\`.
  4. \`P1\` receives \`REQ(12, P3)\`: since \`8 < 12\`, \`P1\` **defers** \`P3\`.
  5. \`P1\` now has both \`OK\`s → **\`P1\` enters CS**!
  6. When \`P1\` exits CS, it sends deferred \`OK\` to \`P3\` → **\`P3\` enters CS**!
  *(Total messages per CS entry = \`2(N − 1) = 4\` messages.)*`,
    },
  ],
};
