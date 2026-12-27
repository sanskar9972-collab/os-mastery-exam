import type { DrivePaperSummary, PracticeSet } from '../types/os';

export const DRIVE_FOLDER_URL =
  '';

export const DRIVE_ACCESS_STATUS: 'synced' | 'auth_required' = 'synced';

export const DRIVE_STATUS_NOTE =
  'Calibrated directly from 8 university Operating Systems examination papers (Mid-Sem, Semester Test, End-Sem, Timed Quizzes, and Previous Year Question archives). Every Practice Set below is engineered at and above university EXAM rigor.';

export const DRIVE_PAPERS: DrivePaperSummary[] = [
  {
    id: 'paper-midsem-feb-2026',
    filename: 'midsem.pdf',
    examTitle: 'EXAM Mid-Sem Examination (Feb 2026)',
    yearOrTerm: '27 Feb 2026 • University EXAM',
    totalMarks: '40 Marks',
    duration: '1.5 Hrs',
    difficultyRating: 'Moderate-High',
    topicsTested: [
      'os-overview-interrupts',
      'cpu-scheduling',
      'process-synchronization',
      'threads-concurrency',
    ],
    keyPatterns: [
      'Strict instruction: answers must be to the point in context; generic answers are not graded.',
      'Heavy numerical weight on multi-burst CPU scheduling with intermediate I/O wait (8M).',
      'Combines Real-Time periodic schedulability (Voice + 25 fps Video) with UNIX fork()/wait() process trees.',
      'Tests 7-state process transitions (Ready → Suspend-Ready) and interrupt-triggered context switches.',
    ],
    notableQuestions: [
      'Q1 [8M]: Scheduling algorithms causing starvation + triggers for Running→Ready and Ready→Suspend-Ready transitions.',
      'Q2 [8M]: P1(AT=0,15), P2(AT=8, 5 CPU → 3 I/O → 6 CPU), P3(AT=10,2) under FCFS, SJF, and SRTF using current CPU burst size.',
      'Q3 [4M]: Necessary conditions any process synchronization mechanism must satisfy (Mutual Exclusion, Progress, Bounded Waiting).',
      'Q4 [5M]: Real-time schedulability for 2 voice tasks (1 ms every 6 ms) + 1 video task (25 fps, 20 ms/frame).',
      'Q5 [5M]: Events triggering an OS context switch for a running process P with supporting state/interrupt diagram.',
      'Q6 [5M]: Family tree and numbered descendant naming (Child31, Child32...) for 4 consecutive fork() calls followed by 4 wait() calls.',
      'Q7 [5M]: Orphan process behavior and OS handling when a parent terminates before its fork() child.',
    ],
  },
  {
    id: 'paper-test2-mar-2026',
    filename: 'semester_test_2.pdf',
    examTitle: 'EXAM Semester Test 2 (Mar 2026)',
    yearOrTerm: '25 Mar 2026 • 3:15–4:00 PM',
    totalMarks: '2 Qs (~20M)',
    duration: '45 Mins',
    difficultyRating: 'High',
    topicsTested: ['deadlocks', 'process-synchronization', 'threads-concurrency'],
    keyPatterns: [
      'Focused high-rigor evaluation on Deadlock Avoidance (Banker’s Algorithm) and custom concurrency design.',
      'Requires deriving Total system resources from Allocation + Available before computing Need and Safe Sequence.',
      'Tests textbook-beyond concurrency primitives: implementing Sequencer + Eventcount FIFO ticketing with mutexes & condition variables.',
    ],
    notableQuestions: [
      'Q1: 5-process (P0–P4), 4-resource (A,B,C,D) Banker’s table with Available=(3,2,1,1): find total resources (9,13,10,11), Need matrix, and safe sequence.',
      'Q2: FIFO Restaurant service model — implement sequencer, strictly increasing ticketing, and eventcount using mutexes & condition variables for chef and customer threads.',
    ],
  },
  {
    id: 'paper-endsem-apr-2026',
    filename: 'endsem.pdf',
    examTitle: 'EXAM End-Sem Examination (Apr 2026)',
    yearOrTerm: '04 May 2026 • University EXAM',
    totalMarks: '80 Marks',
    duration: '3 Hrs',
    difficultyRating: 'High',
    topicsTested: [
      'threads-concurrency',
      'process-synchronization',
      'memory-virtual-memory',
      'ipc',
      'deadlocks',
      'storage-file-systems',
      'distributed-os',
    ],
    keyPatterns: [
      '8 mandatory 10-mark questions spanning threads, sync, multi-level paging EAT, pipe/fork IPC, Banker’s, CoW/FS, 5-frame paging, and Distributed OS.',
      'Tricky multi-step numericals: 3-level paging + 3 memory accesses per instruction + TLB hit + page fault rate.',
      'IPC output enumeration requires exact happens-before analysis of pipe() read/write blocking and wait() synchronization.',
      'Banker’s explicitly separates Safe State vs Deadlocked State and tests immediate grantability of a new request.',
    ],
    notableQuestions: [
      'Q1 [10M]: (a) ULT vs KLT & context switch cost; (b) EnterClassRoom()/ExitClassRoom() turning light & fan ON for first student and OFF for last.',
      'Q2 [10M]: 3-level paging (100 ns RAM, 5 ms PF, 80 ns CPU + 3 mem accesses/instr, 80% TLB hit, 1/10,000 PF rate) → Effective average instruction time.',
      'Q3 [10M]: List ALL possible outputs of pipe(fd) + fork() with child1/read/child2 and parent1/write/wait/parent2.',
      'Q4 [10M]: Critical Section problem in detail + Readers-Writers algorithm using semaphores.',
      'Q5 [10M]: 4-resource Banker’s with Total=(6,4,4,2): Need matrix, Safe state?, Deadlocked?, and P3 request (2,1,0,0) check.',
      'Q6 [10M]: (a) File structure and access methods; (b) Necessity of Copy-on-Write (CoW) in memory management with example.',
      'Q7 [10M]: 5-frame FIFO & LRU page faults, hit ratio, and miss ratio on 15-reference string (13,18,12,13,19,11,16,13,18,19,13,16,12,11,13).',
      'Q8 [10M]: Advantages of Distributed Systems over Centralized, Independent PCs, and Parallel systems + key Distributed OS characteristics.',
    ],
  },
  {
    id: 'paper-quiz1-feb-2025',
    filename: '20._Quiz_1_OS.pdf',
    examTitle: 'EXAM Timed Quiz 1 (Feb 2025)',
    yearOrTerm: '12 Feb 2025 • Timed Online Test',
    totalMarks: '15 Marks',
    duration: '25 Mins',
    difficultyRating: 'GATE-Calibrated',
    topicsTested: ['os-overview-interrupts', 'cpu-scheduling', 'process-synchronization'],
    keyPatterns: [
      'Directly draws GATE-CS style conceptual traps and tight scheduling arithmetic (12 questions, 2M for harder numericals).',
      'Tests RR quantum inequality derivation with context switch overhead s: q ≤ (t − n·s)/(n − 1).',
      'Includes broken 2-process boolean synchronization protocol testing Mutual Exclusion vs Progress separately.',
    ],
    notableQuestions: [
      'Q1 [1M] & Q4 [2M]: FCFS vs RR(q=2) completion order; |Avg TAT(SJF) − Avg TAT(RR, q=4)| = 5.25 ms.',
      'Q6 [2M]: Number of context switches under SRTF for bursts (10,20,30) arriving at (0,2,6).',
      'Q7 [1M]: Maximum RR quantum q minimizing context switches while guaranteeing CPU every t sec: q ≤ (t − n·s)/(n − 1).',
      'Q10 [1M]: CPU idle fraction under FCFS for AT=(1,5,9,10), BT=(4,3,5,2) → 2/16 = 1/8.',
      'Q11 [2M]: Protocol while(T1==T2); CS; T1=T2 vs while(T1!=T2); CS; T2=!T1 achieves Mutual Exclusion but NOT Progress.',
      'Q12 [1M]: Max processes in Ready, Running, Blocked with M CPUs and N processes → (N, M, N).',
    ],
  },
  {
    id: 'paper-quiz2-apr-2025',
    filename: '21._Quiz_2-_Attempt_review.pdf',
    examTitle: 'EXAM Timed Quiz 2 (Apr 2025)',
    yearOrTerm: '15 Apr 2025 • Timed Online Test',
    totalMarks: '10 Marks',
    duration: '30 Mins',
    difficultyRating: 'GATE-Calibrated',
    topicsTested: ['memory-virtual-memory', 'deadlocks', 'os-overview-interrupts'],
    keyPatterns: [
      'Heavy GATE virtual-memory traps: word-addressable TLB reach, MMU trap responsibilities, and EAT with non-zero TLB lookup.',
      'Tests fork() inside loops with wait(NULL) output counting (2 + 4 + 8 = 14) and C library syscall guarantees (exit, sleep vs malloc).',
      'Includes multi-instance Resource Allocation Graph (RAG) cycle-vs-deadlock analysis and pigeonhole minimum resource threshold.',
    ],
    notableQuestions: [
      'Q1: MMU responsibilities in paging (VA→PA translation, missing-entry trap, read-only write trap — NOT allocating new page tables).',
      'Q2: 64-bit VA, word-addressable (4B word), 8 KB page, 128-entry TLB → 128 × (8192/4) = 256 × 2^10 distinct virtual addresses without TLB miss.',
      'Q3: while(x>0){ fork(); printf("Operating Systems"); wait(NULL); x--; } for x=3 prints 14 times.',
      'Q5 & Q9: 5 processes, 10 resource instances → min P=3 for deadlock; multi-instance RAG cycle vs deadlock distinction.',
      'Q8 & Q10: 128K pages × 4K page size → 29-bit VA; EAT with 70% hit, 30 ns TLB, 90 ns RAM → 147 ns.',
    ],
  },
  {
    id: 'paper-pyq-endsem-archive',
    filename: 'pyq_solutions_part1.md + part2.md',
    examTitle: 'EXAM Previous Year End-Sem PYQ',
    yearOrTerm: 'Previous Year Archive • 10 Qs',
    totalMarks: '80 Marks',
    duration: '3 Hrs',
    difficultyRating: 'High',
    topicsTested: [
      'os-overview-interrupts',
      'deadlocks',
      'process-synchronization',
      'memory-virtual-memory',
      'distributed-os',
      'cpu-scheduling',
      'storage-file-systems',
    ],
    keyPatterns: [
      'Blends conceptual depth (contradicting OS goals, ELF entry point/heap brk/stack SP initialization, thrashing) with rich design problems.',
      'Signature synchronization problem: N-visitor Planetarium gate + barrier semaphore protocol.',
      'Tests parametric Banker’s (smallest x for safe state), Bélády’s anomaly (3 vs 4 frames), MLFQ approximating SJF, and Distributed Mutex.',
    ],
    notableQuestions: [
      'Q2 [10M]: Four cars at 4-way intersection — Resource Deadlock vs Communication Deadlock using Coffman’s 4 conditions.',
      'Q3 [10M]: Planetarium batch synchronization (hall_thread & person_thread) using entering_person, exiting_person, enter_done, exit_done semaphores.',
      'Q4 [5M]: 5-resource Banker’s with Available=(0,0,x,1,1) → smallest x=1 yields safe sequence D→A→C→B.',
      'Q5 [10M]: FIFO & LRU on 12-ref string with 3 vs 4 frames + Bélády’s anomaly stack-algorithm proof.',
      'Q6 [5M] & Q9 [10M]: Where OS gets initial PC (ELF e_entry), heap start (end of BSS / brk), and initial SP; MLFQ rules & SJF approximation.',
      'Q7 [10M] & Q10 [10M]: Distributed Mutex (Centralized vs Token Ring vs Ricart-Agrawala); 5 Directory Structures (Single to General Graph).',
    ],
  },
  {
    id: 'paper-midsem-apr-2023',
    filename: 'EXAM - MidSems.pdf',
    examTitle: 'EXAM Mid-Sem Examination (Apr 2023)',
    yearOrTerm: 'April 2023 • Local Archive',
    totalMarks: '50 Marks',
    duration: '1.5 Hrs',
    difficultyRating: 'Standard-High',
    topicsTested: ['os-overview-interrupts', 'threads-concurrency', 'cpu-scheduling'],
    keyPatterns: [
      'Strong architectural foundation questions (8M each): OS types, Process vs Thread, System Calls vs API, Monolithic vs Microkernel.',
      '10-mark 5-process CPU scheduling problem comparing FCFS, SRJF, and Round Robin (q=5) to identify minimum average waiting time.',
    ],
    notableQuestions: [
      'Q1 [8M] & Q4 [8M]: Core OS functions/types; Monolithic kernel vs Microkernel architecture trade-offs.',
      'Q2 [8M] & Q3 [8M]: Process vs Thread comparison; System Call categories and System Call vs Library API distinction.',
      'Q5 [8M]: Complete Process State Transition Model with diagram.',
      'Q6 [10M]: 5 processes P1–P5 (AT = 0, 5, 5, 10, 10) — Gantt charts, WT, and TAT for FCFS, SRJF, and RR (q=5) + min avg WT comparison.',
    ],
  },
  {
    id: 'paper-endsem-jun-2023',
    filename: 'EXAM - EndSems.pdf',
    examTitle: 'EXAM End-Sem Examination (Jun 2023)',
    yearOrTerm: 'June 2023 • Local Archive',
    totalMarks: '100 Marks',
    duration: '3 Hrs',
    difficultyRating: 'High (Broad Syllabus)',
    topicsTested: [
      'deadlocks',
      'memory-virtual-memory',
      'storage-file-systems',
      'distributed-os',
      'mobile-os',
      'linux-device-drivers',
    ],
    keyPatterns: [
      'Broadest end-to-end course content sweep: explicitly tests Disk Scheduling (FCFS/SCAN/C-SCAN), Free Space Management, Mobile OS, and Device Drivers!',
      '12-mark Banker’s problem + 12-mark Disk Scheduling + 12-mark Distributed OS (Data vs Computation Migration + Ricart-Agrawala).',
      'Directly validates Units 10 & 12 (Mobile OS components and Device Driver classification) as scorable End-Sem questions.',
    ],
    notableQuestions: [
      'Q1 [20M]: 4 necessary deadlock conditions + 4-resource Banker’s (P0–P4) with Need, Total resources, and P4 request (0,0,2,1).',
      'Q2 [20M]: Segmentation vs Paging; Demand Paging fault servicing procedure with diagram; 4-frame FIFO hit/miss ratio.',
      'Q3 [20M]: HDD physical geometry + FCFS, SCAN, and C-SCAN Disk Scheduling (head=70, 10-request queue).',
      'Q4 [20M]: Directory structures (Single-level, Tree, Acyclic Graph) + Free-space management (Bit Vector vs Linked List).',
      'Q5 [20M]: Mobile OS features/components (4M); Device driver types (4M); Distributed OS challenges, Data vs Computation Migration, & Ricart-Agrawala (12M).',
    ],
  },
];

