import type { OsTopicModule } from '../types/os';

export const MODULES_PART_1: OsTopicModule[] = [
  // ============================================================================
  // MODULE 1: OS Overview, Interrupts & Interrupt Service Routines
  // ============================================================================
  {
    id: 'os-overview-interrupts',
    moduleNumber: 1,
    unitGroup: 'Core OS Foundations',
    title: 'Operating Systems Overview, Interrupts & Interrupt Service Routines',
    shortTitle: 'OS Overview & Interrupts',
    syllabusCoverage: [
      'Operating System Roles, Services & System Architectures',
      'Dual-Mode Execution, Privileged Instructions & System Calls',
      'Interrupt Sources, Traps, Exceptions & Interrupt Vector Table (IVT/IDT)',
      'Interrupt Priorities, Masking & Nested Interrupt Handling',
      'Interrupt Service Routine (ISR) Lifecycle & Top-Half / Bottom-Half Split',
    ],
    estimatedMinutes: 55,
    examWeightage: 'High',
    interviewFrequency: 'High',
    textbookRefs: [
      'Silberschatz, Galvin & Gagne (9th Ed.) — Ch. 1 (Introduction) & Ch. 2 (OS Structures)',
      'Tanenbaum & Bos (4th Ed.) — Ch. 1 (Introduction)',
      'Stallings (9th Ed.) — Ch. 1 (Computer System Overview) & Ch. 2 (OS Overview)',
      'Deitel, Deitel & Choffnes (3rd Ed.) — Ch. 1 & Ch. 2 (Hardware & Software Concepts)',
    ],
    overview:
      'Every modern Operating System is fundamentally interrupt-driven. This module establishes the hardware–software contract that keeps the kernel isolated from user programs: dual-mode privilege rings, trap-based system calls, vectored hardware interrupts, priority masking, and how Interrupt Service Routines (ISRs) safely transition control between devices and the OS without stalling the CPU.',
    lectures: [
      {
        id: 'lec-1',
        courseLecNumber: 1,
        sourceTrack: 'core-lectures',
        title: 'Lec 01 · OS1 - Introduction to Operating Systems',
        channel: 'OS Course',
        youtubeId: 'eby6bJVx4BA',
        url: 'https://www.youtube.com/watch?v=eby6bJVx4BA',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Operating System Roles, Services & System Architectures',
          'Resource Management & Extended Machine',
        ],
        duration: '8:11',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces the operating system as the intermediary between user applications and hardware, framing its core roles as resource manager and hardware abstractor.',
        keyTakeaways: [
          'Explains how the OS abstracts hardware complexity while multiplexing CPU, memory, and I/O devices safely',
          'Distinguishes user goals (convenience and responsiveness) from system goals (utilization and fairness)',
        ],
      },
      {
        id: 'lec-2',
        courseLecNumber: 2,
        sourceTrack: 'core-lectures',
        title: 'Lec 02 · OS2 - Dual Mode of Operating System',
        channel: 'OS Course',
        youtubeId: 'PYPIEgSB_Ho',
        url: 'https://www.youtube.com/watch?v=PYPIEgSB_Ho',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'Hardware Protection & Mode Bit',
        ],
        duration: '9:12',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains hardware-enforced user mode and kernel mode transitions using the mode bit, traps, and privileged instructions to isolate the OS from faulty user programs.',
        keyTakeaways: [
          'Shows how the hardware mode bit switches from user mode (1) to kernel mode (0) on system calls and interrupts',
          'Identifies privileged instructions (I/O control, timer setup, mode switch) restricted strictly to kernel execution',
        ],
      },
      {
        id: 'lec-3',
        courseLecNumber: 3,
        sourceTrack: 'core-lectures',
        title: 'Lec 03 · OS3 - Functions of an Operating System',
        channel: 'OS Course',
        youtubeId: 'RMY_lkfJeSo',
        url: 'https://www.youtube.com/watch?v=RMY_lkfJeSo',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Operating System Roles, Services & System Architectures',
          'Core Kernel Subsystems',
        ],
        duration: '11:06',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Surveys the core responsibilities of an operating system across process management, memory management, storage management, I/O control, and protection.',
        keyTakeaways: [
          'Maps each OS subsystem to the hardware resources it coordinates across concurrent user workloads',
          'Highlights how protection, security, and error handling safeguard multi-user and multiprogrammed systems',
        ],
      },
      {
        id: 'lec-4',
        courseLecNumber: 4,
        sourceTrack: 'core-lectures',
        title: 'Lec 04 · OS4 - File System, Shell, System Calls',
        channel: 'OS Course',
        youtubeId: '1MSFmNX6_sU',
        url: 'https://www.youtube.com/watch?v=1MSFmNX6_sU',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'Shell & File System Interface',
        ],
        duration: '8:41',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Connects the hierarchical file system, command-line shell interpreter, and system call gateway through which user programs request kernel services.',
        keyTakeaways: [
          'Clarifies how the shell parses user commands and invokes OS system calls rather than acting as part of the kernel',
          'Explains how the file system organizes persistent storage and exposes uniform system call interfaces',
        ],
      },
      {
        id: 'lec-5',
        courseLecNumber: 5,
        sourceTrack: 'core-lectures',
        title: 'Lec 05 · OS5 - File Descriptors, File Descriptor Table',
        channel: 'OS Course',
        youtubeId: 'crd2hgzBVTo',
        url: 'https://www.youtube.com/watch?v=crd2hgzBVTo',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'File Descriptors & Kernel Tables',
        ],
        duration: '8:55',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Details per-process file descriptor tables, standard streams (stdin, stdout, stderr), and how descriptors map onto system-wide open file descriptions and inodes.',
        keyTakeaways: [
          'Traces descriptor indices 0, 1, and 2 alongside newly opened descriptors inside the per-process table',
          'Explains how per-process file descriptors link to shared kernel open-file table entries and file offsets',
        ],
      },
      {
        id: 'lec-6',
        courseLecNumber: 6,
        sourceTrack: 'core-lectures',
        title: 'Lec 06 · OS6 - System Calls | exec( ), exit( ), fork( )',
        channel: 'OS Course',
        youtubeId: '5L0Z342zFIY',
        url: 'https://www.youtube.com/watch?v=5L0Z342zFIY',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'Process Control: fork(), exec(), exit()',
        ],
        duration: '14:58',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Walks through UNIX process lifecycle system calls—fork() for cloning processes, exec() for loading new program images, and exit() for clean termination.',
        keyTakeaways: [
          'Contrasts fork() return values in parent (child PID) versus child (0) and explains address-space duplication',
          'Explains how exec() overwrites the current process image while preserving PID and how exit() releases resources',
        ],
      },
      {
        id: 'lec-7',
        courseLecNumber: 7,
        sourceTrack: 'core-lectures',
        title: 'Lec 07 · OS6a - Solved Example | fork() | GATE',
        channel: 'OS Course',
        youtubeId: '2qGDWEAuOuQ',
        url: 'https://www.youtube.com/watch?v=2qGDWEAuOuQ',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'GATE PYQ: fork() Process Count',
        ],
        duration: '3:42',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves a GATE previous-year question tracing multiple fork() calls to determine exact process creation counts and printed output frequency.',
        keyTakeaways: [
          'Applies binary process-tree expansion to count total processes (2^n) versus newly created children (2^n - 1)',
          'Demonstrates fast step-by-step tracing of sequential fork() statements under GATE exam conditions',
        ],
      },
      {
        id: 'lec-8',
        courseLecNumber: 8,
        sourceTrack: 'core-lectures',
        title: 'Lec 08 · OS6b - Parent-Child Process | fork() | Solved Example | GATE',
        channel: 'OS Course',
        youtubeId: '5Gi3-Qseekw',
        url: 'https://www.youtube.com/watch?v=5Gi3-Qseekw',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'GATE PYQ: Parent-Child fork() Branching',
        ],
        duration: '4:34',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Works through a GATE solved problem analyzing conditional parent-child branching and execution order when fork() appears inside control-flow logic.',
        keyTakeaways: [
          'Separates parent-only and child-only execution paths using fork() return values inside if/else branches',
          'Avoids double-counting pitfalls when tracking shared versus independent output statements across processes',
        ],
      },
      {
        id: 'lec-9',
        courseLecNumber: 9,
        sourceTrack: 'core-lectures',
        title: 'Lec 09 · OS7 - System Calls | open( ), read( ), write( ), close( ), dup( )',
        channel: 'OS Course',
        youtubeId: 'gMAVnpLhLPo',
        url: 'https://www.youtube.com/watch?v=gMAVnpLhLPo',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'POSIX File I/O & dup()',
        ],
        duration: '10:05',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Demonstrates POSIX file I/O system calls—open(), read(), write(), close(), and dup()—showing how descriptor duplication enables I/O redirection.',
        keyTakeaways: [
          'Traces how open(), read(), write(), and close() manipulate file offsets and kernel buffers via descriptors',
          'Shows how dup() allocates the lowest unused descriptor pointing to the same open-file table entry',
        ],
      },
      {
        id: 'lec-10',
        courseLecNumber: 10,
        sourceTrack: 'core-lectures',
        title: 'Lec 10 · OS8 - Introduction to Process',
        channel: 'OS Course',
        youtubeId: 'fQ8x3hQR-zM',
        url: 'https://www.youtube.com/watch?v=fQ8x3hQR-zM',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Operating System Roles, Services & System Architectures',
          'Process Memory Layout',
        ],
        duration: '5:32',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Defines a process as a program in execution and breaks down its virtual address space into text, data, heap, and stack segments.',
        keyTakeaways: [
          'Distinguishes a passive executable file on disk from an active process holding dynamic runtime state',
          'Maps text (code), data (globals), heap (dynamic allocation), and stack (call frames) inside process memory',
        ],
      },
      {
        id: 'lec-11',
        courseLecNumber: 11,
        sourceTrack: 'core-lectures',
        title: 'Lec 11 · OS8a - Process Creation and Termination',
        channel: 'OS Course',
        youtubeId: 'pwWOmF8zCLc',
        url: 'https://www.youtube.com/watch?v=pwWOmF8zCLc',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
          'Process Creation, Zombie & Orphan Processes',
        ],
        duration: '13:11',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Examines process trees, parent-child creation semantics, resource sharing options, cascading termination, wait() reaping, and zombie versus orphan processes.',
        keyTakeaways: [
          'Explains why wait() is required so terminated child entries do not linger as zombies in the process table',
          'Clarifies how orphan processes are reparented to init/systemd when a parent terminates early',
        ],
      },
      {
        id: 'lec-12',
        courseLecNumber: 12,
        sourceTrack: 'core-lectures',
        title: 'Lec 12 · OS9 - Process State',
        channel: 'OS Course',
        youtubeId: 'cAnF-cesao4',
        url: 'https://www.youtube.com/watch?v=cAnF-cesao4',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Operating System Roles, Services & System Architectures',
          'Process State Transition Model',
        ],
        duration: '4:16',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Covers the five-state process lifecycle (New, Ready, Running, Waiting, Terminated) and every legal transition triggered by scheduling, I/O, and interrupts.',
        keyTakeaways: [
          'Maps exact triggers for dispatch, timer preemption, I/O wait, I/O completion, and exit transitions',
          'Explains why a waiting process transitions to Ready rather than jumping directly back to Running',
        ],
      },
      {
        id: 'lec-13',
        courseLecNumber: 13,
        sourceTrack: 'core-lectures',
        title: 'Lec 13 · OS10 - Process Control Block',
        channel: 'OS Course',
        youtubeId: 'mhm6edzb23I',
        url: 'https://www.youtube.com/watch?v=mhm6edzb23I',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Operating System Roles, Services & System Architectures',
          'Process Control Block (PCB)',
        ],
        duration: '4:35',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Inspects the Process Control Block (PCB) fields stored by the kernel to track process state, PID, program counter, registers, memory limits, and open files.',
        keyTakeaways: [
          'Lists critical PCB fields required to suspend a process and resume it accurately later',
          'Explains how OS queues link PCBs together for ready, device-wait, and job scheduling lists',
        ],
      },
      {
        id: 'lec-14',
        courseLecNumber: 14,
        sourceTrack: 'core-lectures',
        title: 'Lec 14 · OS11 - Process Scheduling',
        channel: 'OS Course',
        youtubeId: 'rkL0ErsZW2A',
        url: 'https://www.youtube.com/watch?v=rkL0ErsZW2A',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Operating System Roles, Services & System Architectures',
          'Process Scheduling Queues & Schedulers',
        ],
        duration: '8:11',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains job, ready, and device scheduling queues alongside the roles of long-term, short-term, and medium-term schedulers in balancing CPU and I/O workloads.',
        keyTakeaways: [
          'Contrasts long-term admission control (degree of multiprogramming) with short-term CPU dispatch frequency',
          'Describes how medium-term swapping temporarily moves processes between RAM and disk to relieve memory pressure',
        ],
      },
      {
        id: 'lec-15',
        courseLecNumber: 15,
        sourceTrack: 'core-lectures',
        title: 'Lec 15 · OS12 - Context Switch',
        channel: 'OS Course',
        youtubeId: 'M-7WQO4sIkI',
        url: 'https://www.youtube.com/watch?v=M-7WQO4sIkI',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Interrupt Service Routine (ISR) Lifecycle & Top-Half / Bottom-Half Split',
          'Context Switching Overhead',
        ],
        duration: '12:13',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Traces how the kernel performs a context switch by saving the outgoing process state into its PCB and restoring the incoming process state from its PCB.',
        keyTakeaways: [
          'Shows why context-switch latency is pure overhead that performs no useful user-space computation',
          'Identifies hardware factors (register count, TLB flushes, cache misses) that govern context-switch cost',
        ],
      },
      {
        id: 'lec-m1-6',
        sourceTrack: 'practice-session',
        title: 'L-1.9: Questions on Fork System Call With Explanation | Operating System',
        channel: 'Gate Smashers',
        youtubeId: 'uMMvYLB4cys',
        url: 'https://www.youtube.com/watch?v=uMMvYLB4cys',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Dual-Mode Execution, Privileged Instructions & System Calls',
        ],
        duration: '6:39',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Dedicated exam & GATE PYQ numerical walkthrough solving tricky `fork()` C programs involving logical short-circuit operators (`&&`, `||`), `if` branches, and loops to compute exact total processes, child counts, and `printf()` output counts.',
        keyTakeaways: [
          'Applying the `2^n` total processes and `2^n - 1` newly created children rule cleanly',
          'Tracing short-circuit boolean expressions like `fork() && fork() || fork()` without guessing',
          'Distinguishing "total processes executing" from "new child processes created" in exam wording',
          'Using systematic parent (`> 0`) vs child (`== 0`) tree diagrams under exam time pressure',
        ],
      },
    ],
    sections: [
      {
        heading: 'OS Role, Dual-Mode Execution & Kernel Architectures',
        summary:
          'An Operating System serves two complementary roles: as an Extended Machine (abstracting raw hardware into clean files, sockets, and virtual memory) and as a Resource Manager (multiplexing CPU time, RAM, and I/O devices fairly and safely). Safety rests on hardware dual-mode operation.',
        keyPoints: [
          'Dual-Mode Hardware Bit: The CPU maintains a privilege level (User Mode / Ring 3 = 1; Kernel Mode / Ring 0 = 0). On boot, the processor starts in Kernel Mode, loads the OS, and flips to User Mode before launching user processes.',
          'Privileged Instructions: Operations that could compromise isolation—such as modifying the Interrupt Descriptor Table (`LIDT`), disabling interrupts (`CLI`), switching page tables (`MOV CR3`), halting the CPU (`HLT`), or reprogramming the hardware timer—raise a General Protection Fault if attempted in User Mode.',
          'System Call Gateway: User code cannot jump directly to an arbitrary kernel address; it places a syscall number and arguments in designated registers and triggers a controlled trap instruction (`syscall` on x86-64, `svc` on ARM64), atomically switching the CPU to Kernel Mode and jumping to the kernel-registered entry point.',
          'Architecture Trade-Offs: Monolithic kernels (Linux) run drivers and filesystems in Ring 0 for fast in-kernel function calls; Microkernels (L4, QNX) keep only IPC, scheduling, and basic VM in Ring 0 for fault isolation at the cost of extra IPC context switches; Hybrid kernels (Windows NT, macOS XNU) blend both.',
        ],
        comparisonTable: {
          headers: ['Architecture', 'Kernel Space Contents', 'Performance', 'Fault Isolation', 'Examples'],
          rows: [
            ['Monolithic', 'Scheduler, VM, VFS, Network, Device Drivers', 'Highest (direct function calls)', 'Low (driver bug crashes kernel)', 'Linux, FreeBSD, Classic UNIX'],
            ['Microkernel', 'Minimal IPC, Thread Scheduling, Low-level VM', 'Lower (frequent user/kernel IPC)', 'High (driver crash restarts server)', 'L4, QNX, Minix 3, Mach'],
            ['Layered', 'Strict concentric layers (Layer N calls N-1)', 'Moderate (layer-crossing overhead)', 'Moderate (clean debugging)', 'THE System, OS/2'],
            ['Modular / Hybrid', 'Core kernel + loadable kernel modules (LKMs)', 'High (no IPC needed for modules)', 'Moderate (still shared Ring 0)', 'Modern Linux (LKMs), Windows NT, XNU'],
          ],
        },
        examTip:
          'In EXAM short-answer questions asking "Which instructions must be privileged?", always include: disabling interrupts, changing the mode bit, modifying base/limit or page-table registers, accessing I/O ports directly, and setting the interval timer—and contrast them with non-privileged instructions like reading the clock or arithmetic.',
      },
      {
        heading: 'Interrupt Sources: Hardware Interrupts vs Traps & Exceptions',
        summary:
          'Any event that alters the normal sequential instruction flow of the CPU is broadly an interrupt, but OS theory and hardware manuals sharply separate asynchronous external hardware interrupts from synchronous internal exceptions and traps.',
        keyPoints: [
          'Hardware Interrupts (Asynchronous): Generated by external devices (timer tick, NVMe DMA completion, NIC packet arrival, keyboard press) asserting an IRQ line to the Programmable Interrupt Controller (PIC / APIC). They occur independently of whichever user instruction happens to be executing.',
          'Traps (Synchronous, Intentional): Software-triggered transfers into the kernel caused explicitly by executing a trap instruction—most notably system calls (`syscall`, `int 0x80`) or debugger breakpoints (`int 3`). Execution resumes at the instruction following the trap.',
          'Faults & Aborts (Synchronous, Unintentional Exceptions): Triggered by an error in the currently executing instruction—e.g., page fault, divide-by-zero, illegal opcode, or segmentation violation. Recoverable faults (like a demand-paging page fault) re-execute the faulting instruction once the kernel fixes the condition; aborts (machine-check hardware errors) terminate execution.',
          'Interrupt Vector Table (IVT / IDT): Instead of polling every device to find who interrupted, the interrupt controller passes an integer vector number (e.g., 0–255 on x86) that indexes directly into a memory-resident array of ISR function pointers in O(1) time.',
        ],
        comparisonTable: {
          headers: ['Property', 'Hardware Interrupt (IRQ)', 'Trap (System Call)', 'Fault / Exception'],
          rows: [
            ['Cause', 'External device controller', 'Intentional user instruction', 'Instruction execution error'],
            ['Timing', 'Asynchronous to CPU instruction stream', 'Synchronous to instruction', 'Synchronous to instruction'],
            ['Maskable via CLI / IF=0?', 'Yes (except NMI)', 'No', 'No'],
            ['Saved Return Address', 'Next instruction to execute', 'Next instruction after trap', 'Faulting instruction (re-executed on fix)'],
            ['Typical Examples', 'Timer tick, Disk/NIC DMA done', 'read(), write(), fork(), breakpoint', 'Page fault, Divide-by-zero, GPF'],
          ],
        },
        examTip:
          'Never call a divide-by-zero or page fault an "asynchronous interrupt." Also remember: disabling interrupts (`CLI`) only masks maskable hardware IRQs—it NEVER suppresses synchronous exceptions (like page faults) or Non-Maskable Interrupts (NMIs).',
      },
      {
        heading: 'Interrupt Priorities, Masking & Nested Interrupt Handling',
        summary:
          'Multiple devices can raise IRQs simultaneously. Priority-encoded interrupt controllers and CPU interrupt masks ensure time-critical events (power failure, system clock) preempt lower-priority I/O without corrupting shared kernel state.',
        keyPoints: [
          'Non-Maskable Interrupts (NMI): Reserved for catastrophic hardware alerts (ECC memory parity failure, thermal shutdown, watchdog timeout). NMIs bypass the CPU interrupt-disable flag and carry the highest hardware priority.',
          'Interrupt Masking & Priority Levels: Each IRQ line is assigned a hardware priority. When a lower-priority ISR is executing, the interrupt controller or CPU Interrupt Priority Level (IPL / TPR) masks equal-or-lower priority IRQs while allowing higher-priority IRQs to preempt and nest.',
          'Sequential vs Nested Servicing: Disabling all interrupts during an ISR simplifies kernel synchronization (no re-entrancy) but inflates worst-case latency for high-priority timers; nested priority interrupts minimize high-priority latency at the cost of deeper kernel stacks and careful locking.',
          'Interrupt Overhead & Receive Livelock: At very high event rates (e.g., 10 Gbps networking), pure interrupt-driven I/O can burn 100% of CPU cycles in ISR context save/restore. Modern OSes (e.g., Linux NAPI) dynamically coalesce interrupts or switch to hybrid polling under heavy load.',
        ],
        formula:
          'CPU Interrupt Overhead (%) = (Interrupt Rate f_int [interrupts/s] × ISR Service Time t_ISR [s]) × 100%',
        examTip:
          'For nested-interrupt timeline numericals, remember: higher priority preempts lower priority immediately, and the preempted ISR only resumes AFTER all higher-priority ISRs complete—meaning a preempted low-priority ISR finishes at (start_time + own_duration + sum of preempting ISR durations).',
      },
      {
        heading: 'Interrupt Service Routine (ISR) Lifecycle & Top-Half / Bottom-Half Split',
        summary:
          'An ISR executes in a fragile, high-privilege interrupt context rather than inside a normal schedulable process. Real kernels keep the immediate hardware handler razor-thin and defer heavy processing.',
        keyPoints: [
          'Exact Hardware + Kernel ISR Lifecycle: (1) Finish current instruction; (2) Hardware pushes PSW/FLAGS, CS, and PC onto the kernel stack and switches to Ring 0; (3) CPU reads vector number and jumps through IVT/IDT; (4) ISR saves remaining volatile registers; (5) ISR acknowledges hardware & performs minimal work; (6) Sends EOI (End of Interrupt) to APIC; (7) Restores registers and executes `IRET` to resume interrupted execution.',
          'Interrupt Context Restrictions: Because an ISR borrows whatever process happened to be on the CPU (not its own schedulable thread), an ISR must NEVER call blocking operations (`sleep()`, `wait()`, disk I/O, or sleeping mutexes). Sleeping in interrupt context hangs the CPU or panics the kernel.',
          'Top-Half (Hard IRQ): Runs immediately with the device IRQ line masked; does only time-critical hardware interaction—reading status registers, copying a small buffer or scheduling DMA, clearing the hardware interrupt latch, and flagging deferred work.',
          'Bottom-Half (Deferred Work): Runs later with interrupts re-enabled to execute heavy protocol stacks or blocking operations. Linux provides three bottom-half mechanisms: Softirqs (static, lock-free high-throughput like networking), Tasklets (serialized dynamic softirqs), and Workqueues (run in kernel threads, so they CAN sleep!).',
        ],
        codeSnippet: {
          language: 'c',
          title: 'Conceptual Linux-Style Top-Half ISR + Workqueue Bottom-Half Split',
          code: `// Top-Half: Runs in hard interrupt context (must NOT sleep!)
irqreturn_t nic_top_half_isr(int irq, void *dev_id) {
    struct nic_dev *dev = (struct nic_dev *)dev_id;

    // 1. Verify our device raised the shared IRQ line
    if (!(read_reg(dev->status_reg) & IRQ_RX_READY))
        return IRQ_NONE;

    // 2. Mask device RX interrupts & acknowledge hardware latch
    write_reg(dev->irq_mask_reg, IRQ_DISABLE_RX);
    write_reg(dev->status_reg, IRQ_ACK_RX);

    // 3. Defer heavy packet parsing to a kernel worker thread
    schedule_work(&dev->rx_bottom_half_work);
    return IRQ_HANDLED;
}

// Bottom-Half: Runs in process context (safe to allocate/sleep)
void nic_rx_work_handler(struct work_struct *work) {
    struct nic_dev *dev = container_of(work, struct nic_dev, rx_bottom_half_work);
    process_dma_ring_packets(dev);              // Heavy TCP/IP stack work
    write_reg(dev->irq_mask_reg, IRQ_ENABLE_RX); // Re-enable device IRQ
}`,
        },
        examTip:
          'Interview favorite: "Can an interrupt handler sleep?" Answer: "Never in the top-half (hard IRQ) because there is no backing process context to reschedule—defer blocking work to a kernel workqueue (bottom-half), which executes in kernel thread context."',
      },
    ],
    quiz: [
      {
        id: 'q-m1-1',
        topicId: 'os-overview-interrupts',
        question:
          'To preserve operating system isolation under dual-mode execution, which of the following instructions MUST be privileged (restricted to Kernel Mode / Ring 0)?',
        options: [
          'Reading the current time-of-day hardware counter',
          'Disabling hardware interrupts (CLI) or modifying the Interrupt Descriptor Table Register (LIDT)',
          'Performing integer addition between two general-purpose CPU registers',
          'Pushing a function return address onto the user-mode stack',
        ],
        correctIndex: 1,
        difficulty: 'Foundational',
        explanation:
          'If user-mode code could disable interrupts (CLI) or overwrite the IVT/IDT, a malicious or buggy process could disable the preemptive timer to monopolize the CPU forever or redirect interrupts to execute arbitrary user code in Ring 0. Reading the clock, arithmetic, and user-stack operations do not compromise isolation.',
        conceptTag: 'Dual-Mode & Privileged Instructions',
      },
      {
        id: 'q-m1-2',
        topicId: 'os-overview-interrupts',
        question:
          'A user program executes `int x = 10 / 0;` while an NVMe SSD simultaneously asserts an IRQ line signaling DMA completion. Which statement accurately characterizes both events?',
        options: [
          'Both are asynchronous hardware interrupts routed through the APIC.',
          'Divide-by-zero is a synchronous exception triggered by the faulting instruction itself; the NVMe IRQ is an asynchronous hardware interrupt independent of the current instruction stream.',
          'Divide-by-zero can be ignored by setting the CPU interrupt-disable flag (IF = 0), whereas the NVMe IRQ is always a Non-Maskable Interrupt (NMI).',
          'Neither event transitions the CPU to kernel mode because both affect user-level data.',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'Divide-by-zero is a synchronous internal CPU exception (fault) directly tied to the executing instruction and cannot be masked by CLI/IF=0. The NVMe DMA completion signal is an asynchronous maskable external hardware interrupt delivered via the interrupt controller.',
        conceptTag: 'Hardware Interrupts vs Exceptions',
      },
      {
        id: 'q-m1-3',
        topicId: 'os-overview-interrupts',
        question:
          'A 10 Gbps network adapter generates 50,000 interrupts per second when interrupt coalescing is disabled. If each interrupt requires 6 microseconds of CPU time for context save, ISR execution, and context restore, what percentage of a single CPU core is spent purely handling interrupts?',
        options: ['3%', '12%', '30%', '60%'],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Total ISR time per second = 50,000 interrupts/s × 6 × 10^-6 s/interrupt = 0.30 s per second = 30% of a single core. This illustrates why high-speed NICs use interrupt coalescing or Linux NAPI polling to avoid receive livelock.',
        conceptTag: 'Interrupt Overhead Calculation',
      },
      {
        id: 'q-m1-4',
        topicId: 'os-overview-interrupts',
        question:
          'Three maskable interrupt sources have priorities: Disk (Priority 2), Network (Priority 4), and Timer (Priority 5), where a higher number denotes higher priority. A user process runs until t = 5 ms, when a Disk IRQ arrives (ISR takes 10 ms). At t = 8 ms, a Network IRQ arrives (ISR takes 6 ms). At t = 10 ms, a Timer IRQ arrives (ISR takes 4 ms). With nested priority preemption enabled and negligible switch overhead, at what time does the Disk ISR finish?',
        options: ['t = 15 ms', 't = 18 ms', 't = 21 ms', 't = 25 ms'],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'Trace: Disk starts at t = 5, runs 3 ms (t = 5..8, 7 ms left). At t = 8, Network (prio 4 > 2) preempts Disk and runs 2 ms (t = 8..10, 4 ms left). At t = 10, Timer (prio 5 > 4) preempts Network and runs 4 ms (t = 10..14). Network resumes for its remaining 4 ms (t = 14..18). Finally, Disk resumes for its remaining 7 ms (t = 18..25) and finishes at t = 25 ms (5 + 10 + 6 + 4 = 25).',
        conceptTag: 'Nested Interrupt Priority Trace',
      },
      {
        id: 'q-m1-5',
        topicId: 'os-overview-interrupts',
        question:
          'What is the primary architectural advantage of using a vectored Interrupt Vector Table (IVT / IDT) over a single non-vectored interrupt entry point?',
        options: [
          'The CPU indexes directly into an array of ISR pointers using the hardware-supplied vector number, achieving O(1) dispatch without polling every device controller.',
          'It eliminates the need to save the program counter (PC) and processor status word (PSW) on the kernel stack.',
          'It allows user-mode applications to register custom ISRs directly into hardware memory without a system call.',
          'It guarantees that lower-priority interrupts always preempt higher-priority interrupts.',
        ],
        correctIndex: 0,
        difficulty: 'Foundational',
        explanation:
          'In a vectored interrupt system, the interrupt controller supplies a vector index that directly selects the corresponding ISR address from the IVT/IDT in constant O(1) time, avoiding linear polling across every attached device.',
        conceptTag: 'Interrupt Vector Table (IVT)',
      },
      {
        id: 'q-m1-6',
        topicId: 'os-overview-interrupts',
        question:
          'Compared to a monolithic kernel like Linux, why does a pure microkernel architecture typically experience higher latency when an application issues a file `read()` system call?',
        options: [
          'Microkernels lack hardware dual-mode protection and must emulate Ring 0 in software.',
          'Microkernels prohibit DMA transfers, forcing the CPU to copy every disk byte using programmed I/O.',
          'Filesystem and disk driver services run as separate user-space servers, requiring multiple IPC message exchanges and user/kernel context switches instead of direct in-kernel function calls.',
          'Microkernels cannot use an Interrupt Vector Table and must poll storage controllers sequentially.',
        ],
        correctIndex: 2,
        difficulty: 'Advanced / Interview',
        explanation:
          'In a microkernel, the VFS, filesystem, and block driver reside in isolated user-space processes. A single `read()` traverses Application -> Kernel (IPC) -> FS Server -> Kernel (IPC) -> Disk Driver -> Kernel -> Application, incurring multiple mode switches and TLB/cache penalties.',
        conceptTag: 'Monolithic vs Microkernel',
      },
      {
        id: 'q-m1-7',
        topicId: 'os-overview-interrupts',
        question:
          'Why is a top-half hardware Interrupt Service Routine (ISR) strictly forbidden from calling blocking operations like `sleep()` or acquiring a sleeping mutex?',
        options: [
          'Because top-half ISRs execute in user mode where kernel sleep primitives are inaccessible.',
          'Because top-half ISRs run in interrupt context with no backing schedulable process PCB to suspend and often with interrupts disabled—sleeping can deadlock the CPU or panic the kernel.',
          'Because calling `sleep()` permanently clears the Interrupt Vector Table entry for that device.',
          'Because hardware interrupts cannot access RAM, only CPU registers.',
        ],
        correctIndex: 1,
        difficulty: 'Advanced / Interview',
        explanation:
          'An ISR borrows the interrupted CPU stack/context rather than running as a schedulable kernel thread. Putting interrupt context to sleep prevents the scheduler from cleanly suspending and resuming it and can leave critical IRQs masked indefinitely. Blocking work must be deferred to a bottom-half workqueue.',
        conceptTag: 'Top-Half vs Bottom-Half ISR',
      },
      {
        id: 'q-m1-8',
        topicId: 'os-overview-interrupts',
        question:
          'A buggy user-mode process enters an infinite loop `while (1) {}` with no system calls inside it. How does a dual-mode operating system guarantee that it regains CPU control without requiring cooperation from the user process?',
        options: [
          'The compiler automatically injects a `yield()` system call into every user loop before execution.',
          'The user process flips the CPU mode bit from 1 to 0 once its virtual memory quota fills up.',
          'Before dispatching the user process, the kernel arms a hardware interval timer (a privileged operation); when the timer expires, a hardware interrupt traps into Kernel Mode (mode bit = 0) so the OS scheduler can preempt the process.',
          'The Memory Management Unit (MMU) detects the infinite loop and terminates the process with a page fault.',
        ],
        correctIndex: 2,
        difficulty: 'Foundational',
        explanation:
          'Hardware timer interrupts provide preemptive CPU protection: only kernel code can configure the hardware timer. When the countdown reaches zero, the timer asserts an IRQ that atomically switches the CPU from User Mode (1) to Kernel Mode (0) and transfers control to the OS timer ISR.',
        conceptTag: 'Dual-Mode & Timer Protection',
      },
      {
        id: 'q-m1-9',
        topicId: 'os-overview-interrupts',
        question:
          'A POSIX process starts with standard file descriptors `0` (`stdin`), `1` (`stdout`), and `2` (`stderr`) open, and executes the snippet below. Assuming all calls succeed, what are the values of `fd1` and `fd2`, and where does `printf("OK\\n")` write?',
        codeBlock: `int fd1 = open("out.log", O_WRONLY | O_CREAT | O_TRUNC, 0644);
close(1);
int fd2 = dup(fd1);
printf("OK\\n");`,
        options: [
          '`fd1 = 3`, `fd2 = 1`, and `printf("OK\\n")` writes into `"out.log"` because `dup()` allocates the lowest unused descriptor (`1`) pointing to the same open-file table entry as `fd1`.',
          '`fd1 = 1`, `fd2 = 3`, and `printf("OK\\n")` still prints to the terminal screen.',
          '`fd1 = 3`, `fd2 = 4`, and `printf("OK\\n")` fails with `EBADF` because `stdout` remains closed.',
          '`fd1 = 3`, `fd2 = 1`, but `fd1` and `fd2` maintain independent file offsets so writes overwrite each other.',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'POSIX `open()` and `dup()` always assign the lowest available integer descriptor. With 0, 1, 2 open, `open()` returns `fd1 = 3`. After `close(1)`, `1` is the lowest unused slot, so `dup(fd1)` returns `fd2 = 1` pointing to the same system-wide open-file description (sharing the file offset). Because `printf()` writes to FD `1`, output is redirected into `"out.log"`.',
        conceptTag: 'File Descriptors & dup() Redirection',
      },
      {
        id: 'q-m1-10',
        topicId: 'os-overview-interrupts',
        question:
          'A child process created via `fork()` successfully executes `execvp("ls", argv)` and then terminates via `exit(0)` while its parent is still busy computing and has NOT yet called `wait()`. Which statement accurately describes BOTH stages?',
        options: [
          '`execvp()` assigns a brand-new PID to the child; after `exit(0)`, the child becomes an orphan immediately removed from the process table.',
          '`execvp()` spawns a second grandchild process; after `exit(0)`, both parent and child immediately enter the Terminated state.',
          '`execvp()` preserves the child’s heap and stack variables; after `exit(0)`, the child stays in the Ready queue until `wait()` runs.',
          '`execvp()` replaces the child’s address space (text, data, heap, stack) with `"ls"` while keeping the SAME PID; after `exit(0)`, the child becomes a zombie holding its PCB exit status until the parent reaps it with `wait()`.',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          '`exec()` overwrites the current process image in place without creating a new process, so the PID remains unchanged. When the child later calls `exit(0)` before its parent calls `wait()`, the kernel releases its memory pages but retains a minimal process-table entry (a **zombie**) so the parent can retrieve its exit code via `wait()`.',
        conceptTag: 'exec(), exit(), wait() & Zombies',
      },
      {
        id: 'q-m1-11',
        topicId: 'os-overview-interrupts',
        question:
          'In the classic five-state process lifecycle (New, Ready, Running, Waiting, Terminated), which state transition is ILLEGAL, and which kernel structure stores the saved Program Counter and CPU registers across transitions?',
        options: [
          '`Running → Ready` is illegal; state is stored in the Interrupt Vector Table (IVT).',
          '`Waiting → Running` directly is illegal (I/O completion moves a process from `Waiting → Ready` to await short-term dispatch); saved process state is stored in the Process Control Block (PCB).',
          '`Running → Waiting` is illegal; saved process state is stored in the user-space heap.',
          '`Ready → Running` is illegal without first entering `Waiting`; saved state is stored in the file descriptor table.',
        ],
        correctIndex: 1,
        difficulty: 'Foundational',
        explanation:
          'When an awaited I/O event finishes, the interrupt handler moves the process from the device wait queue (`Waiting`) into the `Ready` queue—never directly into `Running`, because another process may currently occupy the CPU. Each process’s execution context (PC, registers, state, memory pointers, open files) is maintained in its PCB.',
        conceptTag: 'Process States & PCB',
      },
      {
        id: 'q-m1-12',
        topicId: 'os-overview-interrupts',
        question:
          'Why is a full **process context switch** triggered by a preemptive timer interrupt significantly more expensive than a simple **mode switch** (such as a fast `getpid()` system call that returns to the same process)?',
        options: [
          'A mode switch runs entirely in User Mode without saving the Program Counter, whereas a context switch requires disabling the hardware timer permanently.',
          'A mode switch uses the APIC interrupt vector table, whereas a context switch polls every I/O device sequentially.',
          'A full context switch must save/restore the outgoing and incoming PCBs, switch kernel stacks, and load a new page-table base register (`CR3`), incurring indirect hardware overhead from TLB invalidations and L1/L2 cache misses.',
          'A context switch writes the entire process heap to disk swap space every time the scheduler preempts a process.',
        ],
        correctIndex: 2,
        difficulty: 'Advanced / Interview',
        explanation:
          'A fast syscall mode switch only transitions privilege rings and returns to the exact same process and virtual address space. Switching to a different process requires saving/restoring full PCB register state and changing address spaces (`CR3`), which flushes non-tagged TLB entries and cools CPU caches—making context switching pure overhead.',
        conceptTag: 'Context Switch vs Mode Switch',
      },
    ],
  },

  // ============================================================================
  // MODULE 2: User & Kernel Threads
  // ============================================================================
  {
    id: 'threads-concurrency',
    moduleNumber: 2,
    unitGroup: 'Core OS Foundations',
    title: 'User & Kernel Threads, Multithreading Models & POSIX Concurrency',
    shortTitle: 'User & Kernel Threads',
    syllabusCoverage: [
      'Process vs Thread Anatomy & Thread Control Block (TCB)',
      'User-Level Threads (ULT) vs Kernel-Level Threads (KLT)',
      'Multithreading Models: Many-to-One, One-to-One, Many-to-Many & Scheduler Activations',
      'POSIX Threads (pthreads), Linux clone() / task_struct & Thread Pools',
      'Multithreading Issues: fork()/exec(), Signal Delivery, Cancellation & TLS',
    ],
    estimatedMinutes: 60,
    examWeightage: 'Very High',
    interviewFrequency: 'Very High',
    textbookRefs: [
      'Silberschatz, Galvin & Gagne (9th Ed.) — Ch. 4 (Threads)',
      'Tanenbaum & Bos (4th Ed.) — Ch. 2.2 (Threads)',
      'Stallings (9th Ed.) — Ch. 4 (Threads)',
      'Deitel, Deitel & Choffnes (3rd Ed.) — Ch. 4 (Thread Concepts)',
    ],
    overview:
      'A thread is the fundamental unit of CPU utilization inside a process. Understanding what threads share versus what each thread owns privately—and how user-space thread libraries map onto kernel schedulable entities—explains both single-core responsiveness and multicore scalability, as well as subtle real-world hazards when mixing threads with `fork()` and signals.',
    lectures: [
      {
        id: 'lec-38',
        courseLecNumber: 38,
        sourceTrack: 'core-lectures',
        title: 'Lec 38 · OS25 - Introduction to Threads',
        channel: 'OS Course',
        youtubeId: 'mUPPNuq2axk',
        url: 'https://www.youtube.com/watch?v=mUPPNuq2axk',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Process vs Thread Anatomy & Thread Control Block (TCB)',
          'Multithreading Benefits & Shared vs Private State',
        ],
        duration: '9:45',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces threads as lightweight execution units within a process, contrasting shared resources (code, data, files) against private per-thread state (stack, registers, PC).',
        keyTakeaways: [
          'Breaks down exactly what peer threads share versus what each Thread Control Block stores privately',
          'Explains the four core multithreading benefits: responsiveness, resource sharing, economy, and multicore scalability',
        ],
      },
      {
        id: 'lec-39',
        courseLecNumber: 39,
        sourceTrack: 'core-lectures',
        title: 'Lec 39 · OS26 - Multithreading Models | User Threads | Kernel Threads',
        channel: 'OS Course',
        youtubeId: 'VMMlV1LJ4bQ',
        url: 'https://www.youtube.com/watch?v=VMMlV1LJ4bQ',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'User-Level Threads (ULT) vs Kernel-Level Threads (KLT)',
          'Multithreading Models: Many-to-One, One-to-One, Many-to-Many & Scheduler Activations',
        ],
        duration: '7:32',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Contrasts user-level and kernel-level threads and maps them across Many-to-One, One-to-One, and Many-to-Many multithreading models.',
        keyTakeaways: [
          'Explains why Many-to-One stalls the entire process on a single blocking syscall and lacks multicore parallelism',
          'Compares One-to-One (full SMP concurrency, higher kernel overhead) against Many-to-Many multiplexing flexibility',
        ],
      },
      {
        id: 'lec-m2-5',
        sourceTrack: 'practice-session',
        title: 'Threading Issues [fork() & exec() System Calls]',
        channel: 'Neso Academy',
        youtubeId: 'o2Sf0GHWpmk',
        url: 'https://www.youtube.com/watch?v=o2Sf0GHWpmk',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O',
        playlistTitle: 'Operating System — Neso Academy (Complete Threads & Multithreading Unit)',
        coveredSubtopics: [
          'Multithreading Issues: fork()/exec(), Signal Delivery, Cancellation & TLS',
          'Process vs Thread Anatomy & Thread Control Block (TCB)',
        ],
        duration: '10:01',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Exam-focused scenario analysis tackling tricky multithreading questions: what happens when one thread calls `fork()` (duplicating all threads vs only the invoking thread), why calling `exec()` immediately avoids wasted duplication and lock-deadlock traps, and how context switches interact with thread states.',
        keyTakeaways: [
          'Tracing both UNIX `fork()` variants inside a multithreaded process (all-threads vs caller-only)',
          'Why calling `exec()` immediately after `fork()` eliminates the need to clone sibling threads',
          'Spotting mutex-deadlock hazards in child processes created from multithreaded parents',
          'Answering exam scenario problems on `exec()` replacing the entire multithreaded process image',
        ],
      },
    ],
    sections: [
      {
        heading: 'Process vs Thread Anatomy, TCB & Amdahl’s Law',
        summary:
          'A process is a heavy resource-ownership container (virtual address space, open files, credentials), whereas a thread is a lightweight execution stream within that container. Because peer threads share the same virtual address space, context switches between them are far cheaper than process switches.',
        keyPoints: [
          'Shared Across Peer Threads: Code (text) section, initialized/uninitialized global data, dynamic heap, virtual address space (page table / `CR3`), open file descriptor table, current working directory, and signal dispositions.',
          'Private Per Thread (Stored in TCB): Thread ID (TID), Program Counter (PC), CPU register snapshot, scheduling priority/state, thread-local storage (TLS), signal mask, and an independent execution stack (local variables & call frames).',
          'Why Thread Context Switch Is Faster: Switching between threads of the same process saves/restores CPU registers and stack pointer (`SP`) without switching the page-table base register (`CR3`), preserving TLB entries and CPU cache warmth.',
          'Amdahl’s Law Governs Multicore Speedup: Adding cores only accelerates the parallelizable fraction `(1 - S)` of a workload; the strictly serial fraction `S` caps asymptotic speedup at `1 / S`.',
        ],
        formula: 'Amdahl’s Law:  Speedup(N) ≤ 1 / (S + (1 - S) / N),    lim(N→∞) Speedup(N) = 1 / S',
        comparisonTable: {
          headers: ['Dimension', 'Process (PCB)', 'Thread (TCB)'],
          rows: [
            ['Address Space', 'Isolated virtual memory per process', 'Shared code, data, heap & FDs within parent process'],
            ['Private Execution State', 'Full memory map, PCB, FDs, stack, registers', 'TID, PC, registers, private stack, signal mask'],
            ['Creation & Switch Cost', 'High (page tables, kernel structures, TLB flush)', 'Low (allocate stack + TCB; no page-table switch)'],
            ['IPC Requirement', 'Explicit OS IPC (pipes, shm, sockets)', 'Direct shared-memory reads/writes (requires locking)'],
            ['Fault Isolation', 'Crash stays isolated to that process', 'Segfault in one thread terminates the entire process'],
          ],
        },
        examTip:
          'A favorite viva & MCQ trick: "Do threads share stacks or heaps?" Answer: Threads SHARE the heap and globals, but EVERY thread has its OWN private stack (otherwise concurrent function calls would overwrite each other’s return addresses and local variables).',
      },
      {
        heading: 'User-Level Threads (ULT), Kernel-Level Threads (KLT) & Mapping Models',
        summary:
          'Threads can be managed entirely in user space by a runtime library or directly by the OS kernel. Mapping user threads to kernel threads defines how well a system balances creation speed, blocking I/O behavior, and multicore parallelism.',
        keyPoints: [
          'User-Level Threads (ULT): Managed by a user-space library without kernel awareness. Thread creation and switching require zero syscalls (just user-space register/stack swaps), but the kernel cannot schedule multiple ULTs across cores and a single blocking syscall halts the entire process.',
          'Kernel-Level Threads (KLT): Created and scheduled directly by the OS kernel. Enables true multicore parallelism and non-blocking isolation when one thread sleeps on I/O, at the expense of kernel-mode transitions for lifecycle operations.',
          'Many-to-One vs One-to-One vs Many-to-Many: Many-to-One maps N ULTs to 1 KLT (fast switching, zero parallelism, blocking hazard); One-to-One maps each ULT to 1 KLT (used by Linux NPTL & Windows—full parallelism, bounded by kernel resources); Many-to-Many (M:N) multiplexes M ULTs onto N ≤ M KLTs (inspired modern user-space runtimes like Go goroutines and Erlang processes).',
          'Scheduler Activations & Upcalls: To make M:N models resilient to blocking syscalls, the kernel provides Lightweight Processes (LWPs / virtual processors) and sends an "upcall" notification to the user thread library whenever a thread blocks or unblocks so another runnable ULT can immediately use a fresh LWP.',
        ],
        comparisonTable: {
          headers: ['Model', 'Mapping', 'True Multicore Parallelism?', 'Effect of Blocking Syscall', 'Examples'],
          rows: [
            ['Many-to-One', 'Many ULTs → 1 KLT', 'No (1 core max)', 'Entire process blocks', 'Solaris Green Threads, GNU Pth'],
            ['One-to-One', '1 ULT → 1 KLT', 'Yes (full SMP)', 'Only calling thread blocks', 'Linux (NPTL pthreads), Windows, macOS'],
            ['Many-to-Many (M:N)', 'M ULTs → N KLTs (N ≤ M)', 'Yes (up to N cores)', 'Kernel allocates LWP / upcalls runtime', 'Go runtime (G-M-P), old Solaris'],
            ['Two-Level', 'M:N + optional bound 1:1', 'Yes', 'Isolated; critical threads stay bound', 'IRIX, HP-UX, Tru64 UNIX'],
          ],
        },
        examTip:
          'When comparing Many-to-One and One-to-One on exams, always cite BOTH consequences of Many-to-One: (1) a blocking system call blocks all peer threads, and (2) multiple threads cannot run in parallel on a multiprocessor.',
      },
      {
        heading: 'POSIX Threads (pthreads), Linux clone() & Thread Pools',
        summary:
          'In UNIX/Linux systems, POSIX `pthreads` provides the standard C API for multithreading, while the Linux kernel unifies processes and threads under a single abstraction (`struct task_struct`) parameterized by `clone()` flags.',
        keyPoints: [
          'Linux Unified Task Model: Linux does not separate PCB and TCB in its scheduler. Both `fork()` and `pthread_create()` invoke the `clone()` syscall; `fork()` copies resource pointers with Copy-on-Write, whereas `pthread_create()` passes `CLONE_VM | CLONE_FS | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD` so the new `task_struct` shares memory and file descriptors with its parent.',
          'POSIX Lifecycle Primitives: `pthread_create()` launches a new execution stream, `pthread_join()` blocks until a target thread exits and reclaims its return value (preventing zombie thread stacks), and `pthread_detach()` instructs the runtime to auto-reclaim resources upon termination.',
          'Thread Pools: Spawning a fresh thread per incoming web request wastes CPU cycles and risks memory exhaustion under traffic spikes. A thread pool pre-allocates a bounded set of worker threads waiting on a synchronized task queue—bounding peak memory, cutting dispatch latency, and decoupling task submission from execution.',
        ],
        codeSnippet: {
          language: 'c',
          title: 'POSIX pthreads Creation, Argument Passing & Join in C',
          code: `#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct { int id; int n; long partial_sum; } WorkArgs;

void *worker_fn(void *arg) {
    WorkArgs *w = (WorkArgs *)arg;
    long sum = 0;
    for (int i = 1; i <= w->n; i++) sum += i;
    w->partial_sum = sum;
    return NULL;
}

int main(void) {
    pthread_t tids[2];
    WorkArgs args[2] = { {0, 1000, 0}, {1, 2000, 0} };

    for (int i = 0; i < 2; i++)
        pthread_create(&tids[i], NULL, worker_fn, &args[i]);

    for (int i = 0; i < 2; i++)
        pthread_join(tids[i], NULL); // Reclaim thread & synchronize result

    printf("Sums: %ld, %ld\\n", args[0].partial_sum, args[1].partial_sum);
    return 0;
}`,
        },
        examTip:
          'Remember how Linux distinguishes process ID vs thread ID: all threads in a POSIX process share the same Thread Group ID (`tgid`, returned by `getpid()`), while each thread has a unique kernel `pid` (returned by `gettid()`).',
      },
      {
        heading: 'Multithreading Edge Cases: fork()/exec(), Signals & Cancellation',
        summary:
          'Classical UNIX system calls were designed for single-threaded processes. Combining `fork()`, `exec()`, signals, and asynchronous thread termination inside a multithreaded process introduces subtle correctness hazards heavily tested in systems interviews.',
        keyPoints: [
          'The `fork()`-in-Multithreaded-Process Hazard: On POSIX/Linux, calling `fork()` inside a multithreaded process duplicates ONLY the calling thread in the child. If another vanished thread held a mutex (such as `malloc()`’s internal heap lock) at the instant of `fork()`, that mutex remains permanently locked in the child—causing instant deadlock unless the child calls `exec()` immediately or only invokes async-signal-safe functions.',
          'Effect of `exec()`: Calling `exec()` from any thread replaces the ENTIRE process address space and terminates all sibling threads.',
          'Signal Delivery Semantics: Synchronous signals caused by a specific thread (e.g., `SIGFPE` divide-by-zero, `SIGSEGV`) are delivered directly to the offending thread. Asynchronous external signals (e.g., `SIGINT`, `SIGTERM`) are delivered to any one thread that has not masked the signal (or routed to a dedicated signal-handling thread via `sigwait()`).',
          'Thread Cancellation & TLS: Asynchronous cancellation kills a target immediately (risking leaked locks/corrupt invariants); Deferred cancellation (`PTHREAD_CANCEL_DEFERRED`, the POSIX default) lets the thread terminate cleanly at safe cancellation points. Thread-Local Storage (`_Thread_local` / `pthread_key_t`) gives each thread its own private instance of a global variable (like `errno`).',
        ],
        examTip:
          'For `fork()` output-counting numericals, draw a binary tree of processes at every `fork()` call. If `n` unconditional `fork()` calls execute sequentially, total processes = `2^n` and newly created children = `2^n - 1`; for conditional `if (fork() == 0)` branches, trace parent (`> 0`) and child (`== 0`) separately!',
      },
    ],
    quiz: [
      {
        id: 'q-m2-1',
        topicId: 'threads-concurrency',
        question:
          'Which set of resources is PRIVATE to each individual thread (stored in its TCB) rather than shared among peer threads of the same process?',
        options: [
          'Heap memory, global static variables, and open file descriptors',
          'Code (text) section, initialized data section, and process ID (PID)',
          'Thread ID (TID), CPU register set, program counter (PC), and execution stack',
          'Virtual memory page table, current working directory, and signal dispositions',
        ],
        correctIndex: 2,
        difficulty: 'Foundational',
        explanation:
          'Peer threads share code, globals, heap, page tables, and open files, while each thread maintains its own TID, program counter, register state, and private stack for independent function call frames.',
        conceptTag: 'Shared vs Private Thread State',
      },
      {
        id: 'q-m2-2',
        topicId: 'threads-concurrency',
        question:
          'On a 4-core processor, a process spawns 8 user-level threads under a pure Many-to-One threading model. Thread T1 invokes a blocking `read()` system call on a network socket. What occurs immediately?',
        options: [
          'The entire process—including all 7 other runnable user threads—blocks until T1’s `read()` completes, because the kernel only schedules a single kernel thread for the process.',
          'The kernel automatically migrates the remaining 7 user threads onto the other 3 idle CPU cores.',
          'Only T1 blocks, while the user-space thread scheduler distributes the other 7 threads across all 4 cores.',
          'The blocking `read()` automatically converts into an asynchronous non-blocking call inside the kernel.',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'Under the Many-to-One model, the kernel is completely unaware of the user-level threads and sees only one schedulable kernel entity. When that single entity blocks on I/O, the whole process blocks—and even without I/O, it can never run on more than 1 CPU core simultaneously.',
        conceptTag: 'Many-to-One Threading Model',
      },
      {
        id: 'q-m2-3',
        topicId: 'threads-concurrency',
        question:
          'Assuming all `fork()` system calls succeed, how many times is `EXAM` printed to the terminal by the following C program?',
        codeBlock: `#include <stdio.h>
#include <unistd.h>

int main(void) {
    fork();
    if (fork() == 0) {
        fork();
    }
    printf("EXAM\\n");
    return 0;
}`,
        options: ['4 times', '6 times', '8 times', '5 times'],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'The first `fork()` produces 2 processes (P0, P1). Each of those 2 processes executes `if (fork() == 0) { fork(); }`: the parent receives a non-zero PID and skips the `if` (1 process), while its new child receives 0 and executes the inner `fork()`, splitting into 2 processes (child + grandchild). Thus each of the 2 processes multiplies into 3 processes: 2 × 3 = 6 total processes, each printing "EXAM" once.',
        conceptTag: 'fork() Process Tree Trace',
      },
      {
        id: 'q-m2-4',
        topicId: 'threads-concurrency',
        question:
          'An application consists of 25% strictly serial code and 75% perfectly parallelizable code. According to Amdahl’s Law, what is the maximum theoretical speedup on a 4-core CPU, and what is the absolute upper bound as the number of cores approaches infinity?',
        options: [
          '2.29x on 4 cores; 4.0x upper bound',
          '3.00x on 4 cores; 4.0x upper bound',
          '2.29x on 4 cores; unbounded (infinite)',
          '3.25x on 4 cores; 16.0x upper bound',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'With serial fraction S = 0.25 and N = 4: Speedup(4) = 1 / (0.25 + 0.75 / 4) = 1 / (0.25 + 0.1875) = 1 / 0.4375 = 16 / 7 ≈ 2.29x. As N → ∞, Speedup(∞) = 1 / S = 1 / 0.25 = 4.0x.',
        conceptTag: "Amdahl's Law Numerical",
      },
      {
        id: 'q-m2-5',
        topicId: 'threads-concurrency',
        question:
          'How does the Linux kernel internally create and represent a POSIX thread spawned via `pthread_create()`?',
        options: [
          'It uses a pure user-space green-thread library completely hidden from the Linux kernel scheduler.',
          'It creates a special `struct kthread_lite` that cannot be scheduled independently on separate CPU cores.',
          'It invokes `fork()` and disables Copy-on-Write by setting shared memory flags afterwards.',
          'It invokes the `clone()` system call with sharing flags (such as `CLONE_VM | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD`) to allocate a kernel-schedulable `struct task_struct` sharing the parent’s address space (One-to-One model).',
        ],
        correctIndex: 3,
        difficulty: 'Advanced / Interview',
        explanation:
          'Linux treats processes and threads uniformly as schedulable tasks (`struct task_struct`). `pthread_create()` uses `clone()` with flags that share virtual memory, open files, signal handlers, and thread group ID, implementing a high-performance 1:1 threading model.',
        conceptTag: 'Linux clone() & task_struct',
      },
      {
        id: 'q-m2-6',
        topicId: 'threads-concurrency',
        question:
          'A multithreaded server has 4 active threads. While Thread T2 holds a mutex protecting an internal allocator, Thread T1 calls `fork()` and continues executing C code in the child without calling `exec()`. What classic hazard can occur in the child?',
        options: [
          'All 4 threads are cloned into the child and corrupt the parent’s memory pages simultaneously.',
          'POSIX `fork()` duplicates only the calling thread (T1) while copying memory where the mutex is still marked locked by the now-nonexistent T2—causing the child to deadlock permanently if it tries to acquire that mutex.',
          'The child immediately receives `SIGSEGV` because threads cannot invoke `fork()`.',
          'The parent’s mutex is automatically unlocked by `fork()`, causing a race condition in the parent.',
        ],
        correctIndex: 1,
        difficulty: 'Advanced / Interview',
        explanation:
          'Because `fork()` clones only the invoking thread, any locks held by other threads at the moment of `fork()` stay locked forever in the child with no owner thread left to unlock them. Therefore, between `fork()` and `exec()` in a multithreaded program, the child must only call async-signal-safe functions.',
        conceptTag: 'Multithreaded fork() Deadlock Hazard',
      },
      {
        id: 'q-m2-7',
        topicId: 'threads-concurrency',
        question:
          'In a Many-to-Many (or Two-Level) multithreading implementation, what is the role of Scheduler Activations and upcalls?',
        options: [
          'They allow user threads to execute privileged Ring 0 hardware instructions without trapping.',
          'They force all user threads to run sequentially on Core 0 to avoid cache invalidation.',
          'They provide virtual processors (LWPs) to the application and notify the user-level thread library via an upcall whenever a thread blocks or unblocks, enabling the runtime to schedule another runnable user thread onto an available LWP.',
          'They automatically convert recursive functions into iterative loops to shrink per-thread stacks.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Scheduler activations bridge the communication gap between kernel and user-level schedulers: when a kernel thread blocks on I/O, the kernel allocates a new LWP and performs an upcall so the user thread library saves the blocked thread’s state and runs another ready user thread.',
        conceptTag: 'Scheduler Activations & Upcalls',
      },
      {
        id: 'q-m2-8',
        topicId: 'threads-concurrency',
        question:
          'Two peer POSIX threads T1 and T2 inside the same process concurrently execute the function below, where `shared_fd` and `heap_counter` were initialized in `main()`. Which statement about memory visibility and race hazards is TRUE?',
        codeBlock: `void *worker(void *arg) {
    int local_acc = 0;           // Local variable
    local_acc += 5;
    (*heap_counter)++;           // Points to malloc()'d int
    write(shared_fd, "A", 1);    // Open file descriptor from main()
    return NULL;
}`,
        options: [
          '`local_acc`, `*heap_counter`, and `shared_fd` are all private per thread, so no race conditions exist.',
          '`local_acc` resides on each thread’s private stack (completely isolated between T1 and T2), whereas `*heap_counter` (shared heap) and `shared_fd` (shared file descriptor table) are shared across both threads and can race on `*heap_counter` without synchronization.',
          '`local_acc` is shared across threads via the global data segment, whereas `malloc()` allocates a private heap per thread.',
          'Each thread receives an independent copy of `shared_fd` with a separate file offset just like `fork()`.',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'Each thread owns a private execution stack and register file, so automatic local variables like `local_acc` are thread-private. Conversely, peer threads share the heap, global variables, and open file descriptor table—so unsynchronized `(*heap_counter)++` is a classic data race.',
        conceptTag: 'Private Stack vs Shared Heap & Files',
      },
      {
        id: 'q-m2-9',
        topicId: 'threads-concurrency',
        question:
          'A network service spawns 1,000 concurrent threads on an 8-core server, and one thread executes a blocking disk `read()`. How do the **One-to-One** and **Many-to-Many (M:N)** multithreading models compare?',
        options: [
          'In One-to-One, all 1,000 threads block whenever any single thread invokes `read()`; in Many-to-Many, threads cannot run on more than one core.',
          'In Many-to-Many, the kernel allocates 1,000 separate kernel threads; in One-to-One, the kernel allocates only 1 kernel thread per process.',
          'Neither model allows parallel execution across all 8 cores without disabling virtual memory.',
          'In BOTH models (with multiple kernel threads), the remaining runnable threads continue executing across the 8 cores when one blocks; One-to-One gives simpler kernel scheduling at the cost of 1,000 kernel-thread stacks/TCBs, whereas Many-to-Many multiplexes the 1,000 user threads onto a smaller pool of kernel threads.',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'Unlike Many-to-One, both One-to-One and Many-to-Many avoid process-wide blocking and exploit multiple CPU cores. One-to-One incurs higher kernel memory/scheduling overhead as thread counts scale into the thousands, while Many-to-Many caps kernel thread count at the cost of more complex user–kernel coordination.',
        conceptTag: 'One-to-One vs Many-to-Many Models',
      },
      {
        id: 'q-m2-10',
        topicId: 'threads-concurrency',
        question:
          'A web server originally called `pthread_create()` to spawn a new joinable thread for every incoming HTTP request without ever calling `pthread_join()` or `pthread_detach()`. Refactoring to a fixed-size **Thread Pool** solves which pair of problems?',
        options: [
          'It eliminates repeated thread creation/teardown overhead while bounding peak concurrency, AND prevents zombie-thread resource leaks caused by unjoined joinable pthreads retaining their TCB/return metadata.',
          'It automatically eliminates the need for mutexes around shared application data structures.',
          'It converts all blocking socket I/O calls into zero-latency hardware interrupts.',
          'It allows worker threads to share a single execution stack so local variables never consume RAM.',
        ],
        correctIndex: 0,
        difficulty: 'Advanced / Interview',
        explanation:
          'Spawning unbounded threads per request wastes CPU on creation/destruction and can exhaust memory under load spikes; moreover, a terminated joinable pthread leaks its TCB/exit status until reaped via `pthread_join()` (or created/marked detached via `pthread_detach()`). A bounded thread pool reuses pre-created workers cleanly.',
        conceptTag: 'Thread Pools & pthread_join()',
      },
    ],
  },

  // ============================================================================
  // MODULE 3: Process Synchronization, Critical Section, Semaphores & Monitors
  // ============================================================================
  {
    id: 'process-synchronization',
    moduleNumber: 3,
    unitGroup: 'Concurrency & Scheduling',
    title: 'Process Synchronization, Critical Section Problem, Semaphores & Monitors',
    shortTitle: 'Synchronization & Semaphores',
    syllabusCoverage: [
      'Race Conditions & The Critical-Section Problem (Mutual Exclusion, Progress, Bounded Waiting)',
      'Software Solutions: Peterson’s Algorithm & Lamport’s Bakery Algorithm',
      'Hardware Primitives: TestAndSet, CompareAndSwap (CAS) & Memory Barriers',
      'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
      'Monitors, Condition Variables & Hoare vs Mesa Signaling Semantics',
    ],
    estimatedMinutes: 75,
    examWeightage: 'Very High',
    interviewFrequency: 'Very High',
    textbookRefs: [
      'Silberschatz, Galvin & Gagne (9th Ed.) — Ch. 5 (Process Synchronization)',
      'Tanenbaum & Bos (4th Ed.) — Ch. 2.3 (Interprocess Communication & Synchronization)',
      'Stallings (9th Ed.) — Ch. 5 (Concurrency: Mutual Exclusion and Synchronization)',
      'Deitel, Deitel & Choffnes (3rd Ed.) — Ch. 5 & Ch. 6 (Asynchronous Concurrent Execution)',
    ],
    overview:
      'When concurrent threads or processes interleave reads and writes to shared state, non-deterministic race conditions corrupt data silently. This module builds synchronization from first principles: the three formal Critical-Section requirements, classical software protocols and why modern CPU memory reordering breaks them, hardware atomic instructions, blocking semaphores, classic coordination problems, and high-level Monitors.',
    lectures: [
      {
        id: 'lec-40',
        courseLecNumber: 40,
        sourceTrack: 'core-lectures',
        title: 'Lec 40 · OS27 - Synchronization | Race Condition | Critical Section | Producer-Consumer Problem',
        channel: 'OS Course',
        youtubeId: 'Pvkl0HD62yc',
        url: 'https://www.youtube.com/watch?v=Pvkl0HD62yc',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Race Conditions & The Critical-Section Problem (Mutual Exclusion, Progress, Bounded Waiting)',
          'Producer-Consumer Race Analysis',
        ],
        duration: '15:17',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Establishes why interleaved shared-memory updates cause race conditions using the Producer-Consumer counter example and defines Mutual Exclusion, Progress, and Bounded Waiting.',
        keyTakeaways: [
          'Traces interleaved register load/increment/store steps that corrupt shared counters without synchronization',
          'Formally defines the entry, critical, exit, and remainder sections alongside the three correctness criteria',
        ],
      },
      {
        id: 'lec-41',
        courseLecNumber: 41,
        sourceTrack: 'core-lectures',
        title: 'Lec 41 · OS27a - Solved Example 1 | Critical Section | GATE',
        channel: 'OS Course',
        youtubeId: 'Ui_lzzh0mRY',
        url: 'https://www.youtube.com/watch?v=Ui_lzzh0mRY',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Race Conditions & The Critical-Section Problem (Mutual Exclusion, Progress, Bounded Waiting)',
          'GATE PYQ: Critical Section 1',
        ],
        duration: '3:29',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 1 testing a proposed two-process entry/exit synchronization snippet against Mutual Exclusion, Progress, and Bounded Waiting.',
        keyTakeaways: [
          'Demonstrates systematic adversarial interleaving to expose subtle Mutual Exclusion or Progress violations',
          'Shows how to test remainder-section blocking and deadlock cases rapidly in GATE synchronization questions',
        ],
      },
      {
        id: 'lec-42',
        courseLecNumber: 42,
        sourceTrack: 'core-lectures',
        title: 'Lec 42 · OS27b - Solved Example 2 | Critical Section | GATE',
        channel: 'OS Course',
        youtubeId: 'n--ONraOVho',
        url: 'https://www.youtube.com/watch?v=n--ONraOVho',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Race Conditions & The Critical-Section Problem (Mutual Exclusion, Progress, Bounded Waiting)',
          'GATE PYQ: Critical Section 2',
        ],
        duration: '4:44',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 2 evaluating shared flag/turn synchronization code to determine which critical-section properties hold and where deadlock can occur.',
        keyTakeaways: [
          'Traces concurrent entry attempts line-by-line to prove whether both processes can stall indefinitely',
          'Separates strict-alternation Progress failures from Mutual Exclusion breaches in exam code analysis',
        ],
      },
      {
        id: 'lec-43',
        courseLecNumber: 43,
        sourceTrack: 'core-lectures',
        title: 'Lec 43 · OS28 - Peterson\'s Solution | Critical Section | Synchronization',
        channel: 'OS Course',
        youtubeId: 'HAkjFY31xWM',
        url: 'https://www.youtube.com/watch?v=HAkjFY31xWM',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Software Solutions: Peterson’s Algorithm & Lamport’s Bakery Algorithm',
          'Race Conditions & The Critical-Section Problem (Mutual Exclusion, Progress, Bounded Waiting)',
        ],
        duration: '10:53',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Presents Peterson’s two-process software solution using flag[2] and turn, proving Mutual Exclusion, Progress, and Bounded Waiting step by step.',
        keyTakeaways: [
          'Explains how setting flag[i] = true and politely yielding turn = j prevents both simultaneous entry and deadlock',
          'Walks through formal proofs of all three critical-section requirements under sequential consistency',
        ],
      },
      {
        id: 'lec-44',
        courseLecNumber: 44,
        sourceTrack: 'core-lectures',
        title: 'Lec 44 · OS29 - Test and Set Instruction | Hardware Synchronization',
        channel: 'OS Course',
        youtubeId: 'CnIZEa1q6mM',
        url: 'https://www.youtube.com/watch?v=CnIZEa1q6mM',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Hardware Primitives: TestAndSet, CompareAndSwap (CAS) & Memory Barriers',
          'Atomic Test-and-Set Spinlocks',
        ],
        duration: '8:49',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Covers hardware-supported synchronization via the atomic Test-and-Set instruction, explaining spinlock implementation and how waiting arrays restore bounded waiting.',
        keyTakeaways: [
          'Explains why atomic read-modify-write execution eliminates the check-then-set race of plain lock variables',
          'Contrasts basic Test-and-Set spinlocks (no bounded waiting) with bounded-waiting cyclic handoff variants',
        ],
      },
      {
        id: 'lec-45',
        courseLecNumber: 45,
        sourceTrack: 'core-lectures',
        title: 'Lec 45 · OS30 - Mutex Lock',
        channel: 'OS Course',
        youtubeId: 'bheXxjgv_wU',
        url: 'https://www.youtube.com/watch?v=bheXxjgv_wU',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Hardware Primitives: TestAndSet, CompareAndSwap (CAS) & Memory Barriers',
          'Mutex Locks & Spinlock Trade-offs',
        ],
        duration: '9:53',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces OS-level Mutex locks (acquire and release), explaining atomic availability flags, busy-waiting spinlocks, and when spinning outperforms blocking.',
        keyTakeaways: [
          'Shows how acquire() and release() must execute atomically to guard critical sections cleanly',
          'Weighs spinlock CPU burn against context-switch cost on single-core versus multiprocessor systems',
        ],
      },
      {
        id: 'lec-46',
        courseLecNumber: 46,
        sourceTrack: 'core-lectures',
        title: 'Lec 46 · OS31 - Semaphores | Bounded Buffer',
        channel: 'OS Course',
        youtubeId: 'mM-ASWB7U0w',
        url: 'https://www.youtube.com/watch?v=mM-ASWB7U0w',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'Bounded-Buffer Producer-Consumer',
        ],
        duration: '14:32',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains binary and counting semaphores, atomic wait()/signal() operations, blocking waiting queues, and the classic Bounded-Buffer Producer-Consumer solution.',
        keyTakeaways: [
          'Contrasts busy-wait semaphores with blocking sleep-queue semaphores where negative values count blocked tasks',
          'Derives the mutex, empty, and full semaphore solution for Bounded-Buffer Producer-Consumer synchronization',
        ],
      },
      {
        id: 'lec-47',
        courseLecNumber: 47,
        sourceTrack: 'core-lectures',
        title: 'Lec 47 · OS31a - Solved Example 1 | Mutex | GATE',
        channel: 'OS Course',
        youtubeId: '3G3PxbQkgHU',
        url: 'https://www.youtube.com/watch?v=3G3PxbQkgHU',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Mutex Tracing 1',
        ],
        duration: '4:50',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 1 analyzing concurrent threads protected by mutex locks to identify reachable shared-variable states and lock contention outcomes.',
        keyTakeaways: [
          'Tracks exact lock ownership across interleavings to rule out impossible shared-memory outcomes',
          'Applies mutex atomicity boundaries cleanly when evaluating GATE concurrency MCQs',
        ],
      },
      {
        id: 'lec-48',
        courseLecNumber: 48,
        sourceTrack: 'core-lectures',
        title: 'Lec 48 · OS31b - Solved Example 2 | Binary Semaphore | GATE',
        channel: 'OS Course',
        youtubeId: 'JNLoB1ZHK_o',
        url: 'https://www.youtube.com/watch?v=JNLoB1ZHK_o',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Binary Semaphore 2',
        ],
        duration: '5:53',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 2 tracing binary semaphore wait/signal sequences to verify process execution ordering and detect potential deadlocks.',
        keyTakeaways: [
          'Demonstrates how binary semaphores initialized to 0 enforce strict precedence constraints across processes',
          'Checks adversarial interleavings to verify whether cyclic waits can stall all participating processes',
        ],
      },
      {
        id: 'lec-49',
        courseLecNumber: 49,
        sourceTrack: 'core-lectures',
        title: 'Lec 49 · OS31c - Solved Example 3 | Binary Semaphore | GATE',
        channel: 'OS Course',
        youtubeId: 'WfTnJqtd9b0',
        url: 'https://www.youtube.com/watch?v=WfTnJqtd9b0',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Binary Semaphore 3',
        ],
        duration: '6:01',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 3 on binary semaphores, tracing alternating print/output constraints and verifying which synchronization sequences are valid.',
        keyTakeaways: [
          'Maps semaphore initial values (0 vs 1) directly to permitted process firing sequences',
          'Eliminates invalid output strings rapidly by tracking semaphore token handoffs between threads',
        ],
      },
      {
        id: 'lec-50',
        courseLecNumber: 50,
        sourceTrack: 'core-lectures',
        title: 'Lec 50 · OS31d - Solved Example 4 | Binary Semaphore | GATE',
        channel: 'OS Course',
        youtubeId: 'oBpVm45B3Vs',
        url: 'https://www.youtube.com/watch?v=oBpVm45B3Vs',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Binary Semaphore 4',
        ],
        duration: '4:55',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 4 diagnosing a tricky binary-semaphore protocol for mutual exclusion, deadlock, and starvation behavior.',
        keyTakeaways: [
          'Identifies subtle lock-ordering and misplaced signal() bugs in multi-process binary semaphore code',
          'Shows how to construct minimal counterexample traces proving deadlock or mutual-exclusion failure',
        ],
      },
      {
        id: 'lec-51',
        courseLecNumber: 51,
        sourceTrack: 'core-lectures',
        title: 'Lec 51 · OS31e - Solved Example 5 | Counting Semaphore | GATE',
        channel: 'OS Course',
        youtubeId: 'WNWxnKFrku4',
        url: 'https://www.youtube.com/watch?v=WNWxnKFrku4',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Counting Semaphore 5',
        ],
        duration: '8:57',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 5 on counting semaphores, applying net P/V accounting to determine final semaphore counts, maximum concurrent entrants, and blocked tasks.',
        keyTakeaways: [
          'Applies S_final = S_init - P + V to compute exact semaphore values independent of execution interleaving',
          'Translates negative semaphore counts directly into the number of processes waiting in the blocked queue',
        ],
      },
      {
        id: 'lec-52',
        courseLecNumber: 52,
        sourceTrack: 'core-lectures',
        title: 'Lec 52 · OS31f - Solved Example 6 | Mutex | GATE',
        channel: 'OS Course',
        youtubeId: 'rvOwt58_UwA',
        url: 'https://www.youtube.com/watch?v=rvOwt58_UwA',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Mutex Tracing 6',
        ],
        duration: '3:08',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 6 on mutex synchronization, pinpointing critical-section interleavings and verifying safe shared-variable updates.',
        keyTakeaways: [
          'Checks whether acquire/release pairs enclose every shared read-modify-write path consistently',
          'Spots missing unlock paths and deadlock traps in short GATE mutex code fragments',
        ],
      },
      {
        id: 'lec-53',
        courseLecNumber: 53,
        sourceTrack: 'core-lectures',
        title: 'Lec 53 · OS31g - Solved Example 7 | Semaphore | GATE',
        channel: 'OS Course',
        youtubeId: 'e9fNOunGXYg',
        url: 'https://www.youtube.com/watch?v=e9fNOunGXYg',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'GATE PYQ: Semaphore Tracing 7',
        ],
        duration: '9:32',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 7 combining multiple semaphores across cooperating processes to trace synchronization order, concurrency bounds, and deadlock safety.',
        keyTakeaways: [
          'Tracks multi-semaphore state vectors across concurrent processes to determine reachable execution traces',
          'Demonstrates structured state-space checking for multi-mark GATE semaphore numericals',
        ],
      },
      {
        id: 'lec-54',
        courseLecNumber: 54,
        sourceTrack: 'core-lectures',
        title: 'Lec 54 · OS32 - Readers Writers Problem',
        channel: 'OS Course',
        youtubeId: 'wMBji-A-Q5M',
        url: 'https://www.youtube.com/watch?v=wMBji-A-Q5M',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'Readers-Writers Synchronization',
        ],
        duration: '12:15',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Walks through the Readers-Writers synchronization problem using read_count, mutex, and rw_mutex semaphores while analyzing concurrent reader access and writer starvation.',
        keyTakeaways: [
          'Shows how the first reader acquires rw_mutex and the last reader releases it so readers execute concurrently',
          'Explains why the readers-preference solution protects read_count with mutex yet can starve waiting writers',
        ],
      },
      {
        id: 'lec-55',
        courseLecNumber: 55,
        sourceTrack: 'core-lectures',
        title: 'Lec 55 · OS33 - Monitors | Synchronization',
        channel: 'OS Course',
        youtubeId: 'CCi2tYBVl8U',
        url: 'https://www.youtube.com/watch?v=CCi2tYBVl8U',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Monitors, Condition Variables & Hoare vs Mesa Signaling Semantics',
          'Structured Mutual Exclusion',
        ],
        duration: '5:42',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces Monitors as high-level synchronization abstractions combining encapsulated data, implicit mutual exclusion, and condition variables with wait() and signal().',
        keyTakeaways: [
          'Explains why monitors eliminate common raw-semaphore errors such as swapped waits or forgotten signals',
          'Contrasts stateless condition variable signal() semantics with counting semaphore increments',
        ],
      },
      {
        id: 'lec-56',
        courseLecNumber: 56,
        sourceTrack: 'core-lectures',
        title: 'Lec 56 · OS34 - Dining Philosophers Problem with Semaphores',
        channel: 'OS Course',
        youtubeId: 'oYaTo0VlOO8',
        url: 'https://www.youtube.com/watch?v=oYaTo0VlOO8',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
          'Dining Philosophers (Semaphores)',
        ],
        duration: '8:36',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Analyzes the Dining Philosophers problem using chopstick semaphores, exposing the simultaneous left-pickup deadlock and deriving deadlock-free semaphore fixes.',
        keyTakeaways: [
          'Demonstrates the exact five-way circular wait when every philosopher picks up their left chopstick first',
          'Presents practical fixes: capping table seats at N-1, atomic pickup, and asymmetric odd/even chopstick ordering',
        ],
      },
      {
        id: 'lec-57',
        courseLecNumber: 57,
        sourceTrack: 'core-lectures',
        title: 'Lec 57 · OS34a - Dining Philosophers Problem with Monitors',
        channel: 'OS Course',
        youtubeId: 's3bRCnkuGus',
        url: 'https://www.youtube.com/watch?v=s3bRCnkuGus',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Monitors, Condition Variables & Hoare vs Mesa Signaling Semantics',
          'Dining Philosophers (Monitors)',
        ],
        duration: '13:27',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Implements the deadlock-free Monitor solution to Dining Philosophers using per-philosopher state arrays (THINKING, HUNGRY, EATING) and self[] condition variables.',
        keyTakeaways: [
          'Shows how pickup() and putdown() check both neighbors inside a monitor so chopsticks are acquired atomically',
          'Explains how test(i) wakes hungry neighbors cleanly on putdown() while noting why starvation remains possible',
        ],
      },
      {
        id: 'lec-m3-5',
        sourceTrack: 'practice-session',
        title: 'L-3.8: Semaphores | Wait, Signal Operation | Counting Semaphore | Example| Operating system',
        channel: 'Gate Smashers',
        youtubeId: 'eoGkJWgxurQ',
        url: 'https://www.youtube.com/watch?v=eoGkJWgxurQ',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
        ],
        duration: '24:42',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Step-by-step GATE & university exam numerical problem-solving session on Counting Semaphores: tracing `P` (`wait`) and `V` (`signal`) sequences, computing final semaphore values (`S_init - P + V`), and determining exact blocked-queue counts.',
        keyTakeaways: [
          'Fast exam formula: `S_final = S_init - (# of wait ops) + (# of signal ops)`',
          'Tracing concurrent process arrivals, blocking suspends, and wakeups step by step',
          'Why `max(0, -S_final)` gives the exact blocked process count regardless of interleaving',
          'Solving classic GATE numericals on concurrent `P`/`V` counts and multi-instance resource pools',
        ],
      },
      {
        id: 'lec-m3-6',
        sourceTrack: 'practice-session',
        title: 'L-3.11: Solution of Producer Consumer Problem using Semaphore | Operating System',
        channel: 'Gate Smashers',
        youtubeId: 'hh9g5kKl_aE',
        url: 'https://www.youtube.com/watch?v=hh9g5kKl_aE',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
        ],
        duration: '17:30',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Worked code trace of the Bounded-Buffer Producer–Consumer problem using `mutex = 1`, `empty = N`, and `full = 0`, including the classic exam trap showing why swapping `wait(empty)` and `wait(mutex)` causes immediate deadlock.',
        keyTakeaways: [
          'Exact roles and initial values of `mutex = 1`, `empty = N`, and `full = 0` semaphores',
          'Dry-running concurrent producer and consumer interleavings on a bounded circular buffer',
          'Proving why calling `wait(mutex)` before `wait(empty)` deadlocks when the buffer is full',
          'Why swapping `signal(mutex)` and `signal(full)` stays deadlock-free (unlike swapping `wait`s)',
        ],
      },
      {
        id: 'lec-m3-7',
        sourceTrack: 'practice-session',
        title: 'L-3.12: Solution of Readers-writers  Problem using Binary semaphore',
        channel: 'Gate Smashers',
        youtubeId: 'Zdzp5k3eSYg',
        url: 'https://www.youtube.com/watch?v=Zdzp5k3eSYg',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
        ],
        duration: '21:11',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Complete exam trace of the First Readers–Writers solution using `read_count`, `mutex`, and `wrt`/`rw_mutex`, walking through every Reader–Reader, Reader–Writer, and Writer–Writer interleaving and identifying writer starvation.',
        keyTakeaways: [
          'How the first reader locks `wrt` and the last reader unlocks `wrt` to allow concurrent readers',
          'Why `read_count++` and `read_count--` must be protected by a separate `mutex` semaphore',
          'Step-by-step execution traces verifying mutual exclusion for writers against all peers',
          'Understanding why readers-preference can starve writers and how a turnstile fixes fairness',
        ],
      },
      {
        id: 'lec-m3-8',
        sourceTrack: 'practice-session',
        title: 'L-3.13: Dining philosophers Problem and Solution using Semaphore in Operating System',
        channel: 'Gate Smashers',
        youtubeId: 'HHoB2t_B6MI',
        url: 'https://www.youtube.com/watch?v=HHoB2t_B6MI',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Binary & Counting Semaphores (Spinning vs Blocking) & Classic Sync Problems',
        ],
        duration: '35:13',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Exhaustive dry-run of the 5-Philosopher Dining Philosophers problem using chopstick semaphores, proving how symmetric left-then-right pickup deadlocks and deriving the asymmetric ordering and room-limit deadlock-free solutions.',
        keyTakeaways: [
          'Exact interleaving that deadlocks the naive `wait(chopstick[i]); wait(chopstick[(i+1)%5]);` solution',
          'Breaking circular wait via asymmetric pickup order (odd: left-then-right, even: right-then-left)',
          'Alternative deadlock-free fixes: limiting table occupancy to at most 4 philosophers (`room = 4`)',
          'Handling exam questions on maximum concurrent eaters (`floor(N/2)`) and starvation',
        ],
      },
    ],
    sections: [
      {
        heading: 'Race Conditions & The Critical-Section Problem',
        summary:
          'A single high-level statement like `count++` compiles into three machine instructions (`LOAD`, `ADD`, `STORE`). Preemption between those instructions causes lost updates—the canonical race condition. Any valid synchronization protocol must satisfy three formal properties.',
        keyPoints: [
          'Anatomy of a Critical Section: Every cooperating process executes an Entry Section (request permission), Critical Section (access shared variables), Exit Section (release permission), and Remainder Section (local non-shared work).',
          '1. Mutual Exclusion (Safety): If process Pi is executing in its critical section, no other process may be executing in its critical section simultaneously.',
          '2. Progress (Deadlock-Freedom): If no process is inside the critical section and some processes wish to enter, only processes NOT in their remainder section may participate in deciding who enters next, and this selection cannot be postponed indefinitely.',
          '3. Bounded Waiting (Starvation-Freedom): After a process requests entry into its critical section, there exists a finite bound on the number of times other processes are allowed to enter before that request is granted.',
        ],
        comparisonTable: {
          headers: ['Mechanism', 'Busy Waiting?', 'Multi-Core Safe?', 'Requires Hardware Atomics?', 'Primary Use Case'],
          rows: [
            ['Disabling Interrupts', 'No', 'No (only single core)', 'Privilege only', 'Short uniprocessor kernel sections'],
            ["Peterson's Algorithm", 'Yes (spin)', 'Only with memory fences', 'No (needs seq_cst fence)', 'Theoretical 2-process proof'],
            ['TestAndSet / CAS Spinlock', 'Yes (spin)', 'Yes', 'Yes (atomic RMW)', 'Very short kernel critical sections'],
            ['Blocking Semaphore / Mutex', 'No (sleeps)', 'Yes', 'Yes (for internal lock)', 'General user/kernel sync & I/O waits'],
            ['Monitor (Lock + CondVar)', 'No (sleeps)', 'Yes', 'Yes (underneath)', 'Structured language-level concurrency'],
          ],
        },
        examTip:
          'On exams, when asked to check a proposed 2-process synchronization snippet, test ALL THREE conditions separately: (1) Can both enter at once? (Mutual Exclusion), (2) Does strict alternation block P0 when P1 stays in its remainder section? (Progress violation!), (3) Can one fast thread re-enter forever while another waits? (Bounded Waiting violation!).',
      },
      {
        heading: "Software & Hardware Primitives: Peterson's, Bakery & Atomic Instructions",
        summary:
          'Pure software protocols prove mutual exclusion is possible with shared memory alone, while real OSes rely on atomic read-modify-write CPU instructions and memory barriers to handle multicore caches and out-of-order pipelines.',
        keyPoints: [
          "Peterson's Solution (2 Processes): Uses `bool flag[2]` (intent to enter) and `int turn` (courteous tie-breaker). Process `i` sets `flag[i] = true; turn = j;` and spins `while (flag[j] && turn == j);`. Under sequential consistency it satisfies all 3 requirements.",
          "Modern Hardware Gotcha for Peterson's: On x86-64 (TSO store buffers) and ARM (weak memory ordering), the CPU can reorder the write `flag[i] = true` AFTER the read of `flag[j]`, letting BOTH processes see `flag[other] == false` and violate Mutual Exclusion unless a full memory fence (`memory_order_seq_cst`) is placed between the store and the load.",
          "Lamport's Bakery Algorithm (N Processes): Generalizes software mutual exclusion to N processes by assigning increasing ticket numbers (breaking ties by smaller PID), guaranteeing strict FIFO Bounded Waiting.",
          'Hardware Atomic Primitives: `TestAndSet(&lock)` atomically reads a boolean and sets it to `true`; `CompareAndSwap(ptr, expected, new_val)` atomically updates `*ptr` only if `*ptr == expected`. Naive spinlocks built directly on TAS/CAS satisfy Mutual Exclusion and Progress but FAIL Bounded Waiting unless paired with a waiting queue or FIFO ticket lock.',
        ],
        codeSnippet: {
          language: 'c',
          title: "Peterson's Entry/Exit with Seq-Cst Fence + Bounded-Waiting CAS Spinlock",
          code: `// 1. Peterson's Protocol (fixed for modern multicore CPUs via C11 atomics)
atomic_store_explicit(&flag[i], true, memory_order_relaxed);
atomic_store_explicit(&turn, j, memory_order_seq_cst); // Full fence prevents reordering!
while (atomic_load_explicit(&flag[j], memory_order_acquire) &&
       atomic_load_explicit(&turn, memory_order_relaxed) == j) {
    /* busy wait */
}
// --- Critical Section ---
atomic_store_explicit(&flag[i], false, memory_order_release);

// 2. Compare-And-Swap (CAS) Atomic Lock Acquisition
int expected = 0;
while (!atomic_compare_exchange_weak(&lock_word, &expected, 1)) {
    expected = 0; // Reset expected after each failed CAS attempt
}`,
        },
        examTip:
          'Memorize the exact distinction: plain `TestAndSet` / `CAS` spinlock satisfies Mutual Exclusion + Progress, NOT Bounded Waiting. Adding the `waiting[n]` handoff array (Silberschatz Ch. 5) or Ticket Locks restores Bounded Waiting.',
      },
      {
        heading: 'Semaphores & Classic Synchronization Problems',
        summary:
          'Introduced by Edsger Dijkstra, a semaphore `S` is an integer variable accessed strictly through two atomic operations: `wait(S)` (`P` / down) and `signal(S)` (`V` / up). Blocking semaphores replace wasteful busy-waiting with a sleep queue.',
        keyPoints: [
          'Blocking Semaphore Invariant: When `wait(S)` executes `S.value--; if (S.value < 0) block()`, and `signal(S)` executes `S.value++; if (S.value <= 0) wakeup()`, a negative value `S = -k` ALWAYS indicates that exactly `k` processes are currently blocked in `S`’s waiting queue (independent of interleaving!).',
          'Bounded-Buffer Producer–Consumer: Uses three semaphores: `mutex = 1` (buffer mutual exclusion), `empty = N` (free slots), and `full = 0` (filled slots). CRITICAL RULE: Always wait on the resource counting semaphore (`empty` or `full`) BEFORE `wait(mutex)`—swapping them causes instant deadlock when the buffer becomes full or empty!',
          'Readers–Writers Problem: Multiple concurrent readers can read safely, while writers need exclusive access. The First Readers–Writers solution (readers-preference, using `read_count` + `rw_mutex`) maximizes concurrency for readers but can STARVE writers; the Second solution (writers-preference) or a fair FIFO turnstile mutex prevents starvation.',
          'Dining Philosophers Problem: Five philosophers alternate thinking and eating using 5 shared chopsticks. Picking up left then right simultaneously deadlocks when all 5 grab left at once. Solutions: (1) allow at most 4 philosophers at the table (`room = 4`), (2) pick both chopsticks atomically in a critical section, or (3) asymmetric order (odd grabs left first, even grabs right first) to break circular wait.',
        ],
        formula:
          'Final Semaphore Value:  S_final = S_init - (# of wait ops) + (# of signal ops);    Blocked Processes = max(0, -S_final)',
        codeSnippet: {
          language: 'c',
          title: 'Bounded-Buffer Producer–Consumer (Correct Deadlock-Free Ordering)',
          code: `// Shared semaphores: mutex = 1, empty = BUFFER_SIZE, full = 0
void producer(Item item) {
    wait(empty);          // 1. Wait for an empty slot FIRST (outside mutex!)
    wait(mutex);          // 2. Acquire exclusive access to buffer
    buffer[in] = item;
    in = (in + 1) % BUFFER_SIZE;
    signal(mutex);        // 3. Release buffer lock
    signal(full);         // 4. Increment filled-slot count & wake consumer
}

Item consumer(void) {
    wait(full);           // 1. Wait for an available item FIRST
    wait(mutex);          // 2. Acquire exclusive access to buffer
    Item item = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
    signal(mutex);        // 3. Release buffer lock
    signal(empty);        // 4. Signal freed slot to producer
    return item;
}`,
        },
        examTip:
          'In Producer–Consumer, swapping `signal(mutex)` and `signal(full)` does NOT cause deadlock (it only slightly reduces concurrency by waking a consumer while `mutex` is still held), whereas swapping `wait(empty)` and `wait(mutex)` ALWAYS causes deadlock when the buffer fills up!',
      },
      {
        heading: 'Monitors, Condition Variables & Mesa vs Hoare Semantics',
        summary:
          'Raw semaphores are error-prone ("synchronization assembly language"): forgetting one `signal()`, misordering two `wait()` calls, or calling `wait()` twice causes silent deadlocks or corruption. Monitors encapsulate shared state, procedures, and mutual exclusion inside a single high-level construct.',
        keyPoints: [
          'Automatic Mutual Exclusion: Only ONE thread can be actively executing inside a monitor at any moment. Entry and exit locking are enforced automatically by the compiler or runtime (e.g., Java `synchronized` methods or C++ mutex-guarded classes).',
          'Condition Variables (`x.wait()`, `x.signal()`): Unlike semaphores, condition variables have NO stored integer count. Calling `x.wait()` atomically releases the monitor lock and suspends the caller; calling `x.signal()` when nobody is waiting is a no-op (signal is lost!).',
          'Hoare Semantics ("Signal and Urgent Wait"): When thread P calls `x.signal()` to wake thread Q, P immediately suspends itself and hands monitor ownership directly to Q so Q is guaranteed the condition still holds (`if (!cond)` suffices). Rarely implemented in OSes due to double context-switch overhead.',
          'Mesa Semantics ("Signal and Continue"): Used by POSIX `pthread_cond_t`, Java `Object.wait/notify`, and C++ `std::condition_variable`. `signal()` moves Q to the ready queue while P keeps running. Because a third "barging" thread may enter before Q runs (or Q may experience a spurious wakeup), Mesa semantics MANDATE `while (!condition) cond_wait(&c, &m);`!',
        ],
        comparisonTable: {
          headers: ['Feature', 'Hoare Monitor Semantics', 'Mesa Monitor Semantics (POSIX / Java)'],
          rows: [
            ['On `x.signal()`', 'Signaler suspends; awakened thread runs immediately', 'Signaler continues; awakened thread moves to ready queue'],
            ['Condition Guard', '`if (!cond) x.wait();` is sufficient', '`while (!cond) x.wait();` is MANDATORY'],
            ['Context Switches', 'Extra switch immediately on signal', 'Fewer switches; better throughput'],
            ['Spurious Wakeups / Barging', 'Prevented by direct lock handoff', 'Possible — rechecking predicate guarantees safety'],
            ['Real-World Adoption', 'Mostly textbook / academic', 'POSIX pthreads, Java, C++, Python, Go'],
          ],
        },
        examTip:
          'Whenever you see `if (queue_empty) pthread_cond_wait(&cv, &mtx);` in an exam or interview code review, immediately flag it as a bug: under Mesa semantics, it MUST be `while (queue_empty)` to guard against barging threads and spurious wakeups.',
      },
    ],
    quiz: [
      {
        id: 'q-m3-1',
        topicId: 'process-synchronization',
        question:
          'A synchronization algorithm enforces strict alternation using a shared `turn` variable (`while (turn != i);`). If Process P0 is executing in its remainder section and never wants the critical section again, Process P1 is blocked forever even though the critical section is empty. Which Critical-Section requirement is violated?',
        options: ['Mutual Exclusion', 'Progress', 'Atomicity', 'Deadlock Avoidance'],
        correctIndex: 1,
        difficulty: 'Foundational',
        explanation:
          'Strict alternation violates Progress: a process executing in its remainder section (P0) is preventing a requesting process (P1) from entering an unoccupied critical section.',
        conceptTag: 'Critical-Section Requirements',
      },
      {
        id: 'q-m3-2',
        topicId: 'process-synchronization',
        question:
          'A standard blocking counting semaphore `S` is initialized to 7. Across concurrent processes, a total of 20 `wait(S)` (`P`) operations and 9 `signal(S)` (`V`) operations occur. What is the final value of `S`, and how many processes are currently blocked in `S`’s waiting queue?',
        options: [
          'S = -4, with 4 processes blocked in the queue',
          'S = 4, with 4 processes ready to enter',
          'S = -4, with 13 processes blocked in the queue',
          'S = 0, with 4 processes blocked in the queue',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'Each `wait(S)` decrements `S` by 1 and each `signal(S)` increments `S` by 1: S_final = 7 - 20 + 9 = -4. Under the standard blocking semaphore invariant `Blocked = max(0, -S)`, regardless of operation interleaving, a final value of -4 means exactly 4 processes are blocked in the waiting queue.',
        conceptTag: 'Counting Semaphore Trace Numerical',
      },
      {
        id: 'q-m3-3',
        topicId: 'process-synchronization',
        question:
          "Peterson's algorithm is mathematically proven correct under sequential consistency. Why can the plain C implementation below VIOLATE Mutual Exclusion on modern x86-64 or ARM multicore processors?",
        codeBlock: `// Plain non-atomic shared globals: bool flag[2]; int turn;
flag[i] = true;
turn = j;
while (flag[j] && turn == j) { /* spin */ }
/* Critical Section */`,
        options: [
          'Because modern CPUs do not support boolean arrays in L1 cache.',
          'Because the `while` loop consumes too many cycles and triggers an automatic OS preemption into the critical section.',
          'Because CPU store buffers and out-of-order memory reordering can execute the load of `flag[j]` before the store `flag[i] = true` becomes visible to the other core, letting both threads see `flag[other] == false` simultaneously.',
          'Because `turn` overflows 32-bit integers after two iterations.',
        ],
        correctIndex: 2,
        difficulty: 'Advanced / Interview',
        explanation:
          'On x86 (TSO store buffers) and ARM (weak memory models), a core’s local store to `flag[i]` sits in its store buffer while the subsequent load of `flag[j]` bypasses it and reads stale `false` from cache. Both threads can thus enter the critical section together unless a full sequential-consistency memory barrier (`MFENCE` / `memory_order_seq_cst`) is inserted.',
        conceptTag: "Peterson's & Memory Reordering",
      },
      {
        id: 'q-m3-4',
        topicId: 'process-synchronization',
        question:
          'In the Bounded-Buffer Producer–Consumer solution below (`empty = N`, `full = 0`, `mutex = 1`), the programmer swapped `wait(mutex)` and `wait(empty)` in the producer (while the consumer calls `wait(full)` then `wait(mutex)`). What happens as soon as the buffer becomes completely full?',
        codeBlock: `void producer(Item x) {
    wait(mutex);   // Swapped!
    wait(empty);   // Swapped!
    insert(x);
    signal(mutex);
    signal(full);
}`,
        options: [
          'It remains deadlock-free with only slightly lower throughput.',
          'It causes deadlock: the producer acquires `mutex` and then blocks on `wait(empty)` while still holding `mutex`, preventing any consumer from acquiring `mutex` to remove an item and signal `empty`.',
          'It violates mutual exclusion and corrupts buffer indices.',
          'It causes starvation of the producer only while consumers continue draining items normally.',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'When `empty == 0`, the producer enters `wait(mutex)` (`mutex` becomes 0) and then sleeps inside `wait(empty)`. Any consumer that calls `wait(full)` succeeds, then blocks forever on `wait(mutex)`—classic hold-and-wait deadlock.',
        conceptTag: 'Producer-Consumer Deadlock Trap',
      },
      {
        id: 'q-m3-5',
        topicId: 'process-synchronization',
        question:
          'A basic spinlock implemented solely as `while (test_and_set(&lock)) ;` satisfies Mutual Exclusion and Progress, yet fails which requirement—and how can that flaw be resolved?',
        options: [
          'It fails Mutual Exclusion; fix by using two lock variables.',
          'It fails Atomicity; fix by disabling compiler optimizations with `volatile`.',
          'It fails Deadlock Prevention; fix by switching from TAS to `CompareAndSwap`.',
          'It fails Bounded Waiting (a waiting thread may starve indefinitely); fix using a circular `waiting[i]` handoff array or a FIFO ticket/MCS queue lock.',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'When `lock` is released, the next winner is chosen arbitrarily by hardware cache contention, so a single thread could lose the race forever. Passing the lock explicitly in cyclic order (`waiting[i]`) or issuing monotonically increasing FIFO tickets guarantees Bounded Waiting.',
        conceptTag: 'Hardware Atomics & Bounded Waiting',
      },
      {
        id: 'q-m3-6',
        topicId: 'process-synchronization',
        question:
          'Why do POSIX condition variables (`pthread_cond_wait`) and Java monitors—both implementing Mesa semantics—require checking the wait predicate inside a `while (!condition)` loop instead of an `if (!condition)` statement?',
        options: [
          'Because under Mesa semantics `signal()` moves a waiter to the ready queue without immediately transferring lock ownership, allowing another "barging" thread to invalidate the condition first—and OSes may also produce spurious wakeups.',
          'Because `if` statements cannot legally contain function calls inside a monitor.',
          'Because `pthread_cond_wait()` does not release the mutex until the second loop iteration.',
          'Because Mesa semantics automatically broadcast to all threads, terminating the first thread that passes an `if`.',
        ],
        correctIndex: 0,
        difficulty: 'Advanced / Interview',
        explanation:
          'Under Mesa ("signal and continue") semantics, there is a time gap between `signal()` and the awakened thread reacquiring the mutex. Another thread can steal the resource during that window, and POSIX also permits spurious wakeups—so re-testing the predicate in a `while` loop is essential.',
        conceptTag: 'Monitors: Mesa vs Hoare Semantics',
      },
      {
        id: 'q-m3-7',
        topicId: 'process-synchronization',
        question:
          'Which statement accurately describes a classic hazard in the First Readers–Writers problem and a standard deadlock-free fix for the Dining Philosophers problem?',
        options: [
          'First Readers–Writers starves readers; Dining Philosophers is fixed by making every philosopher pick up their left chopstick first.',
          'First Readers–Writers violates mutual exclusion among writers; Dining Philosophers is fixed by removing all semaphores.',
          'First Readers–Writers (readers-preference) can starve writers under a continuous arrival of readers; Dining Philosophers breaks circular wait by having odd philosophers grab left-then-right and even philosophers grab right-then-left.',
          'Neither problem can experience starvation or deadlock when binary semaphores are used.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'In First Readers–Writers, as long as at least one reader holds `rw_mutex`, newly arriving readers enter immediately and can starve waiting writers indefinitely. In Dining Philosophers, asymmetric chopstick ordering (or global chopstick numbering) eliminates circular wait, making deadlock impossible.',
        conceptTag: 'Classic Synchronization Problems',
      },
      {
        id: 'q-m3-8',
        topicId: 'process-synchronization',
        question:
          'A shared global integer `x` is initialized to `10`. Two unsynchronized threads run concurrently: Thread T1 executes `x = x + 1;` and Thread T2 executes `x = x - 1;`, where each statement compiles into three separate machine instructions (`LOAD`, `ADD/SUB`, `STORE`). What is the COMPLETE set of possible final values of `x` after both threads terminate?',
        options: ['{10} only', '{9, 10} only', '{9, 10, 11}', '{8, 9, 10, 11, 12}'],
        correctIndex: 2,
        difficulty: 'Foundational',
        explanation:
          'If T1 and T2 execute serially in either order, `x` ends at `10`. If both `LOAD x` (reading `10`) before either stores, T1 computes `11` and T2 computes `9`: if T2 stores last, `x = 9`; if T1 stores last, `x = 11`. No interleaving can produce `8` or `12`, so the exact reachable set is `{9, 10, 11}`.',
        conceptTag: 'Race Condition Interleaving Trace',
      },
      {
        id: 'q-m3-9',
        topicId: 'process-synchronization',
        question:
          "In Peterson's 2-process solution, a programmer accidentally swaps the first two lines of the entry section as shown below. Assuming strict sequential consistency (no CPU reordering), which Critical-Section requirement is VIOLATED?",
        codeBlock: `// Broken Peterson's Entry Section for Process i (other = j)
turn = j;          // Swapped! (Originally flag[i] = true was first)
flag[i] = true;    // Swapped!
while (flag[j] && turn == j) { /* spin */ }
/* Critical Section */
flag[i] = false;`,
        options: [
          'Mutual Exclusion — both P0 and P1 can enter the Critical Section simultaneously.',
          'Progress only — Mutual Exclusion still holds, but P0 can block P1 from its remainder section.',
          'Bounded Waiting only — both processes remain mutually exclusive and deadlock-free.',
          'None — the two assignments are independent, so all three Critical-Section properties still hold.',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'Counterexample trace: P0 sets `turn = 1` and is preempted before `flag[0] = true`. P1 runs `turn = 0`, `flag[1] = true`, tests `flag[0] && turn == 0` (`false` since `flag[0]` is still `false`), and enters the CS. P0 resumes, sets `flag[0] = true`, tests `flag[1] && turn == 1` (`false` since `turn` is now `0`), and ALSO enters the CS—violating Mutual Exclusion!',
        conceptTag: "Peterson's Algorithm Subtle Trace",
      },
      {
        id: 'q-m3-10',
        topicId: 'process-synchronization',
        question:
          'Why is a pure busy-waiting spinlock built on atomic `CompareAndSwap` (`CAS`) or `TestAndSet` generally **inefficient on a single-core CPU** (with preemption enabled), yet advantageous for **very short critical sections on a multicore CPU**?',
        options: [
          'Because `CompareAndSwap` instructions do not exist on single-core processors.',
          'Because spinlocks automatically disable virtual memory paging on single-core machines.',
          'Because spinlocks guarantee FIFO fairness on multicore CPUs but violate Mutual Exclusion on single-core CPUs.',
          'Because on a single core a spinning thread wastes its entire time slice blocking the preempted lock-holder from running, whereas on a multicore CPU another core can release a short lock faster than the cost of two OS context switches (sleep + wakeup).',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'On a uniprocessor, the thread holding the lock cannot make progress while another thread spins on the only core, burning CPU cycles until timer preemption. On an SMP multicore host, if the critical section takes fewer cycles than blocking and waking a thread, spinning avoids two costly kernel context switches.',
        conceptTag: 'CAS / Test-and-Set Spinlock Trade-offs',
      },
      {
        id: 'q-m3-11',
        topicId: 'process-synchronization',
        question:
          'What is the fundamental semantic difference between a **Mutex** and a **Binary Semaphore** (initialized to `1`) in OS concurrency design?',
        options: [
          'A binary semaphore can count up to `N`, whereas a mutex can only be used inside single-threaded processes.',
          'A mutex enforces lock ownership (only the acquiring thread may release it, enabling Priority Inheritance), whereas a binary semaphore has no ownership—any thread can call `signal(S)` to coordinate execution order with a thread blocked on `wait(S)`.',
          'A mutex always busy-waits in user space, whereas a binary semaphore always disables hardware interrupts.',
          'A binary semaphore prevents deadlocks automatically, whereas a mutex cannot prevent race conditions.',
        ],
        correctIndex: 1,
        difficulty: 'Foundational',
        explanation:
          'Mutexes are locking mechanisms owned by the thread that acquired them (which lets kernels boost the owner via Priority Inheritance during priority inversion). Semaphores are signaling mechanisms without ownership: Thread A can wait on `S` while Thread B signals `S` to enforce event precedence.',
        conceptTag: 'Mutex vs Binary Semaphore',
      },
      {
        id: 'q-m3-12',
        topicId: 'process-synchronization',
        question:
          'A counting semaphore `S` is initialized to `12`. After `20` `P(S)` (`wait`) operations and `X` `V(S)` (`signal`) operations are executed on `S`, the final value of `S` is `+5`. What is the exact value of `X`?',
        options: ['11', '13', '15', '27'],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'Using the counting semaphore accounting invariant `S_final = S_init - (# of P ops) + (# of V ops)`: `5 = 12 - 20 + X`, which gives `5 = -8 + X`, so `X = 13`. Because `S_final = +5 > 0`, zero processes remain blocked at the end.',
        conceptTag: 'Counting Semaphore GATE Numerical',
      },
      {
        id: 'q-m3-13',
        topicId: 'process-synchronization',
        question:
          'In the standard Bounded-Buffer Producer–Consumer solution (`empty = N`, `full = 0`, `mutex = 1`), compare two separate edits: (A) In the Producer, call `signal(full)` BEFORE `signal(mutex)`; (B) In the Consumer, call `wait(mutex)` BEFORE `wait(full)`. What is the exact effect of each edit?',
        options: [
          'Edit (A) remains deadlock-free and preserves mutual exclusion (only slightly increasing contention), whereas Edit (B) causes deadlock whenever the buffer is empty.',
          'Both Edit (A) and Edit (B) immediately cause deadlock regardless of buffer occupancy.',
          'Edit (A) violates mutual exclusion on the buffer, whereas Edit (B) remains completely deadlock-free.',
          'Neither Edit (A) nor Edit (B) can ever cause deadlock because `mutex` is a binary semaphore.',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'Swapping `signal()` calls in Edit (A) never deadlocks—a woken consumer simply waits briefly on `mutex` until the producer releases it. Swapping `wait()` calls in Edit (B) deadlocks on an empty buffer: the consumer acquires `mutex` and then blocks inside `wait(full)` while holding `mutex`, preventing any producer from inserting an item and signaling `full`.',
        conceptTag: 'Producer-Consumer Wait/Signal Ordering',
      },
      {
        id: 'q-m3-14',
        topicId: 'process-synchronization',
        question:
          'Compare starvation behavior across the **First Readers–Writers** (readers-preference), **Second Readers–Writers** (writers-preference), and **Turnstile (fair queue)** solutions.',
        options: [
          'First Readers–Writers starves readers; Second Readers–Writers starves writers; Turnstile prevents concurrent readers.',
          'Neither First nor Second Readers–Writers can suffer starvation as long as `read_count` is protected by a mutex.',
          'First Readers–Writers can starve writers under continuous reader arrivals; Second Readers–Writers can starve readers under continuous writer arrivals; adding a FIFO turnstile semaphore acquired by both readers and writers achieves starvation-freedom for both.',
          'Second Readers–Writers allows multiple writers to modify the shared buffer simultaneously to eliminate starvation.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Readers-preference lets incoming readers leapfrog waiting writers (writer starvation); writers-preference blocks incoming readers while any writer waits (reader starvation). Placing a FIFO turnstile semaphore in front of both readers and writers prevents new readers from cutting ahead of a waiting writer while still letting batched readers run concurrently.',
        conceptTag: 'Readers-Writers Starvation & Fairness',
      },
      {
        id: 'q-m3-15',
        topicId: 'process-synchronization',
        question:
          'In the classic 5-philosopher Dining Philosophers **Monitor** solution (using `state[5] ∈ {THINKING, HUNGRY, EATING}` and condition array `self[5]`), what is the maximum number of philosophers who can eat simultaneously, and why is the Monitor solution deadlock-free yet NOT starvation-free?',
        options: [
          'At most 4 philosophers can eat simultaneously; deadlock-freedom holds because `self[i].signal()` increments an internal semaphore counter.',
          'At most 1 philosopher can eat at a time because only one thread may execute inside the monitor.',
          'At most 2 philosophers can eat simultaneously; both deadlock and starvation are mathematically impossible in this monitor.',
          'At most 2 philosophers (`floor(5/2)`) can eat simultaneously; deadlock is impossible because `pickup(i)` checks both neighbors atomically inside the monitor (breaking hold-and-wait), yet philosopher `i` can still starve if its two neighbors alternate eating continuously.',
        ],
        correctIndex: 3,
        difficulty: 'Advanced / Interview',
        explanation:
          'With 5 chopsticks and 2 chopsticks required per eater, at most `floor(5/2) = 2` non-adjacent philosophers can eat concurrently (eating occurs OUTSIDE the monitor, while `pickup`/`putdown` run inside it). Because chopsticks are acquired all-or-nothing inside `pickup(i)`, deadlock cannot occur—but alternating left/right neighbors can keep `i` blocked forever.',
        conceptTag: 'Monitors & Dining Philosophers Analysis',
      },
    ],
  },

  // ============================================================================
  // MODULE 4: Inter-Process Communication (IPC)
  // ============================================================================
  {
    id: 'ipc',
    moduleNumber: 4,
    unitGroup: 'Concurrency & Scheduling',
    title: 'Inter-Process Communication (Shared Memory, Pipes, Queues, Signals & Sockets)',
    shortTitle: 'Inter-Process Communication',
    syllabusCoverage: [
      'Shared Memory vs Message Passing Models (Direct/Indirect, Sync/Async, Buffering)',
      'POSIX Shared Memory (shm_open, ftruncate, mmap) & Zero-Copy Synchronization',
      'Anonymous Pipes (pipe), Reference Counting, EOF & SIGPIPE Semantics',
      'Named Pipes (FIFOs / mkfifo) & POSIX / System V Message Queues',
      'POSIX Signals (Async-Signal-Safety) & Unix Domain Sockets (AF_UNIX)',
    ],
    estimatedMinutes: 60,
    examWeightage: 'High',
    interviewFrequency: 'Very High',
    textbookRefs: [
      'Silberschatz, Galvin & Gagne (9th Ed.) — Ch. 3.4–3.6 (Interprocess Communication)',
      'Tanenbaum & Bos (4th Ed.) — Ch. 2.3 (IPC: Pipes, Message Passing, Shared Memory)',
      'Stallings (9th Ed.) — Ch. 5.5–5.6 (Message Passing & Concurrency)',
      'Deitel, Deitel & Choffnes (3rd Ed.) — Ch. 3 & Ch. 6 (IPC Mechanisms)',
    ],
    overview:
      'Because processes execute in isolated virtual address spaces, cooperating processes require explicit kernel-mediated mechanisms to exchange data and coordinate work. This module contrasts the two foundational IPC paradigms—Shared Memory and Message Passing—and examines every production UNIX/Linux IPC primitive from anonymous pipes and FIFOs to `mmap` shared memory, priority message queues, signals, and Unix Domain Sockets.',
    lectures: [
      {
        id: 'lec-36',
        courseLecNumber: 36,
        sourceTrack: 'core-lectures',
        title: 'Lec 36 · OS23 - Interprocess Communication | Shared Memory | Message Passing | Signals',
        channel: 'OS Course',
        youtubeId: 'DpuiwZN-7oc',
        url: 'https://www.youtube.com/watch?v=DpuiwZN-7oc',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Shared Memory vs Message Passing Models (Direct/Indirect, Sync/Async, Buffering)',
          'POSIX Signals (Async-Signal-Safety) & Unix Domain Sockets (AF_UNIX)',
        ],
        duration: '10:57',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces Inter-Process Communication (IPC) paradigms—contrasting shared memory, kernel-mediated message passing, and asynchronous POSIX signals across cooperating processes.',
        keyTakeaways: [
          'Compares shared memory (fast user-space access after setup) against message passing (kernel-buffered isolation)',
          'Explains direct vs indirect naming, blocking vs non-blocking semantics, and asynchronous signal notification',
        ],
      },
      {
        id: 'lec-37',
        courseLecNumber: 37,
        sourceTrack: 'core-lectures',
        title: 'Lec 37 · OS24 - Pipes | Interprocess Communication',
        channel: 'OS Course',
        youtubeId: 's-cBPllAYD8',
        url: 'https://www.youtube.com/watch?v=s-cBPllAYD8',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Anonymous Pipes (pipe), Reference Counting, EOF & SIGPIPE Semantics',
          'Named Pipes (FIFOs / mkfifo) & POSIX / System V Message Queues',
        ],
        duration: '9:57',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains UNIX ordinary (anonymous) pipes and named pipes (FIFOs), covering unidirectional byte-stream semantics, parent-child inheritance across fork(), and read/write descriptors.',
        keyTakeaways: [
          'Shows how pipe(fd) exposes fd[0] for reading and fd[1] for writing across parent-child processes after fork()',
          'Contrasts ordinary pipes (related processes, ephemeral) with named pipes / FIFOs (unrelated processes via filesystem path)',
        ],
      },
    ],
    sections: [
      {
        heading: 'IPC Paradigms: Shared Memory vs Message Passing Taxonomy',
        summary:
          'Every IPC mechanism falls under two fundamental architectures: Shared Memory (mapping common physical RAM pages into multiple virtual address spaces) or Message Passing (exchanging structured packets or byte streams through kernel-managed buffers).',
        keyPoints: [
          'Shared Memory Characteristics: Requires kernel syscalls ONLY during initial setup (`shm_open` + `mmap`). Once mapped, reads and writes happen directly in user space at RAM bandwidth with zero kernel crossings—making it fastest for large bulk data, though applications must manually synchronize access using semaphores or process-shared mutexes.',
          'Message Passing Characteristics: Every `send()` and `receive()` traps into the kernel, which copies data safely across address spaces and handles synchronization automatically. Ideal for small control messages, higher fault isolation, and seamless extension across networks.',
          'Naming Schemes: Direct communication names the peer explicitly (`send(P, msg)`, `receive(Q, msg)`); Indirect communication routes messages through named mailboxes/ports (`send(M, msg)`), enabling many-to-many producer–consumer decoupling.',
          'Synchronization & Buffering: Blocking send + blocking receive with a zero-capacity queue forms a strict **rendezvous** (no buffering—sender waits until receiver accepts). Bounded-capacity queues block only when full; unbounded queues never block the sender.',
        ],
        comparisonTable: {
          headers: ['Criterion', 'Shared Memory', 'Message Passing'],
          rows: [
            ['Kernel Involvement', 'Setup only (then user-space memory ops)', 'Every send() and receive() syscall'],
            ['Data Copies', 'Zero extra copies (shared physical frames)', 'Typically 2 copies (user → kernel → user)'],
            ['Throughput / Latency', 'Highest throughput, lowest latency', 'Higher per-message syscall/copy overhead'],
            ['Synchronization', 'Explicitly managed by programmer (semaphores/mutex)', 'Built-in by kernel buffers / blocking ops'],
            ['Distributed Systems?', 'Single-host only (unless DSM)', 'Extends naturally to network sockets / RPC'],
          ],
        },
        examTip:
          'Remember Silberschatz’s exact definition of a **rendezvous**: zero-capacity buffer + blocking (synchronous) `send()` + blocking (synchronous) `receive()`.',
      },
      {
        heading: 'POSIX Shared Memory (shm_open, ftruncate, mmap) & Sync',
        summary:
          'POSIX shared memory exposes a RAM-backed object under `/dev/shm` as a file descriptor, letting unrelated processes map identical physical page frames into their own virtual address spaces via `mmap()`.',
        keyPoints: [
          'Three-Step Creation Sequence: (1) `shm_open("/name", O_CREAT | O_RDWR, 0666)` creates or opens the named memory object; (2) `ftruncate(fd, size)` sets the segment’s byte length (CRITICAL—a newly created object starts at 0 bytes, and touching pages beyond its size raises `SIGBUS`!); (3) `mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0)` maps it into virtual memory.',
          'Why `MAP_SHARED` Matters: Mapping with `MAP_PRIVATE` triggers Copy-on-Write, isolating writes to the local process so peer processes never see updates! IPC strictly requires `MAP_SHARED`.',
          'Cleanup Semantics: `munmap()` unmaps the region from one process; `shm_unlink("/name")` removes the name from `/dev/shm` so the kernel frees the physical frames once the last process unmaps/closes it.',
          'Synchronization Requirement: Shared memory provides ZERO atomicity or ordering guarantees on its own. Pair it with a named POSIX semaphore (`sem_open`) or a `pthread_mutex_t` placed inside the shared region with `PTHREAD_PROCESS_SHARED`.',
        ],
        codeSnippet: {
          language: 'c',
          title: 'POSIX Shared Memory Setup (Producer Side)',
          code: `#include <fcntl.h>
#include <sys/mman.h>
#include <unistd.h>
#include <string.h>

int shm_fd = shm_open("/exam_ringbuf", O_CREAT | O_RDWR, 0666);
ftruncate(shm_fd, 4096); // Mandatory! Omitting causes SIGBUS on write

char *ptr = mmap(NULL, 4096, PROT_READ | PROT_WRITE, MAP_SHARED, shm_fd, 0);
close(shm_fd);           // Safe to close FD after mmap succeeds

// In real code: acquire named semaphore before writing shared memory
memcpy(ptr, "Zero-copy IPC payload", 22);

munmap(ptr, 4096);
// shm_unlink("/exam_ringbuf"); // Call once consumer finishes`,
        },
        examTip:
          'Classic debugging interview question: "My `shm_open` + `mmap` program crashes with `SIGBUS` (not `SIGSEGV`) on the very first write—why?" Answer: You forgot `ftruncate(fd, size)`, so the backing shared memory file still has length 0!',
      },
      {
        heading: 'Anonymous Pipes, Named Pipes (FIFOs) & POSIX Message Queues',
        summary:
          'UNIX pipes provide lightweight kernel-buffered FIFO byte streams (powering shell pipelines like `ls | grep | wc`), while FIFOs remove the kinship restriction and POSIX message queues add discrete message boundaries and priority ordering.',
        keyPoints: [
          'Anonymous Pipes (`pipe(fd)`): Allocates a kernel ring buffer (typically 64 KiB on Linux) with read descriptor `fd[0]` and write descriptor `fd[1]`. Unidirectional and restricted to related processes (parent–child or siblings) that inherit the FDs via `fork()`. For bidirectional IPC, create TWO pipes.',
          'Pipe Reference Counting, EOF & `SIGPIPE`: `read()` returns `0` (EOF) ONLY when ALL write descriptors (`fd[1]`) across ALL processes are closed. If a reader forgets to close its inherited copy of `fd[1]`, `read()` blocks forever! Conversely, writing to a pipe whose read ends are all closed delivers `SIGPIPE` (and fails with `EPIPE`).',
          'Named Pipes / FIFOs (`mkfifo("/tmp/myfifo", 0666)`): Gives a pipe a filesystem pathname so completely UNRELATED processes can open it via `open()`. Data still flows purely in kernel RAM—no payload blocks are written to disk. Opening a FIFO for read-only blocks until another process opens it for writing.',
          'POSIX Message Queues (`mq_open`, `mq_send`, `mq_receive`): Unlike byte-stream pipes, message queues preserve strict message boundaries (every `mq_receive` reads exactly one message) and dequeue messages in **highest-priority-first** order (FIFO within the same priority).',
        ],
        codeSnippet: {
          language: 'c',
          title: 'Deadlock-Free Parent-to-Child Pipe Pattern in C',
          code: `int fd[2];
pipe(fd); // fd[0] = read end, fd[1] = write end

if (fork() == 0) {
    close(fd[1]); // CRITICAL: child MUST close unused write end to see EOF!
    char buf[128];
    ssize_t n;
    while ((n = read(fd[0], buf, sizeof(buf))) > 0) {
        write(STDOUT_FILENO, buf, n);
    }
    close(fd[0]);
    _exit(0);
} else {
    close(fd[0]); // Parent closes unused read end
    const char *msg = "OS IPC via Pipe\\n";
    write(fd[1], msg, strlen(msg));
    close(fd[1]); // Drops write-end refcount to 0 -> sends EOF to child
    wait(NULL);
}`,
        },
        examTip:
          'Know `PIPE_BUF` (4096 bytes on Linux): POSIX guarantees that writes of ≤ `PIPE_BUF` bytes to a pipe or FIFO are atomic (never interleaved with concurrent writers), whereas larger writes may interleave.',
      },
      {
        heading: 'POSIX Signals & Unix Domain Sockets (AF_UNIX)',
        summary:
          'Signals deliver lightweight asynchronous event notifications rather than bulk payloads, while Unix Domain Sockets provide full-duplex, kernel-local networking semantics—including the unique ability to pass open file descriptors between unrelated processes.',
        keyPoints: [
          'POSIX Signals: Software interrupts sent to processes (`kill(pid, sig)`), e.g., `SIGINT`, `SIGTERM`, `SIGCHLD`, `SIGSEGV`, `SIGKILL`. `SIGKILL` (9) and `SIGSTOP` (19) cannot be caught, blocked, or ignored by user code.',
          'Async-Signal-Safety Rule: A signal can preempt the main thread mid-way through a non-reentrant libc call (like `malloc()` or `printf()` holding an internal lock). Calling non-async-signal-safe functions inside a handler causes deadlocks or heap corruption—always prefer setting a `volatile sig_atomic_t` flag or calling async-signal-safe syscalls like `write()`.',
          'Unix Domain Sockets (`AF_UNIX`): Use the standard `socket()`/`bind()`/`listen()`/`accept()` API over a local filesystem socket path (or Linux abstract namespace) without TCP/IP header, routing, or checksum overhead. Supports full-duplex `SOCK_STREAM` (ordered byte stream) and `SOCK_DGRAM` (message boundaries).',
          'Passing Credentials & File Descriptors (`SCM_RIGHTS`): Uniquely among UNIX IPC tools, `AF_UNIX` sockets can pass live kernel open file descriptors (e.g., an accepted TCP connection or a `memfd` shared buffer) between unrelated processes via `sendmsg()` / `recvmsg()` ancillary data—widely used in Chrome, Wayland, systemd, and NGINX.',
        ],
        comparisonTable: {
          headers: ['IPC Mechanism', 'Direction', 'Unrelated Processes?', 'Message Boundaries?', 'Standout Capability'],
          rows: [
            ['Anonymous Pipe', 'Half-duplex (1-way)', 'No (common ancestor)', 'No (byte stream)', 'Shell pipelines; zero filesystem clutter'],
            ['Named Pipe (FIFO)', 'Half-duplex (1-way)', 'Yes (via path)', 'No (byte stream)', 'Simple streaming between unrelated apps'],
            ['POSIX Message Queue', 'Multiplexed', 'Yes (via name)', 'Yes (discrete msgs)', 'Priority-ordered delivery + async notify'],
            ['POSIX Shared Memory', 'Bidirectional (RAM)', 'Yes (via `/dev/shm`)', 'App-defined', 'Highest bandwidth (zero-copy bulk data)'],
            ['Unix Domain Socket', 'Full-duplex (2-way)', 'Yes (via socket path)', 'SOCK_DGRAM: Yes', 'Client-server + FD passing (`SCM_RIGHTS`)'],
            ['POSIX Signals', '1-way notification', 'Yes (with permissions)', 'Signal # (+ small val)', 'Asynchronous event / lifecycle control'],
          ],
        },
        examTip:
          'Never claim a signal can carry arbitrary large data payloads or that `SIGKILL` can be caught with `sigaction()`. Remember the two uncatchable signals: `SIGKILL` and `SIGSTOP`.',
      },
    ],
    quiz: [
      {
        id: 'q-m4-1',
        topicId: 'ipc',
        question:
          'Why does Shared Memory IPC achieve dramatically higher throughput than Message Passing (pipes or message queues) when transferring multi-gigabyte video frames between two local processes?',
        options: [
          'Shared memory automatically compresses payloads inside the MMU hardware.',
          'Shared memory requires kernel intervention only during setup (`shm_open`/`mmap`); subsequent reads and writes execute directly in user space at RAM speed with zero kernel crossings or buffer copies.',
          'Shared memory bypasses CPU caches completely and writes straight to NVMe storage.',
          'Message passing is restricted to single-core execution and cannot run concurrently.',
        ],
        correctIndex: 1,
        difficulty: 'Foundational',
        explanation:
          'Message passing traps into kernel mode and copies payload bytes from sender user space to kernel buffers and again to receiver user space on every operation. Shared memory maps the same physical frames into both address spaces once, achieving zero-copy user-space transfers.',
        conceptTag: 'Shared Memory vs Message Passing',
      },
      {
        id: 'q-m4-2',
        topicId: 'ipc',
        question:
          'Examine the C pipe snippet below. Notice that the child process does NOT call `close(fd[1])` before entering its read loop. What happens after the parent writes `"hello"`, closes `fd[1]`, and invokes `wait(NULL)`?',
        codeBlock: `int fd[2];
pipe(fd);
if (fork() == 0) {
    char buf[64];
    while (read(fd[0], buf, sizeof(buf)) > 0) { /* process */ }
    _exit(0);
} else {
    close(fd[0]);
    write(fd[1], "hello", 5);
    close(fd[1]);
    wait(NULL);
}`,
        options: [
          'The child reads `"hello"`, receives 0 (EOF) on the next `read()`, and both processes exit cleanly.',
          'The child immediately receives `SIGPIPE` when the parent closes `fd[1]`.',
          'The child reads `"hello"` and then blocks indefinitely on the next `read()` (deadlocking with the parent’s `wait()`), because the child still holds an open write-end descriptor (`fd[1]`), preventing EOF.',
          'The parent’s `write()` fails with `EPIPE` because the parent closed `fd[0]`.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'The kernel only delivers EOF (return value 0 from `read()`) when the open write-end reference count drops to zero. Because the child inherited `fd[1]` and never closed it, the kernel assumes a writer still exists—so the child blocks forever waiting for data while the parent blocks forever in `wait()`.',
        conceptTag: 'Pipe Descriptor Leak & EOF Deadlock',
      },
      {
        id: 'q-m4-3',
        topicId: 'ipc',
        question:
          'What fundamental limitation of anonymous pipes (`pipe()`) is solved by Named Pipes / FIFOs (`mkfifo()`)?',
        options: [
          'Anonymous pipes can only connect related processes sharing a common ancestor via inherited FDs, whereas FIFOs expose a filesystem name allowing unrelated processes to communicate via an in-kernel byte stream.',
          'FIFOs automatically provide full-duplex bidirectional communication over a single descriptor without race conditions.',
          'FIFOs persist message payloads permanently on disk even after a system reboot.',
          'FIFOs guarantee message boundaries and priority-ordered delivery.',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'A FIFO creates a named entry in the filesystem (inode of type `p`) so unrelated processes can locate and `open()` the same kernel pipe buffer by path. Like anonymous pipes, FIFOs are still unstructured byte streams held in kernel memory.',
        conceptTag: 'Named Pipes (FIFOs)',
      },
      {
        id: 'q-m4-4',
        topicId: 'ipc',
        question:
          'In operating systems message-passing taxonomy, what defines a **rendezvous** between a sending process and a receiving process?',
        options: [
          'Non-blocking `send()` paired with an unbounded kernel queue',
          'Non-blocking `send()` paired with non-blocking `receive()`',
          'Blocking `send()` paired with a fixed-size bounded kernel ring buffer',
          'Blocking (synchronous) `send()` paired with blocking (synchronous) `receive()` over a zero-capacity link',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'With zero buffer capacity, no messages can wait in the link; the sender blocks until the receiver executes `receive()`, and the receiver blocks until a message is sent—synchronizing both processes at a rendezvous point.',
        conceptTag: 'Synchronous IPC & Rendezvous',
      },
      {
        id: 'q-m4-5',
        topicId: 'ipc',
        question:
          'A C programmer creates a new POSIX shared memory object via `shm_open("/buf", O_CREAT | O_RDWR, 0666)`, skips `ftruncate()`, immediately maps 4096 bytes with `mmap(..., MAP_SHARED, fd, 0)`, and writes to `ptr[0]`. What happens at runtime?',
        options: [
          'The kernel automatically grows the shared memory object to 4096 bytes on the first page fault.',
          'The process receives a `SIGBUS` signal (bus error) because the underlying shared memory object still has a size of 0 bytes.',
          '`mmap()` silently falls back to `MAP_PRIVATE` anonymous memory.',
          'The write succeeds, but the consumer sees all zeros until `msync()` is called.',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'A newly created POSIX shared memory object initially has length 0. Accessing virtual pages mapped beyond the actual size of the backing file object causes the hardware/OS to deliver `SIGBUS`—so `ftruncate(fd, size)` is mandatory before writing.',
        conceptTag: 'POSIX Shared Memory & SIGBUS',
      },
      {
        id: 'q-m4-6',
        topicId: 'ipc',
        question:
          'Which comparison across Pipes, POSIX Message Queues, and Unix Domain Sockets (`AF_UNIX`) is completely accurate?',
        options: [
          'Pipes preserve message boundaries; POSIX message queues are pure byte streams; `AF_UNIX` sockets require an active Ethernet NIC.',
          'All three IPC mechanisms are strictly unidirectional and restricted to parent–child processes.',
          'Pipes are unstructured byte streams; POSIX message queues preserve discrete message boundaries with priority ordering; `AF_UNIX` sockets are full-duplex and can pass open file descriptors (`SCM_RIGHTS`) across unrelated processes.',
          'POSIX message queues are zero-copy like `mmap()`, whereas `AF_UNIX` sockets always write data to disk.',
        ],
        correctIndex: 2,
        difficulty: 'Advanced / Interview',
        explanation:
          'Pipes carry unstructured bytes; POSIX message queues preserve per-message framing and prioritize higher-priority messages; Unix domain sockets operate locally in full duplex and uniquely support passing open file descriptors via `sendmsg()` with `SCM_RIGHTS`.',
        conceptTag: 'IPC Mechanisms Comparison',
      },
      {
        id: 'q-m4-7',
        topicId: 'ipc',
        question:
          'Why is calling `printf()` or `malloc()` inside a POSIX signal handler (e.g., for `SIGINT`) unsafe and prone to deadlocks?',
        options: [
          'Signals interrupt execution asynchronously; if the main thread was already inside `malloc()` or `printf()` holding an internal libc lock, re-entering it from the signal handler deadlocks on that non-recursive lock or corrupts internal metadata.',
          'Signal handlers run in Kernel Mode (Ring 0) where C standard library symbols are unmapped.',
          'Signals automatically close file descriptors 0, 1, and 2 before invoking the user handler.',
          'POSIX forbids modifying any memory—even `volatile sig_atomic_t` flags—inside a signal handler.',
        ],
        correctIndex: 0,
        difficulty: 'Advanced / Interview',
        explanation:
          'Functions like `malloc()` and `printf()` hold internal mutexes and mutate global allocator/buffer structures, making them non-reentrant and NOT async-signal-safe. Signal handlers must only invoke POSIX async-signal-safe functions (e.g., `write()`) or set a `volatile sig_atomic_t` flag.',
        conceptTag: 'Signals & Async-Signal-Safety',
      },
      {
        id: 'q-m4-8',
        topicId: 'ipc',
        question:
          'Process A and Process B both open the same POSIX shared memory object `"/telemetry"` (`ftruncate(fd, 4096)` already called). Process A accidentally passes `MAP_PRIVATE` (instead of `MAP_SHARED`) to `mmap()`, writes new sensor values, and signals Process B via a named semaphore. What does Process B observe when reading its `MAP_SHARED` mapping?',
        options: [
          'Process B sees the updated sensor values immediately because both processes opened the same `"/telemetry"` name.',
          'Process B does NOT see Process A’s updates because `MAP_PRIVATE` creates Copy-on-Write private page copies local to Process A; cross-process visibility requires `MAP_SHARED` alongside explicit synchronization.',
          'Process A crashes immediately with `SIGPIPE` on its first write.',
          'The kernel automatically promotes Process A’s mapping to `MAP_SHARED` as soon as Process B calls `sem_wait()`.',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'With `MAP_PRIVATE`, any write by Process A triggers a Copy-on-Write fault that duplicates the modified page exclusively for Process A without updating the shared memory object backing `/dev/shm/telemetry`. True zero-copy shared-memory IPC requires `MAP_SHARED` plus explicit synchronization (semaphores or process-shared mutexes).',
        conceptTag: 'POSIX Shared Memory MAP_SHARED & Sync',
      },
      {
        id: 'q-m4-9',
        topicId: 'ipc',
        question:
          'Consider an anonymous UNIX pipe created via `pipe(fd)` and inherited across `fork()`. What occurs if (1) a writer calls `write(fd[1], ...)` after ALL read descriptors (`fd[0]`) across every process have been closed, versus (2) a writer writes into a FULL pipe buffer while a reader still holds `fd[0]` open?',
        options: [
          'In (1) `write()` returns `0` (EOF); in (2) excess bytes are silently dropped without blocking.',
          'In (1) the kernel buffers bytes on disk until a new reader opens the pipe; in (2) the writer receives `SIGKILL`.',
          'In both (1) and (2), `write()` immediately fails with `ENOMEM`.',
          'In (1) the kernel sends `SIGPIPE` to the writer (and if caught/ignored, `write()` returns `-1` with `errno = EPIPE`); in (2) a blocking `write()` suspends the writer until the reader drains space from the kernel pipe buffer.',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'Writing to a broken pipe (zero open read ends) raises `SIGPIPE` (terminating the writer by default, or returning `-1`/`EPIPE` if ignored). Writing to a full pipe with live readers blocks the writer until the reader consumes bytes—providing built-in kernel flow control (and atomic writes up to `PIPE_BUF` bytes).',
        conceptTag: 'Pipe Blocking, Full Buffer & SIGPIPE',
      },
      {
        id: 'q-m4-10',
        topicId: 'ipc',
        question:
          'Which statement accurately combines properties of **Unix Domain Sockets (`AF_UNIX`)** and **POSIX Signals**?',
        options: [
          '`AF_UNIX` sockets bypass TCP/IP networking overhead for local full-duplex IPC and can transfer live open file descriptors via `SCM_RIGHTS`; among POSIX signals, `SIGKILL` and `SIGSTOP` can never be caught, blocked, or ignored by any user process.',
          '`AF_UNIX` sockets require an active Ethernet NIC and IPv4 loopback routing, while `SIGKILL` can be caught using `sigaction()` to run cleanup hooks.',
          'POSIX signals reliably queue multi-megabyte binary payloads in FIFO order, whereas `AF_UNIX` sockets are strictly unidirectional like anonymous pipes.',
          'Neither `AF_UNIX` sockets nor POSIX signals can communicate between unrelated processes.',
        ],
        correctIndex: 0,
        difficulty: 'Advanced / Interview',
        explanation:
          '`AF_UNIX` sockets operate strictly inside the local kernel (no IP routing/TCP checksums), support full-duplex stream or datagram modes between unrelated processes, and uniquely pass open FDs using `sendmsg()` + `SCM_RIGHTS`. For POSIX signals, the kernel strictly forbids catching, blocking, or ignoring `SIGKILL` (9) and `SIGSTOP` (19).',
        conceptTag: 'Unix Domain Sockets & POSIX Signals',
      },
    ],
  },

  // ============================================================================
  // MODULE 5: Deadlocks (Prevention, Avoidance, Detection & Recovery)
  // ============================================================================
  {
    id: 'deadlocks',
    moduleNumber: 5,
    unitGroup: 'Concurrency & Scheduling',
    title: 'Deadlocks: Coffman Conditions, Prevention, Banker’s Algorithm, Detection & Recovery',
    shortTitle: 'Deadlocks & Banker’s Algo',
    syllabusCoverage: [
      'System Model, Coffman’s 4 Necessary Conditions & Resource Allocation Graphs (RAG)',
      'Deadlock Prevention Techniques (Breaking Each Coffman Condition)',
      'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
      'Deadlock Detection: Wait-For Graph (Single Instance) & Matrix Algorithm (Multi-Instance)',
      'Deadlock Recovery (Termination, Preemption/Rollback) & Livelock vs Starvation',
    ],
    estimatedMinutes: 75,
    examWeightage: 'Very High',
    interviewFrequency: 'High',
    textbookRefs: [
      'Silberschatz, Galvin & Gagne (9th Ed.) — Ch. 7 (Deadlocks)',
      'Tanenbaum & Bos (4th Ed.) — Ch. 6 (Deadlocks)',
      'Stallings (9th Ed.) — Ch. 6 (Concurrency: Deadlock and Starvation)',
      'Deitel, Deitel & Choffnes (3rd Ed.) — Ch. 7 (Deadlock and Indefinite Postponement)',
    ],
    overview:
      'Deadlock occurs when a set of processes are permanently blocked, each holding a resource while waiting for another resource held by a peer in the same set. This module covers Coffman’s four necessary conditions, Resource Allocation Graph theorems, structural Prevention, dynamic Avoidance via Dijkstra’s Banker’s Algorithm, Detection algorithms, and Recovery strategies—linked directly to our interactive Banker’s Algorithm Simulator.',
    relatedLabId: 'banker',
    lectures: [
      {
        id: 'lec-58',
        courseLecNumber: 58,
        sourceTrack: 'core-lectures',
        title: 'Lec 58 · OS35 - Deadlocks | Operating System',
        channel: 'OS Course',
        youtubeId: 'MOl387blwDM',
        url: 'https://www.youtube.com/watch?v=MOl387blwDM',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'System Model, Coffman’s 4 Necessary Conditions & Resource Allocation Graphs (RAG)',
          'Coffman’s 4 Necessary Conditions',
        ],
        duration: '12:06',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces deadlocks in operating systems, the request-use-release resource model, and Coffman’s four necessary conditions (Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait).',
        keyTakeaways: [
          'Explains why all four Coffman conditions must hold simultaneously for a deadlock to occur',
          'Illustrates deadlocks with concrete OS resource examples and contrasts deadlock with starvation',
        ],
      },
      {
        id: 'lec-59',
        courseLecNumber: 59,
        sourceTrack: 'core-lectures',
        title: 'Lec 59 · OS35a - Solved Example 1 | Deadlocks | GATE',
        channel: 'OS Course',
        youtubeId: 'CG0iyduOQaQ',
        url: 'https://www.youtube.com/watch?v=CG0iyduOQaQ',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'System Model, Coffman’s 4 Necessary Conditions & Resource Allocation Graphs (RAG)',
          'GATE PYQ: Deadlocks 1',
        ],
        duration: '3:20',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 1 on deadlocks using the pigeonhole principle to compute the minimum resource units required to guarantee deadlock freedom.',
        keyTakeaways: [
          'Applies R_min = ∑(k_i - 1) + 1 to find the exact threshold where at least one process can always finish',
          'Distinguishes maximum deadlocking resource counts from minimum guaranteed deadlock-free counts',
        ],
      },
      {
        id: 'lec-60',
        courseLecNumber: 60,
        sourceTrack: 'core-lectures',
        title: 'Lec 60 · OS35b - Solved Example 2 | Deadlocks | GATE',
        channel: 'OS Course',
        youtubeId: 'U4LPGEBZcm0',
        url: 'https://www.youtube.com/watch?v=U4LPGEBZcm0',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'System Model, Coffman’s 4 Necessary Conditions & Resource Allocation Graphs (RAG)',
          'GATE PYQ: Deadlocks 2',
        ],
        duration: '4:15',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 2 on deadlock bounds, computing the maximum number of concurrent processes that a fixed resource pool can support safely.',
        keyTakeaways: [
          'Inverts the pigeonhole deadlock inequality cleanly for both uniform and heterogeneous process demands',
          'Verifies edge cases by constructing the worst-case hold-and-wait allocation vector',
        ],
      },
      {
        id: 'lec-61',
        courseLecNumber: 61,
        sourceTrack: 'core-lectures',
        title: 'Lec 61 · OS36 - Resource Allocation Graph (RAG) | Deadlocks',
        channel: 'OS Course',
        youtubeId: '33Wee5Z7BKI',
        url: 'https://www.youtube.com/watch?v=33Wee5Z7BKI',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'System Model, Coffman’s 4 Necessary Conditions & Resource Allocation Graphs (RAG)',
          'Single vs Multi-Instance Cycle Rules',
        ],
        duration: '11:58',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains Resource Allocation Graphs (RAGs) with request and assignment edges, proving when cycles are necessary and sufficient versus necessary-only for deadlock.',
        keyTakeaways: [
          'Proves that in single-instance RAGs a cycle guarantees deadlock, whereas no cycle always guarantees no deadlock',
          'Demonstrates a multi-instance RAG cycle that resolves without deadlock when an external process releases a resource',
        ],
      },
      {
        id: 'lec-62',
        courseLecNumber: 62,
        sourceTrack: 'core-lectures',
        title: 'Lec 62 · OS37 - Deadlock Handling | Deadlock Prevention',
        channel: 'OS Course',
        youtubeId: 'KnnZVUyC7Yg',
        url: 'https://www.youtube.com/watch?v=KnnZVUyC7Yg',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Prevention Techniques (Breaking Each Coffman Condition)',
          'Deadlock Handling Strategies',
        ],
        duration: '10:39',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Surveys deadlock handling strategies (Prevention, Avoidance, Detection/Recovery, Ignorance) and analyzes structural prevention rules targeting each Coffman condition.',
        keyTakeaways: [
          'Evaluates protocols for breaking Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait',
          'Highlights strict numerical resource ordering as the most practical circular-wait prevention technique',
        ],
      },
      {
        id: 'lec-63',
        courseLecNumber: 63,
        sourceTrack: 'core-lectures',
        title: 'Lec 63 · OS38 - Deadlock Avoidance | Safe State',
        channel: 'OS Course',
        youtubeId: 'S0o4m7gZVqI',
        url: 'https://www.youtube.com/watch?v=S0o4m7gZVqI',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
          'Safe vs Unsafe State Hierarchy',
        ],
        duration: '13:47',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces Deadlock Avoidance using a priori maximum resource claims, formally defining safe states, safe sequences, and the exact safe/unsafe/deadlock hierarchy.',
        keyTakeaways: [
          'Shows why every safe state is guaranteed deadlock-free while unsafe states risk deadlock under worst-case claims',
          'Walks through a concrete allocation trace distinguishing safe sequences from unsafe resource grants',
        ],
      },
      {
        id: 'lec-64',
        courseLecNumber: 64,
        sourceTrack: 'core-lectures',
        title: 'Lec 64 · OS39 - Deadlock Avoidance using Resource Allocation Graph',
        channel: 'OS Course',
        youtubeId: 'MoQfbGCmVc0',
        url: 'https://www.youtube.com/watch?v=MoQfbGCmVc0',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
          'RAG Claim Edges',
        ],
        duration: '6:17',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Covers single-instance Deadlock Avoidance using Resource Allocation Graphs augmented with dashed claim edges and runtime cycle checking.',
        keyTakeaways: [
          'Traces conversion of claim edges to request edges and assignment edges during dynamic allocation',
          'Explains why granting a request is rejected whenever converting the edge creates a cycle in the RAG',
        ],
      },
      {
        id: 'lec-65',
        courseLecNumber: 65,
        sourceTrack: 'core-lectures',
        title: 'Lec 65 · OS40 - Banker\'s Algorithm | Deadlock Avoidance | Solved Example',
        channel: 'OS Course',
        youtubeId: 'UEiPynSXCec',
        url: 'https://www.youtube.com/watch?v=UEiPynSXCec',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
          'Safety & Resource-Request Algorithms',
        ],
        duration: '24:49',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Provides a full walkthrough and worked example of Dijkstra’s Banker’s Algorithm, covering Need computation, the O(m·n^2) Safety Algorithm, and Resource-Request verification.',
        keyTakeaways: [
          'Builds Allocation, Max, Available, and Need = Max - Allocation tables and traces a full safe sequence',
          'Demonstrates the three-step Resource-Request algorithm (check Need, check Available, simulate safety before committing)',
        ],
      },
      {
        id: 'lec-66',
        courseLecNumber: 66,
        sourceTrack: 'core-lectures',
        title: 'Lec 66 · OS40a - Solved Example 1 | Bankers Algorithm | GATE',
        channel: 'OS Course',
        youtubeId: 'q8jojRJjCWU',
        url: 'https://www.youtube.com/watch?v=q8jojRJjCWU',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
          'GATE PYQ: Banker’s Algorithm 1',
        ],
        duration: '4:45',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 1 on Banker’s Algorithm, testing system safety and validating candidate safe execution sequences across multiple resource types.',
        keyTakeaways: [
          'Performs fast vector comparisons (Need[i] <= Work) and reclaims Allocation[i] accurately at each step',
          'Eliminates invalid candidate sequences quickly in GATE multiple-choice Banker’s questions',
        ],
      },
      {
        id: 'lec-67',
        courseLecNumber: 67,
        sourceTrack: 'core-lectures',
        title: 'Lec 67 · OS40b - Solved Example 2 | Bankers Algorithm | GATE',
        channel: 'OS Course',
        youtubeId: 'zFJpXmhpFfs',
        url: 'https://www.youtube.com/watch?v=zFJpXmhpFfs',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
          'GATE PYQ: Banker’s Algorithm 2',
        ],
        duration: '10:01',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 2 on Banker’s Algorithm, evaluating dynamic resource requests and minimum available vectors required to preserve a safe state.',
        keyTakeaways: [
          'Simulates tentative resource grants and rolls back unsafe allocations without mutating baseline state',
          'Solves reverse Banker’s problems asking for minimum Available instances needed to avoid unsafe states',
        ],
      },
      {
        id: 'lec-68',
        courseLecNumber: 68,
        sourceTrack: 'core-lectures',
        title: 'Lec 68 · OS41 - Deadlock Recovery | Operating Systems',
        channel: 'OS Course',
        youtubeId: '5TJmgn5-gmo',
        url: 'https://www.youtube.com/watch?v=5TJmgn5-gmo',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Deadlock Recovery (Termination, Preemption/Rollback) & Livelock vs Starvation',
          'Deadlock Detection: Wait-For Graph (Single Instance) & Matrix Algorithm (Multi-Instance)',
        ],
        duration: '11:21',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Covers Deadlock Recovery strategies once deadlock is detected—contrasting process termination policies against resource preemption, checkpoint rollback, and starvation prevention.',
        keyTakeaways: [
          'Weighs aborting all deadlocked processes at once versus aborting one victim at a time by priority and work done',
          'Explains victim selection, safe-state rollback, and tracking rollback counts to prevent indefinite victim starvation',
        ],
      },
      {
        id: 'lec-m5-5',
        sourceTrack: 'practice-session',
        title: "L-4.6: GATE 2018 Question on Banker's Algorithm | Deadlock avoidance | Operating System",
        channel: 'Gate Smashers',
        youtubeId: 'k8BHyy6gBls',
        url: 'https://www.youtube.com/watch?v=k8BHyy6gBls',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
        ],
        duration: '16:02',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solved GATE CSE Banker’s Algorithm numerical problem walking through multi-resource matrix verification, testing candidate safe sequences, and determining the minimum available vector required to keep the system in a safe state.',
        keyTakeaways: [
          'Fast exam verification of multiple candidate safe sequences (`<P_a, P_b, ...>`)',
          'Solving reverse Banker’s numericals: finding minimum initial `Available` units for safety',
          'Checking vector inequalities element-by-element across resource types (A, B, C, D)',
          'Avoiding off-by-one and resource-reclamation mistakes under timed exam conditions',
        ],
      },
      {
        id: 'lec-m5-6',
        sourceTrack: 'practice-session',
        title: 'L-4.8: GATE 2018 Question Explaination on deadlock | Operating system',
        channel: 'Gate Smashers',
        youtubeId: '6uEf_F1S-Jo',
        url: 'https://www.youtube.com/watch?v=6uEf_F1S-Jo',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'System Model, Coffman’s 4 Necessary Conditions & Resource Allocation Graphs (RAG)',
          'Deadlock Avoidance: Safe States, Safety Algorithm & Banker’s Algorithm',
        ],
        duration: '22:15',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Dedicated GATE PYQ numerical problem-solving session mastering the Pigeonhole Principle for deadlock-free systems: finding minimum resources required (`∑(k_i - 1) + 1`), maximum processes supported without deadlock, and worst-case deadlock configurations.',
        keyTakeaways: [
          'Deriving `R_min = ∑(k_i - 1) + 1` (minimum resources to guarantee zero deadlock)',
          'Solving inverse exam variants: given `R` resources and max need `k`, find maximum deadlock-free processes `n`',
          'Spotting wording traps between "maximum resources that CAN deadlock" vs "minimum to PREVENT deadlock"',
          'Handling heterogeneous process demands `k_1, k_2, ..., k_n` cleanly in multi-mark numericals',
        ],
      },
    ],
    sections: [
      {
        heading: "System Model, Coffman's 4 Conditions & Resource Allocation Graphs",
        summary:
          'A deadlock cannot happen unless ALL FOUR of Coffman’s necessary conditions hold simultaneously. Resource Allocation Graphs (RAGs) translate allocation states into directed graphs whose cycle structure diagnoses deadlock.',
        keyPoints: [
          "Coffman's 4 Necessary Conditions (ALL 4 required): (1) Mutual Exclusion — at least one resource is non-shareable; (2) Hold and Wait — a process holds ≥1 resource while waiting for additional resources; (3) No Preemption — resources cannot be forcibly revoked, only voluntarily released; (4) Circular Wait — a closed chain P0 → P1 → … → Pn → P0 exists where each waits for a resource held by the next.",
          'Resource Allocation Graph (RAG): Processes are circles, resource types are rectangles containing instance dots. A Request Edge `Pi → Rj` means Pi waits for Rj; an Assignment Edge `Rj → Pi` means an instance of Rj is allocated to Pi.',
          'Cycle Theorem (Crucial Exam Rule): If a RAG contains NO cycle, the system is definitely NOT deadlocked. If a RAG contains a cycle AND every resource type in the cycle has only **1 instance**, deadlock is GUARANTEED (necessary & sufficient). If resources have **multiple instances**, a cycle is necessary but NOT sufficient (another process holding an instance outside the cycle may finish and break the wait).',
          'Pigeonhole Minimum Resource Formula: For `n` processes with maximum demands `k1, k2, …, kn` of a single resource type, the maximum resources that can still deadlock is `∑(ki - 1)`. Adding just ONE more instance guarantees at least one process completes and frees its resources!',
        ],
        formula: 'Deadlock-Free Minimum Resources:  R_min = ∑(k_i - 1) + 1   (or n(k - 1) + 1 when all k_i = k)',
        examTip:
          'Always double-check the wording of Pigeonhole problems! "Maximum resources that CAN still deadlock" = `∑(ki - 1)`. "Minimum resources to GUARANTEE no deadlock" = `∑(ki - 1) + 1`. Being off by 1 is the #1 exam mistake here.',
      },
      {
        heading: 'Deadlock Prevention: Structurally Breaking Coffman Conditions',
        summary:
          'Deadlock prevention enforces static design rules so that at least one of the four Coffman conditions can NEVER hold—eliminating deadlock at design time without needing runtime detection.',
        keyPoints: [
          'Breaking Mutual Exclusion: Only possible for intrinsically shareable resources (e.g., read-only files or spooling a printer). Impossible for mutexes, write locks, or non-shareable hardware.',
          'Breaking Hold and Wait: Require every process to request and acquire ALL needed resources atomically before starting, OR release all currently held resources before requesting new ones. Drawback: poor resource utilization and starvation of resource-heavy processes.',
          'Breaking No Preemption: If a process holding resources requests another unavailable resource, forcibly preempt (release) its currently held resources until all can be acquired together. Practical only for easily saveable/restorable state (CPU registers, memory pages), NOT for printers or mid-write locks.',
          'Breaking Circular Wait (Industry Gold Standard): Impose a strict total ordering `F(R1) < F(R2) < … < F(Rm)` on all lock/resource types and require every process to acquire locks in strictly increasing numerical order. Proof by contradiction: a cycle would imply `F(R0) < F(R1) < … < F(R0)`, which is impossible! Widely enforced in Linux kernel locking (`lockdep`) and database engines.',
        ],
        comparisonTable: {
          headers: ['Strategy', 'Core Mechanism', 'Runtime Cost', 'Resource Utilization', 'Real-World Usage'],
          rows: [
            ['Prevention', 'Break ≥1 Coffman condition (e.g., lock hierarchy)', 'Very Low', 'Low–Moderate (High for lock ordering)', 'Linux kernel (`lockdep`), DB lock ordering'],
            ['Avoidance', 'Check safe state dynamically (Banker’s Algo)', 'O(m·n²) per request', 'Moderate', 'Rare in general OS (max demand unknown)'],
            ['Detection & Recovery', 'Allow deadlock; periodically detect & abort/preempt', 'Periodic O(m·n²)', 'High', 'Relational DBMS (MySQL InnoDB, Postgres)'],
            ['Ignorance (Ostrich)', 'Assume deadlocks are rare; let user/admin intervene', 'Zero', 'Highest', 'General-purpose OSes (Linux, Windows, macOS)'],
          ],
        },
        examTip:
          'If asked why Linux/Windows use the Ostrich Algorithm instead of Banker’s Algorithm for user processes, give TWO concrete reasons: (1) processes rarely know their exact maximum future resource needs in advance, and (2) dynamic resource sets and O(m·n²) per-request overhead are unacceptable on every allocation.',
      },
      {
        heading: "Deadlock Avoidance: Safe States & Dijkstra's Banker's Algorithm",
        summary:
          'Deadlock avoidance requires each process to declare its maximum future resource needs upfront. Before granting any request, the OS checks whether the resulting state remains **safe**—meaning there exists at least one execution order (`<P_i1, P_i2, …, P_in>`) allowing every process to finish even under worst-case demands.',
        keyPoints: [
          'Safe vs Unsafe vs Deadlock Hierarchy: Every Safe state is guaranteed deadlock-free. Every Deadlock state is Unsafe. However, an **Unsafe state is NOT necessarily deadlocked**—it simply means the OS can no longer prevent deadlock if processes demand their full remaining maximum.',
          'Data Structures (`n` processes, `m` resource types): `Available[m]` (currently free units), `Max[n][m]` (declared max demand), `Allocation[n][m]` (currently held), and `Need[n][m] = Max[n][m] - Allocation[n][m]`.',
          'Safety Algorithm (`O(m · n²)`): Initialize `Work = Available` and `Finish[i] = false`. Repeatedly find an unfinished process `Pi` with `Need[i] <= Work`; simulate its completion by setting `Work += Allocation[i]` and `Finish[i] = true`. If all `Finish[i]` become `true`, the state is SAFE.',
          'Resource-Request Algorithm (for request `Req_i` by `Pi`): (1) Verify `Req_i <= Need[i]` (else error—exceeded declared max); (2) Verify `Req_i <= Available` (else `Pi` waits); (3) Pretend to allocate (`Available -= Req_i`, `Allocation[i] += Req_i`, `Need[i] -= Req_i`); (4) Run Safety Algorithm—commit ONLY if safe, else roll back and make `Pi` wait!',
        ],
        codeSnippet: {
          language: 'c',
          title: "Banker's Safety & Resource-Request Algorithm (Pseudocode)",
          code: `bool is_safe_state(int avail[M], int alloc[N][M], int need[N][M], int seq[N]) {
    int work[M]; bool finish[N] = {false};
    memcpy(work, avail, sizeof(work));

    int count = 0;
    while (count < N) {
        bool progressed = false;
        for (int i = 0; i < N; i++) {
            if (!finish[i] && vec_leq(need[i], work, M)) {
                vec_add(work, alloc[i], M); // Reclaim Pi's allocated resources
                finish[i] = true;
                seq[count++] = i;
                progressed = true;
            }
        }
        if (!progressed) return false; // No remaining process can finish -> UNSAFE
    }
    return true; // All N processes completed -> SAFE state!
}`,
        },
        examTip:
          'When solving Banker’s Algorithm by hand, ALWAYS verify `Total = Available + ∑Allocation` first, compute the entire `Need = Max - Allocation` table cleanly, and add `Allocation[i]` (NOT `Max[i]`!) back to `Work` when process `Pi` finishes. Try the interactive Banker’s Simulator lab in this platform to test edge cases!',
      },
      {
        heading: 'Deadlock Detection, Recovery, Livelock & Starvation',
        summary:
          'Systems like relational databases allow deadlocks to occur for high concurrency, periodically run a detection algorithm to identify deadlocked cycles, and execute automated recovery while guarding against rollback starvation.',
        keyPoints: [
          'Single-Instance Detection (Wait-For Graph): Collapse resource nodes out of the RAG so an edge `Pi → Pj` exists whenever `Pi` waits for a resource held by `Pj`. Run DFS cycle detection in `O(n²)` time (or `O(V + E)`).',
          'Multi-Instance Detection (`O(m · n²)`): Mirrors Banker’s Safety Algorithm, but uses the current `Request[n][m]` matrix instead of `Need` (and pre-marks processes with zero `Allocation` as finished). Any process still having `Finish[i] == false` when progress halts is genuinely **deadlocked**.',
          'Recovery via Process Termination: Either abort ALL deadlocked processes at once (fast, expensive lost work) or abort one victim at a time and re-run detection until the cycle breaks—choosing victims by priority, elapsed runtime, remaining work, and resources held.',
          'Recovery via Resource Preemption & Starvation Guard: Select a victim, roll it back to a safe checkpoint (or total restart), and reassign its resources. CRITICAL: Include the **number of rollbacks** in the victim-selection cost function so the same process is not preempted endlessly (starvation).',
        ],
        comparisonTable: {
          headers: ['Failure Mode', 'Thread / Process State', 'CPU Consumed?', 'Underlying Cause', 'Example'],
          rows: [
            ['Deadlock', 'Blocked / Sleeping permanently', 'No (0% CPU)', 'Circular wait on held resources', 'T1 holds A waits B; T2 holds B waits A'],
            ['Livelock', 'Active / Changing state continuously', 'Yes (burns CPU)', 'Over-polite symmetric retry/backoff', 'Two threads release & retry locks in lockstep'],
            ['Starvation', 'Ready / Waiting indefinitely', 'No (never scheduled)', 'Unfair priority or resource scheduling', 'Low-priority task in priority queue without aging'],
          ],
        },
        examTip:
          'Notice the exact structural difference between Banker’s Avoidance and Multi-Instance Detection: Avoidance uses `Need` (future worst-case claim) to test if a state is SAFE; Detection uses `Request` (actual current pending requests) to test if processes are ALREADY DEADLOCKED.',
      },
    ],
    quiz: [
      {
        id: 'q-m5-1',
        topicId: 'deadlocks',
        question:
          "Which of the following is NOT one of Coffman's four necessary conditions for a deadlock to occur?",
        options: [
          'Mutual Exclusion',
          'Hold and Wait',
          'Circular Wait',
          'Starvation (Indefinite Postponement)',
        ],
        correctIndex: 3,
        difficulty: 'Foundational',
        explanation:
          "Coffman's four necessary conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Starvation is a separate liveness problem in scheduling/allocation, not a necessary condition for deadlock.",
        conceptTag: "Coffman's 4 Conditions",
      },
      {
        id: 'q-m5-2',
        topicId: 'deadlocks',
        question:
          'A Resource Allocation Graph (RAG) contains the directed cycle P1 → R1 → P2 → R2 → P1. Under which condition is this cycle BOTH necessary and sufficient to guarantee that a deadlock exists?',
        options: [
          'Always—every cycle in any RAG guarantees a deadlock regardless of instance counts.',
          'When every resource type participating in the cycle has exactly ONE instance.',
          'Only when the total number of processes exceeds the total number of resource types.',
          'Only when Banker’s Algorithm is disabled in the kernel.',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'With single-instance resources, a cycle in the RAG is both necessary and sufficient for deadlock. When resource types have multiple instances, another process outside the cycle might hold an instance of R1 or R2, finish, and release it—breaking the cycle without deadlock.',
        conceptTag: 'Resource Allocation Graph Theorem',
      },
      {
        id: 'q-m5-3',
        topicId: 'deadlocks',
        question:
          'A system contains 3 processes P1, P2, and P3 whose maximum demands for a single resource type R are 4, 5, and 6 units respectively. What is the MINIMUM number of units of R needed to guarantee the system is always deadlock-free?',
        options: ['12', '13', '14', '15'],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'In the worst deadlock state, each process holds one fewer unit than its maximum demand: (4 - 1) + (5 - 1) + (6 - 1) = 3 + 4 + 5 = 12 units (all three are stuck waiting for 1 more unit). Adding 1 extra unit (12 + 1 = 13) guarantees by the pigeonhole principle that at least one process reaches its maximum demand, finishes, and releases its units for the others.',
        conceptTag: 'Minimum Deadlock-Free Resources',
      },
      {
        id: 'q-m5-4',
        topicId: 'deadlocks',
        question:
          "Consider a system with 4 processes (P0–P3) and 3 resource types (A, B, C) with Available = (2, 2, 2). Using Banker's Safety Algorithm on the snapshot below, is the system in a safe state and what is the safe sequence?",
        codeBlock: `Process | Allocation (A B C) | Max (A B C)
--------+--------------------+------------
  P0    |     1  1  0        |   5  4  2
  P1    |     2  0  1        |   3  2  2
  P2    |     3  1  2        |   9  2  4
  P3    |     1  1  1        |   4  3  3`,
        options: [
          'Safe; unique safe sequence is <P1, P3, P0, P2>',
          'Safe; unique safe sequence is <P1, P0, P3, P2>',
          'Safe; unique safe sequence is <P3, P1, P0, P2>',
          'Unsafe; P2 can never acquire enough instances of resource A',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'Compute Need = Max - Allocation: P0=(4,3,2), P1=(1,2,1), P2=(6,1,2), P3=(3,2,2). Start Work=(2,2,2): (1) Only P1 (1,2,1) <= (2,2,2) qualifies -> Work=(2,2,2)+(2,0,1)=(4,2,3). (2) P0 fails B (3>2) and P2 fails A (6>4); only P3 (3,2,2) <= (4,2,3) qualifies -> Work=(4,2,3)+(1,1,1)=(5,3,4). (3) P2 fails A (6>5); only P0 (4,3,2) <= (5,3,4) qualifies -> Work=(5,3,4)+(1,1,0)=(6,4,4). (4) P2 (6,1,2) <= (6,4,4) qualifies -> Work=(9,5,6). Unique safe sequence: <P1, P3, P0, P2>.',
        conceptTag: "Banker's Algorithm Trace",
      },
      {
        id: 'q-m5-5',
        topicId: 'deadlocks',
        question:
          'Which statement accurately describes the relationship between **unsafe states** and **deadlock states** in deadlock avoidance?',
        options: [
          'An unsafe state is identical to a deadlock state; entering an unsafe state freezes all processes immediately.',
          'A safe state can still transition into a deadlock if processes make legal requests within their declared Max.',
          'Every deadlock state is unsafe, but NOT every unsafe state is deadlocked—an unsafe state means the OS can no longer guarantee avoidance if processes demand their full remaining Max.',
          'Safe states and unsafe states are disjoint from deadlocks because Banker’s Algorithm is a recovery mechanism.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Deadlock states are a strict subset of unsafe states. From an unsafe state, processes might still voluntarily release resources early and complete without deadlocking, but the OS cannot guarantee freedom from deadlock under worst-case future requests.',
        conceptTag: 'Safe vs Unsafe States',
      },
      {
        id: 'q-m5-6',
        topicId: 'deadlocks',
        question:
          'In production kernels (e.g., Linux VFS) and database engines, why is imposing a **strict global lock hierarchy** (acquiring locks in increasing numerical ID order) the preferred deadlock-prevention strategy?',
        options: [
          'It breaks Mutual Exclusion so multiple threads can modify critical data simultaneously.',
          'It mathematically breaks Circular Wait by transitivity of `<` with zero runtime cycle-detection overhead and without hurting resource utilization like atomic all-at-once acquisition.',
          'It breaks No Preemption by forcibly unlocking mutexes held for more than 10 ms.',
          'It automatically transforms every lock into a wait-free atomic instruction.',
        ],
        correctIndex: 1,
        difficulty: 'Advanced / Interview',
        explanation:
          'If every process acquires locks strictly in ascending order `F(R_a) < F(R_b)`, a circular wait `R0 → R1 → … → R0` would imply `F(R0) < F(R0)`, which is impossible. Unlike disabling Hold-and-Wait, lock ordering preserves high concurrency and adds zero runtime overhead.',
        conceptTag: 'Deadlock Prevention (Lock Ordering)',
      },
      {
        id: 'q-m5-7',
        topicId: 'deadlocks',
        question:
          'What is the worst-case time complexity of the multi-instance deadlock detection algorithm (with `n` processes and `m` resource types), and what hazard must recovery via resource preemption guard against?',
        options: [
          'O(n + m); must guard against memory fragmentation.',
          'O(m · n); must guard against priority inversion.',
          'O(n³); must guard against livelock in the idle loop.',
          'O(m · n²); must guard against **starvation** caused by repeatedly selecting the same lowest-cost process as the preemption victim (prevented by factoring rollback count into victim cost).',
        ],
        correctIndex: 3,
        difficulty: 'Advanced / Interview',
        explanation:
          'Each of up to `n` iterations scans up to `n` unfinished processes and compares `m`-element vectors, yielding `O(m · n²)`. If victim selection uses only static criteria (like minimum resources held), the same process could be rolled back endlessly—starving it unless rollback count increases its victim cost.',
        conceptTag: 'Detection Complexity & Recovery Starvation',
      },
      {
        id: 'q-m5-8',
        topicId: 'deadlocks',
        question:
          'A system has `12` identical units of a non-shareable resource `R`, and every concurrent process requires at most `4` units of `R` to complete. What is the **MAXIMUM** number of concurrent processes `n` that can run while strictly guaranteeing zero deadlock?',
        options: ['2', '3', '4', '6'],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'To guarantee zero deadlock under worst-case hold-and-wait, we need `n(k - 1) + 1 <= R`. Substituting `k = 4` and `R = 12`: `3n + 1 <= 12 => 3n <= 11 => n <= 3`. With `n = 3`, at most `3 × 3 = 9` units can be held without finishing, leaving 3 free units so at least one process finishes; with `n = 4`, each process could hold 3 units (`4 × 3 = 12`) and deadlock.',
        conceptTag: 'Pigeonhole Max Deadlock-Free Processes',
      },
      {
        id: 'q-m5-9',
        topicId: 'deadlocks',
        question:
          'In a Resource Allocation Graph, resource types `R1` and `R2` each have **2 instances**. `R1` has assignment edges to `P1` and `P2`; `R2` has assignment edges to `P3` and `P4`. `P1` has a request edge to `R2`, and `P3` has a request edge to `R1`, while `P2` and `P4` have NO outgoing request edges. Although `P1 → R2 → P3 → R1 → P1` forms a cycle, what is the true system state?',
        options: [
          'Deadlocked — every cycle in a Resource Allocation Graph guarantees deadlock.',
          'Deadlocked — `P1` and `P3` can never acquire `R2` and `R1` respectively.',
          'NOT deadlocked — `P2` (or `P4`) has no pending requests, so it can finish and release its instance of `R1` (or `R2`), breaking the wait and proving that a cycle in a multi-instance RAG is necessary but NOT sufficient for deadlock.',
          'Unsafe — single-instance Wait-For Graphs must be used to abort `P2` first.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Because `P2` holds an instance of `R1` without waiting on anything, `P2` finishes and releases `R1`, allowing `P3` to finish and release `R2` for `P1` (likewise `P4` releases `R2` for `P1`). Thus in a multi-instance RAG, a cycle does NOT guarantee deadlock.',
        conceptTag: 'Multi-Instance RAG Cycle Proof',
      },
      {
        id: 'q-m5-10',
        topicId: 'deadlocks',
        question:
          'A deadlock-prevention protocol forces every process to request and acquire ALL resources it needs atomically before execution begins (or release every currently held resource before requesting any new one). Which Coffman condition does this break, and what are its main drawbacks?',
        options: [
          'Breaks **Hold and Wait**; suffers from poor resource utilization (resources sit idle until needed) and potential **starvation** of processes requiring many popular resources.',
          'Breaks **Circular Wait**; guarantees optimal resource utilization with zero starvation.',
          'Breaks **Mutual Exclusion**; allows multiple writers to share non-shareable locks concurrently.',
          'Breaks **No Preemption**; forces the kernel to checkpoint and roll back every system call.',
        ],
        correctIndex: 0,
        difficulty: 'Foundational',
        explanation:
          'Requiring all-or-nothing upfront allocation ensures a process never holds some resources while waiting for others, structurally eliminating **Hold and Wait**. However, resources held long before actual use lower utilization, and processes needing many scarce resources may starve indefinitely.',
        conceptTag: 'Deadlock Prevention (Hold-and-Wait)',
      },
      {
        id: 'q-m5-11',
        topicId: 'deadlocks',
        question:
          "Consider the safe Banker's Algorithm state below with `Available = (2, 1, 1)`. Evaluate two independent candidate requests from this initial state: **Request X**: `P0` requests `(1, 1, 0)`; **Request Y**: `P1` requests `(1, 0, 1)`. Which decision does Banker's Resource-Request Algorithm make?",
        codeBlock: `Process | Allocation (A B C) | Max (A B C)
--------+--------------------+------------
  P0    |     1  0  2        |   3  2  2
  P1    |     2  1  1        |   3  2  2
  P2    |     1  1  0        |   4  2  2`,
        options: [
          'Grant BOTH Request X and Request Y because both satisfy `Req <= Need` and `Req <= Available`.',
          'Deny BOTH Request X and Request Y because both lead to unsafe states.',
          'Grant Request X (safe sequence `<P0, P1, P2>`) and Deny Request Y (unsafe).',
          'Deny Request X (tentative `Available = (1, 0, 1)` leaves zero instances of B while every process needs `B >= 1`, so unsafe) and Grant Request Y (tentative `Available = (1, 1, 0)` remains safe via `<P1, P0, P2>`).',
        ],
        correctIndex: 3,
        difficulty: 'Advanced / Interview',
        explanation:
          'Initial `Need = Max - Allocation`: `P0=(2,2,0)`, `P1=(1,1,1)`, `P2=(3,1,2)`. For Request X (`P0` asks `(1,1,0)`): tentative `Available = (1,0,1)` and `Need[P0] = (1,1,0)`; every process still needs at least 1 unit of B while `Available_B = 0` -> UNSAFE -> Deny! For Request Y (`P1` asks `(1,0,1)`): tentative `Available = (1,1,0)`, `Allocation[P1] = (3,1,2)`, `Need[P1] = (0,1,0) <= (1,1,0)` -> `P1` finishes -> `Work = (4,2,2)` -> `P0` and `P2` finish -> SAFE (`<P1, P0, P2>`) -> Grant!',
        conceptTag: "Banker's Resource-Request Numerical",
      },
      {
        id: 'q-m5-12',
        topicId: 'deadlocks',
        question:
          'Run the **Multi-Instance Deadlock Detection Algorithm** on the snapshot below with `Available = (0, 0, 0)`. Which exact set of processes is currently **deadlocked**?',
        codeBlock: `Process | Allocation (A B C) | Request (A B C)
--------+--------------------+----------------
  P0    |     0  1  0        |    0  0  0
  P1    |     2  0  0        |    1  0  2
  P2    |     0  0  1        |    0  1  0
  P3    |     1  0  1        |    2  0  0`,
        options: [
          'None — all four processes can finish in order `<P0, P2, P1, P3>`.',
          'Only `{P3}` is deadlocked.',
          '`{P1, P3}` are deadlocked (only `P0` and `P2` can finish).',
          'All four processes `{P0, P1, P2, P3}` are deadlocked because `Available = (0, 0, 0)`.',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Start `Work = (0, 0, 0)`. (1) `P0` has `Request = (0,0,0) <= (0,0,0)` -> `Finish[P0] = true`, `Work = (0,0,0) + (0,1,0) = (0,1,0)`. (2) `P2` has `Request = (0,1,0) <= (0,1,0)` -> `Finish[P2] = true`, `Work = (0,1,0) + (0,0,1) = (0,1,1)`. (3) Neither `P1` (`Request = (1,0,2)`) nor `P3` (`Request = (2,0,0)`) satisfies `Request <= (0,1,1)`. Therefore `Finish` remains `false` for `P1` and `P3`, meaning `{P1, P3}` are deadlocked (aborting either one frees enough resources for the other to complete).',
        conceptTag: 'Deadlock Detection & Recovery Numerical',
      },
    ],
  },

  // ============================================================================
  // MODULE 6: CPU Scheduling Algorithms
  // ============================================================================
  {
    id: 'cpu-scheduling',
    moduleNumber: 6,
    unitGroup: 'Concurrency & Scheduling',
    title: 'CPU Scheduling Algorithms, MLFQ, Linux CFS/EEVDF & Real-Time Scheduling',
    shortTitle: 'CPU Scheduling Algorithms',
    syllabusCoverage: [
      'CPU-I/O Burst Cycle, Preemptive vs Non-Preemptive Scheduling & Dispatcher Latency',
      'Scheduling Criteria: CPU Utilization, Throughput, Turnaround, Waiting & Response Time',
      'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
      'Multilevel Queue (MLQ), Multilevel Feedback Queue (MLFQ) & Linux CFS / EEVDF',
      'Real-Time Scheduling (RMS & EDF Utilization Bounds) & Multiprocessor Scheduling',
    ],
    estimatedMinutes: 80,
    examWeightage: 'Very High',
    interviewFrequency: 'Very High',
    textbookRefs: [
      'Silberschatz, Galvin & Gagne (9th Ed.) — Ch. 6 (CPU Scheduling)',
      'Tanenbaum & Bos (4th Ed.) — Ch. 2.4 (Scheduling)',
      'Stallings (9th Ed.) — Ch. 9 (Uniprocessor Scheduling) & Ch. 10 (Multiprocessor & Real-Time)',
      'Deitel, Deitel & Choffnes (3rd Ed.) — Ch. 8 (Processor Scheduling)',
    ],
    overview:
      'CPU scheduling determines which ready process or thread runs on each processor core next—directly shaping throughput, interactive responsiveness, and fairness. This module progresses from Gantt-chart fundamentals (FCFS, SJF, SRTF, Priority, Round Robin) through adaptive Multilevel Feedback Queues, Linux’s Completely Fair Scheduler (CFS) and EEVDF, and hard real-time schedulers (RMS and EDF)—paired with our interactive CPU Scheduling Visualizer.',
    relatedLabId: 'cpu',
    lectures: [
      {
        id: 'lec-16',
        courseLecNumber: 16,
        sourceTrack: 'core-lectures',
        title: 'Lec 16 · OS13 - CPU Scheduler and Dispatcher',
        channel: 'OS Course',
        youtubeId: 'XOYYLafVrBY',
        url: 'https://www.youtube.com/watch?v=XOYYLafVrBY',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'CPU-I/O Burst Cycle, Preemptive vs Non-Preemptive Scheduling & Dispatcher Latency',
          'Short-Term Scheduler & Dispatcher',
        ],
        duration: '8:03',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains how the short-term CPU scheduler selects ready processes and how the dispatcher performs context switching, mode switching, and jump-to-PC resumption.',
        keyTakeaways: [
          'Separates scheduling policy decisions (which process runs next) from dispatcher mechanics (switching control)',
          'Defines dispatch latency and explains the four state transitions where preemptive vs non-preemptive scheduling fires',
        ],
      },
      {
        id: 'lec-17',
        courseLecNumber: 17,
        sourceTrack: 'core-lectures',
        title: 'Lec 17 · OS14 - CPU Scheduling Criteria',
        channel: 'OS Course',
        youtubeId: 'r8fo_ylg9QQ',
        url: 'https://www.youtube.com/watch?v=r8fo_ylg9QQ',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Scheduling Criteria: CPU Utilization, Throughput, Turnaround, Waiting & Response Time',
          'TAT, Waiting Time & Response Time Formulas',
        ],
        duration: '6:50',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Defines the five core CPU scheduling metrics—CPU utilization, throughput, turnaround time, waiting time, and response time—along with their optimization goals.',
        keyTakeaways: [
          'Establishes standard exam equations: TAT = CT - AT, WT = TAT - BT, and RT = First Run - AT',
          'Contrasts maximizing utilization and throughput against minimizing turnaround, waiting, and interactive response times',
        ],
      },
      {
        id: 'lec-18',
        courseLecNumber: 18,
        sourceTrack: 'core-lectures',
        title: 'Lec 18 · OS15 - First Come First Served (FCFS) Scheduling | Convoy Effect | Solved Example',
        channel: 'OS Course',
        youtubeId: 'fLo_6CEBLNM',
        url: 'https://www.youtube.com/watch?v=fLo_6CEBLNM',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Scheduling Criteria: CPU Utilization, Throughput, Turnaround, Waiting & Response Time',
        ],
        duration: '11:53',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Works through First-Come First-Served (FCFS) scheduling with a complete Gantt chart example and demonstrates how long CPU bursts trigger the Convoy Effect.',
        keyTakeaways: [
          'Computes completion, turnaround, and waiting times step-by-step on a non-preemptive FIFO ready queue',
          'Shows how reordering a single long burst behind short jobs dramatically lowers average waiting time',
        ],
      },
      {
        id: 'lec-19',
        courseLecNumber: 19,
        sourceTrack: 'core-lectures',
        title: 'Lec 19 · OS16a - Non-preemptive Shortest Job First (SJF) | Solved Example',
        channel: 'OS Course',
        youtubeId: 'TC6CcmwRph8',
        url: 'https://www.youtube.com/watch?v=TC6CcmwRph8',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Non-Preemptive Shortest Job First (SJF)',
        ],
        duration: '12:05',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Demonstrates non-preemptive Shortest Job First (SJF) scheduling on a worked numerical example with arrival times, Gantt chart construction, and average waiting time calculation.',
        keyTakeaways: [
          'Selects the shortest burst only among processes already present in the ready queue at decision time',
          'Explains why SJF achieves optimal non-preemptive average waiting time but risks starving long jobs',
        ],
      },
      {
        id: 'lec-20',
        courseLecNumber: 20,
        sourceTrack: 'core-lectures',
        title: 'Lec 20 · OS16b - Preemptive Shortest Job First (SJF) | Solved Example',
        channel: 'OS Course',
        youtubeId: 'qpgXKIsqJGY',
        url: 'https://www.youtube.com/watch?v=qpgXKIsqJGY',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Preemptive SJF / SRTF Gantt Trace',
        ],
        duration: '9:19',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Walks through preemptive Shortest Job First (SRTF) scheduling via a worked numerical example showing arrival-triggered preemptions and remaining-burst updates.',
        keyTakeaways: [
          'Tracks remaining burst times at every arrival event to decide whether to preempt the running process',
          'Computes exact turnaround, waiting, and response times across fragmented Gantt chart intervals',
        ],
      },
      {
        id: 'lec-21',
        courseLecNumber: 21,
        sourceTrack: 'core-lectures',
        title: 'Lec 21 · OS16c - Solved Example | Preemptive Shortest Job First (SJF) | GATE',
        channel: 'OS Course',
        youtubeId: 'R9qQjQ-ARmU',
        url: 'https://www.youtube.com/watch?v=R9qQjQ-ARmU',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'GATE PYQ: Preemptive SJF',
        ],
        duration: '3:42',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves a GATE previous-year question on preemptive SJF scheduling, emphasizing clean arrival tracking, tie-breaking rules, and average waiting time verification.',
        keyTakeaways: [
          'Applies FCFS tie-breaking cleanly whenever two ready processes have identical remaining burst time',
          'Demonstrates a fast tabular check for verifying completion and waiting times in GATE numericals',
        ],
      },
      {
        id: 'lec-22',
        courseLecNumber: 22,
        sourceTrack: 'core-lectures',
        title: 'Lec 22 · OS16d - Solved Example 1 | Shortest Remaining Time First Scheduling | GATE',
        channel: 'OS Course',
        youtubeId: 'GgQ84VDGvUw',
        url: 'https://www.youtube.com/watch?v=GgQ84VDGvUw',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'GATE PYQ: SRTF Numerical 1',
        ],
        duration: '7:12',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Works through GATE Solved Example 1 on Shortest Remaining Time First (SRTF), tracing preemption points and calculating exact turnaround and waiting metrics.',
        keyTakeaways: [
          'Shows why preemption occurs only when a newly arrived burst is strictly less than the current remaining burst',
          'Highlights common arithmetic checks such as verifying total busy time equals sum of all burst times',
        ],
      },
      {
        id: 'lec-23',
        courseLecNumber: 23,
        sourceTrack: 'core-lectures',
        title: 'Lec 23 · OS16e - Solved Example 2 | Shortest Remaining Time | GATE',
        channel: 'OS Course',
        youtubeId: 'xvYRTRYLS08',
        url: 'https://www.youtube.com/watch?v=xvYRTRYLS08',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'GATE PYQ: SRTF Numerical 2',
        ],
        duration: '6:05',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 2 on Shortest Remaining Time First (SRTF), reinforcing accurate Gantt charting under tightly staggered process arrivals.',
        keyTakeaways: [
          'Tracks interleaved remaining times cleanly when multiple short jobs arrive consecutively',
          'Demonstrates how to extract average turnaround time and context-switch counts directly from the Gantt chart',
        ],
      },
      {
        id: 'lec-24',
        courseLecNumber: 24,
        sourceTrack: 'core-lectures',
        title: 'Lec 24 · OS16f - Solved Example | Longest Remaining Time Scheduling | GATE',
        channel: 'OS Course',
        youtubeId: 'eFoEexhL8Qw',
        url: 'https://www.youtube.com/watch?v=eFoEexhL8Qw',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'GATE PYQ: Longest Remaining Time First (LRTF)',
        ],
        duration: '5:21',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves a GATE exam problem on Longest Remaining Time First (LRTF) scheduling, illustrating unit-by-unit tie-breaking and preemption dynamics.',
        keyTakeaways: [
          'Shows how LRTF frequently alternates among processes once their remaining times equalize',
          'Applies lowest-PID tie-breaking carefully at every time unit to compute exact completion and turnaround times',
        ],
      },
      {
        id: 'lec-25',
        courseLecNumber: 25,
        sourceTrack: 'core-lectures',
        title: 'Lec 25 · OS17a - Introduction to Round Robin (RR) Scheduling',
        channel: 'OS Course',
        youtubeId: '58LBDEliqIg',
        url: 'https://www.youtube.com/watch?v=58LBDEliqIg',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Time Quantum & Context-Switch Trade-off',
        ],
        duration: '10:01',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces Round Robin (RR) preemptive scheduling for time-sharing systems and analyzes how the time quantum governs response time versus context-switch overhead.',
        keyTakeaways: [
          'Explains circular FIFO ready-queue cycling so every ready process receives bounded interactive response time',
          'Shows why very large quanta degenerate into FCFS while overly tiny quanta waste CPU cycles on switching',
        ],
      },
      {
        id: 'lec-26',
        courseLecNumber: 26,
        sourceTrack: 'core-lectures',
        title: 'Lec 26 · OS17b - Solved Example 1 | Round Robin Scheduling',
        channel: 'OS Course',
        youtubeId: 'ig4Lg7s4vF0',
        url: 'https://www.youtube.com/watch?v=ig4Lg7s4vF0',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Round Robin Ready-Queue Tracing',
        ],
        duration: '7:02',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Works through Solved Example 1 on Round Robin scheduling, pairing an explicit FIFO ready queue with the Gantt chart to compute CT, TAT, and WT accurately.',
        keyTakeaways: [
          'Maintains a step-by-step ready queue so newly arriving processes are enqueued before quantum-expired ones',
          'Calculates exact waiting and turnaround times when processes complete mid-quantum',
        ],
      },
      {
        id: 'lec-27',
        courseLecNumber: 27,
        sourceTrack: 'core-lectures',
        title: 'Lec 27 · OS17c - Solved Example 2 | Round Robin Scheduling | GATE',
        channel: 'OS Course',
        youtubeId: '4YJJ0IlX6d4',
        url: 'https://www.youtube.com/watch?v=4YJJ0IlX6d4',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'GATE PYQ: Round Robin',
        ],
        duration: '5:38',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves GATE Solved Example 2 on Round Robin scheduling, focusing on simultaneous arrival/expiry tie handling and rapid exam metric calculation.',
        keyTakeaways: [
          'Demonstrates exact ready-queue ordering when a new arrival coincides with a time-quantum expiration',
          'Verifies turnaround time, waiting time, and total context switches for GATE-style scoring',
        ],
      },
      {
        id: 'lec-28',
        courseLecNumber: 28,
        sourceTrack: 'core-lectures',
        title: 'Lec 28 · OS18a - Non-preemptive Priority Scheduling | Solved Example',
        channel: 'OS Course',
        youtubeId: 'NvFYjBaF3wk',
        url: 'https://www.youtube.com/watch?v=NvFYjBaF3wk',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Starvation & Aging',
        ],
        duration: '12:59',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Walks through non-preemptive Priority Scheduling with a worked example, clarifying priority conventions, starvation of low-priority jobs, and aging mitigation.',
        keyTakeaways: [
          'Traces non-preemptive priority selection among arrived processes and computes exact TAT and WT',
          'Explains how indefinite blocking (starvation) arises and how aging gradually boosts waiting-job priority',
        ],
      },
      {
        id: 'lec-29',
        courseLecNumber: 29,
        sourceTrack: 'core-lectures',
        title: 'Lec 29 · OS18b - Preemptive Priority Scheduling | Solved Example',
        channel: 'OS Course',
        youtubeId: 'UC8KF3SAEUc',
        url: 'https://www.youtube.com/watch?v=UC8KF3SAEUc',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Preemptive Priority Scheduling',
        ],
        duration: '7:16',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Works through a Preemptive Priority Scheduling example where higher-priority arrivals immediately interrupt lower-priority processes mid-burst.',
        keyTakeaways: [
          'Traces arrival-triggered preemptions and remaining-burst updates across multiple priority levels',
          'Contrasts preemptive versus non-preemptive priority Gantt charts and resulting response times',
        ],
      },
      {
        id: 'lec-30',
        courseLecNumber: 30,
        sourceTrack: 'core-lectures',
        title: 'Lec 30 · OS19a - Multilevel, Multilevel Feedback Scheduling',
        channel: 'OS Course',
        youtubeId: 'rAUzxNouH0g',
        url: 'https://www.youtube.com/watch?v=rAUzxNouH0g',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Multilevel Queue (MLQ), Multilevel Feedback Queue (MLFQ) & Linux CFS / EEVDF',
          'Queue Demotion & Aging Promotion',
        ],
        duration: '8:49',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Compares static Multilevel Queue (MLQ) scheduling with adaptive Multilevel Feedback Queue (MLFQ) scheduling that promotes and demotes processes dynamically.',
        keyTakeaways: [
          'Explains how MLQ partitions foreground interactive and background batch classes with fixed queue assignment',
          'Shows how MLFQ uses progressive quanta, demotion, and aging boosts to favor I/O-bound jobs without starvation',
        ],
      },
      {
        id: 'lec-31',
        courseLecNumber: 31,
        sourceTrack: 'core-lectures',
        title: 'Lec 31 · OS19b - Solved example | Multilevel Feedback Queue Scheduling',
        channel: 'OS Course',
        youtubeId: 'y7LrZms1azA',
        url: 'https://www.youtube.com/watch?v=y7LrZms1azA',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Multilevel Queue (MLQ), Multilevel Feedback Queue (MLFQ) & Linux CFS / EEVDF',
          'MLFQ Worked Numerical Trace',
        ],
        duration: '10:47',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Walks through a worked Multilevel Feedback Queue (MLFQ) numerical example tracing queue demotions, escalating time quanta, and final completion order.',
        keyTakeaways: [
          'Tracks process movement across priority tiers as CPU-bound tasks exhaust their assigned queue quanta',
          'Computes turnaround and waiting times across multi-tier RR and FCFS queues step by step',
        ],
      },
      {
        id: 'lec-32',
        courseLecNumber: 32,
        sourceTrack: 'core-lectures',
        title: 'Lec 32 · OS20 - Scheduling Real Time Process',
        channel: 'OS Course',
        youtubeId: 'K61uB85rwi4',
        url: 'https://www.youtube.com/watch?v=K61uB85rwi4',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Real-Time Scheduling (RMS & EDF Utilization Bounds) & Multiprocessor Scheduling',
          'Hard vs Soft Real-Time Deadlines',
        ],
        duration: '6:55',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Introduces real-time operating systems, distinguishing soft versus hard real-time deadlines, periodic task parameters, and interrupt/dispatch latency constraints.',
        keyTakeaways: [
          'Defines periodic task execution time (C), deadline (D), and period (P) alongside hard vs soft real-time guarantees',
          'Explains why predictable interrupt latency and bounded dispatch latency are mandatory for real-time kernels',
        ],
      },
      {
        id: 'lec-33',
        courseLecNumber: 33,
        sourceTrack: 'core-lectures',
        title: 'Lec 33 · OS21 - Rate Monotonic Scheduling | Real Time Process',
        channel: 'OS Course',
        youtubeId: 'a3XqpyEW3ns',
        url: 'https://www.youtube.com/watch?v=a3XqpyEW3ns',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Real-Time Scheduling (RMS & EDF Utilization Bounds) & Multiprocessor Scheduling',
          'Rate Monotonic Scheduling (RMS)',
        ],
        duration: '10:57',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Covers Rate Monotonic Scheduling (RMS) static-priority assignment (shorter period = higher priority) and the Liu-Layland CPU utilization schedulability bound.',
        keyTakeaways: [
          'Shows how RMS assigns fixed priorities inversely proportional to task period and preempts longer-period tasks',
          'Applies the RMS sufficient utilization bound n(2^(1/n) - 1) (~69.3% as n grows) to test schedulability',
        ],
      },
      {
        id: 'lec-34',
        courseLecNumber: 34,
        sourceTrack: 'core-lectures',
        title: 'Lec 34 · OS21a - Solved Example | Rate Monotonic Scheduling | GATE',
        channel: 'OS Course',
        youtubeId: '8vSGKLMJiY8',
        url: 'https://www.youtube.com/watch?v=8vSGKLMJiY8',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Real-Time Scheduling (RMS & EDF Utilization Bounds) & Multiprocessor Scheduling',
          'GATE PYQ: Rate Monotonic Scheduling',
        ],
        duration: '6:02',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Solves a GATE previous-year question on Rate Monotonic Scheduling, checking CPU utilization and constructing the periodic schedule timeline to verify deadlines.',
        keyTakeaways: [
          'Evaluates total periodic utilization ∑(C_i / P_i) against the RMS bound before drawing the hyperperiod timeline',
          'Verifies whether all periodic instances meet their deadlines even when utilization falls between the RMS bound and 1.0',
        ],
      },
      {
        id: 'lec-35',
        courseLecNumber: 35,
        sourceTrack: 'core-lectures',
        title: 'Lec 35 · OS22 - Earliest Deadline First (EDF) Scheduling | Real Time Process',
        channel: 'OS Course',
        youtubeId: 'lZdS9offd5s',
        url: 'https://www.youtube.com/watch?v=lZdS9offd5s',
        playlistUrl: 'https://www.youtube.com/playlist?list=PL1XjRDnU2tOipNUtu22aHUGC4SADqHrYF',
        playlistTitle: 'Complete Operating Systems Lectures (Lec 1–111)',
        coveredSubtopics: [
          'Real-Time Scheduling (RMS & EDF Utilization Bounds) & Multiprocessor Scheduling',
          'Earliest Deadline First (EDF)',
        ],
        duration: '6:27',
        level: 'Core & Exam Focus',
        isProblemSolving: false,
        summary:
          'Explains Earliest Deadline First (EDF) dynamic-priority real-time scheduling and proves why it achieves up to 100% theoretical uniprocessor CPU utilization.',
        keyTakeaways: [
          'Assigns highest priority dynamically to whichever ready task has the closest absolute deadline',
          'Demonstrates cases where EDF successfully schedules periodic task sets that miss deadlines under static RMS',
        ],
      },
      {
        id: 'lec-m6-2',
        sourceTrack: 'practice-session',
        title: 'L-2.3: First Come First Serve(FCFS) CPU Scheduling Algorithm with Example',
        channel: 'Gate Smashers',
        youtubeId: 'MZdVAVMgNpA',
        url: 'https://www.youtube.com/watch?v=MZdVAVMgNpA',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
          'Scheduling Criteria: CPU Utilization, Throughput, Turnaround, Waiting & Response Time',
        ],
        duration: '10:34',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Worked numerical walkthrough of First-Come First-Served (FCFS) scheduling with non-zero arrival times, CPU idle gaps, Gantt chart construction, CT/TAT/WT calculations, and a crystal-clear demonstration of the Convoy Effect.',
        keyTakeaways: [
          'Drawing exact FCFS Gantt charts including CPU idle intervals when no ready process has arrived',
          'Computing Completion Time, Turnaround Time, and Waiting Time cleanly in tabular form',
          'Why one long CPU-bound job at the head of the queue triggers the Convoy Effect',
          'Why FCFS is starvation-free yet suboptimal for average waiting time and interactive response',
        ],
      },
      {
        id: 'lec-m6-3',
        sourceTrack: 'practice-session',
        title: 'Shortest Job First Scheduling (Solved Problem 1)',
        channel: 'Neso Academy',
        youtubeId: 'lpM14aWgl3Q',
        url: 'https://www.youtube.com/watch?v=lpM14aWgl3Q',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O',
        playlistTitle: 'Operating System — Neso Academy (Complete CPU Scheduling Unit)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
        ],
        duration: '11:59',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Dedicated solved numerical on Non-Preemptive Shortest Job First (SJF) scheduling with staggered arrival times, handling arrival-gated ready queues, tie-breaking rules, Gantt chart verification, and average WT/TAT calculations.',
        keyTakeaways: [
          'Selecting the shortest burst ONLY among processes that have already arrived (`AT <= current_time`)',
          'Applying FCFS tie-breaking cleanly when two ready processes share identical burst times',
          'Why Non-Preemptive SJF minimizes average waiting time among non-preemptive policies',
          'Understanding why SJF needs exponential-averaging burst prediction and risks starving long jobs',
        ],
      },
      {
        id: 'lec-m6-4',
        sourceTrack: 'practice-session',
        title: 'L-2.5: Shortest Remaining Time First (SJF With Preemption) Scheduling Algorithm with  Example | OS',
        channel: 'Gate Smashers',
        youtubeId: 'hoN7_VMzw_g',
        url: 'https://www.youtube.com/watch?v=hoN7_VMzw_g',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
        ],
        duration: '13:37',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Step-by-step solved numerical of Preemptive SJF / Shortest Remaining Time First (SRTF), tracking remaining burst times at every new arrival timestamp, counting preemptions, and verifying globally optimal average waiting time.',
        keyTakeaways: [
          'Tick-by-tick remaining-burst tracking whenever a new process arrives in the ready queue',
          'Why preemption triggers ONLY if a newly arrived burst is strictly shorter than remaining time',
          'Distinguishing Response Time from Waiting Time on preempted SRTF Gantt charts',
          'Verifying `∑TAT - ∑WT == ∑BT` to catch arithmetic mistakes in exam numericals',
        ],
      },
      {
        id: 'lec-m6-5',
        sourceTrack: 'practice-session',
        title: 'L-2.7: Round Robin(RR) CPU Scheduling Algorithm with  Example',
        channel: 'Gate Smashers',
        youtubeId: 'TxjIlNYRZ5M',
        url: 'https://www.youtube.com/watch?v=TxjIlNYRZ5M',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
        playlistTitle: 'Operating System (Complete Playlist) — Gate Smashers',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
        ],
        duration: '16:23',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Complete exam numerical walkthrough of Round Robin (RR) scheduling using the Ready Queue + Running Queue tracing technique, handling exact tie-breaking between newly arriving processes and quantum-expired processes.',
        keyTakeaways: [
          'Maintaining an explicit FIFO Ready Queue alongside the Gantt chart to eliminate RR ordering errors',
          'Standard exam convention: enqueue newly arrived processes BEFORE re-enqueueing the preempted job',
          'Computing exact context-switch counts, CT, TAT, WT, and Response Time for quantum `q`',
          'Analyzing how `q → ∞` reduces RR to FCFS while tiny `q` amplifies context-switch overhead',
        ],
      },
      {
        id: 'lec-m6-6',
        sourceTrack: 'practice-session',
        title: 'Priority Scheduling (Solved Problem 1)',
        channel: 'Neso Academy',
        youtubeId: 'Z2KsfhEJOFA',
        url: 'https://www.youtube.com/watch?v=Z2KsfhEJOFA',
        playlistUrl: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O',
        playlistTitle: 'Operating System — Neso Academy (Complete CPU Scheduling Unit)',
        coveredSubtopics: [
          'Classic Algorithms: FCFS (Convoy Effect), SJF, SRTF, Priority (Aging) & Round Robin',
        ],
        duration: '15:58',
        level: 'Problem Solving & PYQ',
        isProblemSolving: true,
        summary:
          'Worked numerical solving Priority Scheduling (both preemptive arrival-triggered preemption and non-preemptive variants), clarifying priority-number conventions (lower number = higher priority vs vice versa), starvation, and Aging.',
        keyTakeaways: [
          'Always verify the problem statement’s priority convention (higher vs lower integer = higher priority)',
          'Tracing exact preemption points when a higher-priority process arrives mid-burst',
          'Computing CT, TAT, and WT accurately across fragmented priority Gantt segments',
          'Explaining how Aging solves starvation and Priority Inheritance solves priority inversion',
        ],
      },
    ],
    sections: [
      {
        heading: 'CPU-I/O Burst Cycle, Preemption Triggers & Scheduling Criteria',
        summary:
          'Process execution alternates between CPU bursts and I/O waits. Because most interactive bursts are short and heavy compute bursts are long, schedulers must balance throughput, turnaround, waiting, and interactive response times while minimizing dispatcher overhead.',
        keyPoints: [
          'Four Scheduling Trigger Points: (1) Running → Waiting (I/O request or `wait()`); (2) Running → Ready (timer interrupt or preemption); (3) Waiting → Ready (I/O completion); (4) Running → Terminated. Non-preemptive scheduling operates ONLY at triggers (1) and (4); preemptive scheduling also acts at (2) and (3).',
          'Dispatcher Latency: The time the dispatcher takes to stop one process, switch context, switch to user mode, and jump to the resumed process’s PC. Must be minimized because it is pure overhead.',
          'Key Optimization Criteria: Maximize CPU Utilization and Throughput (jobs/sec); Minimize Turnaround Time (`CT - AT`), Waiting Time (`TAT - BT`, total time spent in the ready queue), and Response Time (`First_Run - AT`, critical for interactive systems).',
          'Preemption & Kernel Design: Preemptive scheduling improves responsiveness and prevents CPU hogging, but forces the kernel to synchronize shared kernel data structures (e.g., ready queues, open-file tables) against concurrent preemptions.',
        ],
        formula:
          'Turnaround Time (TAT) = CT - AT;    Waiting Time (WT) = TAT - BT;    Response Time (RT) = First_CPU_Time - AT',
        examTip:
          'Never confuse Waiting Time with Response Time! Under Round Robin, a process can have a tiny Response Time (starts running quickly) yet a large Waiting Time (gets preempted repeatedly before finishing). For non-preemptive algorithms, WT and RT are identical.',
      },
      {
        heading: 'Classic Algorithms: FCFS, SJF, SRTF, Priority & Round Robin',
        summary:
          'Classical scheduling policies expose fundamental trade-offs between simplicity, average waiting-time optimality, starvation risk, and interactive fairness.',
        keyPoints: [
          'FCFS (First-Come, First-Served): Non-preemptive FIFO queue. Simple and starvation-free, but suffers severely from the **Convoy Effect**—short I/O-bound jobs pile up behind one long CPU-bound job, tanking both CPU and I/O utilization.',
          'SJF (Non-Preemptive) & SRTF (Preemptive SJF): Provably optimal for minimizing average waiting time! Because exact future burst lengths are unknown, OSes estimate them via exponential averaging: `τ_(n+1) = α·t_n + (1 - α)·τ_n`. Drawback: long jobs can **starve** under continuous short arrivals.',
          'Priority Scheduling, Aging & Priority Inversion: Runs highest-priority job next. Solves starvation via **Aging** (gradually raising priority of waiting tasks). Solves **Priority Inversion** (a low-priority lock-holder preempted by medium-priority tasks while a high-priority task waits on that lock) via **Priority Inheritance**.',
          'Round Robin (RR): Preemptive FCFS with fixed time quantum `q`. As `q → ∞`, RR degenerates into FCFS; as `q → 0`, context-switch overhead destroys throughput (rule of thumb: ~80% of CPU bursts should finish within one quantum `q`).',
        ],
        formula:
          'SJF Burst Prediction (Exponential Averaging):  τ_(n+1) = α · t_n + (1 - α) · τ_n   (0 ≤ α ≤ 1)',
        comparisonTable: {
          headers: ['Algorithm', 'Preemptive?', 'Avg Wait Time', 'Starvation?', 'Key Strength / Weakness'],
          rows: [
            ['FCFS', 'No', 'Often poor', 'No', 'Simple; suffers Convoy Effect'],
            ['SJF', 'No', 'Optimal (non-preempt)', 'Yes (long jobs)', 'Needs burst-time prediction'],
            ['SRTF', 'Yes', 'Globally Optimal', 'Yes (long jobs)', 'Minimum avg WT; higher preemptions'],
            ['Priority', 'Either', 'Depends on priorities', 'Yes (low prio)', 'Flexible; fix starvation with Aging'],
            ['Round Robin', 'Yes (quantum q)', 'Higher than SJF', 'No', 'Great Response Time; sensitive to `q`'],
          ],
        },
        examTip:
          'Check every Gantt chart you draw on an exam by verifying two invariants: (1) total busy time equals `∑Burst_Times`, and (2) `∑TAT - ∑WT == ∑Burst_Times`. Use our interactive CPU Scheduling Visualizer lab to check tricky SRTF and RR edge cases!',
      },
      {
        heading: 'MLQ, Multilevel Feedback Queue (MLFQ) & Linux CFS / EEVDF',
        summary:
          'Real general-purpose operating systems cannot ask users for future burst lengths and must serve interactive UIs, audio streams, and batch compilers simultaneously—leading to MLFQ and Linux’s virtual-time fair schedulers.',
        keyPoints: [
          'Multilevel Queue (MLQ): Partitions ready queue permanently into fixed priority classes (e.g., Real-Time > Interactive > Batch), each with its own policy (RR for interactive, FCFS for batch). Rigid—processes cannot move between queues, risking lower-queue starvation.',
          'Multilevel Feedback Queue (MLFQ): Allows dynamic migration across queues! New jobs start at highest priority with a small quantum; CPU-bound jobs that exhaust their full quantum get **demoted** to lower-priority queues with larger quanta, while I/O-bound jobs that yield early stay at top priority. Periodic **priority boosts** move all jobs back up to prevent starvation and adapt to phase changes.',
          'Linux CFS (Completely Fair Scheduler, Linux 2.6.23–6.5): Models an ideal multi-tasking CPU by tracking each runnable task’s weighted virtual runtime (`vruntime`) inside a time-ordered Red-Black Tree. Nice values (`-20` to `+19`) set task weights: higher-priority tasks accumulate `vruntime` more slowly, receiving proportionally more CPU. The scheduler always picks the leftmost (minimum `vruntime`) node in O(1) cached time (O(log n) re-insertion).',
          'Linux EEVDF (Earliest Eligible Virtual Deadline First, Linux 6.6+): Replaces CFS while preserving proportional virtual-time fairness. Every task gets an explicit time slice and a **virtual deadline** (`v_d = v_e + slice / weight`); among all **eligible** tasks (those that have not exceeded their fair share yet), EEVDF picks the earliest virtual deadline—delivering crisp, deterministic latency without CFS’s ad-hoc heuristics.',
        ],
        codeSnippet: {
          language: 'c',
          title: 'Linux CFS Weighted Virtual Runtime Update (Conceptual)',
          code: `// NICE_0_LOAD = 1024 (weight of default nice-0 task)
// Higher priority (negative nice) => larger task->weight => slower vruntime growth!
void update_curr_cfs(struct sched_entity *se, u64 delta_exec_ns) {
    // Weighted virtual runtime increment
    u64 delta_vruntime = (delta_exec_ns * NICE_0_LOAD) / se->load.weight;
    se->vruntime += delta_vruntime;

    // Re-insert into per-CPU Red-Black Tree keyed by se->vruntime
    // Next pick_next_task() selects leftmost RB-tree node (minimum vruntime)
    rb_reinsert_by_vruntime(&cfs_rq->tasks_timeline, se);
}`,
        },
        examTip:
          'In interviews on Linux CFS, clearly state BOTH facts: (1) picking the next task is **O(1)** because Linux caches a pointer to the leftmost RB-tree node (`rb_leftmost`), while (2) inserting or removing a task takes **O(log n)**.',
      },
      {
        heading: 'Real-Time Scheduling (RMS & EDF) & Multiprocessor Scheduling',
        summary:
          'Hard real-time systems (avionics, pacemakers, robotics) value meeting strict deadlines above average throughput, while modern multicore systems must balance load across cores without destroying CPU cache locality.',
        keyPoints: [
          'Rate-Monotonic Scheduling (RMS): Static-priority preemptive scheduler for periodic tasks (`e_i` execution time, `p_i` period). Assigns higher fixed priority to SHORTER periods (`priority ∝ 1 / p_i`). Optimal among all fixed-priority schedulers, with Liu & Layland sufficient utilization bound `U = ∑(e_i / p_i) ≤ n(2^(1/n) - 1)` (82.8% for `n=2`, converging to `ln 2 ≈ 69.3%` as `n → ∞`).',
          'Earliest Deadline First (EDF): Dynamic-priority preemptive scheduler that always runs the ready task with the nearest absolute deadline. Theoretically optimal on a uniprocessor—can achieve up to **100% CPU utilization** (`∑(e_i / p_i) ≤ 1.0`) with zero missed deadlines (ignoring switch cost).',
          'Multiprocessor (SMP) Scheduling & Processor Affinity: Modern Linux uses per-core run queues to avoid global lock contention. **Soft affinity** tries to keep a task on the same core so its L1/L2 caches stay warm; **Hard affinity** (`sched_setaffinity`) strictly pins a process to a chosen CPU mask.',
          'Load Balancing (Push & Pull Migration) & NUMA: Periodic load balancers pull tasks from overloaded cores onto idle cores (pull migration) or push excess work off busy cores (push migration)—carefully weighing cache-miss penalties and NUMA memory-bank latency.',
        ],
        formula:
          'RMS Bound:  U = ∑(e_i / p_i) ≤ n(2^(1/n) - 1) → ln 2 ≈ 0.693;    EDF Bound:  U = ∑(e_i / p_i) ≤ 1.0',
        examTip:
          'Remember that the Liu–Layland RMS bound (`0.828` for 2 tasks) is a SUFFICIENT condition, not necessary! If `U` lies between `0.828` and `1.0`, you MUST simulate the exact RMS timeline up to `LCM(periods)` (or first deadline) to verify whether a deadline is actually missed.',
      },
    ],
    quiz: [
      {
        id: 'q-m6-1',
        topicId: 'cpu-scheduling',
        question:
          'What is the **Convoy Effect** in CPU scheduling, and which scheduling algorithm classically suffers from it?',
        options: [
          'Short I/O-bound processes accumulate waiting behind one long CPU-bound process, degrading both CPU and I/O utilization—characteristic of non-preemptive FCFS.',
          'A medium-priority task repeatedly preempts a high-priority task waiting on a mutex—characteristic of Priority Scheduling.',
          'Too many context switches occur when the time quantum is smaller than dispatcher latency—characteristic of Round Robin.',
          'Long batch jobs never receive CPU time because short jobs keep arriving—characteristic of SRTF.',
        ],
        correctIndex: 0,
        difficulty: 'Foundational',
        explanation:
          'In non-preemptive FCFS, once a single CPU-bound process grabs the processor, all shorter I/O-bound processes finish their I/O and sit idle in the ready queue behind it (leaving I/O devices idle), then burst through the CPU together and stall at I/O again.',
        conceptTag: 'FCFS & Convoy Effect',
      },
      {
        id: 'q-m6-2',
        topicId: 'cpu-scheduling',
        question:
          'Consider the 4 processes below scheduled using **SRTF (Preemptive Shortest Job First)**. What are the exact Average Waiting Time (Avg WT) and Average Turnaround Time (Avg TAT)?',
        codeBlock: `Process | Arrival Time (ms) | Burst Time (ms)
--------+-------------------+----------------
  P1    |         0         |       7
  P2    |         2         |       4
  P3    |         4         |       1
  P4    |         5         |       4`,
        options: [
          'Avg WT = 4.0 ms, Avg TAT = 8.0 ms',
          'Avg WT = 3.0 ms, Avg TAT = 7.0 ms',
          'Avg WT = 3.5 ms, Avg TAT = 7.5 ms',
          'Avg WT = 2.5 ms, Avg TAT = 6.5 ms',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'SRTF Gantt chart: [0–2: P1 (rem 5)] [2–4: P2 (rem 2)] [4–5: P3 (done, CT=5)] [5–7: P2 (done, CT=7)] [7–11: P4 (done, CT=11)] [11–16: P1 (done, CT=16)]. TAT = CT - AT: P1=16, P2=5, P3=1, P4=6 -> Avg TAT = 28/4 = 7.0 ms. WT = TAT - BT: P1=9, P2=1, P3=0, P4=2 -> Avg WT = 12/4 = 3.0 ms.',
        conceptTag: 'SRTF Gantt Chart Numerical',
      },
      {
        id: 'q-m6-3',
        topicId: 'cpu-scheduling',
        question:
          'Consider the 4 processes below scheduled using **Round Robin (RR)** with time quantum `q = 3 ms`. What are the exact Average Waiting Time (Avg WT) and Average Turnaround Time (Avg TAT)?',
        codeBlock: `Process | Arrival Time (ms) | Burst Time (ms)
--------+-------------------+----------------
  P1    |         0         |       5
  P2    |         1         |       4
  P3    |         2         |       2
  P4    |         4         |       1`,
        options: [
          'Avg WT = 4.5 ms, Avg TAT = 7.5 ms',
          'Avg WT = 5.0 ms, Avg TAT = 8.0 ms',
          'Avg WT = 5.5 ms, Avg TAT = 8.5 ms',
          'Avg WT = 6.0 ms, Avg TAT = 9.0 ms',
        ],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Ready-queue trace (q = 3): [0–3: P1 (rem 2); P2, P3 arrive, then P1 re-enqueues -> Q: P2, P3, P1] [3–6: P2 (rem 1); P4 arrives at t=4, then P2 re-enqueues -> Q: P3, P1, P4, P2] [6–8: P3 finishes, CT=8] [8–10: P1 finishes, CT=10] [10–11: P4 finishes, CT=11] [11–12: P2 finishes, CT=12]. TAT: P1=10, P2=11, P3=6, P4=7 -> Avg TAT = 34/4 = 8.5 ms. WT: P1=5, P2=7, P3=4, P4=6 -> Avg WT = 22/4 = 5.5 ms.',
        conceptTag: 'Round Robin Numerical',
      },
      {
        id: 'q-m6-4',
        topicId: 'cpu-scheduling',
        question:
          'An OS predicts next CPU burst durations for SJF using exponential averaging `τ_(n+1) = α·t_n + (1 - α)·τ_n` with initial guess `τ_0 = 10 ms` and smoothing factor `α = 0.5`. If the actual observed bursts are `t_0 = 6 ms` and `t_1 = 4 ms`, what is the predicted duration `τ_2` for the next burst?',
        options: ['5 ms', '6 ms', '7 ms', '8 ms'],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'Step 1: τ_1 = 0.5(6) + 0.5(10) = 3 + 5 = 8 ms. Step 2: τ_2 = 0.5(4) + 0.5(8) = 2 + 4 = 6 ms.',
        conceptTag: 'SJF Exponential Averaging',
      },
      {
        id: 'q-m6-5',
        topicId: 'cpu-scheduling',
        question:
          'In preemptive priority scheduling, how does **aging** solve starvation, and how does **priority inheritance** resolve **priority inversion**?',
        options: [
          'Aging kills processes older than a threshold; priority inheritance lowers the high-priority task to match the lock holder.',
          'Aging freezes all priorities once a process arrives; priority inheritance disables preemption across the whole kernel.',
          'Aging converts priority scheduling into FCFS; priority inheritance forces locks to be acquired in alphabetical order.',
          'Aging gradually increases the priority of processes waiting long in the ready queue; priority inheritance temporarily boosts a low-priority lock-holder to the priority of the highest-priority task blocked on that lock so medium-priority tasks cannot preempt it.',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'Aging guarantees that every waiting task eventually reaches high enough priority to run (eliminating indefinite blocking). Priority inheritance lets the low-priority lock holder finish its critical section quickly without being preempted by unrelated medium-priority tasks.',
        conceptTag: 'Aging & Priority Inversion',
      },
      {
        id: 'q-m6-6',
        topicId: 'cpu-scheduling',
        question:
          'How does Linux’s Completely Fair Scheduler (CFS) pick the next runnable task, and what motivated Linux 6.6+ to transition to **EEVDF (Earliest Eligible Virtual Deadline First)**?',
        options: [
          'CFS tracks weighted virtual runtime (`vruntime`) in a Red-Black Tree and picks the leftmost (smallest `vruntime`) task; EEVDF adds explicit task eligibility and virtual deadlines (`slice`) to deliver tighter, more predictable latency without CFS’s fragile heuristic tweaks.',
          'CFS uses a fixed 3-level FCFS queue; EEVDF switches Linux to strict non-preemptive SJF.',
          'CFS schedules tasks strictly by lowest PID; EEVDF schedules tasks strictly by highest memory consumption.',
          'CFS runs exclusively on single-core CPUs; EEVDF was introduced solely to support dual-core processors.',
        ],
        correctIndex: 0,
        difficulty: 'Advanced / Interview',
        explanation:
          'CFS chooses the cached leftmost RB-tree node with minimum `vruntime` (O(1) lookup, O(log n) update). EEVDF builds on the same proportional virtual-time framework while explicitly modeling task latency sensitivity via virtual deadlines and eligibility checks.',
        conceptTag: 'Linux CFS & EEVDF',
      },
      {
        id: 'q-m6-7',
        topicId: 'cpu-scheduling',
        question:
          'Two periodic real-time tasks run on a single CPU: T1 has period `p1 = 50 ms`, execution time `e1 = 25 ms`; T2 has period `p2 = 80 ms`, execution time `e2 = 35 ms`. Compare **Rate-Monotonic Scheduling (RMS)** vs **Earliest Deadline First (EDF)** on this task set.',
        options: [
          'Both RMS and EDF schedule the tasks with zero missed deadlines because total utilization U = 0.9375 < 1.0.',
          'Neither RMS nor EDF can schedule the tasks because U = 0.9375 exceeds the 0.828 bound.',
          'RMS misses T2’s deadline at t = 80 ms (T2 only completes 30 of its 35 ms), whereas EDF schedules both tasks with zero missed deadlines because U = 25/50 + 35/80 = 0.9375 <= 1.0.',
          'RMS schedules both tasks cleanly, whereas EDF misses T1’s second deadline at t = 100 ms.',
        ],
        correctIndex: 2,
        difficulty: 'Advanced / Interview',
        explanation:
          'Total utilization U = 25/50 + 35/80 = 0.50 + 0.4375 = 0.9375. Under RMS (T1 higher priority since 50 < 80): T1 runs [0–25], T2 runs [25–50] (25 ms done, 10 ms left), T1’s 2nd period preempts [50–75], T2 gets only [75–80] (5 ms) and misses its deadline at t = 80 with 5 ms still unfinished! Under EDF, at t = 50 T2’s deadline (80) is earlier than T1’s 2nd deadline (100), so T2 finishes at t = 60 and T1 finishes at t = 85 — and since U = 0.9375 <= 1.0, EDF guarantees zero missed deadlines.',
        conceptTag: 'Real-Time RMS vs EDF Numerical',
      },
      {
        id: 'q-m6-8',
        topicId: 'cpu-scheduling',
        question:
          'In a strictly **non-preemptive** CPU scheduler, which state transitions trigger scheduling decisions, and what is **dispatch latency**?',
        options: [
          'Triggers on `Running → Ready` and `Waiting → Ready` only; dispatch latency is the time a process spends waiting for disk DMA.',
          'Triggers on all four transitions (`Running → Waiting`, `Running → Ready`, `Waiting → Ready`, `Running → Terminated`); dispatch latency is the average turnaround time.',
          'Triggers ONLY on `Running → Waiting` (blocking I/O or `wait()`) and `Running → Terminated`; dispatch latency is the pure overhead time taken by the dispatcher to stop one process, switch context/mode, and resume the next process.',
          'Triggers solely on hardware timer interrupts; dispatch latency is the difference between Turnaround Time and Burst Time.',
        ],
        correctIndex: 2,
        difficulty: 'Foundational',
        explanation:
          'Non-preemptive scheduling only acts when a process voluntarily relinquishes the CPU (`Running → Waiting`) or exits (`Running → Terminated`). Once the short-term scheduler picks the next ready task, the dispatcher performs the context switch, flips to user mode, and jumps to the restored PC—incurring dispatch latency.',
        conceptTag: 'Scheduling Triggers & Dispatcher Latency',
      },
      {
        id: 'q-m6-9',
        topicId: 'cpu-scheduling',
        question:
          'Three processes all arrive at `t = 0`: `P1` (Burst = `24 ms`), `P2` (Burst = `3 ms`), and `P3` (Burst = `3 ms`). Under non-preemptive **FCFS**, how does Average Waiting Time change when the arrival order is `P1, P2, P3` versus `P2, P3, P1`?',
        options: [
          'Drops from `20.0 ms` to `4.0 ms`',
          'Drops from `17.0 ms` to `3.0 ms`',
          'Drops from `15.0 ms` to `5.0 ms`',
          'Remains `10.0 ms` in both orders because total burst time is unchanged',
        ],
        correctIndex: 1,
        difficulty: 'Foundational',
        explanation:
          'In order `P1, P2, P3`: Gantt `[0–24: P1] [24–27: P2] [27–30: P3]` -> WT = `0, 24, 27` -> Avg WT = `(0 + 24 + 27) / 3 = 17.0 ms` (Convoy Effect). In order `P2, P3, P1`: Gantt `[0–3: P2] [3–6: P3] [6–30: P1]` -> WT = `0, 3, 6` -> Avg WT = `(0 + 3 + 6) / 3 = 3.0 ms`.',
        conceptTag: 'FCFS Convoy Effect Numerical',
      },
      {
        id: 'q-m6-10',
        topicId: 'cpu-scheduling',
        question:
          'Consider the 4 processes below scheduled with **Non-Preemptive Shortest Job First (SJF)**. What are the exact Average Waiting Time (Avg WT) and Average Turnaround Time (Avg TAT)?',
        codeBlock: `Process | Arrival Time (ms) | Burst Time (ms)
--------+-------------------+----------------
  P1    |         0         |       6
  P2    |         2         |       4
  P3    |         3         |       2
  P4    |         5         |       3`,
        options: [
          'Avg WT = 3.75 ms, Avg TAT = 7.50 ms',
          'Avg WT = 4.25 ms, Avg TAT = 8.00 ms',
          'Avg WT = 3.25 ms, Avg TAT = 7.00 ms',
          'Avg WT = 4.50 ms, Avg TAT = 8.25 ms',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'At `t = 0`, only `P1` is present, so `P1` runs to completion `[0–6]` (`CT = 6`). At `t = 6`, ready jobs are `P2(4), P3(2), P4(3)` -> shortest is `P3` `[6–8]` (`CT = 8`), then `P4` `[8–11]` (`CT = 11`), then `P2` `[11–15]` (`CT = 15`). TAT (`CT - AT`): `P1=6, P2=13, P3=5, P4=6` -> Avg TAT = `30/4 = 7.50 ms`. WT (`TAT - BT`): `P1=0, P2=9, P3=3, P4=3` -> Avg WT = `15/4 = 3.75 ms`.',
        conceptTag: 'Non-Preemptive SJF Numerical',
      },
      {
        id: 'q-m6-11',
        topicId: 'cpu-scheduling',
        question:
          'For the 4 processes below under **SRTF (Preemptive SJF)**—where preemption occurs ONLY if a newly arrived burst is strictly less than the running process’s remaining burst—how many mid-burst preemptions occur (excluding normal completions), and what is the exact Average Waiting Time?',
        codeBlock: `Process | Arrival Time (ms) | Burst Time (ms)
--------+-------------------+----------------
  P1    |         0         |       8
  P2    |         1         |       4
  P3    |         2         |       2
  P4    |         3         |       1`,
        options: [
          '3 preemptions; Avg WT = 2.75 ms',
          '2 preemptions; Avg WT = 3.25 ms',
          '3 preemptions; Avg WT = 2.50 ms',
          '2 preemptions; Avg WT = 2.75 ms',
        ],
        correctIndex: 3,
        difficulty: 'Exam-Level',
        explanation:
          'Trace: `[0–1: P1 (rem 7)]` -> at `t=1`, `P2(4) < 7` (**Preemption #1**); `[1–2: P2 (rem 3)]` -> at `t=2`, `P3(2) < 3` (**Preemption #2**); `[2–3: P3 (rem 1)]` -> at `t=3`, `P4(1)` ties `P3(1)` (NOT strictly less, so NO preemption!); `[3–4: P3 finishes, CT=4]`, `[4–5: P4 finishes, CT=5]`, `[5–8: P2 finishes, CT=8]`, `[8–15: P1 finishes, CT=15]`. TAT: `P1=15, P2=7, P3=2, P4=2`. WT: `P1=7, P2=3, P3=0, P4=1` -> Avg WT = `11/4 = 2.75 ms` with **2 preemptions**.',
        conceptTag: 'SRTF Preemption Count & Avg WT',
      },
      {
        id: 'q-m6-12',
        topicId: 'cpu-scheduling',
        question:
          'Three processes all arrive at `t = 0`: `P1` (Burst = `2 ms`), `P2` (Burst = `4 ms`), and `P3` (Burst = `6 ms`). They are scheduled using **Longest Remaining Time First (LRTF)** with preemptive 1 ms checks and lowest-PID tie-breaking (`P1 < P2 < P3`). What are the exact Average Turnaround Time (Avg TAT) and Average Waiting Time (Avg WT)?',
        codeBlock: `Process | Arrival Time (ms) | Burst Time (ms)
--------+-------------------+----------------
  P1    |         0         |       2
  P2    |         0         |       4
  P3    |         0         |       6`,
        options: [
          'Avg TAT = 10.0 ms, Avg WT = 6.0 ms',
          'Avg TAT = 11.0 ms, Avg WT = 7.0 ms',
          'Avg TAT = 11.5 ms, Avg WT = 7.5 ms',
          'Avg TAT = 9.0 ms, Avg WT = 5.0 ms',
        ],
        correctIndex: 1,
        difficulty: 'Exam-Level',
        explanation:
          'Unit-by-unit LRTF trace (rem `[P1, P2, P3]`): `[0–2: P3 -> (2,4,4)]`, `[2–3: P2 -> (2,3,4)]`, `[3–4: P3 -> (2,3,3)]`, `[4–5: P2 -> (2,2,3)]`, `[5–6: P3 -> (2,2,2)]`, `[6–7: P1 -> (1,2,2)]`, `[7–8: P2 -> (1,1,2)]`, `[8–9: P3 -> (1,1,1)]`, `[9–10: P1 finishes, CT=10]`, `[10–11: P2 finishes, CT=11]`, `[11–12: P3 finishes, CT=12]`. Since all `AT = 0`: Avg TAT = `(10 + 11 + 12) / 3 = 11.0 ms`; WT = `8, 7, 6` -> Avg WT = `21 / 3 = 7.0 ms`.',
        conceptTag: 'LRTF Scheduling Numerical',
      },
      {
        id: 'q-m6-13',
        topicId: 'cpu-scheduling',
        question:
          'Schedule the 4 processes below using **Round Robin (RR)** with time quantum `q = 2 ms` (standard convention: if a new arrival coincides with a quantum expiration, enqueue the new arrival BEFORE re-enqueueing the preempted process). What is the exact Average Turnaround Time (Avg TAT)?',
        codeBlock: `Process | Arrival Time (ms) | Burst Time (ms)
--------+-------------------+----------------
  P1    |         0         |       5
  P2    |         1         |       3
  P3    |         2         |       1
  P4    |         3         |       2`,
        options: ['6.50 ms', '7.00 ms', '7.25 ms', '7.75 ms'],
        correctIndex: 2,
        difficulty: 'Exam-Level',
        explanation:
          'Ready-queue trace (`q = 2`): `[0–2: P1 (rem 3); P2(t=1) & P3(t=2) enqueue before P1 -> Q: P2, P3, P1]` -> `[2–4: P2 (rem 1); P4(t=3) enqueues before P2 -> Q: P3, P1, P4, P2]` -> `[4–5: P3 finishes, CT=5]` -> `[5–7: P1 (rem 1) -> Q: P4, P2, P1]` -> `[7–9: P4 finishes, CT=9]` -> `[9–10: P2 finishes, CT=10]` -> `[10–11: P1 finishes, CT=11]`. TAT (`CT - AT`): `P1=11, P2=9, P3=3, P4=6` -> Avg TAT = `29 / 4 = 7.25 ms`.',
        conceptTag: 'Round Robin Quantum & Avg TAT',
      },
      {
        id: 'q-m6-14',
        topicId: 'cpu-scheduling',
        question:
          'In a 3-tier **Multilevel Feedback Queue (MLFQ)** (`Q0`: highest priority, RR `q = 4 ms`; `Q1`: medium, RR `q = 8 ms`; `Q2`: lowest, FCFS), how does MLFQ dynamically distinguish interactive I/O-bound jobs from CPU-bound batch jobs, and why is periodic **priority boosting (aging)** required?',
        options: [
          'New jobs start in `Q0`; CPU-bound jobs exhausting their full quantum are demoted to lower queues with larger quanta while I/O-bound jobs yielding early stay in `Q0`; periodic priority boosts promote lower-queue jobs upward to prevent batch starvation and handle workload phase changes.',
          'Processes are permanently locked to a single queue based on their executable file size, and priority boosting lowers interactive tasks to `Q2` after every I/O wait.',
          'I/O-bound jobs are demoted to `Q2` whenever they block on disk, while CPU-bound jobs stay pinned in `Q0` for maximum throughput.',
          'MLFQ requires every process to declare its exact future CPU burst length before entering `Q0`, eliminating any need for aging.',
        ],
        correctIndex: 0,
        difficulty: 'Exam-Level',
        explanation:
          'MLFQ learns process behavior online without knowing burst lengths upfront: short interactive bursts voluntarily relinquish the CPU before exhausting `Q0`’s quantum, keeping low response time, whereas compute-heavy jobs burn their quanta and sink to `Q1`/`Q2`. Periodic aging/priority boosts rescue lower-queue jobs from starvation.',
        conceptTag: 'MLFQ Demotion & Aging Promotion',
      },
      {
        id: 'q-m6-15',
        topicId: 'cpu-scheduling',
        question:
          'Three independent periodic real-time tasks share one CPU: `T1 (e1 = 1 ms, p1 = 4 ms)`, `T2 (e2 = 2 ms, p2 = 6 ms)`, and `T3 (e3 = 3 ms, p3 = 12 ms)`. Compare total CPU utilization `U` against the 3-task Liu–Layland RMS bound (`3(2^(1/3) - 1) ≈ 0.780`) and determine schedulability under **RMS** and **EDF**.',
        options: [
          '`U = 0.75 <= 0.780`, so both RMS and EDF are automatically guaranteed without simulation.',
          '`U = 0.833 > 0.780`, which proves RMS MUST miss a deadline while only EDF can schedule the task set.',
          '`U = 1.083 > 1.0`, so neither RMS nor EDF can schedule the task set without missing deadlines.',
          '`U = 1/4 + 2/6 + 3/12 = 10/12 ≈ 0.833 > 0.780`: EDF is immediately guaranteed (`U <= 1.0`), AND simulating RMS over hyperperiod `LCM(4, 6, 12) = 12 ms` shows all deadlines are still met (`T3` finishes at `t = 10 <= 12`), proving the RMS bound is sufficient but NOT necessary.',
        ],
        correctIndex: 3,
        difficulty: 'Advanced / Interview',
        explanation:
          'Total utilization `U = 1/4 + 2/6 + 3/12 = (3 + 4 + 3)/12 = 10/12 ≈ 83.33%`. Since `0.833 <= 1.0`, EDF is guaranteed schedulable. Because `0.833 > 0.780`, the Liu–Layland RMS sufficient test is inconclusive—so we simulate RMS (`T1 > T2 > T3`) over `[0, 12]`: `T1` runs `[0–1], [4–5], [8–9]`; `T2` runs `[1–3], [6–8]`; `T3` runs `[3–4], [5–6], [9–10]` (finishing at `t = 10 <= 12`). All deadlines are met under BOTH RMS and EDF!',
        conceptTag: 'RMS Utilization Bound vs EDF Schedulability',
      },
    ],
  },
];
