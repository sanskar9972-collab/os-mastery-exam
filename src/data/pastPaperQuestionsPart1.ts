import type { ExamPaperQuestion } from '../types/os';

export const PAST_PAPER_QUESTIONS_PART_1: Record<string, ExamPaperQuestion[]> = {
  // =========================================================================
  // 1. EXAM MID-SEM EXAMINATION (FEB 2026) — 40 MARKS, 8 PARTS
  // =========================================================================
  'paper-midsem-feb-2026': [
    {
      id: 'ms26-q1a',
      qNumber: 'Q1(a)',
      marks: 4,
      topicId: 'cpu-scheduling',
      question:
        'Which CPU scheduling algorithms can result in starvation? Describe a concrete workload scenario in which starvation occurs and state how an operating system prevents it.',
      hint1:
        'Starvation happens whenever a scheduler can indefinitely prefer newly arriving jobs over an older waiting job in the Ready Queue.',
      hint2:
        'Compare non-aging Priority, SJF, SRTF, and Multilevel Queue against bounded-wait policies like FCFS and Round Robin. Name the classic OS remedy (Aging).',
      solution: `**Algorithms susceptible to starvation:**
1. **Priority Scheduling (Preemptive & Non-Preemptive):** Low-priority processes wait indefinitely if higher-priority processes keep arriving.
2. **Shortest Job First (SJF) & Shortest Remaining Time First (SRTF):** Long CPU-burst jobs wait indefinitely under a steady stream of short jobs.
3. **Multilevel Queue (strict priority between queues):** Lower queues starve whenever higher queues remain non-empty.

*(FCFS and Round Robin are starvation-free because every ready process reaches the front of the FIFO queue in finite time.)*

**Concrete Starvation Scenario:**
Suppose a batch analytics job \`P_long\` (burst = 120 ms, priority = 10) enters the Ready Queue at \`t = 0\`. Under SRTF (or Priority), if a new 2 ms interactive job (priority = 1) arrives every 2 ms, the dispatcher always picks the incoming short/high-priority job, leaving \`P_long\` waiting forever.

**Prevention — Aging:**
Gradually increase the priority (or decrease the effective burst estimate) of any process that waits in the Ready Queue for a long period (e.g., boost priority by +1 every 15 ms). Eventually, every waiting process reaches the highest priority and executes.`,
    },
    {
      id: 'ms26-q1b',
      qNumber: 'Q1(b)',
      marks: 4,
      topicId: 'os-overview-interrupts',
      question:
        'State the exact reason(s) for the following process state transitions in the 7-state process model:\n(i) Running → Ready state\n(ii) Ready → Suspend-Ready state',
      hint1:
        'Distinguish between voluntary blocking (Running → Blocked for I/O) and involuntary preemption (Running → Ready).',
      hint2:
        'Suspend-Ready means the process is swapped out from main memory (RAM) to secondary storage (swap space) by the Medium-Term Scheduler.',
      solution: `**(i) Running → Ready:**
Occurs when a running process is **involuntarily preempted** without waiting for I/O, or voluntarily yields the CPU:
- **Time Quantum Expiration:** In Round Robin / time-sharing, the hardware interval timer fires an interrupt when the process exhausts its time slice.
- **Higher-Priority Preemption:** A higher-priority (or shorter remaining burst in SRTF) process arrives or wakes up from I/O and preempts the running process.
- **Voluntary Yield:** The process invokes \`sched_yield()\`.

**(ii) Ready → Suspend-Ready:**
Performed by the **Medium-Term Scheduler (Swapper)** when main memory is severely overcommitted:
- **Memory Pressure / Swapping:** RAM has no free frames to admit a higher-priority process or satisfy a page fault, so a lower-priority Ready process is swapped out to disk while still logically ready to run.
- **Degree of Multiprogramming Reduction:** To cure thrashing, the OS temporarily suspends ready processes to free frames for active working sets.`,
    },
    {
      id: 'ms26-q2',
      qNumber: 'Q2',
      marks: 8,
      topicId: 'cpu-scheduling',
      question:
        'A single-core CPU executes three processes P1, P2, and P3 as given below. Only the length of the CURRENT CPU burst is considered as the job size for SJF and SRTF. Draw Gantt charts and compute Completion Time (CT), Turnaround Time (TAT), and Waiting Time (WT) for each process under (a) FCFS, (b) Non-Preemptive SJF, and (c) Preemptive SRTF.',
      givenData: `Process | Arrival Time | Burst Profile
--------+--------------+-------------------------------
P1      | 0            | CPU: 15
P2      | 8            | CPU: 5  -->  I/O: 3  -->  CPU: 6
P3      | 10           | CPU: 2`,
      hint1:
        'Track P2 carefully: after finishing its first CPU burst of 5 units at time T, P2 leaves the CPU for 3 units of I/O (the CPU can run other jobs during I/O!) and re-enters the Ready Queue at time T + 3 with its second CPU burst of 6.',
      hint2:
        'In SRTF, check remaining burst of P1 at t = 8 (15 − 8 = 7 vs P2’s burst 5 → P2 preempts P1!), and again at t = 10 (P2 remaining = 3 vs P3’s burst 2 → P3 preempts P2!).',
      solution: `**(a) FCFS**
- \`[0–15]\` P1 finishes (CT = 15). P2 arrives at 8, P3 at 10.
- \`[15–20]\` P2 runs Burst 1 (5) → starts I/O \`[20–23]\`, returns to Ready Queue at \`t = 23\`.
- \`[20–22]\` P3 runs (2) and finishes (CT = 22).
- \`[22–23]\` CPU IDLE (1 unit) waiting for P2’s I/O.
- \`[23–29]\` P2 runs Burst 2 (6) and finishes (CT = 29).

\`\`\`text
Gantt (FCFS): | P1 (0..15) | P2-1 (15..20) | P3 (20..22) | IDLE (22..23) | P2-2 (23..29) |
P1: CT=15, TAT=15, WT=0
P2: CT=29, TAT=29-8=21, WT=21-(5+6)-3=7   (or 21-11=10 incl. I/O)
P3: CT=22, TAT=22-10=12, WT=12-2=10
Avg TAT = 48/3 = 16.00 | Avg Ready-Queue WT = 17/3 = 5.67
\`\`\`

**(b) Non-Preemptive SJF**
- \`[0–15]\` P1 runs to completion (only job at t=0, CT = 15).
- At \`t = 15\`, Ready = {P2(5), P3(2)} → pick P3 (burst 2).
- \`[15–17]\` P3 finishes (CT = 17).
- \`[17–22]\` P2 runs Burst 1 (5) → I/O \`[22–25]\`.
- \`[22–25]\` CPU IDLE (3 units).
- \`[25–31]\` P2 runs Burst 2 (6) and finishes (CT = 31).

\`\`\`text
Gantt (SJF):  | P1 (0..15) | P3 (15..17) | P2-1 (17..22) | IDLE (22..25) | P2-2 (25..31) |
P1: CT=15, TAT=15, WT=0
P2: CT=31, TAT=31-8=23, WT=23-11-3=9
P3: CT=17, TAT=17-10=7, WT=7-2=5
Avg TAT = 45/3 = 15.00 | Avg Ready-Queue WT = 14/3 = 4.67
\`\`\`

**(c) Preemptive SRTF**
- \`[0–8]\` P1 runs 8 units (rem = 7). At \`t = 8\`, P2 arrives with burst 5 < 7 → **P2 preempts P1**.
- \`[8–10]\` P2 runs 2 units (rem = 3). At \`t = 10\`, P3 arrives with burst 2 < 3 → **P3 preempts P2**.
- \`[10–12]\` P3 runs 2 units and finishes (CT = 12).
- \`[12–15]\` Ready = {P2(rem 3), P1(rem 7)} → P2 finishes Burst 1 at \`t = 15\` → enters I/O \`[15–18]\`, returns at \`t = 18\` with Burst 2 = 6.
- \`[15–18]\` Only P1(rem 7) is ready → P1 runs 3 units (rem = 4 at \`t = 18\`).
- At \`t = 18\`, P2 returns with burst 6 > P1’s rem 4 → P1 continues!
- \`[18–22]\` P1 finishes remaining 4 units (CT = 22).
- \`[22–28]\` P2 runs Burst 2 (6) and finishes (CT = 28).

\`\`\`text
Gantt (SRTF): | P1 (0..8) | P2-1 (8..10) | P3 (10..12) | P2-1 (12..15) | P1 (15..22) | P2-2 (22..28) |
P1: CT=22, TAT=22, WT=22-15=7
P2: CT=28, TAT=28-8=20, WT=20-11-3=6
P3: CT=12, TAT=12-10=2, WT=2-2=0
Avg TAT = 44/3 = 14.67 | Avg Ready-Queue WT = 13/3 = 4.33  (Zero IDLE time!)
\`\`\``,
    },
    {
      id: 'ms26-q3',
      qNumber: 'Q3',
      marks: 4,
      topicId: 'process-synchronization',
      question:
        'Explain in detail the three necessary conditions that any valid solution to the Critical Section Problem must satisfy.',
      hint1:
        'Recall the three canonical criteria from Silberschatz / Tanenbaum: Mutual Exclusion, Progress, and Bounded Waiting.',
      hint2:
        'Be precise about Progress: a process in its Remainder Section must NEVER block other processes from deciding who enters next.',
      solution: `Any valid Critical Section (CS) protocol must satisfy all three conditions:

1. **Mutual Exclusion (Safety):**
   If process \`P_i\` is executing in its Critical Section, no other process may be executing in its Critical Section at the same time. At most one process accesses the shared mutable state concurrently.

2. **Progress (Liveness / No Deadlock):**
   If no process is currently executing in its Critical Section and one or more processes wish to enter, then **only processes not executing in their Remainder Section** may participate in deciding which enters next, and this selection cannot be postponed indefinitely. (Rules out strict alternation where an idle process blocks an active one.)

3. **Bounded Waiting (No Starvation / Fairness):**
   There must exist a finite bound on the number of times other processes are allowed to enter their Critical Sections after a process has made a request to enter its Critical Section and before that request is granted.`,
    },
    {
      id: 'ms26-q4',
      qNumber: 'Q4',
      marks: 5,
      topicId: 'cpu-scheduling',
      question:
        'A real-time system must run two identical voice-call tasks (each executing once every 6 ms and requiring 1 ms of CPU time) together with one video-playback task running at 25 frames per second (requiring 20 ms of CPU time per frame). Determine mathematically whether all timing requirements can be met.',
      hint1:
        'First convert 25 frames per second into a period in milliseconds: T_video = 1000 ms / 25.',
      hint2:
        'Compute total CPU utilization U = Σ (C_i / T_i) and compare it against both the EDF bound (U ≤ 1.0) and the 3-task RMS Liu–Layland bound n(2^(1/n) − 1) ≈ 0.7798.',
      solution: `**Step 1 — Express each periodic task as (Execution Time C_i, Period T_i):**
- Voice Task 1: \`C_1 = 1 ms\`, \`T_1 = 6 ms\` → \`U_1 = 1 / 6 ≈ 0.1667\`
- Voice Task 2: \`C_2 = 1 ms\`, \`T_2 = 6 ms\` → \`U_2 = 1 / 6 ≈ 0.1667\`
- Video Task (25 fps): \`T_3 = 1000 ms / 25 = 40 ms\`, \`C_3 = 20 ms\` → \`U_3 = 20 / 40 = 0.5000\`

**Step 2 — Total CPU Utilization:**
\`\`\`text
U = 1/6 + 1/6 + 20/40 = 2/6 + 1/2 = 1/3 + 1/2 = 5/6 ≈ 0.8333 (83.33%)
\`\`\`

**Step 3 — Feasibility Verdict:**
- **Under EDF (Earliest Deadline First):** Since \`U = 0.8333 ≤ 1.0\`, **YES — all timing requirements can be met!**
- **Under RMS (Rate Monotonic Scheduling):** The Liu–Layland sufficient bound for \`n = 3\` is \`3(2^(1/3) − 1) ≈ 0.7798\`. Because \`0.8333 > 0.7798\`, check exact Response Time Analysis (RTA) for lowest-priority Video (\`T_3 = 40 ms\`):
  - \`R^(0) = 20 ms\`
  - \`R^(1) = 20 + ceil(20/6)*1 + ceil(20/6)*1 = 20 + 4 + 4 = 28 ms\`
  - \`R^(2) = 20 + ceil(28/6)*1 + ceil(28/6)*1 = 20 + 5 + 5 = 30 ms\`
  - \`R^(3) = 20 + ceil(30/6)*1 + ceil(30/6)*1 = 20 + 5 + 5 = 30 ms ≤ 40 ms\` (converged!)
- **Conclusion:** **YES**, all deadlines are met under **both EDF and RMS**!`,
    },
    {
      id: 'ms26-q5',
      qNumber: 'Q5',
      marks: 5,
      topicId: 'os-overview-interrupts',
      question:
        'Suppose a process P is currently running on a CPU. List all possible events that can trigger the Operating System to perform a context switch away from P, justify each event, and illustrate the context-switch mechanism with a neat diagram.',
      hint1:
        'Group triggers into (1) Hardware Interrupts (timer, I/O completion), (2) Voluntary System Calls / Blocking (read, wait, sleep, exit), and (3) Hardware Traps / Exceptions (page fault, divide-by-zero).',
      hint2:
        'Show how the kernel saves P’s CPU registers, PC, and stack pointer into PCB_P and restores PCB_Q before returning to user mode.',
      solution: `**Events that trigger a Context Switch away from running process P:**
1. **Timer Interrupt (Preemption):** P exhausts its Round Robin / CFS time slice; OS moves P to Ready and dispatches the next ready process.
2. **Blocking System Call:** P calls \`read()\`, \`wait()\`, \`sleep()\`, or blocks on a locked mutex/semaphore; OS moves P to Blocked/Waiting so the CPU is not wasted.
3. **I/O Completion Interrupt (Higher-Priority Wakeup):** A device interrupt wakes a higher-priority process Q, causing a preemptive scheduler to switch from P to Q.
4. **Page Fault / Exception Trap:** P accesses a non-resident virtual page; OS suspends P while disk I/O fetches the page and runs another ready process.
5. **Process Termination / Fatal Fault:** P calls \`exit()\` or triggers \`SIGSEGV\` / divide-by-zero; OS terminates P and schedules the next process.

\`\`\`text
Process P (User) ──[Timer IRQ / Syscall / Page Fault]──► Kernel Trap Handler
                                                               │
                                                1. Save PC, SP, Regs → PCB[P]
                                                2. Update state[P] (Ready/Blocked)
                                                3. Scheduler selects next process Q
                                                4. Restore Regs, SP, PC ← PCB[Q]
                                                5. Switch MMU CR3 (Page Table)
                                                               │
Process Q (User) ◄─────────────[IRET / Return to User]─────────┘
\`\`\``,
    },
    {
      id: 'ms26-q6',
      qNumber: 'Q6',
      marks: 5,
      topicId: 'os-overview-interrupts',
      question:
        'A parent process P executes 4 sequential `fork()` calls (`r1 = fork(); r2 = fork(); r3 = fork(); r4 = fork();`) followed by 4 `wait()` calls. Draw and describe the complete process family tree of P and all its descendants using a structured naming convention (`Child1`, `Child2`, `Child12`, etc.).',
      givenData: `r1 = fork();
r2 = fork();
r3 = fork();
r4 = fork();
wait(NULL); wait(NULL); wait(NULL); wait(NULL);`,
      hint1:
        'With n = 4 unconditional sequential fork() calls, every existing process doubles at each call, yielding 2^4 = 16 total processes (1 original parent P + 15 descendants).',
      hint2:
        'At call k (1..4), each existing process spawns a new child that only executes the remaining (4 − k) fork() calls. Naming rule: child created by X at call k is X + digit k.',
      solution: `**Total Processes Created:** \`2^4 = 16\` processes (**1 original parent \`P\` + 15 descendants**).

**Naming Convention:** If process \`X\` spawns a child at \`fork()\` call \`k ∈ {1,2,3,4}\`, name the child \`Child<parent_digits><k>\`.

**Direct Children of \`P\` (4 children):**
- Call 1 → \`Child1\` (executes calls 2, 3, 4 → produces \`2^3 = 8\` processes in its subtree)
- Call 2 → \`Child2\` (executes calls 3, 4 → produces \`2^2 = 4\` processes)
- Call 3 → \`Child3\` (executes call 4 → produces \`2^1 = 2\` processes)
- Call 4 → \`Child4\` (executes 0 more forks → \`1\` leaf process)

\`\`\`text
P (root)
├── Child1          [spawned at r1]
│   ├── Child12     [spawned at r2]
│   │   ├── Child123  [spawned at r3]
│   │   │   └── Child1234 [spawned at r4]
│   │   └── Child124  [spawned at r4]
│   ├── Child13     [spawned at r3]
│   │   └── Child134  [spawned at r4]
│   └── Child14     [spawned at r4]
├── Child2          [spawned at r2]
│   ├── Child23     [spawned at r3]
│   │   └── Child234  [spawned at r4]
│   └── Child24     [spawned at r4]
├── Child3          [spawned at r3]
│   └── Child34     [spawned at r4]
└── Child4          [spawned at r4]
\`\`\`

**Role of the 4 \`wait()\` calls:** Each process waits for all direct children it spawned (leaf processes have 0 children so \`wait()\` returns \`-1\` immediately; \`P\` reaps all 4 direct children cleanly in bottom-up order, preventing zombies).`,
    },
    {
      id: 'ms26-q7',
      qNumber: 'Q7',
      marks: 5,
      topicId: 'os-overview-interrupts',
      question:
        'Suppose a parent process terminates before its child process (created via `fork()`) finishes execution. What happens to the child process, what is it called, and how does the UNIX/Linux Operating System handle it?',
      hint1:
        'Distinguish carefully between an Orphan process (parent dies first) and a Zombie process (child dies first and parent has not called wait()).',
      hint2:
        'Explain reparenting to PID 1 (`init` / `systemd` or the nearest subreaper) and how PID 1 periodically calls `wait()` to prevent permanent zombies.',
      solution: `**1. What happens to the child:**
The child continues executing normally — terminating a parent does **not** automatically kill its child. The child becomes an **Orphan Process**.

**2. How UNIX/Linux handles it (Reparenting):**
- Inside the parent’s \`exit()\` kernel path (\`exit_notify()\` / \`forget_original_parent()\`), the kernel scans the parent’s child list.
- Every living child’s \`ppid\` (parent PID) is immediately reassigned (**reparented**) to **PID 1** (\`init\` / \`systemd\`, or the nearest registered \`PR_SET_CHILD_SUBREAPER\` ancestor in modern Linux).
- When the orphan eventually terminates, the kernel sends \`SIGCHLD\` to PID 1.
- PID 1 runs a perpetual reaping loop calling \`wait()\` / \`waitpid()\`, collecting the exit status and freeing the child’s PCB/PID table entry so it does **not** remain a zombie forever.

*(Contrast: If the **child** terminates first and the living parent never calls \`wait()\`, the child becomes a **Zombie** occupying a PID entry until reaped.)*`,
    },
  ],

  // =========================================================================
  // 2. EXAM SEMESTER TEST 2 (MAR 2026) — 2 FULL QUESTIONS
  // =========================================================================
  'paper-test2-mar-2026': [
    {
      id: 'st26-q1',
      qNumber: 'Q1',
      marks: 10,
      topicId: 'deadlocks',
      question:
        'Consider a system snapshot with five processes (P0–P4) and four resource types (A, B, C, D) as shown below.\n(i) Find the total number of instances of resources A, B, C, and D in the system.\n(ii) Compute the Need matrix.\n(iii) Using Banker’s Algorithm, determine whether the system is in a safe state and show a complete Safe Sequence with Work vector updates.',
      givenData: `Process | Allocation (A B C D) | Max (A B C D)      | Available (A B C D)
--------+----------------------+--------------------+--------------------
P0      | 4  0  0  1           | 6  0  1  2         | 3  2  1  1
P1      | 1  1  0  0           | 2  7  5  0         |
P2      | 1  2  5  4           | 2  3  5  6         |
P3      | 0  6  3  3           | 1  6  5  3         |
P4      | 0  2  1  2           | 1  6  5  6         |`,
      hint1:
        'Total Resources = Column Sum of Allocation + Available. Need[i] = Max[i] − Allocation[i] element-wise.',
      hint2:
        'Start with Work = (3, 2, 1, 1). Compare each row of Need against Work: P0 needs (2,0,1,1) ≤ (3,2,1,1)! Add P0’s Allocation to Work and continue.',
      solution: `**(i) Total System Resources (Σ Allocation + Available):**
- \`A = (4+1+1+0+0) + 3 = 6 + 3 = 9\`
- \`B = (0+1+2+6+2) + 2 = 11 + 2 = 13\`
- \`C = (0+0+5+3+1) + 1 = 9 + 1 = 10\`
- \`D = (1+0+4+3+2) + 1 = 10 + 1 = 11\`
**Total = (9, 13, 10, 11)**

**(ii) Need Matrix (\`Need = Max − Allocation\`):**
\`\`\`text
P0: (6,0,1,2) - (4,0,0,1) = (2, 0, 1, 1)
P1: (2,7,5,0) - (1,1,0,0) = (1, 6, 5, 0)
P2: (2,3,5,6) - (1,2,5,4) = (1, 1, 0, 2)
P3: (1,6,5,3) - (0,6,3,3) = (1, 0, 2, 0)
P4: (1,6,5,6) - (0,2,1,2) = (1, 4, 4, 4)
\`\`\`

**(iii) Banker’s Safety Algorithm Trace (\`Work = (3, 2, 1, 1)\`):**
1. **P0:** \`Need(2,0,1,1) ≤ Work(3,2,1,1)\` ✓ → \`Work = (3,2,1,1) + (4,0,0,1) = (7, 2, 1, 2)\`
2. **P2:** \`Need(1,1,0,2) ≤ Work(7,2,1,2)\` ✓ → \`Work = (7,2,1,2) + (1,2,5,4) = (8, 4, 6, 6)\`
3. **P3:** \`Need(1,0,2,0) ≤ Work(8,4,6,6)\` ✓ → \`Work = (8,4,6,6) + (0,6,3,3) = (8, 10, 9, 9)\`
4. **P1:** \`Need(1,6,5,0) ≤ Work(8,10,9,9)\` ✓ → \`Work = (8,10,9,9) + (1,1,0,0) = (9, 11, 9, 9)\`
5. **P4:** \`Need(1,4,4,4) ≤ Work(9,11,9,9)\` ✓ → \`Work = (9,11,9,9) + (0,2,1,2) = (9, 13, 10, 11)\` (= Total!)

**Verdict:** System is in a **SAFE STATE**. Safe Sequence: **\`<P0, P2, P3, P1, P4>\`** (other valid safe orders such as \`<P0, P2, P3, P4, P1>\` also work).`,
    },
    {
      id: 'st26-q2',
      qNumber: 'Q2',
      marks: 10,
      topicId: 'process-synchronization',
      question:
        'In a FIFO restaurant service model, arriving customers draw strictly increasing numbered tickets from a Sequencer, and a chef announces an Eventcount representing the smallest unserved ticket number (next customer to be served). Implement the Sequencer, Ticketing, and Eventcount (`read`, `advance`, `await`) primitives using POSIX mutexes and condition variables, along with complete Customer and Chef thread implementations.',
      hint1:
        'A Sequencer needs a mutex-protected counter (`ticket()` atomically returns `val++`). An Eventcount needs a mutex, a condition variable, and an integer `count` (`await(v)` waits in a `while (count < v)` loop).',
      hint2:
        'Use `pthread_cond_broadcast()` inside `advance()` (not `signal()`!) so the specific waiting customer whose ticket equals `count` is guaranteed to wake up — and check how the chef waits when no customers have taken tickets yet.',
      solution: `**Design (Mutex + Condition Variables — Mesa Semantics):**
- **Sequencer \`S\`:** Issues unique strictly increasing tickets \`0, 1, 2, ...\` atomically.
- **Eventcount \`E_served\`:** Tracks the ticket number currently being called by the chef.
- **Eventcount \`E_arrived\`:** Tracks total tickets issued so the chef sleeps when no customers are waiting.

\`\`\`c
typedef struct {
    int val;
    pthread_mutex_t mtx;
} Sequencer;

int ticket(Sequencer *s) {
    pthread_mutex_lock(&s->mtx);
    int t = s->val++;
    pthread_mutex_unlock(&s->mtx);
    return t;
}

typedef struct {
    int count;
    pthread_mutex_t mtx;
    pthread_cond_t cv;
} Eventcount;

int ec_read(Eventcount *e) {
    pthread_mutex_lock(&e->mtx);
    int v = e->count;
    pthread_mutex_unlock(&e->mtx);
    return v;
}

void ec_advance(Eventcount *e) {
    pthread_mutex_lock(&e->mtx);
    e->count++;
    pthread_cond_broadcast(&e->cv); // Wake all waiters; only matching ticket proceeds
    pthread_mutex_unlock(&e->mtx);
}

void ec_await(Eventcount *e, int target) {
    pthread_mutex_lock(&e->mtx);
    while (e->count < target) {     // Always while() against spurious wakeups
        pthread_cond_wait(&e->cv, &e->mtx);
    }
    pthread_mutex_unlock(&e->mtx);
}

// Shared instances: seq.val = 0, arrived.count = 0, served.count = 0
void *customer_thread(void *arg) {
    int my_ticket = ticket(&seq);       // Strictly FIFO ticket number (0, 1, 2...)
    ec_advance(&arrived);               // Notify chef a customer arrived
    ec_await(&served, my_ticket + 1);   // Wait until chef serves my_ticket
    eat_order(my_ticket);
    return NULL;
}

void *chef_thread(void *arg) {
    int next_to_serve = 0;
    while (1) {
        ec_await(&arrived, next_to_serve + 1); // Sleep if no unserved customer yet
        cook_order(next_to_serve);
        ec_advance(&served);                   // Announce ticket served
        next_to_serve++;
    }
}
\`\`\`

**Why this guarantees strict FIFO & zero deadlock:** Tickets are monotonically unique, each customer blocks only on its own \`my_ticket + 1\`, and the chef strictly increments \`served\` one ticket at a time.`,
    },
  ],

  // =========================================================================
  // 3. EXAM END-SEM EXAMINATION (APR 2026) — 80 MARKS, 8 QUESTIONS
  // =========================================================================
  'paper-endsem-apr-2026': [
    {
      id: 'es26-q1',
      qNumber: 'Q1',
      marks: 10,
      topicId: 'threads-concurrency',
      question:
        '(a) [5M] Differentiate between User-Level Threads (ULT) and Kernel-Level Threads (KLT). When is each preferable, and how do their context-switch costs compare?\n(b) [5M] In a lecture hall, the first student entering must call `turnOnSwitch()` (lights/fans) and the last student leaving must call `turnOffSwitch()`. Write (i) shared synchronization variables & initial values, (ii) `EnterClassRoom()`, and (iii) `ExitClassRoom()` safely without race conditions.',
      hint1:
        'For (a), compare kernel visibility, blocking syscalls, multicore parallelism, and user-space vs kernel-trap switch overhead.',
      hint2:
        'For (b), this is the classic "Lightswitch" pattern: protect `student_count` with a mutex `mtx` (initialized to 1). Call `turnOnSwitch()` when `++count == 1` and `turnOffSwitch()` when `--count == 0` INSIDE the mutex!',
      solution: `**(a) User-Level Threads (ULT) vs Kernel-Level Threads (KLT):**
- **Management & Switching:** ULTs are managed by a user-space library (e.g., green threads/fibers) — switching saves only user registers + SP (**no kernel trap**, ~10–50 ns). KLTs are scheduled by the OS kernel — switching crosses user↔kernel mode (~1–5 µs, ~10–100× slower).
- **Blocking & Parallelism:** If one ULT makes a blocking syscall, the entire process blocks (kernel sees 1 thread) and ULTs cannot run across multiple cores (Many-to-One). KLTs run in true parallel on multicore CPUs and one blocking KLT does not halt sibling threads.
- **When preferable:** ULTs shine for massive I/O-multiplexed concurrency (millions of coroutines/async tasks with non-blocking I/O); KLTs are required for CPU-bound multicore parallelism and blocking I/O workloads.

**(b) Lecture Hall Light/Fan Synchronization (Lightswitch Pattern):**
\`\`\`c
// (i) Shared variables & initial values
int student_count = 0;
semaphore mtx = 1; // Binary mutex protecting student_count & switch

// (ii) EnterClassRoom()
void EnterClassRoom() {
    wait(mtx);
    student_count++;
    if (student_count == 1) {
        turnOnSwitch();   // First student turns ON lights/fans
    }
    signal(mtx);
}

// (iii) ExitClassRoom()
void ExitClassRoom() {
    wait(mtx);
    student_count--;
    if (student_count == 0) {
        turnOffSwitch();  // Last student turns OFF lights/fans
    }
    signal(mtx);
}
\`\`\`
*(Holding \`mtx\` around \`turnOnSwitch()\` / \`turnOffSwitch()\` prevents a race where a leaving student turns the switch OFF right after a newly entering student checked \`student_count == 1\`.)*`,
    },
    {
      id: 'es26-q2',
      qNumber: 'Q2',
      marks: 10,
      topicId: 'memory-virtual-memory',
      question:
        'A system uses a 3-level paging scheme. Regular main memory access time is 100 ns, page fault service time is 5 ms, and TLB lookup time is negligible (0 ns). An average instruction requires 80 ns of CPU execution time plus 3 memory accesses (1 instruction fetch + 2 data accesses). Given a TLB hit ratio of 80% and a page fault rate of 1 in 10,000 instructions, compute the effective average instruction execution time.',
      hint1:
        'First compute the Effective Memory Access Time (EMAT) for ONE memory access under 3-level paging: TLB hit costs 1 RAM access (100 ns); TLB miss must walk 3 page-table levels + 1 data fetch = 4 RAM accesses (400 ns)!',
      hint2:
        'Multiply EMAT by 3 memory accesses per instruction, add 80 ns CPU time, and add the per-instruction page fault penalty `(1 / 10,000) × 5,000,000 ns`!',
      solution: `**Step 1 — Cost of ONE Memory Access (excluding page faults):**
- **TLB Hit (80% = 0.80):** \`0 ns (TLB) + 1 × 100 ns (RAM) = 100 ns\`
- **TLB Miss (20% = 0.20):** Must traverse **3 page-table levels** in RAM + **1 actual data/instruction fetch** = \`4 × 100 ns = 400 ns\`
\`\`\`text
EMAT_per_access = 0.80 × 100 ns + 0.20 × 400 ns
                = 80 ns + 80 ns = 160 ns
\`\`\`

**Step 2 — Cost of 3 Memory Accesses per Instruction:**
\`\`\`text
Memory_time_per_instr = 3 × 160 ns = 480 ns
\`\`\`

**Step 3 — Page Fault Penalty per Instruction:**
- Page fault service time = \`5 ms = 5,000,000 ns\`
- Page fault rate = \`1 / 10,000 = 10^(-4)\` per instruction
\`\`\`text
PF_penalty_per_instr = (1 / 10,000) × 5,000,000 ns = 500 ns
\`\`\`

**Step 4 — Effective Average Instruction Execution Time:**
\`\`\`text
Effective Instruction Time = CPU_time + Memory_time + PF_penalty
                           = 80 ns + 480 ns + 500 ns
                           = 1,060 ns  (1.06 µs)
\`\`\`
*(Note: If the 1/10,000 rate is interpreted as per memory access rather than per instruction, the PF term becomes \`3 × 500 = 1,500 ns\`, giving \`2,060 ns\`; since the question explicitly says "1 in 10,000 instructions", **1,060 ns** is the exact answer.)*`,
    },
    {
      id: 'es26-q3',
      qNumber: 'Q3',
      marks: 10,
      topicId: 'ipc',
      question:
        'Consider the following `pipe(fd)` and `fork()` program (assume line-buffered stdout / immediate flush on `\\n`). List ALL possible outputs of this program and explain the scheduling interleaving that produces each output.',
      givenData: `int fd[2];
pipe(fd);
if (fork() == 0) {          // Child
    printf("child1\\n");
    read(fd[0], buf, 1);    // Blocks until parent writes!
    printf("child2\\n");
} else {                    // Parent
    printf("parent1\\n");
    write(fd[1], "x", 1);   // Unblocks child's read()
    wait(NULL);             // Blocks until child exits!
    printf("parent2\\n");
}`,
      hint1:
        'Identify the strict happens-before (DAG) constraints: (1) child1 → read → child2, (2) parent1 → write → wait → parent2, (3) write → read (pipe sync), and (4) child2 → parent2 (wait() sync).',
      hint2:
        'Check which pairs CAN interleave! Only `child1` and `parent1` have no ordering constraint between them, whereas `child2` MUST come after BOTH `child1` and `parent1`, and `parent2` MUST always be last!',
      solution: `**Happens-Before Constraints (DAG):**
1. Within Child: \`child1 → read() → child2\`
2. Within Parent: \`parent1 → write() → wait() → parent2\`
3. Across Pipe: \`parent1 → write() → read() → child2\` (so \`child2\` CANNOT print before \`parent1\`!)
4. Across \`wait()\`: \`child2 → child exit → wait() returns → parent2\` (so \`parent2\` MUST always be printed **last**!)

**Therefore:**
- \`child1\` and \`parent1\` are **concurrent** (either may print first).
- \`child2\` must follow **both** \`child1\` and \`parent1\`.
- \`parent2\` must follow \`child2\`.

**ALL Possible Outputs (Exactly 2 valid topological orders):**

**Output 1 (Child runs first):**
\`\`\`text
child1
parent1
child2
parent2
\`\`\`
*Trace:* Child prints \`child1\`, blocks in \`read()\`. Parent prints \`parent1\`, writes byte to pipe, blocks in \`wait()\`. Child wakes, prints \`child2\`, exits. Parent wakes from \`wait()\` and prints \`parent2\`.

**Output 2 (Parent runs first):**
\`\`\`text
parent1
child1
child2
parent2
\`\`\`
*Trace:* Parent prints \`parent1\`, writes byte into kernel pipe buffer, blocks in \`wait()\`. Child prints \`child1\`, reads buffered byte immediately without blocking, prints \`child2\`, exits. Parent wakes and prints \`parent2\`.`,
    },
    {
      id: 'es26-q4',
      qNumber: 'Q4',
      marks: 10,
      topicId: 'process-synchronization',
      question:
        'Discuss the Critical Section problem in detail (structure + three requirements) and write the complete semaphore-based algorithm for the First Readers–Writers Problem, explaining how mutual exclusion and reader concurrency are preserved.',
      hint1:
        'Structure: Entry Section → Critical Section → Exit Section → Remainder Section. Requirements: Mutual Exclusion, Progress, Bounded Waiting.',
      hint2:
        'Use `rw_mutex = 1` (shared between writers and the first/last reader), `mutex = 1` (protects `read_count`), and `read_count = 0`.',
      solution: `**Critical Section Problem:**
When cooperating processes share writable data, concurrent execution can produce race conditions. Each process is divided into:
\`Entry Section → Critical Section → Exit Section → Remainder Section\`.
A valid solution must guarantee **Mutual Exclusion**, **Progress**, and **Bounded Waiting**.

**First Readers–Writers Problem (Readers Preference) with Semaphores:**
- Multiple readers may read simultaneously; writers require exclusive access.
- Shared state: \`semaphore rw_mutex = 1, mutex = 1; int read_count = 0;\`

\`\`\`c
// WRITER PROCESS
void writer() {
    while (1) {
        wait(rw_mutex);      // Acquire exclusive access to shared resource
        /* ... write data ... */
        signal(rw_mutex);    // Release exclusive access
    }
}

// READER PROCESS
void reader() {
    while (1) {
        wait(mutex);         // Lock read_count
        read_count++;
        if (read_count == 1)
            wait(rw_mutex);  // First reader locks out writers
        signal(mutex);       // Allow other readers to enter concurrently

        /* ... read data (multiple readers allowed here!) ... */

        wait(mutex);
        read_count--;
        if (read_count == 0)
            signal(rw_mutex); // Last reader unblocks waiting writer
        signal(mutex);
    }
}
\`\`\`

**Key Trade-off:** Provides maximum reader concurrency, but a continuous stream of readers can **starve** a waiting writer (solved by adding a FIFO **turnstile** semaphore in the fair Readers–Writers variant).`,
    },
    {
      id: 'es26-q5',
      qNumber: 'Q5',
      marks: 10,
      topicId: 'deadlocks',
      question:
        'A system has four resource types with Total instances A = 6, B = 4, C = 4, D = 2 and the Allocation and Max matrices shown below.\n(i) Compute the Available vector and Need matrix.\n(ii) Is the system in a safe state? Justify.\n(iii) Is the system currently deadlocked? Explain the distinction.\n(iv) If P3 requests (2, 1, 0, 0), can Banker’s Algorithm grant it immediately?',
      givenData: `Total Resources: A = 6, B = 4, C = 4, D = 2

Process | Allocation (A B C D) | Max (A B C D)
--------+----------------------+--------------
P0      | 2  0  1  1           | 3  2  1  1
P1      | 1  1  0  0           | 1  2  0  2
P2      | 1  0  1  0           | 3  2  1  0
P3      | 0  1  0  1           | 2  1  0  1`,
      hint1:
        'Sum Allocation columns first: ΣAlloc = (4, 2, 2, 2), so Available = Total − ΣAlloc = (2, 2, 2, 0). Compute Need = Max − Allocation.',
      hint2:
        'Check P3’s Need = (2,0,0,0) and P0’s Need = (1,2,0,0) against Available = (2,2,2,0)! For part (iv), check Request ≤ Need FIRST before even testing Available!',
      solution: `**(i) Available Vector & Need Matrix:**
- \`Σ Allocation = (2+1+1+0, 0+1+0+1, 1+0+1+0, 1+0+0+1) = (4, 2, 2, 2)\`
- \`Available = (6, 4, 4, 2) − (4, 2, 2, 2) = (2, 2, 2, 0)\`

\`\`\`text
Need = Max - Allocation:
P0: (3,2,1,1) - (2,0,1,1) = (1, 2, 0, 0)
P1: (1,2,0,2) - (1,1,0,0) = (0, 1, 0, 2)
P2: (3,2,1,0) - (1,0,1,0) = (2, 2, 0, 0)
P3: (2,1,0,1) - (0,1,0,1) = (2, 0, 0, 0)
\`\`\`

**(ii) Safety Check (\`Work = (2, 2, 2, 0)\`):**
1. **P0:** \`Need(1,2,0,0) ≤ (2,2,2,0)\` ✓ → \`Work = (2,2,2,0) + (2,0,1,1) = (4, 2, 3, 1)\`
2. **P3:** \`Need(2,0,0,0) ≤ (4,2,3,1)\` ✓ → \`Work = (4,2,3,1) + (0,1,0,1) = (4, 3, 3, 2)\`
3. **P1:** \`Need(0,1,0,2) ≤ (4,3,3,2)\` ✓ → \`Work = (4,3,3,2) + (1,1,0,0) = (5, 4, 3, 2)\`
4. **P2:** \`Need(2,2,0,0) ≤ (5,4,3,2)\` ✓ → \`Work = (5,4,3,2) + (1,0,1,0) = (6, 4, 4, 2)\` (= Total!)
- **YES — System is in a SAFE STATE** (e.g., \`<P0, P3, P1, P2>\`).

**(iii) Is the system deadlocked?**
- **NO.** Every safe state is guaranteed deadlock-free. (Even an unsafe state is not necessarily deadlocked — deadlock occurs only when processes form an actual circular wait on currently ungrantable requests.)

**(iv) Can P3’s request \`(2, 1, 0, 0)\` be granted immediately?**
- **Step 1 Check:** \`Request_3 ≤ Need_3\`?
  \`Request_3 = (2, 1, 0, 0)\` vs \`Need_3 = (2, 0, 0, 0)\`.
  For resource B, \`1 > 0\`! **ERROR — Request exceeds P3’s declared maximum claim!**
- **Verdict:** **NO — Rejected immediately** (violates \`Request ≤ Need\`).`,
    },
    {
      id: 'es26-q6',
      qNumber: 'Q6',
      marks: 10,
      topicId: 'storage-file-systems',
      question:
        '(a) [5M] Explain logical file structure and compare the three primary file access methods (Sequential, Direct/Relative, and Indexed).\n(b) [5M] Explain the necessity of Copy-on-Write (CoW) in modern virtual memory systems with a concrete `fork()` example.',
      hint1:
        'For (a), cover byte streams vs fixed/variable records, then contrast pointer-based sequential reads, O(1) block-number direct access, and index-table lookups.',
      hint2:
        'For (b), consider what happens if a 2 GB process calls `fork()` immediately followed by `exec()` without CoW versus with CoW read-only shared page table entries.',
      solution: `**(a) File Structure & Access Methods:**
- **File Structure:** OS views files as unstructured byte streams (UNIX/Linux), fixed-length records, or variable-length keyed records.
- **1. Sequential Access:** Reads/writes advance a file offset sequentially (\`read_next\`, \`write_next\`, \`rewind\`). Ideal for tapes, logs, and compilers.
- **2. Direct (Relative) Access:** File is a numbered array of fixed-size logical blocks; \`seek(n)\` + \`read(n)\` jumps to block \`n\` in \`O(1)\`. Essential for databases.
- **3. Indexed Access:** Maintains an index table mapping keys to block pointers; binary-searches the index, then directly fetches the block (e.g., B+ trees in DBMS).

**(b) Necessity of Copy-on-Write (CoW):**
- Without CoW, calling \`fork()\` on a 2 GB parent process would eagerly duplicate all 512,000 physical pages — even though 99% of \`fork()\` calls are immediately followed by \`exec()\`, which discards the entire address space!
- **With CoW:** \`fork()\` only duplicates the page table and marks shared pages **Read-Only + CoW** in both parent and child PTEs.
- **Example:** Parent and child share frames A, B, and C. If the child writes to Page C, the MMU triggers a protection page fault → kernel allocates a new frame \`C'\`, copies Page C into \`C'\`, maps child’s PTE to \`C'\` as Read-Write, and resumes the write. Frames A and B remain shared with **zero unnecessary copying**.`,
    },
    {
      id: 'es26-q7',
      qNumber: 'Q7',
      marks: 10,
      topicId: 'memory-virtual-memory',
      question:
        'Given the page reference string below and a main memory of 5 initially empty frames, calculate the total number of page faults, Hit Ratio, and Miss (Fault) Ratio under (a) FIFO and (b) LRU page replacement policies with a step-by-step frame trace.',
      givenData: `Reference String (15 references):
13, 18, 12, 13, 19, 11, 16, 13, 18, 19, 13, 16, 12, 11, 13

Frames = 5 (initially empty)`,
      hint1:
        'With 5 frames, the first 5 DISTINCT pages (13, 18, 12, 19, 11) fill all 5 frames with compulsory misses (note the second 13 at position 4 is a HIT!).',
      hint2:
        'At reference #7 (page 16), the frames are full {13, 18, 12, 19, 11}: FIFO evicts the oldest loaded page (13), whereas LRU evicts the least recently used page (12 — because 13 was used at pos 4 and 18 at pos 2? Wait: check pos 2 vs pos 3 carefully! 18 was at pos 2, 12 at pos 3 → LRU evicts 18!).',
      solution: `**Total References = 15**

**(a) FIFO (5 Frames — evicts earliest loaded page):**
\`\`\`text
Ref# | Page | Frames (oldest -> newest)     | Status
-----+------+-------------------------------+-------
  1  |  13  | [13]                          | MISS (1)
  2  |  18  | [13, 18]                      | MISS (2)
  3  |  12  | [13, 18, 12]                  | MISS (3)
  4  |  13  | [13, 18, 12]                  | HIT
  5  |  19  | [13, 18, 12, 19]              | MISS (4)
  6  |  11  | [13, 18, 12, 19, 11]          | MISS (5)
  7  |  16  | [18, 12, 19, 11, 16] (ev 13)  | MISS (6)
  8  |  13  | [12, 19, 11, 16, 13] (ev 18)  | MISS (7)
  9  |  18  | [19, 11, 16, 13, 18] (ev 12)  | MISS (8)
 10  |  19  | [19, 11, 16, 13, 18]          | HIT
 11  |  13  | [19, 11, 16, 13, 18]          | HIT
 12  |  16  | [19, 11, 16, 13, 18]          | HIT
 13  |  12  | [11, 16, 13, 18, 12] (ev 19)  | MISS (9)
 14  |  11  | [11, 16, 13, 18, 12]          | HIT
 15  |  13  | [11, 16, 13, 18, 12]          | HIT
\`\`\`
- **FIFO Results:** **9 Page Faults**, **6 Hits** → **Hit Ratio = 6/15 = 40.0%**, **Miss Ratio = 9/15 = 60.0%**.

**(b) LRU (5 Frames — evicts least recently used page):**
\`\`\`text
Ref# | Page | Frames (LRU -> MRU)           | Status
-----+------+-------------------------------+-------
  1  |  13  | [13]                          | MISS (1)
  2  |  18  | [13, 18]                      | MISS (2)
  3  |  12  | [13, 18, 12]                  | MISS (3)
  4  |  13  | [18, 12, 13]                  | HIT
  5  |  19  | [18, 12, 13, 19]              | MISS (4)
  6  |  11  | [18, 12, 13, 19, 11]          | MISS (5)
  7  |  16  | [12, 13, 19, 11, 16] (ev 18)  | MISS (6)
  8  |  13  | [12, 19, 11, 16, 13]          | HIT
  9  |  18  | [19, 11, 16, 13, 18] (ev 12)  | MISS (7)
 10  |  19  | [11, 16, 13, 18, 19]          | HIT
 11  |  13  | [11, 16, 18, 19, 13]          | HIT
 12  |  16  | [11, 18, 19, 13, 16]          | HIT
 13  |  12  | [18, 19, 13, 16, 12] (ev 11)  | MISS (8)
 14  |  11  | [19, 13, 16, 12, 11] (ev 18)  | MISS (9)
 15  |  13  | [19, 16, 12, 11, 13]          | HIT
\`\`\`
- **LRU Results:** **9 Page Faults**, **6 Hits** → **Hit Ratio = 6/15 = 40.0%**, **Miss Ratio = 9/15 = 60.0%**.`,
    },
    {
      id: 'es26-q8',
      qNumber: 'Q8',
      marks: 10,
      topicId: 'distributed-os',
      question:
        'Compare the advantages of Distributed Systems over (i) Centralized systems, (ii) Independent PCs, and (iii) Parallel multiprocessor systems. Then explain the key characteristics and transparency dimensions of a Distributed Operating System.',
      hint1:
        'Contrast price/performance & fault isolation (vs Centralized), resource sharing & collaboration (vs Independent PCs), and horizontal scalability beyond shared-bus bottlenecks (vs Parallel SMP).',
      hint2:
        'List the core Transparency properties (Access, Location, Migration, Replication, Concurrency, Failure) plus lack of global clock / shared memory.',
      solution: `**Advantages of Distributed Systems:**
1. **Over Centralized Mainframes:** Better price-to-performance ratio (commodity clusters), **no single point of failure** (graceful degradation), and incremental horizontal scalability.
2. **Over Independent PCs:** Seamless **resource sharing** (printers, distributed file systems, GPUs), real-time collaboration, and unified global namespace/authentication.
3. **Over Tightly-Coupled Parallel Systems (SMP):** Parallel systems hit shared-memory bus/cache-coherence walls at tens of cores, whereas distributed systems scale to thousands of nodes over commodity networks and span geographic regions.

**Key Characteristics of a Distributed OS:**
- **Single-System Image (Transparency):**
  - *Access & Location Transparency:* Users access local and remote files/services identically without knowing physical host addresses.
  - *Migration & Replication Transparency:* Processes/data move or replicate automatically for load balancing and fault tolerance.
  - *Concurrency & Failure Transparency:* Concurrent access is serialized and partial node crashes are masked.
- **No Shared Physical Memory & No Global Clock:** Coordination relies purely on message passing (RPC/MPI) and logical/synchronized clocks (Lamport, Vector, NTP).`,
    },
  ],

  // =========================================================================
  // 4. EXAM TIMED QUIZ 1 (FEB 2025) — 15 MARKS, 8 EXAM-READY QUESTIONS
  // =========================================================================
  'paper-quiz1-feb-2025': [
    {
      id: 'qz1-q1',
      qNumber: 'Q1',
      marks: 2,
      topicId: 'cpu-scheduling',
      question:
        'Compare the completion order of processes P1(AT=0, BT=5), P2(AT=1, BT=7), and P3(AT=3, BT=4) under FCFS versus Round Robin with time quantum `q = 2`.',
      hint1:
        'Under FCFS, processes always finish strictly in arrival order: P1 → P2 → P3.',
      hint2:
        'Trace Round Robin carefully with a FIFO Ready Queue: when a process finishes its quantum at the same instant a new process arrives, enqueue the arriving process first (or check both conventions — P1 finishes at t=11, P3 at t=13, P2 at t=16!).',
      solution: `**FCFS Order:** \`P1 (0..5) → P2 (5..12) → P3 (12..16)\` → Completion order: **P1, P2, P3**.

**Round Robin (\`q = 2\`):**
\`\`\`text
t=0..2  : P1 (rem 3) | P2 arrives at 1 → Q: [P2, P1]
t=2..4  : P2 (rem 5) | P3 arrives at 3 → Q: [P1, P3, P2]
t=4..6  : P1 (rem 1) | Q: [P3, P2, P1]
t=6..8  : P3 (rem 2) | Q: [P2, P1, P3]
t=8..10 : P2 (rem 3) | Q: [P1, P3, P2]
t=10..11: P1 (rem 0) → P1 FINISHES (t=11)
t=11..13: P3 (rem 0) → P3 FINISHES (t=13)
t=13..16: P2 (rem 0) → P2 FINISHES (t=16)
\`\`\`
**RR Completion Order:** **P1, P3, P2** (different from FCFS!).`,
    },
    {
      id: 'qz1-q2',
      qNumber: 'Q2',
      marks: 2,
      topicId: 'cpu-scheduling',
      question:
        'Four processes P1, P2, P3, and P4 all arrive at `t = 0` with CPU bursts `8, 7, 2, 4` ms respectively. Compute the exact absolute difference between the Average Turnaround Time of Non-Preemptive SJF and Round Robin (`q = 4` ms).',
      hint1:
        'Under SJF (all AT=0), sort bursts ascending: P3(2), P4(4), P2(7), P1(8). Sum the four completion times and divide by 4.',
      hint2:
        'Under RR(q=4) starting in P1, P2, P3, P4 order: P1 runs [0–4] (rem 4), P2 [4–8] (rem 3), P3 [8–10] (done!), P4 [10–14] (done!), P1 [14–18] (done!), P2 [18–21] (done!).',
      solution: `**1. Non-Preemptive SJF (\`P3(2) → P4(4) → P2(7) → P1(8)\`):**
- Completion (= TAT since all AT = 0): \`P3 = 2\`, \`P4 = 6\`, \`P2 = 13\`, \`P1 = 21\`
- \`Avg TAT (SJF) = (2 + 6 + 13 + 21) / 4 = 42 / 4 = 10.50 ms\`

**2. Round Robin (\`q = 4 ms\`):**
\`\`\`text
| P1 (0..4) | P2 (4..8) | P3 (8..10) | P4 (10..14) | P1 (14..18) | P2 (18..21) |
\`\`\`
- Completion (= TAT): \`P3 = 10\`, \`P4 = 14\`, \`P1 = 18\`, \`P2 = 21\`
- \`Avg TAT (RR) = (10 + 14 + 18 + 21) / 4 = 63 / 4 = 15.75 ms\`

**Absolute Difference:** \`|15.75 − 10.50| = 5.25 ms\`.`,
    },
    {
      id: 'qz1-q3',
      qNumber: 'Q3',
      marks: 2,
      topicId: 'cpu-scheduling',
      question:
        'Three processes arrive at times `0, 2, 6` with CPU bursts `10, 20, 30` respectively. How many context switches occur under Preemptive SRTF (excluding the initial dispatch at `t = 0` and final exit)?',
      hint1:
        'Check remaining burst of P1 at t = 2 (10 − 2 = 8 vs P2’s burst 20) and at t = 6 (10 − 6 = 4 vs P3’s burst 30).',
      hint2:
        'Neither P2 nor P3 ever has a smaller burst than P1’s remaining burst! So zero preemptions happen — only normal transitions when each process finishes.',
      solution: `**Trace:**
- \`t = 0\`: P1 starts (rem = 10).
- \`t = 2\`: P2 arrives (burst = 20) vs P1 rem = 8 → **No preemption**.
- \`t = 6\`: P3 arrives (burst = 30) vs P1 rem = 4 → **No preemption**.
- \`t = 10\`: P1 finishes → **Context Switch #1** (P1 → P2).
- \`t = 30\`: P2 finishes → **Context Switch #2** (P2 → P3).
- \`t = 60\`: P3 finishes.

**Total Context Switches between processes = 2** (zero preemptions!).`,
    },
    {
      id: 'qz1-q4',
      qNumber: 'Q4',
      marks: 2,
      topicId: 'cpu-scheduling',
      question:
        'In a Round Robin scheduler with `n` ready processes and context-switch overhead `s` per switch, derive the maximum time quantum `q` that minimizes context-switch overhead while guaranteeing every process receives the CPU at least once every `t` seconds.',
      hint1:
        'Between two consecutive turns of a given process P, how many OTHER processes run, and how many context switches occur?',
      hint2:
        'There are `(n − 1)` other processes (each taking at most `q`) and `n` context switches (including switching out of P and back into P) taking `n · s` total!',
      solution: `**Derivation:**
Consider the worst-case wait between when process \`P\` finishes its quantum and when \`P\` gets the CPU again:
- The other \`(n − 1)\` processes each execute for up to \`q\` seconds → \`(n − 1) · q\`.
- Switching from \`P\` through all \`(n − 1)\` other processes and back to \`P\` requires \`n\` context switches → \`n · s\`.

For \`P\` to regain the CPU within \`t\` seconds:
\`\`\`text
(n − 1) · q + n · s ≤ t
(n − 1) · q ≤ t − n · s
q ≤ (t − n · s) / (n − 1)
\`\`\`
To minimize context-switch overhead, choose the **largest** valid quantum: **\`q = (t − n · s) / (n − 1)\`**.`,
    },
    {
      id: 'qz1-q5',
      qNumber: 'Q5',
      marks: 2,
      topicId: 'cpu-scheduling',
      question:
        'Four processes arrive at times `1, 5, 9, 10` with CPU bursts `4, 3, 5, 2` respectively. Under FCFS scheduling starting from `t = 0`, calculate the fraction of total time that the CPU remains IDLE.',
      hint1:
        'Don’t forget the initial interval `[0..1]` before P1 arrives at `t = 1`!',
      hint2:
        'Trace P1 `[1..5]`, P2 `[5..8]`, IDLE `[8..9]`, P3 `[9..14]`, P4 `[14..16]`. Sum total IDLE time and divide by total elapsed time (16).',
      solution: `**FCFS Gantt Trace (starting from \`t = 0\`):**
- \`[0..1]\` **IDLE** (1 unit — no process arrived yet)
- \`[1..5]\` P1 runs (BT = 4)
- \`[5..8]\` P2 runs (BT = 3)
- \`[8..9]\` **IDLE** (1 unit — P3 arrives at t = 9)
- \`[9..14]\` P3 runs (BT = 5)
- \`[14..16]\` P4 runs (BT = 2)

**Calculation:**
- Total elapsed time = \`16\` units
- Total CPU busy time = \`4 + 3 + 5 + 2 = 14\` units
- Total CPU IDLE time = \`1 + 1 = 2\` units
- **Idle Time Fraction = \`2 / 16 = 1 / 8\` (12.5%)**.`,
    },
    {
      id: 'qz1-q6',
      qNumber: 'Q6',
      marks: 2,
      topicId: 'process-synchronization',
      question:
        'Analyze the following two-process synchronization protocol with shared booleans `T1` and `T2`. Determine whether it guarantees (i) Mutual Exclusion and (ii) Progress.',
      givenData: `// Process P1                       // Process P2
while (true) {                      while (true) {
    while (T1 == T2);                   while (T1 != T2);
    /* Critical Section */              /* Critical Section */
    T1 = !T1;  (or T1 = T2)             T2 = !T2;
    /* Remainder Section */             /* Remainder Section */
}`,
      hint1:
        'At any instant, either `T1 == T2` (only P2 can enter) OR `T1 != T2` (only P1 can enter) — never both!',
      hint2:
        'What happens if P1 enters, exits (making `T1 == T2`), and then stays in its Remainder Section forever while P2 is NOT interested — can P1 re-enter? No!',
      solution: `**(i) Mutual Exclusion — YES (Guaranteed):**
The entry guards \`(T1 != T2)\` for P1 and \`(T1 == T2)\` for P2 are exact logical complements. It is impossible for both guards to be true simultaneously, so at most one process can be in the Critical Section at any moment.

**(ii) Progress — NO (Violated):**
This is **strict alternation**. After P1 exits its Critical Section, it flips the condition so only P2 can enter next. If P2 remains in its Remainder Section and never requests entry, P1 is blocked forever from re-entering even though the Critical Section is completely empty — directly violating Progress.`,
    },
    {
      id: 'qz1-q7',
      qNumber: 'Q7',
      marks: 2,
      topicId: 'os-overview-interrupts',
      question:
        'A multiprocessor system has `M` CPUs and `N` processes (`N > M`). What is the maximum number of processes that can simultaneously be in the (i) Ready, (ii) Running, and (iii) Blocked states? Also explain why an OS provides System Calls and the benefits of a Microkernel architecture.',
      hint1:
        'At most one process can run per CPU core, whereas ALL N processes could simultaneously be waiting in Ready or Blocked.',
      hint2:
        'System calls are the controlled gateway from User Mode to Kernel Mode; Microkernels move drivers/FS into user space for fault isolation and easier extensibility.',
      solution: `**1. Maximum Processes per State (\`M\` CPUs, \`N\` processes):**
- **Ready:** \`N\` (e.g., all \`N\` processes ready while kernel/interrupt handler runs, or \`N − M\` if CPUs are busy; theoretical upper bound = \`N\`).
- **Running:** \`M\` (at most 1 running process per CPU core).
- **Blocked:** \`N\` (all \`N\` processes can simultaneously block on I/O or locks).
→ Tuple: **\`(N, M, N)\`**.

**2. System Calls:** Provide the safe, privileged interface through which user-space programs request OS services (process control, file I/O, IPC) via a controlled trap into Kernel Mode.

**3. Microkernel Benefits:** Keeping only IPC, basic scheduling, and low-level memory management in kernel space improves **fault isolation** (a crashed driver doesn't panic the kernel), **security**, and **modularity/portability**, at the cost of higher IPC overhead.`,
    },
    {
      id: 'qz1-q8',
      qNumber: 'Q8',
      marks: 1,
      topicId: 'os-overview-interrupts',
      question:
        'Which events ALWAYS move a running process out of the Running state, and what are the system-wide consequences of disabling hardware interrupts in user space vs kernel space?',
      hint1:
        'Blocking I/O syscalls, explicit `exit()`, and timer quantum expiry move a process out of Running. Upon I/O completion, a Blocked process transitions to Ready (not directly to Running!).',
      hint2:
        'Disabling interrupts is a privileged instruction: allowing user programs to execute `CLI` would let a malicious infinite loop freeze the entire OS forever!',
      solution: `**1. Transitions out of Running & I/O Completion:**
- Events that always leave Running: **blocking I/O syscall**, **\`exit()\`**, **quantum expiration**, or **fatal fault**.
- When an I/O device completes, the waiting process transitions from **Blocked → Ready** (never directly to Running — the scheduler decides when it runs next).

**2. Effects of Disabling Interrupts:**
- Temporarily halts timer preemption and external device IRQ servicing (useful only for ultra-brief uniprocessor kernel critical sections).
- Must be a **privileged (kernel-only)** instruction: if a user process could disable interrupts and enter \`while(1);\`, the OS would never regain CPU control!`,
    },
  ],
};