export const PRACTICE_SETS: PracticeSet[] = [
  // =========================================================================
  // PRACTICE SET 1 — EXAM-LEVEL MID-SEM SIMULATOR (90 MIN, 40 MARKS, 6 Qs)
  // =========================================================================
  {
    id: 'ps-1-midsem',
    title: 'Practice Set 1: EXAM Mid-Sem Exam Simulator',
    subtitle: 'Full 90-minute Mid-Sem paper calibrated to EXAM (Feb 2026, Apr 2023 & Quiz 1)',
    level: 'Exam-Level (Mid-Sem)',
    durationMinutes: 90,
    totalMarks: 40,
    targetCoverage: 'OS Overview, Interrupts, fork/wait, Process States, CPU & Real-Time Scheduling, Critical Section Sync',
    calibratedFrom: 'Mid-Sem Feb 2026 (40M), Mid-Sem Apr 2023 (50M) & Quiz 1 (Feb 2025)',
    problems: [
      {
        id: 'ps1-p1',
        number: 1,
        topicId: 'cpu-scheduling',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'Mid-Sem Feb 2026 Q2 (Multi-burst CPU + I/O) & Apr 2023 Q6',
        prompt:
          'A single-core CPU executes four processes P1, P2, P3, and P4 whose arrival times and CPU/I/O bursts are given below. Only the length of the CURRENT CPU burst is considered as the job size for SJF and SRTF; preemption in SRTF occurs strictly when a newly ready CPU burst is smaller than the running process’s remaining burst (ties keep the running process, or pick the lower process ID in the ready queue).\n\nFor (a) FCFS, (b) Non-Preemptive SJF, and (c) Preemptive SRTF:\n1. Draw the exact Gantt chart (explicitly marking any CPU IDLE interval).\n2. Compute Completion Time (CT), Turnaround Time (TAT), and Ready-Queue Waiting Time (WT = TAT − Total CPU − I/O) for every process.\n3. Compute Average TAT and Average WT, and briefly explain why SRTF achieves a shorter total makespan than SJF here.',
        givenData: `Process | Arrival Time | Burst Profile
--------+--------------+-------------------------------------------
P1      | 0            | CPU: 12
P2      | 3            | CPU: 4  -->  I/O: 4  -->  CPU: 5
P3      | 5            | CPU: 2
P4      | 9            | CPU: 3`,
        hints: [
          'Track the exact timestamp when P2 completes its first CPU burst: it leaves the CPU, performs I/O for 4 units without blocking the CPU, and re-enters the Ready Queue at (burst1_end + 4) with a new CPU burst of 5.',
          'In Non-Preemptive SJF, P1 runs [0–12], then P3 (2) and P4 (3) both beat P2’s first burst (4). Check what happens to the CPU while P2 is doing I/O from t=21 to t=25!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) FCFS (First-Come, First-Served)
─────────────────────────────────────────────────────────────
Timeline trace:
  • t=0..12  : P1 runs to completion (CT=12). Meanwhile P2(t=3), P3(t=5), P4(t=9) queue up.
  • t=12..16 : P2 runs Burst 1 (4 units) → enters I/O [16..20], re-enters Ready Queue at t=20.
  • t=16..18 : P3 runs to completion (CT=18).
  • t=18..21 : P4 runs to completion (CT=21). (P2 returns at t=20 behind running P4.)
  • t=21..26 : P2 runs Burst 2 (5 units) to completion (CT=26).

Gantt Chart (FCFS):
|   P1   |  P2  | P3 | P4 |  P2  |
0       12     16   18   21     26

Proc | AT | CPU | IO | CT | TAT (CT-AT) | Ready-WT (TAT-CPU-IO)
-----+----+-----+----+----+-------------+----------------------
P1   |  0 |  12 |  0 | 12 |     12      |  0
P2   |  3 |   9 |  4 | 26 |     23      | 10  (waited [3..12]=9 + [20..21]=1)
P3   |  5 |   2 |  0 | 18 |     13      | 11  (waited [5..16]=11)
P4   |  9 |   3 |  0 | 21 |     12      |  9  (waited [9..18]=9)

  Avg TAT (FCFS) = (12 + 23 + 13 + 12) / 4 = 60 / 4 = 15.00
  Avg WT  (FCFS) = (0 + 10 + 11 + 9) / 4   = 30 / 4 =  7.50

─────────────────────────────────────────────────────────────
(b) Non-Preemptive SJF (Current CPU Burst)
─────────────────────────────────────────────────────────────
Timeline trace:
  • t=0..12  : Only P1 present → P1 completes (CT=12).
  • t=12     : Ready = {P2(4), P3(2), P4(3)} → pick P3(2). Runs [12..14], CT=14.
  • t=14     : Ready = {P2(4), P4(3)} → pick P4(3). Runs [14..17], CT=17.
  • t=17     : Ready = {P2(4)} → P2 runs Burst 1 [17..21], then enters I/O [21..25].
  • t=21..25 : No ready processes → CPU IDLE (4 units).
  • t=25..30 : P2 returns from I/O with Burst 2 (5) → runs [25..30], CT=30.

Gantt Chart (SJF):
|   P1   | P3 | P4 |  P2  | IDLE |  P2  |
0       12   14   17     21     25     30

Proc | AT | CPU | IO | CT | TAT | Ready-WT
-----+----+-----+----+----+-----+---------
P1   |  0 |  12 |  0 | 12 |  12 |  0
P2   |  3 |   9 |  4 | 30 |  27 | 14  (waited [3..17]=14)
P3   |  5 |   2 |  0 | 14 |   9 |  7  (waited [5..12]=7)
P4   |  9 |   3 |  0 | 17 |   8 |  5  (waited [9..14]=5)

  Avg TAT (SJF) = (12 + 27 + 9 + 8) / 4 = 56 / 4 = 14.00
  Avg WT  (SJF) = (0 + 14 + 7 + 5) / 4  = 26 / 4 =  6.50
  CPU Utilization = 26 / 30 = 86.67%

─────────────────────────────────────────────────────────────
(c) Preemptive SRTF (Shortest Remaining Time First)
─────────────────────────────────────────────────────────────
Timeline trace:
  • t=0..3   : P1 starts (rem=12). At t=3, P1 rem=9; P2 arrives with burst 4 < 9 → PREEMPT P1.
  • t=3..5   : P2 runs (rem becomes 2). At t=5, P3 arrives with burst 2 == 2 (tie → P2 continues).
  • t=5..7   : P2 completes Burst 1 at t=7 → enters I/O [7..11] (returns at t=11 with Burst 2 = 5).
  • t=7..9   : Ready = {P1(rem=9), P3(2)} → pick P3(2). P3 completes at t=9 (CT=9).
  • t=9..12  : P4 arrives (burst=3). Ready = {P1(9), P4(3)} → pick P4(3).
               At t=11, P2 returns (burst=5), while P4 has rem=1 < 5 → P4 continues to CT=12.
  • t=12..17 : Ready = {P1(9), P2(5)} → pick P2(5). P2 completes at t=17 (CT=17).
  • t=17..26 : Ready = {P1(9)} → P1 completes at t=26 (CT=26).

Gantt Chart (SRTF):
| P1 |  P2  | P3 | P4 |  P2  |    P1    |
0    3      7    9   12     17         26

Proc | AT | CPU | IO | CT | TAT | Ready-WT
-----+----+-----+----+----+-----+---------
P1   |  0 |  12 |  0 | 26 |  26 | 14  (waited [3..17]=14)
P2   |  3 |   9 |  4 | 17 |  14 |  1  (waited [11..12]=1)
P3   |  5 |   2 |  0 |  9 |   4 |  2  (waited [5..7]=2)
P4   |  9 |   3 |  0 | 12 |   3 |  0  (waited 0)

  Avg TAT (SRTF) = (26 + 14 + 4 + 3) / 4 = 47 / 4 = 11.75
  Avg WT  (SRTF) = (14 + 1 + 2 + 0) / 4  = 17 / 4 =  4.25
  CPU Utilization = 26 / 26 = 100.0%

Why SRTF beats SJF on total makespan (26 vs 30):
  Because SRTF preempts long CPU-bound P1 at t=3, P2 launches its I/O burst early ([7..11]),
  completely overlapping P2's I/O wait with P3 and P4's CPU execution! SJF delays P2 until
  t=17, stranding P2's I/O at the end with no other ready jobs, creating 4 units of wasted CPU idle time.`,
        keyTakeaway:
          'When processes mix CPU and I/O bursts, preemptive SRTF not only lowers average waiting time, it also launches I/O earlier to overlap I/O with other jobs’ CPU bursts and eliminate idle gaps.',
      },
      {
        id: 'ps1-p2',
        number: 2,
        topicId: 'cpu-scheduling',
        marks: 6,
        difficulty: 'Exam-Level',
        inspiredBy: 'Mid-Sem Feb 2026 Q4 (Real-Time Voice + Video Schedulability)',
        prompt:
          'An embedded single-core Real-Time OS must concurrently schedule four periodic tasks with deadlines equal to their periods (D_i = T_i):\n• Two VoIP Voice tasks (V1, V2): each executes once every 10 ms and consumes 1 ms of CPU time.\n• One HD Video task (Vid): runs at 60 frames per second, requiring 10 ms of CPU time per frame.\n• One Telemetry Sensor task (Sens): executes once every 50 ms and requires 5 ms of CPU time.\n\n(a) Compute total CPU utilization U and determine schedulability under Earliest Deadline First (EDF).\n(b) Test Rate Monotonic Scheduling (RMS) using BOTH the Liu & Layland sufficient utilization bound AND exact Response-Time Analysis (RTA).\n(c) If the Video decoder load increases to 12 ms per frame (still 60 fps), can ANY single-core scheduling algorithm meet all deadlines? Justify mathematically.',
        givenData: `Task | Period T_i         | Exec Time C_i | Utilization (C_i / T_i)
-----+--------------------+---------------+------------------------
V1   | 10 ms              | 1 ms          | 0.10
V2   | 10 ms              | 1 ms          | 0.10
Vid  | 1000/60 = 16.67 ms | 10 ms         | 0.60
Sens | 50 ms              | 5 ms          | 0.10`,
        hints: [
          'For 60 fps, the exact period is T_vid = 1000/60 = 50/3 ms ≈ 16.667 ms, so U_vid = 10 / (50/3) = 0.60. Compare total U against 1.0 (EDF) and n(2^(1/n) − 1) (RMS sufficient test).',
          'When U exceeds the Liu & Layland bound (~0.7568 for n=4) but stays ≤ 1.0, RMS is NOT automatically unschedulable! Run exact fixed-point RTA: R_i^(k+1) = C_i + Σ_{j<i} ceil(R_i^(k) / T_j) · C_j.',
        ],
        workedSolution: `(a) Total Utilization & EDF Schedulability
  • U_V1   = 1 / 10            = 0.10
  • U_V2   = 1 / 10            = 0.10
  • U_Vid  = 10 / (1000/60)    = 600 / 1000 = 0.60  (exact period T_Vid = 50/3 ≈ 16.667 ms)
  • U_Sens = 5 / 50            = 0.10
  • Total Utilization: U = 0.10 + 0.10 + 0.60 + 0.10 = 0.90 (90%)

  For preemptive EDF with D_i = T_i, U ≤ 1.0 is BOTH necessary and sufficient.
  Since U = 0.90 ≤ 1.0 → YES, the task set is GUARANTEED SCHEDULABLE under EDF.

(b) Rate Monotonic Scheduling (RMS)
  1. Liu & Layland Sufficient Utilization Bound (n = 4):
       U_LL(4) = 4 × (2^(1/4) − 1) = 4 × (1.189207 − 1) = 0.7568 (75.68%)
     Since U = 0.90 > 0.7568, the sufficient test is INCONCLUSIVE (we MUST run exact RTA!).

  2. Exact Response-Time Analysis (RTA) — RMS Priority Order: V1(10) > V2(10) > Vid(50/3) > Sens(50)
     • Task V1: R_V1 = 1 ms ≤ 10 ms  [PASS]
     • Task V2: R_V2 = 1 + ceil(1/10)·1 = 2 ms ≤ 10 ms  [PASS]
     • Task Vid (T = 16.667 ms):
         R^(0) = 10
         R^(1) = 10 + ceil(10/10)·1 + ceil(10/10)·1 = 10 + 1 + 1 = 12
         R^(2) = 10 + ceil(12/10)·1 + ceil(12/10)·1 = 10 + 2 + 2 = 14
         R^(3) = 10 + ceil(14/10)·1 + ceil(14/10)·1 = 10 + 2 + 2 = 14  (converged!)
         Since 14 ms ≤ 16.667 ms  [PASS]
     • Task Sens (T = 50 ms):
         R^(0) = 5
         R^(1) = 5 + ceil(5/10)·1 + ceil(5/10)·1 + ceil(5 / 16.667)·10  = 5 + 1 + 1 + 10 = 17
         R^(2) = 5 + ceil(17/10)·1 + ceil(17/10)·1 + ceil(17 / 16.667)·10 = 5 + 2 + 2 + 20 = 29
         R^(3) = 5 + ceil(29/10)·1 + ceil(29/10)·1 + ceil(29 / 16.667)·10 = 5 + 3 + 3 + 20 = 31
         R^(4) = 5 + ceil(31/10)·1 + ceil(31/10)·1 + ceil(31 / 16.667)·10 = 5 + 4 + 4 + 20 = 33
         R^(5) = 5 + ceil(33/10)·1 + ceil(33/10)·1 + ceil(33 / 16.667)·10 = 5 + 4 + 4 + 20 = 33
                 (Note: 33 / (50/3) = 99/50 = 1.98 → ceil = 2, so R converges at 33 ms!)
         Since 33 ms ≤ 50 ms  [PASS]

     Conclusion for (b): Even though U = 0.90 exceeds the Liu & Layland bound (0.7568),
     exact RTA proves ALL four tasks meet their deadlines under RMS!

(c) Video load increased to C_Vid = 12 ms at 60 fps:
  • New U_Vid = (60 × 12) / 1000 = 0.72.
  • New Total U = 0.10 + 0.10 + 0.72 + 0.10 = 1.02 > 1.00 (1020 ms CPU demand per 1000 ms).
  • NO single-core scheduling algorithm (not even optimal EDF) can schedule a system with U > 1.0;
    deadlines are guaranteed to be missed by at least 20 ms every second.`,
        keyTakeaway:
          'Never stop at the Liu & Layland bound when U_LL(n) < U ≤ 1.0! Liu & Layland is only a sufficient condition for RMS; exact Response-Time Analysis (RTA) decides true RMS schedulability.',
      },
      {
        id: 'ps1-p3',
        number: 3,
        topicId: 'os-overview-interrupts',
        marks: 7,
        difficulty: 'Exam-Level',
        inspiredBy: 'Mid-Sem Feb 2026 Q6 (fork/wait process tree) & Quiz 2 Q3',
        prompt:
          'Consider the two C programs below (assume every fork() succeeds and stdout is connected to a terminal):\n\n(a) For Program A: Draw the complete parent-child family tree rooted at the original process P, state the total number of processes created (including P) and the exact number of times "EXAM" is printed, and identify the subtle wait(NULL) reaping bug in P.\n(b) For Program B: Determine the exact total number of processes created and total "OS" lines printed, and explain why the count is NOT exponential (2^3).',
        givenData: `// Program A
int main() {
    int a = fork();          // fork #1
    if (a == 0) {
        fork();              // fork #2
        printf("EXAM\\n");
    } else {
        int b = fork();      // fork #3
        if (b > 0) {
            fork();          // fork #4
        }
        wait(NULL);
        printf("EXAM\\n");
    }
    wait(NULL);
    return 0;
}

// Program B
int main() {
    for (int i = 0; i < 3; i++) {
        if (fork() == 0) {
            printf("OS\\n");
            break;
        }
    }
    printf("OS\\n");
    return 0;
}`,
        hints: [
          'In Program A, trace which branch runs fork #2 (only child C1 where a == 0), fork #3 (only P where a > 0), and fork #4 (only P where a > 0 AND b > 0). Count direct children of P vs how many wait(NULL) calls P executes.',
          'In Program B, every child prints "OS" inside the if-block, breaks out of the loop immediately (never calling fork()), and then ALSO hits the final printf("OS\\n") after the loop!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Program A — Exact Process Tree & Reaping Analysis
─────────────────────────────────────────────────────────────
Step-by-step execution:
  1. fork #1: P spawns C1.
     • In C1 (a == 0): executes fork #2 → spawns grandchild G11.
       Both C1 and G11 print "EXAM\\n" (2 prints) and reach outer wait(NULL).
       (C1 reaps G11; G11 has no children so wait returns -1/ECHILD immediately.)
  2. In P (a > 0): executes fork #3 → spawns C2.
     • In C2 (b == 0): skips if (b > 0) (NO fork #4), calls inner wait(NULL) [ECHILD],
       prints "EXAM\\n" (1 print), calls outer wait(NULL) [ECHILD], exits.
     • In P (b > 0): enters if (b > 0), executes fork #4 → spawns C3.
       Both P and C3 proceed after the if:
       - C3 calls inner wait(NULL) [ECHILD], prints "EXAM\\n" (1 print), outer wait, exits.
       - P calls inner wait(NULL) (reaps 1 child), prints "EXAM\\n" (1 print),
         calls outer wait(NULL) (reaps a 2nd child), exits.

Family Tree:
              P
           /  |  \\
          /   |   \\
        C1    C2   C3
        |
       G11

Counts (Program A):
  • Total processes (including P) = 5  (4 newly spawned children/grandchildren).
  • Total "EXAM" lines printed   = 5  (1 per process; no printf precedes any fork(),
                                        so no buffered stdout duplication occurs).

Subtle wait(NULL) Bug in P:
  • P creates THREE direct children (C1, C2, C3), yet P only calls wait(NULL) TWICE
    (once inside the else block, once at the end of main).
  • Consequently, ONE child of P is left unreaped: if it exits before P exits, it lingers
    as a brief ZOMBIE; if it outlives P, it becomes an ORPHAN reparented to init/PID 1.

─────────────────────────────────────────────────────────────
(b) Program B — Fan Tree (Not Exponential)
─────────────────────────────────────────────────────────────
  • Iteration i=0: P forks C0. C0 prints "OS", breaks out of loop, prints "OS" again → 2 prints.
  • Iteration i=1: Only P continues; forks C1. C1 prints "OS", breaks, prints "OS" → 2 prints.
  • Iteration i=2: Only P continues; forks C2. C2 prints "OS", breaks, prints "OS" → 2 prints.
  • After loop ends: P executes the final printf("OS\\n") → 1 print.

Counts (Program B):
  • Total processes = 1 (P) + 3 (C0, C1, C2) = 4 processes (a flat star/fan tree, NOT 2^3 = 8,
    because the break statement prevents any child from executing subsequent fork() iterations!).
  • Total "OS" lines printed = (3 children × 2) + (1 parent × 1) = 7 lines.`,
        keyTakeaway:
          'Only unconditional fork() chains double processes exponentially (2^k). Always check conditional guards (a == 0 / b > 0 / break), count direct children vs wait() calls per parent, and watch for post-loop statements.',
      },
      {
        id: 'ps1-p4',
        number: 4,
        topicId: 'os-overview-interrupts',
        marks: 6,
        difficulty: 'Exam-Level',
        inspiredBy: 'Mid-Sem Feb 2026 Q1 & Q5; Mid-Sem Apr 2023 Q3/Q5; Quiz 1 Q2, Q8, Q9, Q12',
        prompt:
          '(a) Identify which standard CPU scheduling algorithms can cause starvation and construct a concrete arrival stream demonstrating starvation in SRTF. How does aging resolve starvation?\n(b) In the 7-state process model, give the exact OS trigger for each transition:\n    (i) Running → Ready   (ii) Ready → Suspend-Ready   (iii) Blocked → Suspend-Blocked   (iv) Suspend-Blocked → Suspend-Ready.\n(c) A system has M = 4 CPU cores and N = 12 processes. State the maximum number of processes simultaneously in (Ready, Running, Blocked) states, and explain why a disk completion interrupt for process Q does NOT always force a context switch on a currently running process P.',
        hints: [
          'For 7-state transitions, remember that "Suspend" means swapped out to secondary storage (swap space) by the Medium-Term Scheduler to relieve RAM pressure, whereas I/O completion moves Suspend-Blocked → Suspend-Ready without necessarily reloading RAM immediately.',
          'Think about how many processes can run simultaneously on M cores (at most M) vs wait in Ready or Blocked queues (all N could be Ready when CPUs are dispatching or all N could be Blocked on I/O).',
        ],
        workedSolution: `(a) Starvation in CPU Scheduling
  • Vulnerable algorithms: Priority Scheduling (preemptive & non-preemptive), SJF, SRTF,
    and MLFQ without periodic priority boosting.
  • Starvation-free algorithms: FCFS and Round Robin (bounded waiting per turn).
  • Concrete SRTF starvation scenario:
      Process P_long arrives at t=0 with burst = 100 ms. At t=0,2,4,6,... a continuous
      stream of short processes each with burst = 2 ms arrives. Because each arrival has
      burst 2 < P_long's remaining time, P_long is indefinitely preempted and never finishes.
  • Aging fix: Periodically increment the priority (or decrement effective estimated burst)
    of waiting processes proportional to wait time, guaranteeing eventual execution.

(b) 7-State Process Transitions (Exact OS Triggers)
  (i)   Running → Ready:
        • Hardware timer interrupt (Round-Robin quantum expires).
        • Higher-priority / shorter-remaining-time process becomes Ready (preemption).
        • Voluntary yield syscall (sched_yield()).
  (ii)  Ready → Suspend-Ready:
        • Medium-Term Scheduler swaps a Ready process's memory image to disk to free physical
          RAM for higher-priority processes or to curb thrashing (memory overcommitment).
  (iii) Blocked → Suspend-Blocked:
        • A process waiting on a slow event (disk/network/keyboard) is swapped out to disk
          so its RAM frames can be reallocated to runnable processes.
  (iv)  Suspend-Blocked → Suspend-Ready:
        • The awaited I/O or event completes while the process is STILL swapped out on disk;
          it is now logically runnable, awaiting swap-in to RAM before it can be dispatched.

(c) M = 4 Cores, N = 12 Processes & Interrupt Context-Switch Nuance
  • Maximum counts: (Ready, Running, Blocked) = (12, 4, 12).
    - At most M = 4 processes can physically execute on 4 cores simultaneously.
    - Up to all N = 12 processes can simultaneously sit in Blocked (all waiting on I/O) or
      Ready (at dispatch boundary / before assignment).
  • Why a disk interrupt for Q need NOT context-switch P:
    - The hardware interrupt DOES trap into kernel mode to run the disk ISR (lightweight
      mode switch, saving volatile registers) and moves Q from Blocked → Ready.
    - However, a full process CONTEXT SWITCH off P happens ONLY if the scheduler decides
      Q preempts P (e.g., Q has higher priority under preemptive scheduling). Under
      non-preemptive scheduling, or if P has higher priority than Q, the kernel simply
      returns from the ISR straight back to P!
    - (In contrast, a blocking disk syscall by P itself, or a page fault by P, ALWAYS
      moves P out of Running into Blocked.)`,
        keyTakeaway:
          'Distinguish an interrupt mode switch (running an ISR in kernel mode) from a full process context switch (replacing the running PCB), and remember Suspend states reflect RAM-to-disk swapping by the Medium-Term Scheduler.',
      },
      {
        id: 'ps1-p5',
        number: 5,
        topicId: 'process-synchronization',
        marks: 6,
        difficulty: 'Exam-Level',
        inspiredBy: 'Mid-Sem Feb 2026 Q3 & Quiz 1 Q11 (Broken 2-Process Protocol)',
        prompt:
          '(a) State the three mandatory properties of any correct Critical Section protocol: Mutual Exclusion, Progress, and Bounded Waiting.\n(b) A student attempts to write Peterson’s 2-process solution from memory, but accidentally SWAPS the first two lines of the entry section (shown below). Construct an explicit step-by-step interleaving trace for P0 and P1 proving WHICH mandatory property fails.\n(c) Contrast this with the strict-alternation flag protocol from Quiz 1 (Protocol B below): state which properties hold and which fail, with a 2-line proof.',
        givenData: `// Protocol A — Swapped Peterson's Algorithm (shared: flag[2]={0,0}, turn=0)
// Executed by Process P_i (where j = 1 - i):
    turn = j;                         // Line 1 (SWAPPED!)
    flag[i] = 1;                      // Line 2 (SWAPPED!)
    while (flag[j] && turn == j);     // Line 3
    /* --- Critical Section --- */
    flag[i] = 0;                      // Line 4

// Protocol B — Two-Boolean Alternation (shared: T1, T2 initialized randomly)
// Process P1:                        // Process P2:
    while (T1 == T2);                     while (T1 != T2);
    /* Critical Section */                /* Critical Section */
    T1 = T2;                              T2 = !T1;`,
        hints: [
          'In Protocol A, try preempting P0 right after Line 1 (turn = 1) BEFORE it sets flag[0] = 1! What does P1 see when it runs Lines 1–3?',
          'In Protocol B, check whether P1 and P2 can ever BOTH exit their while loops simultaneously (compare T1 == T2 vs T1 != T2), then test what happens if P1 wants to enter CS twice while P2 is uninterested.',
        ],
        workedSolution: `(a) Three Mandatory Critical Section Properties
  1. Mutual Exclusion: At most one process can execute inside its Critical Section (CS) at any instant.
  2. Progress: If no process is in the CS and one or more processes wish to enter, only processes
     not in their remainder section participate in deciding who enters next, and this selection
     cannot be postponed indefinitely (no deadlock / no dependency on an uninterested process).
  3. Bounded Waiting: After a process requests CS entry, there is a finite upper bound on the
     number of times other processes may enter the CS before this request is granted (no starvation).

(b) Counterexample Trace for Protocol A (Swapped Peterson's) → MUTUAL EXCLUSION FAILS!
  Initial state: flag[0] = 0, flag[1] = 0, turn = 0.

  Step 1 [P0]: Executes Line 1: turn = 1.        (Preempted BEFORE setting flag[0] = 1!)
  Step 2 [P1]: Executes Line 1: turn = 0.        (Overwrites turn!)
  Step 3 [P1]: Executes Line 2: flag[1] = 1.
  Step 4 [P1]: Evaluates Line 3: while (flag[0] && turn == 0)
               → flag[0] is STILL 0! Loop exits → P1 ENTERS CRITICAL SECTION!
  Step 5 [P0]: Resumes! Executes Line 2: flag[0] = 1.
  Step 6 [P0]: Evaluates Line 3: while (flag[1] && turn == 1)
               → turn is 0 (NOT 1)! Loop exits → P0 ALSO ENTERS CRITICAL SECTION!

  Result: BOTH P0 and P1 are inside the CS simultaneously → MUTUAL EXCLUSION VIOLATED!
  (In genuine Peterson's, setting flag[i]=1 FIRST guarantees that whoever sets turn LAST
  sees the other's flag already equal to 1 and is forced to spin.)

(c) Analysis of Protocol B (Quiz 1 Q11) → MUTUAL EXCLUSION HOLDS, PROGRESS FAILS!
  • Mutual Exclusion HOLDS: P1 enters only when (T1 != T2) and P2 enters only when (T1 == T2).
    These two predicates are mutually exclusive complements; both cannot be true simultaneously,
    and neither process modifies the shared variable until its exit section.
  • Progress FAILS (strict alternation): Suppose initially T1 == T2, and P1 wants the CS while
    P2 stays permanently in its remainder section. P1 spins forever on while(T1 == T2) waiting
    for uninterested P2 to execute T2 = !T1!`,
        keyTakeaway:
          'Order of memory writes is critical in software locks: announcing intent (flag[i]=1) MUST precede yielding priority (turn=j) — and on modern out-of-order CPUs, a memory fence (smp_mb()) is also required between them.',
      },
      {
        id: 'ps1-p6',
        number: 6,
        topicId: 'os-overview-interrupts',
        marks: 5,
        difficulty: 'Exam-Level',
        inspiredBy: 'Mid-Sem Feb 2026 Q7 (Parent terminating before child)',
        prompt:
          'A concurrent UNIX network server forks worker child processes to handle incoming client connections.\n(a) Trace precisely what happens in the Linux kernel when the parent server terminates BEFORE a worker child finishes (Orphan process). How does the OS ensure the child’s resources are eventually reclaimed?\n(b) Trace the opposite failure: a worker child terminates, but the long-running parent never calls wait() (Zombie process). Explain why `kill -9 <zombie_pid>` fails to remove it, and write a race-free SIGCHLD handler using waitpid() that reaps multiple simultaneously exiting children without blocking the parent.',
        hints: [
          'Distinguish what is freed when a child exits (address space, open files, kernel stack) vs what remains in the kernel process table until reaped (PID + exit status inside task_struct).',
          'Standard POSIX signals are NOT queued! If 3 children exit nearly simultaneously, SIGCHLD may be delivered only once — so a single wait() inside the handler leaks 2 zombies.',
        ],
        workedSolution: `(a) Parent Terminates Before Child → ORPHAN PROCESS
  1. When the parent calls exit(), the Linux kernel runs exit_notify() → forget_original_parent().
  2. The kernel immediately REPARENTS every living child (changing its parent pointer / PPID)
     to the nearest ancestor marked with PR_SET_CHILD_SUBREAPER (e.g., systemd user instance),
     or by default to PID 1 (init / systemd).
  3. The orphan child continues executing normally in the background with no interruption.
  4. When the orphan eventually terminates, the kernel sends SIGCHLD to PID 1 (or the subreaper),
     which runs a perpetual wait() loop to reap the exit status and free the PCB cleanly.

(b) Child Terminates Before Parent Calls wait() → ZOMBIE PROCESS (State 'Z' / EXIT_ZOMBIE)
  1. On child exit(), the kernel frees its user-space memory (pages), open file descriptors,
     and working buffers, BUT retains its minimal process table entry (PID + exit status +
     rusage stats in task_struct) so the parent can retrieve the status via wait()/waitpid().
  2. Why 'kill -9 <zombie_pid>' DOES NOTHING:
     SIGKILL terminates a living process; a zombie is ALREADY dead and no longer scheduled.
     Only the parent calling wait()/waitpid() — OR terminating the parent (causing PID 1 to
     adopt and reap the zombie) — removes the entry. Unreaped zombies eventually exhaust the
     PID table (pid_max), causing fork() to fail with EAGAIN!

  3. Race-Free Non-Blocking SIGCHLD Reaping Handler:
     #include <sys/wait.h>
     #include <errno.h>

     void sigchld_handler(int sig) {
         int saved_errno = errno;                 // Preserve errno (async-signal safety)
         int status;
         // Loop with WNOHANG because multiple SIGCHLDs can coalesce into one signal!
         while (waitpid(-1, &status, WNOHANG) > 0) {
             // Reaped one terminated child cleanly without blocking
         }
         errno = saved_errno;
     }`,
        keyTakeaway:
          'Orphans are living processes adopted by PID 1 / subreaper (harmless); Zombies are dead PCBs awaiting parent reaping (dangerous PID leak). Always reap in a `while (waitpid(-1, &st, WNOHANG) > 0)` loop.',
      },
    ],
  },

  // =========================================================================
  // PRACTICE SET 2 — EXAM-LEVEL END-SEM SIMULATOR (180 MIN, 80 MARKS, 8 Qs)
  // =========================================================================
  {
    id: 'ps-2-endsem',
    title: 'Practice Set 2: EXAM End-Sem Full Simulator',
    subtitle: 'Complete 3-hour, 80-mark paper mirroring EXAM End-Sem (Apr 2026, Jun 2023, Test 2 & PYQ)',
    level: 'Exam-Level (End-Sem)',
    durationMinutes: 180,
    totalMarks: 80,
    targetCoverage: 'Banker’s, Sync Design, Pipe/Fork IPC, Multi-Level Paging EAT, 5-Frame Paging, CoW/FS, ULT/KLT/MLFQ, Distributed OS',
    calibratedFrom: 'End-Sem Apr 2026 (80M), End-Sem Jun 2023 (100M), Test 2 (Mar 2026) & PYQ',
    problems: [
      {
        id: 'ps2-p1',
        number: 1,
        topicId: 'deadlocks',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'Test 2 Mar 2026 Q1, End-Sem Apr 2026 Q5 & End-Sem Jun 2023 Q1(b)',
        prompt:
          'Consider a system with five processes (P0–P4) and four resource types (A, B, C, D). The system has a TOTAL of 10 instances of A, 7 instances of B, 8 instances of C, and 6 instances of D. The current Allocation and Max matrices are given below.\n\nUsing Banker’s Algorithm, compute with full step-by-step justification:\n(i) The current Available vector and the Need matrix.\n(ii) Is the system currently in a safe state? If yes, exhibit a complete safe sequence showing the Work vector after each step.\n(iii) If process P4 immediately requests (1, 1, 1, 0), can this request be granted safely? Show the full safety test.\n(iv) Clearly explain the difference between an UNSAFE state and a DEADLOCKED state — if the OS ignored Banker’s and granted P4’s request anyway, is the system immediately deadlocked?',
        givenData: `Total Resources:  A = 10,  B = 7,  C = 8,  D = 6

Process | Allocation (A B C D) | Max (A B C D)
--------+----------------------+--------------
P0      | 2  0  1  1           | 4  2  2  2
P1      | 1  2  1  0           | 3  3  2  1
P2      | 3  1  2  2           | 6  3  4  3
P3      | 1  1  1  1           | 2  4  3  2
P4      | 1  1  2  1           | 4  2  5  2`,
        hints: [
          'First sum every column of Allocation and subtract from Total (10, 7, 8, 6) to obtain Available — a common EXAM End-Sem trap is mistaking the Total vector for Available!',
          'For P4’s request (1,1,1,0), verify BOTH Req ≤ Need[P4] AND Req ≤ Available, then tentatively update Available, Alloc[P4], and Need[P4] before running the safety loop.',
        ],
        workedSolution: `(i) Available Vector & Need Matrix
  Sum of Allocations:
    A: 2+1+3+1+1 = 8
    B: 0+2+1+1+1 = 5
    C: 1+1+2+1+2 = 7
    D: 1+0+2+1+1 = 5
  Available = Total − Sum(Alloc) = (10−8, 7−5, 8−7, 6−5) = (2, 2, 1, 1)

  Need = Max − Allocation:
    Process | Need (A B C D)
    --------+---------------
    P0      | 2  2  1  1
    P1      | 2  1  1  1
    P2      | 3  2  2  1
    P3      | 1  3  2  1
    P4      | 3  1  3  1

(ii) Safety Check (Initial Work = Available = (2, 2, 1, 1))
  Step 1: Check P0: Need (2,2,1,1) ≤ Work (2,2,1,1) → YES!
          P0 completes → Work = (2,2,1,1) + (2,0,1,1) = (4, 2, 2, 2)
  Step 2: Check P1: Need (2,1,1,1) ≤ Work (4,2,2,2) → YES!
          P1 completes → Work = (4,2,2,2) + (1,2,1,0) = (5, 4, 3, 2)
  Step 3: Check P2: Need (3,2,2,1) ≤ Work (5,4,3,2) → YES!
          P2 completes → Work = (5,4,3,2) + (3,1,2,2) = (8, 5, 5, 4)
  Step 4: Check P3: Need (1,3,2,1) ≤ Work (8,5,5,4) → YES!
          P3 completes → Work = (8,5,5,4) + (1,1,1,1) = (9, 6, 6, 5)
  Step 5: Check P4: Need (3,1,3,1) ≤ Work (9,6,6,5) → YES!
          P4 completes → Work = (9,6,6,5) + (1,1,2,1) = (10, 7, 8, 6) = Total ✓

  Conclusion: YES, the system is in a SAFE STATE. Safe sequence = <P0, P1, P2, P3, P4>.

(iii) Evaluating Request from P4: Req = (1, 1, 1, 0)
  1. Check Req ≤ Need[P4]:  (1,1,1,0) ≤ (3,1,3,1)  → TRUE.
  2. Check Req ≤ Available: (1,1,1,0) ≤ (2,2,1,1)  → TRUE.
  3. Pretend-allocate to P4:
       New Available = (2,2,1,1) − (1,1,1,0) = (1, 1, 0, 1)
       New Alloc[P4] = (1,1,2,1) + (1,1,1,0) = (2, 2, 3, 1)
       New Need[P4]  = (3,1,3,1) − (1,1,1,0) = (2, 0, 2, 1)
  4. Run Safety Algorithm with Work = (1, 1, 0, 1):
       • P0 Need (2,2,1,1) ≰ (1,1,0,1)  [fails A, B, C]
       • P1 Need (2,1,1,1) ≰ (1,1,0,1)  [fails A, C]
       • P2 Need (3,2,2,1) ≰ (1,1,0,1)  [fails A, B, C]
       • P3 Need (1,3,2,1) ≰ (1,1,0,1)  [fails B, C]
       • P4 Need (2,0,2,1) ≰ (1,1,0,1)  [fails A, C]
     ZERO processes can finish! State is UNSAFE.
  Decision: DENY (defer) P4's request; P4 must wait and the tentative allocation is rolled back.

(iv) Unsafe State vs Deadlocked State
  • Every deadlocked state is unsafe, but NOT every unsafe state is deadlocked (Deadlock ⊂ Unsafe).
  • "Unsafe" means the OS can NO LONGER guarantee a deadlock-free execution if all processes
    demand their worst-case Max claims simultaneously.
  • If the OS granted P4's request anyway, the system is NOT immediately deadlocked — for
    instance, if P1 voluntarily finishes without requesting its remaining C unit and releases
    (1,2,1,0), the rest of the system may still finish. Banker's conservatively rejects unsafe
    transitions to guarantee deadlock can NEVER occur.`,
        keyTakeaway:
          'Always verify whether the problem gives Total or Available first, check that final Work equals Total as a self-check, and clearly distinguish Unsafe (loss of safety guarantee) from Deadlock (actual circular block).',
      },
      {
        id: 'ps2-p2',
        number: 2,
        topicId: 'process-synchronization',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q1(b) (Lecture Hall), Test 2 Mar 2026 Q2 (Sequencer/Eventcount) & PYQ Q3',
        prompt:
          '(a) [6M] Smart IT Lab Controller: Students enter and exit a lab holding at most K = 30 students simultaneously. Design EnterLab() and ExitLab() using semaphores so that:\n  1. At most K students can be inside at once (additional students block outside).\n  2. The FIRST student entering an empty lab invokes turnOnACAndLights().\n  3. The LAST student exiting an empty lab invokes turnOffACAndLights().\n  4. No race condition occurs even if Student A exits as Student B enters.\nList all shared variables with initial values and write both functions.\n\n(b) [4M] FIFO Service Counter (Sequencer + Eventcount): Using POSIX mutex (pthread_mutex_t) and condition variables (pthread_cond_t), implement a strict FIFO ticketing desk where each arriving customer obtains a strictly increasing ticket number, waits until the server announces that exact ticket, places their order, and signals the server before the server advances to the next ticket.',
        hints: [
          'In (a), call wait(slots) BEFORE acquiring wait(mtx) — if you lock mtx first and then block on slots when the lab is full, exiting students will deadlock trying to acquire mtx!',
          'In (b), wrap every pthread_cond_wait() inside a while(...) loop (never an if!) to guard against spurious wakeups and thundering-herd races, and use pthread_cond_broadcast() when announcing the next ticket.',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Smart IT Lab Controller (Bounded Capacity + Lightswitch Pattern)
─────────────────────────────────────────────────────────────
Shared Variables & Initial Values:
  semaphore slots = K;     // Counting semaphore enforcing max capacity (K = 30)
  semaphore mtx   = 1;     // Binary mutex protecting 'count' and switch transitions
  int       count = 0;     // Number of students currently inside the lab

void EnterLab() {
    wait(slots);                  // Block outside if lab already has K students
    wait(mtx);                    // Enter critical section for count & hardware switch
        count++;
        if (count == 1) {
            turnOnACAndLights();  // First student turns hardware ON while holding mtx
        }
    signal(mtx);
}

void ExitLab() {
    wait(mtx);                    // Enter critical section
        count--;
        if (count == 0) {
            turnOffACAndLights(); // Last student turns hardware OFF while holding mtx
        }
    signal(mtx);
    signal(slots);                // Release capacity slot AFTER safely updating state
}

Why this is race-free & deadlock-free:
  • Keeping turnOn/turnOff INSIDE mtx guarantees Student B cannot see count==1 and call
    turnOn BEFORE Student A finishes turnOff when count hits 0.
  • Acquiring slots BEFORE mtx avoids nested lock-order deadlock when count == K.

─────────────────────────────────────────────────────────────
(b) Strict FIFO Sequencer + Eventcount (Mutex + Condition Variables)
─────────────────────────────────────────────────────────────
Shared State:
  pthread_mutex_t lock         = PTHREAD_MUTEX_INITIALIZER;
  pthread_cond_t  ticket_cv    = PTHREAD_COND_INITIALIZER; // Wakes waiting customers
  pthread_cond_t  order_cv     = PTHREAD_COND_INITIALIZER; // Wakes waiting server
  int next_ticket   = 0;        // Sequencer: strictly increasing ticket dispenser
  int serving_now   = -1;       // Eventcount: currently announced ticket
  int order_placed  = 0;        // Handshake flag: current ticket's customer arrived

void* customer_thread(void* arg) {
    pthread_mutex_lock(&lock);
        int my_ticket = next_ticket++;          // Atomic ticket() from sequencer
        while (serving_now != my_ticket) {      // Wait until eventcount == my_ticket
            pthread_cond_wait(&ticket_cv, &lock);
        }
        placeOrder(my_ticket);                  // Customer comes forward & orders
        order_placed = 1;
        pthread_cond_signal(&order_cv);         // Notify waiting server
    pthread_mutex_unlock(&lock);
    return NULL;
}

void* server_thread(void* arg) {
    int current = 0;
    while (1) {
        pthread_mutex_lock(&lock);
            serving_now  = current;             // Announce smallest unserved ticket
            order_placed = 0;
            pthread_cond_broadcast(&ticket_cv); // Wake customers to check ticket
            while (!order_placed) {             // Wait for that exact customer
                pthread_cond_wait(&order_cv, &lock);
            }
            current++;                          // Advance FIFO eventcount
        pthread_mutex_unlock(&lock);
        prepareAndServeMeal(current - 1);       // Do slow work OUTSIDE mutex!
    }
}`,
        keyTakeaway:
          'In Lightswitch + Capacity problems, ALWAYS wait on the capacity semaphore outside the mutex. In condition-variable FIFO designs, always pair a monotonic predicate with a `while` loop and broadcast when multiple waiters test distinct ticket IDs.',
      },
      {
        id: 'ps2-p3',
        number: 3,
        topicId: 'ipc',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q3 (pipe + fork + read/write/wait possible outputs)',
        prompt:
          'Consider the POSIX C pseudocode below using pipe(), fork(), read(), write(), and wait(). Assume all system calls succeed and stdout is line-buffered (each printf ends with \\n).\n\n(a) [3M] Construct the Happens-Before Directed Acyclic Graph (DAG) over the six print events {C1, C2, C3, P1, P2, P3}, clearly identifying the two cross-process synchronization edges.\n(b) [5M] List ALL possible outputs that this program can print (state the exact total count) and explain why neither C2 before P1 nor P3 before C3 is ever possible.\n(c) [2M] Suppose the child’s read() is changed to a loop `while (read(p2c[0], buf, 4) > 0)` and the programmer FORGETS `close(p2c[1])` inside the child. What exact runtime failure occurs and why?',
        givenData: `int p2c[2];
pipe(p2c);
int pid = fork();
if (pid == 0) {
    // Child
    close(p2c[1]);
    printf("C1\\n");
    char buf[8];
    read(p2c[0], buf, 4);     // Blocks until pipe has data
    printf("C2\\n");
    close(p2c[0]);
    printf("C3\\n");
} else {
    // Parent
    close(p2c[0]);
    printf("P1\\n");
    write(p2c[1], "DONE", 4);
    printf("P2\\n");
    wait(NULL);               // Blocks until child terminates
    printf("P3\\n");
    close(p2c[1]);
}`,
        hints: [
          'Every pipe read() blocks until write() supplies bytes, creating the causal edge P1 → write → read → C2. Every wait() blocks until child exit, creating C3 → child_exit → wait → P3.',
          'Since P3 MUST be last, count valid interleavings of [C1, C2, C3] and [P1, P2] where P1 precedes C2: total combinations C(5,2) = 10 minus the invalid ones where C2 precedes P1!',
        ],
        workedSolution: `(a) Happens-Before DAG
  Intra-process program-order edges:
    • Child :  C1  ──►  read()  ──►  C2  ──►  C3  ──►  exit()
    • Parent:  P1  ──►  write() ──►  P2  ──►  wait() ──► P3

  Cross-process synchronization edges:
    1. Pipe data dependency:  write() ──► read()   ⇒  P1 MUST precede C2  (P1 → C2)
    2. Reap dependency:       exit()  ──► wait()   ⇒  C3 MUST precede P3  (C3 → P3)

  Impossibility proofs:
    • C2 can NEVER precede P1 because the child blocks in read(p2c[0]) until the parent
      executes write(p2c[1]), which happens strictly AFTER printf("P1\\n").
    • P3 can NEVER precede C3 because the parent blocks in wait(NULL) until the child
      exits, which happens strictly AFTER printf("C3\\n"). Hence P3 is ALWAYS 6th (last).

(b) Exhaustive Enumeration — EXACTLY 7 Possible Outputs
  We interleave chain [C1, C2, C3] with [P1, P2] subject to P1 → C2 (then append P3):
  (Combinatorial check: C(5,2) = 10 total interleavings minus 3 invalid where C1,C2 precede P1 = 7.)

  Case 1: C1 prints before P1 (prefix = C1, P1; place P2 anywhere among [C2, C3] → 3 orders)
    1.  C1 → P1 → P2 → C2 → C3 → P3
    2.  C1 → P1 → C2 → P2 → C3 → P3
    3.  C1 → P1 → C2 → C3 → P2 → P3

  Case 2: P1 prints before C1 (prefix = P1; place P2 anywhere among [C1, C2, C3] → 4 orders)
    4.  P1 → P2 → C1 → C2 → C3 → P3
    5.  P1 → C1 → P2 → C2 → C3 → P3
    6.  P1 → C1 → C2 → P2 → C3 → P3
    7.  P1 → C1 → C2 → C3 → P2 → P3

(c) Forgetting close(p2c[1]) in Child with a read() Loop → PERMANENT DEADLOCK (HANG)
  • A POSIX pipe's read() returns 0 (EOF) ONLY when EVERY open file descriptor pointing to
    the write-end (p2c[1]) across ALL processes has been closed (writer refcount == 0).
  • Even after the parent closes its p2c[1], the child still holds an open copy of p2c[1]
    inherited via fork()!
  • Thus the child blocks forever in read() waiting for EOF from itself, while the parent
    blocks forever in wait(NULL) waiting for the child to exit → circular deadlock!`,
        keyTakeaway:
          'Reduce any concurrent IPC output problem to a Happens-Before DAG, compute total valid topological sorts mathematically (C(a+b,a) − invalid), and NEVER forget to close unused pipe ends after fork().',
      },
      {
        id: 'ps2-p4',
        number: 4,
        topicId: 'memory-virtual-memory',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q2 (3-level paging + 3 accesses/instr) & Quiz 2 Q10',
        prompt:
          'A computer system uses a 3-level hierarchical paging scheme with the following timing parameters:\n• Main memory access time (m) = 120 ns\n• TLB lookup time (t_tlb) = 10 ns\n• Page fault service time (t_pf) = 8 ms\n• An average CPU instruction takes 60 ns of pure CPU execution time and performs 3 memory accesses (1 instruction fetch + 2 data operands).\n• TLB hit ratio (h) = 85%, and the average page fault rate is 1 fault per 20,000 instructions.\n\n(a) [6M] Calculate the Effective Access Time per non-faulting memory reference (EAT_mem) and the Effective Average Instruction Execution Time (T_eff) in nanoseconds and microseconds.\n(b) [2M] If system architects require T_eff ≤ 812 ns without changing the CPU, RAM, or TLB, what is the MAXIMUM tolerable page fault rate (expressed as "1 in K instructions")?\n(c) [2M] Briefly outline the 5 kernel steps executed during demand-paging page fault servicing.',
        givenData: `Levels L = 3        |  t_tlb = 10 ns   |  m = 120 ns
CPU/instr = 60 ns   |  Mem refs/instr = 3
TLB hit h = 0.85    |  t_pf = 8 ms = 8,000,000 ns
PF rate   = 1 / 20,000 instructions`,
        hints: [
          'In 3-level paging, a TLB miss requires traversing 3 page-table levels PLUS 1 final access for the actual instruction/data word = 4 main memory accesses (4 × 120 ns) after the 10 ns TLB lookup!',
          'Note that the page fault rate is stated per INSTRUCTION (1 in 20,000 instructions), NOT per memory access — multiply EAT_mem by 3 accesses, then add 60 ns CPU + (1/20,000) × 8,000,000 ns.',
        ],
        workedSolution: `(a) Effective Memory Access Time & Effective Instruction Execution Time
  Step 1: Single Memory Access Time (non-faulting)
    • On TLB Hit (prob = 0.85):
        Time = t_tlb + m = 10 + 120 = 130 ns
    • On TLB Miss (prob = 0.15):
        Must walk 3 page-table levels (3m) + access actual data (1m) = 4m
        Time = t_tlb + (3 + 1) × m = 10 + 4 × 120 = 490 ns
    • EAT_mem = (0.85 × 130) + (0.15 × 490)
              = 110.5 + 73.5
              = 184.0 ns   (Check: 10 + 120 + 0.15 × 3 × 120 = 130 + 54 = 184 ns ✓)

  Step 2: Memory Time per Instruction (3 memory accesses)
    • T_mem_instr = 3 × 184 ns = 552 ns

  Step 3: Amortized Page-Fault Overhead per Instruction
    • t_pf = 8 ms = 8 × 10^6 ns = 8,000,000 ns
    • T_pf_avg = (1 / 20,000) × 8,000,000 ns = 400 ns

  Step 4: Effective Average Instruction Execution Time
    • T_eff = T_cpu + T_mem_instr + T_pf_avg
            = 60 + 552 + 400
            = 1,012 ns  (1.012 µs)

(b) Maximum Tolerable Page Fault Rate for T_eff ≤ 812 ns
  • Base non-faulting instruction time = 60 + 552 = 612 ns.
  • Maximum allowed page-fault budget = 812 − 612 = 200 ns / instruction.
  • Solve: p_max × 8,000,000 ≤ 200
           p_max ≤ 200 / 8,000,000 = 1 / 40,000.
  • Answer: At most 1 page fault per 40,000 instructions.

(c) Demand-Paging Page Fault Servicing Procedure (5 Steps)
  1. MMU detects invalid/not-present bit in PTE and raises a Page Fault hardware trap to OS.
  2. OS checks PCB virtual memory map (VMA): if illegal address → SIGSEGV; if valid → continue.
  3. OS locates a free physical frame (or invokes page replacement + writes back victim if dirty).
  4. OS schedules disk I/O to load the faulting page into the frame (process blocks during I/O).
  5. On disk completion interrupt, OS updates the PTE (valid=1, frame#), flushes/updates TLB,
     and restarts the trapped instruction seamlessly.`,
        keyTakeaway:
          'In k-level paging, a TLB miss costs (k + 1) memory accesses, not k! Always check unit consistency (ms → 10^6 ns) and whether the fault rate is per memory access or per instruction.',
      },
      {
        id: 'ps2-p5',
        number: 5,
        topicId: 'memory-virtual-memory',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q7 (5-frame paging), End-Sem Jun 2023 Q2(c) & PYQ Q5 (Bélády)',
        prompt:
          '(a) [7M] Given the 16-reference memory string below and an allocation of 5 initially empty physical frames, trace the exact frame contents step-by-step and compute Total Page Faults, Page Hit Ratio, and Page Miss Ratio for:\n    (i) FIFO   (ii) LRU   (iii) Optimal (OPT)\n\n(b) [3M] Prove Bélády’s Anomaly by tracing the classic reference string `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5` under FIFO with 3 frames vs 4 frames, and state the mathematical Inclusion Property explaining why LRU and Optimal are strictly immune.',
        givenData: `Part (a) Reference String (length = 16, Frames = 5):
  14, 19, 12, 14, 17, 11, 15, 14, 19, 12, 14, 16, 15, 14, 17, 11

Part (b) Bélády String (length = 12, compare F = 3 vs F = 4 under FIFO):
  1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`,
        hints: [
          'Under FIFO, track the arrival queue strictly by load time (a Hit does NOT refresh a page’s age!). Under LRU, a Hit moves the referenced page to the Most Recently Used position.',
          'At step 7 (page 15), check what each policy evicts: FIFO evicts 14 (oldest loaded), LRU evicts 19 (since 14 was refreshed at step 4!), and Optimal evicts 11 (not needed until step 16!).',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) 5-Frame Page Replacement Trace (16 References)
─────────────────────────────────────────────────────────────
(i) FIFO (Evicts page loaded earliest):
  Step | Ref | Frames [F1..F5]         | Status
  -----+-----+-------------------------+----------------
    1  |  14 | [14]                    | FAULT
    2  |  19 | [14, 19]                | FAULT
    3  |  12 | [14, 19, 12]            | FAULT
    4  |  14 | [14, 19, 12]            | HIT
    5  |  17 | [14, 19, 12, 17]        | FAULT
    6  |  11 | [14, 19, 12, 17, 11]    | FAULT
    7  |  15 | [15, 19, 12, 17, 11]    | FAULT (evict 14)
    8  |  14 | [15, 14, 12, 17, 11]    | FAULT (evict 19)
    9  |  19 | [15, 14, 19, 17, 11]    | FAULT (evict 12)
   10  |  12 | [15, 14, 19, 12, 11]    | FAULT (evict 17)
   11  |  14 | [15, 14, 19, 12, 11]    | HIT
   12  |  16 | [15, 14, 19, 12, 16]    | FAULT (evict 11)
   13  |  15 | [15, 14, 19, 12, 16]    | HIT
   14  |  14 | [15, 14, 19, 12, 16]    | HIT
   15  |  17 | [17, 14, 19, 12, 16]    | FAULT (evict 15)
   16  |  11 | [17, 11, 19, 12, 16]    | FAULT (evict 14)

  FIFO Summary: 12 Page Faults, 4 Hits | Miss Ratio = 12/16 = 75.00% | Hit Ratio = 4/16 = 25.00%

(ii) LRU (Evicts least recently used page):
  Step | Ref | Frames [F1..F5]         | Status
  -----+-----+-------------------------+----------------
    1  |  14 | [14]                    | FAULT
    2  |  19 | [14, 19]                | FAULT
    3  |  12 | [14, 19, 12]            | FAULT
    4  |  14 | [14, 19, 12]            | HIT   (14 refreshed!)
    5  |  17 | [14, 19, 12, 17]        | FAULT
    6  |  11 | [14, 19, 12, 17, 11]    | FAULT
    7  |  15 | [14, 15, 12, 17, 11]    | FAULT (evict 19, LRU)
    8  |  14 | [14, 15, 12, 17, 11]    | HIT
    9  |  19 | [14, 15, 19, 17, 11]    | FAULT (evict 12, LRU)
   10  |  12 | [14, 15, 19, 12, 11]    | FAULT (evict 17, LRU)
   11  |  14 | [14, 15, 19, 12, 11]    | HIT
   12  |  16 | [14, 15, 19, 12, 16]    | FAULT (evict 11, LRU)
   13  |  15 | [14, 15, 19, 12, 16]    | HIT
   14  |  14 | [14, 15, 19, 12, 16]    | HIT
   15  |  17 | [14, 15, 17, 12, 16]    | FAULT (evict 19, LRU)
   16  |  11 | [14, 15, 17, 11, 16]    | FAULT (evict 12, LRU)

  LRU Summary:  11 Page Faults, 5 Hits | Miss Ratio = 11/16 = 68.75% | Hit Ratio = 5/16 = 31.25%

(iii) Optimal / OPT (Evicts page used farthest in the future, or never again):
  Step | Ref | Frames [F1..F5]         | Status
  -----+-----+-------------------------+----------------
    1  |  14 | [14]                    | FAULT
    2  |  19 | [14, 19]                | FAULT
    3  |  12 | [14, 19, 12]            | FAULT
    4  |  14 | [14, 19, 12]            | HIT
    5  |  17 | [14, 19, 12, 17]        | FAULT
    6  |  11 | [14, 19, 12, 17, 11]    | FAULT
    7  |  15 | [14, 19, 12, 17, 15]    | FAULT (evict 11, next use step 16)
    8  |  14 | [14, 19, 12, 17, 15]    | HIT
    9  |  19 | [14, 19, 12, 17, 15]    | HIT
   10  |  12 | [14, 19, 12, 17, 15]    | HIT
   11  |  14 | [14, 19, 12, 17, 15]    | HIT
   12  |  16 | [14, 16, 12, 17, 15]    | FAULT (evict 19, never used again)
   13  |  15 | [14, 16, 12, 17, 15]    | HIT
   14  |  14 | [14, 16, 12, 17, 15]    | HIT
   15  |  17 | [14, 16, 12, 17, 15]    | HIT
   16  |  11 | [11, 16, 12, 17, 15]    | FAULT (evict any; none used again)

  OPT Summary:   8 Page Faults, 8 Hits | Miss Ratio =  8/16 = 50.00% | Hit Ratio = 8/16 = 50.00%
  Hierarchy Verified: OPT (8) < LRU (11) < FIFO (12).

─────────────────────────────────────────────────────────────
(b) Bélády's Anomaly Proof on {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5}
─────────────────────────────────────────────────────────────
  • FIFO with 3 Frames → 9 Page Faults:
      1(F) 2(F) 3(F) 4(F:ev1) 1(F:ev2) 2(F:ev3) 5(F:ev4) 1(H) 2(H) 3(F:ev1) 4(F:ev2) 5(H)
      → 9 faults, 3 hits.
  • FIFO with 4 Frames → 10 Page Faults:
      1(F) 2(F) 3(F) 4(F) 1(H) 2(H) 5(F:ev1) 1(F:ev2) 2(F:ev3) 3(F:ev4) 4(F:ev5) 5(F:ev1)
      → 10 faults (MORE faults despite MORE RAM!).

  Why LRU & Optimal NEVER suffer Bélády's Anomaly (Inclusion Property / Stack Algorithms):
    At every step t, the set of resident pages with n frames is ALWAYS a subset of the set
    of resident pages with (n + 1) frames:  S(t, n) ⊆ S(t, n + 1).
    Therefore, every hit with n frames is guaranteed to also be a hit with (n + 1) frames;
    faults are monotonically non-increasing in n. FIFO violates S(t, 3) ⊆ S(t, 4) at step 7.`,
        keyTakeaway:
          'FIFO ignores recency and fails the stack inclusion property (S(t,n) ⊆ S(t,n+1)), which is why it both loses to LRU on warm pages (like page 14) and can exhibit Bélády’s anomaly.',
      },
      {
        id: 'ps2-p6',
        number: 6,
        topicId: 'storage-file-systems',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q6(a)(b), End-Sem Jun 2023 Q4(a)(b) & PYQ Q10',
        prompt:
          '(a) [4M] Copy-on-Write (CoW) in Virtual Memory: A parent process owns 16 MB of private heap (4 KB pages) and calls fork(). The child reads 12 MB of inherited heap, modifies 12 KB (3 distinct pages), and then calls execve(). Trace the exact PTE permission bits, MMU trap, and frame copying steps, and compute the exact physical memory saved (in KB and %) compared to eager copying.\n\n(b) [3M] Compare Sequential, Direct (Random), and Indexed file access methods, and contrast Hard Links vs Symbolic (Soft) Links in an Acyclic-Graph directory structure.\n\n(c) [3M] Free-Space Management: A 1 TB disk uses 4 KB blocks. Compute the exact size (in MB) of a Bit Vector (bitmap) needed to track all blocks, and compare Bit Vector vs Linked-List free-space management on contiguous allocation speed, RAM footprint, and crash robustness.',
        hints: [
          '16 MB = 16,384 KB = 4,096 pages. Under CoW, fork() duplicates ONLY the page tables (marking shared writable PTEs read-only + CoW flag); zero data frames are copied until a write trap fires.',
          'For the Bit Vector: Number of blocks = (1 TB / 4 KB). Using binary GiB/TiB (2^40 / 2^12 = 2^28 blocks), divide by 8 bits/byte → 2^25 bytes = 32 MiB!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Copy-on-Write (CoW) Mechanics & Memory Savings
─────────────────────────────────────────────────────────────
  1. At fork(): OS creates a new page table for the child pointing to the SAME 4,096 physical
     frames as the parent, marks all writable PTEs as READ-ONLY (R/W=0, CoW=1) in BOTH page
     tables, and increments each frame's reference count to 2. (0 KB of heap data copied!)
  2. Child reads 12 MB: Normal read hits on read-only PTEs → 0 traps, 0 copies.
  3. Child writes to 3 pages (12 KB):
     • On each write, MMU raises a Protection Fault trap (write to read-only page).
     • OS sees CoW=1 & refcount=2 → allocates 1 fresh 4 KB frame, copies the 4 KB page,
       updates child's PTE to point to the new frame with R/W=1, decrements original frame's
       refcount to 1 (restoring parent R/W=1 when refcount hits 1), and restarts the store!
  4. Child calls execve(): Discards child's page table and frees its 3 private frames.

  Savings Calculation:
    • Eager copy : 16 MB = 16,384 KB copied at fork().
    • CoW copy   : 3 × 4 KB = 12 KB copied on demand.
    • Saved      : 16,384 − 12 = 16,372 KB  (16,372 / 16,384 = 99.93% saved!).

─────────────────────────────────────────────────────────────
(b) File Access Methods & Hard vs Symbolic Links
─────────────────────────────────────────────────────────────
  File Access Methods:
    • Sequential : Read/write records strictly in order via current file offset (e.g., logs, tapes).
    • Direct     : Jump directly to block n via relative block number (O(1) random access; DB files).
    • Indexed    : Maintain an index mapping keys → block pointers, then direct-access the block
                   (supports fast key lookups on huge datasets; B+-trees / ISAM).

  Hard Links vs Symbolic (Soft) Links (Acyclic-Graph Directory):
    • Hard Link: Directory entry points directly to the SAME inode number; increments inode
      nlink counter. File data survives unlink() until nlink reaches 0. Cannot span mounted
      filesystems; forbidden for directories in POSIX to prevent cycles!
    • Soft Link: Separate inode storing the target pathname string. Can span filesystems and
      point to directories, but becomes a DANGLING link if the target is deleted or moved.

─────────────────────────────────────────────────────────────
(c) Free-Space Management — Bit Vector vs Linked List
─────────────────────────────────────────────────────────────
  Bit Vector Size (1 TiB = 2^40 B, Block = 4 KiB = 2^12 B):
    • Total blocks = 2^40 / 2^12 = 2^28 = 268,435,456 blocks.
    • 1 bit per block → 2^28 bits / 8 = 2^25 bytes = 32 MiB (33.55 MB decimal).

  Comparison:
    • Contiguous-run search: Bit Vector excels — hardware bit-scan instructions (BSF/TZCNT)
      find k contiguous free blocks in O(1) word ops; Linked List requires traversing disk blocks!
    • RAM footprint: Linked List needs only 1 head pointer in RAM; Bit Vector consumes 32 MiB/TiB.
    • Crash safety: A broken pointer in a Linked List loses the rest of the free chain; Bit Vector
      is localized and faster to rebuild during fsck.`,
        keyTakeaway:
          'CoW makes UNIX fork() + execve() nearly free by turning eager O(N) copying into lazy O(modified pages) faults; bitmaps trade modest RAM (32 MiB per TiB) for instant contiguous-block allocation.',
      },
      {
        id: 'ps2-p7',
        number: 7,
        topicId: 'threads-concurrency',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q1(a) (ULT vs KLT) & PYQ Q9 (MLFQ Scheduler)',
        prompt:
          '(a) [4M] Compare User-Level Threads (ULT / Many-to-One) vs Kernel-Level Threads (KLT / One-to-One) across context-switch cost, blocking system call behavior, and multicore parallelism. Give one real workload where ULT shines and one where KLT is strictly required.\n\n(b) [6M] Multi-Level Feedback Queue (MLFQ) Trace: An MLFQ scheduler uses 3 queues with per-level allotment accounting (OSTEP gaming-proof Rule 4b):\n  • Q0 (Highest): RR, quantum = 4 ms\n  • Q1 (Medium) : RR, quantum = 8 ms\n  • Q2 (Lowest) : FCFS\n  • Periodic priority boost every 40 ms.\n\nJob A arrives at t = 0 with a single 22 ms CPU burst. Job B arrives at t = 6 with an interactive profile: (2 ms CPU → 4 ms I/O) repeated twice, followed by a final 2 ms CPU burst. Trace the exact execution timeline, compute CT, TAT, and Ready-WT for A and B, and explain how MLFQ approximates SJF without prior burst knowledge.',
        givenData: `Queues: Q0 (q=4ms) > Q1 (q=8ms) > Q2 (FCFS)   |   Boost: every 40ms
Job A: AT = 0,  CPU = 22ms
Job B: AT = 6,  CPU 2ms -> IO 4ms -> CPU 2ms -> IO 4ms -> CPU 2ms`,
        hints: [
          'At t=6, Job A is in Q1 (having already used 4ms in Q0 and 2ms in Q1) when Job B enters Q0 — Q0 immediately preempts Q1!',
          'Job B voluntarily yields for I/O after only 2ms (< 4ms quantum), so B NEVER demotes out of Q0 and enjoys 0ms queueing delay whenever it becomes ready.',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) User-Level Threads (ULT) vs Kernel-Level Threads (KLT)
─────────────────────────────────────────────────────────────
Metric            | User-Level Threads (ULT)         | Kernel-Level Threads (KLT)
------------------+----------------------------------+----------------------------------
Context Switch    | ~50–150 ns (save regs/SP in      | ~2–5 µs (trap to kernel mode,
Cost              | user space; zero mode switch!)   | kernel stack swap, TLB/cache hit)
Blocking Syscall  | Blocks ENTIRE process (kernel    | Only blocking thread sleeps;
                  | sees only 1 kernel entity)       | sibling threads keep running!
Multicore SMP     | NO (cannot run on >1 core)       | YES (true parallel execution)
Scheduling Flex.  | App-customizable (coroutines)    | Fixed OS scheduler policy

  • Where ULT shines: High-concurrency async network I/O (100,000+ Go goroutines / coroutines
    multiplexed via epoll onto M:N worker threads) where switch overhead must stay sub-microsecond.
  • Where KLT is mandatory: CPU-bound parallel matrix multiplication across 16 cores, or servers
    making synchronous blocking disk/DB syscalls.

─────────────────────────────────────────────────────────────
(b) MLFQ Execution Trace (Exact Timeline)
─────────────────────────────────────────────────────────────
  • t= 0.. 4 : A starts in Q0 (runs 4ms, exhausts Q0 allotment → DEMOTED to Q1; A rem=18ms).
  • t= 4.. 6 : A runs in Q1 (2ms used of 8ms Q1 allotment; A rem=16ms).
  • t= 6     : B arrives in Q0 → PREEMPTS A immediately!
  • t= 6.. 8 : B runs Burst 1 (2ms) in Q0 → blocks on I/O [8..12]. Stays in Q0 (<4ms).
  • t= 8..12 : A resumes in Q1 (runs 4ms; cumulative Q1 allotment = 2+4 = 6ms; A rem=12ms).
  • t=12     : B returns from I/O into Q0 → PREEMPTS A!
  • t=12..14 : B runs Burst 2 (2ms) in Q0 → blocks on I/O [14..18]. Stays in Q0.
  • t=14..16 : A resumes in Q1 (runs 2ms; cumulative Q1 allotment = 6+2 = 8ms → DEMOTED to Q2;
               A rem=10ms).
  • t=16..18 : A runs in Q2 (2ms; A rem=8ms).
  • t=18     : B returns from I/O into Q0 → PREEMPTS A!
  • t=18..20 : B runs Burst 3 (2ms) in Q0 → B COMPLETES at t=20!
  • t=20..28 : A runs remaining 8ms in Q2 → A COMPLETES at t=28! (Before t=40 boost.)

Gantt Chart:
| A(Q0) | A(Q1) | B(Q0) | A(Q1) | B(Q0) | A(Q1) | A(Q2) | B(Q0) |  A(Q2)  |
0       4       6       8      12      14      16      18      20        28

Metrics:
  • Job A: AT=0, CPU=22, IO=0 → CT=28, TAT = 28 − 0 = 28 ms, Ready-WT = 28 − 22 = 6 ms.
  • Job B: AT=6, CPU=6,  IO=8 → CT=20, TAT = 20 − 6 = 14 ms, Ready-WT = 14 − 6 − 8 = 0 ms!

Why MLFQ Approximates SJF Without Knowing Burst Lengths:
  MLFQ assumes every new job might be short/interactive and places it in Q0. Short jobs like B
  finish (or yield for I/O) before exhausting Q0's quantum, while CPU-bound jobs like A burn
  through full quanta and automatically sink to Q2 — recreating SJF's short-first ordering purely
  from observed runtime behavior, while the 40 ms boost prevents starvation of Q2 jobs.`,
        keyTakeaway:
          'KLTs unlock true multicore execution at the cost of kernel-mode switches; MLFQ uses past quantum exhaustion as a live oracle to separate short interactive jobs from CPU-bound batch jobs.',
      },
      {
        id: 'ps2-p8',
        number: 8,
        topicId: 'distributed-os',
        marks: 10,
        difficulty: 'Exam-Level',
        inspiredBy: 'End-Sem Apr 2026 Q8, End-Sem Jun 2023 Q5(c) & PYQ Q7',
        prompt:
          '(a) [4M] Compare Distributed Operating Systems against Centralized Systems, Independent PCs, and Parallel (Multiprocessor) Systems. Explain the exact difference between Data Migration and Computation Migration in a Distributed OS, and list 4 core design challenges.\n\n(b) [6M] Consider a distributed system with N = 8 nodes competing for a Critical Section with no shared memory. Compare (i) Centralized Coordinator, (ii) Token Ring, and (iii) Ricart-Agrawala on:\n  • Exact message complexity per CS entry (compute numeric values for N = 8)\n  • Synchronization delay (in message hops / rounds)\n  • Failure modes (coordinator crash, lost token, node crash) and recovery strategies.',
        hints: [
          'Remember: Parallel systems are tightly coupled (shared memory/bus, single clock), whereas Distributed systems are loosely coupled (private memory per node, message passing, no global physical clock).',
          'For N = 8 in Ricart-Agrawala: requester multicasts (N − 1) = 7 REQUESTs in parallel and receives 7 REPLYs in parallel → 2(N − 1) = 14 messages, but only 2 sequential message hops (1 RTT) when CS is free!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Distributed OS Architecture, Migration & Design Challenges
─────────────────────────────────────────────────────────────
Comparison:
  • vs Centralized Systems: Better price/performance, incremental horizontal scalability,
    and fault tolerance (no single hardware failure halts all users).
  • vs Independent PCs: Enables transparent sharing of data, files, and compute capacity
    plus unified administration (single-system image illusion).
  • vs Parallel (SMP) Systems: Parallel machines are tightly coupled via shared RAM and a
    common clock; Distributed OS spans loosely coupled autonomous nodes over a network using
    message passing with no shared memory or global physical clock.

Data Migration vs Computation Migration:
  • Data Migration: Move the remote file/object (or accessed blocks) to the node executing
    the computation (e.g., NFS caching a file locally before processing).
  • Computation Migration: Keep massive data stationary and ship the execution (RPC /
    process migration / MapReduce task) to the node storing the data to minimize network traffic.

Four Core Distributed OS Design Challenges:
  1. Transparency (location, access, migration, replication, concurrency, failure).
  2. Lack of Global State & Global Clock (requires Lamport/Vector logical clocks).
  3. Partial Failures & Network Partitions (indistinguishable slow vs crashed node).
  4. Scalability & Consistency (avoiding centralized bottlenecks; CAP/consensus trade-offs).

─────────────────────────────────────────────────────────────
(b) Distributed Mutual Exclusion Comparison (N = 8 Nodes)
─────────────────────────────────────────────────────────────
Metric               | Centralized         | Token Ring            | Ricart-Agrawala
---------------------+---------------------+-----------------------+-------------------------
Messages / CS (gen.) | 3                   | 1 to ∞ (idle traffic) | 2(N − 1)
Messages for N = 8   | 3 (REQ, GRANT, REL) | 1 to ∞ (avg 4 hops)   | 2(8 − 1) = 14 messages
Sync Delay (CS free) | 2 hops (1 RTT)      | 0 to N−1 (0 to 7)     | 2 hops (parallel RTT)
Delay (CS busy→next) | 2 hops (REL+GRANT)  | 1 to N−1 hops         | 1 hop (deferred REPLY)
Starvation-Free?     | Yes (FIFO queue)    | Yes (ring order)      | Yes (Lamport timestamps)

Failure Modes & Recovery:
  • Centralized: Coordinator crash is a Single Point of Failure (clients cannot distinguish
    "denied/queued" from "dead coordinator"). Recovery requires Leader Election (Bully / Ring
    algorithm) and state reconstruction.
  • Token Ring: (1) Lost token halts CS entry indefinitely — hard to detect vs long CS hold;
    requires timeout + token regeneration election. (2) Dead node breaks ring — neighbors
    detect via ACK timeout and bypass dead node to rebuild ring topology.
  • Ricart-Agrawala: N points of failure! If ANY single node crashes and fails to send REPLY,
    every requester blocks forever. Mitigated via heartbeat failure detectors / group membership
    reconfiguration to remove dead peers from the quorum.`,
        keyTakeaway:
          'Ricart-Agrawala eliminates the coordinator bottleneck at 2(N−1) message cost, yet paradoxically turns 1 point of failure into N points of failure unless paired with failure detection/membership protocols.',
      },
    ],
  },

  // =========================================================================
  // PRACTICE SET 3 — ABOVE-EXAM CHALLENGE+ (120 MIN, 60 MARKS, 6 KILLER Qs)
  // =========================================================================
  {
    id: 'ps-3-challenge',
    title: 'Practice Set 3: Above-Exam Challenge+ (GATE & Honours)',
    subtitle: 'Harder-than-exam multi-concept systems problems engineered well beyond standard EXAM papers',
    level: 'Beyond-Exam Challenge+',
    durationMinutes: 120,
    totalMarks: 60,
    targetCoverage: '4-Level Word-Addressable Paging + Dirty EAT, RR Bound + PIP + CFS, Reusable Barriers, Vector Clocks + CMH, Disk+Inode+RAID5, fork+dup2+stdio Buffering',
    calibratedFrom: 'Hardest GATE-CS traps in Quiz 1/2 + End-Sem Apr 2026 & Jun 2023 elevated to Honours rigor',
    problems: [
      {
        id: 'ps3-p1',
        number: 1,
        topicId: 'memory-virtual-memory',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'Quiz 2 Q2 (Word-addressable TLB) + End-Sem Apr 2026 Q2 (Multi-level EAT)',
        prompt:
          'A 64-bit-class RISC processor has a 46-bit Virtual Address, 16 GB of physical RAM, and is WORD-ADDRESSABLE with a 4-byte word. The page size is 4 KB, each Page Table Entry (PTE) is 8 bytes, and the system uses a 4-level hierarchical page table (each page table fits in exactly 1 frame).\n\n(a) [2M] Determine the exact bit split (L1 | L2 | L3 | L4 | Offset) of the 46-bit Virtual Address. If the TLB has 256 valid entries, how many distinct virtual word addresses can be translated without a TLB miss (and what is the TLB reach in MB)?\n(b) [2M] Calculate the system-wide Inverted Page Table (IPT) size if each IPT entry is 16 bytes, and compare it against the minimum 4-level page-table memory consumed by a sparse process using 3 pages in 3 separate L1 regions.\n(c) [6M] Timing parameters: TLB lookup = 5 ns, Main Memory access = 100 ns, TLB hit ratio = 90%. Conditional on a TLB miss, 1 in 1,000 misses causes a page fault (overall fault probability = 10^-4). On a page fault, 60% of victims are clean (service time = 10 ms) and 40% are dirty requiring writeback (service time = 20 ms). Compute the EXACT Effective Access Time (EAT) in nanoseconds (include the 4-level walk that detects the fault and the final data access after restart).',
        givenData: `VA = 46 bits (word-addressable, 4 B/word) | RAM = 16 GB | Page = 4 KB | PTE = 8 B
TLB = 256 entries, t_tlb = 5 ns, h = 0.90 | m = 100 ns
P(PF | TLB miss) = 0.001  ==>  P(PF) = 0.10 × 0.001 = 0.0001
Page Fault Service: 60% clean (10 ms), 40% dirty (20 ms)`,
        hints: [
          'CAREFUL — Word-addressable trap! A 4 KB (4,096 B) page contains 4,096 / 4 = 1,024 = 2^10 WORDS, so the page offset is 10 bits (NOT 12 bits)! That leaves 46 − 10 = 36 VPN bits → 9 + 9 + 9 + 9.',
          'Compute average page-fault service first: 0.6(10 ms) + 0.4(20 ms) = 14 ms = 14,000,000 ns. Notice how clean the algebra becomes when grouping 0.0999 × 505 + 0.0001 × (505 + 14,000,000)!',
        ],
        workedSolution: `(a) 4-Level Bit Split & Word-Addressable TLB Reach
  • Words per 4 KB page = 4,096 bytes / 4 bytes-per-word = 1,024 = 2^10 words → Offset = 10 bits!
  • Virtual Page Number (VPN) = 46 − 10 = 36 bits.
  • Entries per 4 KB page table = 4,096 B / 8 B = 512 = 2^9 entries → 9 bits per level.
  • Exact 4-Level Virtual Address Split:
      [ L1: 9 bits | L2: 9 bits | L3: 9 bits | L4: 9 bits | Word Offset: 10 bits ] = 46 bits ✓
  • Distinct virtual word addresses without TLB miss:
      256 entries × 2^10 words/page = 256 × 1,024 = 262,144 (2^18) distinct virtual word addresses.
  • TLB Reach in bytes = 256 × 4 KB = 1,024 KB = 1 MB.

(b) Inverted Page Table (IPT) vs 4-Level Page Table
  • Physical frames in 16 GB RAM = 2^34 B / 2^12 B = 2^22 = 4,194,304 frames.
  • System-wide IPT size (shared across ALL processes) = 2^22 × 16 B = 2^26 B = 64 MB.
  • Sparse process (3 pages in 3 distinct L1 subtrees, e.g. text/heap/stack):
      Needs 1 L1 table + 3 L2 tables + 3 L3 tables + 3 L4 tables = 10 tables × 4 KB = 40 KB/process.
      (With 2,000 sparse processes: 4-level takes ~80 MB > 64 MB IPT, whereas IPT stays fixed at 64 MB!)

(c) Exact Combined Effective Access Time (EAT)
  Step 1: Expected Page Fault Service Time (including dirty writeback)
    t_pf_avg = (0.60 × 10 ms) + (0.40 × 20 ms) = 6 ms + 8 ms = 14 ms = 14,000,000 ns.

  Step 2: Three Mutually Exclusive Outcomes per Memory Reference
    1. TLB Hit (prob = 0.90):
         T_hit = t_tlb + m = 5 + 100 = 105 ns
    2. TLB Miss, Page Resident in RAM (prob = 0.10 × 0.999 = 0.0999):
         T_miss_ram = t_tlb + 4m (4-level walk) + m (data) = 5 + 500 = 505 ns
    3. TLB Miss + Page Fault (prob = 0.10 × 0.001 = 0.0001):
         T_fault = t_tlb + 4m (walk discovers invalid PTE) + t_pf_avg + m (data access on restart)
                 = 5 + 400 + 14,000,000 + 100 = 14,000,505 ns

  Step 3: Exact Weighted Sum
    EAT = (0.90 × 105) + (0.0999 × 505) + (0.0001 × 14,000,505)
        = 94.5 + 50.4495 + 1,400.0505
        = 1,545.0000 ns  =  1.545 µs  (EXACT!)

    (Fast sanity check: base TLB+RAM = 0.90×105 + 0.10×505 = 94.5 + 50.5 = 145 ns;
     plus amortized fault service = 0.0001 × 14,000,000 = 1,400 ns → 145 + 1,400 = 1,545 ns ✓)`,
        keyTakeaway:
          'Word-addressability shrinks the offset bits (by log2(word_bytes)) and expands the VPN — catching this before dividing into multi-level page tables prevents an off-by-2-bit cascade error across the entire problem.',
      },
      {
        id: 'ps3-p2',
        number: 2,
        topicId: 'cpu-scheduling',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'Quiz 1 Q7 (RR quantum bound with s) + Real-Time PIP + Linux CFS',
        prompt:
          '(a) [3M] Derive the exact maximum Round-Robin time quantum q for n CPU-bound processes with context-switch overhead s such that every process receives CPU execution at least once every t seconds (worst-case inter-turn wait ≤ t) while minimizing context-switch overhead. Evaluate q and CPU efficiency for n = 11, s = 0.5 ms, t = 55.5 ms.\n\n(b) [4M] Priority Inversion & Priority Inheritance Protocol (PIP): Three tasks L (prio 1), M (prio 2), H (prio 3) run on a preemptive single core; L and H share mutex R:\n  • t=0: L starts; acquires R at t=1 (holds R for 4 ms, then does 1 ms non-critical CPU; total CPU = 6 ms).\n  • t=2: H arrives (needs R immediately for its full 3 ms CPU burst).\n  • t=3: M arrives (pure 5 ms CPU burst, does NOT touch R).\nTrace H’s exact completion time WITHOUT PIP vs WITH PIP, and state how many ms of priority-inversion delay PIP eliminates.\n\n(c) [3M] Linux CFS vruntime: Process A (nice 0, weight W_0 = 1024) and Process B (nice +5, weight W_5 = 335) both start with vruntime = 0 and each executes for 10 ms of real CPU time. Compute both new vruntime values using Δvruntime = Δexec × (W_0 / W_i), state which process CFS picks next, and calculate each process’s steady-state CPU share (%).',
        hints: [
          'In (a), count how many OTHER processes run (n − 1) and how many context switches occur (n: 1 out of P1, n−2 between others, 1 back into P1) before P1 resumes!',
          'In (b), WITHOUT PIP, M preempts L at t=3 for 5 full ms while H sits blocked on R! WITH PIP, the instant H blocks on R at t=2, L temporarily inherits prio 3 so M CANNOT preempt L at t=3.',
        ],
        workedSolution: `(a) Round-Robin Quantum Upper Bound Derivation
  • Suppose process P1 finishes its quantum at time T. Before P1 resumes on the CPU:
      - The other (n − 1) processes each run for at most q seconds → (n − 1)·q.
      - Context switches: 1 (out of P1) + (n − 2) (between others) + 1 (back into P1) = n switches → n·s.
  • Worst-case wait before P1 gets CPU again must be ≤ t:
      (n − 1)·q + n·s ≤ t   ==>   q ≤ (t − n·s) / (n − 1)
  • To MINIMIZE context-switch overhead, choose the LARGEST valid q = (t − n·s) / (n − 1).
  • Numerical Evaluation (n = 11, s = 0.5 ms, t = 55.5 ms):
      q = (55.5 − 11 × 0.5) / (11 − 1) = (55.5 − 5.5) / 10 = 5.0 ms.
      CPU Efficiency = q / (q + s) = 5.0 / (5.0 + 0.5) = 5.0 / 5.5 = 90.91%.

(b) Priority Inversion Trace — WITHOUT PIP vs WITH PIP
  WITHOUT PIP (Unbounded Priority Inversion):
    • t=0..1   : L runs (prio 1); acquires R at t=1.
    • t=1..2   : L runs inside CS (1 of 4 ms done; 3 ms left in R).
    • t=2      : H arrives (prio 3), preempts L, attempts lock(R) → BLOCKS! L resumes.
    • t=2..3   : L runs CS (2 of 4 ms done; 2 ms left in R).
    • t=3..8   : M arrives (prio 2 > prio 1) → PREEMPTS L! M runs 5 ms to completion (t=8).
                 (During [3..8], high-priority H is indirectly delayed by medium-priority M!)
    • t=8..10  : L resumes CS (finishes last 2 ms of R), releases R at t=10 → wakes H!
    • t=10..13 : H preempts L immediately, runs 3 ms with R → H FINISHES at t = 13 ms.
    • t=13..14 : L finishes its final 1 ms non-critical CPU.

  WITH PIP (Priority Inheritance Protocol):
    • t=0..2   : L runs, acquires R at t=1 (1 of 4 ms of R done).
    • t=2      : H blocks on R → L INHERITS H's priority (prio 1 → prio 3)!
    • t=2..5   : At t=3, M arrives (prio 2), but L currently has prio 3 > 2 → M CANNOT preempt L!
                 L finishes remaining 3 ms of R at t=5, releases R, and drops back to prio 1.
    • t=5..8   : H immediately preempts L and runs 3 ms → H FINISHES at t = 8 ms!
    • t=8..13  : M (prio 2) runs 5 ms to completion.
    • t=13..14 : L (prio 1) finishes its final 1 ms.

  Improvement: PIP cuts H's completion time from 13 ms → 8 ms (eliminates 5 ms of inversion delay!).

(c) Linux CFS vruntime & CPU Share
  • Formula: Δvruntime_i = Δexec_i × (W_0 / W_i)
  • Process A (nice 0, W_A = 1024): Δvruntime_A = 10 × (1024 / 1024) = 10.00 ms.
  • Process B (nice +5, W_B = 335): Δvruntime_B = 10 × (1024 / 335)  = 30.57 ms.
  • Next scheduled: CFS always selects the leftmost red-black tree node (smallest vruntime)
    → picks Process A (10.00 < 30.57).
  • Steady-state CPU share (weights determine proportional share):
      Share(A) = 1024 / (1024 + 335) = 1024 / 1359 = 75.35%
      Share(B) =  335 / (1024 + 335) =  335 / 1359 = 24.65%`,
        keyTakeaway:
          'Priority Inheritance bounds inversion to the holder’s critical section length (fixing the Mars Pathfinder bug); Linux CFS encodes priority cleanly by scaling virtual clock speed inversely with nice weight.',
      },
      {
        id: 'ps3-p3',
        number: 3,
        topicId: 'process-synchronization',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'End-Sem Apr 2026 Q4 (Readers-Writers), Test 2 Q2 (Eventcounts) & PYQ Q3 (Barriers)',
        prompt:
          '(a) [4M] Reusable Two-Phase Barrier: Explain the exact race condition that breaks a naive single-turnstile N-thread semaphore barrier when executed inside a loop (`while (1) { work(); barrier(); }`). Write a deadlock-free, reusable two-phase barrier using semaphores (`mutex`, `turnstile1`, `turnstile2`) and trace why no fast thread can lap a slow thread.\n\n(b) [4M] Starvation-Free Readers-Writers: Explain how the classic First Readers-Writers algorithm (End-Sem Q4) starves writers under continuous reader arrivals. Design a starvation-free Readers-Writers solution by introducing a FIFO `serviceQueue` turnstile semaphore while preserving concurrent reader execution.\n\n(c) [2M] Give a concise formal proof of Deadlock-Freedom for Reed & Kanodia’s Sequencer (`ticket()`) + Eventcount (`read()`, `advance()`, `await(v)`) FIFO synchronization mechanism.',
        hints: [
          'In a reusable barrier, Phase 1 locks turnstile2 (0) and unlocks turnstile1 (N) when count hits N; Phase 2 locks turnstile1 (0) and unlocks turnstile2 (N) when count hits 0 — preventing any thread from starting iteration k+1 until ALL N threads have cleared Phase 1 of iteration k.',
          'In Starvation-Free Readers-Writers, BOTH readers and writers must pass through `wait(serviceQueue)` on entry — once a writer waits on `serviceQueue`, newly arriving readers queue behind the writer instead of barging ahead!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Reusable Two-Phase Barrier (N Threads)
─────────────────────────────────────────────────────────────
Why a Single-Turnstile Barrier Fails in a Loop:
  Suppose the Nth thread resets count=0 and calls signal(turnstile) N times. A fast thread T1
  wakes up, finishes its next iteration's work(), loops back to barrier(), and steals one of
  the remaining signals meant for slow thread T_N! T1 advances an entire iteration ahead while
  T_N deadlocks permanently waiting on a depleted turnstile.

Correct Two-Phase Reusable Barrier:
  semaphore mutex = 1, turnstile1 = 0, turnstile2 = 0;
  int count = 0;

  void barrier() {
      // ── PHASE 1: Arrival Gate ──
      wait(mutex);
          count++;
          if (count == N) {
              for (int i = 0; i < N; i++) signal(turnstile1); // Open Gate 1 for all N
          }
      signal(mutex);
      wait(turnstile1);               // All N threads pass Gate 1

      // ── PHASE 2: Departure Gate (prevents lapping!) ──
      wait(mutex);
          count--;
          if (count == 0) {
              for (int i = 0; i < N; i++) signal(turnstile2); // Open Gate 2 only after ALL
          }                                                   // N cleared Gate 1!
      signal(mutex);
      wait(turnstile2);               // Safe to start next iteration
  }

Invariant: No thread can reach Phase 1 of iteration (k+1) until count has dropped back to 0
and all N threads have passed Gate 1 of iteration k. Zero lapping, zero deadlock.

─────────────────────────────────────────────────────────────
(b) Starvation-Free Readers-Writers (Fair FIFO Turnstile)
─────────────────────────────────────────────────────────────
Why First Readers-Writers Starves Writers:
  As long as at least 1 reader holds rw_mutex, newly arriving readers increment read_count
  and bypass rw_mutex directly. A steady overlapping stream of readers keeps read_count ≥ 1
  forever, starving a waiting writer indefinitely.

Starvation-Free Solution (FIFO semaphores):
  semaphore serviceQueue = 1;   // Enforces arrival order across readers & writers
  semaphore rw_mutex     = 1;   // Exclusive resource lock (1 writer OR all active readers)
  semaphore r_mutex      = 1;   // Protects read_count
  int read_count         = 0;

  void reader() {
      wait(serviceQueue);           // Queue behind any waiting writer!
          wait(r_mutex);
              read_count++;
              if (read_count == 1) wait(rw_mutex); // First reader locks out writers
          signal(r_mutex);
      signal(serviceQueue);         // Release immediately so consecutive readers overlap!

      /* --- Concurrent Reading --- */

      wait(r_mutex);
          read_count--;
          if (read_count == 0) signal(rw_mutex);   // Last reader wakes waiting writer
      signal(r_mutex);
  }

  void writer() {
      wait(serviceQueue);           // Blocks new readers behind this writer
          wait(rw_mutex);           // Wait for currently active readers to finish
      signal(serviceQueue);

      /* --- Exclusive Writing --- */

      signal(rw_mutex);
  }

─────────────────────────────────────────────────────────────
(c) Deadlock-Freedom Proof for Sequencer + Eventcount
─────────────────────────────────────────────────────────────
  1. Sequencer S issues strictly increasing, unique tickets 0, 1, 2, ... atomically (no gaps).
  2. Eventcount E starts at 0 and advances monotonically by +1 via advance(E) after each ticket
     holder finishes its bounded critical section.
  3. By induction on k: Ticket k = 0 satisfies await(E, 0) immediately, executes finite steps,
     and invokes advance(E) → E = 1. Assuming E reaches k, the unique holder of ticket k unblocks,
     completes in finite time, and advances E to k + 1. Thus no circular wait is possible.`,
        keyTakeaway:
          'A single FIFO turnstile (`serviceQueue`) transforms starving Readers-Writers into a starvation-free protocol without sacrificing reader concurrency, and two-phase turnstiles prevent fast threads from lapping slow ones in cyclic barriers.',
      },
      {
        id: 'ps3-p4',
        number: 4,
        topicId: 'distributed-os',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'End-Sem Jun 2023 Q5(c) (Ricart-Agrawala) + Distributed Clocks & Deadlock Detection',
        prompt:
          '(a) [4M] Vector Clocks & Causality: Three processes P1, P2, P3 start with vector clocks [0,0,0]. Compute the exact vector timestamp for every event e1–e8 below, and determine whether each pair is causally ordered (→) or concurrent (||): (e1, e7), (e3, e7), (e8, e7), and (e3, e2).\n\n(b) [3M] Ricart-Agrawala Simultaneous Tie-Break: In a 4-node system {P1, P2, P3, P4}, nodes P2 and P4 BOTH request the Critical Section at identical Lamport timestamp T = 12 (while P1 and P3 do not want the CS). Trace all REQUESTs, immediate REPLYs, deferred queues, and entry order, and state the total message count for both nodes to complete.\n\n(c) [3M] Chandy-Misra-Haas (CMH) Edge-Chasing Deadlock Detection: Given the cross-site wait-for graph below, P1 initiates a probe `(initiator, sender, receiver) = (1, 1, 2)`. Trace EVERY probe message sent, explain what happens at active process P5, and show the exact condition that confirms distributed deadlock.',
        givenData: `Part (a) Events:
  e1: P1 internal event          e5: P2 sends m2 to P3
  e2: P1 sends m1 to P2          e6: P3 internal event
  e3: P2 internal event          e7: P3 receives m2 from P2
  e4: P2 receives m1 from P1     e8: P1 internal event (after e2)

Part (c) Distributed Wait-For Graph (3 Sites):
  Site 1: P1 --> P2 (remote to Site 2)
  Site 2: P2 --> P3 (local),  P2 --> P5 (P5 is ACTIVE/not waiting),  P3 --> P4 (remote to Site 3)
  Site 3: P4 --> P1 (remote to Site 1)`,
        hints: [
          'Vector clock receive rule at P_i receiving vector V_m: V_i[k] = max(V_i[k], V_m[k]) for all k, THEN increment V_i[i] += 1. Two events are concurrent iff neither vector is componentwise ≤ the other.',
          'In Ricart-Agrawala, ties on equal timestamps (T=12) are broken strictly by total ordering on (Timestamp, ProcessID): (12, P2) < (12, P4), so P2 wins!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Vector Clocks & Exact Causality Matrix
─────────────────────────────────────────────────────────────
  Event | Process | Action                    | Vector Clock [P1, P2, P3]
  ------+---------+---------------------------+--------------------------
   e1   |   P1    | internal                  | [1, 0, 0]
   e2   |   P1    | send(m1) → P2             | [2, 0, 0]  (m1 carries [2,0,0])
   e3   |   P2    | internal                  | [0, 1, 0]
   e4   |   P2    | recv(m1): max([0,1,0],    | [2, 2, 0]
        |         |   [2,0,0]) + [0,1,0]      |
   e5   |   P2    | send(m2) → P3             | [2, 3, 0]  (m2 carries [2,3,0])
   e6   |   P3    | internal                  | [0, 0, 1]
   e7   |   P3    | recv(m2): max([0,0,1],    | [2, 3, 2]
        |         |   [2,3,0]) + [0,0,1]      |
   e8   |   P1    | internal (after e2)       | [3, 0, 0]

  Causality Verdicts (V(a) < V(b) iff ∀k V(a)[k] ≤ V(b)[k] and ∃k strictly <):
    • (e1, e7): [1,0,0] < [2,3,2]  →  e1 → e7  (causally ordered!)
    • (e3, e7): [0,1,0] < [2,3,2]  →  e3 → e7  (causally ordered!)
    • (e8, e7): [3,0,0] vs [2,3,2] →  3 > 2 AND 0 < 3  →  e8 || e7  (CONCURRENT!)
    • (e3, e2): [0,1,0] vs [2,0,0] →  0 < 2 AND 1 > 0  →  e3 || e2  (CONCURRENT!)

─────────────────────────────────────────────────────────────
(b) Ricart-Agrawala Tie-Break (T = 12 at P2 and P4, N = 4)
─────────────────────────────────────────────────────────────
  1. Multicast REQUESTs (6 messages):
     • P2 sends REQUEST(12, P2) to {P1, P3, P4}.
     • P4 sends REQUEST(12, P4) to {P1, P2, P3}.
  2. Uninterested nodes P1 & P3 immediately send REPLY to BOTH P2 and P4 (4 messages).
  3. Tie-break comparison between P2 and P4:
     • P4 receives (12, P2): compares (12, P2) < (12, P4) → P2 has lower ID (higher priority)
       → P4 IMMEDIATELY sends REPLY to P2! (1 message)
     • P2 receives (12, P4): compares (12, P2) < (12, P4) → P2 wins
       → P2 DEFERS reply to P4 (adds P4 to deferred queue).
  4. P2 now has all 3 REPLYs (P1, P3, P4) → P2 ENTERS CS first!
  5. P2 exits CS → sends deferred REPLY to P4 (1 message).
  6. P4 now has all 3 REPLYs (P1, P2, P3) → P4 ENTERS CS second!
  • Total messages for both entries = 2 × 2(4 − 1) = 12 messages (6 REQUEST + 6 REPLY).

─────────────────────────────────────────────────────────────
(c) Chandy-Misra-Haas (CMH) Probe Trace
─────────────────────────────────────────────────────────────
  Probe format: (initiator, sender, receiver)
    1. Site 1 → Site 2 : P1 sends (1, 1, 2) to P2.
    2. Site 2 (P2 blocked on P3 & P5):
       • Sends local probe (1, 2, 3) to P3.
       • Sends local probe (1, 2, 5) to P5 → P5 is ACTIVE (not blocked), so P5 DROPS the probe!
    3. Site 2 → Site 3 : P3 (blocked on P4) forwards (1, 3, 4) to P4.
    4. Site 3 → Site 1 : P4 (blocked on P1) forwards (1, 4, 1) to P1.
    5. Detection Condition: P1 receives probe (1, 4, 1) where initiator == receiver (1 == 1)!
       → DISTRIBUTED DEADLOCK CONFIRMED across cycle P1 → P2 → P3 → P4 → P1.`,
        keyTakeaway:
          'Unlike scalar Lamport clocks (which cannot detect concurrency), Vector Clocks capture exact happens-before isomorphism; CMH edge-chasing detects global wait-for cycles without shipping entire wait-for graphs.',
      },
      {
        id: 'ps3-p5',
        number: 5,
        topicId: 'storage-file-systems',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'End-Sem Jun 2023 Q3(b) (SCAN/C-SCAN Disk) + UNIX Inodes + RAID-5',
        prompt:
          '(a) [3M] Disk Scheduling: A 200-cylinder disk (0..199) currently has its head at cylinder 53, moving toward 199 (increasing). For the request queue `98, 183, 37, 122, 14, 124, 65, 67`, compute the exact service order and total head movement (cylinders) for SSTF, SCAN (Elevator), and C-SCAN.\n\n(b) [4M] UNIX Multi-Level Inode Math: A filesystem uses 4 KB blocks and 4-byte disk block pointers. Each inode contains 12 direct pointers, 1 single-indirect, 1 double-indirect, and 1 triple-indirect pointer.\n  1. Calculate the exact maximum file size (in blocks and TiB).\n  2. To read byte offset 5,000,000 of a file (inode already cached in RAM, data/indirect blocks uncached), determine which indirection level is accessed and the exact number of disk reads required.\n\n(c) [3M] RAID-5 Array (N = 5 disks, 2 TB each): State the usable storage capacity, derive the 4-I/O Small-Write Penalty (with the exact XOR parity update equation), and explain why a second disk failure during rebuild destroys the array.',
        givenData: `Disk: cylinders 0..199 | Head = 53 (moving UP toward 199)
Queue: [98, 183, 37, 122, 14, 124, 65, 67]

Inode: Block = 4 KB (4096 B), Ptr = 4 B | 12 Direct + 1 Single + 1 Double + 1 Triple
RAID-5: N = 5 disks × 2 TB`,
        hints: [
          'For Inode pointers per indirect block: 4096 / 4 = 1024 = 2^10. Direct covers blocks 0..11; Single-indirect covers 12..1035; Double-indirect starts at block 1036. Compute floor(5,000,000 / 4096)!',
          'In RAID-5 small random writes, you cannot recompute parity from the new block alone — you must read old data AND old parity first, XOR them with new data, then write both back.',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Disk Scheduling (Head = 53, Moving Toward 199)
─────────────────────────────────────────────────────────────
  1. SSTF (Shortest Seek Time First):
     Order: 53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183
     Steps: 12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = 236 cylinders.

  2. SCAN (Elevator to boundary 199, then reverse):
     Order: 53 → 65 → 67 → 98 → 122 → 124 → 183 → 199 → 37 → 14
     Total: (199 − 53) + (199 − 14) = 146 + 185 = 331 cylinders.

  3. C-SCAN (Circular sweep to 199, jump to 0, sweep upward):
     Order: 53 → 65 → 67 → 98 → 122 → 124 → 183 → 199 → 0 → 14 → 37
     Total (counting 199→0 return): (199 − 53) + 199 + 37 = 146 + 199 + 37 = 382 cylinders.
     (Service-only seek excluding fast flyback jump = 146 + 37 = 183 cylinders.)

  Trade-off: SSTF minimizes seeks (236) but can starve outer tracks; C-SCAN gives the most
  uniform wait time across all cylinders.

─────────────────────────────────────────────────────────────
(b) UNIX Multi-Level Inode Calculations
─────────────────────────────────────────────────────────────
  Pointers per indirect block = 4,096 B / 4 B = 1,024 = 2^10.

  1. Maximum File Size:
     • Direct          : 12 blocks
     • Single-indirect : 2^10 = 1,024 blocks
     • Double-indirect : 2^20 = 1,048,576 blocks
     • Triple-indirect : 2^30 = 1,073,741,824 blocks
     • Total Blocks    = 12 + 1,024 + 1,048,576 + 1,073,741,824 = 1,074,791,436 blocks
     • Exact Bytes     = 1,074,791,436 × 4,096 = 4,402,345,721,856 bytes
                       = 4 TiB + 4 GiB + 4 MiB + 48 KiB ≈ 4.004 TiB.

  2. Reading Byte Offset 5,000,000:
     • Logical block index = floor(5,000,000 / 4,096) = 1,220 (0-indexed).
     • Block ranges:
         Direct          : 0 .. 11        (12 blocks)
         Single-indirect : 12 .. 1,035    (1,024 blocks)
         Double-indirect : 1,036 .. 1,049,611
     • Since 1,036 ≤ 1,220 ≤ 1,049,611 → resides in the DOUBLE-INDIRECT tree!
       (Relative offset = 1,220 − 1,036 = 184 → L1 slot 0, L2 slot 184.)
     • Disk Reads Needed (inode already cached in RAM):
         1 (L1 double-indirect block) + 1 (L2 indirect block) + 1 (data block) = 3 disk reads!

─────────────────────────────────────────────────────────────
(c) RAID-5 Analysis (N = 5 Disks × 2 TB)
─────────────────────────────────────────────────────────────
  • Usable Capacity = (N − 1) × 2 TB = 4 × 2 TB = 8 TB (1 disk equivalent for rotating parity).
  • 4-I/O Small-Write Penalty:
      Updating a single block D_old → D_new requires:
        (1) Read D_old   (2) Read P_old
        Compute:  P_new = P_old ⊕ D_old ⊕ D_new
        (3) Write D_new  (4) Write P_new
      Total = 4 disk I/Os per logical small write (vs 2 in RAID-1, 1 in RAID-0).
  • Rebuild Vulnerability: RAID-5 stores only ONE XOR parity equation per stripe. Rebuilding
    a failed disk requires reading all remaining (N−1) = 4 disks completely; if a second disk
    fails (or hits an Unrecoverable Read Error) mid-rebuild, 2 unknowns remain with 1 equation
    → unrecoverable data loss (solved by RAID-6 dual-parity).`,
        keyTakeaway:
          'Multi-level inodes keep small files fast (direct pointers) while scaling exponentially to 4+ TiB; RAID-5 sacrifices small-write IOPS (4× penalty) for (N−1)/N capacity efficiency.',
      },
      {
        id: 'ps3-p6',
        number: 6,
        topicId: 'ipc',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'End-Sem Apr 2026 Q3 (pipe + fork) & Quiz 2 Q3 (fork + printf) elevated to glibc/dup2 depth',
        prompt:
          'Analyze the subtle UNIX systems program below combining pipe(), buffered stdio printf() (WITHOUT a trailing \\n!), fork(), dup2(), and _exit().\n\n(a) [5M] Trace the exact output when executed interactively on a TERMINAL (`./a.out`). Explain why `"BOOT:"` appears TWICE — including INSIDE `GOT=[...]`!\n(b) [3M] Trace the exact output when executed with stdout REDIRECTED TO A FILE (`./a.out > out.txt`). Why does `GOT=[]` become completely EMPTY?\n(c) [2M] State the exact two single-line fixes needed to guarantee clean, deterministic output `BOOT:GOT=[CHILD\\n]` under BOTH terminal and file redirection.',
        givenData: `#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main() {
    int fd[2];
    pipe(fd);
    printf("BOOT:");                 // NO '\\n' and NO fflush(stdout)!
    int pid = fork();
    if (pid == 0) {
        close(fd[0]);
        dup2(fd[1], STDOUT_FILENO);  // Redirect fd 1 to pipe write-end
        close(fd[1]);
        printf("CHILD\\n");
        _exit(0);                    // NOTE: _exit(), NOT exit()!
    } else {
        close(fd[1]);
        char buf[64];
        int n = read(fd[0], buf, sizeof(buf) - 1);
        buf[n] = '\\0';
        wait(NULL);
        printf("GOT=[%s]\\n", buf);
    }
    return 0;
}`,
        hints: [
          'glibc chooses stdout’s buffering mode lazily on the FIRST printf("BOOT:"): line-buffered (_IOLBF) if isatty(1) is true, or fully-buffered (_IOFBF) if fd 1 is a regular file — BEFORE fork() and BEFORE dup2()!',
          'Unlike exit(0), the raw syscall _exit(0) terminates immediately WITHOUT flushing user-space stdio buffers!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Interactive Terminal Execution (./a.out)
─────────────────────────────────────────────────────────────
  1. First printf("BOOT:"): glibc probes isatty(1) → TRUE (terminal), so stdout is configured
     as LINE-BUFFERED (_IOLBF). Since "BOOT:" has no '\\n', it stays inside user-space stdout buffer.
  2. fork(): Copies the entire process address space — INCLUDING the unflushed user-space
     stdout buffer containing "BOOT:" — into BOTH parent and child!
  3. Child runs dup2(fd[1], 1): fd 1 now refers to the PIPE write-end (while stdout's internal
     glibc mode remains _IOLBF from step 1, still holding "BOOT:").
  4. Child runs printf("CHILD\\n"): Appends "CHILD\\n" to its buffer → "BOOT:CHILD\\n".
     Because stdout is _IOLBF and sees '\\n', it FLUSHES all 11 bytes ("BOOT:CHILD\\n") into
     fd 1 — which is now the PIPE!
  5. Child calls _exit(0) (buffer already empty; pipe write-end closes).
  6. Parent reads 11 bytes ("BOOT:CHILD\\n") from fd[0], waits for child, and calls
     printf("GOT=[%s]\\n", buf), which appends to parent's OWN unflushed "BOOT:" and flushes!

  Exact Terminal Output:
    BOOT:GOT=[BOOT:CHILD
    ]

─────────────────────────────────────────────────────────────
(b) File-Redirected Execution (./a.out > out.txt)
─────────────────────────────────────────────────────────────
  1. First printf("BOOT:"): isatty(1) → FALSE (regular file), so glibc sets stdout to
     FULLY-BUFFERED (_IOFBF, typically 4 KB/8 KB). "BOOT:" sits buffered.
  2. fork() duplicates "BOOT:" into both processes (both in _IOFBF mode).
  3. Child redirects fd 1 to pipe and calls printf("CHILD\\n") → buffer holds "BOOT:CHILD\\n"
     (11 bytes < 4 KB), so '\\n' does NOT trigger a flush in _IOFBF mode!
  4. Child immediately calls _exit(0): raw kernel _exit skips atexit handlers and DOES NOT
     flush stdio buffers! All 11 bytes vanish; 0 bytes are written to the pipe!
  5. Parent's read() sees immediate EOF (n = 0, buf = "").
  6. Parent prints "GOT=[]\\n" after its own buffered "BOOT:", and return 0 invokes exit()
     which flushes parent's buffer to out.txt.

  Exact File Output (out.txt):
    BOOT:GOT=[]

─────────────────────────────────────────────────────────────
(c) Two Single-Line Fixes for Clean Deterministic Output
─────────────────────────────────────────────────────────────
  1. Call fflush(stdout); immediately BEFORE fork() → ensures the child inherits an empty
     stdout buffer (so "BOOT:" is printed once by parent and never duplicated into the pipe).
  2. Call fflush(stdout); before _exit(0) (or use exit(0) / raw write(1, "CHILD\\n", 6))
     in the child → ensures "CHILD\\n" is always flushed into the pipe even under _IOFBF!`,
        keyTakeaway:
          'Never call fork() with unflushed stdio buffers, and remember _exit() discards user-space buffers while exit() flushes them — TTY (_IOLBF) vs file (_IOFBF) buffering changes program behavior dramatically!',
      },
    ],
  },

  // =========================================================================
  // PRACTICE SET 4 — LINUX KERNEL, MOBILE OS & DRIVERS (90 MIN, 50M, 5 Qs)
  // =========================================================================
  {
    id: 'ps-4-kernel-drivers',
    title: 'Practice Set 4: Linux Kernel, Mobile OS & Device Drivers',
    subtitle: 'Deep EXAM Units 10–12 Mastery — ARM big.LITTLE, UNIX Buffer Cache (Bach), Corbet LDD3 & NAPI/blk-mq',
    level: 'Linux Kernel & Drivers Mastery',
    durationMinutes: 90,
    totalMarks: 50,
    targetCoverage: 'Mobile OS & DVFS/Binder, UNIX getblk & Kernel Build/eBPF, Char Driver Debugging, Top/Bottom-Half IRQs, PCI/USB/NAPI/blk-mq/TTY',
    calibratedFrom: 'EXAM Units 10–12 Syllabus (Bach, Corbet LDD3) & End-Sem Jun 2023 Q5(a)(b)',
    problems: [
      {
        id: 'ps4-p1',
        number: 1,
        topicId: 'mobile-os',
        marks: 10,
        difficulty: 'Harder Than Exam',
        inspiredBy: 'End-Sem Jun 2023 Q5(a) (Mobile OS Components) + Unit 10 ARM big.LITTLE / DVFS',
        prompt:
          '(a) [4M] ARM big.LITTLE & DVFS Energy Calculation: A background sync workload requires exactly 2.4 × 10^9 CPU cycles. Compare executing it on:\n  • big core   : f = 2.4 GHz, V = 1.2 V, effective capacitance C = 1.5 nF, static leakage = 0.20 W\n  • LITTLE core: f = 1.2 GHz, V = 0.8 V, effective capacitance C = 0.75 nF, static leakage = 0.05 W\nUsing P_dyn = C · V^2 · f and E = (P_dyn + P_leak) · t, compute exact execution time, dynamic power, total CPU energy (in Joules), and % energy saved on the LITTLE core. Then show how "Race-to-Sleep" changes the winner if the phone’s screen + modem draw 5.0 W of active platform power during execution!\n\n(b) [3M] Wakelock Drain Bug: An Android location service acquires a PARTIAL_WAKE_LOCK in onStartCommand(), throws an uncaught SocketTimeoutException before calling release(), and drains 60% battery overnight with screen off. Explain the power-state failure, how to diagnose it via ADB, and two clean fixes.\n\n(c) [3M] List the 4 core Mobile OS stack layers (Android) and explain why Android uses Binder IPC (/dev/binder) instead of standard POSIX pipes or UNIX domain sockets.',
        givenData: `Work = 2.4 × 10^9 cycles
big core   : f = 2.4 GHz, V = 1.2 V, C = 1.50 nF, P_leak = 0.20 W
LITTLE core: f = 1.2 GHz, V = 0.8 V, C = 0.75 nF, P_leak = 0.05 W
Race-to-Sleep check: Add active platform base power P_base = 5.0 W`,
        hints: [
          'Notice how convenient the units are: nF (10^-9) × GHz (10^9) cancels cleanly to 1! So P_dyn(big) = 1.5 × (1.2)^2 × 2.4 W.',
          'Under Race-to-Sleep, staying awake for 2.0 s on LITTLE pays 5.0 W × 2.0 s = 10.0 J of platform energy vs only 5.0 J for 1.0 s on the big core!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) ARM big.LITTLE DVFS Power & Energy Analysis
─────────────────────────────────────────────────────────────
  1. big Core:
     • Execution time: t_big = (2.4 × 10^9) / (2.4 × 10^9) = 1.0 s
     • Dynamic power : P_dyn = 1.5×10^-9 × (1.2)^2 × 2.4×10^9 = 1.5 × 1.44 × 2.4 = 5.184 W
     • Total CPU P   : 5.184 + 0.20 = 5.384 W
     • CPU Energy    : E_big = 5.384 W × 1.0 s = 5.384 J

  2. LITTLE Core:
     • Execution time: t_lit = (2.4 × 10^9) / (1.2 × 10^9) = 2.0 s
     • Dynamic power : P_dyn = 0.75×10^-9 × (0.8)^2 × 1.2×10^9 = 0.75 × 0.64 × 1.2 = 0.576 W
     • Total CPU P   : 0.576 + 0.05 = 0.626 W
     • CPU Energy    : E_lit = 0.626 W × 2.0 s = 1.252 J

  3. CPU-Only Energy Savings:
     • Saved = 5.384 − 1.252 = 4.132 J  →  (4.132 / 5.384) × 100 = 76.75% energy saved!
       (Because dynamic energy scales quadratically with V^2 and linearly with C!)

  4. Race-to-Sleep Reversal (Platform Power P_base = 5.0 W while awake):
     • System Energy (big)    = 5.384 + (5.0 × 1.0) = 10.384 J  ← WINS!
     • System Energy (LITTLE) = 1.252 + (5.0 × 2.0) = 11.252 J
     Lesson: When non-CPU platform power dominates, finishing fast on the big core and entering
     deep sleep earlier ("Race-to-Sleep") beats running slowly on an efficiency core!

─────────────────────────────────────────────────────────────
(b) Android Wakelock Drain Bug & Fixes
─────────────────────────────────────────────────────────────
  • Root Cause: PARTIAL_WAKE_LOCK forces the Linux Power Manager to keep the SoC CPU clocks
    and power rails awake even when the display is off, blocking Suspend-to-RAM (Deep Sleep).
    The uncaught exception skips release(), pinning the lock indefinitely.
  • Diagnosis: Run 'adb shell dumpsys power' (inspects active 'Wake Locks' with PID/UID & hold
    duration) or 'adb bugreport' + Battery Historian to pinpoint the leaking service tag.
  • Fixes:
      1. Always wrap in 'try { ... } finally { if (wl.isHeld()) wl.release(); }' AND pass a
         safety timeout 'wl.acquire(10_000L)' (10 s auto-release).
      2. Better architectural fix: Replace manual wakelocks with WorkManager / JobScheduler
         so Android batches sync jobs inside Doze maintenance windows automatically.

─────────────────────────────────────────────────────────────
(c) Mobile OS Stack & Why Android Uses Binder IPC
─────────────────────────────────────────────────────────────
  • 4 Android OS Layers: (1) Linux Kernel (drivers, Binder, ashmem, Power/LMK),
    (2) HAL + Native C/C++ Libraries & ART Runtime, (3) Application Framework (AMS, WMS,
    LocationManager), (4) System & User Apps (sandboxed per Linux UID).
  • Why Binder Beats POSIX Pipes/Sockets:
      1. Single-Copy Performance: /dev/binder maps a shared kernel buffer (mmap) directly
         into the receiver's address space → 1 copy (sender→kernel mmap) vs 2 copies in pipes.
      2. Zero-Spoof Security: Kernel driver attaches verified caller UID/PID automatically to
         every transaction for permission enforcement.
      3. Built-in RPC & Thread Pool: Synchronous object-oriented method invocation across
         processes with kernel-managed reference counting and death notifications.`,
        keyTakeaway:
          'Voltage scaling drives quadratic V^2 energy savings on big.LITTLE SoCs, but system-wide Race-to-Sleep and leak-free wakelocks are equally decisive for real mobile battery life.',
      },
      {
        id: 'ps4-p2',
        number: 2,
        topicId: 'unix-linux-kernel',
        marks: 10,
        difficulty: 'Harder Than Exam',
        inspiredBy: 'EXAM Unit 11 — Maurice J. Bach (Buffer Cache getblk) & Linux Kernel Profiling',
        prompt:
          '(a) [5M] UNIX Buffer Cache `getblk(dev, blkno)` (M.J. Bach): List and trace ALL FIVE scenarios of the classic `getblk` buffer allocation algorithm (hash queues + LRU free list). Explicitly explain why Scenario 3 moves delayed-write buffers asynchronously without blocking, and why Scenario 5 MUST restart the hash-queue search from the top after waking up.\n\n(b) [2M] Outline the exact step-by-step Linux kernel build and installation pipeline from source configuration to bootable GRUB entry, and explain the exact role of `initramfs` during early boot.\n\n(c) [3M] Production Kernel Triage: A 64-thread Linux server exhibits 94% `%sys` CPU utilization with collapsing application throughput. Design a step-by-step diagnostic workflow using `perf`, `ftrace`, and `eBPF/bpftrace` to pinpoint whether the bottleneck is spinlock contention, futex storms, or filesystem journaling.',
        hints: [
          'Remember Bach’s 5 getblk cases split cleanly into: Block FOUND in hash queue (Case 1: free, Case 5: busy) vs Block NOT in hash queue (Case 2: clean free buffer, Case 3: delayed-write free buffer, Case 4: empty free list).',
          'In Scenario 5, while your process slept waiting for a busy buffer to unlock, another process could have reused or reassigned that buffer header to a completely different disk block!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) M.J. Bach's 5 Scenarios of getblk(dev, blkno)
─────────────────────────────────────────────────────────────
The kernel runs a while (buffer not found) loop searching the Hash Queue (dev, blkno):

  • Scenario 1 — Block IN Hash Queue & FREE:
      Mark buffer BUSY (locked), remove it from the Free List, and return pointer immediately
      (cache hit — zero disk I/O!).

  • Scenario 2 — Block NOT in Hash Queue, Free List head is CLEAN:
      Remove first buffer from Free List, mark BUSY, remove from its old hash queue, reassign
      (dev, blkno) and insert into new hash queue, return buffer (caller issues disk read).

  • Scenario 3 — Block NOT in Hash Queue, Free List head is DELAYED-WRITE (B_DELWRI):
      Cannot discard dirty data! Kernel triggers an ASYNCHRONOUS disk write on that buffer,
      continues scanning the Free List for a clean buffer without waiting for the write.
      (When the async write finishes, the ISR places that buffer at the HEAD of the free list
      since it is already old/LRU and ready for immediate reuse!)

  • Scenario 4 — Block NOT in Hash Queue & Free List is EMPTY:
      Sleep on event "ANY buffer becomes free". Upon wakeup, restart loop from the top!

  • Scenario 5 — Block IN Hash Queue, currently BUSY (locked by another process):
      Sleep on event "THIS specific buffer becomes free". Upon wakeup, MUST restart the hash
      queue search from the top (NOT blindly lock the old pointer!) because while sleeping,
      another waiter may have grabbed it, or the buffer could have been recycled for a
      different disk block (or raced by a duplicate allocation).

─────────────────────────────────────────────────────────────
(b) Linux Kernel Build, Install & initramfs Pipeline
─────────────────────────────────────────────────────────────
  1. Configure : 'make menuconfig' (or 'make localmodconfig' / 'cp /boot/config-* .config') → .config.
  2. Compile   : 'make -j$(nproc)' → builds compressed kernel arch/x86/boot/bzImage + .ko modules.
  3. Modules   : 'sudo make modules_install' → installs .ko drivers into /lib/modules/<ver>/.
  4. Install   : 'sudo make install' → copies vmlinuz, System.map, triggers update-initramfs -c
                 and update-grub to register the new kernel in /boot/grub/grub.cfg.
  • Role of initramfs: A minimal RAM-backed cpio root filesystem loaded by GRUB alongside the
    kernel; it supplies storage/NVMe/RAID/LUKS/ext4 kernel modules needed to decrypt and mount
    the REAL root filesystem before pivoting (switch_root) to /sbin/init.

─────────────────────────────────────────────────────────────
(c) 94% %sys CPU Bottleneck Triage (perf + ftrace + eBPF)
─────────────────────────────────────────────────────────────
  1. Hot Kernel Symbols (perf):
       'perf top -g'  /  'perf record -F 99 -ag -- sleep 15; perf report'
       • If native_queued_spin_lock_slowpath or osq_lock dominates → kernel spinlock/mutex
         contention (e.g., global dcache/inode lock or single-queue lock).
       • If futex_wait_queue / hash_futex dominates → userspace mutex/futex thundering herd.
       • If jbd2_journal_commit_transaction dominates → synchronous fsync/ext4 journal bottleneck.
  2. Fine-Grained Call Latency (ftrace):
       Enable function_graph tracer on the suspect kernel function in /sys/kernel/tracing/
       to inspect exact microsecond call-tree depth and where scheduling/blocking occurs.
  3. Low-Overhead Production Histograms (eBPF / bpftrace):
       Attach kprobes/tracepoints (e.g., syscalls:sys_enter_futex, ext4:ext4_sync_file_enter,
       or offcputime-bpfcc) to build per-thread latency histograms without halting production.`,
        keyTakeaway:
          'Bach’s getblk loop invariant ("always re-check the hash queue after sleeping") is a timeless kernel concurrency principle; perf + ftrace + eBPF turn opaque %sys CPU spikes into exact line-level root causes.',
      },
      {
        id: 'ps4-p3',
        number: 3,
        topicId: 'linux-device-drivers',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'EXAM Unit 12 (Corbet LDD3 Character Drivers) & End-Sem Jun 2023 Q5(b)',
        prompt:
          'A junior engineer wrote the Linux Character Device Driver snippet below for a shared 256-byte kernel ring buffer (`kbuf`). It compiles with warnings, but crashes or corrupts the kernel under real workloads.\n\n(a) [2M] Classify the 3 main Linux device driver classes (Character, Block, Network) and state how a character driver binds its major/minor numbers to VFS syscalls (`open`, `read`, `ioctl`).\n(b) [4M] Identify ALL FOUR planted kernel bugs in the snippet below and explain the exact kernel failure mode (oops/panic/deadlock/security flaw) caused by each bug.\n(c) [4M] Rewrite `mydev_read()` cleanly so it is thread-safe, interruptible, bounds-checked, SMAP-safe, and updates `*ppos` properly.',
        givenData: `#define BUF_SIZE 256
static char kbuf[BUF_SIZE];
static size_t data_len = 0;
static spinlock_t dev_lock;           // Spinlock protecting kbuf
static dev_t dev_num;
static struct cdev my_cdev;

static ssize_t mydev_read(struct file *filp, char __user *ubuf,
                          size_t count, loff_t *ppos)
{
    spin_lock(&dev_lock);                         // BUG A + B context
    if (*ppos >= data_len)
        return 0;                                 // BUG 1: Forgot unlock!

    memcpy(ubuf, kbuf + *ppos, count);            // BUG 2 & BUG 3!
    *ppos += count;
    spin_unlock(&dev_lock);
    return count;
}

static void __exit mydev_exit(void)
{
    pr_info("mydev unloaded\\n");                 // BUG 4: Missing teardown!
}`,
        hints: [
          'Check every rule for kernel-to-user copies: (1) NEVER dereference `char __user *` with memcpy; (2) NEVER hold a spinlock across `copy_to_user()` because user pages may be swapped out and fault/sleep!; (3) NEVER trust user-supplied `count` without clamping!',
          'Check early returns (lock leak!) and module_exit (leaving dangling cdev + device number registrations crashes the kernel the next time userspace opens /dev/mydev!).',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Linux Device Driver Classes & Character Driver VFS Binding
─────────────────────────────────────────────────────────────
  • 3 Core Classes:
      1. Character Drivers: Byte-stream access via VFS (open/read/write/ioctl), e.g. UART,
         GPIO, /dev/null, /dev/random.
      2. Block Drivers: Random-access fixed-sector storage through page cache & blk-mq,
         e.g. NVMe, SATA SSDs.
      3. Network Drivers: Packet-oriented (sk_buff) via socket API & net_device_ops (no
         /dev filesystem node!), e.g. Ethernet, Wi-Fi.
  • Binding: alloc_chrdev_region(&dev_num, ...) reserves major/minor numbers; cdev_init(&my_cdev, &fops)
    attaches struct file_operations callbacks; cdev_add() registers it in the VFS chrdev table.

─────────────────────────────────────────────────────────────
(b) Four Planted Kernel Bugs & Exact Failure Modes
─────────────────────────────────────────────────────────────
  • BUG 1 — Lock Leak on Early EOF Return (if (*ppos >= data_len) return 0;):
      Fails to release dev_lock before returning! The very next reader/writer calling
      spin_lock(&dev_lock) spins forever → instant CPU soft-lockup / kernel hang.

  • BUG 2 — Direct memcpy(ubuf, ...) on a __user Pointer + Wrong Lock Type (spinlock_t):
      (i) Dereferencing a userspace pointer directly in kernel mode triggers a hardware SMAP
          (Supervisor Mode Access Prevention) kernel oops, or lets an attacker pass a kernel
          address to leak arbitrary kernel memory!
      (ii) Replacing memcpy with copy_to_user() STILL crashes if spin_lock() is held,
           because copy_to_user() may trigger a user page fault and SLEEP → kernel panic:
           'BUG: scheduling while atomic'! Must use a sleeping struct mutex instead!

  • BUG 3 — Unchecked User count (Out-of-Bounds Kernel Read / Info Leak):
      If userspace passes count = 4096 (or count > data_len - *ppos), the driver reads
      past kbuf[BUF_SIZE] into adjacent kernel memory → info leak / kernel oops!
      Must clamp to_copy = min(count, data_len - (size_t)*ppos).

  • BUG 4 — Missing Teardown in mydev_exit():
      Fails to call cdev_del(&my_cdev); and unregister_chrdev_region(dev_num, 1);.
      After rmmod, VFS still holds dangling function pointers into freed module .text
      memory → immediate Use-After-Free kernel panic on next open("/dev/mydev")!

─────────────────────────────────────────────────────────────
(c) Corrected, Production-Safe mydev_read() (with Mutex)
─────────────────────────────────────────────────────────────
static DEFINE_MUTEX(dev_mutex);

static ssize_t mydev_read(struct file *filp, char __user *ubuf,
                          size_t count, loff_t *ppos)
{
    size_t avail, to_copy;

    if (mutex_lock_interruptible(&dev_mutex))
        return -ERESTARTSYS;                      // Allow Ctrl-C interruption safely

    if (*ppos >= data_len) {
        mutex_unlock(&dev_mutex);                 // Always unlock on EOF!
        return 0;
    }

    avail   = data_len - (size_t)*ppos;
    to_copy = min(count, avail);                  // Strict bounds check

    if (copy_to_user(ubuf, kbuf + *ppos, to_copy)) {
        mutex_unlock(&dev_mutex);                 // Always unlock on fault!
        return -EFAULT;
    }

    *ppos += to_copy;
    mutex_unlock(&dev_mutex);
    return to_copy;
}

static void __exit mydev_exit(void)
{
    cdev_del(&my_cdev);
    unregister_chrdev_region(dev_num, 1);
}`,
        keyTakeaway:
          'Golden LDD3 Rule: Never sleep under a spinlock, never dereference `__user` pointers without `copy_to_user`/`copy_from_user`, clamp every userspace length, and release locks + `cdev` on EVERY exit path.',
      },
      {
        id: 'ps4-p4',
        number: 4,
        topicId: 'linux-device-drivers',
        marks: 10,
        difficulty: 'Harder Than Exam',
        inspiredBy: 'EXAM Unit 12 — Linux Interrupt Handling (Top-Half vs Bottom-Half)',
        prompt:
          '(a) [4M] Atomic Interrupt Context Rules: Inside a hardware Interrupt Service Routine (ISR) registered with `request_irq()`, explain why calling `kmalloc(size, GFP_KERNEL)`, `mutex_lock()`, or `msleep(5)` crashes the Linux kernel. Also explain the exact single-CPU deadlock that occurs if a driver shares a regular `spin_lock()` (instead of `spin_lock_irqsave()`) between `mydev_write()` (process context) and the hardware ISR!\n\n(b) [6M] Compare Linux’s four Bottom-Half deferral mechanisms — SoftIRQ, Tasklet, Workqueue, and Threaded IRQ (`request_threaded_irq`) — on execution context, sleeping permission, SMP concurrency, and typical latency. Then select and justify the single best mechanism for:\n  1. High-throughput 10 Gbps Ethernet packet reception\n  2. An I2C temperature sensor interrupt requiring a sleeping 16-byte I2C bus read\n  3. A low-rate legacy FPGA interrupt needing quick non-sleeping serialized ring processing.',
        hints: [
          'A hardware ISR does NOT belong to any process (`current` is whichever innocent task happened to be interrupted!) — so putting it to sleep has no valid task context to reschedule and triggers `BUG: scheduling while atomic`.',
          'For the single-CPU spinlock deadlock: trace what happens when process context holds `spin_lock(&L)` on Core 0 and the device fires its hardware IRQ on Core 0 before `spin_unlock(&L)` runs!',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Why Top-Half ISRs Cannot Sleep & the spin_lock() IRQ Deadlock
─────────────────────────────────────────────────────────────
  1. Why GFP_KERNEL, mutex_lock(), and msleep() Panic Inside an ISR:
     • A Top-Half ISR runs in HARD INTERRUPT (atomic) context with NO owning process context
       and interrupts on its IRQ line disabled.
     • kmalloc(..., GFP_KERNEL) may invoke direct memory reclaim/swap I/O (SLEEPS);
       mutex_lock() sleeps if contended; msleep() explicitly invokes schedule().
     • Calling the scheduler from atomic context triggers an immediate kernel panic:
       'BUG: scheduling while atomic' (and risks locking up the entire CPU core).
     • Safe ISR alternatives: kmalloc(..., GFP_ATOMIC) (non-blocking emergency pool),
       spin_lock_irqsave(), or deferring sleeping work to a Bottom-Half!

  2. Single-CPU Self-Deadlock with Plain spin_lock() vs spin_lock_irqsave():
     • Step 1: Process context (mydev_write) runs on CPU 0 and acquires spin_lock(&dev_lock).
     • Step 2: Before it unlocks, the hardware device raises an IRQ on CPU 0 — interrupting
       mydev_write immediately!
     • Step 3: The Top-Half ISR runs on CPU 0 and calls spin_lock(&dev_lock).
     • Step 4: The ISR spins FOREVER waiting for mydev_write to unlock, while mydev_write
       can NEVER resume until the ISR returns → PERMANENT DEADLOCK on CPU 0!
     • Fix: Process context MUST use spin_lock_irqsave(&dev_lock, flags) to disable local
       CPU interrupts while holding the lock, and restore them via spin_unlock_irqrestore().

─────────────────────────────────────────────────────────────
(b) Comparison of Linux Bottom-Half Mechanisms
─────────────────────────────────────────────────────────────
Mechanism     | Context          | Can Sleep? | SMP Concurrency          | Latency
--------------+------------------+------------+--------------------------+---------
SoftIRQ       | Softirq (atomic) | NO         | Same SoftIRQ runs on     | Lowest
              |                  |            | multiple CPUs in parallel|
Tasklet       | Softirq (atomic) | NO         | Serialized per tasklet   | Very Low
              | (deprecated*)    |            | instance (never 2 CPUs)  |
Workqueue     | Kernel thread    | YES        | Parallel across kworkers | Moderate
              | (process ctx)    |            | (unless ordered/single)  |
Threaded IRQ  | Dedicated IRQ    | YES        | Serialized per IRQ line  | Low-Mod
              | kernel thread    |            | (RT-preempt friendly!)   |

  (*Note: Tasklets are soft-deprecated in modern 6.x kernels in favor of Threaded IRQs/Workqueues.)

Optimal Mechanism Selection for the 3 Scenarios:
  1. 10 Gbps Ethernet Packet RX → SoftIRQ (NET_RX_SOFTIRQ via NAPI):
     Must scale concurrently across all CPU cores with minimal overhead (no thread switch);
     packet processing never sleeps.
  2. I2C Temperature Sensor (16-byte I2C read) → Threaded IRQ (request_threaded_irq):
     I2C bus transactions sleep waiting for bus controller completion, which is illegal in
     SoftIRQ/Tasklet! A Threaded IRQ runs a tiny hard-IRQ ack (or NULL) and wakes a dedicated
     sleeping kernel thread cleanly with low overhead and RT priority support (Workqueue is
     also acceptable if sharing kworkers is desired).
  3. Low-rate legacy FPGA serialized ring processing (non-sleeping) → Tasklet (classic LDD3
     answer: guarantees single-instance serialization without locking across CPUs) or modern
     Threaded IRQ/BH Workqueue in Linux 6.x+ kernels.`,
        keyTakeaway:
          'Split every driver interrupt into a nanosecond Top-Half (ack hardware + schedule) and a Bottom-Half chosen by two binary questions: "Does it need to sleep?" (Workqueue/Threaded IRQ) and "Must it scale in parallel across cores?" (SoftIRQ).',
      },
      {
        id: 'ps4-p5',
        number: 5,
        topicId: 'linux-device-drivers',
        marks: 10,
        difficulty: 'Challenge+',
        inspiredBy: 'EXAM Unit 12 — PCI, USB, Block (blk-mq), Network (NAPI) & TTY Drivers',
        prompt:
          '(a) [4M] 10 Gbps Network Driver & NAPI Interrupt Mitigation: Explain why a naive 1-IRQ-per-packet Ethernet driver suffers RECEIVE LIVELOCK under a 10 Gbps small-packet flood (~14.88 million packets/sec). Trace the exact 5-step Linux NAPI (`napi_schedule` / `poll(budget=64)` / `napi_complete_done`) lifecycle that cures livelock using `sk_buff` DMA rings.\n\n(b) [3M] PCI & USB Driver Subsystems: Explain why a PCI driver uses `pci_enable_device()`, `pci_iomap()` / `ioremap()`, and `dma_alloc_coherent()` rather than dereferencing raw BAR physical addresses. Then trace the asynchronous Linux USB URB (USB Request Block) lifecycle from allocation to completion.\n\n(c) [3M] Block (`blk-mq`) vs TTY Architecture: Explain why modern NVMe SSDs replaced the legacy single-request-queue block layer with `blk-mq` (per-CPU software staging queues → hardware dispatch queues), and draw/explain the 3-layer Linux TTY subsystem (TTY Core ↔ Line Discipline `N_TTY` ↔ UART Driver).',
        hints: [
          'At 14.88 Mpps, a packet arrives every ~67 ns! A hardware interrupt takes ~1–2 µs — so 1 IRQ per packet spends >100% CPU inside Top-Half ISRs, starving user-space sockets completely (Receive Livelock).',
          'For USB URBs, remember `usb_submit_urb()` returns immediately (asynchronous!), and the URB completion callback runs in INTERRUPT context (cannot sleep!).',
        ],
        workedSolution: `─────────────────────────────────────────────────────────────
(a) Receive Livelock & Linux NAPI (New API) Lifecycle
─────────────────────────────────────────────────────────────
  Why 1-IRQ-per-Packet Causes Receive Livelock:
    • Minimum 64-byte Ethernet frames at 10 Gbps arrive at 14.88 Mpps (one packet every ~67 ns).
    • Servicing one hardware IRQ takes ~1–2 µs → CPU spends 100% of its cycles handling
      Top-Half ISRs, leaving 0% CPU for SoftIRQs or user-space apps to drain the socket buffer.
    • Goodput collapses to ZERO while rings overflow and drop packets — classic Receive Livelock!

  5-Step NAPI Hybrid Interrupt + Polling Lifecycle:
    1. Packet arrives via PCI DMA into NIC RX ring → NIC raises ONE hardware IRQ.
    2. Top-Half ISR IMMEDIATELY DISABLES NIC RX interrupts (masks IRQ in NIC register) and
       calls napi_schedule(&priv->napi) → raises NET_RX_SOFTIRQ.
    3. Kernel invokes driver's my_poll(struct napi_struct *napi, int budget) (default budget=64)
       in SoftIRQ context — polling packets in batches with ZERO per-packet IRQs!
    4. Driver extracts up to budget DMA buffers, wraps them in struct sk_buff, passes them
       up the TCP/IP stack via napi_gro_receive(), and refills DMA descriptors.
    5. If work_done < budget (ring drained): driver calls napi_complete_done() and
       RE-ENABLES NIC RX interrupts; if work_done == budget (still flooded): stays in polling
       mode and yields fairly to other NAPI devices!

─────────────────────────────────────────────────────────────
(b) PCI MMIO/DMA & Asynchronous USB URB Lifecycle
─────────────────────────────────────────────────────────────
  PCI Driver Initialization:
    • pci_enable_device(): wakes PCI function and enables I/O/memory BAR decoding.
    • pci_iomap() / ioremap(): maps physical PCI BAR MMIO registers into kernel virtual
      address space (direct physical dereferencing faults under paging; access via ioread32/iowrite32
      prevents compiler reordering and cache hazards).
    • dma_alloc_coherent(): allocates physically contiguous, cache-coherent memory and returns
      BOTH a kernel virtual pointer AND the bus/DMA address (dma_addr_t) for the PCI DMA engine.

  USB Asynchronous URB Lifecycle:
    1. urb = usb_alloc_urb(0, GFP_KERNEL)  — allocate URB structure.
    2. usb_fill_bulk_urb(urb, dev, pipe, buf, len, complete_cb, ctx) — bind endpoint & callback.
    3. usb_submit_urb(urb, GFP_KERNEL)     — hand to USB Host Controller (xHCI) asynchronously;
                                               returns immediately!
    4. Host Controller transfers via DMA → raises IRQ → invokes complete_cb(urb) in INTERRUPT
       context (check urb->status & urb->actual_length; NEVER sleep inside callback!).
    5. usb_free_urb(urb) (or resubmit for continuous streaming).

─────────────────────────────────────────────────────────────
(c) Block Layer (blk-mq) vs 3-Layer TTY Subsystem
─────────────────────────────────────────────────────────────
  • Why blk-mq for NVMe SSDs:
      Legacy Linux used a single request queue protected by one global spinlock — fine for
      100-IOPS HDDs, catastrophic lock-contention bottleneck for 1,000,000+ IOPS multi-core NVMe!
      blk-mq uses two tiers: lock-free Per-CPU Software Staging Queues (merges/reorders locally)
      mapped onto Multiple Hardware Dispatch Queues (matching NVMe submission/completion rings
      with per-queue MSI-X IRQs), scaling linearly with CPU cores.

  • 3-Layer Linux TTY Subsystem:
      [ User Space: bash / vim ]
                 ↕
      1. TTY Core       : Exposes /dev/ttyS0 & /dev/pts/N VFS interface, session/job control.
                 ↕
      2. Line Discipline: Pluggable transform layer (default N_TTY: canonical line editing,
                          backspace, echo, translating Ctrl-C → SIGINT; or PPP/SLIP framing).
                 ↕
      3. TTY Driver     : Hardware UART / serial / PTY driver talking to actual TX/RX FIFO registers.`,
        keyTakeaway:
          'Modern Linux drivers avoid per-event lock/IRQ storms via batching and per-CPU sharding: NAPI switches NICs from IRQ to polled SoftIRQ under load, and `blk-mq` shards block queues per core for NVMe.',
      },
    ],
  },
];
