import type { LectureCheckQuestion } from '../types/os';

export const LECTURE_QUIZZES_PART_2: Record<number, LectureCheckQuestion[]> = {
  // ── Lec 38 · OS25 - Introduction to Threads ────────────────────────────────
  38: [
    {
      id: 'lq-38-1',
      lecNumber: 38,
      question: "Which set of resources is kept strictly private to each individual thread within a multithreaded process?",
      options: [
        "Program counter (PC), CPU register set, and per-thread stack",
        "Code section, global data section, and open file descriptors",
        "Heap memory, open files, and signal handlers",
        "Code section, heap memory, and Thread Control Block (TCB)",
      ],
      correctIndex: 0,
      explanation: "Peer threads share the process code, data, heap, and open files, while each thread maintains its own private stack, registers, and program counter so it can execute independently.",
    },
    {
      id: 'lq-38-2',
      lecNumber: 38,
      question: "Why is creating and context-switching between threads of the same process more economical than doing so for separate processes?",
      options: [
        "Threads bypass the CPU scheduler and execute without ever saving registers",
        "Threads always run in kernel mode and skip privilege checks",
        "Threads do not require a stack or Thread Control Block in memory",
        "Threads share the same address space and OS resources, avoiding page-table and memory duplication",
      ],
      correctIndex: 3,
      explanation: "Because peer threads share the parent address space, open files, and data segments, thread creation and context switching avoid duplicating memory structures and flushing address-space mappings.",
    },
    {
      id: 'lq-38-3',
      lecNumber: 38,
      question: "Which of the following correctly lists the four primary benefits of multithreaded programming?",
      options: [
        "Process isolation, separate address spaces, static linking, and spooling",
        "Deadlock immunity, strict mutual exclusion, zero cache misses, and pagination",
        "Responsiveness, resource sharing, economy, and multicore scalability",
        "Compile-time binding, zero context switching, paging elimination, and compression",
      ],
      correctIndex: 2,
      explanation: "Multithreading improves user responsiveness during blocking operations, enables lightweight resource sharing, reduces creation/switching cost (economy), and scales execution across multiple CPU cores.",
    },
  ],

  // ── Lec 39 · OS26 - Multithreading Models | User Threads | Kernel Threads ─
  39: [
    {
      id: 'lq-39-1',
      lecNumber: 39,
      question: "What is the primary drawback of the Many-to-One multithreading model when one user thread issues a blocking system call?",
      options: [
        "The entire process blocks because the kernel sees only a single schedulable kernel thread",
        "The kernel automatically spawns a new kernel thread to take over the remaining user threads",
        "Only the calling thread blocks while all sibling user threads run in parallel across cores",
        "The user-level thread library immediately terminates all other threads in the process",
      ],
      correctIndex: 0,
      explanation: "In the Many-to-One model, all user threads map to one kernel thread, so a single blocking syscall suspends the entire process and prevents true multicore parallelism.",
    },
    {
      id: 'lq-39-2',
      lecNumber: 39,
      question: "Which trade-off characterizes the One-to-One multithreading model used by Linux and Windows?",
      options: [
        "Zero kernel overhead, but no ability to utilize multiple CPU cores",
        "Fixed restriction to at most two threads per process regardless of available RAM",
        "User-space thread switching without kernel awareness, blocking the whole process on I/O",
        "True multicore concurrency and non-blocking sibling execution, at the cost of kernel thread creation overhead",
      ],
      correctIndex: 3,
      explanation: "Mapping each user thread to its own kernel thread allows full SMP parallelism and lets sibling threads continue when one blocks, though creating a kernel thread per user thread adds kernel overhead.",
    },
    {
      id: 'lq-39-3',
      lecNumber: 39,
      question: "How does the Many-to-Many multithreading model improve upon both Many-to-One and One-to-One?",
      options: [
        "It eliminates the need for thread stacks by merging all threads into one execution context",
        "It maps multiple kernel threads onto a single user thread to speed up serial loops",
        "It multiplexes many user threads onto a smaller or equal pool of kernel threads, combining concurrency with bounded kernel overhead",
        "It forbids blocking system calls inside user-space libraries",
      ],
      correctIndex: 2,
      explanation: "Many-to-Many lets developers create as many user threads as needed while multiplexing them across an OS-managed pool of kernel threads for multicore execution without unbounded kernel-thread overhead.",
    },
  ],

  // ── Lec 40 · OS27 - Synchronization | Race Condition | Critical Section ───
  40: [
    {
      id: 'lq-40-1',
      lecNumber: 40,
      question: "In the unsynchronized Producer-Consumer counter example, `count` starts at `5`. Producer executes `count++` and Consumer executes `count--` concurrently using separate load, add/sub, and store steps. Which set contains ALL possible final values of `count`?",
      options: [
        "{5} only",
        "{4, 5} only",
        "{4, 5, 6}",
        "{3, 4, 5, 6}",
      ],
      correctIndex: 2,
      explanation: "Depending on how the register load, increment/decrement, and store instructions interleave, the last store to complete can write 4 (consumer overwrites producer), 6 (producer overwrites consumer), or 5 (serialized).",
    },
    {
      id: 'lq-40-2',
      lecNumber: 40,
      question: "What does the Progress requirement of the Critical-Section Problem formally guarantee?",
      options: [
        "If no process is in its critical section and some wish to enter, only processes not in their remainder section participate in deciding who enters next, and this decision cannot be postponed indefinitely",
        "Every process must execute its critical section in strict round-robin order",
        "At least two processes can enter the critical section simultaneously when CPU utilization drops",
        "A process executing inside its critical section can never be preempted by the OS timer",
      ],
      correctIndex: 0,
      explanation: "Progress ensures the system does not stall when the critical section is free: a process idling in its remainder section cannot block an interested process from entering.",
    },
    {
      id: 'lq-40-3',
      lecNumber: 40,
      question: "Which Critical-Section correctness criterion prevents indefinite postponement (starvation) of a process waiting to enter?",
      options: [
        "Mutual Exclusion",
        "Remainder Section Isolation",
        "Strict Alternation",
        "Bounded Waiting",
      ],
      correctIndex: 3,
      explanation: "Bounded Waiting places a finite upper bound on how many times other processes may enter their critical sections after a process has made a request to enter and before that request is granted.",
    },
  ],

  // ── Lec 41 · OS27a - Solved Example 1 | Critical Section | GATE ────────────
  41: [
    {
      id: 'lq-41-1',
      lecNumber: 41,
      question: "Consider the following two-process strict-alternation protocol (shared `turn` initialized to `0`). Which Critical-Section requirements does it satisfy?",
      codeBlock: "// Process Pi (j = 1 - i)\nwhile (turn != i);\n/* Critical Section */\nturn = j;\n/* Remainder Section */",
      options: [
        "Mutual Exclusion and Bounded Waiting, but NOT Progress",
        "Mutual Exclusion, Progress, and Bounded Waiting",
        "Progress and Bounded Waiting, but NOT Mutual Exclusion",
        "None of the three requirements",
      ],
      correctIndex: 0,
      explanation: "Only one process matches `turn` at a time (Mutual Exclusion) and turns alternate cleanly (Bounded Waiting), but if `P0` stays in its remainder section while `turn == 0`, `P1` is blocked forever—violating Progress.",
    },
    {
      id: 'lq-41-2',
      lecNumber: 41,
      question: "Evaluate this simple software lock snippet (shared `lock = 0`, non-atomic operations). Which failure occurs under adversarial preemptive scheduling?",
      codeBlock: "while (lock != 0);\nlock = 1;\n/* Critical Section */\nlock = 0;",
      options: [
        "All three critical-section properties are guaranteed on single-core CPUs",
        "Mutual Exclusion holds, but Bounded Waiting is the only property violated",
        "Both processes immediately deadlock before entering the while loop",
        "Mutual Exclusion is violated because two processes can both read `lock == 0` before either sets `lock = 1`",
      ],
      correctIndex: 3,
      explanation: "If Process 1 passes `while (lock != 0)` and is preempted before executing `lock = 1`, Process 2 also observes `lock == 0` and enters the critical section concurrently, breaking Mutual Exclusion.",
    },
    {
      id: 'lq-41-3',
      lecNumber: 41,
      question: "When auditing a proposed entry/exit snippet in an exam, if Process `P0` is sitting indefinitely in its remainder section and Process `P1` wants to enter the critical section repeatedly but gets blocked on its second attempt, which property has failed?",
      options: [
        "Mutual Exclusion",
        "Progress",
        "Atomicity of the exit section",
        "Register preservation",
      ],
      correctIndex: 1,
      explanation: "Blocking an interested process because another process is inactive in its remainder section is the hallmark violation of the Progress requirement.",
    },
  ],

  // ── Lec 42 · OS27b - Solved Example 2 | Critical Section | GATE ────────────
  42: [
    {
      id: 'lq-42-1',
      lecNumber: 42,
      question: "Analyze this shared-flag two-process synchronization snippet (`flag[0] = flag[1] = false` initially). What is its exact correctness profile?",
      codeBlock: "// Process Pi (j = 1 - i)\nflag[i] = true;\nwhile (flag[j]);\n/* Critical Section */\nflag[i] = false;",
      options: [
        "Satisfies Mutual Exclusion, but violates Progress due to deadlock when both set `flag` before checking `while`",
        "Violates Mutual Exclusion, but satisfies Progress",
        "Satisfies Mutual Exclusion, Progress, and Bounded Waiting",
        "Violates Mutual Exclusion only when `flag` is initialized to `true`",
      ],
      correctIndex: 0,
      explanation: "Neither process can enter while the other holds `flag == true` (Mutual Exclusion holds), but if `P0` sets `flag[0] = true` and `P1` sets `flag[1] = true` before either tests the `while` condition, both spin forever (deadlock / Progress violation).",
    },
    {
      id: 'lq-42-2',
      lecNumber: 42,
      question: "Suppose the two entry lines of the flag protocol are swapped as shown below (`flag[0] = flag[1] = false`). Which property breaks immediately?",
      codeBlock: "// Process Pi (j = 1 - i)\nwhile (flag[j]);\nflag[i] = true;\n/* Critical Section */\nflag[i] = false;",
      options: [
        "Only Bounded Waiting breaks; Mutual Exclusion still holds",
        "Progress fails whenever only one process wishes to enter",
        "Both processes immediately deadlock on the first line",
        "Mutual Exclusion breaks because both processes can pass `while (flag[j])` while both flags are `false`",
      ],
      correctIndex: 3,
      explanation: "If `P0` checks `while (flag[1])` (false) and is preempted before setting `flag[0] = true`, `P1` also sees `flag[0] == false`, sets `flag[1] = true`, and both enter the critical section together.",
    },
    {
      id: 'lq-42-3',
      lecNumber: 42,
      question: "Why is a two-process protocol that suffers from simultaneous-entry deadlock classified as violating Progress rather than Mutual Exclusion?",
      options: [
        "Because Mutual Exclusion applies only when three or more processes compete",
        "Because deadlock only affects processes running inside their remainder sections",
        "Because zero processes are inside the critical section (so Mutual Exclusion is not breached), yet interested processes are postponed indefinitely from entering",
        "Because Progress is strictly stronger than Mutual Exclusion and implies it",
      ],
      correctIndex: 2,
      explanation: "Mutual Exclusion merely requires at most one process in the CS (zero satisfies it), whereas Progress requires that some interested process eventually succeeds in entering when the CS is free.",
    },
  ],

  // ── Lec 43 · OS28 - Peterson's Solution | Critical Section ───────────────
  43: [
    {
      id: 'lq-43-1',
      lecNumber: 43,
      question: "In Peterson’s two-process solution, which entry-section code correctly guards Process `Pi` (where `j = 1 - i`)?",
      options: [
        "`flag[i] = true; turn = j; while (flag[j] && turn == j);`",
        "`turn = i; flag[i] = true; while (flag[j] && turn == i);`",
        "`flag[i] = true; turn = j; while (flag[j] || turn == j);`",
        "`while (flag[j] && turn == j); flag[i] = true; turn = j;`",
      ],
      correctIndex: 0,
      explanation: "In Peterson’s solution, `Pi` announces intent (`flag[i] = true`), politely yields priority (`turn = j`), and waits only while the peer both wants entry (`flag[j]`) and holds priority (`turn == j`).",
    },
    {
      id: 'lq-43-2',
      lecNumber: 43,
      question: "When both `P0` and `P1` execute Peterson’s entry section concurrently, why is it impossible for both to enter the critical section simultaneously?",
      options: [
        "Because `flag[0]` and `flag[1]` cannot both be `true` at the same time",
        "Because `while (flag[j] && turn == j)` always evaluates to `true` for `P1`",
        "Because the OS disables interrupts automatically whenever `flag[i]` is written",
        "Because the shared variable `turn` can hold only one final value (`0` or `1`), forcing whichever process wrote `turn` last to spin while the other enters",
      ],
      correctIndex: 3,
      explanation: "Both processes set their own `flag` to `true`, so the final value of `turn` breaks the tie: if `turn == 0`, `P1` spins and `P0` enters; if `turn == 1`, `P0` spins and `P1` enters.",
    },
    {
      id: 'lq-43-3',
      lecNumber: 43,
      question: "What happens in Peterson’s solution if a programmer swaps the first two statements of the entry section to `turn = j; flag[i] = true;`?",
      options: [
        "Nothing changes; all three critical-section properties still hold",
        "Mutual Exclusion breaks because a process preempted after `turn = j` has `flag[i] == false`, letting the peer enter and overwrite `turn = i`",
        "Only Bounded Waiting breaks while Mutual Exclusion and Progress remain intact",
        "Both processes immediately deadlock whenever only one process runs",
      ],
      correctIndex: 1,
      explanation: "If `P0` executes `turn = 1` and is preempted before `flag[0] = true`, `P1` sets `turn = 0`, sets `flag[1] = true`, sees `flag[0] == false` and enters; `P0` then sets `flag[0] = true`, sees `turn == 0` (not `1`), and also enters the CS.",
    },
  ],

  // ── Lec 44 · OS29 - Test and Set Instruction | Hardware Synchronization ──
  44: [
    {
      id: 'lq-44-1',
      lecNumber: 44,
      question: "What does the hardware atomic instruction `boolean test_and_set(boolean *target)` perform as a single indivisible step?",
      options: [
        "Reads the existing value of `*target`, sets `*target` to `true`, and returns the old value",
        "Sets `*target` to `false` and returns `true` only if `*target` was previously `false`",
        "Swaps two pointers in user space without modifying memory",
        "Blocks the calling thread in a kernel sleep queue whenever `*target` is `true`",
      ],
      correctIndex: 0,
      explanation: "`test_and_set` executes an atomic read-modify-write: it captures the old boolean value of `*target`, unconditionally writes `true` into `*target`, and returns the captured old value.",
    },
    {
      id: 'lq-44-2',
      lecNumber: 44,
      question: "Consider the basic Test-and-Set spinlock (`while (test_and_set(&lock)); /* CS */ lock = false;`). Which Critical-Section property is NOT guaranteed?",
      options: [
        "Mutual Exclusion",
        "Progress",
        "Hardware atomicity of lock acquisition",
        "Bounded Waiting",
      ],
      correctIndex: 3,
      explanation: "Basic Test-and-Set guarantees Mutual Exclusion and Progress, but when `lock` becomes `false`, any competing process may win the next `test_and_set`, so an unlucky waiting process can starve indefinitely.",
    },
    {
      id: 'lq-44-3',
      lecNumber: 44,
      question: "How does the bounded-waiting Test-and-Set algorithm restore Bounded Waiting across `n` processes?",
      options: [
        "By disabling preemptive scheduling until all `n` processes finish execution",
        "By initializing `lock` to `n` instead of `false`",
        "By maintaining a `waiting[n]` array and scanning cyclically `j = (i + 1) % n` in the exit section to hand off entry directly to the next waiting process",
        "By invoking `test_and_set` twice consecutively in the entry section",
      ],
      correctIndex: 2,
      explanation: "In the exit section, `Pi` scans `j = (i + 1) % n` for the first waiting process and clears `waiting[j] = false` (releasing `lock` only if none is waiting), guaranteeing every waiting process enters within at most `n - 1` turns.",
    },
  ],

  // ── Lec 45 · OS30 - Mutex Lock ───────────────────────────────────────────
  45: [
    {
      id: 'lq-45-1',
      lecNumber: 45,
      question: "In the standard OS Mutex lock abstraction using boolean `available`, what must be true about `available` initially and about `acquire()` / `release()`?",
      options: [
        "`available` starts as `true`; both `acquire()` and `release()` must execute atomically",
        "`available` starts as `false`; only `release()` needs to execute atomically",
        "`available` starts as `0`; `acquire()` increments it without checking",
        "`available` starts as `true`; neither operation requires atomicity on single-core CPUs",
      ],
      correctIndex: 0,
      explanation: "A mutex starts unlocked (`available = true`), and its `acquire()` and `release()` operations must be atomic (typically built on hardware primitives) so two threads cannot both observe `available == true` and grab the lock.",
    },
    {
      id: 'lq-45-2',
      lecNumber: 45,
      question: "Why is a busy-waiting (spinlock) mutex especially wasteful on a single-core CPU?",
      options: [
        "Because spinning corrupts the cache coherence protocol on single-core machines",
        "Because single-core CPUs cannot execute `while` loops inside kernel mode",
        "Because spinlocks require at least two hardware timers to terminate",
        "Because the spinning thread burns its entire CPU quantum while preventing the lock-holding thread from running and releasing the lock",
      ],
      correctIndex: 3,
      explanation: "On a single core, no other thread can run simultaneously to clear the lock, so a busy-waiting thread wastes CPU cycles until the scheduler preempts it and switches back to the lock holder.",
    },
    {
      id: 'lq-45-3',
      lecNumber: 45,
      question: "Under what condition does a spinlock outperform a blocking mutex on a multiprocessor system?",
      options: [
        "When the lock is held across long disk I/O operations",
        "When the critical section is very short, so spinning finishes faster than incurring two context switches",
        "When there are far more runnable threads than CPU cores and locks are held for seconds",
        "When the system uses Many-to-One user-level threading",
      ],
      correctIndex: 1,
      explanation: "If the lock holder is running concurrently on another core and will release the lock quickly, spinning avoids the overhead of sleeping the thread and performing two full context switches.",
    },
  ],

  // ── Lec 46 · OS31 - Semaphores | Bounded Buffer ──────────────────────────
  46: [
    {
      id: 'lq-46-1',
      lecNumber: 46,
      question: "In a blocking (sleep-queue) counting semaphore implementation, what does a current semaphore value of `S = -4` indicate?",
      options: [
        "4 processes are currently blocked in the semaphore’s waiting queue",
        "4 resource instances are currently free and available",
        "An underflow error has occurred because semaphores can never be negative",
        "4 processes are currently executing inside the critical section",
      ],
      correctIndex: 0,
      explanation: "In the blocking semaphore definition (`S.value--`; if `< 0`, block), the magnitude of a negative value directly equals the number of processes suspended in that semaphore’s waiting queue.",
    },
    {
      id: 'lq-46-2',
      lecNumber: 46,
      question: "For the classic Bounded-Buffer Producer-Consumer solution with buffer capacity `N`, what are the correct initial values of `(mutex, empty, full)`?",
      options: [
        "`mutex = 0, empty = N, full = 0`",
        "`mutex = 1, empty = 0, full = N`",
        "`mutex = N, empty = 1, full = 0`",
        "`mutex = 1, empty = N, full = 0`",
      ],
      correctIndex: 3,
      explanation: "Initially the buffer is completely empty (`empty = N`, `full = 0`) and unlocked for exclusive buffer modification (`mutex = 1`).",
    },
    {
      id: 'lq-46-3',
      lecNumber: 46,
      question: "In the Producer code of the Bounded-Buffer problem, what happens if `wait(empty)` and `wait(mutex)` are swapped so `wait(mutex)` runs first?",
      codeBlock: "// Buggy Producer\nwait(mutex);\nwait(empty);\n/* insert item */\nsignal(mutex);\nsignal(full);",
      options: [
        "The buffer can overflow without blocking",
        "Throughput improves because `mutex` is acquired earlier",
        "Deadlock occurs when the buffer is full, because the producer holds `mutex` while blocking on `empty`, preventing any consumer from entering to free a slot",
        "Nothing changes because `wait()` operations are commutative",
      ],
      correctIndex: 2,
      explanation: "When the buffer is full (`empty == 0`), a producer that acquires `mutex` first blocks on `wait(empty)` while still holding `mutex`; consumers then block on `wait(mutex)` and can never call `signal(empty)`.",
    },
  ],

  // ── Lec 47 · OS31a - Solved Example 1 | Mutex | GATE ─────────────────────
  47: [
    {
      id: 'lq-47-1',
      lecNumber: 47,
      question: "Shared integer `x` is initially `4`. Thread A executes `acquire(m); x = x * 2; release(m);` and Thread B executes `acquire(m); x = x + 3; release(m);` using the SAME mutex `m`. Which set gives ALL possible final values of `x`?",
      options: [
        "{11} only",
        "{11, 14}",
        "{7, 8, 11, 14}",
        "{8, 11, 14}",
      ],
      correctIndex: 1,
      explanation: "Mutex `m` prevents instruction interleaving inside the updates, so either A runs before B (`4 * 2 + 3 = 11`) or B runs before A (`(4 + 3) * 2 = 14`).",
    },
    {
      id: 'lq-47-2',
      lecNumber: 47,
      question: "Shared integer `x = 10`. Thread 1 runs `acquire(m1); x = x + 5; release(m1);` and Thread 2 runs `acquire(m2); x = x - 3; release(m2);`, mistakenly using TWO DIFFERENT mutexes `m1` and `m2`. Which final values of `x` are reachable?",
      options: [
        "{7, 12, 15}",
        "{12} only",
        "{10, 12, 15}",
        "{5, 7, 12}",
      ],
      correctIndex: 0,
      explanation: "Separate mutexes provide zero mutual exclusion between the two threads: both can load `10`, giving `12` (serialized), `7` (Thread 2 stores last), or `15` (Thread 1 stores last).",
    },
    {
      id: 'lq-47-3',
      lecNumber: 47,
      question: "What happens if a single thread calls `acquire(m)` twice in a row on a standard non-recursive mutex `m` without an intervening `release(m)`?",
      options: [
        "The second `acquire(m)` succeeds immediately as a no-op",
        "The mutex automatically resets `available` to `true`",
        "The compiler rejects the call as a syntax error",
        "The thread self-deadlocks, waiting indefinitely for itself to release `m`",
      ],
      correctIndex: 3,
      explanation: "A standard non-recursive mutex tracks only availability, not re-entrant ownership; calling `acquire(m)` while already holding `m` causes the thread to block forever waiting for itself.",
    },
  ],

  // ── Lec 48 · OS31b - Solved Example 2 | Binary Semaphore | GATE ──────────
  48: [
    {
      id: 'lq-48-1',
      lecNumber: 48,
      question: "Three processes share binary semaphores `S1 = 0` and `S2 = 0` as shown below. What is the ONLY valid output string produced when all three run concurrently?",
      codeBlock: "P1: print(\"1\"); V(S1);\nP2: P(S1); print(\"2\"); V(S2);\nP3: P(S2); print(\"3\");",
      options: [
        "123",
        "321",
        "Any permutation of 1, 2, 3",
        "Deadlock (no output)",
      ],
      correctIndex: 0,
      explanation: "Because `S1 = 0` and `S2 = 0`, `P2` cannot print until `P1` executes `V(S1)`, and `P3` cannot print until `P2` executes `V(S2)`, strictly enforcing the sequence `123`.",
    },
    {
      id: 'lq-48-2',
      lecNumber: 48,
      question: "Two processes share binary semaphores `S1 = 1` and `S2 = 1`: `P1` runs `P(S1); P(S2); CS; V(S2); V(S1);` while `P2` runs `P(S2); P(S1); CS; V(S1); V(S2);`. What synchronization hazard exists?",
      options: [
        "Both processes can enter the CS simultaneously",
        "No hazard exists because both semaphores are initialized to `1`",
        "Neither process can ever acquire its first semaphore",
        "Deadlock can occur if `P1` acquires `S1` and is preempted before `P(S2)`, allowing `P2` to acquire `S2`",
      ],
      correctIndex: 3,
      explanation: "Acquiring `S1` and `S2` in opposite orders creates a circular wait: `P1` holds `S1` waiting for `S2` while `P2` holds `S2` waiting for `S1`.",
    },
    {
      id: 'lq-48-3',
      lecNumber: 48,
      question: "To enforce that Statement `A` in Process `P1` ALWAYS finishes before Statement `B` in Process `P2` begins using a single binary semaphore `sync`, how must `sync` be initialized and used?",
      options: [
        "`sync = 1`; `P1`: `P(sync); A;`, `P2`: `B; V(sync);`",
        "`sync = 0`; `P1`: `A; V(sync);`, `P2`: `P(sync); B;`",
        "`sync = 1`; `P1`: `A; V(sync);`, `P2`: `P(sync); B;`",
        "`sync = 0`; `P1`: `P(sync); A;`, `P2`: `B; V(sync);`",
      ],
      correctIndex: 1,
      explanation: "Initializing `sync = 0` forces `P2` to block at `P(sync)` if it arrives early, releasing `P2` to run `B` only after `P1` finishes `A` and calls `V(sync)`.",
    },
  ],

  // ── Lec 49 · OS31c - Solved Example 3 | Binary Semaphore | GATE ──────────
  49: [
    {
      id: 'lq-49-1',
      lecNumber: 49,
      question: "Consider the three cyclic processes below using binary semaphores `X`, `Y`, and `Z`. Which initial values `(X, Y, Z)` guarantee the repeating output `BCABCABCA...`?",
      codeBlock: "P1: while(1) { P(X); print(\"A\"); V(Y); }\nP2: while(1) { P(Y); print(\"B\"); V(Z); }\nP3: while(1) { P(Z); print(\"C\"); V(X); }",
      options: [
        "`X = 0, Y = 1, Z = 0`",
        "`X = 1, Y = 0, Z = 0`",
        "`X = 0, Y = 0, Z = 1`",
        "`X = 1, Y = 1, Z = 1`",
      ],
      correctIndex: 0,
      explanation: "Setting `Y = 1` (with `X = Z = 0`) allows only `P2` to start (`B`), which signals `Z` for `P3` (`C`), which signals `X` for `P1` (`A`), which signals `Y` to repeat `BCA` strictly.",
    },
    {
      id: 'lq-49-2',
      lecNumber: 49,
      question: "With binary semaphores `S0 = 1` and `S1 = 0`, what exact 6-character prefix is produced by the following two processes?",
      codeBlock: "P0: while(1) { P(S0); print(\"0\"); print(\"0\"); V(S1); }\nP1: while(1) { P(S1); print(\"1\"); V(S0); }",
      options: [
        "010101",
        "001100",
        "100100",
        "001001",
      ],
      correctIndex: 3,
      explanation: "`S0 = 1` lets `P0` print `\"00\"` and signal `S1`; then `P1` prints `\"1\"` and signals `S0`, strictly producing `001001...`.",
    },
    {
      id: 'lq-49-3',
      lecNumber: 49,
      question: "Two processes share a single binary semaphore `S = 1`: `P0` loops `P(S); print(\"0\"); V(S);` and `P1` loops `P(S); print(\"1\"); V(S);`. Does this guarantee strict alternating output `010101...`?",
      options: [
        "Yes, because `V(S)` always hands control to the opposite process",
        "Yes, provided the CPU uses Round-Robin scheduling",
        "No, because releasing `S` allows the same process to re-acquire `S` repeatedly and print strings like `000011...`",
        "No, because both processes immediately deadlock on `P(S)`",
      ],
      correctIndex: 2,
      explanation: "A single shared semaphore provides mutual exclusion around `print()`, not alternation; after `V(S)`, the same process can immediately re-enter `P(S)` any number of times.",
    },
  ],

  // ── Lec 50 · OS31d - Solved Example 4 | Binary Semaphore | GATE ──────────
  50: [
    {
      id: 'lq-50-1',
      lecNumber: 50,
      question: "A programmer accidentally swaps `P` and `V` around a critical section (`S = 1` initially): `V(S); /* Critical Section */ P(S);`. What is the resulting bug?",
      options: [
        "Mutual Exclusion is violated because multiple processes can enter the critical section simultaneously",
        "Deadlock on the very first process entry",
        "Strict alternation is enforced instead of mutual exclusion",
        "Progress is violated while Mutual Exclusion still holds",
      ],
      correctIndex: 0,
      explanation: "Calling `V(S)` first never blocks any entering process, allowing multiple processes to pass into the critical section concurrently and breaking Mutual Exclusion.",
    },
    {
      id: 'lq-50-2',
      lecNumber: 50,
      question: "Suppose `S = 1` initially, and every process executes `P(S); /* Critical Section */ P(S);` (accidentally writing `P(S)` in the exit section). What happens?",
      options: [
        "Two processes enter the CS simultaneously",
        "Only the second process deadlocks while the first exits normally",
        "The semaphore value becomes `2` after the first process finishes",
        "The first process enters the CS, then blocks forever at the second `P(S)`, deadlocking itself and all waiting processes",
      ],
      correctIndex: 3,
      explanation: "The first `P(S)` drops `S` from `1` to `0`; calling `P(S)` again in the exit section blocks the first process permanently and never releases `S` for any other process.",
    },
    {
      id: 'lq-50-3',
      lecNumber: 50,
      question: "Two processes both execute `P(S); /* CS */ V(S);`, but the developer mistakenly initializes binary semaphore `S = 0` instead of `S = 1`. Which behavior occurs?",
      options: [
        "Both processes enter the critical section together",
        "Immediate deadlock—neither process can pass `P(S)` because no process can reach `V(S)`",
        "Only Process 0 runs once and Process 1 starves",
        "Mutual Exclusion fails after the first iteration",
      ],
      correctIndex: 1,
      explanation: "With `S = 0`, the first `P(S)` blocks immediately, so no process ever enters the CS or executes `V(S)`, permanently stalling all participating processes.",
    },
  ],

  // ── Lec 51 · OS31e - Solved Example 5 | Counting Semaphore | GATE ────────
  51: [
    {
      id: 'lq-51-1',
      lecNumber: 51,
      question: "A counting semaphore `S` is initialized to `7`. Subsequently, `20 P` (wait) operations and `15 V` (signal) operations are completed on `S`. What is the final value of `S`?",
      options: [
        "2",
        "-2",
        "12",
        "5",
      ],
      correctIndex: 0,
      explanation: "Using net accounting `S_final = S_init - P + V`, we get `7 - 20 + 15 = 2`, independent of the exact interleaving order.",
    },
    {
      id: 'lq-51-2',
      lecNumber: 51,
      question: "A blocking counting semaphore is initialized to `10`. After `18 P` operations and `5 V` operations occur on it, what is its final value and what does it represent?",
      options: [
        "`3`, meaning 3 resources remain free",
        "`0`, because counting semaphores clamp at zero",
        "`-8`, meaning 8 processes are currently blocked",
        "`-3`, meaning 3 processes are currently blocked in the semaphore’s wait queue",
      ],
      correctIndex: 3,
      explanation: "`S_final = 10 - 18 + 5 = -3`. In a blocking semaphore implementation, `-3` means exactly `3` processes are suspended waiting on `S`.",
    },
    {
      id: 'lq-51-3',
      lecNumber: 51,
      question: "A counting semaphore starts at `12`. After `15 P` operations and `x V` operations, its value is `4`. What is the value of `x`?",
      options: [
        "3",
        "5",
        "7",
        "9",
      ],
      correctIndex: 2,
      explanation: "Solving `12 - 15 + x = 4` gives `-3 + x = 4`, so `x = 7` signal (`V`) operations occurred.",
    },
  ],

  // ── Lec 52 · OS31f - Solved Example 6 | Mutex | GATE ─────────────────────
  52: [
    {
      id: 'lq-52-1',
      lecNumber: 52,
      question: "A critical-section function executes `acquire(m); if (err) return -1; shared++; release(m);`. If one thread triggers `err == true`, what happens to every subsequent thread calling this function?",
      options: [
        "The OS automatically unlocks `m` when the function returns `-1`",
        "Subsequent threads bypass `acquire(m)` and execute concurrently",
        "All subsequent threads block indefinitely at `acquire(m)` because `m` was leaked on the early-return path",
        "Only the thread that returned `-1` is prevented from calling the function again",
      ],
      correctIndex: 2,
      explanation: "Returning before calling `release(m)` leaves the mutex permanently locked (lock leak), causing every future caller to wait forever on `acquire(m)`.",
    },
    {
      id: 'lq-52-2',
      lecNumber: 52,
      question: "Shared `balance = 200`. Thread 1 executes `acquire(m); balance += 100; release(m);`, while Thread 2 runs `balance -= 50;` WITHOUT acquiring `m`. Which set contains ALL reachable final values of `balance`?",
      options: [
        "{150, 250, 300}",
        "{250} only",
        "{200, 250}",
        "{150, 300}",
      ],
      correctIndex: 0,
      explanation: "Mutexes protect data only when every accessor acquires the same lock; because Thread 2 skips `m`, both threads can load `200` and overwrite each other, yielding `150`, `250`, or `300`.",
    },
    {
      id: 'lq-52-3',
      lecNumber: 52,
      question: "Three threads each execute `for (int i = 0; i < 2; i++) { acquire(m); counter++; release(m); }` sharing the same mutex `m`, with `counter = 0` initially. What is the exact final value of `counter`?",
      options: [
        "2",
        "6",
        "3",
        "Any value between 2 and 6",
      ],
      correctIndex: 1,
      explanation: "Every `counter++` read-modify-write is enclosed by the same mutex `m`, so all `3 × 2 = 6` increments serialize cleanly with zero lost updates.",
    },
  ],

  // ── Lec 53 · OS31g - Solved Example 7 | Semaphore | GATE ─────────────────
  53: [
    {
      id: 'lq-53-1',
      lecNumber: 53,
      question: "Ten identical processes run `P(S); /* CS */ V(S);` with blocking counting semaphore `S = 4`. What is the maximum number of processes allowed inside the CS simultaneously, and what is `S` when all 10 processes have invoked `P(S)` before any invokes `V(S)`?",
      options: [
        "Max 6 in CS; `S = -4`",
        "Max 4 in CS; `S = 0`",
        "Max 4 in CS; `S = -6`",
        "Max 1 in CS; `S = -9`",
      ],
      correctIndex: 2,
      explanation: "Initial value `4` permits up to `4` concurrent entrants; when all `10` call `P(S)`, `S = 4 - 10 = -6`, indicating `4` inside and `6` blocked.",
    },
    {
      id: 'lq-53-2',
      lecNumber: 53,
      question: "Two processes share semaphores `S1 = 1` and `S2 = 0` as shown below. After both processes finish, what is the guaranteed value of `y`?",
      codeBlock: "P1: P(S1); x = 2; V(S2);\nP2: P(S2); y = x + 3; V(S1);",
      options: [
        "3",
        "Deadlock prevents `y` from being computed",
        "Undefined due to race condition",
        "5",
      ],
      correctIndex: 3,
      explanation: "`P2` blocks on `P(S2)` (initially `0`) until `P1` assigns `x = 2` and calls `V(S2)`, guaranteeing `y = 2 + 3 = 5` with no race or deadlock.",
    },
    {
      id: 'lq-53-3',
      lecNumber: 53,
      question: "Consider `P1` and `P2` sharing semaphores `A = 1`, `B = 1`, and `C = 0`. Even though they acquire `A` and `B` in opposite orders, can they deadlock?",
      codeBlock: "P1: P(A); P(B); work1(); V(B); V(A); V(C);\nP2: P(C); P(B); P(A); work2(); V(A); V(B);",
      options: [
        "No, because `P2` is blocked on `P(C)` until `P1` has already released both `B` and `A` and signaled `C`",
        "Yes, whenever `P1` grabs `A` and `P2` grabs `B` simultaneously",
        "Yes, because `P2` never calls `V(C)`",
        "No, because binary semaphores automatically reorder lock acquisitions",
      ],
      correctIndex: 0,
      explanation: "Semaphore `C = 0` strictly serializes `P2` after `P1` finishes and calls `V(B); V(A); V(C)`, so `P1` and `P2` can never overlap while holding `A` and `B`.",
    },
  ],

  // ── Lec 54 · OS32 - Readers Writers Problem ──────────────────────────────
  54: [
    {
      id: 'lq-54-1',
      lecNumber: 54,
      question: "In the classic Readers-Preference Readers-Writers solution, why does a reader call `wait(rw_mutex)` only when `read_count == 1` and `signal(rw_mutex)` only when `read_count == 0`?",
      options: [
        "So that only one reader can read the shared database at a time",
        "So that multiple readers can read concurrently while excluding writers as long as at least one reader is active",
        "So that writers always preempt active readers immediately",
        "Because `rw_mutex` is a counting semaphore initialized to the total number of readers",
      ],
      correctIndex: 1,
      explanation: "The first arriving reader locks `rw_mutex` to keep writers out, subsequent readers enter directly without blocking on `rw_mutex`, and the last departing reader releases `rw_mutex` for waiting writers.",
    },
    {
      id: 'lq-54-2',
      lecNumber: 54,
      question: "What is the exact purpose of the separate `mutex` semaphore (`mutex = 1`) in the Readers-Writers solution?",
      options: [
        "To block writers while readers are executing",
        "To serialize read operations on the shared data file",
        "To protect atomic increments and decrements of the shared `read_count` variable among concurrent readers",
        "To prevent reader starvation when many writers arrive",
      ],
      correctIndex: 2,
      explanation: "Multiple readers execute the entry and exit code concurrently; `mutex` ensures that updating and checking `read_count` is free of race conditions.",
    },
    {
      id: 'lq-54-3',
      lecNumber: 54,
      question: "Which starvation hazard exists in the first (readers-preference) Readers-Writers solution?",
      options: [
        "Readers starve whenever a single writer is waiting",
        "Neither readers nor writers can ever starve",
        "Both readers and writers immediately deadlock when two readers arrive together",
        "Writers may starve indefinitely if a continuous stream of overlapping readers keeps `read_count >= 1`",
      ],
      correctIndex: 3,
      explanation: "As long as new readers keep arriving before existing ones leave, `read_count` never drops to `0`, so `rw_mutex` is never released and waiting writers starve.",
    },
  ],

  // ── Lec 55 · OS33 - Monitors | Synchronization ───────────────────────────
  55: [
    {
      id: 'lq-55-1',
      lecNumber: 55,
      question: "What fundamental synchronization guarantee does a Monitor construct enforce automatically?",
      options: [
        "At most one process can be actively executing inside the monitor at any given instant",
        "Condition variables automatically keep an integer count of past `signal()` calls",
        "All monitor procedures execute concurrently without mutual exclusion",
        "Processes inside a monitor can directly read another monitor’s private variables",
      ],
      correctIndex: 0,
      explanation: "A Monitor encapsulates shared data and its operations so the compiler/runtime implicitly enforces mutual exclusion—only one active process executes inside the monitor at a time.",
    },
    {
      id: 'lq-55-2',
      lecNumber: 55,
      question: "How does `x.signal()` on a Monitor condition variable differ from `V(S)` on a semaphore when NO process is currently waiting?",
      options: [
        "`x.signal()` increments an internal counter so the next `x.wait()` will not block",
        "`x.signal()` has no effect (stateless), whereas `V(S)` always increments the semaphore’s state",
        "`x.signal()` suspends the signaling process until a waiter arrives",
        "Both behave identically in all cases",
      ],
      correctIndex: 1,
      explanation: "Monitor condition variables have no memory of past signals: `x.signal()` wakes one waiting process if the queue is non-empty, and is a no-op otherwise, unlike semaphore `V(S)`.",
    },
    {
      id: 'lq-55-3',
      lecNumber: 55,
      question: "What happens immediately when an active process inside a Monitor executes `x.wait()` on condition variable `x`?",
      options: [
        "It busy-waits inside the monitor while keeping the monitor locked",
        "It only blocks if `x` has a value of `0`",
        "It is unconditionally suspended on `x`’s waiting queue and releases exclusive monitor access so another process can enter",
        "It terminates the monitor and wakes all waiting processes",
      ],
      correctIndex: 2,
      explanation: "Unlike semaphore `wait()`, `x.wait()` always suspends the caller on condition `x` and temporarily gives up the monitor lock so another process can enter and later invoke `x.signal()`.",
    },
  ],

  // ── Lec 56 · OS34 - Dining Philosophers Problem with Semaphores ──────────
  56: [
    {
      id: 'lq-56-1',
      lecNumber: 56,
      question: "In the naive semaphore solution to Dining Philosophers (`wait(chopstick[i]); wait(chopstick[(i+1)%5]);`), what exact interleaving causes deadlock?",
      options: [
        "One philosopher finishes eating and calls `signal()` on both chopsticks",
        "A philosopher calls `signal(chopstick[i])` before `wait(chopstick[i])`",
        "Two non-adjacent philosophers pick up their chopsticks at the same time",
        "All five philosophers become hungry simultaneously and each acquires their left chopstick `chopstick[i]`, leaving all five blocked on `chopstick[(i+1)%5]`",
      ],
      correctIndex: 3,
      explanation: "When every philosopher grabs `chopstick[i]` simultaneously, all five chopsticks become `0`, forming a five-way circular wait where nobody can acquire their right chopstick.",
    },
    {
      id: 'lq-56-2',
      lecNumber: 56,
      question: "Why does limiting the dining table to at most `N - 1 = 4` philosophers simultaneously guarantee deadlock freedom with `5` chopsticks?",
      options: [
        "By the pigeonhole principle, with 4 philosophers and 5 chopsticks, at least one philosopher can acquire both chopsticks, eat, and release them",
        "Because one chopstick is permanently reserved for the OS kernel",
        "Because philosophers no longer need two chopsticks to eat",
        "Because it enforces strict round-robin eating among all 5 philosophers",
      ],
      correctIndex: 0,
      explanation: "If at most 4 philosophers sit at the table and each picks up one chopstick, 1 chopstick still remains free—guaranteeing at least one philosopher gets a second chopstick and breaks any circular wait.",
    },
    {
      id: 'lq-56-3',
      lecNumber: 56,
      question: "Which Coffman deadlock condition is directly eliminated by the asymmetric Dining Philosophers fix (odd philosophers pick left then right; even philosophers pick right then left)?",
      options: [
        "Mutual Exclusion",
        "Circular Wait",
        "No Preemption",
        "Hold and Wait",
      ],
      correctIndex: 1,
      explanation: "Reversing the pickup order for even vs odd philosophers ensures all five cannot form a closed ring of waiting dependencies, directly breaking Circular Wait.",
    },
  ],

  // ── Lec 57 · OS34a - Dining Philosophers Problem with Monitors ───────────
  57: [
    {
      id: 'lq-57-1',
      lecNumber: 57,
      question: "In the Monitor solution to Dining Philosophers, under what exact condition does `test(i)` transition philosopher `i` to `EATING` and call `self[i].signal()`?",
      options: [
        "`state[i] == THINKING` and both neighbors are `HUNGRY`",
        "`state[i] == HUNGRY` and at least one neighbor is `THINKING`",
        "`state[i] == HUNGRY` and neither neighbor `(i + 4) % 5` nor `(i + 1) % 5` is `EATING`",
        "`state[(i + 1) % 5] == THINKING` regardless of `state[i]`",
      ],
      correctIndex: 2,
      explanation: "Philosopher `i` can begin eating if and only if `i` is `HUNGRY` and both adjacent philosophers (`(i + 4) % 5` and `(i + 1) % 5`) are not currently `EATING`.",
    },
    {
      id: 'lq-57-2',
      lecNumber: 57,
      question: "When philosopher `i` finishes eating and calls `putdown(i)` inside the Monitor, what must `putdown(i)` do right after setting `state[i] = THINKING`?",
      options: [
        "Call `self[i].wait()` until the next meal",
        "Release two semaphore counters outside the monitor",
        "Set all other philosophers’ states directly to `EATING`",
        "Invoke `test((i + 4) % 5)` and `test((i + 1) % 5)` to wake any hungry left or right neighbor that can now eat",
      ],
      correctIndex: 3,
      explanation: "Releasing philosopher `i`’s chopsticks can only unblock its immediate left (`(i + 4) % 5`) and right (`(i + 1) % 5`) neighbors, so `putdown(i)` calls `test()` on both.",
    },
    {
      id: 'lq-57-3',
      lecNumber: 57,
      question: "Which statement accurately describes the deadlock and starvation guarantees of the standard Monitor solution to Dining Philosophers?",
      options: [
        "It prevents deadlock and ensures no two neighbors eat simultaneously, but starvation is still possible",
        "It eliminates both deadlock and starvation completely",
        "It prevents starvation, but deadlock can still occur if all five call `pickup()` simultaneously",
        "It allows adjacent philosophers to eat concurrently to maximize throughput",
      ],
      correctIndex: 0,
      explanation: "Checking both neighbors atomically inside the monitor makes deadlock impossible, but if two neighbors continuously alternate eating, the philosopher between them can still starve.",
    },
  ],

  // ── Lec 58 · OS35 - Deadlocks | Operating System ─────────────────────────
  58: [
    {
      id: 'lq-58-1',
      lecNumber: 58,
      question: "Which four conditions make up Coffman’s necessary conditions for a deadlock to occur?",
      options: [
        "Mutual Exclusion, Progress, Bounded Waiting, and Preemption",
        "Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait",
        "Starvation, Livelock, Thrashing, and Circular Wait",
        "Busy Waiting, Hold and Wait, Priority Inversion, and Paging",
      ],
      correctIndex: 1,
      explanation: "Deadlock can arise if and only if all four Coffman conditions—Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait—hold simultaneously.",
    },
    {
      id: 'lq-58-2',
      lecNumber: 58,
      question: "If an operating system guarantees that Circular Wait can NEVER happen while the other three Coffman conditions still hold, can a deadlock still occur?",
      options: [
        "Yes, because three out of four conditions are sufficient",
        "Yes, whenever there are multiple instances of a resource type",
        "No, because all four Coffman conditions are simultaneously necessary for deadlock",
        "Only if processes use blocking semaphores",
      ],
      correctIndex: 2,
      explanation: "Because every Coffman condition is strictly necessary, breaking even a single one makes deadlock mathematically impossible.",
    },
    {
      id: 'lq-58-3',
      lecNumber: 58,
      question: "How does Deadlock fundamentally differ from Starvation?",
      options: [
        "Deadlock is temporary and resolves itself, whereas starvation always halts the entire OS",
        "Deadlock happens only on single-core CPUs, whereas starvation happens only on multicore CPUs",
        "Starvation requires all four Coffman conditions, whereas deadlock requires only priority scheduling",
        "In deadlock, a set of processes are permanently blocked waiting on each other with zero progress possible; in starvation, a process waits indefinitely while resources continue cycling among other processes",
      ],
      correctIndex: 3,
      explanation: "Deadlocked processes can never make progress without external intervention, whereas a starving process is merely overlooked repeatedly by scheduling or allocation policies while others keep finishing.",
    },
  ],

  // ── Lec 59 · OS35a - Solved Example 1 | Deadlocks | GATE ─────────────────
  59: [
    {
      id: 'lq-59-1',
      lecNumber: 59,
      question: "A system has `4` processes, and each process requires at most `3` instances of a single resource type `R` to complete. What is the MINIMUM number of instances of `R` required to guarantee that deadlock can NEVER occur?",
      options: [
        "8",
        "9",
        "11",
        "12",
      ],
      correctIndex: 1,
      explanation: "By the pigeonhole formula `R_min = sum(k_i - 1) + 1 = 4 × (3 - 1) + 1 = 9`. With 8 units all 4 processes could hold 2 each and deadlock; a 9th unit guarantees at least one process reaches 3 and finishes.",
    },
    {
      id: 'lq-59-2',
      lecNumber: 59,
      question: "Three processes `P1`, `P2`, and `P3` have heterogeneous maximum demands of `4`, `5`, and `3` units of resource `R`, respectively. What is the minimum number of units of `R` that guarantees deadlock freedom?",
      options: [
        "9",
        "10",
        "11",
        "12",
      ],
      correctIndex: 1,
      explanation: "`R_min = (4 - 1) + (5 - 1) + (3 - 1) + 1 = 3 + 4 + 2 + 1 = 10`. With 9 units the worst-case hold `(3, 4, 2)` deadlocks; 10 guarantees at least one process completes.",
    },
    {
      id: 'lq-59-3',
      lecNumber: 59,
      question: "Five processes each need at most `4` identical tape drives to complete. What is the MAXIMUM number of tape drives with which a deadlock can STILL occur?",
      options: [
        "14",
        "15",
        "16",
        "20",
      ],
      correctIndex: 1,
      explanation: "The worst-case deadlocking allocation gives every process `k - 1 = 3` drives: `5 × 3 = 15` drives. With 16 drives deadlock becomes impossible.",
    },
  ],

  // ── Lec 60 · OS35b - Solved Example 2 | Deadlocks | GATE ─────────────────
  60: [
    {
      id: 'lq-60-1',
      lecNumber: 60,
      question: "A system has `12` identical units of resource `R`, and each process requires at most `4` units. What is the MAXIMUM number of concurrent processes `n` for which the system is guaranteed deadlock-free?",
      options: [
        "2",
        "3",
        "4",
        "5",
      ],
      correctIndex: 1,
      explanation: "We need `n × (4 - 1) + 1 <= 12`, so `3n <= 11`, giving `n = 3`. With `4` processes, each could hold `3` units (`4 × 3 = 12`) and deadlock.",
    },
    {
      id: 'lq-60-2',
      lecNumber: 60,
      question: "If a system contains `21` units of a single resource type and every process has a maximum demand of `5` units, what is the largest number of processes `n` guaranteed to run without deadlock?",
      options: [
        "4",
        "5",
        "6",
        "7",
      ],
      correctIndex: 1,
      explanation: "Solving `n × (5 - 1) + 1 <= 21` yields `4n <= 20`, so `n = 5`. With `6` processes, an allocation like `(4, 4, 4, 3, 3, 3)` sums to `21` and deadlocks every process.",
    },
    {
      id: 'lq-60-3',
      lecNumber: 60,
      question: "Six processes share `19` identical instances of resource `R`, and every process has the same maximum requirement `k`. What is the largest integer `k` that still guarantees deadlock freedom?",
      options: [
        "3",
        "4",
        "5",
        "6",
      ],
      correctIndex: 1,
      explanation: "From `6 × (k - 1) + 1 <= 19`, we get `6(k - 1) <= 18`, so `k - 1 <= 3` and `k = 4`. At `k = 5`, allocation `(4, 3, 3, 3, 3, 3)` uses all 19 units and deadlocks.",
    },
  ],

  // ── Lec 61 · OS36 - Resource Allocation Graph (RAG) | Deadlocks ──────────
  61: [
    {
      id: 'lq-61-1',
      lecNumber: 61,
      question: "In a Resource Allocation Graph (RAG), what do the directed edges `Pi -> Rj` and `Rj -> Pi` represent respectively?",
      options: [
        "`Pi -> Rj` is a request edge (process waiting for resource); `Rj -> Pi` is an assignment edge (resource allocated to process)",
        "`Pi -> Rj` is an assignment edge; `Rj -> Pi` is a request edge",
        "Both represent historical claims that have already been released",
        "`Pi -> Rj` denotes preemption; `Rj -> Pi` denotes termination",
      ],
      correctIndex: 0,
      explanation: "An edge from process `Pi` to resource `Rj` indicates `Pi` has requested an instance of `Rj`, while an edge from `Rj` to `Pi` indicates an instance of `Rj` is currently assigned to `Pi`.",
    },
    {
      id: 'lq-61-2',
      lecNumber: 61,
      question: "Which theorem accurately summarizes cycles in a Resource Allocation Graph (RAG)?",
      options: [
        "A cycle is both necessary and sufficient for deadlock in all RAGs regardless of instance counts",
        "No cycle guarantees no deadlock; a cycle is necessary and sufficient for deadlock in single-instance RAGs, but necessary only (not sufficient) in multi-instance RAGs",
        "A deadlock can exist even when a RAG contains zero cycles",
        "Multi-instance RAGs can never experience deadlock",
      ],
      correctIndex: 1,
      explanation: "If a RAG is acyclic, no deadlock exists; if every resource type has one instance, a cycle guarantees deadlock; with multiple instances per resource type, a cycle indicates only the possibility of deadlock.",
    },
    {
      id: 'lq-61-3',
      lecNumber: 61,
      question: "Why can a multi-instance Resource Allocation Graph contain a cycle and still NOT be deadlocked?",
      options: [
        "Because multi-instance resources automatically disable mutual exclusion",
        "Because request edges are ignored whenever a resource has two or more dots",
        "Because a process outside the cycle holding another instance of one of the cycled resource types can complete and release that instance, unblocking the cycle",
        "Because the OS breaks cycles automatically by duplicating resource instances",
      ],
      correctIndex: 2,
      explanation: "When an unblocked external process finishes and releases an instance of a resource involved in the cycle, a waiting process in the cycle acquires it and breaks the deadlock threat.",
    },
  ],

  // ── Lec 62 · OS37 - Deadlock Handling | Deadlock Prevention ──────────────
  62: [
    {
      id: 'lq-62-1',
      lecNumber: 62,
      question: "Why can Deadlock Prevention NOT universally eliminate the Mutual Exclusion condition across all system resources?",
      options: [
        "Because operating systems cannot detect which resources are sharable",
        "Because Mutual Exclusion is not one of Coffman’s four conditions",
        "Because breaking Mutual Exclusion automatically causes Circular Wait",
        "Because some resources (such as mutex locks or printers) are intrinsically non-sharable and cannot safely be used simultaneously",
      ],
      correctIndex: 3,
      explanation: "While read-only files can be shared concurrently, intrinsically non-sharable resources like write locks or physical printers require mutual exclusion for correctness.",
    },
    {
      id: 'lq-62-2',
      lecNumber: 62,
      question: "What are the two main disadvantages of Hold-and-Wait prevention protocols (such as requiring a process to request all needed resources before starting)?",
      options: [
        "Low resource utilization (resources sit idle while held early) and possible starvation for processes needing popular resources",
        "Higher risk of circular wait and hardware MMU traps",
        "Inability to run on multicore processors and mandatory disk compaction",
        "Loss of mutual exclusion and corrupted page tables",
      ],
      correctIndex: 0,
      explanation: "Holding resources from start to finish leaves them unused for long periods, and a process requesting several heavily contested resources simultaneously may wait indefinitely.",
    },
    {
      id: 'lq-62-3',
      lecNumber: 62,
      question: "Which Deadlock Prevention technique assigns a unique integer `F(R_k)` to each resource type and requires every process to request resources only in strictly increasing numerical order?",
      options: [
        "Breaking Mutual Exclusion",
        "Breaking Circular Wait",
        "Breaking No Preemption",
        "Breaking Hold and Wait",
      ],
      correctIndex: 1,
      explanation: "Strict total ordering of resource acquisitions makes a closed cycle `F(R0) < F(R1) < ... < F(R0)` mathematically impossible, making it the most practical way to prevent Circular Wait.",
    },
  ],

  // ── Lec 63 · OS38 - Deadlock Avoidance | Safe State ──────────────────────
  63: [
    {
      id: 'lq-63-1',
      lecNumber: 63,
      question: "Which statement correctly describes the relationship among Safe, Unsafe, and Deadlocked states?",
      options: [
        "Every unsafe state is immediately deadlocked",
        "A safe state can enter deadlock without granting any further unsafe requests",
        "Every safe state is guaranteed deadlock-free; every deadlocked state is unsafe, though an unsafe state is not necessarily deadlocked",
        "Safe states and deadlocked states overlap whenever multiple resource instances exist",
      ],
      correctIndex: 2,
      explanation: "Deadlocked states form a strict subset of unsafe states: safe states guarantee a completion order exists, whereas unsafe states merely lack a guarantee if processes claim their worst-case maximums.",
    },
    {
      id: 'lq-63-2',
      lecNumber: 63,
      question: "A system has `12` tape drives total: `P0` (Max 10, Alloc 5), `P1` (Max 4, Alloc 2), `P2` (Max 9, Alloc 2), leaving `3` free. Currently `<P1, P0, P2>` is safe. If `P2` is granted `1` additional drive (leaving `2` free), what is the new state?",
      options: [
        "Still Safe, with safe sequence `<P1, P0, P2>`",
        "Still Safe, with safe sequence `<P1, P2, P0>`",
        "Immediately deadlocked because `P1` can no longer finish",
        "Unsafe, because after `P1` finishes only `4` drives are free, which satisfies neither `P0` (needs 5) nor `P2` (needs 6)",
      ],
      correctIndex: 3,
      explanation: "With `2` drives free, only `P1` (needs `2`) can finish, bringing available drives to `2 + 2 = 4`. Since `P0` still needs `5` and `P2` still needs `6`, no safe sequence exists—the state is unsafe.",
    },
    {
      id: 'lq-63-3',
      lecNumber: 63,
      question: "What additional a priori information does Deadlock Avoidance require compared to basic resource allocation?",
      options: [
        "Each process’s declared maximum number of resources of each type that it may ever need",
        "The exact wall-clock runtime of every process in milliseconds",
        "A fixed page size that is a power of two",
        "The complete list of interrupts that will occur during execution",
      ],
      correctIndex: 0,
      explanation: "Deadlock avoidance algorithms inspect each process’s declared maximum claim alongside current allocations and available counts to decide whether granting a request keeps the system safe.",
    },
  ],

  // ── Lec 64 · OS39 - Deadlock Avoidance using Resource Allocation Graph ───
  64: [
    {
      id: 'lq-64-1',
      lecNumber: 64,
      question: "Under what constraint can the Claim-Edge Resource Allocation Graph algorithm be used for Deadlock Avoidance?",
      options: [
        "Only when every resource type has multiple instances",
        "Only when every resource type has a single instance",
        "Only when processes never release resources before terminating",
        "Only when the system has at most two processes",
      ],
      correctIndex: 1,
      explanation: "Because cycle detection is a sufficient test for deadlock/unsafety only with single-instance resources, RAG-based avoidance applies exclusively when each resource type has one instance.",
    },
    {
      id: 'lq-64-2',
      lecNumber: 64,
      question: "In RAG Deadlock Avoidance, what is the exact lifecycle of an edge as process `Pi` declares, requests, holds, and releases resource `Rj`?",
      options: [
        "Request edge -> Claim edge -> Assignment edge -> Deleted",
        "Assignment edge `Rj -> Pi` -> Claim edge `Pi -> Rj` -> Request edge `Pi -> Rj`",
        "Dashed Claim edge `Pi -> Rj` -> Request edge `Pi -> Rj` -> Assignment edge `Rj -> Pi` -> Reverts to Claim edge `Pi -> Rj`",
        "Claim edges remain dashed permanently and never change direction",
      ],
      correctIndex: 2,
      explanation: "A future claim starts as dashed `Pi -> Rj`, becomes solid request `Pi -> Rj` when requested, reverses to assignment `Rj -> Pi` if granted safely, and reverts to a dashed claim edge upon release.",
    },
    {
      id: 'lq-64-3',
      lecNumber: 64,
      question: "When `Pi` requests `Rj` in RAG Deadlock Avoidance, when must the OS deny the request and force `Pi` to wait?",
      options: [
        "Whenever `Rj` has at least two incoming claim edges",
        "Only when a cycle consists exclusively of solid assignment edges",
        "Whenever `Pi` already holds any other resource",
        "Whenever converting the request edge `Pi -> Rj` into an assignment edge `Rj -> Pi` creates a cycle in the graph (considering both solid and dashed claim edges)",
      ],
      correctIndex: 3,
      explanation: "If reversing `Pi -> Rj` to `Rj -> Pi` forms a cycle (even one traversing dashed claim edges), granting the request puts the system in an unsafe state, so `Pi` must wait.",
    },
  ],

  // ── Lec 65 · OS40 - Banker's Algorithm | Deadlock Avoidance ──────────────
  65: [
    {
      id: 'lq-65-1',
      lecNumber: 65,
      question: "In Dijkstra’s Banker’s Algorithm, how is the `Need` matrix defined, and how does the Safety Algorithm update `Work` when process `Pi` qualifies (`Finish[i] == false` and `Need[i] <= Work`)?",
      options: [
        "`Need = Max - Allocation`; `Work = Work + Allocation[i]`",
        "`Need = Allocation - Max`; `Work = Work + Need[i]`",
        "`Need = Max + Allocation`; `Work = Work - Allocation[i]`",
        "`Need = Max - Available`; `Work = Work + Max[i]`",
      ],
      correctIndex: 0,
      explanation: "Each process still needs `Need = Max - Allocation`. Once `Need[i] <= Work`, simulating `Pi`’s completion frees its currently held resources, so `Work = Work + Allocation[i]` and `Finish[i] = true`.",
    },
    {
      id: 'lq-65-2',
      lecNumber: 65,
      question: "What is the worst-case time complexity of Banker’s Safety Algorithm for `n` processes and `m` resource types?",
      options: [
        "`O(m + n)`",
        "`O(m · n)`",
        "`O(m · n^2)`",
        "`O(2^n)`",
      ],
      correctIndex: 2,
      explanation: "Up to `n` passes may scan up to `n` unfinished processes, and each check compares or adds `m`-element resource vectors, yielding `O(m · n^2)` time.",
    },
    {
      id: 'lq-65-3',
      lecNumber: 65,
      question: "In Banker’s Resource-Request Algorithm for `Request_i`, what is the exact order of checks before permanently committing the allocation?",
      options: [
        "Run Safety Algorithm first -> check `Request_i <= Available` -> check `Request_i <= Need_i`",
        "Check `Request_i <= Need_i` -> check `Request_i <= Available` -> tentatively allocate and run Safety Algorithm (rollback if unsafe)",
        "Check `Request_i <= Available` -> commit permanently -> run Safety Algorithm later",
        "Check `Request_i <= Max_i` -> add `Request_i` to `Available` -> mark `Finish[i] = true`",
      ],
      correctIndex: 1,
      explanation: "The algorithm first verifies the request does not exceed `Need_i`, then checks availability (`Request_i <= Available`), and finally simulates the grant via the Safety Algorithm—rolling back if unsafe.",
    },
  ],

  // ── Lec 66 · OS40a - Solved Example 1 | Bankers Algorithm | GATE ─────────
  66: [
    {
      id: 'lq-66-1',
      lecNumber: 66,
      question: "Given `Available = (3, 3, 2)` and the Banker’s snapshot below, which candidate order is a VALID safe sequence?",
      codeBlock: "Proc | Alloc (A,B,C) | Max (A,B,C)\nP0   |   (0, 1, 0)   |  (7, 5, 3)\nP1   |   (2, 0, 0)   |  (3, 2, 2)\nP2   |   (3, 0, 2)   |  (9, 0, 2)\nP3   |   (2, 1, 1)   |  (2, 2, 2)",
      options: [
        "`<P0, P1, P3, P2>`",
        "`<P1, P2, P3, P0>`",
        "`<P1, P3, P0, P2>`",
        "`<P2, P1, P3, P0>`",
      ],
      correctIndex: 2,
      explanation: "Needs are `P0=(7,4,3)`, `P1=(1,2,2)`, `P2=(6,0,0)`, `P3=(0,1,1)`. Running `P1` gives `Work=(5,3,2)` (still too small for `P2`), then `P3` gives `(7,4,3)`, then `P0` gives `(7,5,3)`, and finally `P2` finishes.",
    },
    {
      id: 'lq-66-2',
      lecNumber: 66,
      question: "In a system with `Total = (10, 5, 7)` and total allocations summing to `(7, 2, 5)`, process `P4` has `Max = (4, 3, 3)` and `Allocation = (0, 0, 2)`. What is `Need[P4]`, and can `P4` run immediately?",
      options: [
        "`Need[P4] = (4, 3, 1)`; Yes, it can run immediately",
        "`Need[P4] = (3, 3, 1)`; Yes, it can run immediately",
        "`Need[P4] = (4, 3, 5)`; No, because it exceeds `Total`",
        "`Need[P4] = (4, 3, 1)`; No, because its `A`-need (`4`) exceeds `Available[A]` (`3`)",
      ],
      correctIndex: 3,
      explanation: "`Available = (10,5,7) - (7,2,5) = (3,3,2)` and `Need[P4] = (4,3,3) - (0,0,2) = (4,3,1)`. Since `4 > 3` for resource `A`, `Need[P4] <= Available` fails.",
    },
    {
      id: 'lq-66-3',
      lecNumber: 66,
      question: "Three processes share a single resource type: `P0` (Alloc 2, Max 5), `P1` (Alloc 2, Max 6), `P2` (Alloc 1, Max 4), with `Available = 2`. Is this snapshot safe?",
      options: [
        "Unsafe, because every process has `Need >= 3` while `Available = 2`",
        "Safe, with sequence `<P2, P0, P1>`",
        "Safe, with sequence `<P0, P2, P1>`",
        "Safe only if `P1` runs last",
      ],
      correctIndex: 0,
      explanation: "The remaining needs are `P0 = 3`, `P1 = 4`, and `P2 = 3`. Because no process satisfies `Need <= 2`, the Safety Algorithm terminates with all `Finish[i] == false` (unsafe).",
    },
  ],

  // ── Lec 67 · OS40b - Solved Example 2 | Bankers Algorithm | GATE ─────────
  67: [
    {
      id: 'lq-67-1',
      lecNumber: 67,
      question: "Consider the safe snapshot below with `Available = (1, 1)`. If `P0` dynamically requests `(1, 0)`, what does Banker’s Resource-Request Algorithm decide?",
      codeBlock: "Proc | Alloc (A,B) | Max (A,B)\nP0   |   (1, 0)    |  (3, 2)\nP1   |   (1, 1)    |  (2, 2)\nP2   |   (1, 1)    |  (3, 3)",
      options: [
        "Grant immediately because `(1, 0) <= (1, 1)`",
        "Deny and roll back (`P0` waits), because tentative `Available = (0, 1)` satisfies none of the resulting needs `(1,2), (1,1), (2,2)`",
        "Raise a max-claim error because `(1, 0)` exceeds `Need[P0]`",
        "Grant immediately because `<P1, P0, P2>` remains safe",
      ],
      correctIndex: 1,
      explanation: "Although `(1,0) <= Need[P0]=(2,2)` and `(1,0) <= Available=(1,1)`, tentatively granting drops `Available` to `(0,1)`. No process has `Need <= (0,1)`, so the tentative state is unsafe and must be rolled back.",
    },
    {
      id: 'lq-67-2',
      lecNumber: 67,
      question: "For the snapshot below, what is the component-wise MINIMUM `Available = (X, Y)` vector required to make the system safe?",
      codeBlock: "Proc | Alloc (X,Y) | Max (X,Y)\nP0   |   (2, 1)    |  (3, 2)\nP1   |   (1, 2)    |  (4, 3)\nP2   |   (0, 1)    |  (4, 4)",
      options: [
        "`(0, 1)`",
        "`(1, 0)`",
        "`(1, 1)`",
        "`(2, 1)`",
      ],
      correctIndex: 2,
      explanation: "Needs are `P0=(1,1)`, `P1=(3,1)`, `P2=(4,3)`. Every need requires at least `1` of `X` and `1` of `Y`, and with `Available=(1,1)`, `P0` finishes -> `Work=(3,2)` -> `P1` finishes -> `Work=(4,4)` -> `P2` finishes.",
    },
    {
      id: 'lq-67-3',
      lecNumber: 67,
      question: "In Banker’s Resource-Request Algorithm, what action is taken when a process issues `Request_i` such that `Request_i > Need_i`?",
      options: [
        "The process is placed in a waiting queue until resources are freed",
        "The request is partially granted up to `Need_i`",
        "The algorithm increases `Max_i` automatically and re-runs the Safety check",
        "An error condition is raised because the process has exceeded its declared maximum claim",
      ],
      correctIndex: 3,
      explanation: "Waiting occurs only when `Request_i <= Need_i` but `Request_i > Available`; requesting more than `Need_i` violates the process’s declared maximum claim and triggers an error.",
    },
  ],

  // ── Lec 68 · OS41 - Deadlock Recovery | Operating Systems ────────────────
  68: [
    {
      id: 'lq-68-1',
      lecNumber: 68,
      question: "When recovering from deadlock via process termination, what is the core trade-off between aborting ALL deadlocked processes at once versus aborting ONE process at a time?",
      options: [
        "Aborting one at a time avoids ever running the deadlock-detection algorithm again",
        "Aborting all at once guarantees zero lost computation",
        "Aborting all at once breaks the deadlock immediately at the cost of discarding all partial work; aborting one at a time preserves more work but incurs overhead from re-running detection after each abort",
        "Aborting one at a time is impossible unless resources are preemptible",
      ],
      correctIndex: 2,
      explanation: "Mass termination is fast but destructive, whereas incremental termination selects victims by priority and work done—saving computation at the price of invoking detection repeatedly until the cycle clears.",
    },
    {
      id: 'lq-68-2',
      lecNumber: 68,
      question: "Which three design issues must an OS address when recovering from deadlock through resource preemption?",
      options: [
        "Victim selection, rollback to a safe state, and starvation prevention",
        "Page sizing, TLB flushing, and compaction",
        "Claim-edge insertion, safe-sequence enumeration, and busy waiting",
        "Compile-time binding, strict alternation, and spinlock tuning",
      ],
      correctIndex: 0,
      explanation: "Resource preemption requires choosing a minimal-cost victim, rolling that victim back to a consistent safe checkpoint (or restart), and preventing the same process from being victimized indefinitely.",
    },
    {
      id: 'lq-68-3',
      lecNumber: 68,
      question: "In deadlock recovery by resource preemption, how does the OS prevent the same low-cost process from starving due to repeated selection as the victim?",
      options: [
        "By disabling deadlock detection after the first rollback",
        "By including the number of times a process has been rolled back as a factor in the victim-selection cost metric",
        "By always selecting the highest-priority process first",
        "By permanently converting all non-sharable resources into sharable ones",
      ],
      correctIndex: 1,
      explanation: "Adding a process’s cumulative rollback count into the victim cost ensures that after a finite number of rollbacks, its cost becomes too high to be chosen again, preventing starvation.",
    },
  ],

  // ── Lec 69 · OS42 - Memory Management Unit | MMU ─────────────────────────
  69: [
    {
      id: 'lq-69-1',
      lecNumber: 69,
      question: "An MMU uses a Relocation (Base) register set to `14000` and a Limit register set to `2000`. How does the MMU handle CPU-generated logical addresses `346` and `2100`?",
      options: [
        "Both are valid and map to `14346` and `16100` respectively",
        "`346` maps to physical `2346`; `2100` maps to physical `16100`",
        "`346` maps to physical `14346`; `2100` triggers a hardware trap (addressing error)",
        "`346` triggers a trap; `2100` maps to physical `16100`",
      ],
      correctIndex: 2,
      explanation: "The MMU first verifies `logical_addr < limit`: `346 < 2000` passes and translates to `14000 + 346 = 14346`, while `2100 >= 2000` traps to the OS as an illegal memory access.",
    },
    {
      id: 'lq-69-2',
      lecNumber: 69,
      question: "At which address-binding stage do logical addresses (generated by the CPU) and physical addresses (seen by RAM) differ at runtime?",
      options: [
        "Execution-time binding",
        "Load-time binding",
        "Compile-time binding",
        "Both compile-time and load-time binding",
      ],
      correctIndex: 0,
      explanation: "Compile-time and load-time binding generate identical logical and physical addresses; only execution-time binding translates distinct logical addresses to physical addresses dynamically via the MMU.",
    },
    {
      id: 'lq-69-3',
      lecNumber: 69,
      question: "What is the primary security/isolation role of the hardware Limit register inside the MMU?",
      options: [
        "It caches recently translated page-table entries to speed up RAM access",
        "It holds the starting physical address of the OS kernel",
        "It limits the maximum clock speed of memory bus transfers",
        "It stores the size of the process’s logical address space and traps any access `>= limit` before adding the base register",
      ],
      correctIndex: 3,
      explanation: "By verifying every CPU-generated logical address against the Limit register prior to relocation, the MMU prevents a process from reading or corrupting another process’s or the OS’s memory.",
    },
  ],

  // ── Lec 70 · OS42a - Solved Example | Memory Access | GATE ───────────────
  70: [
    {
      id: 'lq-70-1',
      lecNumber: 70,
      question: "A byte-addressable process has Relocation Register = `24000` and Limit Register = `4096`. Which result is correct for logical addresses `1500` and `4096`?",
      options: [
        "`1500` -> physical `25500`; `4096` -> physical `28096`",
        "`1500` -> hardware trap; `4096` -> physical `28096`",
        "`1500` -> physical `25500`; `4096` -> hardware trap (out of bounds)",
        "Both `1500` and `4096` trigger hardware traps",
      ],
      correctIndex: 2,
      explanation: "Valid 0-indexed logical addresses span `0` through `Limit - 1` (`0..4095`). Thus `1500` translates to `24000 + 1500 = 25500`, whereas `4096` fails the strict `< 4096` check and traps.",
    },
    {
      id: 'lq-70-2',
      lecNumber: 70,
      question: "A process is loaded with Base Register = `0x1000` and Limit Register = `0x0800` on a byte-addressable machine. What is the HIGHEST valid physical address this process can access?",
      options: [
        "`0x1800`",
        "`0x1801`",
        "`0x0800`",
        "`0x17FF`",
      ],
      correctIndex: 3,
      explanation: "The largest valid logical offset is `Limit - 1 = 0x0800 - 1 = 0x07FF`, so the highest valid physical address is `0x1000 + 0x07FF = 0x17FF`.",
    },
    {
      id: 'lq-70-3',
      lecNumber: 70,
      question: "An MMU translation lookup takes `10 ns` on a fast-cache hit (90% of accesses) and `60 ns` on a miss (10% of accesses), followed in both cases by a `100 ns` main-memory data access. What is the Effective Memory Access Time (EMAT)?",
      options: [
        "`110 ns`",
        "`115 ns`",
        "`120 ns`",
        "`160 ns`",
      ],
      correctIndex: 1,
      explanation: "`EMAT = 0.90 × (10 + 100) + 0.10 × (60 + 100) = 0.90 × 110 + 0.10 × 160 = 99 + 16 = 115 ns`.",
    },
  ],

  // ── Lec 71 · OS43 - Contiguous Memory Allocation | Fragmentation ─────────
  71: [
    {
      id: 'lq-71-1',
      lecNumber: 71,
      question: "Given contiguous free memory holes in order `[100 KB, 500 KB, 200 KB, 300 KB, 600 KB]`, processes of sizes `212 KB, 417 KB, 112 KB, 426 KB` arrive sequentially. Which allocation strategy successfully places ALL FOUR processes?",
      options: [
        "First Fit only",
        "Best Fit only",
        "Worst Fit only",
        "Both First Fit and Worst Fit",
      ],
      correctIndex: 1,
      explanation: "Best Fit places 212->300, 417->500, 112->200, and 426->600 (all 4 placed). Under both First Fit (largest remaining hole 300 KB) and Worst Fit (largest remaining hole 300 KB), the `426 KB` process must wait.",
    },
    {
      id: 'lq-71-2',
      lecNumber: 71,
      question: "A variable-partition system currently has `350 KB` of total free RAM split into two non-adjacent holes of `150 KB` and `200 KB`, so an incoming `250 KB` contiguous request fails. What phenomenon is this?",
      options: [
        "External fragmentation",
        "Internal fragmentation",
        "Page fault thrashing",
        "Relocation register overflow",
      ],
      correctIndex: 0,
      explanation: "External fragmentation occurs when enough total free memory exists to satisfy a request, but it is scattered into non-contiguous holes smaller than the requested block.",
    },
    {
      id: 'lq-71-3',
      lecNumber: 71,
      question: "What address-binding requirement must hold for an OS to perform memory Compaction to coalesce scattered external holes?",
      options: [
        "Compile-time absolute binding",
        "Load-time static relocation",
        "Dynamic execution-time relocation",
        "Fixed equal-sized partitions",
      ],
      correctIndex: 2,
      explanation: "Compaction shifts running processes to new physical locations in RAM, which is only possible when addresses are relocated dynamically at execution time.",
    },
  ],

  // ── Lec 72 · OS44 - Paging | Page Table | TLB ────────────────────────────
  72: [
    {
      id: 'lq-72-1',
      lecNumber: 72,
      question: "During paging address translation of a logical address split into `(p, d)`, how is the physical address constructed?",
      options: [
        "Both `p` and `d` are replaced by values fetched from the page table",
        "Page number `p` indexes the page table to fetch frame number `f`, while page offset `d` is copied unchanged to form `(f, d)`",
        "Offset `d` indexes the page table and `p` is added to the frame base",
        "Frame number `f` is XORed with `d` to compute the physical byte address",
      ],
      correctIndex: 1,
      explanation: "Because pages and physical frames have identical sizes, only the upper page number `p` is translated into physical frame `f`; the lower offset `d` passes straight through unchanged.",
    },
    {
      id: 'lq-72-2',
      lecNumber: 72,
      question: "A paging system has a TLB lookup time of `20 ns`, a main-memory access time of `100 ns`, and a TLB hit ratio of `80%`. What is the Effective Access Time (EAT)?",
      options: [
        "`120 ns`",
        "`136 ns`",
        "`140 ns`",
        "`180 ns`",
      ],
      correctIndex: 2,
      explanation: "On a TLB hit (`0.8`), access takes `20 + 100 = 120 ns`; on a miss (`0.2`), it takes `20 + 100 (page table) + 100 (data) = 220 ns`. `EAT = 0.8 × 120 + 0.2 × 220 = 96 + 44 = 140 ns`.",
    },
    {
      id: 'lq-72-3',
      lecNumber: 72,
      question: "How does pure Paging affect internal and external fragmentation?",
      options: [
        "Eliminates internal fragmentation, but introduces severe external fragmentation",
        "Requires periodic memory compaction to remove external holes between frames",
        "Eliminates both internal and external fragmentation completely",
        "Eliminates external fragmentation completely, while leaving minor internal fragmentation only in the last partially filled page of a process",
      ],
      correctIndex: 3,
      explanation: "Any free physical frame can be allocated to any process page (zero external fragmentation), while only the final page of a process may remain partially unused (averaging half a page of internal fragmentation).",
    },
  ],

  // ── Lec 73 · OS44a - Solved Example 1 | Page Table | GATE ────────────────
  73: [
    {
      id: 'lq-73-1',
      lecNumber: 73,
      question: "A byte-addressable system has a `32`-bit virtual address space, `4 KB` page size, and `4`-byte Page Table Entries (PTEs). What is the size of a single-level page table for one process?",
      options: [
        "`1 MB`",
        "`2 MB`",
        "`4 MB`",
        "`16 MB`",
      ],
      correctIndex: 2,
      explanation: "With `4 KB = 2^12` byte pages, there are `2^32 / 2^12 = 2^20` virtual pages. Multiplying by `4` bytes per PTE yields `2^20 × 4 bytes = 4 MB`.",
    },
    {
      id: 'lq-73-2',
      lecNumber: 73,
      question: "A system has `64 GB` of byte-addressable physical memory and `8 KB` pages. Each PTE stores the physical frame number plus `5` protection/control bits, rounded up to the nearest whole byte. What is the PTE size?",
      options: [
        "`3 bytes`",
        "`4 bytes`",
        "`5 bytes`",
        "`8 bytes`",
      ],
      correctIndex: 1,
      explanation: "Physical frames = `2^36 / 2^13 = 2^23`, needing `23` frame bits. Adding `5` control bits gives `28` bits, which rounds up to `ceil(28 / 8) = 4 bytes`.",
    },
    {
      id: 'lq-73-3',
      lecNumber: 73,
      question: "A byte-addressable machine has a `40`-bit virtual address space, `16 KB` pages, and `8`-byte PTEs. How many pages are required to store a single-level page table?",
      options: [
        "`2^12` pages (4,096)",
        "`2^14` pages (16,384)",
        "`2^15` pages (32,768)",
        "`2^16` pages (65,536)",
      ],
      correctIndex: 2,
      explanation: "Virtual pages = `2^40 / 2^14 = 2^26`. Total page table size = `2^26 × 2^3 = 2^29` bytes. Dividing by page size `2^14` gives `2^29 / 2^14 = 2^15 = 32,768` pages.",
    },
  ],

  // ── Lec 74 · OS44b - Solved Example 2 | Page Table | GATE ────────────────
  74: [
    {
      id: 'lq-74-1',
      lecNumber: 74,
      question: "A byte-addressable machine uses `16`-bit logical addresses and a `4 KB` page size. If Page `3` maps to physical Frame `0xC` (decimal `12`), what physical address corresponds to logical address `0x3A2F`?",
      options: [
        "`0xCA2F`",
        "`0x3C2F`",
        "`0xC32F`",
        "`0xFA23`",
      ],
      correctIndex: 0,
      explanation: "With `4 KB = 2^12` byte pages, the lower `12` bits (`3` hex digits = `0xA2F`) are the unchanged offset and the upper `4` bits (`0x3`) are the page number; replacing `0x3` with Frame `0xC` gives `0xCA2F`.",
    },
    {
      id: 'lq-74-2',
      lecNumber: 74,
      question: "In a byte-addressable paging system with `4096`-byte pages, what are the `(page number p, offset d)` for decimal logical address `10,000`, and its physical address if page `p` maps to frame `5`?",
      options: [
        "`p = 2, d = 1904`; physical address = `22,384`",
        "`p = 2, d = 1808`; physical address = `22,288`",
        "`p = 3, d = 1808`; physical address = `22,288`",
        "`p = 2, d = 1808`; physical address = `20,480`",
      ],
      correctIndex: 1,
      explanation: "`p = floor(10000 / 4096) = 2` and `d = 10000 mod 4096 = 10000 - 8192 = 1808`. Mapping page `2` to frame `5` gives physical address `5 × 4096 + 1808 = 20480 + 1808 = 22288`.",
    },
    {
      id: 'lq-74-3',
      lecNumber: 74,
      question: "A **word-addressable** machine has `4`-byte words, a logical address space of `2^24` words, and a page size of `4 KB` (`4096` bytes). How many bits are used for the page offset `d` and the page number `p`?",
      options: [
        "`d = 12` bits, `p = 12` bits",
        "`d = 14` bits, `p = 10` bits",
        "`d = 10` bits, `p = 14` bits",
        "`d = 8` bits, `p = 16` bits",
      ],
      correctIndex: 2,
      explanation: "Because memory is word-addressable, each `4 KB` page holds `4096 / 4 = 1024 = 2^10` words, requiring `d = 10` offset bits and leaving `p = 24 - 10 = 14` page-number bits.",
    },
  ],
};
