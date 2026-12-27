import type { LectureVisualNote } from '../types/os';

export const LECTURE_NOTES_PART_2: Record<number, LectureVisualNote> = {
  56: {
    lecNumber: 56,
    headline: 'Dining Philosophers Problem with Semaphores',
    summary:
      'Models the classic five-philosopher dining table using five binary chopstick semaphores initialized to 1. Demonstrates how naive symmetric left-then-right pickup triggers an immediate five-way circular wait deadlock, then derives deadlock-free semaphore protocols.',
    diagramKind: 'classic-sync-problems',
    diagramCaption:
      'Circular table of five philosophers competing for adjacent chopstick semaphores, highlighting the simultaneous left-pickup deadlock ring and asymmetric fix.',
    diagramHighlights: [
      'chopstick[5] = 1',
      '5-Way Circular Wait',
      'N-1 Seat Cap',
      'Odd/Even Ordering',
    ],
    keyConcepts: [
      {
        title: 'Naive Semaphore Deadlock',
        detail:
          'When every philosopher executes wait(chopstick[i]) before wait(chopstick[(i+1)%5]), all five can grab their left chopstick simultaneously and block forever.',
      },
      {
        title: 'Limit Table Occupancy (N - 1)',
        detail:
          'Adding a room semaphore initialized to 4 ensures at most four philosophers sit concurrently, guaranteeing at least one can acquire both chopsticks.',
      },
      {
        title: 'Asymmetric Pickup Order',
        detail:
          'Having odd-indexed philosophers pick left-then-right and even-indexed philosophers pick right-then-left breaks the circular dependency without extra semaphores.',
      },
      {
        title: 'Atomic Two-Chopstick Acquisition',
        detail:
          'Guarding both chopstick checks inside a critical section ensures a philosopher only picks up chopsticks when both neighbors are free.',
      },
    ],
    formulaOrTrace:
      'Naive (deadlocks): wait(chop[i]); wait(chop[(i+1)%5]); eat(); signal(chop[i]); signal(chop[(i+1)%5]);\nAsymmetric fix: if (i % 2 == 0) pick(right, left) else pick(left, right)  // breaks circular wait',
    examTakeaway:
      'Binary semaphores enforce mutual exclusion on each chopstick, NOT deadlock freedom—breaking circular wait still does not automatically prevent starvation unless fairness is enforced.',
  },

  57: {
    lecNumber: 57,
    headline: 'Dining Philosophers Problem with Monitors',
    summary:
      'Solves Dining Philosophers using a language-level Monitor that encapsulates per-philosopher states (THINKING, HUNGRY, EATING) and private condition variables self[0..4]. Philosophers acquire both chopsticks atomically via pickup(i) and explicitly wake hungry neighbors via test() inside putdown(i).',
    diagramKind: 'classic-sync-problems',
    diagramCaption:
      'Monitor-controlled philosopher state transitions (THINKING, HUNGRY, EATING) with atomic neighbor checks inside test(i) and self[i] condition queues.',
    diagramHighlights: [
      'THINKING / HUNGRY / EATING',
      'pickup(i) & putdown(i)',
      'test(i) Neighbor Check',
      'self[i].wait / signal',
    ],
    keyConcepts: [
      {
        title: 'State Array Instead of Chopstick Locks',
        detail:
          'Tracks state[i] in {THINKING, HUNGRY, EATING}; philosopher i may enter EATING only when neither (i+4)%5 nor (i+1)%5 is currently EATING.',
      },
      {
        title: 'Atomic pickup(i) Entry',
        detail:
          'Sets state[i] = HUNGRY, calls test(i), and if still not EATING executes self[i].wait()—preventing partial single-chopstick holding entirely.',
      },
      {
        title: 'Neighbor Wakeup in putdown(i)',
        detail:
          'Resets state[i] = THINKING and invokes test((i+4)%5) and test((i+1)%5) so waiting adjacent philosophers are signaled immediately.',
      },
      {
        title: 'Deadlock-Free vs Starvation-Free',
        detail:
          'Eliminates deadlock completely by removing hold-and-wait, yet alternating fast neighbors can still starve a persistently hungry philosopher in between.',
      },
    ],
    formulaOrTrace:
      'test(i): if (state[(i+4)%5] != EATING && state[i] == HUNGRY && state[(i+1)%5] != EATING) {\n  state[i] = EATING; self[i].signal();\n}',
    examTakeaway:
      'In the Monitor solution, calling self[i].signal() inside test(i) during pickup(i) is a safe no-op when nobody is waiting on self[i]—monitors do not accumulate signal counts like semaphores.',
  },

  58: {
    lecNumber: 58,
    headline: 'Deadlocks & Coffman’s Four Necessary Conditions',
    summary:
      'Defines OS deadlock as a permanent circular blocking state where every process in a set waits for an event only another blocked member can trigger. Walks through the Request -> Use -> Release resource lifecycle and establishes Coffman’s four simultaneously required conditions.',
    diagramKind: 'deadlock-rag-cycle',
    diagramCaption:
      'Processes holding assigned resources while requesting peer-held resources, illustrating how all four Coffman conditions interlock to create deadlock.',
    diagramHighlights: [
      'Mutual Exclusion',
      'Hold and Wait',
      'No Preemption',
      'Circular Wait',
    ],
    keyConcepts: [
      {
        title: 'Resource Lifecycle',
        detail:
          'Every process interacts with finite OS resources (locks, tape drives, memory frames, files) through three strict phases: Request, Use, and Release.',
      },
      {
        title: 'Mutual Exclusion & No Preemption',
        detail:
          'At least one resource must be non-shareable, and held resources cannot be forcibly reclaimed by the OS—only released voluntarily by their holder.',
      },
      {
        title: 'Hold and Wait & Circular Wait',
        detail:
          'Processes retain already-acquired resources while waiting for new ones, forming a closed chain P0 -> P1 -> ... -> Pn -> P0 of mutual waiting.',
      },
      {
        title: 'Deadlock vs Starvation',
        detail:
          'Deadlock is permanent zero-progress blocking across a cycle, whereas starvation (indefinite postponement) lets other processes progress while one victim waits.',
      },
    ],
    formulaOrTrace:
      'Deadlock occurs ONLY IF: (Mutual Exclusion) AND (Hold & Wait) AND (No Preemption) AND (Circular Wait)',
    examTakeaway:
      'All four Coffman conditions are necessary (not individually sufficient)—eliminating even ONE condition mathematically guarantees deadlock cannot occur.',
  },

  59: {
    lecNumber: 59,
    headline: 'GATE Solved Example 1: Minimum Resources for Deadlock Freedom',
    summary:
      'Applies the pigeonhole principle to compute the exact minimum number of identical resource instances needed so a set of competing processes can never deadlock. Contrasts the worst-case maximum deadlocking resource count against the minimum guaranteed deadlock-free threshold.',
    diagramKind: 'deadlock-rag-cycle',
    diagramCaption:
      'Worst-case hold-and-wait saturation where every process holds (k_i - 1) units, showing why one additional unit breaks any possible cycle.',
    diagramHighlights: [
      'Pigeonhole Principle',
      'Worst-Case Hold (k_i - 1)',
      'R_min = sum(k_i - 1) + 1',
      'Guaranteed Completion',
    ],
    keyConcepts: [
      {
        title: 'Worst-Case Deadlock Allocation',
        detail:
          'To stall all n processes simultaneously, give each process P_i exactly (k_i - 1) units—one short of its maximum demand k_i.',
      },
      {
        title: 'Minimum Safe Resource Formula',
        detail:
          'Adding just 1 extra resource unit beyond sum(k_i - 1) guarantees at least one process reaches k_i, finishes, and releases all its units for the rest.',
      },
      {
        title: 'Uniform vs Heterogeneous Demands',
        detail:
          'For n identical processes needing k units each, R_min simplifies to n(k - 1) + 1; for distinct needs k_i, sum (k_i - 1) individually before adding 1.',
      },
    ],
    formulaOrTrace:
      'Max resources that CAN deadlock: R_deadlock_max = sum_{i=1..n} (k_i - 1)\nMin resources for NO deadlock:  R_min = sum_{i=1..n} (k_i - 1) + 1\nExample (n=3, k=4): R_deadlock_max = 3*(3) = 9  =>  R_min = 9 + 1 = 10',
    examTakeaway:
      'Read the GATE phrasing carefully: "maximum resources that can still deadlock" is sum(k_i - 1), while "minimum resources to guarantee deadlock-freedom" adds +1.',
  },

  60: {
    lecNumber: 60,
    headline: 'GATE Solved Example 2: Maximum Safe Process Count',
    summary:
      'Inverts the pigeonhole deadlock bound to determine the maximum number of concurrent processes a fixed pool of R resource units can safely accommodate without deadlock. Validates boundary cases by explicitly constructing the worst-case hold-and-wait allocation vector.',
    diagramKind: 'deadlock-rag-cycle',
    diagramCaption:
      'Fixed resource pool partitioned across processes holding (k - 1) units each, demonstrating the exact tipping point where adding one more process risks deadlock.',
    diagramHighlights: [
      'Fixed Resource Pool R',
      'n(k - 1) + 1 <= R',
      'Floor Bound for n_max',
      'Worst-Case Verification',
    ],
    keyConcepts: [
      {
        title: 'Inverting the Pigeonhole Inequality',
        detail:
          'Given total units R and per-process peak demand k, require n(k - 1) + 1 <= R, yielding n_max = floor((R - 1) / (k - 1)).',
      },
      {
        title: 'Constructive Verification Test',
        detail:
          'Check n_max + 1 by assigning (k - 1) units to each process: if total assigned <= R, a deadlock state is reachable, confirming n_max is tight.',
      },
      {
        title: 'Edge Case k = 1',
        detail:
          'When every process requires at most 1 unit (k = 1), no process ever holds a unit while waiting for another of the same type, so deadlock cannot occur for any n >= 1 (with R >= 1).',
      },
    ],
    formulaOrTrace:
      'Condition: n * (k - 1) + 1 <= R   =>   n_max = floor((R - 1) / (k - 1))\nExample (R=11, k=3): n_max = floor(10 / 2) = 5 processes\nVerify n=6: holding (2, 2, 2, 2, 2, 1) uses all 11 units with 0 free => all 6 deadlock!',
    examTakeaway:
      'Always take floor((R - 1) / (k - 1)), never round up—even a single extra process beyond the floor allows a worst-case deadlock allocation.',
  },

  61: {
    lecNumber: 61,
    headline: 'Resource Allocation Graph (RAG)',
    summary:
      'Introduces directed bipartite Resource Allocation Graphs with process vertices, resource type vertices containing instance dots, request edges (P -> R), and assignment edges (R -> P). Proves when graph cycles are both necessary and sufficient versus necessary-only for deadlock.',
    diagramKind: 'deadlock-rag-cycle',
    diagramCaption:
      'Bipartite Resource Allocation Graph distinguishing request edges (P->R), assignment edges (R->P), and single-instance vs multi-instance cycle outcomes.',
    diagramHighlights: [
      'Request Edge P -> R',
      'Assignment Edge R -> P',
      'Single-Instance Cycle = Deadlock',
      'Multi-Instance Cycle = Maybe',
    ],
    keyConcepts: [
      {
        title: 'Graph Vertices & Directed Edges',
        detail:
          'Processes are circles and resource types are rectangles with instance dots; P_i -> R_j denotes an active request, while R_j -> P_i denotes an allocated instance.',
      },
      {
        title: 'No Cycle => Definitely No Deadlock',
        detail:
          'Regardless of whether resources are single-instance or multi-instance, an acyclic RAG strictly guarantees the system is deadlock-free.',
      },
      {
        title: 'Single-Instance Cycle => Definite Deadlock',
        detail:
          'If every resource type in a cycle has exactly one instance, the cycle is both necessary and sufficient for deadlock because no external holder can free an instance.',
      },
      {
        title: 'Multi-Instance Cycle => Not Sufficient',
        detail:
          'If a cycle contains a multi-instance resource held by an outside process not in the cycle, that outside process can finish and release an instance to break the wait.',
      },
    ],
    formulaOrTrace:
      'No cycle  ==>  No deadlock (always)\nCycle + Single-instance resources  ==>  Deadlock (necessary & sufficient)\nCycle + Multi-instance resources   ==>  Deadlock POSSIBLE (necessary only)',
    examTakeaway:
      'Never conclude "cycle = deadlock" automatically—first inspect the instance dot count on every resource node participating in the cycle.',
  },

  62: {
    lecNumber: 62,
    headline: 'Deadlock Handling & Deadlock Prevention',
    summary:
      'Surveys the four overarching OS strategies for deadlocks—Prevention, Avoidance, Detection & Recovery, and Ignorance (Ostrich algorithm)—then examines structural prevention protocols designed to invalidate each of Coffman’s four conditions.',
    diagramKind: 'deadlock-rag-cycle',
    diagramCaption:
      'Structural prevention rules mapped onto the RAG cycle, showing how breaking Hold-and-Wait, No Preemption, or Circular Wait eliminates cyclic blocking.',
    diagramHighlights: [
      'Ostrich Algorithm',
      'All-or-Nothing Request',
      'Preemptive Rollback',
      'Strict Resource Ordering',
    ],
    keyConcepts: [
      {
        title: 'Four Deadlock Handling Paradigms',
        detail:
          'OSes either prevent deadlocks structurally, avoid unsafe states dynamically, detect and recover post-facto, or ignore rare deadlocks (Ostrich approach used by UNIX/Windows).',
      },
      {
        title: 'Breaking Mutual Exclusion & Hold-and-Wait',
        detail:
          'Mutual exclusion cannot be removed for intrinsically non-shareable devices (e.g., mutexes); breaking Hold-and-Wait forces all-at-once requests, hurting utilization and risking starvation.',
      },
      {
        title: 'Breaking No Preemption',
        detail:
          'Forcing a blocked process to release all held resources works for easily saved/restored state (CPU registers, memory) but fails cleanly for printers or locks.',
      },
      {
        title: 'Breaking Circular Wait via Total Ordering',
        detail:
          'Assigning every resource type a unique rank F(R) and requiring requests strictly in increasing order (F(R_j) > F(R_i)) mathematically forbids cycles—the most practical prevention rule.',
      },
    ],
    formulaOrTrace:
      'Circular Wait Prevention: assign rank F(R_1) < F(R_2) < ... < F(R_m)\nRule: process holding R_i may only request R_j if F(R_j) > F(R_i)  =>  cycle impossible',
    examTakeaway:
      'Strict lock/resource ordering is the industry-standard deadlock prevention technique because it incurs zero runtime cycle checking and preserves high concurrency.',
  },

  63: {
    lecNumber: 63,
    headline: 'Deadlock Avoidance & Safe State',
    summary:
      'Introduces Deadlock Avoidance, where processes declare their maximum resource demands up front so the OS grants requests only when the resulting state remains safe. Formalizes safe sequences and maps the exact containment hierarchy between safe, unsafe, and deadlocked states.',
    diagramKind: 'bankers-safety-flow',
    diagramCaption:
      'State-space hierarchy and sequential resource-reclamation flow showing how a safe sequence lets every process finish without entering an unsafe region.',
    diagramHighlights: [
      'A Priori Max Claim',
      'Safe Sequence <P_1..P_n>',
      'Safe => Deadlock-Free',
      'Unsafe != Deadlock',
    ],
    keyConcepts: [
      {
        title: 'A Priori Resource Declaration',
        detail:
          'Avoidance demands advance knowledge of each process’s maximum possible claim per resource type so the OS can test future worst-case feasibility.',
      },
      {
        title: 'Formal Safe Sequence Definition',
        detail:
          'A state is safe if there exists an ordering <P1, ..., Pn> where each P_i’s remaining need can be satisfied by currently available resources plus all resources held by earlier P_j (j < i).',
      },
      {
        title: 'Safe vs Unsafe vs Deadlock Hierarchy',
        detail:
          'Every safe state is guaranteed deadlock-free; deadlocked states are a strict subset of unsafe states, meaning an unsafe state merely risks deadlock if processes claim their max.',
      },
    ],
    formulaOrTrace:
      'Safe Sequence condition for every i: Need[P_i] <= Available + sum_{j < i} Allocation[P_j]\nState Containment: Deadlock  subset  Unsafe  (disjoint from Safe)',
    examTakeaway:
      'An unsafe state is NOT automatically a deadlock—it simply means the OS can no longer guarantee avoiding deadlock if processes subsequently request their declared maximums.',
  },

  64: {
    lecNumber: 64,
    headline: 'Deadlock Avoidance using Resource Allocation Graph',
    summary:
      'Applies dynamic deadlock avoidance to single-instance resource systems by extending the RAG with dashed claim edges (P_i - -> R_j). Before granting a request, the OS tentatively converts the request edge into an assignment edge and runs O(n^2) cycle detection.',
    diagramKind: 'deadlock-rag-cycle',
    diagramCaption:
      'Single-instance RAG extended with dashed claim edges showing edge conversion (Claim -> Request -> Assignment) and rejection upon cycle formation.',
    diagramHighlights: [
      'Dashed Claim Edge',
      'Request -> Assignment',
      'Cycle Check O(n^2)',
      'Single-Instance Only',
    ],
    keyConcepts: [
      {
        title: 'Claim Edges as Future Intent',
        detail:
          'A dashed edge P_i -> R_j declares that P_i may request R_j at some future point; all claim edges must be registered before execution starts.',
      },
      {
        title: 'Dynamic Edge Transitions',
        detail:
          'When P_i requests R_j, the claim edge becomes a solid request edge; granting converts it to an assignment edge R_j -> P_i; releasing reverts it back to a claim edge.',
      },
      {
        title: 'Cycle-Based Safety Test',
        detail:
          'A request is granted if and only if converting P_i -> R_j to R_j -> P_i creates no cycle (including claim edges) in the graph; otherwise P_i must wait.',
      },
      {
        title: 'Single-Instance Limitation',
        detail:
          'Because cycles in multi-instance graphs do not guarantee unsafety, the RAG avoidance algorithm works strictly for single-instance resources—multi-instance systems require Banker’s Algorithm.',
      },
    ],
    formulaOrTrace:
      'Lifecycle: Claim (P_i - -> R_j)  ->  Request (P_i -> R_j)  ->  Assign (R_j -> P_i)\nGrant rule: Accept ONLY IF graph with reversed edge + all claim edges is ACYCLIC  |  Time: O(n^2)',
    examTakeaway:
      'Remember to include dashed claim edges when checking for cycles in RAG avoidance—a cycle containing a claim edge signals an unsafe state, even though no deadlock exists yet.',
  },

  65: {
    lecNumber: 65,
    headline: "Banker's Algorithm: Safety & Resource-Request Walkthrough",
    summary:
      'Presents Dijkstra’s Banker’s Algorithm for multi-instance deadlock avoidance using Available, Max, Allocation, and Need matrices. Walks step by step through both the O(m·n^2) Safety Algorithm and the three-phase Resource-Request verification protocol.',
    diagramKind: 'bankers-safety-flow',
    diagramCaption:
      'Banker’s Algorithm data structures and iterative Work/Finish safety loop showing tentative request simulation and safe-sequence construction.',
    diagramHighlights: [
      'Need = Max - Allocation',
      'Safety Check O(m·n^2)',
      'Work += Allocation[i]',
      'Tentative Request Commit',
    ],
    keyConcepts: [
      {
        title: 'Core State Matrices',
        detail:
          'For n processes and m resource types, tracks Available[m], Max[n][m], Allocation[n][m], and remaining demand Need[n][m] = Max - Allocation.',
      },
      {
        title: 'Safety Algorithm Loop',
        detail:
          'Initializes Work = Available and Finish[i] = false; repeatedly picks any unfinished P_i with Need[i] <= Work, sets Work += Allocation[i], and marks Finish[i] = true.',
      },
      {
        title: 'Three-Step Resource-Request Check',
        detail:
          '1) Verify Request[i] <= Need[i] (else error). 2) Verify Request[i] <= Available (else wait). 3) Pretend to allocate and run Safety; commit only if safe, else roll back.',
      },
      {
        title: 'Time Complexity',
        detail:
          'Checking n processes across up to n passes with m-element vector comparisons yields O(m·n^2) per safety check.',
      },
    ],
    formulaOrTrace:
      'Need[i] = Max[i] - Allocation[i]\nPretend grant: Available -= Req[i]; Allocation[i] += Req[i]; Need[i] -= Req[i]\nSafety loop: find i with !Finish[i] && Need[i] <= Work  =>  Work += Allocation[i]; Finish[i] = true',
    examTakeaway:
      'A request can satisfy Request[i] <= Need[i] and Request[i] <= Available yet STILL be denied if the simulated post-allocation state fails the Safety Algorithm.',
  },

  66: {
    lecNumber: 66,
    headline: "GATE Solved Example 1: Banker's Safe Sequence Verification",
    summary:
      'Works through a multi-resource GATE Banker’s Algorithm problem to compute the Need matrix, trace Work vector updates, and identify valid versus invalid safe execution sequences cleanly under exam time pressure.',
    diagramKind: 'bankers-safety-flow',
    diagramCaption:
      'Step-by-step vector trace of Need[i] <= Work comparisons and cumulative Work reclamation across processes to validate candidate safe sequences.',
    diagramHighlights: [
      'Component-Wise <= Check',
      'Work Vector Accumulation',
      'Multiple Safe Sequences',
      'MCQ Elimination',
    ],
    keyConcepts: [
      {
        title: 'Fast Vector Comparison Discipline',
        detail:
          'Need[i] <= Work holds ONLY if every single resource coordinate satisfies Need[i][k] <= Work[k] simultaneously—failing even one resource type blocks P_i.',
      },
      {
        title: 'Reclaiming Allocation, Not Max',
        detail:
          'When P_i completes in the safety trace, add Allocation[i] (what it currently holds) to Work—never add Max[i] or Need[i].',
      },
      {
        title: 'Rapid MCQ Option Pruning',
        detail:
          'In GATE questions listing four candidate sequences, check the very first process of each option against initial Available to eliminate invalid choices immediately.',
      },
    ],
    formulaOrTrace:
      'Step k: Pick P_i where Finish[i]=false and for all r: Need[i][r] <= Work[r]\nUpdate: Work_new = Work_old + Allocation[i]   (NOT + Max[i]!)\nSafe iff all n processes finish; note multiple distinct safe sequences may exist.',
    examTakeaway:
      'The single most common Banker’s exam blunder is adding Max[i] instead of Allocation[i] to Work when a process finishes—Work already includes the resources needed to satisfy Need[i].',
  },

  67: {
    lecNumber: 67,
    headline: "GATE Solved Example 2: Dynamic Requests & Minimum Available Vector",
    summary:
      'Solves advanced GATE Banker’s questions that test immediate dynamic resource requests against baseline state and invert the safety check to determine the minimum initial Available vector required for a safe state.',
    diagramKind: 'bankers-safety-flow',
    diagramCaption:
      'Tentative grant rollback test and reverse-Banker’s minimum Available calculation showing how insufficient initial instances stall the Work loop.',
    diagramHighlights: [
      'Simulate & Roll Back',
      'Minimum Available Vector',
      'Independent Request Tests',
      'Safe Threshold Bound',
    ],
    keyConcepts: [
      {
        title: 'Non-Destructive Request Simulation',
        detail:
          'When a GATE problem tests two independent requests (e.g., from P1 and P4), evaluate each request against the original baseline snapshot unless explicitly chained.',
      },
      {
        title: 'Reverse Banker’s: Minimum Available',
        detail:
          'To find the smallest Available vector making a system safe, pick the process with minimal Need to bootstrap Work, then supply only the deficit required for subsequent steps.',
      },
      {
        title: 'Total System Instances Check',
        detail:
          'When given Total instances instead of Available, compute Available = Total - sum(Allocation[i]) column by column before building the safety trace.',
      },
    ],
    formulaOrTrace:
      'Available[r] = Total[r] - sum_{i=0..n-1} Allocation[i][r]\nDynamic Req test: Available\' = Available - Req; Alloc\'[i] = Alloc[i] + Req; Need\'[i] = Need[i] - Req\nIf Safety(Available\', Alloc\', Need\') == false  =>  ROLL BACK and defer P_i',
    examTakeaway:
      'Never forget to subtract Request[i] from Need[i] AND add Request[i] to Allocation[i] during simulation—omitting the Allocation update undercounts reclaimed resources later in the safety pass.',
  },

  68: {
    lecNumber: 68,
    headline: 'Deadlock Detection & Recovery',
    summary:
      'Covers how operating systems recover once a deadlock detection algorithm confirms a cycle—weighing process termination strategies against resource preemption, checkpoint rollback, and anti-starvation victim selection.',
    diagramKind: 'bankers-safety-flow',
    diagramCaption:
      'Post-detection recovery workflow comparing process abortion versus preemptive victim rollback and starvation-bounded victim selection.',
    diagramHighlights: [
      'Abort All vs One-by-One',
      'Victim Selection Cost',
      'Safe-State Rollback',
      'Rollback Counter Guard',
    ],
    keyConcepts: [
      {
        title: 'Process Termination Tradeoff',
        detail:
          'Aborting all deadlocked processes breaks deadlock instantly at massive wasted-work cost; aborting one process at a time and re-running detection minimizes loss but adds overhead.',
      },
      {
        title: 'Resource Preemption & Victim Choice',
        detail:
          'Selects the lowest-cost victim based on priority, CPU time already consumed, resources held, and remaining work before reclaiming its resources.',
      },
      {
        title: 'Checkpoint Rollback',
        detail:
          'A preempted process cannot resume cleanly mid-critical-section, so the OS rolls it back to a prior safe checkpoint (or total restart) before restarting execution.',
      },
      {
        title: 'Preventing Victim Starvation',
        detail:
          'Pure minimum-cost victim selection can repeatedly preempt the same process; including rollback count in the cost factor bounds how many times any process can be victimized.',
      },
    ],
    formulaOrTrace:
      'Recovery options:\n  1. Termination: Abort all deadlocked  OR  Abort 1 victim -> Re-run detection -> Repeat\n  2. Preemption:  Select victim(cost + rollback_count) -> Rollback to checkpoint -> Reassign',
    examTakeaway:
      'Always mention all three pillars of resource preemption in exams/interviews: (1) victim selection, (2) rollback to a safe state, and (3) starvation prevention via rollback counts.',
  },

  69: {
    lecNumber: 69,
    headline: 'Memory Management Unit (MMU) & Address Binding',
    summary:
      'Explains how the hardware Memory Management Unit (MMU) translates CPU-generated logical (virtual) addresses into physical RAM addresses dynamically at runtime. Contrasts compile-time, load-time, and execution-time address binding along with base/limit relocation registers.',
    diagramKind: 'mmu-contiguous-allocation',
    diagramCaption:
      'CPU logical address passing through the MMU limit comparison and relocation register addition to produce a protected physical RAM address.',
    diagramHighlights: [
      'Logical vs Physical Address',
      'Relocation Register (Base)',
      'Limit Register Trap',
      'Execution-Time Binding',
    ],
    keyConcepts: [
      {
        title: 'Logical vs Physical Address Space',
        detail:
          'The CPU generates logical addresses (0 to max); the MMU maps them transparently to physical addresses seen by the RAM controller.',
      },
      {
        title: 'Relocation & Limit Hardware',
        detail:
          'Every logical address L is checked against the Limit register (L < Limit, else trap) and translated via Physical = Base + L in hardware.',
      },
      {
        title: 'Three Stages of Address Binding',
        detail:
          'Compile-time binding emits fixed absolute code; load-time emits relocatable code; execution-time defers mapping to the MMU so processes can move in RAM dynamically.',
      },
      {
        title: 'Memory Protection Isolation',
        detail:
          'Base and limit registers are loaded exclusively in kernel mode during context switches, preventing user processes from reading or corrupting neighbor memory.',
      },
    ],
    formulaOrTrace:
      'MMU check: if (LogicalAddr < LimitReg)  PhysicalAddr = BaseReg + LogicalAddr;\n           else                         TRAP (Segmentation / Addressing Error);',
    examTakeaway:
      'Compile-time and load-time binding generate identical logical and physical addresses; ONLY execution-time binding (via MMU) decouples logical from physical addresses.',
  },

  70: {
    lecNumber: 70,
    headline: 'GATE Solved Example: Memory Access & Address Translation',
    summary:
      'Works through a GATE numerical applying binary address-space sizing, memory word/byte addressability, and hardware translation bounds cleanly. Demonstrates systematic power-of-2 conversion to avoid off-by-one and unit-mismatch errors.',
    diagramKind: 'mmu-contiguous-allocation',
    diagramCaption:
      'Binary address-width breakdown connecting logical address bits, physical RAM capacity, and valid base-plus-limit translation bounds.',
    diagramHighlights: [
      'Address Width log2(N)',
      'Byte vs Word Addressing',
      'Power-of-2 Arithmetic',
      'Bounds Check Verification',
    ],
    keyConcepts: [
      {
        title: 'Address Bits from Memory Capacity',
        detail:
          'A byte-addressable memory of size 2^k bytes requires exactly k address bits; if word-addressable with word size W bytes, address bits = log2(Size / W).',
      },
      {
        title: 'Clean Binary Unit Prefixes',
        detail:
          'Keep exact binary powers locked in memory: 1 KB = 2^10, 1 MB = 2^20, 1 GB = 2^30, 1 TB = 2^40 bytes for instant exponent subtraction.',
      },
      {
        title: 'Valid Address Range Check',
        detail:
          'With Base = B and Limit = L, valid logical addresses span [0, L - 1] and valid physical addresses span [B, B + L - 1]; L itself triggers a bounds trap.',
      },
    ],
    formulaOrTrace:
      'Addressable units = Memory_Size / Unit_Size   =>   Address bits = ceil(log2(Addressable units))\nValid physical range: [Base, Base + Limit - 1]   |   Out-of-bounds iff LogicalAddr >= Limit',
    examTakeaway:
      'Check whether the memory is byte-addressable or word-addressable BEFORE taking log2—and remember that LogicalAddr == Limit is strictly OUT of bounds (0-indexed).',
  },

  71: {
    lecNumber: 71,
    headline: 'Contiguous Memory Allocation & Fragmentation',
    summary:
      'Compares fixed-size and dynamic variable-partition contiguous memory allocation, analyzing First Fit, Best Fit, and Worst Fit free-hole placement policies. Distinguishes internal versus external fragmentation and explains when memory compaction can reclaim scattered holes.',
    diagramKind: 'mmu-contiguous-allocation',
    diagramCaption:
      'Contiguous RAM partitions illustrating First/Best/Worst Fit hole selection, scattered external fragmentation gaps, and compaction coalescing.',
    diagramHighlights: [
      'First / Best / Worst Fit',
      'Internal Fragmentation',
      'External Fragmentation',
      'Dynamic Compaction',
    ],
    keyConcepts: [
      {
        title: 'Fixed vs Variable Partitioning',
        detail:
          'Fixed partitions suffer internal fragmentation (unused bytes inside an allocated slot) and cap multiprogramming; variable partitions size slots to requests but create external fragmentation.',
      },
      {
        title: 'Dynamic Placement Policies',
        detail:
          'First Fit allocates the first adequate hole (fast); Best Fit picks the smallest adequate hole (leaves tiny slivers); Worst Fit picks the largest hole (leaves larger usable remainders).',
      },
      {
        title: 'External Fragmentation & 50% Rule',
        detail:
          'Total free RAM may exceed a request yet fail allocation because free space is split into non-contiguous holes; under First Fit, roughly 1/3 of memory can be lost to fragmentation.',
      },
      {
        title: 'Compaction Requirements',
        detail:
          'Shuffling allocated blocks to merge free holes into one contiguous region is expensive and ONLY possible when address binding is dynamic (execution-time via MMU).',
      },
    ],
    formulaOrTrace:
      'Internal Frag = Partition_Size - Process_Size   (fixed partitions)\nExternal Frag = Total_Free_RAM >= Request_Size, yet max(Free_Hole) < Request_Size',
    examTakeaway:
      'Compaction fixes external fragmentation ONLY under execution-time relocation; Best Fit is NOT universally better than First Fit because it tends to generate unusable micro-holes.',
  },

  72: {
    lecNumber: 72,
    headline: 'Paging, Page Tables & Translation Lookaside Buffer (TLB)',
    summary:
      'Introduces non-contiguous paging, which splits logical memory into fixed-size pages and physical RAM into equal-size frames to eliminate external fragmentation. Explains per-process page table translation and how a fast associative TLB cache eliminates extra RAM lookups.',
    diagramKind: 'paging-tlb-hardware',
    diagramCaption:
      'Paging hardware splitting logical address (p, d) with parallel associative TLB lookup and fallback RAM page-table translation to physical (f, d).',
    diagramHighlights: [
      'Logical (p, d) -> Physical (f, d)',
      'Zero External Fragmentation',
      'Associative TLB Cache',
      'PTBR & ASID Protection',
    ],
    keyConcepts: [
      {
        title: 'Page-to-Frame Translation',
        detail:
          'Divides logical address into Virtual Page Number (p) and Page Offset (d); replaces p with frame number f from PageTable[p] while keeping offset d unchanged.',
      },
      {
        title: 'Fragmentation Profile of Paging',
        detail:
          'Eliminates external fragmentation completely because any free frame serves any page; only the last page of a process averages half a page of internal fragmentation.',
      },
      {
        title: 'Page Table Overhead Without TLB',
        detail:
          'Storing the page table in RAM (pointed to by PTBR) doubles memory access latency—one RAM read for the PTE, plus a second RAM read for the actual data.',
      },
      {
        title: 'TLB Hardware Acceleration',
        detail:
          'A small, fast associative cache storing recent (p -> f) mappings; on a TLB hit, physical address formation skips the RAM page-table read entirely. ASIDs avoid flushing TLBs on context switch.',
      },
    ],
    formulaOrTrace:
      'Logical Address = <p (m - n bits) | d (n bits)>   where Page Size = 2^n\nPhysical Address = <f = PT[p] | d>   |   Avg Internal Frag per process = Page Size / 2',
    examTakeaway:
      'Page offset bits d are NEVER translated—only the upper page number p maps to frame number f, and page size ALWAYS equals frame size.',
  },

  73: {
    lecNumber: 73,
    headline: 'GATE Solved Example 1: Page Table Size & Entry Bit Width',
    summary:
      'Solves a foundational GATE paging numerical computing virtual page counts, physical frame counts, Page Table Entry (PTE) bit widths, and total per-process page table size using clean power-of-2 bit arithmetic.',
    diagramKind: 'paging-tlb-hardware',
    diagramCaption:
      'Address-bit budget showing how virtual space, physical space, and page size determine page count, frame bits, and overall page-table footprint.',
    diagramHighlights: [
      'Num Pages = VAS / PageSize',
      'Frame Bits = log2(Frames)',
      'PTE Size (Byte-Aligned)',
      'PT Size = Pages × PTE',
    ],
    keyConcepts: [
      {
        title: 'Number of Page Table Entries',
        detail:
          'A flat single-level page table contains exactly one entry per virtual page: NumPages = LogicalAddressSpace / PageSize = 2^(v - n).',
      },
      {
        title: 'Physical Frame Bits Inside PTE',
        detail:
          'Each PTE stores the physical frame number (log2(PAS / PageSize) bits) plus protection, valid/invalid, dirty, and reference control bits.',
      },
      {
        title: 'Byte Alignment of PTE Size',
        detail:
          'Unless a question explicitly uses raw bit-packed entries, round total PTE bits up to the next whole byte (or power-of-2 bytes if specified) before multiplying by NumPages.',
      },
    ],
    formulaOrTrace:
      'Pages = 2^v / 2^n = 2^(v-n)   |   Frames = 2^p / 2^n = 2^(p-n)\nPTE bits = (p - n) + control_bits   =>   PTE_bytes = ceil(PTE_bits / 8)\nPage Table Size = Pages * PTE_bytes',
    examTakeaway:
      'Page table entry COUNT depends ONLY on the Virtual Address Space (VAS), whereas each entry’s frame-number WIDTH depends on the Physical Address Space (PAS).',
  },

  74: {
    lecNumber: 74,
    headline: 'GATE Solved Example 2: Address Translation & Capacity Constraints',
    summary:
      'Traces exact binary/hexadecimal logical-to-physical paging address translations and verifies page-table storage capacity constraints across byte-addressable and word-addressable architectures.',
    diagramKind: 'paging-tlb-hardware',
    diagramCaption:
      'Bit-level slicing of a logical address into page index and offset, indexed into a sample page table to assemble the physical frame address.',
    diagramHighlights: [
      'Binary / Hex Bit Slicing',
      'p = Addr / PageSize',
      'd = Addr % PageSize',
      'Word vs Byte Addressing',
    ],
    keyConcepts: [
      {
        title: 'Integer Division & Modulo Shortcut',
        detail:
          'For any logical address A and page size S, page number p = floor(A / S) and offset d = A mod S; physical address = Frame[p] × S + d.',
      },
      {
        title: 'Hexadecimal Split Speedup',
        detail:
          'When page size is a power of 16 (e.g., 4 KB = 2^12 = 3 hex digits), the lower 3 hex digits are the offset d directly—just replace the upper hex digits with Frame[p].',
      },
      {
        title: 'Word-Addressable Caution',
        detail:
          'If memory is word-addressable with word size W bytes, compute offsets and page sizes in WORDS (PageSize_bytes / W) before deriving bit counts.',
      },
    ],
    formulaOrTrace:
      'p = floor(LogicalAddr / PageSize),   d = LogicalAddr mod PageSize\nPhysicalAddr = Frame[p] * PageSize + d\nExample (Page=4KB=0x1000): Logical 0x3A2F -> p=0x3, d=0xA2F; if PT[3]=0x9 -> Physical 0x9A2F',
    examTakeaway:
      'When page size is 4 KB (12 bits = 3 hex nibbles), the last 3 hex digits of the physical address ALWAYS match the last 3 hex digits of the logical address.',
  },

  75: {
    lecNumber: 75,
    headline: 'GATE Solved Example 3: TLB Hit Ratio & Effective Access Time',
    summary:
      'Calculates Effective Memory Access Time (EAT) in TLB-accelerated paging systems from TLB hit ratio, TLB lookup latency, and main-memory access time. Distinguishes standard sequential TLB lookup from parallel TLB-plus-memory assumptions in GATE wording.',
    diagramKind: 'paging-tlb-hardware',
    diagramCaption:
      'Dual-path latency breakdown comparing fast TLB-hit path (t_TLB + t_mem) against TLB-miss double-memory path (t_TLB + 2·t_mem).',
    diagramHighlights: [
      'TLB Hit Ratio alpha',
      'Hit: t_TLB + t_mem',
      'Miss: t_TLB + 2*t_mem',
      'Single vs Multi-Level Miss',
    ],
    keyConcepts: [
      {
        title: 'Standard Sequential EAT Formula',
        detail:
          'On a TLB hit (prob alpha), cost is t_TLB + t_mem; on a TLB miss (prob 1 - alpha), the CPU pays t_TLB plus 1 RAM read for the page table plus 1 RAM read for the target data.',
      },
      {
        title: 'Simplified Algebra Form',
        detail:
          'Expanding alpha(t_TLB + t_mem) + (1 - alpha)(t_TLB + 2·t_mem) cleanly simplifies to t_TLB + (2 - alpha)·t_mem—faster and less error-prone under exam pressure.',
      },
      {
        title: 'Parallel Lookup & Cache Integration',
        detail:
          'If a problem explicitly states parallel TLB/page-table access or includes an L1 cache hit rate, verify whether t_TLB overlaps with memory access before plugging numbers.',
      },
    ],
    formulaOrTrace:
      'EAT = alpha * (t_TLB + t_mem) + (1 - alpha) * (t_TLB + 2 * t_mem)\n    = t_TLB + (2 - alpha) * t_mem\nExample (alpha=0.8, t_TLB=20ns, t_mem=100ns): EAT = 20 + 1.2 * 100 = 140 ns',
    examTakeaway:
      'Never drop t_TLB from the miss term—the hardware must ALWAYS probe the TLB first before discovering a miss and walking the page table in RAM.',
  },

  76: {
    lecNumber: 76,
    headline: 'Hierarchical (Two-Level) Page Tables',
    summary:
      'Motivates multi-level paging by showing why a flat page table for a 32-bit or 64-bit address space wastes megabytes of contiguous RAM per process. Explains how paging the page table itself into an outer directory and inner page tables lets sparse processes allocate tables on demand.',
    diagramKind: 'multilevel-page-table',
    diagramCaption:
      'Two-level hierarchical translation splitting logical address into (p1, p2, d), walking outer page directory to an inner page table frame and target frame.',
    diagramHighlights: [
      'Outer Directory (p1)',
      'Inner Page Table (p2)',
      '1 Inner Table = 1 Frame',
      'Sparse RAM Savings',
    ],
    keyConcepts: [
      {
        title: 'Why Flat Page Tables Fail at Scale',
        detail:
          'A 32-bit space with 4 KB pages and 4-byte PTEs needs a 4 MB flat page table per process—requiring 1,024 contiguous frames even if the process uses only 3 pages.',
      },
      {
        title: 'Sizing the Inner Page Table',
        detail:
          'Choose inner table entries = PageSize / PTE_Size so each inner page table fits inside exactly ONE physical frame (e.g., 4 KB / 4 B = 1,024 entries => 10 bits for p2).',
      },
      {
        title: 'On-Demand Sparse Allocation',
        detail:
          'Only the outer directory and the inner page tables covering active code/heap/stack segments reside in RAM; unused outer entries remain null/invalid.',
      },
      {
        title: 'Latency Tradeoff on TLB Miss',
        detail:
          'Each extra level adds one main-memory access on a TLB miss: a k-level table needs k + 1 RAM reads on a TLB miss (k table walks + 1 data fetch).',
      },
    ],
    formulaOrTrace:
      'Entries per inner table = PageSize / PTE_Size  =>  p2 bits = log2(PageSize / PTE_Size)\n32-bit, 4KB page, 4B PTE: <p1: 10 bits | p2: 10 bits | d: 12 bits>\nTLB miss RAM accesses (k levels) = k + 1',
    examTakeaway:
      'Multi-level paging does NOT shrink the maximum possible page-table size—in fact, a completely full process uses slightly MORE memory due to outer directory overhead; the huge savings come from SPARSE virtual spaces.',
  },

  77: {
    lecNumber: 77,
    headline: 'GATE Solved Example: 3-Level Hierarchical Page Table',
    summary:
      'Partitions a large virtual address space across a 3-level hierarchical page table step by step, deriving bit widths for L1, L2, L3 indices and offset. Computes exact minimum and maximum page-table memory footprints for sparse versus dense processes.',
    diagramKind: 'multilevel-page-table',
    diagramCaption:
      'Three-level address split <p1 | p2 | p3 | d> illustrating top-down directory traversal and sparse allocation of only one active branch.',
    diagramHighlights: [
      '<p1 | p2 | p3 | d>',
      'Bottom-Up Bit Split',
      'Sparse Min PT Footprint',
      '4 RAM Accesses on Miss',
    ],
    keyConcepts: [
      {
        title: 'Bottom-Up Bit Partitioning',
        detail:
          'First allocate d = log2(PageSize), then assign b = log2(PageSize / PTE_Size) bits to L3 and L2 so every sub-table fills one frame; remaining top bits go to L1.',
      },
      {
        title: 'Minimum Page Table Memory for a Process',
        detail:
          'Even a tiny process touching a single data page needs at least one L1 table + one L2 table + one L3 table (3 tables total) allocated in RAM.',
      },
      {
        title: 'Multi-Segment Sparse Accounting',
        detail:
          'When a process has separate code, data, and stack regions far apart in virtual memory, count the distinct L2 and L3 subtrees touched without double-counting shared upper tables.',
      },
    ],
    formulaOrTrace:
      'Bits per inner level: b = log2(PageSize / PTE_Size)\nSplit: d = log2(PageSize);  p3 = b;  p2 = b;  p1 = v - d - 2*b\nTLB Miss EAT (3-level): EAT = t_TLB + alpha*t_mem + (1 - alpha)*(4 * t_mem)',
    examTakeaway:
      'Always partition multi-level bits from right to left (d -> p3 -> p2 -> p1) so every inner table aligns to exactly one frame size, leaving only the root L1 table potentially smaller than a frame.',
  },

  78: {
    lecNumber: 78,
    headline: 'GATE Solved Example: Multi-Level Depth & Frame-Fit Formula',
    summary:
      'Solves GATE numericals asking for the exact number of paging levels required so that the outermost page directory fits within a single frame, plus k-level TLB-miss Effective Access Time calculations.',
    diagramKind: 'multilevel-page-table',
    diagramCaption:
      'Recursive outer-table reduction loop showing how each added level divides outer table size by (PageSize / PTE_Size) until it fits in 1 frame.',
    diagramHighlights: [
      'Required Levels k',
      'ceil((v - d) / b)',
      'Outer Table <= 1 Frame',
      'k-Level TLB EAT',
    ],
    keyConcepts: [
      {
        title: 'Closed-Form Paging Depth Formula',
        detail:
          'With (v - d) total VPN bits and b = log2(PageSize / PTE_Size) bits indexed per frame-sized table, the number of levels needed so the root fits in one frame is k = ceil((v - d) / b).',
      },
      {
        title: 'Iterative Verification Check',
        detail:
          'Divide total Level-1 size by PageSize repeatedly: Level_1_bytes = Pages * PTE; if > PageSize, Level_2_entries = ceil(Level_1_bytes / PageSize); stop once <= PageSize.',
      },
      {
        title: 'General k-Level TLB EAT',
        detail:
          'On a TLB miss in a k-level scheme, walking all k tables plus fetching the target byte costs (k + 1)·t_mem in addition to t_TLB.',
      },
    ],
    formulaOrTrace:
      'b = floor(log2(PageSize / PTE_Size))   // index bits per single-frame table\nLevels needed: k = ceil((v - d) / b)\nGeneral k-level EAT: t_TLB + alpha*t_mem + (1 - alpha)*(k + 1)*t_mem',
    examTakeaway:
      'Use floor(PageSize / PTE_Size) when PTE size does not evenly divide PageSize—a table entry can never be split across two physical frames.',
  },

  79: {
    lecNumber: 79,
    headline: 'Hashed Page Tables for Sparse 64-Bit Spaces',
    summary:
      'Introduces Hashed Page Tables designed for address spaces exceeding 32 bits, where deep 5- or 6-level hierarchical trees become slow on TLB misses. Maps virtual page numbers through a hash function into buckets containing linked collision chains and discusses clustered page tables.',
    diagramKind: 'hashed-inverted-pt',
    diagramCaption:
      'Virtual Page Number hashed into a fixed bucket table with linked (VPN, PFN, next) collision chain traversal to resolve the physical frame.',
    diagramHighlights: [
      'h(VPN) Hash Bucket',
      '(VPN, PFN, next) Node',
      'Collision Chain Walk',
      'Clustered 64-Bit Variant',
    ],
    keyConcepts: [
      {
        title: 'Hash Bucket Indexing',
        detail:
          'Passes the virtual page number p into hash function h(p) to jump directly to a bucket head, completely avoiding intermediate empty directory levels.',
      },
      {
        title: 'Three-Field Chain Entries',
        detail:
          'Each linked node stores (1) the virtual page number, (2) the mapped physical frame number, and (3) a pointer to the next colliding entry in the chain.',
      },
      {
        title: 'Lookup & Collision Cost',
        detail:
          'Scans the bucket chain comparing field 1 against p; well-sized hash tables keep average chain length near O(1), though poor hashing degrades lookup linearly.',
      },
      {
        title: 'Clustered Page Tables',
        detail:
          'For sparse 64-bit spaces, each node maps a contiguous cluster (e.g., 16 virtual pages) instead of 1 page, cutting pointer overhead and boosting spatial locality.',
      },
    ],
    formulaOrTrace:
      'Lookup(p, d): bucket = HashTable[h(p)];\nwhile (node != null): if (node.vpn == p) return <node.pfn | d>;  node = node.next;',
    examTakeaway:
      'Hashed page tables require storing the VPN explicitly inside every node so the hardware/OS can distinguish colliding virtual pages inside the same bucket chain.',
  },

  80: {
    lecNumber: 80,
    headline: 'Inverted Page Tables (IPT)',
    summary:
      'Explains the Inverted Page Table architecture, which maintains a single system-wide table indexed by physical frame number rather than per-process virtual page numbers. Bounds total page-table memory strictly to physical RAM size while examining search overhead and shared-memory limitations.',
    diagramKind: 'hashed-inverted-pt',
    diagramCaption:
      'Global physical-frame-indexed Inverted Page Table storing <PID, VPN> pairs per frame, searched by (PID, p) to output frame index i.',
    diagramHighlights: [
      '1 Global Table System-Wide',
      '1 Entry per Physical Frame',
      '<PID, VPN> Tag Matching',
      'Shared Page Limitation',
    ],
    keyConcepts: [
      {
        title: 'Physical-RAM-Bounded Size',
        detail:
          'Contains exactly one entry per real physical frame, so IPT size is O(Number of Frames)—completely independent of virtual address width or number of active processes.',
      },
      {
        title: 'Mandatory PID Tagging',
        detail:
          'Because one table serves every process simultaneously, every entry stores <PID, VPN> so identical virtual page numbers from different processes never collide.',
      },
      {
        title: 'Search Cost & Hash Anchor',
        detail:
          'Translating <PID, p> requires searching the table for a match; linear scan is O(Frames), so real IPTs pair a hash anchor table and TLB to recover O(1) lookup.',
      },
      {
        title: 'Difficulty Sharing Memory',
        detail:
          'Since each physical frame has only ONE IPT slot, mapping a single shared physical frame into two different processes’ virtual address spaces becomes awkward.',
      },
    ],
    formulaOrTrace:
      'IPT Entries = Physical_RAM_Size / Frame_Size   (NOT Virtual_Space / Page_Size!)\nEntry[i] = <PID, VPN, control_bits>  =>  Match at index i gives Physical Address = <i | d>',
    examTakeaway:
      'Classic GATE trap: Inverted Page Table size depends ONLY on Physical Memory size and Frame size—multiplying the number of processes by 100 does NOT change IPT size.',
  },

  81: {
    lecNumber: 81,
    headline: 'Swapping in Operating Systems',
    summary:
      'Covers process swapping between main memory and secondary backing store (swap space) to sustain a higher degree of multiprogramming than physical RAM alone permits. Derives exact swap transfer latency and explains why modern OSes favor page-level swapping over whole-process swapping.',
    diagramKind: 'virtual-memory-page-fault',
    diagramCaption:
      'Bidirectional transfer of suspended process images between RAM and backing-store swap space driven by the medium-term scheduler.',
    diagramHighlights: [
      'Swap-Out & Swap-In',
      'Backing Store Bandwidth',
      'Medium-Term Scheduler',
      'Pending I/O Hazard',
    ],
    keyConcepts: [
      {
        title: 'Roll-Out, Roll-In Mechanism',
        detail:
          'The medium-term scheduler evicts a lower-priority or blocked process image to fast backing store so a higher-priority runnable process can load into RAM.',
      },
      {
        title: 'Transfer Time Dominance',
        detail:
          'Total swap time is dominated by sequential data transfer (ProcessSize / TransferRate) across both swap-out and swap-in, often tens to hundreds of milliseconds.',
      },
      {
        title: 'Address Binding Constraint',
        detail:
          'Under compile-time or load-time binding, a swapped-in process must return to its exact original physical address; execution-time MMU binding lets it reload anywhere.',
      },
      {
        title: 'Pending I/O Safety Rule',
        detail:
          'Never swap out a process with pending async DMA I/O directly into its user buffer unless I/O is double-buffered through kernel space.',
      },
    ],
    formulaOrTrace:
      'One-way Transfer Time = Process_Size / Disk_Transfer_Rate\nTotal Swap Overhead (out + in) = 2 * (Seek_and_Latency + Process_Size / Transfer_Rate)',
    examTakeaway:
      'When calculating swap time in numericals, check whether the prompt asks for swap-out ONLY or full swap-out PLUS swap-in (factor of 2).',
  },

  82: {
    lecNumber: 82,
    headline: 'Virtual Memory, Demand Paging & Page Fault Handling',
    summary:
      'Introduces virtual memory—allowing programs larger than physical RAM to run cleanly—via lazy Demand Paging that loads pages only when referenced. Traces the complete 6-step OS page-fault trap sequence from invalid PTE detection through disk fetch, PTE update, and instruction restart.',
    diagramKind: 'virtual-memory-page-fault',
    diagramCaption:
      'End-to-end 6-step demand-paging page-fault cycle: invalid PTE trap, backing-store read into a free frame, PTE validation, and instruction restart.',
    diagramHighlights: [
      'Valid / Invalid Bit',
      '6-Step Page Fault Trap',
      'Lazy On-Demand Fetch',
      'Instruction Restart',
    ],
    keyConcepts: [
      {
        title: 'Pure Demand Paging',
        detail:
          'Starts a process with zero pages in RAM; the very first instruction triggers a page fault, loading only pages actively touched during execution.',
      },
      {
        title: 'Valid vs Invalid PTE Bit',
        detail:
          'Valid (v) means the page is legal AND currently resident in RAM; Invalid (i) means either an illegal address (segfault) or a legal page still on backing store (page fault).',
      },
      {
        title: 'The 6-Step Page Fault Sequence',
        detail:
          '1) Access hits invalid PTE -> trap to OS. 2) Verify legal access in PCB internal table. 3) Find free frame. 4) Schedule disk read into frame. 5) Update PTE to valid + frame. 6) Restart trapped instruction.',
      },
      {
        title: 'Locality of Reference Makes It Viable',
        detail:
          'Because backing-store reads are ~100,000x slower than RAM, demand paging delivers acceptable performance only because temporal and spatial locality keep page-fault rates near zero.',
      },
    ],
    formulaOrTrace:
      'EAT = (1 - p) * t_mem + p * t_page_fault\nwhere p = page-fault probability (0 <= p <= 1),  t_page_fault >> t_mem (ms vs ns)',
    examTakeaway:
      'An invalid bit in a PTE does NOT automatically mean a segmentation fault—the OS inspects the process’s internal memory-map table first to distinguish a legal non-resident page from an illegal address.',
  },

  83: {
    lecNumber: 83,
    headline: 'GATE Solved Example 1: Demand-Paging Effective Access Time',
    summary:
      'Applies the demand-paging Effective Access Time formula to solve GATE numericals for either overall EAT or the maximum permissible page-fault rate p under strict slowdown budgets. Emphasizes rigorous millisecond-to-nanosecond unit alignment.',
    diagramKind: 'virtual-memory-page-fault',
    diagramCaption:
      'Probability-weighted split between fast RAM hits (1 - p) and costly backing-store page-fault service paths (p) governing overall EAT.',
    diagramHighlights: [
      'EAT = (1-p)·ma + p·pf',
      'ms <-> ns Unit Conversion',
      'Slowdown Ceiling Budget',
      'Solving for Max p',
    ],
    keyConcepts: [
      {
        title: 'Exact Unit Normalization',
        detail:
          'Always convert both memory access time (ns) and page-fault service time (ms) into the exact same unit before substituting (1 ms = 10^6 ns).',
      },
      {
        title: 'Solving for Maximum Fault Rate p',
        detail:
          'Given a target slowdown (e.g., <= 10% degradation, so EAT <= 1.1·ma), rearrange p <= (EAT_max - ma) / (pf - ma).',
      },
      {
        title: 'Sensitivity to Tiny Fault Rates',
        detail:
          'With ma = 200 ns and pf = 8 ms, keeping slowdown under 10% demands p < 1 in 400,000 memory accesses—proving why page faults must stay exceedingly rare.',
      },
    ],
    formulaOrTrace:
      'EAT = (1 - p) * ma + p * pf   =>   p = (EAT - ma) / (pf - ma)\nExample: ma = 200 ns, pf = 8 ms = 8,000,000 ns, max 10% slowdown (EAT <= 220 ns):\np <= 20 / 7,999,800  approx  2.5 * 10^-6',
    examTakeaway:
      'Watch the factor of 10^6 between milliseconds and nanoseconds (1 ms = 1,000 us = 1,000,000 ns)—a single decimal slip ruins every demand-paging GATE numerical.',
  },

  84: {
    lecNumber: 84,
    headline: 'GATE Solved Example 2: Dirty-Page Write-Back Fault Cost',
    summary:
      'Extends demand-paging EAT calculations to account for victim-frame modification probability, splitting page-fault service time into clean eviction (single disk read) versus dirty eviction (write-back plus disk read).',
    diagramKind: 'virtual-memory-page-fault',
    diagramCaption:
      'Two-branch page-fault service cost distinguishing clean victim overwrite (1 - d) from dirty victim write-back plus fetch (d).',
    diagramHighlights: [
      'Dirty Victim Fraction d',
      'Clean: 1 Disk Transfer',
      'Dirty: 2 Disk Transfers',
      'Weighted Avg t_pf',
    ],
    keyConcepts: [
      {
        title: 'Weighted Page-Fault Service Time',
        detail:
          'If fraction d of evicted pages are modified (dirty) costing t_dirty and (1 - d) are clean costing t_clean, compute t_pf_avg = (1 - d)·t_clean + d·t_dirty first.',
      },
      {
        title: 'Free-Frame vs Replacement Cases',
        detail:
          'If a problem separates "free frame available / clean victim" from "dirty victim", verify the exact probability weights sum to 1 before plugging into EAT.',
      },
      {
        title: 'Backward Solving for p_max',
        detail:
          'Once t_pf_avg is computed in nanoseconds, plug it straight into EAT = (1 - p)·ma + p·t_pf_avg to solve for EAT or maximum fault rate p.',
      },
    ],
    formulaOrTrace:
      't_pf_avg = (1 - d) * t_clean + d * t_dirty\nEAT = (1 - p) * t_mem + p * t_pf_avg\nExample (d=0.7, t_clean=8ms, t_dirty=20ms): t_pf_avg = 0.3*8 + 0.7*20 = 16.4 ms',
    examTakeaway:
      'Compute the weighted average page-fault service time FIRST, verify its probabilities sum to 1.0, and only then blend it with t_mem using the page-fault rate p.',
  },

  85: {
    lecNumber: 85,
    headline: 'GATE Solved Example 3: Worst-Case Page Faults per Instruction',
    summary:
      'Analyzes the worst-case number of page faults a single machine instruction can trigger when its opcode and memory operands cross page boundaries, explaining why CPUs must support clean atomic instruction restart.',
    diagramKind: 'virtual-memory-page-fault',
    diagramCaption:
      'Single multi-word instruction and operands straddling virtual page boundaries, illustrating worst-case multi-page fault traps and restart requirements.',
    diagramHighlights: [
      'Boundary-Straddling Fetch',
      'Opcode + Operand Pages',
      'Indirect Addressing Faults',
      'Atomic Instruction Restart',
    ],
    keyConcepts: [
      {
        title: 'Counting Worst-Case Faults per Instruction',
        detail:
          'An instruction straddling a page boundary can fault twice on fetch alone; each unaligned memory operand can add up to 2 more faults (e.g., 2-operand ADD -> up to 6 faults).',
      },
      {
        title: 'Minimum Physical Frames Required',
        detail:
          'A process MUST be allocated at least as many frames as the worst-case distinct pages referenced by a single instruction—otherwise the instruction loops in infinite page faults.',
      },
      {
        title: 'Block-Move Overlap Hazard',
        detail:
          'Complex CISC instructions like overlapping memory-to-memory MVC or auto-increment addressing need hardware microcode probing or register-save support to restart cleanly after a mid-instruction fault.',
      },
    ],
    formulaOrTrace:
      'Max faults (1 instruction) = max_opcode_pages + sum(max_operand_pages_per_operand)\nExample (unaligned 2-operand MEM-to-MEM): 2 (instr) + 2 (src) + 2 (dst) = 6 page faults (=> min 6 frames)',
    examTakeaway:
      'When asked for the minimum frames required by a CPU architecture, count the MAXIMUM distinct pages a single instruction (including indirect pointers and boundary straddling) can touch simultaneously.',
  },

  86: {
    lecNumber: 86,
    headline: 'Copy-on-Write (CoW) in Process Creation',
    summary:
      'Explains Copy-on-Write optimization for fork(), where parent and child initially share identical physical frames marked read-only instead of duplicating the entire address space eagerly. A private frame copy is allocated lazily only when either process attempts a write.',
    diagramKind: 'copy-on-write',
    diagramCaption:
      'Parent and child page tables pointing to shared read-only frames until a write fault triggers lazy duplication of only the modified page.',
    diagramHighlights: [
      'Shared Read-Only Frames',
      'Write-Protection Fault',
      'Lazy Private Copy',
      'Fast fork() + exec()',
    ],
    keyConcepts: [
      {
        title: 'Zero-Copy fork() Initialization',
        detail:
          'At fork(), the OS copies only the parent’s page table (not its data frames) and flips shared writable PTEs to read-only with a CoW flag.',
      },
      {
        title: 'Write-Fault Lazy Duplication',
        detail:
          'When either parent or child writes to a CoW page, hardware raises a protection fault; the kernel allocates a fresh frame from the zero-fill-on-demand pool, copies the page, and marks both mappings writable.',
      },
      {
        title: 'Why fork() + exec() Loves CoW',
        detail:
          'Shells almost immediately replace a forked child’s address space via exec(); CoW avoids wasting milliseconds copying megabytes of RAM that exec() would instantly discard.',
      },
      {
        title: 'Read-Only Code Never Copied',
        detail:
          'Immutable text/code pages remain permanently shared across parent and child for their entire lifetimes, slashing physical RAM pressure.',
      },
    ],
    formulaOrTrace:
      'fork():  Child_PT = clone(Parent_PT);  mark writable pages (RO + CoW)\nOn Write(page p): Trap -> alloc new frame f\' -> copy(f -> f\') -> update writer PT[p]=f\' (RW) -> restart write',
    examTakeaway:
      'Copy-on-Write only copies MODIFIED pages—if a process forks and reads 100 pages but writes to just 2 pages, only 2 new physical frames are ever allocated.',
  },

  87: {
    lecNumber: 87,
    headline: 'Page Replacement & Hardware Dirty (Modify) Bit',
    summary:
      'Explains what happens when a page fault occurs with zero free physical frames available, walking through victim selection and eviction. Highlights how the hardware Dirty (Modify) bit halves disk I/O overhead by skipping write-backs for unmodified victim pages.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'Full-RAM page replacement cycle checking the victim PTE’s Dirty bit to decide between instant overwrite (Dirty=0) and swap write-back (Dirty=1).',
    diagramHighlights: [
      'No Free Frame -> Evict',
      'Dirty = 0 (Clean Skip)',
      'Dirty = 1 (Write-Back)',
      '2 Disk Transfers Halved',
    ],
    keyConcepts: [
      {
        title: 'Page Replacement Flow',
        detail:
          'When no free frame exists, the OS runs a replacement policy to pick a victim frame, flushes it to swap if dirty, invalidates its old PTE, loads the desired page, and updates the faulting PTE.',
      },
      {
        title: 'Role of the Hardware Dirty Bit',
        detail:
          'The MMU automatically sets a page’s Dirty (M) bit to 1 upon any CPU write to that frame; clean pages (M = 0) already match their exact copy on backing store.',
      },
      {
        title: 'Cutting Page-Fault I/O in Half',
        detail:
          'Skipping write-back for clean victims (especially read-only code pages) reduces a page replacement from two disk transfers down to just one.',
      },
    ],
    formulaOrTrace:
      'Victim Dirty == 0:  1 disk I/O  (read desired page directly over victim frame)\nVictim Dirty == 1:  2 disk I/Os (write dirty victim to swap + read desired page)',
    examTakeaway:
      'Read-only pages (like executable code) NEVER have Dirty = 1 and are never written to swap space—they are simply discarded on eviction and reloaded from the binary file if needed again.',
  },

  88: {
    lecNumber: 88,
    headline: "FIFO Page Replacement & Belady's Anomaly",
    summary:
      'Introduces First-In First-Out (FIFO) page replacement, which evicts the page that entered memory earliest using a simple circular queue. Demonstrates Belady’s Anomaly on the classic reference string 1,2,3,4,1,2,5,1,2,3,4,5 where increasing frames from 3 to 4 increases page faults.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'FIFO eviction queue and fault-count curve showing Belady’s Anomaly where adding a fourth frame raises faults from 9 to 10.',
    diagramHighlights: [
      'Oldest-Loaded Eviction',
      'No Recency Tracking',
      'Belady’s Anomaly',
      'Violates Stack Property',
    ],
    keyConcepts: [
      {
        title: 'FIFO Queue Mechanism',
        detail:
          'Tracks frame load order in a FIFO queue (pointer rotates modulo frame count); on a miss, evicts the front entry regardless of how heavily or recently it was accessed.',
      },
      {
        title: 'Hits Do Not Reorder FIFO',
        detail:
          'When a referenced page is already in RAM (hit), its arrival timestamp and queue position stay unchanged—a heavily used old page still gets evicted first.',
      },
      {
        title: "Belady's Anomaly Proof",
        detail:
          'On reference string 1,2,3,4,1,2,5,1,2,3,4,5, FIFO incurs 9 page faults with 3 frames but 10 page faults with 4 frames because FIFO violates the stack inclusion property.',
      },
    ],
    formulaOrTrace:
      'Classic Belady string: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5\nFIFO (3 frames) = 9 faults   vs   FIFO (4 frames) = 10 faults  (Anomaly!)',
    examTakeaway:
      'FIFO suffers from Belady’s Anomaly strictly because it is NOT a stack algorithm—the set of pages held in m frames is not guaranteed to be a subset of the pages held in m + 1 frames.',
  },

  89: {
    lecNumber: 89,
    headline: 'GATE Solved Example: FIFO Page Replacement Trace',
    summary:
      'Walks through a fast, error-proof GATE reference-string trace under FIFO page replacement, separating initial compulsory cold misses from capacity replacements while verifying exact fault and hit counts.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'Frame-by-frame FIFO residency grid marking compulsory cold misses, steady-state hits, and circular-pointer evictions across a reference string.',
    diagramHighlights: [
      'Compulsory Cold Misses',
      'Circular Pointer Index',
      'Hit Leaves Order Fixed',
      'Fault Rate = Faults / N',
    ],
    keyConcepts: [
      {
        title: 'Circular Pointer Tracking Trick',
        detail:
          'Keep a single next-victim arrow cycling 0 -> 1 -> ... -> (F-1) -> 0 on MISSES ONLY; never advance the arrow on a hit.',
      },
      {
        title: 'Compulsory vs Capacity Faults',
        detail:
          'The first F distinct page references always cause compulsory cold misses to fill empty frames; only subsequent misses trigger actual evictions.',
      },
      {
        title: 'Sanity Check Total',
        detail:
          'Verify Hits + Page Faults == Total References in the string, and confirm whether the question asks for page FAULTS or page REPLACEMENTS (evictions = faults - initial frames filled).',
      },
    ],
    formulaOrTrace:
      'On reference r:\n  if r in Frames:  HITS++  (do NOT move victim pointer)\n  else:            FAULTS++;  Frames[ptr] = r;  ptr = (ptr + 1) % F',
    examTakeaway:
      'Double-check whether the GATE question asks for "page faults" or "page replacements/swaps"—the first F misses load into empty frames without replacing any page.',
  },

  90: {
    lecNumber: 90,
    headline: 'Least Recently Used (LRU) Page Replacement',
    summary:
      'Explains Least Recently Used (LRU) replacement, which exploits temporal locality by evicting the resident page whose last reference lies farthest back in time. Reviews counter and stack implementations and proves why LRU is immune to Belady’s Anomaly.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'LRU recency-ordered stack updating on every hit and miss, illustrating why monotonic stack inclusion prevents Belady’s Anomaly.',
    diagramHighlights: [
      'Evict Farthest Past Use',
      'Temporal Locality',
      'Stack Inclusion Property',
      'Belady-Immune',
    ],
    keyConcepts: [
      {
        title: 'Backward-Scan Eviction Rule',
        detail:
          'On a page fault with full memory, look backward in the reference string and evict the resident page whose most recent appearance is earliest.',
      },
      {
        title: 'Hardware Implementation Cost',
        detail:
          'Exact LRU requires either stamping a logical clock counter into the PTE on every memory access or maintaining a doubly linked stack moved to top on every reference—too costly without hardware help, motivating Clock/Second-Chance approximations.',
      },
      {
        title: 'Stack Property Guarantees No Belady',
        detail:
          'At every step t, the pages resident under m frames are ALWAYS a subset of the pages resident under m + 1 frames, so adding frames can never increase LRU faults.',
      },
    ],
    formulaOrTrace:
      'Stack Property: Resident(m, t)  subset  Resident(m + 1, t)  for all t\n=>  Faults_LRU(m + 1) <= Faults_LRU(m)   (NEVER exhibits Belady’s Anomaly)',
    examTakeaway:
      'Unlike FIFO, a page HIT in LRU updates that page’s recency to Most Recently Used—forgetting to refresh recency on hits is the #1 manual tracing mistake.',
  },

  91: {
    lecNumber: 91,
    headline: 'Optimal (Belady / MIN) Page Replacement Algorithm',
    summary:
      'Presents the theoretically Optimal page replacement algorithm, which evicts the resident page that will not be used for the longest period in the future. Establishes Optimal as the unachievable lower-bound benchmark against which LRU and FIFO are evaluated.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'Forward lookahead scan comparing future reference distances of resident pages to evict the farthest-future page for minimum total faults.',
    diagramHighlights: [
      'Evict Farthest Future Use',
      'Theoretical Lower Bound',
      'Requires Future Oracle',
      'Belady-Immune Stack Policy',
    ],
    keyConcepts: [
      {
        title: 'Forward-Scan Eviction Rule',
        detail:
          'On a miss, scan forward from the current index and evict the resident page whose next appearance is farthest away—or any resident page that never appears again.',
      },
      {
        title: 'Why It Cannot Be Deployed Online',
        detail:
          'Because real operating systems cannot know future memory references ahead of time, Optimal is strictly an offline benchmark for measuring how close LRU gets to perfection.',
      },
      {
        title: 'Provably Optimal & Stack-Compliant',
        detail:
          'For any fixed frame count and reference string, no algorithm can beat Optimal’s page-fault count, and like LRU, Optimal satisfies the stack property (zero Belady’s Anomaly).',
      },
    ],
    formulaOrTrace:
      'Victim = argmax_{p in Resident} NextUseIndex(p)   (NextUseIndex = +infinity if never used again)\nLower bound guarantee: Faults_Optimal(m) <= Faults_AnyPolicy(m)',
    examTakeaway:
      'If multiple resident pages never appear again in the remaining reference string, breaking ties among them (e.g., via FIFO) produces the exact same minimum fault count.',
  },

  92: {
    lecNumber: 92,
    headline: 'GATE Solved Example: Comparing FIFO, LRU & Optimal',
    summary:
      'Compares FIFO, LRU, and Optimal side by side on a shared GATE reference string and frame budget, highlighting how subtle hit-recency updates and backward-versus-forward scans drive different eviction decisions and final fault totals.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'Side-by-side fault-count comparison across FIFO, LRU, and Optimal on a common reference string and frame budget.',
    diagramHighlights: [
      'Side-by-Side Trace',
      'FIFO vs LRU vs Optimal',
      'Hit-Update Discipline',
      'Reverse-String Symmetry',
    ],
    keyConcepts: [
      {
        title: 'Three Distinct Eviction Rules at a Glance',
        detail:
          'FIFO looks at earliest LOAD time (ignoring hits); LRU looks backward for earliest LAST USE (updating on hits); Optimal looks forward for farthest NEXT USE.',
      },
      {
        title: 'LRU Is Not Always Better Than FIFO',
        detail:
          'Although LRU typically beats FIFO on realistic workloads with locality, cyclic sequential loops of length F + 1 cause 100% misses in both FIFO and LRU, and synthetic strings exist where FIFO beats LRU.',
      },
      {
        title: 'Optimal–LRU Reverse-String Theorem',
        detail:
          'Running Optimal on a reference string R produces the exact same fault count as running Optimal on the reversed string R^rev (and closely mirrors LRU’s backward-window behavior).',
      },
    ],
    formulaOrTrace:
      'Decision at fault time t:\n  FIFO    -> oldest load_time(p)\n  LRU     -> min last_ref_time(p)  [updated on every hit]\n  Optimal -> max next_ref_time(p)  [lookahead oracle]',
    examTakeaway:
      'Do not assume Faults(Optimal) <= Faults(LRU) <= Faults(FIFO) holds for EVERY possible string—only Optimal <= LRU and Optimal <= FIFO are mathematically guaranteed; LRU can occasionally exceed FIFO on pathological strings.',
  },

  93: {
    lecNumber: 93,
    headline: 'Frame Allocation Policies Across Processes',
    summary:
      'Explains how the operating system divides available physical frames among competing processes using equal, proportional, and priority-weighted allocation schemes while enforcing architecture-defined minimum frame floors.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'Partitioning total available RAM frames m across competing processes using equal, size-proportional, and priority-weighted shares above architecture minimums.',
    diagramHighlights: [
      'Equal Allocation m / n',
      'Proportional (s_i / S) * m',
      'Priority-Weighted Share',
      'Architecture Min-Frame Floor',
    ],
    keyConcepts: [
      {
        title: 'Hardware Minimum-Frame Constraint',
        detail:
          'Every active process requires at least enough frames to execute its most complex single CPU instruction (opcode + operands + indirection) without looping in endless page faults.',
      },
      {
        title: 'Equal Allocation',
        detail:
          'Divides m free frames evenly among n processes (floor(m / n) each), which is simple but wastes RAM on tiny utilities while starving large processes.',
      },
      {
        title: 'Proportional Allocation',
        detail:
          'Allocates frames in proportion to virtual process size s_i: a_i = (s_i / S) * m where S = sum(s_i), adjusting dynamically as the degree of multiprogramming changes.',
      },
      {
        title: 'Priority-Weighted Allocation',
        detail:
          'Replaces or blends size s_i with process priority so high-priority tasks receive more frames, lowering their page-fault rate and accelerating completion.',
      },
    ],
    formulaOrTrace:
      'Equal:        a_i = floor(m / n)\nProportional: S = sum(s_i);   a_i = floor((s_i / S) * m),   clamped to a_i >= min_frames',
    examTakeaway:
      'Maximum frames per process is bounded by total physical RAM, while MINIMUM frames per process is dictated strictly by the CPU instruction-set architecture (not the OS).',
  },

  94: {
    lecNumber: 94,
    headline: 'Global vs Local Page Replacement',
    summary:
      'Contrasts Global page replacement—where a faulting process may evict a frame currently held by any process—against Local replacement, which restricts eviction strictly to the faulting process’s own frame quota.',
    diagramKind: 'page-replacement-belady',
    diagramCaption:
      'Comparison of Global system-wide victim reclamation versus Local per-process isolated frame pools under memory contention.',
    diagramHighlights: [
      'Global Victim Pool',
      'Local Frame Isolation',
      'Throughput vs Predictability',
      'Priority-Stealing Risk',
    ],
    keyConcepts: [
      {
        title: 'Global Replacement Dynamics',
        detail:
          'Allows a memory-hungry process to claim frames from less-active processes, dynamically adapting frame counts and typically achieving higher overall system throughput.',
      },
      {
        title: 'Global Performance Interference',
        detail:
          'Because a process cannot control its own fault rate when peers steal its frames, execution time becomes unpredictable and high-priority jobs risk thrashing unless guarded by priority-aware reclamation.',
      },
      {
        title: 'Local Replacement Isolation',
        detail:
          'Each process replaces only within its fixed allocated quota, isolating fault behavior completely at the cost of leaving idle frames locked inside over-provisioned processes.',
      },
    ],
    formulaOrTrace:
      'Global: victim in ALL system frames   => Higher throughput, variable per-process frame count\nLocal:  victim in OWN process frames  => Strict isolation, constant per-process frame count',
    examTakeaway:
      'Global replacement is far more common in real OSes (like Linux) for higher throughput, but pairs with minimum-frame/reclaim floors so one runaway process cannot trigger system-wide thrashing.',
  },

  95: {
    lecNumber: 95,
    headline: 'Thrashing & the Working-Set Model',
    summary:
      'Explains thrashing—the catastrophic collapse where processes spend more time servicing page faults than executing instructions—and traces the positive-feedback scheduler spiral behind it. Shows how Denning’s Working-Set model bounds multiprogramming to restore high CPU utilization.',
    diagramKind: 'thrashing-working-set',
    diagramCaption:
      'CPU utilization vs degree of multiprogramming curve showing the thrashing cliff and Working-Set window Delta keeping total demand D <= m.',
    diagramHighlights: [
      'CPU Utilization Cliff',
      'Multiprogramming Spiral',
      'Working Set WS(t, Delta)',
      'Demand D = sum(WSS_i) <= m',
    ],
    keyConcepts: [
      {
        title: 'The Thrashing Feedback Spiral',
        detail:
          'When active processes lack enough frames for their localities, page faults spike and processes block on disk; CPU utilization plunges, tricking the OS into admitting MORE processes and worsening thrashing.',
      },
      {
        title: 'Locality Model Foundation',
        detail:
          'Programs execute through migrating localities (closely accessed page clusters); thrashing erupts whenever the sum of active locality sizes exceeds total physical frames.',
      },
      {
        title: 'Working-Set Window (Delta)',
        detail:
          'Defines WSS_i as the count of distinct pages referenced by process i in its most recent Delta memory references; total demand D = sum(WSS_i).',
      },
      {
        title: 'Restoring Stability (D > m)',
        detail:
          'Whenever D exceeds available frames m, the OS suspends and swaps out one or more processes, giving remaining processes their full working sets so CPU utilization rebounds.',
      },
    ],
    formulaOrTrace:
      'WSS_i = |distinct pages referenced in last Delta references|\nTotal Demand D = sum_{i} WSS_i\nIf D > m (available frames)  =>  THRASHING risk  =>  suspend/swap out a process',
    examTakeaway:
      'Choosing Delta too small misses the full active locality; choosing Delta too large merges multiple localities—and local replacement alone limits thrashing blast radius but still degrades disk queue latency for everyone.',
  },

  96: {
    lecNumber: 96,
    headline: 'Kernel Memory Allocation: Buddy System',
    summary:
      'Covers the kernel Buddy System allocator used to serve physically contiguous page-frame allocations (such as DMA buffers and kernel data structures) in exact power-of-2 sizes. Traces recursive halving on allocation and fast buddy-pair coalescing on free.',
    diagramKind: 'buddy-system-tree',
    diagramCaption:
      'Binary split-and-coalesce Buddy System tree dividing a contiguous 2^k memory block into paired power-of-2 buddies and merging free siblings.',
    diagramHighlights: [
      'Power-of-2 Block Sizes',
      'Physically Contiguous',
      'Recursive Halving',
      'Instant Buddy Coalescing',
    ],
    keyConcepts: [
      {
        title: 'Why Kernel Memory Needs Special Allocators',
        detail:
          'Unlike user processes that use virtual paging, hardware DMA engines and many kernel structures require physically contiguous RAM frames with low allocation latency.',
      },
      {
        title: 'Power-of-2 Rounding & Splitting',
        detail:
          'Rounds any request of size S up to the smallest power of 2 (2^k >= S), recursively splitting a larger free block in half until an exact 2^k block is carved out.',
      },
      {
        title: 'Fast Sibling Coalescing',
        detail:
          'Each split creates two adjacent "buddies" whose start addresses differ in a single bit (XOR by block size); when both buddies are free, they merge immediately into 2^(k+1).',
      },
      {
        title: 'Internal Fragmentation Tradeoff',
        detail:
          'Rounding to powers of 2 causes significant internal fragmentation (e.g., a 33 KB request consumes a 64 KB block—nearly 48% wasted), which motivates Slab allocation for small kernel objects.',
      },
    ],
    formulaOrTrace:
      'Allocated block = 2^ceil(log2(Request))\nBuddy address = BlockAddr XOR BlockSize\nExample (256 KB pool, req 21 KB): 256 -> 128 -> 64 -> 32 KB allocated (11 KB internal frag)',
    examTakeaway:
      'Two free blocks of the same size can ONLY coalesce if they are true buddy siblings from the same parent split—merely being physically adjacent is NOT sufficient.',
  },

  97: {
    lecNumber: 97,
    headline: 'Hard Disk Drive Geometry & Disk Access Latency',
    summary:
      'Introduces the physical architecture of magnetic Hard Disk Drives—spinning platters, dual surfaces, concentric tracks, sectors, cylinders, and moving read/write heads. Derives raw capacity and breaks total disk access time into seek time, average rotational latency, and transfer time.',
    diagramKind: 'hdd-geometry-seek',
    diagramCaption:
      'Multi-platter HDD cutaway showing aligned cylinder tracks, sector wedges, actuator arm seek motion, and spinning rotational latency.',
    diagramHighlights: [
      'Platters, Surfaces & Cylinders',
      'Seek Time (Arm Move)',
      'Avg Rotational = 1/(2·RPS)',
      'Transfer = Bytes / Rate',
    ],
    keyConcepts: [
      {
        title: 'Physical HDD Geometry',
        detail:
          'Multiple platters share a common spindle; each recording surface holds concentric tracks split into fixed-size sectors, and all tracks at the same radius across surfaces form one cylinder.',
      },
      {
        title: 'Seek Time Dominance',
        detail:
          'Moving the mechanical actuator arm radially to the target cylinder is the slowest component (typically 3–10 ms), which is why OS disk schedulers optimize cylinder ordering.',
      },
      {
        title: 'Average Rotational Latency',
        detail:
          'Once on the target track, the desired sector takes on average half a full platter revolution to rotate under the head: t_rot_avg = 1 / (2 × RPS) = 30 / RPM seconds.',
      },
      {
        title: 'Data Transfer Time',
        detail:
          'Time to stream the requested bytes past the head once aligned: Transfer Rate = Bytes_per_Track × RPS, so t_transfer = Requested_Bytes / Transfer_Rate.',
      },
    ],
    formulaOrTrace:
      'Capacity = Surfaces * Tracks_per_Surface * Sectors_per_Track * Bytes_per_Sector\nAvg Rot Latency = (1 / 2) * (60 / RPM) sec = 30,000 / RPM ms\nTotal Disk Time = Seek_Time + Avg_Rotational_Latency + Transfer_Time',
    examTakeaway:
      'A cylinder spans ALL surfaces simultaneously at a fixed arm position—reading consecutive tracks within the same cylinder incurs ZERO extra seek time.',
  },

  98: {
    lecNumber: 98,
    headline: 'GATE Solved Example 1: HDD Capacity & Rotational Latency',
    summary:
      'Works step by step through a GATE hard-disk geometry problem computing raw unformatted capacity from platter/surface/track/sector dimensions, converting RPM into millisecond average rotational delay, and computing sector transfer timing cleanly.',
    diagramKind: 'hdd-geometry-seek',
    diagramCaption:
      'Geometry-to-timing pipeline converting platter dimensions into capacity bytes and spindle RPM into millisecond half-rotation delay.',
    diagramHighlights: [
      '2 Surfaces per Platter',
      'RPS = RPM / 60',
      'Half-Rotation Factor 1/2',
      'Consistent ms Units',
    ],
    keyConcepts: [
      {
        title: 'Platters vs Recording Surfaces',
        detail:
          'Each double-sided platter contributes 2 surfaces unless the problem explicitly states single-sided platters or reserved servo surfaces—always check surface count first.',
      },
      {
        title: 'RPM to Millisecond Rotational Delay',
        detail:
          'One full rotation takes 60,000 / RPM ms; average rotational latency is half of that: 30,000 / RPM ms (e.g., 6,000 RPM -> 10 ms full rotation -> 5 ms average).',
      },
      {
        title: 'Single-Sector Transfer Shortcut',
        detail:
          'If a track holds S sectors, transferring 1 sector takes exactly (1 / S) of one full rotation time—no intermediate bandwidth step needed.',
      },
    ],
    formulaOrTrace:
      'Full rotation = 60,000 / RPM ms   |   Avg rot latency = 30,000 / RPM ms\n1-sector transfer = Full_rotation / Sectors_per_Track\nExample (6000 RPM, 500 sect/track): Full = 10 ms, Avg rot = 5 ms, 1-sect xfer = 0.02 ms',
    examTakeaway:
      'Check carefully whether a GATE prompt specifies "platters" (multiply by 2 for surfaces) or already specifies "surfaces"—that single factor of 2 is the #1 capacity trap.',
  },

  99: {
    lecNumber: 99,
    headline: 'GATE Solved Example 2: Sustained Transfer Rate & Block Read Time',
    summary:
      'Solves a second GATE hard-disk numerical deriving sustained data transfer bandwidth directly from track byte density and rotational speed, then summing seek, average rotation, and multi-sector block transfer time in uniform units.',
    diagramKind: 'hdd-geometry-seek',
    diagramCaption:
      'Track-capacity and rotational-speed relationship yielding peak transfer rate and total latency for reading a multi-sector block.',
    diagramHighlights: [
      'Rate = TrackBytes × RPS',
      'Block Transfer Time',
      'Decimal vs Binary Units',
      'Total Read Latency',
    ],
    keyConcepts: [
      {
        title: 'Sustained Transfer Rate Derivation',
        detail:
          'In one full revolution (1 / RPS seconds), one entire track sweeps past the read/write head; therefore Transfer_Rate = Sectors_per_Track × Bytes_per_Sector × RPS.',
      },
      {
        title: 'Multi-Sector Contiguous Block Read',
        detail:
          'Reading a contiguous K-byte block on a single track pays ONE seek + ONE average rotational latency + (K / Transfer_Rate); reading K random blocks pays seek + rotation K times.',
      },
      {
        title: 'Binary (KiB/MiB) vs Decimal (KB/MB) Care',
        detail:
          'Verify whether sector sizes use 512 B / 1024 B (powers of 2) while transfer rates use MB/s (10^6 vs 2^20) according to the problem’s given constants.',
      },
    ],
    formulaOrTrace:
      'Track_Size = Sectors_per_Track * Bytes_per_Sector\nTransfer_Rate (B/s) = Track_Size * (RPM / 60)\nTotal Block Read = Seek + (30,000 / RPM) + (Block_Bytes / Transfer_Rate) * 1000 ms',
    examTakeaway:
      'For contiguous multi-sector reads on the same track, add seek and rotational latency ONCE—only multiply them by N when reading N randomly scattered blocks.',
  },

  100: {
    lecNumber: 100,
    headline: 'FCFS Disk Scheduling',
    summary:
      'Introduces First-Come First-Served (FCFS) disk scheduling, which processes cylinder requests strictly in arrival order. Traces total arm movement on a concrete request queue to show its complete fairness alongside severe zig-zag seek inefficiency.',
    diagramKind: 'disk-scheduling-trajectory',
    diagramCaption:
      'Head-movement trajectory of FCFS traversing cylinders strictly in queue arrival order, exposing costly back-and-forth arm swings.',
    diagramHighlights: [
      'Strict Arrival Order',
      'Zero Starvation',
      'Wild Zig-Zag Seeks',
      'sum(|c_next - c_curr|)',
    ],
    keyConcepts: [
      {
        title: 'Zero-Overhead Scheduling Policy',
        detail:
          'Serves pending I/O requests in exact FIFO queue order without reordering or inspecting cylinder proximity.',
      },
      {
        title: 'Exact Head Movement Calculation',
        detail:
          'Starts at initial head position h_0 and sums absolute cylinder deltas |h_{i+1} - h_i| across every consecutive request in the queue.',
      },
      {
        title: 'Fairness vs Seek Performance',
        detail:
          'Every request is guaranteed finite wait time (starvation-free), yet random arrivals bounce the head repeatedly across the platter, inflating average seek latency.',
      },
    ],
    formulaOrTrace:
      'Total Head Movement = sum_{i=0..n-1} |r_{i+1} - r_i|   (with r_0 = initial head)\nExample (head=53, queue=[98,183,37,122,14,124,65,67]):\n|98-53|+|183-98|+|37-183|+|122-37|+|14-122|+|124-14|+|65-124|+|67-65| = 640 cylinders',
    examTakeaway:
      'Never forget the very first hop from the initial head position to the first queued request—omitting |r_1 - head_0| is the most frequent FCFS calculation slip.',
  },

  101: {
    lecNumber: 101,
    headline: 'SCAN (Elevator) Disk Scheduling',
    summary:
      'Explains SCAN (elevator) disk scheduling, where the disk arm sweeps monotonically in its initial direction servicing requests all the way to the disk boundary (0 or MaxCyl) before reversing direction. Derives the two-endpoint shortcut for total head movement.',
    diagramKind: 'disk-scheduling-trajectory',
    diagramCaption:
      'Monotonic elevator sweep of the disk arm to the platter boundary and reversal sweep servicing remaining cylinders with minimal backtracking.',
    diagramHighlights: [
      'Elevator Monotonic Sweep',
      'Touches Boundary 0 / Max',
      'Zero Starvation',
      '2-Endpoint Shortcut',
    ],
    keyConcepts: [
      {
        title: 'Initial Arm Direction Matters',
        detail:
          'SCAN moves strictly along its starting direction (toward 0 or toward MaxCyl), servicing every pending request encountered along the way.',
      },
      {
        title: 'Mandatory Boundary Visit (SCAN vs LOOK)',
        detail:
          'Classic SCAN continues all the way to physical cylinder 0 (or MaxCyl) even if no request sits on that edge before reversing; LOOK reverses at the last request instead.',
      },
      {
        title: 'Fast Endpoint Movement Formula',
        detail:
          'Instead of summing every hop individually, moving down to 0 then up to max_req moves exactly head + max_req cylinders (or (MaxCyl - head) + (MaxCyl - min_req) when going up first).',
      },
    ],
    formulaOrTrace:
      'Toward 0 first:      Total = (head - 0) + (max_req - 0) = head + max_req\nToward MaxCyl first: Total = (MaxCyl - head) + (MaxCyl - min_req)\n(If all requests lie on one side of head, no reversal sweep occurs!)',
    examTakeaway:
      'Always check if there are ANY requests on the reverse side before adding the boundary-to-end distance—and distinguish SCAN (hits 0/MaxCyl) from LOOK (turns around at the outermost request).',
  },

  102: {
    lecNumber: 102,
    headline: 'GATE Solved Example: Shortest Seek Time First (SSTF)',
    summary:
      'Traces Shortest Seek Time First (SSTF) disk scheduling on a GATE problem by greedily selecting the pending cylinder closest to the current head position at every step. Analyzes its steep seek-distance reduction versus FCFS alongside edge-cylinder starvation risk.',
    diagramKind: 'disk-scheduling-trajectory',
    diagramCaption:
      'Greedy nearest-cylinder head trajectory under SSTF showing dramatic seek savings over FCFS and potential starvation of far edge tracks.',
    diagramHighlights: [
      'Greedy Nearest Pending',
      'Low Total Seek Distance',
      'Not Always Optimal',
      'Edge-Track Starvation',
    ],
    keyConcepts: [
      {
        title: 'Greedy Minimum-Distance Step',
        detail:
          'At current cylinder c, SSTF picks the unserviced request r minimizing |r - c|, updates c = r, and repeats until the queue is empty.',
      },
      {
        title: 'Sharp Improvement Over FCFS',
        detail:
          'Clustering nearby requests eliminates cross-platter zig-zags, often cutting total cylinder travel by 50–65% compared to FCFS on typical queues.',
      },
      {
        title: 'Starvation & Sub-Optimality',
        detail:
          'Like SJF in CPU scheduling, a steady stream of nearby arrivals can starve distant edge requests indefinitely; moreover, greedy local choices are not guaranteed to be globally optimal.',
      },
    ],
    formulaOrTrace:
      'At each step: next = argmin_{r in Pending} |r - current_head|\nExample (head=53, queue=[98,183,37,122,14,124,65,67]):\nOrder: 53 -> 65 -> 67 -> 37 -> 14 -> 98 -> 122 -> 124 -> 183   (Total = 236 vs 640 FCFS)',
    examTakeaway:
      'SSTF is greedy, NOT globally optimal—and always verify whether a newly serviced cluster exposes a closer request on the opposite side before blindly continuing in one direction.',
  },

  103: {
    lecNumber: 103,
    headline: 'GATE Solved Example 1: SSTF vs FCFS Head-Movement Comparison',
    summary:
      'Compares SSTF and FCFS head-to-head on an identical GATE cylinder queue, computing exact total head-movement deltas, handling equidistant cylinder ties cleanly, and converting traversed cylinders into total seek time in milliseconds.',
    diagramKind: 'disk-scheduling-trajectory',
    diagramCaption:
      'Overlaid FCFS and SSTF cylinder trajectories on the same queue illustrating exact cylinder-count savings and millisecond seek-time reduction.',
    diagramHighlights: [
      'Direct FCFS vs SSTF Delta',
      'Equidistant Tie Handling',
      'Per-Cylinder Seek Time',
      'Directional Reversal Check',
    ],
    keyConcepts: [
      {
        title: 'Computing Exact Seek-Time Savings',
        detail:
          'Multiply total cylinders traversed under each algorithm by the given per-cylinder seek rate (ms/cylinder), or take Delta_Cylinders × Seek_per_Cyl directly for time saved.',
      },
      {
        title: 'Equidistant Cylinder Tie-Breaking',
        detail:
          'If two pending cylinders sit equally far from the head (|r1 - c| == |r2 - c|), follow the problem’s tie-break rule (typically continuing current arm direction or FCFS order) and note whether both give identical totals.',
      },
      {
        title: 'Segmented Monotonic Shortcut for SSTF',
        detail:
          'Whenever SSTF sweeps uninterrupted across a block of cylinders without reversing, compute the whole segment as |end - start| to avoid arithmetic addition errors.',
      },
    ],
    formulaOrTrace:
      'Seek_Time = Total_Cylinders * Time_per_Cylinder\nTime_Saved = (Cylinders_FCFS - Cylinders_SSTF) * Time_per_Cylinder\nTip: Sum monotonic segments |end - start| instead of every small hop to prevent slips.',
    examTakeaway:
      'On GATE numericals asking for "additional seek time" or "time saved", subtract total cylinders FIRST, then multiply once by ms/cylinder to avoid rounding drift.',
  },

  104: {
    lecNumber: 104,
    headline: 'C-SCAN (Circular SCAN) Disk Scheduling',
    summary:
      'Explains Circular SCAN (C-SCAN) disk scheduling, which treats disk cylinders as a circular ring—servicing requests exclusively in one sweep direction up to the disk end, wrapping directly back to cylinder 0, and resuming forward for uniform wait times.',
    diagramKind: 'disk-scheduling-trajectory',
    diagramCaption:
      'One-way circular sweep from head to MaxCyl, rapid wrap-around to cylinder 0 without servicing on return, and final forward pass for uniform wait times.',
    diagramHighlights: [
      'Unidirectional Service',
      'Circular Wrap MaxCyl -> 0',
      'Uniform Wait Time',
      'Return-Sweep Convention',
    ],
    keyConcepts: [
      {
        title: 'Fixing SCAN’s Edge-Track Bias',
        detail:
          'In standard SCAN, cylinders right behind a turning head get revisited almost immediately while far-edge cylinders wait nearly two full sweeps; C-SCAN makes waiting times uniform across all cylinders.',
      },
      {
        title: 'One-Way Sweep & Return Jump',
        detail:
          'Moving upward, C-SCAN serves requests up to MaxCyl, jumps back to cylinder 0 without servicing on the return trip, and sweeps upward again to the last remaining request below the starting head.',
      },
      {
        title: 'Return-Jump Distance Convention in Exams',
        detail:
          'Standard Silberschatz/GATE convention COUNTS the full wrap-around jump |MaxCyl - 0| in total head movement (unless an exam question explicitly excludes the return jump).',
      },
    ],
    formulaOrTrace:
      'Upward C-SCAN (0 .. MaxCyl, counting wrap jump):\n  Total = (MaxCyl - head) + (MaxCyl - 0) + (max_req_below_head - 0)\n(If no requests exist below head, stop at highest request / MaxCyl with no wrap needed.)',
    examTakeaway:
      'Watch C-SCAN vs C-LOOK carefully: C-SCAN hits BOTH disk endpoints (MaxCyl AND 0) on the wrap-around, whereas C-LOOK jumps directly from the highest request to the lowest request.',
  },

  105: {
    lecNumber: 105,
    headline: 'Introduction to Files, Attributes & Directories',
    summary:
      'Introduces the OS file abstraction—a named collection of related information mapped onto non-volatile secondary storage—along with standard file attributes and the role of directories in separating user-friendly names from persistent file metadata.',
    diagramKind: 'directory-structures',
    diagramCaption:
      'Logical separation between directory filename entries, file control block (FCB) attributes, and underlying physical disk blocks.',
    diagramHighlights: [
      'Logical File Abstraction',
      'Standard File Attributes',
      'File Control Block (FCB)',
      'Name-to-Metadata Mapping',
    ],
    keyConcepts: [
      {
        title: 'File Abstraction Over Raw Blocks',
        detail:
          'Hides physical platter cylinders, sectors, and block fragmentation behind a clean named logical unit of bytes, records, or structured trees.',
      },
      {
        title: 'Core File Attributes',
        detail:
          'Every file maintains metadata in its File Control Block / inode: name, unique identifier, type, storage location, size, protection/permissions, and creation/modification timestamps.',
      },
      {
        title: 'Directory as Symbol Table',
        detail:
          'Directories translate human-readable filenames into internal file identifiers (like inode numbers), decoupling naming and path hierarchy from physical block allocation.',
      },
    ],
    formulaOrTrace:
      'Lookup path: Filename (Directory Entry)  -->  File ID / FCB (Attributes + Block Pointers)  -->  Physical Disk Blocks',
    examTakeaway:
      'In UNIX-like systems, the filename lives inside the DIRECTORY entry—not inside the inode—which is exactly why a single file can have multiple hard-link names pointing to one inode.',
  },

  106: {
    lecNumber: 106,
    headline: 'File Operations, Open-File Tables & Access Methods',
    summary:
      'Covers fundamental OS file operations (create, open, read, write, seek, delete, truncate), explains the two-tier per-process and system-wide open-file tables, and contrasts sequential, direct (random), and indexed file access methods.',
    diagramKind: 'directory-structures',
    diagramCaption:
      'Two-level open-file table architecture (per-process offsets -> system-wide FCB cache) paired with sequential, direct, and indexed access paths.',
    diagramHighlights: [
      'Per-Process File Offset',
      'System-Wide Open Table',
      'Sequential vs Direct Access',
      'Indexed Key Lookup',
    ],
    keyConcepts: [
      {
        title: 'Why open() Precedes read()/write()',
        detail:
          'open() traverses the directory path once and caches the file’s metadata in memory, returning a fast handle/file descriptor so subsequent reads and writes skip disk directory searches.',
      },
      {
        title: 'Per-Process vs System-Wide Open Tables',
        detail:
          'The per-process table tracks each process’s independent current read/write offset and access mode; the system-wide table stores process-independent data (disk location, size, and total open count).',
      },
      {
        title: 'Sequential vs Direct (Random) Access',
        detail:
          'Sequential access advances a file pointer record by record (tape model); direct access jumps in O(1) to any logical block n via seek/relative block numbering.',
      },
      {
        title: 'Indexed File Access',
        detail:
          'Builds an auxiliary key-to-pointer index over a direct-access file (and multi-level index for huge files), enabling fast search by record key before jumping straight to the data block.',
      },
    ],
    formulaOrTrace:
      'Process FD -> Per-Process Table (current_offset, mode) -> System-Wide Table (FCB, open_count) -> Disk Blocks\nDelete file safely ONLY when link_count == 0 AND open_count == 0',
    examTakeaway:
      'Current file-position pointer belongs in the PER-PROCESS open-file table (so two processes reading the same file keep independent cursors), while file size and open-reference count live in the SYSTEM-WIDE table.',
  },

  107: {
    lecNumber: 107,
    headline: 'Directory Structures: Tree, Acyclic & General Graphs',
    summary:
      'Traces directory namespace evolution from flat single-level and two-level directories to hierarchical trees, acyclic-graph directories enabling file sharing via links, and general graphs with cycles. Examines dangling pointers and garbage collection tradeoffs.',
    diagramKind: 'directory-structures',
    diagramCaption:
      'Evolution of directory topologies from single-level and tree hierarchies to acyclic shared links and cycle-prone general graphs.',
    diagramHighlights: [
      'Single / Two-Level Limits',
      'Tree & Path Resolution',
      'Hard vs Symbolic Links',
      'Dangling Pointers & Cycles',
    ],
    keyConcepts: [
      {
        title: 'Single-Level & Two-Level Directories',
        detail:
          'Single-level puts all files in one shared namespace (naming collisions across users); two-level gives each user a private UFD under an MFD, solving collisions but blocking grouping and sharing.',
      },
      {
        title: 'Tree-Structured Directories',
        detail:
          'Allows nested subdirectories and cleanly separates absolute paths (from root /) from relative paths (from current working directory), yet disallows sharing a single file in two places.',
      },
      {
        title: 'Acyclic-Graph Directories & Links',
        detail:
          'Supports shared files/subdirectories via hard links (shared inode + reference count) or symbolic links (pathname pointer); removing a symlink target leaves a dangling pointer, while hard links delete blocks only when ref_count hits 0.',
      },
      {
        title: 'General-Graph Cycles & Garbage Collection',
        detail:
          'Allowing directory cycles risks infinite search loops and non-zero reference counts on unreachable islands—requiring cycle-detection on link creation or mark-and-sweep garbage collection.',
      },
    ],
    formulaOrTrace:
      'Hard Link:     DirEntry -> same Inode (ref_count++), cannot span filesystems, no dangling ptr\nSymbolic Link: DirEntry -> Pathname string, can cross filesystems, may dangle if target deleted',
    examTakeaway:
      'Acyclic graphs prevent self-referencing reference-count leaks; that is why UNIX/Linux forbids regular users from creating hard links to directories (allowing only symbolic links to directories instead).',
  },

  108: {
    lecNumber: 108,
    headline: 'Directory Implementation: Linear List vs Hash Table',
    summary:
      'Compares the two foundational on-disk directory data structures—linear lists and hash tables—across creation simplicity, filename lookup complexity, sorting overhead, and fixed-size collision management.',
    diagramKind: 'directory-structures',
    diagramCaption:
      'Side-by-side comparison of O(n) sequential linear directory entry scans versus O(1) hash-bucket filename lookups with collision chaining.',
    diagramHighlights: [
      'Linear List O(n) Search',
      'Duplicate-Check Overhead',
      'Hash Table O(1) Lookup',
      'Collision Chaining & B-Trees',
    ],
    keyConcepts: [
      {
        title: 'Linear List Simplicity vs Search Bottleneck',
        detail:
          'Stores <filename, pointer> pairs sequentially; simple to implement, yet every lookup—and every create() duplicate check—requires an O(n) linear scan that stalls large folders.',
      },
      {
        title: 'Linear Optimizations',
        detail:
          'Caching recent directory entries in RAM speeds repeat accesses, while keeping the list sorted (or using a B-tree) enables O(log n) lookup at higher insertion/reordering cost.',
      },
      {
        title: 'Hash-Table Directories',
        detail:
          'Computes h(filename) to jump directly to the target entry in O(1) average time, dramatically accelerating lookups in large directories.',
      },
      {
        title: 'Fixed-Size & Collision Tradeoffs',
        detail:
          'Hash tables depend on table size and hash quality, requiring chained-overflow buckets (linked lists per slot) to resolve filename collisions cleanly as directories grow.',
      },
    ],
    formulaOrTrace:
      'Linear List:  Search = O(n),  Create = O(n) [must verify name is unique],  Delete = O(n)\nHash Table:   Search = O(1) avg [O(n) worst-case chain],  Fixed-bucket resize overhead',
    examTakeaway:
      'Even file CREATION in an unsorted linear-list directory is O(n)—not O(1)—because the OS must scan the entire directory first to ensure no file with that name already exists.',
  },

  109: {
    lecNumber: 109,
    headline: 'Contiguous Disk Block Allocation',
    summary:
      'Explains contiguous file allocation, which stores every file in a single consecutive run of disk blocks identified simply by (start_block, length). Highlights optimal sequential and O(1) random access alongside severe external fragmentation and dynamic file-growth limitations.',
    diagramKind: 'file-allocation-methods',
    diagramCaption:
      'Directory entry storing (start, length) mapping directly to consecutive disk blocks, contrasting O(1) random access with growth-blocking external fragmentation.',
    diagramHighlights: [
      '(Start, Length) Entry',
      'O(1) Direct Block Calc',
      'Minimal Disk Seeks',
      'External Frag & Extents',
    ],
    keyConcepts: [
      {
        title: 'Minimal Metadata & Fast Access',
        detail:
          'Directory stores only start block b and length L; accessing logical block i computes physical block (b + i) in O(1) for direct access and needs almost zero head movement for sequential scans.',
      },
      {
        title: 'External Fragmentation',
        detail:
          'Repeated file creation and deletion carve disk space into scattered holes (requiring First/Best Fit allocation), eventually forcing expensive offline disk compaction.',
      },
      {
        title: 'File Growth Bottleneck',
        detail:
          'Appending to a file fails whenever the immediately adjacent block (b + L) is occupied by another file, forcing either over-allocation up front or copying the entire file to a larger hole.',
      },
      {
        title: 'Extent-Based Hybrid Fix',
        detail:
          'Modern filesystems (ext4, XFS) allocate large contiguous chunks called extents and link additional extents only when a file grows, blending contiguous speed with flexible growth.',
      },
    ],
    formulaOrTrace:
      'Physical block for logical block i = start_block + i   (valid iff 0 <= i < length)\nRandom access disk reads = 1   |   Sequential seek overhead = minimal',
    examTakeaway:
      'Contiguous allocation delivers the fastest possible sequential AND direct access (just 1 disk I/O per random block), but fails poorly for files whose final size is unknown at creation time.',
  },

  110: {
    lecNumber: 110,
    headline: 'Linked Allocation & File Allocation Table (FAT)',
    summary:
      'Covers linked disk block allocation—where each block carries a pointer to the next block to eliminate external fragmentation—and explains how the File Allocation Table (FAT) extracts all block pointers into one cacheable table to restore fast random access.',
    diagramKind: 'file-allocation-methods',
    diagramCaption:
      'Scattered disk blocks chained via next-block pointers versus a centralized FAT table indexed by block number enabling RAM-speed chain traversal.',
    diagramHighlights: [
      'Zero External Fragmentation',
      'O(n) Random Disk Seeks',
      'Pointer Overhead & Fragility',
      'Cached FAT Random Access',
    ],
    keyConcepts: [
      {
        title: 'Pure Linked Allocation',
        detail:
          'Directory holds only start (and optional end) block pointers; any free disk block can extend any file seamlessly with zero external fragmentation and effortless dynamic growth.',
      },
      {
        title: 'Random Access & Reliability Drawbacks',
        detail:
          'Reaching the i-th block requires traversing i - 1 disk reads sequentially (O(n) seeks), pointers consume bytes inside each block (breaking power-of-2 payload alignment), and a single corrupt pointer breaks the chain.',
      },
      {
        title: 'File Allocation Table (FAT) Architecture',
        detail:
          'Moves all next-block pointers out of data blocks into a dedicated table at the start of the volume with one entry per disk block (indexed by block number, terminated by EOF).',
      },
      {
        title: 'Why FAT Accelerates Random Access',
        detail:
          'Because the FAT is cached in RAM, walking a file’s block chain to find the i-th block happens at memory speed with zero intermediate disk seeks before issuing 1 disk read for the target data block.',
      },
    ],
    formulaOrTrace:
      'Pure Linked: usable bytes/block = Block_Size - Ptr_Size;  random read of block k = k disk I/Os\nFAT:         100% block payload usable;  walk FAT[b] in RAM -> 1 disk I/O for target block\nFAT Size   = Total_Disk_Blocks * Entry_Size_Bytes',
    examTakeaway:
      'Pure linked allocation does NOT support efficient direct/random access, whereas FAT IS a linked-allocation variant that achieves fast random access solely because the pointer table can be cached in RAM.',
  },

  111: {
    lecNumber: 111,
    headline: 'Indexed Allocation & Multi-Level UNIX Inode Trees',
    summary:
      'Explains indexed file allocation, which collects all data-block pointers of a file into a dedicated index block to combine O(1) direct access with zero external fragmentation. Scales index capacity to gigabyte/terabyte files via linked, two-level, and combined UNIX inode pointer trees.',
    diagramKind: 'file-allocation-methods',
    diagramCaption:
      'Per-file index block and combined UNIX inode pointer hierarchy (direct, single-, double-, and triple-indirect blocks) mapping massive files without external fragmentation.',
    diagramHighlights: [
      'Per-File Index Block',
      'O(1) Direct Access',
      'Zero External Frag',
      'UNIX Direct + Indirect Inode',
    ],
    keyConcepts: [
      {
        title: 'Single-Level Indexed Allocation',
        detail:
          'Each file owns an index block whose i-th entry points directly to its i-th data block—delivering O(1) random access and zero external fragmentation, though tiny files waste an entire index block.',
      },
      {
        title: 'Pointers per Index Block (P)',
        detail:
          'For block size B and block-pointer size p, one index block stores P = floor(B / p) pointers, capping single-level file size at P × B bytes.',
      },
      {
        title: 'Scaling Beyond One Index Block',
        detail:
          'Large files expand using linked index blocks, multi-level index trees (P^2, P^3 data blocks), or the combined UNIX inode scheme.',
      },
      {
        title: 'Combined UNIX Inode Calculation',
        detail:
          'Combines D direct pointers (instant 1-I/O access for small files) with single-indirect (P), double-indirect (P^2), and triple-indirect (P^3) pointers to support huge files seamlessly.',
      },
    ],
    formulaOrTrace:
      'Pointers per block: P = floor(Block_Size / Pointer_Size)\nMax File Size (UNIX inode) = (D + P + P^2 + P^3) * Block_Size\nExample (B=4KB, p=4B => P=1024, D=12): Max = (12 + 2^10 + 2^20 + 2^30) * 4 KB approx 4 TB',
    examTakeaway:
      'In GATE inode numericals, compute P = floor(Block_Size / Pointer_Size) first—and remember that reading a block via a double-indirect pointer costs 3 disk I/Os (2 index reads + 1 data read) if nothing is cached.',
  },
};
