import type { LectureVisualNote } from '../types/os';

export const LECTURE_NOTES_PART_1: Record<number, LectureVisualNote> = {
  1: {
    lecNumber: 1,
    headline: 'Introduction to Operating Systems',
    summary:
      'Introduces the operating system as the software layer bridging user applications and raw computer hardware. Explains its dual identity as a resource allocator that multiplexes CPU, memory, and I/O devices fairly, and as a control program that abstracts hardware complexity for users.',
    diagramKind: 'os-layered-architecture',
    diagramCaption:
      'Layered computer stack showing how the OS kernel sits between user applications and physical hardware to mediate every resource request.',
    diagramHighlights: [
      'User Applications',
      'OS Kernel Intermediary',
      'Resource Allocator',
      'Hardware Abstraction',
    ],
    keyConcepts: [
      {
        title: 'OS as Intermediary',
        detail:
          'Translates high-level application requests into safe, low-level hardware operations without exposing device register details.',
      },
      {
        title: 'Resource Manager',
        detail:
          'Arbitrates conflicting demands for CPU cycles, RAM frames, disk blocks, and I/O channels across concurrent users and jobs.',
      },
      {
        title: 'User vs System Goals',
        detail:
          'Balances user convenience and interactive responsiveness against system-wide utilization, throughput, and fairness.',
      },
      {
        title: 'Kernel vs System Utilities',
        detail:
          'The always-resident kernel handles core scheduling and hardware control, while utilities and shells run on top in user space.',
      },
    ],
    examTakeaway:
      'An OS does not execute useful user computation itself—its primary job is creating a safe, fair, and convenient environment for user programs to share hardware.',
  },

  2: {
    lecNumber: 2,
    headline: 'Dual Mode of Operating System',
    summary:
      'Explains how CPUs enforce hardware isolation between untrusted user programs and the OS kernel using a hardware mode bit. Traces how system calls, traps, and hardware interrupts transition execution from User Mode (1) to Kernel Mode (0) to guard privileged instructions.',
    diagramKind: 'dual-mode-transition',
    diagramCaption:
      'User-to-kernel transition loop showing the mode bit flipping from 1 to 0 on a trap/syscall and returning to 1 once kernel service completes.',
    diagramHighlights: [
      'Mode Bit = 1 (User)',
      'Mode Bit = 0 (Kernel)',
      'Trap / System Call',
      'Privileged Instructions',
    ],
    keyConcepts: [
      {
        title: 'Hardware Mode Bit',
        detail:
          'A single CPU status bit distinguishes User Mode (1) from Kernel/Supervisor Mode (0); the hardware boots directly into Kernel Mode (0).',
      },
      {
        title: 'Privileged Instructions',
        detail:
          'Direct I/O, interrupt disable, timer modification, and mode-bit flips execute only when mode = 0; attempting them in user mode triggers a trap.',
      },
      {
        title: 'Controlled Entry via Trap',
        detail:
          'User programs cannot jump arbitrarily into kernel code—they must invoke a software interrupt (trap/syscall) that vectors through a kernel-defined table.',
      },
      {
        title: 'Fault Containment',
        detail:
          'Dual-mode protection prevents a buggy or malicious user process from halting the machine, overwriting kernel memory, or monopolizing the CPU.',
      },
    ],
    formulaOrTrace:
      'User App (mode=1) --[syscall/trap]--> Kernel Handler (mode=0) --[return-from-trap]--> User App (mode=1)',
    examTakeaway:
      'Switching from Kernel Mode (0) to User Mode (1) is itself a privileged instruction; trying to execute any privileged instruction in User Mode raises an illegal-instruction trap to the OS.',
  },

  3: {
    lecNumber: 3,
    headline: 'Functions of an Operating System',
    summary:
      'Surveys the core subsystems an OS coordinates simultaneously: process management, main memory management, file and secondary-storage management, I/O subsystem control, and protection/security. Maps each responsibility to the hardware layer it governs across multiprogrammed workloads.',
    diagramKind: 'os-layered-architecture',
    diagramCaption:
      'Core OS functional subsystems stacked between user programs and hardware resources, coordinating execution, memory, storage, I/O, and protection.',
    diagramHighlights: [
      'Process Management',
      'Memory Management',
      'Storage & File Systems',
      'Protection & Security',
    ],
    keyConcepts: [
      {
        title: 'Process & CPU Management',
        detail:
          'Creates, schedules, synchronizes, and terminates processes while multiplexing CPU cores across competing workloads.',
      },
      {
        title: 'Memory Management',
        detail:
          'Tracks allocated versus free frames, enforces address-space isolation, and decides which processes reside in main memory.',
      },
      {
        title: 'Storage & I/O Subsystem',
        detail:
          'Abstracts raw disk blocks into files/directories and hides device heterogeneity behind buffers, caches, and drivers.',
      },
      {
        title: 'Protection vs Security',
        detail:
          'Protection controls internal process access to OS resources, whereas security defends the system against external unauthorized users.',
      },
    ],
    examTakeaway:
      'Do not conflate protection with security: protection enforces internal access-control policies among local processes, while security authenticates users and defends against external threats.',
  },

  4: {
    lecNumber: 4,
    headline: 'File System, Shell, and System Calls',
    summary:
      'Connects three foundational UNIX abstractions: the hierarchical file system for persistent data, the shell as a user-space command interpreter, and system calls as the programmatic gateway into kernel services. Clarifies how a typed command travels from shell parsing through system calls down to the file system.',
    diagramKind: 'syscall-shell-fs',
    diagramCaption:
      'End-to-end request path from user commands parsed by the user-space shell through the system-call interface into the kernel file system.',
    diagramHighlights: [
      'User-Space Shell',
      'System Call Gateway',
      'Hierarchical File System',
      'C Library Wrappers',
    ],
    keyConcepts: [
      {
        title: 'Shell Runs in User Space',
        detail:
          'The shell (bash, sh, zsh) is a regular user program—not part of the kernel—that parses commands and spawns child processes.',
      },
      {
        title: 'System Call Interface',
        detail:
          'Exposes kernel services (process control, file I/O, IPC) via numbered traps typically wrapped by POSIX/libc API functions.',
      },
      {
        title: 'Hierarchical File System',
        detail:
          'Organizes persistent files and directories under a single root tree (/) with uniform naming across mounted storage devices.',
      },
      {
        title: 'API vs System Call',
        detail:
          'Applications usually call high-level library APIs (e.g., printf) that buffer data and invoke underlying kernel syscalls (e.g., write) only when needed.',
      },
    ],
    formulaOrTrace:
      'Shell parses command -> fork() + exec() -> App calls libc wrapper -> Trap into Kernel Syscall -> File System / VFS',
    examTakeaway:
      'The shell is NOT part of the OS kernel—it is a replaceable user-space application that relies on system calls just like any other user program.',
  },

  5: {
    lecNumber: 5,
    headline: 'File Descriptors & File Descriptor Table',
    summary:
      'Explains how the OS tracks open files per process using non-negative integer file descriptors (FDs) indexed inside a per-process File Descriptor Table. Traces the three-level kernel indirection from FD entries (0=stdin, 1=stdout, 2=stderr) to the system-wide Open File Table and in-memory Inode Table.',
    diagramKind: 'fd-table-architecture',
    diagramCaption:
      'Three-tier UNIX file lookup chain linking a process FD table (0, 1, 2, 3...) to the system-wide Open File Table (file offset/mode) and Vnode/Inode Table.',
    diagramHighlights: [
      '0: stdin, 1: stdout, 2: stderr',
      'Per-Process FD Table',
      'System Open File Table',
      'Shared Inode Table',
    ],
    keyConcepts: [
      {
        title: 'Standard Descriptors (0, 1, 2)',
        detail:
          'Every new UNIX process inherits FD 0 (stdin), FD 1 (stdout), and FD 2 (stderr); the first newly opened file receives FD 3.',
      },
      {
        title: 'Per-Process FD Table',
        detail:
          'Lives inside the process PCB/kernel structure and maps small integer indices to pointers into the system-wide Open File Table.',
      },
      {
        title: 'System-Wide Open File Table',
        detail:
          'Stores dynamic per-open state—current read/write file offset, access mode (R/W), and reference count—shared across fork() and dup().',
      },
      {
        title: 'Inode / Vnode Table',
        detail:
          'Holds static file metadata (size, permissions, disk block pointers); two independent open() calls on the same file share one inode but get separate offsets.',
      },
    ],
    formulaOrTrace:
      'FD[i] (per-process) --> Open File Entry (offset, flags, refcnt) --> Inode (metadata, disk blocks)',
    examTakeaway:
      'Two separate open() calls on the same path create two distinct Open File Table entries with independent offsets, whereas dup() or fork() shares the exact same Open File Table entry and offset.',
  },

  6: {
    lecNumber: 6,
    headline: 'Process System Calls: fork(), exec(), and exit()',
    summary:
      'Walks through the UNIX process lifecycle trio: fork() clones the calling process into an identical child, exec() replaces the current process memory image with a new executable while keeping its PID, and exit() terminates execution and reports an exit status to the parent.',
    diagramKind: 'fork-process-tree',
    diagramCaption:
      'Process creation and replacement flow showing fork() splitting parent (returns child PID) and child (returns 0), followed by exec() image overlay and exit().',
    diagramHighlights: [
      'fork() -> 0 in Child',
      'fork() -> childPID in Parent',
      'exec() Preserves PID',
      'exit() Returns Status',
    ],
    keyConcepts: [
      {
        title: 'fork() Return Value Split',
        detail:
          'Called once, returns twice: returns 0 inside the new child, positive child PID inside the parent, and -1 on creation failure.',
      },
      {
        title: 'Address-Space Duplication',
        detail:
          'The child receives a logical copy of the parent code, data, heap, stack, and open FD table (optimized via Copy-on-Write in modern OSes).',
      },
      {
        title: 'exec() Image Replacement',
        detail:
          'Overwrites text, data, heap, and stack with a brand-new program while keeping the same PID; exec() returns only if loading fails.',
      },
      {
        title: 'exit() Cleanup & Status',
        detail:
          'Closes open files, frees user memory, and saves an 8-bit exit status in the PCB until the parent reaps it with wait().',
      },
    ],
    formulaOrTrace:
      'pid = fork();  if (pid == 0) exec("/bin/ls");  else if (pid > 0) wait(&status);',
    examTakeaway:
      'A successful exec() NEVER returns to the next line of the calling program, and it does NOT create a new PID—only fork() creates a new process.',
  },

  7: {
    lecNumber: 7,
    headline: 'Solved Example: Counting Processes with Sequential fork() (GATE)',
    summary:
      'Solves a classic GATE problem containing multiple sequential fork() statements to compute total processes created, number of newly spawned child processes, and exact print counts. Demonstrates binary process-tree expansion to trace every branch without missing spawned descendants.',
    diagramKind: 'fork-process-tree',
    diagramCaption:
      'Binary process-tree doubling at each unconditional fork() call, turning 1 initial process into 2^n leaf processes after n calls.',
    diagramHighlights: [
      'Total Processes = 2^n',
      'New Children = 2^n - 1',
      'Binary Tree Doubling',
      'Unconditional fork() Chain',
    ],
    keyConcepts: [
      {
        title: 'Exponential Doubling Rule',
        detail:
          'Each unconditional fork() executed by all existing processes doubles the active process count from k to 2k.',
      },
      {
        title: 'Total vs Child Process Count',
        detail:
          'After n unconditional sequential fork() calls (or a loop of n iterations), total processes = 2^n, while newly created children = 2^n - 1.',
      },
      {
        title: 'Tracking Print Statements',
        detail:
          'A printf() placed after k forks runs 2^k times; if placed inside a loop of n forks, sum 2^i across each iteration i.',
      },
      {
        title: 'Tree-First Exam Strategy',
        detail:
          'Draw a compact binary tree labeling P (parent) and C (child) at each level whenever loops or breaks mix with fork().',
      },
    ],
    formulaOrTrace:
      'For n unconditional fork() calls:  Total = 2^n  |  New children = 2^n - 1  (e.g., n=3 -> 8 total, 7 children)',
    examTakeaway:
      'Read the GATE question stem carefully: "total number of processes" is 2^n (includes original parent), whereas "number of child processes created" is 2^n - 1.',
  },

  8: {
    lecNumber: 8,
    headline: 'Solved Example: Conditional Parent-Child fork() Branching (GATE)',
    summary:
      'Analyzes a GATE solved problem where fork() appears inside if/else conditions and logical expressions (&&, ||). Teaches how to split execution strictly by return value (0 in child, nonzero PID in parent) and handle short-circuit evaluation without double-counting processes.',
    diagramKind: 'fork-process-tree',
    diagramCaption:
      'Asymmetric process tree caused by conditional fork() branching where only the parent or only the child enters subsequent fork() calls.',
    diagramHighlights: [
      'Child: fork() == 0 (false)',
      'Parent: fork() > 0 (true)',
      'Short-Circuit && / ||',
      'Asymmetric Tree Count',
    ],
    keyConcepts: [
      {
        title: 'Boolean Interpretation of fork()',
        detail:
          'In C, child receives 0 (logical false) and parent receives child PID > 0 (logical true), driving opposite branches of if(fork()).',
      },
      {
        title: 'Logical && Short-Circuiting',
        detail:
          'In fork() && fork(), the first child gets 0 and short-circuits (skips the second fork), while the parent evaluates the second fork.',
      },
      {
        title: 'Logical || Short-Circuiting',
        detail:
          'In fork() || fork(), the parent gets nonzero and short-circuits, while the child gets 0 and proceeds to call the second fork.',
      },
      {
        title: 'Independent Address Spaces',
        detail:
          'Modifying a local or global variable in the child after fork() does not alter the parent copy—each branch traces its own value.',
      },
    ],
    formulaOrTrace:
      'fork() && fork() || fork():\nStep 1 (f1): P(true), C1(false->skip f2)\nStep 2 (f2 by P): P(true->skip f3), C2(false)\nStep 3 (f3 by C1, C2): C1->C1+C3, C2->C2+C4 => 5 total (4 children)',
    examTakeaway:
      'Never apply 2^n blindly when fork() is inside if/else, &&, or ||—trace parent (truthy) and child (falsy) paths separately at every short-circuit operator.',
  },

  9: {
    lecNumber: 9,
    headline: 'File I/O System Calls: open(), read(), write(), close(), dup()',
    summary:
      'Walks through the core POSIX low-level file system calls—open(), read(), write(), close(), and dup()—showing how they update per-process descriptors and kernel open-file offsets. Highlights how close(1) followed by dup(fd) redirects standard output cleanly into a file.',
    diagramKind: 'fd-table-architecture',
    diagramCaption:
      'Descriptor table mutations during open(), close(), and dup(), showing two FD slots aliased to the same kernel Open File Table entry.',
    diagramHighlights: [
      'Lowest Unused FD Rule',
      'open / read / write / close',
      'dup() Aliasing',
      'stdout Redirection',
    ],
    keyConcepts: [
      {
        title: 'Lowest Unused FD Allocation',
        detail:
          'Both open() and dup() always return the smallest non-negative integer descriptor not currently in use by the process.',
      },
      {
        title: 'read() & write() Offset Advance',
        detail:
          'Each read(fd, buf, n) or write(fd, buf, n) transfers up to n bytes and advances the shared offset in the Open File Table.',
      },
      {
        title: 'dup(oldfd) Semantics',
        detail:
          'Creates a new FD pointing to the exact same Open File Table entry—incrementing its reference count and sharing the file offset.',
      },
      {
        title: 'close(fd) Reference Decrement',
        detail:
          'Clears the process FD slot and decrements the Open File Table reference count; the kernel entry is freed only when count hits 0.',
      },
    ],
    formulaOrTrace:
      'fd = open("out.txt", O_WRONLY); // fd = 3\nclose(1);                       // frees stdout slot 1\ndup(fd);                        // assigns slot 1 -> out.txt (stdout redirected)',
    examTakeaway:
      'Because dup() shares the kernel Open File Table entry, writing through the duplicated descriptor moves the file pointer for the original descriptor too.',
  },

  10: {
    lecNumber: 10,
    headline: 'Introduction to Process & Virtual Address Space',
    summary:
      'Defines a process as an active program in execution—distinct from a passive executable file on disk—and dissects its logical memory layout. Details the four canonical address-space segments: text (code), data (globals/statics), heap (dynamic allocations), and stack (activation frames).',
    diagramKind: 'process-memory-layout',
    diagramCaption:
      'Canonical virtual address space of a process showing static Text/Data segments at low addresses and Heap/Stack growing toward each other.',
    diagramHighlights: [
      'Text (Read-Only Code)',
      'Data & BSS (Globals)',
      'Heap (Grows Upward)',
      'Stack (Grows Downward)',
    ],
    keyConcepts: [
      {
        title: 'Program vs Process',
        detail:
          'A program is a passive binary file on disk; a process is an active entity with a PC, registers, memory map, and kernel resources.',
      },
      {
        title: 'Text & Data Segments',
        detail:
          'Text stores immutable machine instructions (shareable across instances); Data/BSS store initialized and uninitialized global/static variables.',
      },
      {
        title: 'Dynamic Heap',
        detail:
          'Grows upward toward higher addresses at runtime via malloc()/new and shrinks via free()/delete.',
      },
      {
        title: 'Call Stack',
        detail:
          'Grows downward from high addresses storing function parameters, return addresses, and local variables per call frame.',
      },
    ],
    examTakeaway:
      'Two processes running the same executable share read-only Text pages physically, yet always maintain completely independent Data, Heap, and Stack segments.',
  },

  11: {
    lecNumber: 11,
    headline: 'Process Creation, Termination, Zombies & Orphans',
    summary:
      'Examines how processes form a rooted parent-child hierarchy (process tree), how resources are shared or restricted on creation, and how termination propagates. Contrasts zombie processes (terminated but unreaped by parent) against orphan processes (parent exited early and child is reparented to init/systemd).',
    diagramKind: 'process-memory-layout',
    diagramCaption:
      'Process lifecycle and memory cleanup view showing user-space segments freed at exit() while the PCB entry persists until parent wait() reaps it.',
    diagramHighlights: [
      'Process Tree (PID 1 Root)',
      'wait() Reaping',
      'Zombie (Unreaped PCB)',
      'Orphan (Reparented)',
    ],
    keyConcepts: [
      {
        title: 'Parent-Child Hierarchy',
        detail:
          'Every process except root (init/systemd, PID 1) has a parent PID (PPID); OSes may share all, a subset, or no resources between them.',
      },
      {
        title: 'Normal vs Abort Termination',
        detail:
          'A process ends voluntarily via exit() or involuntarily when its parent aborts it (e.g., exceeded resources, task obsolete, or cascading termination).',
      },
      {
        title: 'Zombie Process',
        detail:
          'A child that has called exit() and freed its memory, yet still occupies a PCB/process-table slot because its parent has not invoked wait().',
      },
      {
        title: 'Orphan Process',
        detail:
          'A still-running child whose parent terminated without waiting; UNIX automatically reparents orphans to init/systemd (PID 1), which periodically reaps them.',
      },
    ],
    formulaOrTrace:
      'Child calls exit() before Parent calls wait() -> Zombie (PCB held)\nParent exits while Child still runs -> Orphan (PPID becomes 1 / init)',
    examTakeaway:
      'You cannot kill a zombie with SIGKILL because it is already dead—only the parent calling wait() (or the parent exiting so init adopts and reaps it) removes the zombie PCB.',
  },

  12: {
    lecNumber: 12,
    headline: 'Five-State Process Lifecycle & Transitions',
    summary:
      'Maps the canonical five-state process model—New, Ready, Running, Waiting (Blocked), and Terminated—and pinpoints the exact OS event triggering every legal edge. Clarifies which transitions are voluntary versus forced by hardware interrupts and timer expirations.',
    diagramKind: 'process-state-diagram',
    diagramCaption:
      'Five-state process transition graph detailing admit, dispatch, timer interrupt, I/O request, I/O completion, and exit edges.',
    diagramHighlights: [
      'New -> Ready (Admit)',
      'Ready <-> Running',
      'Running -> Waiting (I/O)',
      'Waiting -> Ready (Done)',
    ],
    keyConcepts: [
      {
        title: 'Ready vs Running',
        detail:
          'Ready processes are loaded in RAM waiting for a CPU core; at most one process per CPU core can be in the Running state at any instant.',
      },
      {
        title: 'Running -> Ready (Preemption)',
        detail:
          'Triggered externally by a timer quantum expiration or arrival of a higher-priority process without the process requesting I/O.',
      },
      {
        title: 'Running -> Waiting (Blocking)',
        detail:
          'Triggered voluntarily when the process requests slow I/O, invokes wait(), or blocks on a locked synchronization primitive.',
      },
      {
        title: 'No Waiting -> Running Direct Edge',
        detail:
          'When an I/O interrupt signals completion, the process always moves to Ready first and waits for the CPU scheduler to dispatch it.',
      },
    ],
    formulaOrTrace:
      'New --(admit)--> Ready --(dispatch)--> Running --(I/O wait)--> Waiting --(I/O done)--> Ready\nRunning --(interrupt/quantum)--> Ready  |  Running --(exit)--> Terminated',
    examTakeaway:
      'Never draw a direct transition from Waiting to Running or from Ready to Waiting—a blocked process must pass through Ready, and only a Running process can initiate a blocking call.',
  },

  13: {
    lecNumber: 13,
    headline: 'Process Control Block (PCB)',
    summary:
      'Inspects the Process Control Block (PCB)—the kernel data structure representing every process inside the OS. Breaks down its stored fields (state, PID, program counter, CPU registers, scheduling priority, memory-management pointers, accounting, and I/O status) and explains how queues link PCBs.',
    diagramKind: 'pcb-structure',
    diagramCaption:
      'Kernel Process Control Block (PCB) record storing identity, execution context, scheduling metadata, memory maps, and open-file handles.',
    diagramHighlights: [
      'PID & Process State',
      'PC & CPU Registers',
      'Memory Limits / Page Table',
      'Open Files & Accounting',
    ],
    keyConcepts: [
      {
        title: 'Execution Context Snapshot',
        detail:
          'Stores the Program Counter (PC), stack pointer, condition flags, and general-purpose registers so execution resumes at the exact next instruction.',
      },
      {
        title: 'Scheduling & Identity Fields',
        detail:
          'Holds PID, PPID, current state, priority level, queue next/prev pointers, and CPU burst accounting metrics.',
      },
      {
        title: 'Memory-Management Metadata',
        detail:
          'Contains base/limit registers or page-table base pointer (CR3) defining the process isolated virtual address space.',
      },
      {
        title: 'I/O & File Information',
        detail:
          'References the per-process File Descriptor Table and any hardware devices currently allocated to the process.',
      },
    ],
    examTakeaway:
      'A process is physically represented inside the kernel by its PCB—moving a process between Ready and Waiting queues simply relinks its PCB pointer without copying its RAM image.',
  },

  14: {
    lecNumber: 14,
    headline: 'Process Scheduling Queues & Schedulers',
    summary:
      'Explains how the OS organizes PCBs into Job, Ready, and Device-Wait queues and coordinates three distinct schedulers. Contrasts Long-Term (admission), Short-Term (CPU dispatch), and Medium-Term (swapping) schedulers by invocation frequency and impact on multiprogramming.',
    diagramKind: 'scheduling-queues',
    diagramCaption:
      'Queueing network connecting Job Queue, Ready Queue, CPU, and Device I/O Queues under Long-Term, Short-Term, and Medium-Term schedulers.',
    diagramHighlights: [
      'Long-Term (Admit / DoM)',
      'Short-Term (CPU Dispatch)',
      'Medium-Term (Swapper)',
      'CPU vs I/O-Bound Mix',
    ],
    keyConcepts: [
      {
        title: 'Long-Term Scheduler (Job)',
        detail:
          'Selects jobs from disk into RAM, controlling the Degree of Multiprogramming and maintaining a healthy mix of CPU-bound and I/O-bound jobs.',
      },
      {
        title: 'Short-Term Scheduler (CPU)',
        detail:
          'Invoked every few milliseconds to pick the next Ready PCB for CPU execution; must be extremely fast to minimize overhead.',
      },
      {
        title: 'Medium-Term Scheduler (Swapper)',
        detail:
          'Temporarily swaps processes out of RAM to disk (Suspended Ready/Blocked) and back in to relieve memory contention or improve job mix.',
      },
      {
        title: 'Ready & Device Queues',
        detail:
          'One Ready Queue holds runnable PCBs, while each I/O device maintains its own Device Queue for processes blocked awaiting that hardware.',
      },
    ],
    examTakeaway:
      'Long-Term scheduler controls the Degree of Multiprogramming, Medium-Term scheduler reduces it temporarily via swapping, and Short-Term scheduler runs most frequently (milliseconds).',
  },

  15: {
    lecNumber: 15,
    headline: 'Context Switch Mechanics & Overhead',
    summary:
      'Traces the exact kernel sequence when the CPU switches from process P0 to process P1: handling an interrupt/syscall, saving P0 state into PCB0, restoring P1 state from PCB1, and resuming P1. Analyzes why context-switch time is pure overhead and how hardware architecture affects its latency.',
    diagramKind: 'context-switch-timeline',
    diagramCaption:
      'Dual-process execution timeline highlighting the non-productive kernel save/restore window between suspending P0 and resuming P1.',
    diagramHighlights: [
      'Save State -> PCB0',
      'Reload State <- PCB1',
      'Pure Overhead Window',
      'TLB & Cache Impact',
    ],
    keyConcepts: [
      {
        title: 'Save-and-Restore Sequence',
        detail:
          'On interrupt or syscall, the kernel saves outgoing PC, registers, and mode state into PCB0 and loads incoming registers and page-table base from PCB1.',
      },
      {
        title: 'Pure System Overhead',
        detail:
          'During the context-switch window neither process performs useful user computation, lowering effective CPU efficiency if switches are too frequent.',
      },
      {
        title: 'Direct vs Indirect Costs',
        detail:
          'Beyond saving registers, switching address spaces flushes or invalidates TLB entries and cools CPU L1/L2 caches, causing post-switch misses.',
      },
      {
        title: 'Hardware Support',
        detail:
          'Multiple register sets (register windows) and tagged TLBs (ASIDs) reduce context-switch latency from microseconds to sub-microsecond levels.',
      },
    ],
    formulaOrTrace:
      'Effective CPU Efficiency = T_run / (T_run + T_context_switch)   (switching too often shrinks T_run)',
    examTakeaway:
      'A mode switch (User -> Kernel -> same process User) does NOT require a full process context switch; a full context switch replaces the running process and its address-space mapping.',
  },

  16: {
    lecNumber: 16,
    headline: 'CPU Scheduler, Dispatcher & Preemption',
    summary:
      'Separates the decision-making role of the short-term CPU scheduler from the execution-switching role of the dispatcher. Identifies the four process state transitions where scheduling occurs and clarifies exactly which two differentiate preemptive from non-preemptive scheduling.',
    diagramKind: 'cpu-scheduler-dispatcher',
    diagramCaption:
      'Handoff from the CPU Scheduler selecting the next Ready PCB to the Dispatcher performing context switch, user-mode switch, and PC jump.',
    diagramHighlights: [
      'Scheduler (Policy)',
      'Dispatcher (Mechanism)',
      'Dispatch Latency',
      '4 Scheduling Points',
    ],
    keyConcepts: [
      {
        title: 'Scheduler vs Dispatcher',
        detail:
          'The scheduler chooses WHICH ready process gets the CPU next; the dispatcher performs the actual handoff to give that process control.',
      },
      {
        title: 'Three Dispatcher Duties',
        detail:
          '1) Perform the context switch, 2) switch CPU back to User Mode, and 3) jump to the saved PC location to resume the selected process.',
      },
      {
        title: 'Dispatch Latency',
        detail:
          'Total time taken by the dispatcher to stop one process and start another running; must be minimized for responsive and real-time systems.',
      },
      {
        title: 'Four Scheduling Decision Points',
        detail:
          'Non-preemptive triggers only on (1) Running->Waiting and (4) Terminated; preemptive also triggers on (2) Running->Ready and (3) Waiting->Ready.',
      },
    ],
    formulaOrTrace:
      'Non-preemptive decisions: {1: Run->Wait, 4: Exit}\nPreemptive decisions:     {1: Run->Wait, 2: Run->Ready, 3: Wait->Ready, 4: Exit}',
    examTakeaway:
      'If a scheduler only makes decisions at points 1 (blocks on I/O) and 4 (terminates), it is strictly non-preemptive; adding points 2 and 3 makes it preemptive.',
  },

  17: {
    lecNumber: 17,
    headline: 'CPU Scheduling Criteria & Core Metrics',
    summary:
      'Defines the five quantitative metrics used to evaluate every CPU scheduling algorithm: CPU Utilization, Throughput, Turnaround Time, Waiting Time, and Response Time. Establishes the exact exam formulas linking Arrival Time (AT), Burst Time (BT), Completion Time (CT), and First CPU Start.',
    diagramKind: 'cpu-scheduler-dispatcher',
    diagramCaption:
      'Process timing anatomy across arrival, ready-queue wait, first CPU response, burst execution, and final completion.',
    diagramHighlights: [
      'TAT = CT - AT',
      'WT = TAT - BT',
      'RT = First Start - AT',
      'Max Util/Thru, Min Times',
    ],
    keyConcepts: [
      {
        title: 'CPU Utilization & Throughput',
        detail:
          'Utilization measures % of time CPU stays busy (maximize); Throughput counts completed processes per unit time (maximize).',
      },
      {
        title: 'Turnaround Time (TAT)',
        detail:
          'Total elapsed time from process submission (AT) to completion (CT), encompassing ready-queue wait, CPU bursts, and I/O wait.',
      },
      {
        title: 'Waiting Time (WT)',
        detail:
          'Cumulative time spent strictly waiting in the Ready Queue; scheduling algorithms directly control WT without changing Burst Time.',
      },
      {
        title: 'Response Time (RT)',
        detail:
          'Time from submission until the FIRST CPU response—critical for interactive time-sharing systems; equals WT in non-preemptive scheduling.',
      },
    ],
    formulaOrTrace:
      'TAT = CT - AT  |  WT = TAT - BT  |  RT = First_CPU_Start - AT\n(Non-preemptive single-burst: RT === WT)',
    examTakeaway:
      'In any non-preemptive CPU-only schedule, Response Time always equals Waiting Time; in preemptive schedules (RR, SRTF), Response Time is often much smaller than Waiting Time.',
  },

  18: {
    lecNumber: 18,
    headline: 'First-Come First-Served (FCFS) & Convoy Effect',
    summary:
      'Walks through non-preemptive First-Come First-Served (FCFS) scheduling using a FIFO ready queue and complete Gantt chart trace. Demonstrates the Convoy Effect—where short I/O-bound jobs pile up behind one long CPU-bound process, inflating average waiting time dramatically.',
    diagramKind: 'gantt-fcfs',
    diagramCaption:
      'FCFS Gantt chart comparing heavy-first arrival order (Convoy Effect) against short-first ordering to expose the jump in average waiting time.',
    diagramHighlights: [
      'Non-Preemptive FIFO',
      'Zero Starvation',
      'Convoy Effect Penalty',
      'Arrival-Order Sensitive',
    ],
    keyConcepts: [
      {
        title: 'Strict FIFO Dispatch',
        detail:
          'Processes execute to completion in exact arrival order; tie-breaking defaults to lowest Process ID (PID).',
      },
      {
        title: 'Convoy Effect',
        detail:
          'When a long CPU-bound process arrives ahead of many short processes, every short process waits for the giant burst to finish, ruining average WT.',
      },
      {
        title: 'Zero Starvation Guarantee',
        detail:
          'Because every burst is finite and no newer process can cut ahead in the FIFO queue, every admitted job eventually runs.',
      },
      {
        title: 'Idle CPU Gaps',
        detail:
          'If the ready queue empties before the next Arrival Time, draw an explicit IDLE block on the Gantt chart up to the next AT.',
      },
    ],
    formulaOrTrace:
      'P1(24), P2(3), P3(3) at AT=0:\nOrder P1->P2->P3: WT = (0 + 24 + 27)/3 = 17.0 (Convoy Effect)\nOrder P2->P3->P1: WT = (0 + 3 + 6)/3   = 3.0',
    examTakeaway:
      'FCFS is simple and starvation-free, yet suffers severely from the Convoy Effect—simply moving one long burst to the back can cut average waiting time by more than 5x.',
  },

  19: {
    lecNumber: 19,
    headline: 'Non-Preemptive Shortest Job First (SJF) — Solved Example',
    summary:
      'Solves a complete Non-Preemptive Shortest Job First (SJF) scheduling problem with distinct arrival times, building the Gantt chart and computing CT, TAT, and WT. Shows why SJF selects the minimum burst only from processes already arrived and why it is provably optimal for average waiting time.',
    diagramKind: 'gantt-sjf-srtf',
    diagramCaption:
      'Non-preemptive SJF Gantt chart selecting the shortest burst among currently arrived processes at each completion boundary.',
    diagramHighlights: [
      'Arrived-Only Pool',
      'Minimum Burst Wins',
      'Optimal Avg WT',
      'Starvation Risk',
    ],
    keyConcepts: [
      {
        title: 'Arrival-Constrained Selection',
        detail:
          'At each decision instant t, consider ONLY processes with AT <= t; never schedule a shorter future job that has not yet arrived.',
      },
      {
        title: 'Provably Optimal Average WT',
        detail:
          'Moving a shorter job ahead of a longer job reduces the short job wait more than it increases the long job wait, minimizing mean WT.',
      },
      {
        title: 'Burst-Length Prediction Challenge',
        detail:
          'True future CPU burst length is unknown in real OSes, so practical systems estimate it via exponential averaging of past bursts.',
      },
      {
        title: 'Starvation of Long Jobs',
        detail:
          'A continuous stream of short arrivals can indefinitely postpone a long CPU-bound process.',
      },
    ],
    formulaOrTrace:
      'At completion time t: pick argmin(BT_i) over {P_i | AT_i <= t & unfinished}\nTie-breaker: smaller AT, then smaller PID  |  Exp avg: tau_(n+1) = alpha*t_n + (1-alpha)*tau_n',
    examTakeaway:
      'Always check Arrival Time before picking the shortest burst—picking a short job with AT > current time is the #1 mistake on non-preemptive SJF numericals.',
  },

  20: {
    lecNumber: 20,
    headline: 'Preemptive SJF (SRTF) — Solved Example',
    summary:
      'Works through a full Preemptive SJF—also called Shortest Remaining Time First (SRTF)—example where newly arriving short bursts interrupt the currently executing process. Tracks remaining burst times at every arrival event and computes TAT, WT, and RT across split Gantt intervals.',
    diagramKind: 'gantt-sjf-srtf',
    diagramCaption:
      'Preemptive SRTF Gantt chart showing mid-burst preemptions whenever an arriving process has a strictly shorter remaining burst.',
    diagramHighlights: [
      'Check at Every Arrival',
      'Strict < for Preemption',
      'Remaining Burst Table',
      'Minimum Overall Avg WT',
    ],
    keyConcepts: [
      {
        title: 'Arrival-Triggered Preemption',
        detail:
          'Preemption decisions only need to be checked when a new process arrives (or when the running process finishes)—not randomly mid-interval.',
      },
      {
        title: 'Strict Inequality Rule',
        detail:
          'Preempt the running process ONLY if Remaining(new) < Remaining(current); on a tie, let the currently running process continue to avoid extra switches.',
      },
      {
        title: 'Fragmented Execution Accounting',
        detail:
          'Use the FINAL completion timestamp CT (last Gantt block of a process) for TAT = CT - AT, and always subtract ORIGINAL full BT for WT = TAT - BT.',
      },
      {
        title: 'Response Time vs Waiting Time',
        detail:
          'Because a process can start early, get preempted, and resume later, RT (First Start - AT) is often strictly smaller than total WT.',
      },
    ],
    formulaOrTrace:
      'P1(AT=0,BT=8), P2(AT=1,BT=4), P3(AT=2,BT=9), P4(AT=3,BT=5):\nGantt: |P1:0-1|P2:1-5|P4:5-10|P1:10-17|P3:17-26|\nAvg WT = (9 + 0 + 15 + 2)/4 = 6.5 ms',
    examTakeaway:
      'In SRTF, subtract the ORIGINAL total burst time (not the last remaining fragment) when computing WT = TAT - BT, and never preempt on equal remaining time.',
  },

  21: {
    lecNumber: 21,
    headline: 'GATE Solved Example: Preemptive SJF & Tie-Breaking',
    summary:
      'Solves a GATE previous-year Preemptive SJF question focusing on disciplined remaining-time updates, deterministic tie-breaking when two ready processes share identical remaining bursts, and fast tabular verification of average waiting and turnaround times.',
    diagramKind: 'gantt-sjf-srtf',
    diagramCaption:
      'GATE SRTF trace demonstrating FCFS arrival-order tie-breaking when two ready processes match in remaining burst time.',
    diagramHighlights: [
      'Remaining Time Ledger',
      'FCFS Tie-Breaking',
      'Zero-Preempt on Tie',
      'Tabular Sanity Check',
    ],
    keyConcepts: [
      {
        title: 'Tie-Breaking Hierarchy',
        detail:
          'If a newly arrived job ties the running job remaining burst, keep running; among waiting jobs with equal remaining burst, break ties by earlier AT then lower PID.',
      },
      {
        title: 'Event-Driven Stepping',
        detail:
          'Jump directly from one arrival timestamp to the next rather than stepping 1 unit at a time once all future arrivals are known.',
      },
      {
        title: 'Total Busy-Time Audit',
        detail:
          'Verify that the sum of all non-idle Gantt block widths equals Sum(BT_i) before computing final averages.',
      },
      {
        title: 'Waiting Time Double-Check',
        detail:
          'Cross-check WT both algebraically (TAT - BT) and visually by summing each process idle gaps between AT and CT.',
      },
    ],
    formulaOrTrace:
      'Audit Checklist:\n1) Sum(Gantt busy intervals) == Sum(BT_i)\n2) Once all processes arrive (t >= max AT), schedule finishes in pure non-preemptive SJF order!',
    examTakeaway:
      'Once current time reaches the largest Arrival Time (t >= max AT), no further preemptions can ever occur—simply drain the remaining processes in ascending remaining-burst order.',
  },

  22: {
    lecNumber: 22,
    headline: 'GATE Solved Example 1: Shortest Remaining Time First',
    summary:
      'Works through GATE Solved Example 1 on SRTF, pinpointing exact preemption instants as shorter jobs arrive and validating every Completion Time, Turnaround Time, and Waiting Time via arithmetic invariants.',
    diagramKind: 'gantt-sjf-srtf',
    diagramCaption:
      'Step-by-step SRTF timeline isolating arrival-time preemption checks and verifying completion timestamps across split bursts.',
    diagramHighlights: [
      'Arrival Comparison Gate',
      'Remaining Burst Decrement',
      'Preemption Point Audit',
      'Exact Avg TAT & WT',
    ],
    keyConcepts: [
      {
        title: 'Decrement Before Compare',
        detail:
          'When a new process arrives at t_new, first subtract (t_new - t_prev) from the running process remaining burst BEFORE comparing.',
      },
      {
        title: 'Multiple Preemptions on One Job',
        detail:
          'A long initial job may be interrupted multiple times by successively arriving short jobs, accumulating multiple waiting intervals.',
      },
      {
        title: 'Context-Switch Counting',
        detail:
          'Count process switches strictly at boundaries where the PID changes between consecutive Gantt blocks (excluding initial load and final exit unless specified).',
      },
      {
        title: 'Average TAT Shortcut',
        detail:
          'Avg TAT = (Sum(CT_i) - Sum(AT_i)) / n, and Avg WT = Avg TAT - (Sum(BT_i) / n)—an instant exam cross-check.',
      },
    ],
    formulaOrTrace:
      'Avg_TAT = (Sum(CT) - Sum(AT)) / n\nAvg_WT  = Avg_TAT - Sum(BT) / n   (catches arithmetic slips immediately)',
    examTakeaway:
      'Always decrement the running process remaining burst up to the arrival timestamp BEFORE comparing it against the arriving job burst.',
  },

  23: {
    lecNumber: 23,
    headline: 'GATE Solved Example 2: Staggered-Arrival SRTF',
    summary:
      'Solves GATE Solved Example 2 on SRTF featuring tightly staggered arrivals where multiple short bursts interleave closely. Reinforces clean remaining-time bookkeeping, exact average turnaround calculation, and distinguishing preemption counts from total Gantt segments.',
    diagramKind: 'gantt-sjf-srtf',
    diagramCaption:
      'Tightly staggered SRTF schedule illustrating cascading preemptions and how remaining-time queues resolve once all jobs arrive.',
    diagramHighlights: [
      'Cascading Preemptions',
      'Staggered Arrivals',
      'Gantt Segment Count',
      'Zero-Idle Verification',
    ],
    keyConcepts: [
      {
        title: 'Cascading Preemption Chains',
        detail:
          'If P1 is preempted by P2, and P2 is later preempted by P3, both P1 and P2 sit in the ready pool ordered by remaining burst.',
      },
      {
        title: 'Idle-Gap Re-Entry',
        detail:
          'If all arrived processes finish before the next arrival, advance clock to the next AT—never carry negative waiting time.',
      },
      {
        title: 'Completion vs Preemption',
        detail:
          'A process finishing its burst naturally is a normal dispatch, NOT a preemption—important when GATE asks for exact preemption count.',
      },
      {
        title: 'Minimal-Space Table Layout',
        detail:
          'Write remaining burst updates inline as crossed-out numbers next to each process row so you never lose track mid-exam.',
      },
    ],
    formulaOrTrace:
      'At arrival t: Rem[curr] -= (t - last_t)\nIf Rem[arrived] < Rem[curr]: preempt curr -> run arrived\nElse: keep curr running and insert arrived into ready pool',
    examTakeaway:
      'Distinguish "number of preemptions" (forced mid-burst interruptions) from "total context switches" (every PID change, including switches after a process completes).',
  },

  24: {
    lecNumber: 24,
    headline: 'GATE Solved Example: Longest Remaining Time First (LRTF)',
    summary:
      'Solves a GATE problem on Longest Remaining Time First (LRTF)—the preemptive dual of SRTF—where the CPU always executes the ready process with the largest remaining burst. Demonstrates why LRTF forces frequent 1-unit alternations once remaining times equalize.',
    diagramKind: 'gantt-sjf-srtf',
    diagramCaption:
      'Preemptive LRTF execution trace showing remaining bursts converging toward equal values and alternating unit-by-unit under lowest-PID tie-breaking.',
    diagramHighlights: [
      'Max Remaining Burst Wins',
      '1-Unit Equalization Loop',
      'Lowest-PID Tie-Breaker',
      'Simultaneous Finish Burst',
    ],
    keyConcepts: [
      {
        title: 'Preemptive Longest-First Rule',
        detail:
          'At every 1-unit time tick, pick the arrived process with the strictly largest remaining burst time.',
      },
      {
        title: 'Why Unit-by-Unit Stepping Matters',
        detail:
          'Unlike SRTF (which stays with the shortest job), executing the longest job shrinks its remaining time by 1, causing it to tie or fall below peers every single tick!',
      },
      {
        title: 'Lowest-PID Tie-Breaking',
        detail:
          'Standard GATE LRTF convention breaks equal remaining-burst ties in favor of the smallest PID, producing cyclic alternation until all tied jobs finish together.',
      },
      {
        title: 'High Turnaround & Context Switches',
        detail:
          'Because LRTF keeps every process alive until the final few time units, average TAT and context-switch overhead are dramatically worse than SJF/SRTF.',
      },
    ],
    formulaOrTrace:
      'Once k processes tie at remaining burst r (lowest-PID tie-break):\nThey cycle P_1, P_2, ..., P_k for 1 unit each across r rounds -> finish at t+k*r-(k-1) .. t+k*r',
    examTakeaway:
      'In LRTF, NEVER run a process to completion in one block—as soon as its remaining burst drops below a ready peer after 1 unit, it immediately yields!',
  },

  25: {
    lecNumber: 25,
    headline: 'Introduction to Round Robin (RR) Scheduling',
    summary:
      'Introduces preemptive Round Robin (RR) scheduling built for interactive time-sharing systems using a circular FIFO ready queue and fixed time quantum q. Analyzes the fundamental tradeoff between interactive response time and context-switch overhead as q varies.',
    diagramKind: 'gantt-rr',
    diagramCaption:
      'Round Robin circular ready-queue cycle giving each runnable process up to one time quantum q before preempting it to the tail.',
    diagramHighlights: [
      'Circular FIFO Queue',
      'Fixed Time Quantum q',
      'Bounded Response Time',
      'q -> inf Becomes FCFS',
    ],
    keyConcepts: [
      {
        title: 'Fair Time-Slicing',
        detail:
          'Each ready process runs for at most q time units; if unfinished, a timer interrupt preempts it and appends its PCB to the tail of the ready queue.',
      },
      {
        title: 'Bounded Response Time',
        detail:
          'With n ready processes and quantum q, no process waits longer than (n - 1) * q time units before its next CPU slice—guaranteeing zero starvation.',
      },
      {
        title: 'Too Large vs Too Small Quantum',
        detail:
          'If q >= max(BT), RR degenerates into FCFS; if q approaches context-switch latency, CPU efficiency collapses under switching overhead.',
      },
      {
        title: 'Rule of Thumb for q',
        detail:
          'In practice, q is sized (10–100 ms) so roughly 80% of CPU bursts finish within a single time quantum.',
      },
    ],
    formulaOrTrace:
      'Max wait before next turn = (n - 1) * q\n80% rule: choose q larger than ~80% of typical CPU bursts, and q >> T_context_switch',
    examTakeaway:
      'Round Robin completely eliminates starvation and bounds response time, but setting q too small increases context switches without necessarily lowering average turnaround time.',
  },

  26: {
    lecNumber: 26,
    headline: 'Solved Example 1: Round Robin Ready-Queue Tracing',
    summary:
      'Works through Solved Example 1 on Round Robin scheduling by maintaining an explicit step-by-step FIFO Ready Queue alongside the Gantt chart. Demonstrates exact handling of processes finishing early (mid-quantum) and inserting newly arriving processes before re-enqueueing an expired process.',
    diagramKind: 'gantt-rr',
    diagramCaption:
      'Paired Round Robin Gantt chart and FIFO Ready Queue trace showing mid-quantum completions and arrival-before-requeue ordering.',
    diagramHighlights: [
      'Explicit Ready Queue',
      'Early Finish Releases CPU',
      'New Arrivals Enqueue First',
      'CT / TAT / WT Table',
    ],
    keyConcepts: [
      {
        title: 'Never Trace RR Without a Ready Queue',
        detail:
          'Writing the live FIFO queue next to the Gantt chart prevents misplacing re-queued processes behind or ahead of fresh arrivals.',
      },
      {
        title: 'Mid-Quantum Completion',
        detail:
          'If a process has Remaining < q, it releases the CPU immediately upon finishing—the next process starts early without wasting the leftover quantum.',
      },
      {
        title: 'Arrival Before Re-Enqueue Convention',
        detail:
          'All processes arriving during (or at the boundary of) a quantum enter the tail of the Ready Queue BEFORE the preempted running process is appended.',
      },
      {
        title: 'Metric Extraction',
        detail:
          'Record CT from the final Gantt slice of each process, compute TAT = CT - AT, WT = TAT - BT, and RT = First Slice Start - AT.',
      },
    ],
    formulaOrTrace:
      'Each dispatch of P:\nrun = min(Rem[P], q);  t += run;  Rem[P] -= run;\n1) Enqueue all newly arrived processes with AT <= t\n2) If Rem[P] > 0: enqueue P at tail of Ready Queue',
    examTakeaway:
      'Always enqueue newly arrived processes (AT <= t) BEFORE pushing the quantum-expired process back to the tail of the Ready Queue.',
  },

  27: {
    lecNumber: 27,
    headline: 'GATE Solved Example 2: Round Robin Ties & Context Switches',
    summary:
      'Solves GATE Solved Example 2 on Round Robin scheduling, focusing on simultaneous arrival-and-expiry edge cases, rapid turnaround/waiting calculation, and exact context-switch counting across multi-quantum bursts.',
    diagramKind: 'gantt-rr',
    diagramCaption:
      'GATE Round Robin schedule highlighting simultaneous arrival/expiry queue placement and exact context-switch boundary counting.',
    diagramHighlights: [
      'Simultaneous Arrival/Expiry',
      'Context-Switch Count',
      'Single-Process Self-Run',
      'GATE Metric Audit',
    ],
    keyConcepts: [
      {
        title: 'Simultaneous Arrival & Preemption',
        detail:
          'Under standard textbook/GATE convention, a process arriving at exact time t enters the Ready Queue ahead of the process whose quantum expires at t.',
      },
      {
        title: 'Lone Process Exception',
        detail:
          'If a process quantum expires while the Ready Queue is empty, it immediately resumes the next slice—no other process takes the CPU.',
      },
      {
        title: 'Counting Context Switches',
        detail:
          'Count strictly the transitions where PID(slice k+1) != PID(slice k); self-continuations do not swap address spaces.',
      },
      {
        title: 'Checking Quantum Sensitivity',
        detail:
          'Increasing q does NOT monotonically decrease average turnaround time—turnaround time can fluctuate unpredictably with q.',
      },
    ],
    formulaOrTrace:
      'Context Switches = count of adjacent Gantt blocks with PID_i != PID_(i+1)\nCheck invariant: Sum(all Gantt slice lengths) == Sum(BT_i)',
    examTakeaway:
      'Average turnaround time in Round Robin does NOT always improve when you increase the time quantum—it depends on how bursts align with multiples of q.',
  },

  28: {
    lecNumber: 28,
    headline: 'Non-Preemptive Priority Scheduling — Solved Example',
    summary:
      'Walks through a worked Non-Preemptive Priority Scheduling numerical with arrival times, clarifying priority polarity conventions, Gantt chart construction, and average TAT/WT computation. Explains indefinite blocking (starvation) of low-priority processes and how Aging solves it.',
    diagramKind: 'gantt-priority',
    diagramCaption:
      'Non-preemptive priority schedule dispatching the highest-priority arrived job to completion and illustrating aging to prevent starvation.',
    diagramHighlights: [
      'Highest Priority Arrived',
      'Check Polarity Convention',
      'Starvation (Indefinite Block)',
      'Aging Priority Boost',
    ],
    keyConcepts: [
      {
        title: 'Verify Priority Polarity First',
        detail:
          'Some questions treat lower numbers as higher priority (Unix nice/0 = highest), while others treat higher numbers as higher priority—always check the stem!',
      },
      {
        title: 'Arrived-Only Non-Preemptive Pick',
        detail:
          'Once dispatched, a process runs to completion even if a higher-priority process arrives mid-burst; break priority ties by FCFS.',
      },
      {
        title: 'SJF as a Special Case',
        detail:
          'Non-preemptive SJF is simply Priority Scheduling where priority is the inverse of the predicted CPU burst time.',
      },
      {
        title: 'Aging Prevents Starvation',
        detail:
          'Gradually increasing the priority of waiting processes over time guarantees every low-priority job eventually rises to the top and runs.',
      },
    ],
    formulaOrTrace:
      'At completion t: pick highest-priority unfinished P_i with AT_i <= t (FCFS on ties)\nAging rule: effective_priority(t) = base_priority + floor(wait_time / delta)',
    examTakeaway:
      'The fastest way to lose full marks on a Priority Scheduling question is misreading whether "1" means highest priority or lowest priority—underline the convention before drawing.',
  },

  29: {
    lecNumber: 29,
    headline: 'Preemptive Priority Scheduling — Solved Example',
    summary:
      'Solves a Preemptive Priority Scheduling numerical where any arriving process with strictly higher priority immediately preempts the currently running process. Contrasts preemptive response times and Gantt fragmentation against the non-preemptive variant.',
    diagramKind: 'gantt-priority',
    diagramCaption:
      'Preemptive priority Gantt chart showing immediate mid-burst handoffs whenever a strictly higher-priority process arrives.',
    diagramHighlights: [
      'Strict Higher Priority Preempts',
      'Equal Priority Keeps Running',
      'Lower Interactive RT',
      'Aging Still Required',
    ],
    keyConcepts: [
      {
        title: 'Immediate Arrival Preemption',
        detail:
          'Whenever a new process arrives with strictly higher priority than the running job, save remaining burst of the current job and dispatch the arrival.',
      },
      {
        title: 'Equal Priority Non-Preemption',
        detail:
          'If an arriving process has the exact SAME priority as the running process, do NOT preempt—let the running process finish (FCFS tie-break).',
      },
      {
        title: 'Urgent-Job Responsiveness',
        detail:
          'Preemptive priority cuts response time for high-priority tasks dramatically compared to non-preemptive priority, at the cost of extra context switches.',
      },
      {
        title: 'Priority Inversion Awareness',
        detail:
          'Preemptive priority can suffer starvation (solved by aging) and priority inversion when a low-priority task holds a lock needed by a high-priority task.',
      },
    ],
    formulaOrTrace:
      'On arrival of P_new at t: Rem[curr] -= (t - last_t)\nIf Prio(P_new) > Prio(curr): preempt curr -> run P_new\nElse: keep curr running (even on equal priority)',
    examTakeaway:
      'Just like SRTF, Preemptive Priority only preempts on STRICTLY higher priority—equal-priority arrivals wait behind the currently running job.',
  },

  30: {
    lecNumber: 30,
    headline: 'Multilevel Queue (MLQ) vs Multilevel Feedback Queue (MLFQ)',
    summary:
      'Contrasts static Multilevel Queue (MLQ) scheduling—which permanently binds jobs to fixed priority classes—with adaptive Multilevel Feedback Queue (MLFQ) scheduling that moves processes between queues based on observed CPU burst behavior. Explains how MLFQ favors short I/O-bound jobs without requiring burst-length predictions.',
    diagramKind: 'gantt-mlfq',
    diagramCaption:
      'Multi-tier queue hierarchy contrasting static MLQ class assignment against dynamic MLFQ demotion and aging promotion arrows.',
    diagramHighlights: [
      'MLQ: Fixed Class Binding',
      'MLFQ: Dynamic Demotion',
      'Progressive Quanta',
      'Aging Boost to Top',
    ],
    keyConcepts: [
      {
        title: 'Multilevel Queue (MLQ)',
        detail:
          'Partitions processes permanently into classes (e.g., system, interactive, batch) with per-queue algorithms and strict priority or time-slice sharing across queues.',
      },
      {
        title: 'MLFQ Demotion Behavior',
        detail:
          'New jobs start in the highest-priority short-quantum queue; CPU-bound jobs that exhaust their quantum are demoted to lower queues with larger quanta.',
      },
      {
        title: 'Interactive & I/O-Bound Bias',
        detail:
          'I/O-bound processes yield before exhausting their small quantum, staying in top queues and receiving near-SJF responsiveness without knowing burst lengths.',
      },
      {
        title: 'Starvation Prevention via Aging',
        detail:
          'Periodically boosting long-waiting jobs from lower queues back to the top queue eliminates starvation of batch workloads.',
      },
    ],
    formulaOrTrace:
      'Typical 3-Tier MLFQ: Q0 (RR, q=8ms) -> Q1 (RR, q=16ms) -> Q2 (FCFS)\nExhausts Q0 quantum -> demote to Q1; Exhausts Q1 -> demote to Q2; Waits too long -> promote to Q0',
    examTakeaway:
      'MLQ never moves a process between queues (low overhead, inflexible), whereas MLFQ dynamically moves processes across queues to approximate SJF without knowing future bursts.',
  },

  31: {
    lecNumber: 31,
    headline: 'Solved Example: Multilevel Feedback Queue (MLFQ)',
    summary:
      'Traces a complete Multilevel Feedback Queue numerical across tiered queues with escalating quanta (e.g., Q0 RR, Q1 RR, Q2 FCFS). Tracks every arrival, preemption by higher-tier arrivals, demotion upon quantum exhaustion, and final CT, TAT, and WT values.',
    diagramKind: 'gantt-mlfq',
    diagramCaption:
      'Worked MLFQ timeline showing processes entering Q0, demoting to Q1 and Q2 on quantum expiry, and preempting lower queues on new arrivals.',
    diagramHighlights: [
      'Strict Tier Precedence',
      'Demote on Quantum Expiry',
      'Higher-Queue Preemption',
      'Bottom-Tier FCFS Drain',
    ],
    keyConcepts: [
      {
        title: 'Strict Inter-Queue Priority',
        detail:
          'A process in Q1 runs ONLY when Q0 is completely empty; a process in Q2 runs ONLY when both Q0 and Q1 are empty.',
      },
      {
        title: 'Higher-Queue Arrival Preemption',
        detail:
          'If a brand-new job arrives in Q0 while a Q1/Q2 job is executing, Q0 immediately preempts the lower-tier process.',
      },
      {
        title: 'Tracking Remaining Burst Across Tiers',
        detail:
          'Record remaining burst after each tier slice: Q0 trims up to q0, Q1 trims up to q1, and Q2 runs the remainder to completion in FCFS order.',
      },
      {
        title: 'Multi-Queue State Bookkeeping',
        detail:
          'Maintain one compact FIFO list per queue level (Q0, Q1, Q2) alongside the Gantt chart to avoid losing preempted lower-tier jobs.',
      },
    ],
    formulaOrTrace:
      'Example trace (Q0: RR q=4, Q1: RR q=8, Q2: FCFS) for P(BT=15):\nQ0 runs 4 (Rem=11) -> demote Q1 -> Q1 runs 8 (Rem=3) -> demote Q2 -> Q2 runs 3 (Done)',
    examTakeaway:
      'Never run a Q1 or Q2 process while ANY job sits in Q0—and remember to check whether a new Q0 arrival preempts an ongoing lower-tier slice.',
  },

  32: {
    lecNumber: 32,
    headline: 'Scheduling Real-Time Processes',
    summary:
      'Introduces Real-Time Operating Systems (RTOS), separating Soft Real-Time (preference for critical tasks without hard guarantees) from Hard Real-Time (missing a deadline equals system failure). Defines periodic task parameters (execution time C, deadline D, period P) and the latency components bounded by real-time kernels.',
    diagramKind: 'realtime-rms-edf',
    diagramCaption:
      'Periodic real-time task model showing release period P, execution time C, deadline D, and bounded interrupt + dispatch latency.',
    diagramHighlights: [
      'Soft vs Hard Real-Time',
      '0 <= C <= D <= P',
      'Interrupt Latency',
      'Dispatch Latency',
    ],
    keyConcepts: [
      {
        title: 'Soft vs Hard Real-Time',
        detail:
          'Soft RT degrades gracefully on occasional misses (video streaming); Hard RT demands provable worst-case deadline compliance (airbags, flight control).',
      },
      {
        title: 'Periodic Task Parameters',
        detail:
          'Each periodic task i is defined by worst-case execution time C_i, relative deadline D_i, and period P_i satisfying 0 <= C_i <= D_i <= P_i.',
      },
      {
        title: 'Event Latency = Interrupt + Dispatch',
        detail:
          'Total reaction time from event arrival to service start equals Interrupt Latency (save state + vector ISR) plus Dispatch Latency (preempt + context switch).',
      },
      {
        title: 'Preemptive Priority Kernel Requirement',
        detail:
          'Hard real-time kernels must eliminate long non-preemptive kernel paths and bound worst-case lock hold times to keep dispatch latency deterministic.',
      },
    ],
    formulaOrTrace:
      'Periodic Task Constraint: 0 <= C_i <= D_i <= P_i  |  Task Utilization: U_i = C_i / P_i\nEvent Latency = Interrupt Latency + Dispatch Latency',
    examTakeaway:
      'Real-time does NOT simply mean "fast"—it means DETERMINISTIC and predictable so every task meets its worst-case deadline guarantee.',
  },

  33: {
    lecNumber: 33,
    headline: 'Rate Monotonic Scheduling (RMS)',
    summary:
      'Covers Rate Monotonic Scheduling (RMS), the optimal static-priority preemptive algorithm for periodic real-time tasks where shorter period strictly implies higher priority. Derives and applies the Liu-Layland sufficient CPU utilization bound n(2^(1/n) - 1) to test schedulability.',
    diagramKind: 'realtime-rms-edf',
    diagramCaption:
      'Rate Monotonic static-priority timeline where shorter-period task T1 preempts longer-period task T2 at every release boundary.',
    diagramHighlights: [
      'Shorter Period = Higher Prio',
      'Static Fixed Priorities',
      'U <= n(2^(1/n) - 1)',
      'Asymptotic Bound ~69.3%',
    ],
    keyConcepts: [
      {
        title: 'Period-Inverse Priority Assignment',
        detail:
          'Tasks with higher frequency (smaller period P_i) receive permanently higher static priority; priorities never change at runtime.',
      },
      {
        title: 'Optimality Among Static Algorithms',
        detail:
          'If a periodic task set with D_i = P_i cannot be scheduled by RMS, NO other fixed-priority algorithm can schedule it either.',
      },
      {
        title: 'Liu-Layland Utilization Bound',
        detail:
          'If Sum(C_i / P_i) <= n(2^(1/n) - 1) (82.8% for n=2, 77.9% for n=3, ln(2) ~= 69.3% as n->inf), schedulability is guaranteed.',
      },
      {
        title: 'Sufficient, Not Necessary',
        detail:
          'If total utilization lies between the RMS bound and 1.0, the task set MIGHT still be schedulable—you must draw the timeline or run response-time analysis.',
      },
    ],
    formulaOrTrace:
      'U = Sum(C_i / P_i) <= n * (2^(1/n) - 1)\nn=1: 1.000 | n=2: 0.828 | n=3: 0.779 | n->inf: ln(2) ~= 0.693',
    examTakeaway:
      'Exceeding the Liu-Layland bound (e.g., U = 0.85 for n=2) does NOT automatically mean RMS fails—the bound is only SUFFICIENT, so always verify via the hyperperiod timeline!',
  },

  34: {
    lecNumber: 34,
    headline: 'GATE Solved Example: Rate Monotonic Scheduling Verification',
    summary:
      'Solves a GATE previous-year Rate Monotonic Scheduling problem by computing total periodic CPU utilization, comparing it against the Liu-Layland bound, and constructing the exact preemptive hyperperiod timeline (LCM of periods) to verify deadline hits or misses.',
    diagramKind: 'realtime-rms-edf',
    diagramCaption:
      'Hyperperiod RMS verification schedule testing whether every periodic release completes before its next period boundary.',
    diagramHighlights: [
      'Compute U = Sum(C_i/P_i)',
      'Check Against RMS Bound',
      'Draw up to LCM(P_i)',
      'Spot Exact Deadline Miss',
    ],
    keyConcepts: [
      {
        title: 'Three-Zone Utilization Test',
        detail:
          'U > 1.0: impossible under any uniprocessor scheduler; U <= bound: guaranteed schedulable; bound < U <= 1.0: inconclusive, must simulate.',
      },
      {
        title: 'Critical Instant Theorem',
        detail:
          'Release all periodic tasks simultaneously at t = 0—if every task meets its first deadline from this worst-case phasing, the schedule is valid.',
      },
      {
        title: 'Hyperperiod Simulation',
        detail:
          'Simulate preemptive static-priority execution up to H = LCM(P_1, P_2, ..., P_n) (or first missed deadline) assigning priority to smallest P_i.',
      },
      {
        title: 'Harmonic Period Shortcut',
        detail:
          'When all periods are integer multiples of one another (e.g., 20, 40, 80), RMS achieves up to 100% CPU utilization without missing deadlines.',
      },
    ],
    formulaOrTrace:
      'Example: T1(C=20, P=50), T2(C=35, P=100)\nU = 20/50 + 35/100 = 0.75 <= 0.828 -> Guaranteed!\nCounterexample: T1(25,50), T2(35,80) -> U=0.9375 > 0.828 -> T2 finishes at 85 > 80 (MISS)',
    examTakeaway:
      'In GATE RMS problems where U lies between n(2^(1/n)-1) and 1.0, never guess "not schedulable"—simulate from t=0 up to the lowest-priority task first deadline to be 100% certain.',
  },

  35: {
    lecNumber: 35,
    headline: 'Earliest Deadline First (EDF) Scheduling',
    summary:
      'Explains Earliest Deadline First (EDF), the optimal dynamic-priority real-time scheduler that always runs the ready task with the nearest absolute deadline. Proves why EDF achieves up to 100% uniprocessor utilization and rescues periodic task sets that fail under static RMS.',
    diagramKind: 'realtime-rms-edf',
    diagramCaption:
      'EDF dynamic-priority timeline showing priorities shifting at each task release so the closest absolute deadline always executes first.',
    diagramHighlights: [
      'Dynamic Priority = 1/Deadline',
      'Nearest Absolute Deadline',
      'U <= 1.0 Necessary & Suff.',
      'Outperforms Static RMS',
    ],
    keyConcepts: [
      {
        title: 'Dynamic Priority Assignment',
        detail:
          'Whenever a task becomes runnable, it announces its absolute deadline; the scheduler dynamically assigns highest priority to the earliest deadline.',
      },
      {
        title: '100% Utilization Schedulability',
        detail:
          'For independent preemptive periodic tasks with D_i = P_i on a single CPU, EDF is schedulable IF AND ONLY IF Sum(C_i / P_i) <= 1.0.',
      },
      {
        title: 'No Periodic Restriction Needed',
        detail:
          'Unlike RMS, EDF handles aperiodic and sporadic tasks naturally because priority depends only on the current absolute deadline.',
      },
      {
        title: 'Practical Overhead Tradeoff',
        detail:
          'EDF requires dynamic deadline tracking on every release and exhibits unpredictable domino-effect misses if CPU load transiently exceeds 100%.',
      },
    ],
    formulaOrTrace:
      'EDF Uniprocessor Condition (D_i = P_i):  Sum(C_i / P_i) <= 1.0  (Necessary & Sufficient!)\nExample T1(25,50), T2(35,80): U = 0.9375 <= 1.0 -> RMS FAILS, EDF SUCCEEDS',
    examTakeaway:
      'For periodic tasks with D_i = P_i on one CPU, Sum(C_i / P_i) <= 1 is BOTH necessary and sufficient for EDF—no simulation is needed to prove schedulability!',
  },

  36: {
    lecNumber: 36,
    headline: 'Interprocess Communication: Shared Memory, Message Passing & Signals',
    summary:
      'Compares the two primary IPC models—Shared Memory and Message Passing—alongside asynchronous POSIX signals for cooperating processes. Breaks down setup overhead versus data-transfer speed, direct versus indirect (mailbox) naming, and synchronous versus asynchronous send/receive semantics.',
    diagramKind: 'ipc-shared-vs-msg',
    diagramCaption:
      'Side-by-side IPC architecture comparing direct user-space Shared Memory reads/writes against kernel-buffered Message Passing queues.',
    diagramHighlights: [
      'Shared Memory (Fast User Access)',
      'Message Passing (Kernel Buffer)',
      'Direct vs Mailbox Naming',
      'Asynchronous Signals',
    ],
    keyConcepts: [
      {
        title: 'Shared Memory Model',
        detail:
          'Kernel maps a common memory region into both processes once; thereafter reads/writes run at RAM speed with zero syscalls, but apps must synchronize access.',
      },
      {
        title: 'Message Passing Model',
        detail:
          'Processes exchange structured packets via kernel send()/receive() syscalls; safer for small data and distributed nodes, but incurs kernel copy overhead.',
      },
      {
        title: 'Direct vs Indirect & Blocking Semantics',
        detail:
          'Direct naming targets explicit PIDs while indirect naming uses mailboxes/ports; blocking send + blocking receive forms a strict rendezvous.',
      },
      {
        title: 'Asynchronous Signals',
        detail:
          'Lightweight kernel-delivered software notifications (e.g., SIGINT, SIGSEGV, SIGCHLD) that interrupt a target process to run a default or custom handler.',
      },
    ],
    examTakeaway:
      'Shared memory needs kernel intervention ONLY to establish the shared segment; Message Passing invokes the kernel on EVERY single message transfer.',
  },

  37: {
    lecNumber: 37,
    headline: 'UNIX Pipes (Ordinary & Named FIFOs)',
    summary:
      'Explains UNIX ordinary (anonymous) pipes and named pipes (FIFOs) as unidirectional FIFO byte-stream IPC channels. Traces how pipe(fd) exposes read end fd[0] and write end fd[1], how fork() inherits both ends across parent-child processes, and why unused pipe ends must be closed.',
    diagramKind: 'ipc-pipe-flow',
    diagramCaption:
      'Unidirectional kernel pipe buffer linking writer fd[1] in one process to reader fd[0] in a cooperating process across fork().',
    diagramHighlights: [
      'fd[0] = Read End',
      'fd[1] = Write End',
      'Half-Duplex Byte Stream',
      'Ordinary Pipe vs FIFO',
    ],
    keyConcepts: [
      {
        title: 'pipe(int fd[2]) Endpoints',
        detail:
          'Creates a kernel FIFO buffer with fd[0] strictly for reading and fd[1] strictly for writing; bidirectional chat requires TWO pipes.',
      },
      {
        title: 'Parent-Child Inheritance',
        detail:
          'Ordinary pipes exist only in kernel memory and require a common ancestor via fork(); each side closes the unused end to avoid hanging reads.',
      },
      {
        title: 'Blocking & EOF Semantics',
        detail:
          'read() blocks on an empty pipe until data arrives or ALL write ends close (returning EOF = 0); write() blocks if the pipe buffer is full.',
      },
      {
        title: 'Named Pipes (FIFOs)',
        detail:
          'Created via mkfifo() with a filesystem pathname so completely unrelated processes can open and stream data through the kernel FIFO buffer.',
      },
    ],
    formulaOrTrace:
      'int fd[2]; pipe(fd); // fd[0]=READ, fd[1]=WRITE\nif (fork() > 0) { close(fd[0]); write(fd[1], msg, n); }\nelse            { close(fd[1]); read(fd[0], buf, n); }',
    examTakeaway:
      'If the reader forgets to close its inherited copy of fd[1] (write end), read() will NEVER observe EOF and will block forever even after the writer exits!',
  },

  38: {
    lecNumber: 38,
    headline: 'Introduction to Threads & Per-Thread State',
    summary:
      'Defines a thread as the basic lightweight unit of CPU utilization inside a process, separating process-wide shared state from thread-private execution state. Summarizes the four core advantages of multithreading: responsiveness, resource sharing, economy, and multicore scalability.',
    diagramKind: 'threads-models',
    diagramCaption:
      'Single-threaded versus multithreaded process memory map highlighting shared Code/Data/Files alongside private per-thread Stacks and Registers.',
    diagramHighlights: [
      'Shared: Code, Data, Heap, FDs',
      'Private: Stack, Registers, PC',
      'Lightweight Context Switch',
      'Multicore Scalability',
    ],
    keyConcepts: [
      {
        title: 'Shared Process Resources',
        detail:
          'Peer threads within the same process automatically share the Text (code), Data (globals), Heap, and Open File Descriptor Table.',
      },
      {
        title: 'Private Thread State (TCB)',
        detail:
          'Each thread owns its own Thread ID, Program Counter, Register Set, and private Call Stack to track independent function calls and locals.',
      },
      {
        title: 'Four Multithreading Benefits',
        detail:
          '1) Responsiveness (UI stays active during I/O), 2) Resource sharing (no IPC setup), 3) Economy (fast create/switch), 4) Multicore parallelism.',
      },
      {
        title: 'Faster Thread Switching',
        detail:
          'Switching between threads of the same process preserves the page table and TLB mappings, avoiding heavy address-space flush costs.',
      },
    ],
    examTakeaway:
      'Exam favorite: peer threads share Heap, Globals, Code, and Open Files, but NEVER share their Stack, Program Counter, or CPU Registers.',
  },

  39: {
    lecNumber: 39,
    headline: 'Multithreading Models: User vs Kernel Threads',
    summary:
      'Contrasts User-Level Threads (managed by user-space runtime libraries without kernel awareness) against Kernel-Level Threads (scheduled directly by the OS). Maps their relationships across the three classic multithreading models: Many-to-One, One-to-One, and Many-to-Many.',
    diagramKind: 'threads-models',
    diagramCaption:
      'Mapping architectures linking user threads to kernel threads across Many-to-One, One-to-One, and Many-to-Many models.',
    diagramHighlights: [
      'Many-to-One (Blocking Trap)',
      'One-to-One (True SMP)',
      'Many-to-Many (Multiplexed)',
      'User vs Kernel TCB',
    ],
    keyConcepts: [
      {
        title: 'User-Level Threads (ULT)',
        detail:
          'Created and switched purely in user space (ultra-fast, no mode switch), but the kernel sees only one schedulable entity per process.',
      },
      {
        title: 'Many-to-One Model',
        detail:
          'Maps many ULTs onto one kernel thread; a single blocking syscall stalls the ENTIRE process and threads cannot run in parallel on multiple cores.',
      },
      {
        title: 'One-to-One Model',
        detail:
          'Maps each user thread to its own kernel thread (used by Linux & Windows); unlocks true multicore parallelism and non-blocking peers at higher kernel memory cost.',
      },
      {
        title: 'Many-to-Many Model',
        detail:
          'Multiplexes M user threads onto a smaller or equal pool of N kernel threads, combining unbounded user-thread creation with kernel-level concurrency.',
      },
    ],
    examTakeaway:
      'In a Many-to-One (pure user-level) threading model, ONE thread making a blocking I/O system call blocks ALL threads of that process and cannot utilize multiple CPU cores.',
  },

  40: {
    lecNumber: 40,
    headline: 'Race Conditions, Critical Section & Producer-Consumer Problem',
    summary:
      'Demonstrates how unsynchronized concurrent increments and decrements on a shared counter corrupt state due to non-atomic machine-instruction interleavings. Structures cooperating code into Entry, Critical, Exit, and Remainder sections and formally defines Mutual Exclusion, Progress, and Bounded Waiting.',
    diagramKind: 'critical-section-flow',
    diagramCaption:
      'Canonical critical-section lifecycle (Entry -> Critical -> Exit -> Remainder) guarded against interleaved race conditions.',
    diagramHighlights: [
      'Non-Atomic R-M-W Race',
      'Mutual Exclusion',
      'Progress (No Deadlock)',
      'Bounded Waiting (No Starve)',
    ],
    keyConcepts: [
      {
        title: 'Race Condition Anatomy',
        detail:
          'High-level count++ compiles into Load, Add, Store; interleaving count++ and count-- across two threads overwrites updates and yields wrong final values (4, 5, or 6).',
      },
      {
        title: 'Mutual Exclusion',
        detail:
          'At most one process may execute inside its Critical Section at any given instant.',
      },
      {
        title: 'Progress',
        detail:
          'If no process is in the Critical Section and some wish to enter, only contenders outside Remainder decide who enters next, and selection cannot stall indefinitely.',
      },
      {
        title: 'Bounded Waiting',
        detail:
          'Once a process requests entry, there is a finite upper bound on how many times other processes may enter before its request is granted.',
      },
    ],
    formulaOrTrace:
      'count=5;  P1: R1=count(5), R1++(6)  ||  P2: R2=count(5), R2--(4)\nStore P1 then P2 -> count=4  |  Store P2 then P1 -> count=6  (Lost Update!)',
    examTakeaway:
      'A process idling in its Remainder Section must NEVER block another process from entering the Critical Section—violating this breaks Progress (not just Bounded Waiting).',
  },

  41: {
    lecNumber: 41,
    headline: 'GATE Solved Example 1: Evaluating Critical-Section Protocols',
    summary:
      'Solves GATE Solved Example 1 by systematically stress-testing a candidate two-process entry/exit synchronization snippet against Mutual Exclusion, Progress, and Bounded Waiting. Teaches how to craft adversarial context-switch interleavings that break flawed protocols in seconds.',
    diagramKind: 'critical-section-flow',
    diagramCaption:
      'Adversarial interleaving trace probing entry-section checks to detect Mutual Exclusion breaches, strict-alternation Progress failures, or deadlock.',
    diagramHighlights: [
      'Adversarial Preemption Test',
      'Strict Alternation Trap',
      'Check-Then-Set Flaw',
      'Remainder Section Check',
    ],
    keyConcepts: [
      {
        title: 'Breaking Check-Then-Set Locks',
        detail:
          'Preempt P0 right after it passes while(lock != 0) and BEFORE it executes lock = 1; P1 also passes the check and both enter the Critical Section!',
      },
      {
        title: 'Detecting Strict Alternation',
        detail:
          'Protocols using only a shared turn variable guarantee Mutual Exclusion, yet violate Progress when P0 wants to re-enter twice while P1 stays in Remainder.',
      },
      {
        title: 'Deadlock Check on Flags',
        detail:
          'If both P0 and P1 set flag[i] = true before testing flag[j], preempting right after setting flag[0] stalls both processes forever.',
      },
      {
        title: 'Ordered 3-Step Verification',
        detail:
          'Always test in order: (1) Try to put both in CS -> Mutual Exclusion; (2) Freeze one in Remainder or deadlock both -> Progress; (3) Starve one -> Bounded Waiting.',
      },
    ],
    formulaOrTrace:
      'Strict Alternation: while(turn != i); [CS] turn = j;\nME: YES  |  Progress: NO (if P_j never runs, P_i waits forever)  |  BW: YES (at most 1 turn)',
    examTakeaway:
      'In GATE code-evaluation questions, always try preempting immediately between a while() check and the next assignment—that single switch exposes most Mutual Exclusion bugs.',
  },

  42: {
    lecNumber: 42,
    headline: 'GATE Solved Example 2: Flag/Turn Synchronization Analysis',
    summary:
      'Solves GATE Solved Example 2 analyzing shared boolean-flag and turn-variable entry protocols to determine exact satisfaction of Mutual Exclusion, Progress, and deadlock freedom. Separates subtle simultaneous-entry races from mutual-blocking deadlocks.',
    diagramKind: 'critical-section-flow',
    diagramCaption:
      'Two-process flag-and-turn state trace isolating where concurrent entry attempts either collide in CS or deadlock in entry loops.',
    diagramHighlights: [
      'Flag-First -> Deadlock Risk',
      'Test-First -> ME Failure',
      'Trace Both Interleavings',
      'Exact Property Matrix',
    ],
    keyConcepts: [
      {
        title: 'Set-Flag-Then-Test Pattern',
        detail:
          'Setting flag[i]=true before while(flag[j]) preserves Mutual Exclusion, but interleaving both flag writes causes immediate deadlock (violates Progress).',
      },
      {
        title: 'Test-Flag-Then-Set Pattern',
        detail:
          'Checking while(flag[j]) before setting flag[i]=true avoids deadlock, but lets both processes observe false and enter CS together (violates Mutual Exclusion).',
      },
      {
        title: 'Why Both Flag AND Turn Are Needed',
        detail:
          'Flags express intent to enter (solving strict alternation), while a shared turn variable breaks simultaneous ties (solving flag deadlock).',
      },
      {
        title: 'Reading Loop Conditions Carefully',
        detail:
          'A single flipped == vs != or swapped && vs || inside the entry while-loop completely flips which properties hold.',
      },
    ],
    formulaOrTrace:
      'Flag-only (set then check): flag[i]=T; while(flag[j]); -> ME=YES, Deadlock=YES (Progress=NO)\nFlag-only (check then set): while(flag[j]); flag[i]=T; -> ME=NO,  Deadlock=NO',
    examTakeaway:
      'Remember the fundamental duality: flag-then-check breaks Progress (deadlock), check-then-flag breaks Mutual Exclusion—only combining flag AND polite turn satisfies all three.',
  },

  43: {
    lecNumber: 43,
    headline: "Peterson's Solution for Two-Process Synchronization",
    summary:
      "Presents Peterson's classic software-only solution for two processes using shared flag[2] and turn variables. Proves step-by-step why setting flag[i] = true and politely yielding turn = j simultaneously guarantees Mutual Exclusion, Progress, and Bounded Waiting.",
    diagramKind: 'peterson-hardware-mutex',
    diagramCaption:
      "Peterson's entry protocol combining intent flags (flag[2]) with polite tie-breaking (turn = j) so exactly one contender enters CS.",
    diagramHighlights: [
      'flag[i] = true (Intent)',
      'turn = j (Polite Yield)',
      'while(flag[j] && turn == j)',
      'All 3 Properties Proven',
    ],
    keyConcepts: [
      {
        title: 'Intent + Polite Tie-Breaker',
        detail:
          'Process Pi declares flag[i] = true, then sets turn = j to give Pj priority; whichever writes turn LAST waits while the earlier writer enters.',
      },
      {
        title: 'Mutual Exclusion Proof',
        detail:
          'If both entered CS, both flags are true, so both must have seen turn != other—impossible since turn holds only a single value (0 or 1).',
      },
      {
        title: 'Progress & Bounded Waiting Proof',
        detail:
          'If Pj is in Remainder, flag[j] is false so Pi enters immediately; on exit, Pj sets flag[j]=false and if it loops back sets turn=i, bounding Pi wait to at most 1 entry.',
      },
      {
        title: 'Modern Hardware Caveat',
        detail:
          'Assumes sequential consistency; modern out-of-order CPUs can reorder store-load pairs unless memory fences/barriers are inserted.',
      },
    ],
    formulaOrTrace:
      'Entry(Pi): flag[i] = true;  turn = j;  while (flag[j] && turn == j);\nCritical Section;\nExit(Pi):  flag[i] = false;',
    examTakeaway:
      "If you swap the first two lines of Peterson's solution (turn = j BEFORE flag[i] = true), Mutual Exclusion breaks—always declare intent FIRST, yield turn SECOND.",
  },

  44: {
    lecNumber: 44,
    headline: 'Test-and-Set Hardware Synchronization Instruction',
    summary:
      'Covers hardware-assisted mutual exclusion via the indivisible atomic Test-and-Set (TAS) instruction. Explains how basic TAS spinlocks guarantee Mutual Exclusion and Progress but fail Bounded Waiting, and shows how a waiting[n] boolean array restores cyclic Bounded Waiting.',
    diagramKind: 'peterson-hardware-mutex',
    diagramCaption:
      'Atomic hardware Test-and-Set read-modify-write cycle guarding a shared lock variable versus a bounded-waiting cyclic handoff.',
    diagramHighlights: [
      'Atomic Read-Modify-Write',
      'Basic TAS: No Bounded Wait',
      'waiting[n] Fixes Starvation',
      'Busy-Wait Spinlock',
    ],
    keyConcepts: [
      {
        title: 'Indivisible Hardware Semantics',
        detail:
          'TestAndSet(&lock) atomically returns the old boolean value of lock while setting lock = true in one uninterruptible bus/cache cycle.',
      },
      {
        title: 'Simple TAS Spinlock',
        detail:
          'while (TestAndSet(&lock)); guarantees Mutual Exclusion and Progress for any n processes, because only the caller seeing old=false enters CS.',
      },
      {
        title: 'Starvation in Basic TAS',
        detail:
          'When lock resets to false on exit, arbitrary scheduler timing can let other processes repeatedly win the race, violating Bounded Waiting.',
      },
      {
        title: 'Bounded-Waiting TAS Variant',
        detail:
          'On exit, Pi scans cyclically j = (i+1)%n for a waiting process and sets waiting[j] = false directly—bounding wait to at most (n - 1) turns.',
      },
    ],
    formulaOrTrace:
      'atomic bool TestAndSet(bool *target) { bool rv = *target; *target = true; return rv; }\nBasic Lock: while (TestAndSet(&lock));  /* CS */  lock = false;  (ME=Yes, Prog=Yes, BW=No)',
    examTakeaway:
      'Basic Test-and-Set (and Swap/CAS) spinlocks satisfy Mutual Exclusion and Progress, NOT Bounded Waiting—Bounded Waiting requires an explicit waiting[n] cyclic handoff array.',
  },

  45: {
    lecNumber: 45,
    headline: 'Mutex Locks (Acquire, Release & Spinlock Tradeoffs)',
    summary:
      'Introduces OS-level Mutex locks exposing acquire() and release() operations backed by atomic hardware primitives. Contrasts busy-waiting spinlock mutexes against sleeping mutexes across single-core versus multiprocessor systems.',
    diagramKind: 'peterson-hardware-mutex',
    diagramCaption:
      'Mutex acquire()/release() guard protecting a critical section with atomic availability checks and spin-versus-block tradeoffs.',
    diagramHighlights: [
      'acquire() & release()',
      'Atomic available Flag',
      'Spinlock CPU Burn',
      'Multicore Short-Hold Win',
    ],
    keyConcepts: [
      {
        title: 'Mutex Interface & Ownership',
        detail:
          'A mutex protects a critical section via acquire() on entry and release() on exit; conventionally, only the thread that acquired the mutex releases it.',
      },
      {
        title: 'Atomicity of acquire()/release()',
        detail:
          'Both calls must execute atomically (via CAS/TAS hardware instructions) so two threads cannot observe available == true simultaneously.',
      },
      {
        title: 'Single-Core Spinlock Hazard',
        detail:
          'On a single CPU core, spinning wastes the entire time quantum because the lock holder cannot even run to call release() until the spinner is preempted.',
      },
      {
        title: 'When Spinlocks Beat Blocking',
        detail:
          'On multicore systems with very short critical sections (< 2 context switches), spinning avoids the cost of two kernel context switches.',
      },
    ],
    formulaOrTrace:
      'acquire() { while (!available); available = false; }  // must be atomic\nrelease() { available = true; }\nSpin beneficial iff: Expected_Hold_Time < 2 * T_context_switch (multicore only)',
    examTakeaway:
      'A spinlock mutex is disastrous on a uniprocessor (burns full quanta waiting for a descheduled holder) but beats a blocking lock on multicore CPUs when lock hold time is shorter than two context switches.',
  },

  46: {
    lecNumber: 46,
    headline: 'Semaphores & The Bounded-Buffer Producer-Consumer Solution',
    summary:
      'Introduces binary and counting semaphores manipulated exclusively via atomic wait(P) and signal(V) operations, contrasting busy-wait implementations with blocking wait queues. Derives the classic three-semaphore (mutex, empty, full) Bounded-Buffer Producer-Consumer solution.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Bounded-buffer ring coordinated by counting semaphores empty (N) and full (0) plus binary mutex (1) guarding buffer insertion/removal.',
    diagramHighlights: [
      'wait(P) & signal(V)',
      'S < 0 = |Blocked Queue|',
      'empty=N, full=0, mutex=1',
      'Never Swap wait() Order',
    ],
    keyConcepts: [
      {
        title: 'Counting vs Binary Semaphores',
        detail:
          'Counting semaphores range over arbitrary integers to control finite resource pools; binary semaphores restrict values to {0, 1} for locks or ordering.',
      },
      {
        title: 'Blocking Semaphore Semantics',
        detail:
          'wait(S) decrements S and blocks the process on S.list if S < 0; signal(S) increments S and wakes one blocked process if S <= 0.',
      },
      {
        title: 'Three-Semaphore Bounded Buffer',
        detail:
          'Initialize mutex = 1 (buffer exclusion), empty = N (free slots), and full = 0 (filled slots) so producers block when full and consumers block when empty.',
      },
      {
        title: 'Deadlock from Swapped wait() Calls',
        detail:
          'Acquiring wait(mutex) BEFORE wait(empty) deadlocks when the buffer fills—the producer holds mutex while sleeping, blocking consumers from freeing a slot.',
      },
    ],
    formulaOrTrace:
      'Producer: wait(empty); wait(mutex); [insert] signal(mutex); signal(full);\nConsumer: wait(full);  wait(mutex); [remove] signal(mutex); signal(empty);\n(Swapping wait(mutex) before wait(empty/full) -> DEADLOCK!)',
    examTakeaway:
      'In Bounded-Buffer Producer-Consumer, ALWAYS wait on the resource semaphore (empty/full) BEFORE acquiring wait(mutex)—reversing them guarantees deadlock, whereas swapping the two signal() calls is safe.',
  },

  47: {
    lecNumber: 47,
    headline: 'GATE Solved Example 1: Mutex Interleavings & Shared State',
    summary:
      'Solves GATE Solved Example 1 tracing concurrent threads guarded by mutex locks to determine all reachable final values of shared variables and detect lock contention outcomes. Reinforces mapping exact critical-section atomicity boundaries.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Mutex-protected execution trace separating atomic locked blocks from unprotected interleaving windows between threads.',
    diagramHighlights: [
      'Atomic Locked Block',
      'Unprotected Gap Race',
      'Reachable Value Set',
      'Ownership Tracking',
    ],
    keyConcepts: [
      {
        title: 'Lock Scope Defines Atomicity',
        detail:
          'Only statements strictly enclosed between lock(M) and unlock(M) execute indivisibly with respect to other threads using the SAME mutex M.',
      },
      {
        title: 'Different Mutexes Give Zero Exclusion',
        detail:
          'If Thread 1 locks M1 and Thread 2 locks M2 while modifying the same variable X, their updates still race freely.',
      },
      {
        title: 'Minimum & Maximum Value Bounds',
        detail:
          'When all updates to X sit under one mutex, order of threads may change non-commutative operations (e.g., X=X*2 vs X=X+1), yet individual steps cannot tear.',
      },
      {
        title: 'Self-Deadlock on Non-Recursive Mutex',
        detail:
          'Calling lock(M) twice consecutively in the same thread without an intervening unlock(M) permanently deadlocks a standard mutex.',
      },
    ],
    formulaOrTrace:
      'T1: lock(M); x = x + 1; unlock(M);  ||  T2: lock(M); x = x * 2; unlock(M);  (init x=5)\nT1 then T2 -> (5+1)*2 = 12  |  T2 then T1 -> (5*2)+1 = 11  (No lost updates, 2 valid orderings)',
    examTakeaway:
      'Mutexes guarantee atomicity of each critical section, NOT execution order between threads—if operations do not commute (+1 vs *2), check all thread permutations.',
  },

  48: {
    lecNumber: 48,
    headline: 'GATE Solved Example 2: Binary Semaphore Ordering & Deadlock',
    summary:
      'Solves GATE Solved Example 2 tracing binary semaphore wait/signal pairs initialized to 0 and 1 to enforce strict inter-process precedence and detect cyclic-wait deadlocks across adversarial interleavings.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Binary semaphore token-handoff flow showing how S=0 enforces strict happens-before ordering and how cyclic waits cause deadlock.',
    diagramHighlights: [
      'S_init = 0 -> Precedence',
      'S_init = 1 -> First-To-Go',
      'Cyclic Wait -> Deadlock',
      'Token Handoff Trace',
    ],
    keyConcepts: [
      {
        title: 'Precedence via S = 0',
        detail:
          'Initializing binary semaphore S = 0 guarantees Statement A (before signal(S)) ALWAYS executes strictly before Statement B (after wait(S)).',
      },
      {
        title: 'Detecting Cyclic Lock Deadlock',
        detail:
          'If P1 executes wait(A); wait(B) while P2 executes wait(B); wait(A) (with A=B=1), interleaving after the first wait deadlocks both processes.',
      },
      {
        title: 'Binary Semaphore Saturation',
        detail:
          'In strict binary semaphores (values capped at {0, 1}), signaling an already-1 semaphore stays at 1 (no extra tokens accumulate).',
      },
      {
        title: 'Deadlock Proof Requires Just ONE Trace',
        detail:
          'To prove a protocol CAN deadlock in GATE, you only need to exhibit one legal interleaving where every active process blocks on a wait().',
      },
    ],
    formulaOrTrace:
      'Precedence (A before B):  P1: A; V(S);  ||  P2: P(S); B;   with S = 0\nDeadlock trap:            P1: P(S1); P(S2);  ||  P2: P(S2); P(S1);   with S1=S2=1',
    examTakeaway:
      'If two processes acquire binary semaphores in opposite orders (P(A)->P(B) vs P(B)->P(A)), a single context switch between the two waits guarantees deadlock.',
  },

  49: {
    lecNumber: 49,
    headline: 'GATE Solved Example 3: Alternating Output with Binary Semaphores',
    summary:
      'Solves GATE Solved Example 3 where multiple processes print characters (such as 0s and 1s or A/B/C) synchronized by binary semaphores. Teaches rapid token-flow elimination to identify which exact output strings or regular expressions can be produced.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Semaphore token-passing cycle mapping initial semaphore values (0 vs 1) directly onto valid alternating output strings.',
    diagramHighlights: [
      'Token = Semaphore 1',
      'Track Active Runnable Set',
      'Eliminate Invalid Strings',
      'Regex Output Match',
    ],
    keyConcepts: [
      {
        title: 'Follow the "1" Token',
        detail:
          'Only processes waiting on a semaphore currently equal to 1 can proceed—track which semaphore holds the token after each print statement.',
      },
      {
        title: 'Strict Alternation Pattern',
        detail:
          'P1: P(S1); print(0); V(S2) paired with P2: P(S2); print(1); V(S1) with S1=1, S2=0 forces exact alternating output (01)+.',
      },
      {
        title: 'Multi-Print Per Cycle',
        detail:
          'If a process calls print() twice inside one P()/V() pair, those two symbols appear consecutively unless another runnable process can interleave.',
      },
      {
        title: 'Fast MCQ Elimination',
        detail:
          'Check the FIRST allowed character (determined by which semaphore starts at 1) and whether two identical characters can ever appear back-to-back.',
      },
    ],
    formulaOrTrace:
      'S1=1, S2=0:\nP1: while(1){ P(S1); print("0"); print("0"); V(S2); }\nP2: while(1){ P(S2); print("1"); V(S1); }\nOutput pattern: 001001001... = (001)+',
    examTakeaway:
      'For GATE semaphore print-output questions, first check which process holds the initial token (S=1) to lock down the first symbol, then trace where V() hands the token next.',
  },

  50: {
    lecNumber: 50,
    headline: 'GATE Solved Example 4: Debugging Flawed Binary Semaphore Code',
    summary:
      'Solves GATE Solved Example 4 diagnosing subtle bugs in binary-semaphore entry/exit code—including misplaced signal() calls, double-V errors that break mutual exclusion, and asymmetric lock paths that cause starvation or deadlock.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Diagnostic trace exposing how a misplaced signal() or flipped wait() breaks mutual exclusion or wedges processes in deadlock.',
    diagramHighlights: [
      'Double-V Breaks ME',
      'Missing V Causes Deadlock',
      'Minimal Counterexample',
      'ME vs Deadlock vs Starve',
    ],
    keyConcepts: [
      {
        title: 'Extra / Early signal() Breaks Mutual Exclusion',
        detail:
          'Calling V(S) before leaving CS—or letting two processes call V(S) on an already-unlocked semaphore—lets multiple processes enter CS simultaneously.',
      },
      {
        title: 'Forgotten or Conditional signal() Causes Deadlock',
        detail:
          'An early return or skipped branch that bypasses V(S) leaves S = 0 forever, permanently blocking every subsequent P(S) caller.',
      },
      {
        title: 'Replacing P() with V() on Entry',
        detail:
          'Swapping P(S) and V(S) (calling V(S) before CS and P(S) after) completely destroys mutual exclusion on the very first concurrent entry.',
      },
      {
        title: 'Minimal Counterexample Construction',
        detail:
          'Always construct the shortest 2–3 step trace demonstrating failure rather than testing long random executions.',
      },
    ],
    formulaOrTrace:
      'Buggy Pattern 1: V(mutex); [CS]; P(mutex); -> ME BROKEN (multiple enter immediately)\nBuggy Pattern 2: P(mutex); [CS]; P(mutex); -> DEADLOCK (second P blocks forever)',
    examTakeaway:
      'Never assume a semaphore named "mutex" guarantees mutual exclusion—verify every entry calls P(mutex) first and EVERY exit path calls V(mutex) exactly once.',
  },

  51: {
    lecNumber: 51,
    headline: 'GATE Solved Example 5: Counting Semaphore P/V Accounting',
    summary:
      'Solves GATE Solved Example 5 on counting semaphores using net P/V accounting to determine exact final semaphore values, maximum concurrent entrants, and blocked-queue length independent of execution interleaving.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Counting semaphore balance showing initial permits S_init minus P operations plus V operations, with negative counts measuring blocked tasks.',
    diagramHighlights: [
      'S_final = S_init - P + V',
      'Negative S -> |S| Blocked',
      'Order-Independent Sum',
      'Max Concurrent = S_init',
    ],
    keyConcepts: [
      {
        title: 'Net Accounting Equation',
        detail:
          'For blocking counting semaphores that allow negative values, S_final = S_init - (# of P operations) + (# of V operations), regardless of interleaving.',
      },
      {
        title: 'Interpreting Negative Values',
        detail:
          'When S_final < 0, the magnitude |S_final| equals the exact number of processes currently suspended in the semaphore waiting queue.',
      },
      {
        title: 'Maximum Concurrent Entrants',
        detail:
          'With initial value S_init = k (and no extra initial V calls), at most k processes can execute inside the critical section simultaneously.',
      },
      {
        title: 'Watch for Non-Negative Busy-Wait Definitions',
        detail:
          'If a question explicitly defines P() as while(S <= 0); S--;, S never goes negative—blocked processes stall BEFORE decrementing S!',
      },
    ],
    formulaOrTrace:
      'Blocking Counting Semaphore:  S_final = S_init - (#P) + (#V)\nExample: S_init = 7, 20 P-ops, 15 V-ops -> S_final = 7 - 20 + 15 = 2 (0 blocked)\nIf S_init = 10, 18 P-ops, 4 V-ops -> S_final = -4 (4 processes blocked)',
    examTakeaway:
      'Apply S_final = S_init - P + V only when the question uses standard blocking semaphores (where S can go negative); if P() busy-waits on while(S <= 0), S stops at 0.',
  },

  52: {
    lecNumber: 52,
    headline: 'GATE Solved Example 6: Mutex Code Tracing & Deadlock Traps',
    summary:
      'Solves GATE Solved Example 6 evaluating short multi-thread mutex fragments to pinpoint reachable shared-memory updates, lock-ordering deadlocks, and missing unlock paths across interleaved executions.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Multi-thread mutex trace verifying paired acquire/release boundaries and catching circular lock-acquisition deadlocks.',
    diagramHighlights: [
      'Consistent Lock Order',
      'Paired Acquire/Release',
      'Race Outside Lock',
      'Deadlock Freedom Check',
    ],
    keyConcepts: [
      {
        title: 'Total Lock-Ordering Rule',
        detail:
          'If every thread acquires multiple mutexes in the exact same global order (always L1 before L2), circular wait is impossible and deadlock cannot occur.',
      },
      {
        title: 'Checking Every Control-Flow Exit',
        detail:
          'Verify that if/else branches, loops, and exception/return paths inside a locked block never skip release()—a single missed unlock hangs all waiters.',
      },
      {
        title: 'Partial Protection Pitfall',
        detail:
          'Protecting writes to shared variable X with mutex M while reading X outside M still yields stale or inconsistent reads.',
      },
      {
        title: 'Reentrant vs Non-Reentrant Calls',
        detail:
          'Calling a helper function that re-acquires the same non-recursive mutex already held by the caller causes instant self-deadlock.',
      },
    ],
    formulaOrTrace:
      'Safe Dual-Lock Order:  Both T1 & T2 run lock(L1) -> lock(L2) -> [CS] -> unlock(L2) -> unlock(L1)\nUnsafe Dual-Lock Order: T1: lock(L1)->lock(L2)  ||  T2: lock(L2)->lock(L1) -> DEADLOCK',
    examTakeaway:
      'Always check two things first in any GATE mutex snippet: (1) do all threads acquire multiple locks in the SAME order, and (2) does every branch unlock before returning?',
  },

  53: {
    lecNumber: 53,
    headline: 'GATE Solved Example 7: Multi-Semaphore State-Space Tracing',
    summary:
      'Solves GATE Solved Example 7 combining multiple cooperating processes and several semaphores to verify execution ordering, maximum concurrency bounds, and deadlock freedom via structured state-vector tracking.',
    diagramKind: 'semaphore-bounded-buffer',
    diagramCaption:
      'Multi-semaphore state-vector transitions tracking simultaneous permit counts across cooperating processes to prove liveness or deadlock.',
    diagramHighlights: [
      'State Vector (S1, S2, ...)',
      'Process PC Tracking',
      'Concurrency Upper Bound',
      'Liveness & Deadlock Proof',
    ],
    keyConcepts: [
      {
        title: 'Semaphore State-Vector Method',
        detail:
          'Write the tuple (S1, S2, ..., Sk) at every step; a process is runnable iff the semaphore in its next P() call is currently > 0.',
      },
      {
        title: 'Conservation of Tokens Invariant',
        detail:
          'In cyclic multi-process token rings, the sum of semaphore values across the ring stays constant—instantly bounding how many processes can run concurrently.',
      },
      {
        title: 'Identifying Terminal Deadlock States',
        detail:
          'A state vector is deadlocked when every unfinished process is blocked at a P(Si) whose current value Si <= 0.',
      },
      {
        title: 'Multi-Mark GATE Precision',
        detail:
          'Draw a small reachable-state graph for 2–3 processes so you never overlook an obscure interleaving that reaches deadlock or violates a bound.',
      },
    ],
    formulaOrTrace:
      'State Vector Template: (S1, S2, S3) @ [PC_P1, PC_P2, PC_P3]\nRunnable iff next op is V() or P(S_k) with S_k > 0\nDeadlock iff Runnable set == EMPTY while unfinished processes exist',
    examTakeaway:
      'When 2+ semaphores interact across multiple processes, track the explicit state vector (S1, S2, ...)—guessing intuitively almost always misses a subtle cyclic-wait interleaving.',
  },

  54: {
    lecNumber: 54,
    headline: 'The Readers-Writers Problem',
    summary:
      'Walks through the classic Readers-Writers synchronization problem using shared read_count alongside binary semaphores mutex and rw_mutex. Explains how the first-in/last-out reader protocol allows unlimited concurrent readers while enforcing exclusive writer access, and why readers-preference can starve writers.',
    diagramKind: 'classic-sync-problems',
    diagramCaption:
      'Readers-Writers coordination showing concurrent readers sharing rw_mutex via read_count while writers require sole exclusive ownership.',
    diagramHighlights: [
      'Concurrent Readers Allowed',
      'Exclusive Writer Access',
      'mutex Protects read_count',
      'Writer Starvation Risk',
    ],
    keyConcepts: [
      {
        title: 'First Reader Locks, Last Reader Unlocks',
        detail:
          'Only when read_count transitions 0 -> 1 does a reader call wait(rw_mutex); only when read_count drops 1 -> 0 does it call signal(rw_mutex).',
      },
      {
        title: 'Why mutex Is Essential',
        detail:
          'mutex (= 1) guards read_count++ and read_count-- so two simultaneous readers cannot race on the 0 -> 1 check or corrupt the counter.',
      },
      {
        title: 'Writer Exclusivity',
        detail:
          'Every writer executes wait(rw_mutex) -> [write] -> signal(rw_mutex), blocking out all other writers AND all readers during modification.',
      },
      {
        title: 'Writer Starvation (First Readers-Writers)',
        detail:
          'If new readers keep arriving before read_count hits 0, rw_mutex stays held indefinitely and waiting writers starve; a fair FIFO turnstile semaphore fixes this.',
      },
    ],
    formulaOrTrace:
      'Reader: wait(mutex); if(++read_count == 1) wait(rw_mutex); signal(mutex);\n        [READ DATA]\n        wait(mutex); if(--read_count == 0) signal(rw_mutex); signal(mutex);\nWriter: wait(rw_mutex); [WRITE DATA] signal(rw_mutex);',
    examTakeaway:
      'Remember the two distinct roles: mutex ONLY protects the read_count variable, while rw_mutex enforces exclusion between writers and active readers (or other writers).',
  },

  55: {
    lecNumber: 55,
    headline: 'Monitors & Condition Variables',
    summary:
      'Introduces Monitors as a high-level language synchronization construct that encapsulates shared state, procedures, and implicit mutual exclusion so only one process executes inside the monitor at a time. Explains stateless condition variables (x.wait() / x.signal()) and contrasts them with semaphores.',
    diagramKind: 'classic-sync-problems',
    diagramCaption:
      'Monitor encapsulation diagram illustrating the entry queue, single-active-thread boundary, and per-condition-variable waiting queues.',
    diagramHighlights: [
      'Implicit Mutual Exclusion',
      'Condition Variables (x)',
      'x.wait() Releases Monitor',
      'Stateless x.signal()',
    ],
    keyConcepts: [
      {
        title: 'Compiler-Enforced Mutual Exclusion',
        detail:
          'The compiler/runtime automatically serializes calls to monitor procedures—eliminating raw-semaphore bugs like swapped waits or forgotten unlocks.',
      },
      {
        title: 'Condition Variables (x.wait & x.signal)',
        detail:
          'Calling x.wait() atomically suspends the caller on x queue AND releases monitor entry; x.signal() resumes exactly one process waiting on x.',
      },
      {
        title: 'Stateless Signal vs Counting Semaphore',
        detail:
          'If no process is waiting on x, x.signal() has ZERO effect (lost signal), whereas semaphore V(S) permanently increments S for future callers.',
      },
      {
        title: 'Signal-and-Wait (Hoare) vs Signal-and-Continue (Mesa)',
        detail:
          'Hoare transfers monitor control immediately to the woken thread; Mesa (Java/POSIX) lets the signaler finish first, requiring waiters to re-check conditions in a while() loop.',
      },
    ],
    formulaOrTrace:
      'Monitor Semaphore Contrast:\nSemaphore V(S) with 0 waiters -> S = S + 1 (remembered)\nMonitor x.signal() with 0 waiters -> NO-OP (stateless, forgotten)\nMesa Monitor Idiom: while (!condition) x.wait();',
    examTakeaway:
      'The classic exam distinction: calling signal() on a Monitor condition variable with no waiting process does NOTHING, whereas calling signal() on a Semaphore always increments its value.',
  },
};
