import { LectureCheckQuestion } from '../types/os';

export const LECTURE_QUIZZES_PART_1: Record<number, LectureCheckQuestion[]> = {
  1: [
    {
      id: 'lq-1-1',
      lecNumber: 1,
      question:
        'Which statement best captures the primary role of an operating system in a computer system?',
      options: [
        'It compiles high-level source code directly into hardware logic gates.',
        'It acts as an intermediary between users/applications and computer hardware, managing resources and abstracting hardware complexity.',
        'It permanently replaces the CPU instruction set with virtual bytecodes.',
        'It only provides a graphical desktop and has no involvement in CPU or memory allocation.',
      ],
      correctIndex: 1,
      explanation:
        'An OS sits between user programs and physical hardware, serving both as a resource manager and an extended machine that hides low-level hardware details.',
    },
    {
      id: 'lq-1-2',
      lecNumber: 1,
      question:
        'How do the primary goals of an operating system differ from the user perspective versus the system perspective?',
      options: [
        'Users prioritize convenience and responsiveness, whereas the system prioritizes efficient resource utilization and fairness.',
        'Users prioritize maximizing disk fragmentation, whereas the system prioritizes disabling multitasking.',
        'Both users and the system care exclusively about minimizing hardware cost regardless of usability.',
        'Users prioritize direct register-level hardware access, whereas the system prioritizes eliminating abstraction.',
      ],
      correctIndex: 0,
      explanation:
        'From the user viewpoint the OS should make computing convenient and responsive; from the system viewpoint it acts as a resource allocator optimizing utilization and fairness.',
    },
    {
      id: 'lq-1-3',
      lecNumber: 1,
      question:
        'Why is an operating system frequently described as a "resource manager"?',
      options: [
        'Because it manufactures additional RAM modules when memory runs low.',
        'Because it only allows a single program to ever be installed on disk.',
        'Because it allocates and multiplexes shared hardware resources—such as CPU time, memory, and I/O devices—safely among competing programs.',
        'Because it forbids application software from accessing any storage device.',
      ],
      correctIndex: 2,
      explanation:
        'Multiple programs compete for finite CPU, memory, and I/O devices; the OS arbitrates and allocates these resources safely and fairly.',
    },
  ],

  2: [
    {
      id: 'lq-2-1',
      lecNumber: 2,
      question:
        'In standard dual-mode hardware protection, what values of the CPU mode bit represent kernel mode and user mode respectively?',
      options: [
        'Kernel mode = 1, User mode = 0',
        'Kernel mode = -1, User mode = 1',
        'Kernel mode = 1, User mode = 2',
        'Kernel mode = 0, User mode = 1',
      ],
      correctIndex: 3,
      explanation:
        'By standard OS convention, hardware mode bit 0 denotes privileged kernel (supervisor) mode and mode bit 1 denotes restricted user mode.',
    },
    {
      id: 'lq-2-2',
      lecNumber: 2,
      question:
        'Which of the following instructions is privileged and therefore restricted strictly to kernel mode?',
      options: [
        'Adding the contents of two general-purpose registers',
        'Modifying the hardware timer or switching from user mode to kernel mode directly',
        'Reading a local variable stored on the process stack',
        'Comparing two integers in user-space memory',
      ],
      correctIndex: 1,
      explanation:
        'Instructions that affect system-wide control—such as timer management, direct I/O control, interrupt disabling, and mode-bit changes—are privileged and allowed only in kernel mode.',
    },
    {
      id: 'lq-2-3',
      lecNumber: 2,
      question:
        'What happens if a program executing in user mode attempts to execute a privileged instruction directly?',
      options: [
        'The CPU silently promotes the program to kernel mode and completes the instruction.',
        'The instruction executes normally if the program has been running for over one second.',
        'The hardware refuses execution and generates a trap to the operating system as an illegal operation.',
        'The system immediately powers off without invoking the kernel.',
      ],
      correctIndex: 2,
      explanation:
        'Dual-mode hardware catches unauthorized privileged instructions in user mode and traps to the OS kernel so faulty or malicious user programs cannot compromise the system.',
    },
  ],

  3: [
    {
      id: 'lq-3-1',
      lecNumber: 3,
      question:
        'Which core OS subsystem is responsible for tracking which parts of main memory are in use and allocating or reclaiming memory space as processes need it?',
      options: [
        'Memory management',
        'Command-line shell parsing',
        'Secondary tape archiving',
        'Compiler lexical analysis',
      ],
      correctIndex: 0,
      explanation:
        'Memory management keeps track of allocated and free RAM regions, decides which processes/data move into memory, and allocates or frees space dynamically.',
    },
    {
      id: 'lq-3-2',
      lecNumber: 3,
      question:
        'In operating system functions, how does protection differ from security?',
      options: [
        'Protection encrypts network packets, while security allocates CPU registers.',
        'Protection and security are identical terms that refer only to antivirus scanning.',
        'Protection controls internal access of processes and users to OS-defined resources, whereas security defends the system against unauthorized external and internal attacks.',
        'Protection applies only to single-user systems, while security applies only to hardware timers.',
      ],
      correctIndex: 2,
      explanation:
        'Protection provides internal access-control mechanisms for processes and resources, while security guards the system against external and internal threats such as unauthorized authentication or tampering.',
    },
    {
      id: 'lq-3-3',
      lecNumber: 3,
      question:
        'Which OS responsibility hides the specific electrical and mechanical quirks of peripheral hardware through device drivers, buffering, and caching?',
      options: [
        'CPU burst prediction',
        'I/O system management',
        'Process accounting',
        'Link-time symbol resolution',
      ],
      correctIndex: 1,
      explanation:
        'The I/O subsystem abstracts diverse devices behind uniform driver interfaces and uses buffering, caching, and spooling to manage data transfer efficiently.',
    },
  ],

  4: [
    {
      id: 'lq-4-1',
      lecNumber: 4,
      question:
        'Which statement accurately describes the relationship between the command-line shell and the OS kernel?',
      options: [
        'The shell is hardcoded inside the CPU hardware and cannot be replaced.',
        'The shell is a user-space command interpreter that parses user commands and invokes kernel services through system calls.',
        'The shell bypasses system calls by directly overwriting disk sectors from user mode.',
        'The shell is mandatory for every interrupt handler inside the kernel.',
      ],
      correctIndex: 1,
      explanation:
        'The shell runs in user space outside the kernel; it interprets commands and triggers OS functionality via system calls.',
    },
    {
      id: 'lq-4-2',
      lecNumber: 4,
      question:
        'What is the primary purpose of system calls in an operating system?',
      options: [
        'To serve as the controlled programmatic interface through which user-level processes request privileged services from the kernel.',
        'To allow user programs to disable hardware memory protection permanently.',
        'To translate Python scripts into Java bytecode before execution.',
        'To replace the file system hierarchy with raw sector numbers.',
      ],
      correctIndex: 0,
      explanation:
        'System calls provide the safe gateway for user programs to transition into kernel mode and invoke OS services such as file I/O and process control.',
    },
    {
      id: 'lq-4-3',
      lecNumber: 4,
      question:
        'What uniform abstraction does the OS file system provide over physical secondary storage devices?',
      options: [
        'Direct exposure of magnetic platter tracks and cylinder numbers to every application',
        'Volatile storage that is automatically erased whenever a function returns',
        'A hierarchical collection of named files and directories accessed through uniform system call interfaces',
        'A dedicated CPU core permanently assigned to each stored document',
      ],
      correctIndex: 2,
      explanation:
        'The file system organizes raw persistent storage blocks into a logical directory-and-file hierarchy accessible via consistent system calls.',
    },
  ],

  5: [
    {
      id: 'lq-5-1',
      lecNumber: 5,
      question:
        'In UNIX-like operating systems, what do the standard file descriptors 0, 1, and 2 represent by default?',
      options: [
        '0 = stdout, 1 = stdin, 2 = stderr',
        '0 = kernel log, 1 = disk cache, 2 = network socket',
        '0 = stderr, 1 = stdout, 2 = stdin',
        '0 = stdin, 1 = stdout, 2 = stderr',
      ],
      correctIndex: 3,
      explanation:
        'Every process starts with FD 0 bound to standard input (stdin), FD 1 to standard output (stdout), and FD 2 to standard error (stderr).',
    },
    {
      id: 'lq-5-2',
      lecNumber: 5,
      question:
        'If standard descriptors 0, 1, and 2 are all open in a process and it opens a regular file for the first time, which file descriptor index does the kernel return?',
      options: ['0', '3', '1', '4'],
      correctIndex: 1,
      explanation:
        'The kernel always allocates the lowest available non-negative integer in the per-process file descriptor table, which is 3 when 0, 1, and 2 are occupied.',
    },
    {
      id: 'lq-5-3',
      lecNumber: 5,
      question:
        'How does an entry in a process’s File Descriptor Table locate the actual file metadata and current read/write position?',
      options: [
        'It points directly to a physical disk sector without consulting any kernel table.',
        'It stores the entire contents of the file inside the process stack.',
        'It points to an entry in the system-wide Open File Table (holding the file offset and flags), which in turn points to the file’s in-memory inode.',
        'It broadcasts the file name over the network to look up the offset.',
      ],
      correctIndex: 2,
      explanation:
        'The per-process FD table maps descriptor integers to entries in the kernel’s system-wide Open File Table (tracking file offset and mode), which reference the underlying inode table entry.',
    },
  ],

  6: [
    {
      id: 'lq-6-1',
      lecNumber: 6,
      question:
        'Upon a successful fork() system call, what values are returned to the parent process and the newly created child process?',
      options: [
        'Parent receives the child’s positive PID; child receives 0.',
        'Parent receives 0; child receives the parent’s PID.',
        'Both parent and child receive 0.',
        'Parent receives -1; child receives 1.',
      ],
      correctIndex: 0,
      explanation:
        'fork() returns 0 in the child process, the child’s positive PID in the parent process, and -1 in the parent if process creation fails.',
    },
    {
      id: 'lq-6-2',
      lecNumber: 6,
      question:
        'What happens to the calling process when an exec() family system call succeeds?',
      options: [
        'A second duplicate process with a new PID is spawned while the old program keeps running.',
        'The calling process terminates immediately without loading any new code.',
        'The calling process’s current program image is replaced by the new executable while its PID remains unchanged.',
        'The calling process is moved permanently into kernel mode.',
      ],
      correctIndex: 2,
      explanation:
        'exec() overwrites the process’s text, data, heap, and stack with a new program image, keeping the same PID and never returning on success.',
    },
    {
      id: 'lq-6-3',
      lecNumber: 6,
      question:
        'What is the role of the exit() system call in the UNIX process lifecycle?',
      options: [
        'It pauses the process temporarily until the next keyboard interrupt.',
        'It clones the calling process’s address space into a child.',
        'It switches the process from Ready to Running immediately.',
        'It terminates the process cleanly, deallocates its resources, and makes its exit status available to its parent.',
      ],
      correctIndex: 3,
      explanation:
        'exit() ends process execution, closes open files and frees memory, and passes an exit status code back for the parent to collect.',
    },
  ],

  7: [
    {
      id: 'lq-7-1',
      lecNumber: 7,
      question:
        'A single parent process executes the following code fragment. Assuming every fork() succeeds, how many NEW child processes are created in total?',
      codeBlock: `int main() {
  fork();
  fork();
  fork();
  fork();
  return 0;
}`,
      options: ['4', '8', '15', '16'],
      correctIndex: 2,
      explanation:
        'Four unconditional fork() calls produce 2^4 = 16 total processes; excluding the original parent gives 2^4 - 1 = 15 newly created child processes.',
    },
    {
      id: 'lq-7-2',
      lecNumber: 7,
      question:
        'Assuming stdout is line-buffered (each newline flushes immediately) and all fork() calls succeed, how many times is "OS" printed?',
      codeBlock: `int main() {
  fork();
  fork();
  printf("OS\\n");
  fork();
  return 0;
}`,
      options: ['2', '4', '6', '8'],
      correctIndex: 1,
      explanation:
        'Two fork() calls execute before printf(), yielding 2^2 = 4 processes that each print "OS\\n". The third fork() occurs after printf(), so it does not increase the print count.',
    },
    {
      id: 'lq-7-3',
      lecNumber: 7,
      question:
        'If a single process runs a loop `for (int i = 0; i < n; i++) fork();`, what are the total number of processes and the number of newly created child processes at the end?',
      options: [
        'Total processes = 2^n; new child processes = 2^n - 1',
        'Total processes = 2n; new child processes = n',
        'Total processes = n^2; new child processes = n^2 - 1',
        'Total processes = 2^(n-1); new child processes = 2^n',
      ],
      correctIndex: 0,
      explanation:
        'Each iteration doubles the number of active processes, resulting in 2^n total processes and 2^n - 1 newly created children.',
    },
  ],

  8: [
    {
      id: 'lq-8-1',
      lecNumber: 8,
      question:
        'Assuming all fork() calls succeed and output flushes on newline, how many times is "X" printed by the following program?',
      codeBlock: `int main() {
  if (fork() == 0) {
    fork();
  }
  printf("X\\n");
  return 0;
}`,
      options: ['2', '3', '4', '1'],
      correctIndex: 1,
      explanation:
        'The first fork() creates child C1. Only C1 enters the if-block (fork() == 0) and creates C2, while the parent skips it. All 3 processes (parent, C1, C2) print "X".',
    },
    {
      id: 'lq-8-2',
      lecNumber: 8,
      question:
        'Assuming all fork() calls succeed and stdout flushes on newline, how many times is "Hi" printed?',
      codeBlock: `int main() {
  if (fork() && fork()) {
    fork();
  }
  printf("Hi\\n");
  return 0;
}`,
      options: ['3', '5', '8', '4'],
      correctIndex: 3,
      explanation:
        'Child C1 from the 1st fork() gets 0 and short-circuits &&; child C2 from the 2nd fork() gets 0 and skips the body; only the original parent enters the body to spawn C3. Total processes printing "Hi" = 4 (parent, C1, C2, C3).',
    },
    {
      id: 'lq-8-3',
      lecNumber: 8,
      question:
        'Consider the branching snippet below. What can be guaranteed about its output when fork() succeeds?',
      codeBlock: `int pid = fork();
if (pid > 0) {
  printf("Parent\\n");
} else if (pid == 0) {
  printf("Child\\n");
}`,
      options: [
        '"Parent" is always guaranteed to print before "Child".',
        'Only "Child" is printed because the parent process stops after fork().',
        'Both "Parent" and "Child" are printed once each, but their relative order depends on the OS scheduler.',
        'Both processes execute both printf() statements.',
      ],
      correctIndex: 2,
      explanation:
        'The parent takes the pid > 0 branch and the child takes the pid == 0 branch, so each prints once, while execution order between them is scheduler-dependent.',
    },
  ],

  9: [
    {
      id: 'lq-9-1',
      lecNumber: 9,
      question:
        'What does the POSIX system call `dup(oldfd)` do on success?',
      options: [
        'It duplicates the entire file contents on disk under a new filename.',
        'It allocates the lowest-numbered unused file descriptor and makes it refer to the same open file description (and offset) as oldfd.',
        'It closes oldfd and deletes the underlying inode from the file system.',
        'It returns the highest possible integer descriptor (e.g., 1023) pointing to an independent file offset.',
      ],
      correctIndex: 1,
      explanation:
        'dup(oldfd) picks the smallest unused FD index and points it to the same kernel open-file table entry as oldfd, sharing the file offset and flags.',
    },
    {
      id: 'lq-9-2',
      lecNumber: 9,
      question:
        'What values does `read(fd, buf, count)` return on normal data read, on reaching end-of-file (EOF), and on error respectively?',
      options: [
        'Positive byte count read; 0 at EOF; -1 on error',
        '0 on success; 1 at EOF; -1 on error',
        'Always count on success; -1 at EOF; 0 on error',
        '1 on success; -1 at EOF; -2 on error',
      ],
      correctIndex: 0,
      explanation:
        'POSIX read() returns the number of bytes actually transferred (>0), returns 0 when at EOF, and returns -1 on error.',
    },
    {
      id: 'lq-9-3',
      lecNumber: 9,
      question:
        'A process starts with only standard FDs 0, 1, and 2 open and runs the snippet below (all calls succeed). What value is assigned to `newfd`, and what is the effect?',
      codeBlock: `int fd = open("out.txt", O_WRONLY | O_CREAT, 0644);
close(1);
int newfd = dup(fd);`,
      options: [
        'newfd = 4; stdout remains unchanged.',
        'newfd = 3; out.txt is closed immediately.',
        'newfd = 0; standard input is redirected to out.txt.',
        'newfd = 1; standard output (stdout) is redirected to out.txt.',
      ],
      correctIndex: 3,
      explanation:
        'open() allocates FD 3, close(1) frees FD 1 (stdout), and dup(fd) grabs the lowest free descriptor (1), redirecting stdout to out.txt.',
    },
  ],

  10: [
    {
      id: 'lq-10-1',
      lecNumber: 10,
      question:
        'How does a process fundamentally differ from a program?',
      options: [
        'A program is stored in CPU registers, whereas a process exists only on secondary disk.',
        'A program is a passive executable file on disk, whereas a process is an active program in execution with dynamic runtime state.',
        'Multiple processes can never be created from the same program file.',
        'A process contains only machine instructions and no data or stack.',
      ],
      correctIndex: 1,
      explanation:
        'A program is passive code on disk; once loaded into memory and executing with a program counter, registers, stack, and heap, it becomes an active process.',
    },
    {
      id: 'lq-10-2',
      lecNumber: 10,
      question:
        'In a process’s memory layout, which segment stores memory dynamically allocated at runtime (such as via malloc() or new)?',
      options: ['Text segment', 'Data segment', 'Heap segment', 'Interrupt vector table'],
      correctIndex: 2,
      explanation:
        'The heap segment holds dynamically allocated runtime memory, whereas text holds code, data holds globals/statics, and stack holds call frames.',
    },
    {
      id: 'lq-10-3',
      lecNumber: 10,
      question:
        'Which segment of a process’s address space stores temporary function parameters, local variables, and return addresses?',
      options: ['Stack segment', 'Text segment', 'Heap segment', 'Read-only data segment'],
      correctIndex: 0,
      explanation:
        'Each function invocation pushes a stack frame containing parameters, return address, and local variables onto the process stack.',
    },
  ],

  11: [
    {
      id: 'lq-11-1',
      lecNumber: 11,
      question: 'What is a zombie process in UNIX-like operating systems?',
      options: [
        'A process stuck in an infinite CPU loop that ignores all signals',
        'A process whose parent terminated before it finished executing',
        'A process that has completed execution via exit() but still occupies an entry in the process table because its parent has not yet called wait()',
        'A kernel thread that never allocates heap memory',
      ],
      correctIndex: 2,
      explanation:
        'A terminated child remains a zombie in the process table to preserve its exit status until the parent reaps it with wait().',
    },
    {
      id: 'lq-11-2',
      lecNumber: 11,
      question:
        'What happens to an orphan process when its parent terminates before the child completes?',
      options: [
        'It is immediately killed with a segmentation fault.',
        'It is adopted (reparented) by the root system process (init/systemd, PID 1), which will later reap it via wait().',
        'It permanently remains a zombie even after it exits.',
        'It automatically becomes the new kernel scheduler.',
      ],
      correctIndex: 1,
      explanation:
        'UNIX/Linux reparents orphaned children to init/systemd (PID 1), ensuring they are cleanly reaped once they finish.',
    },
    {
      id: 'lq-11-3',
      lecNumber: 11,
      question: 'What is meant by cascading termination in process management?',
      options: [
        'Terminating a child process automatically kills its parent process.',
        'Processes terminate strictly in alphabetical order of their names.',
        'When a process finishes I/O, all waiting processes are terminated.',
        'If a parent process terminates, the OS automatically terminates all of its descendant child processes.',
      ],
      correctIndex: 3,
      explanation:
        'In systems enforcing cascading termination, no child is allowed to exist without its parent, so terminating a parent triggers OS termination of its entire subtree.',
    },
  ],

  12: [
    {
      id: 'lq-12-1',
      lecNumber: 12,
      question:
        'In the five-state process model, when an I/O request completes for a process in the Waiting state, which state does it transition to?',
      options: ['Ready', 'Running', 'New', 'Terminated'],
      correctIndex: 0,
      explanation:
        'On I/O completion, a Waiting process moves to the Ready queue; it cannot jump directly to Running because the CPU scheduler must dispatch it first.',
    },
    {
      id: 'lq-12-2',
      lecNumber: 12,
      question:
        'Which state transition occurs when a running process is preempted by a timer interrupt?',
      options: [
        'Running -> Waiting',
        'Ready -> Running',
        'Running -> Ready',
        'Waiting -> Ready',
      ],
      correctIndex: 2,
      explanation:
        'A timer interrupt preempts the currently Running process and places it back in the Ready queue without waiting for I/O.',
    },
    {
      id: 'lq-12-3',
      lecNumber: 12,
      question:
        'Which of the following transitions is ILLEGAL in the standard five-state process lifecycle?',
      options: [
        'New -> Ready',
        'Ready -> Waiting',
        'Running -> Terminated',
        'Running -> Waiting',
      ],
      correctIndex: 1,
      explanation:
        'A process in the Ready state is not executing on the CPU and therefore cannot issue an I/O or event-wait request to enter the Waiting state directly.',
    },
  ],

  13: [
    {
      id: 'lq-13-1',
      lecNumber: 13,
      question:
        'Which set of information is stored by the kernel inside a Process Control Block (PCB)?',
      options: [
        'Process state, PID, Program Counter, CPU registers, memory limits, and open file list',
        'Only the C source code and compiler version used to build the program',
        'The entire contents of the hard disk partition',
        'Only the monitor screen resolution and keyboard layout',
      ],
      correctIndex: 0,
      explanation:
        'The PCB is the kernel’s per-process bookkeeping structure holding process state, PID, PC, registers, scheduling parameters, memory info, and I/O/open-file status.',
    },
    {
      id: 'lq-13-2',
      lecNumber: 13,
      question:
        'Why does the PCB save the Program Counter (PC) and CPU register contents whenever a process is interrupted?',
      options: [
        'To permanently erase the process’s progress so it restarts from main()',
        'To compress the executable file on disk',
        'So the process can resume later from the exact next instruction with its exact register state restored',
        'Because user-space code directly edits its own PCB registers',
      ],
      correctIndex: 2,
      explanation:
        'Saving the PC and registers in the PCB lets the kernel suspend a process safely and later resume execution seamlessly from the exact point of interruption.',
    },
    {
      id: 'lq-13-3',
      lecNumber: 13,
      question:
        'How does the OS kernel organize processes waiting in the Ready Queue and Device Queues?',
      options: [
        'By copying the entire executable image into each queue node',
        'By linking the PCBs of waiting processes together using queue pointers',
        'By writing each process’s stack to a text file on disk',
        'By storing only the process name string without any state',
      ],
      correctIndex: 1,
      explanation:
        'Scheduling queues (ready queue, device wait queues) are typically implemented as linked lists pointing to the PCBs of the corresponding processes.',
    },
  ],

  14: [
    {
      id: 'lq-14-1',
      lecNumber: 14,
      question:
        'Which scheduler controls the degree of multiprogramming (the number of processes resident in main memory)?',
      options: [
        'Short-term scheduler',
        'Dispatcher',
        'I/O interrupt handler',
        'Long-term scheduler (job scheduler)',
      ],
      correctIndex: 3,
      explanation:
        'The long-term scheduler selects jobs from the job pool and admits them into main memory, directly governing the degree of multiprogramming.',
    },
    {
      id: 'lq-14-2',
      lecNumber: 14,
      question:
        'Which scheduler must be extremely fast because it executes most frequently (often every few milliseconds) to select the next process for the CPU?',
      options: [
        'Short-term scheduler (CPU scheduler)',
        'Long-term scheduler',
        'Medium-term scheduler',
        'Bootloader',
      ],
      correctIndex: 0,
      explanation:
        'The short-term scheduler picks a Ready process for CPU execution very frequently, so its overhead must be minimal.',
    },
    {
      id: 'lq-14-3',
      lecNumber: 14,
      question:
        'What is the primary function of the medium-term scheduler?',
      options: [
        'Selecting which keyboard character to echo first',
        'Assigning PIDs during system boot',
        'Swapping processes out of main memory to disk (and later back in) to relieve memory pressure and balance the process mix',
        'Replacing the short-term scheduler during interrupt handling',
      ],
      correctIndex: 2,
      explanation:
        'The medium-term scheduler performs swapping—temporarily moving processes between RAM and backing store to control memory contention.',
    },
  ],

  15: [
    {
      id: 'lq-15-1',
      lecNumber: 15,
      question:
        'During a context switch from outgoing process P0 to incoming process P1, what core operations does the kernel perform?',
      options: [
        'Terminates P0 permanently and recompiles P1 from disk',
        'Saves P0’s CPU state into PCB0 and restores P1’s saved CPU state from PCB1',
        'Copies P0’s heap directly into P1’s stack',
        'Disables the PCB table so both processes share one Program Counter',
      ],
      correctIndex: 1,
      explanation:
        'A context switch preserves the outgoing process’s execution state in its PCB and reloads the incoming process’s execution state from its PCB.',
    },
    {
      id: 'lq-15-2',
      lecNumber: 15,
      question:
        'Why is context-switch time considered pure overhead in an operating system?',
      options: [
        'Because the CPU does no useful user-application work while saving and restoring process state',
        'Because every context switch deletes half of the ready queue',
        'Because context switches can only happen when the disk is idle',
        'Because the process loses its PID after every switch',
      ],
      correctIndex: 0,
      explanation:
        'While the kernel saves registers/PC and restores the next process’s context, no user instructions make forward progress, making switch latency pure overhead.',
    },
    {
      id: 'lq-15-3',
      lecNumber: 15,
      question:
        'Which hardware factor directly influences how expensive a context switch is?',
      options: [
        'The physical color of the motherboard',
        'The number of text files stored in the home directory',
        'The length of the process’s filename',
        'The number of CPU registers to save/restore, memory-management updates (such as TLB flushes), and resulting cache misses',
      ],
      correctIndex: 3,
      explanation:
        'Context-switch cost depends heavily on hardware support: register set size, memory speed, TLB invalidation, and indirect cache-warming penalties.',
    },
  ],

  16: [
    {
      id: 'lq-16-1',
      lecNumber: 16,
      question:
        'How does the role of the CPU scheduler differ from that of the dispatcher?',
      options: [
        'The scheduler selects which ready process runs next; the dispatcher gives CPU control to that process by switching context, switching to user mode, and jumping to its PC.',
        'The dispatcher chooses the scheduling algorithm; the scheduler only handles disk interrupts.',
        'Both terms refer strictly to the long-term job admission module.',
        'The dispatcher runs in user mode, while the scheduler runs on the GPU.',
      ],
      correctIndex: 0,
      explanation:
        'The CPU scheduler implements the policy (who runs next), whereas the dispatcher executes the mechanism (context switch, mode switch to user mode, jump to resume PC).',
    },
    {
      id: 'lq-16-2',
      lecNumber: 16,
      question: 'What is dispatch latency?',
      options: [
        'The total time a process spends waiting for disk I/O over its lifetime',
        'The time required by the dispatcher to stop one process and start another running',
        'The time taken to compile a program before execution',
        'The interval between two consecutive user mouse clicks',
      ],
      correctIndex: 1,
      explanation:
        'Dispatch latency measures the delay from stopping the current process to resuming execution of the newly selected process.',
    },
    {
      id: 'lq-16-3',
      lecNumber: 16,
      question:
        'Under non-preemptive (cooperative) CPU scheduling, which state transitions can trigger a scheduling decision?',
      options: [
        'Running -> Ready and Waiting -> Ready',
        'Only New -> Ready',
        'Only Running -> Waiting (e.g., I/O request) and Running -> Terminated',
        'Every timer interrupt regardless of process state',
      ],
      correctIndex: 2,
      explanation:
        'In non-preemptive scheduling, once a process holds the CPU it keeps it until it voluntarily blocks (Running -> Waiting) or finishes (Terminated).',
    },
  ],

  17: [
    {
      id: 'lq-17-1',
      lecNumber: 17,
      question:
        'Which pair of equations correctly defines Turnaround Time (TAT) and Waiting Time (WT) for a process?',
      options: [
        'TAT = Burst Time - Arrival Time; WT = Completion Time - Arrival Time',
        'TAT = Completion Time - Arrival Time; WT = Turnaround Time - Burst Time',
        'TAT = First Run - Arrival Time; WT = Completion Time - First Run',
        'TAT = Completion Time + Arrival Time; WT = Burst Time - Turnaround Time',
      ],
      correctIndex: 1,
      explanation:
        'Turnaround time is total time from arrival to completion (CT - AT), and waiting time is the portion spent waiting in the ready queue (TAT - BT).',
    },
    {
      id: 'lq-17-2',
      lecNumber: 17,
      question:
        'Which combination reflects the standard optimization goals for the five CPU scheduling criteria?',
      options: [
        'Maximize CPU utilization and throughput; minimize turnaround time, waiting time, and response time.',
        'Maximize waiting time and response time; minimize CPU utilization and throughput.',
        'Minimize CPU utilization and turnaround time; maximize waiting time and throughput.',
        'Maximize all five criteria simultaneously.',
      ],
      correctIndex: 0,
      explanation:
        'A good CPU scheduler aims to keep the CPU busy (high utilization) and finish many jobs per unit time (high throughput) while keeping TAT, WT, and RT as low as possible.',
    },
    {
      id: 'lq-17-3',
      lecNumber: 17,
      question:
        'A process arrives at t = 2, gets the CPU for the first time at t = 5, has a total CPU burst of 6, and completes at t = 13. What are its Response Time (RT), Turnaround Time (TAT), and Waiting Time (WT)?',
      options: [
        'RT = 5, TAT = 13, WT = 7',
        'RT = 3, TAT = 13, WT = 6',
        'RT = 2, TAT = 11, WT = 3',
        'RT = 3, TAT = 11, WT = 5',
      ],
      correctIndex: 3,
      explanation:
        'RT = First Run - AT = 5 - 2 = 3; TAT = CT - AT = 13 - 2 = 11; WT = TAT - BT = 11 - 6 = 5.',
    },
  ],

  18: [
    {
      id: 'lq-18-1',
      lecNumber: 18,
      question:
        'What is the Convoy Effect observed in First-Come First-Served (FCFS) scheduling?',
      options: [
        'Short processes get stuck waiting behind a single long CPU-bound process, inflating average waiting time and hurting I/O device utilization.',
        'Processes with shorter bursts preempt longer processes too frequently.',
        'Low-priority processes starve forever even when the CPU is idle.',
        'Context-switch overhead exceeds 90% of CPU time because FCFS uses a tiny time quantum.',
      ],
      correctIndex: 0,
      explanation:
        'Because FCFS is non-preemptive FIFO, one long CPU-bound job at the head of the queue delays all shorter jobs behind it—the Convoy Effect.',
    },
    {
      id: 'lq-18-2',
      lecNumber: 18,
      question:
        'Three processes arrive at t = 0 in the order P1 (BT = 24), P2 (BT = 3), and P3 (BT = 3). What is the average waiting time under FCFS?',
      options: ['3 ms', '10 ms', '17 ms', '24 ms'],
      correctIndex: 2,
      explanation:
        'Under FCFS, P1 runs [0..24] (WT = 0), P2 runs [24..27] (WT = 24), and P3 runs [27..30] (WT = 27), giving Average WT = (0 + 24 + 27) / 3 = 17 ms.',
    },
    {
      id: 'lq-18-3',
      lecNumber: 18,
      question:
        'Under FCFS scheduling, consider P1 (AT = 0, BT = 6), P2 (AT = 2, BT = 3), and P3 (AT = 4, BT = 3). What is the average Turnaround Time?',
      options: ['6', '7', '8', '9'],
      correctIndex: 1,
      explanation:
        'Gantt chart: P1 [0..6], P2 [6..9], P3 [9..12]. Turnaround times are TAT(P1)=6-0=6, TAT(P2)=9-2=7, TAT(P3)=12-4=8, so Average TAT = (6 + 7 + 8) / 3 = 7.',
    },
  ],

  19: [
    {
      id: 'lq-19-1',
      lecNumber: 19,
      question:
        'Which statement correctly describes a strength and a limitation of non-preemptive Shortest Job First (SJF) scheduling?',
      options: [
        'It guarantees zero starvation for long jobs, but produces the worst average waiting time.',
        'It minimizes average waiting time for a given set of ready jobs, but predicting the exact next CPU burst is difficult and long jobs can suffer starvation.',
        'It requires no knowledge of burst times and uses a fixed time quantum.',
        'It always executes processes strictly in order of arrival time.',
      ],
      correctIndex: 1,
      explanation:
        'SJF is provably optimal for average waiting time among non-preemptive schedules, yet true future burst lengths are unknown and continuous short arrivals can starve long processes.',
    },
    {
      id: 'lq-19-2',
      lecNumber: 19,
      question:
        'Using non-preemptive SJF (with FCFS tie-breaking) for P1 (AT=0, BT=7), P2 (AT=2, BT=4), P3 (AT=4, BT=1), and P4 (AT=5, BT=4), what is the average waiting time?',
      options: ['3', '5', '6', '4'],
      correctIndex: 3,
      explanation:
        'Gantt: P1 [0..7] (WT=0), P3 [7..8] (WT=3), P2 [8..12] (WT=6), P4 [12..16] (WT=7). Average WT = (0 + 3 + 6 + 7) / 4 = 4.',
    },
    {
      id: 'lq-19-3',
      lecNumber: 19,
      question:
        'Under non-preemptive SJF, P1 (AT = 0, BT = 8) begins executing at t = 0. When P2 (AT = 1, BT = 2) arrives at t = 1, what happens?',
      options: [
        'P1 continues running uninterrupted until t = 8, after which P2 is selected.',
        'P2 immediately preempts P1 at t = 1 because 2 < 7.',
        'P1 is terminated so P2 can run immediately.',
        'P1 and P2 alternate every 1 time unit.',
      ],
      correctIndex: 0,
      explanation:
        'Non-preemptive SJF never interrupts an already-running process; it selects the shortest ready job only when the CPU becomes free at t = 8.',
    },
  ],

  20: [
    {
      id: 'lq-20-1',
      lecNumber: 20,
      question:
        'Using preemptive SJF (SRTF) on P1 (AT=0, BT=7), P2 (AT=2, BT=4), P3 (AT=4, BT=1), and P4 (AT=5, BT=4), what is the average waiting time?',
      options: ['4', '3', '2.5', '5'],
      correctIndex: 1,
      explanation:
        'Gantt: P1 [0..2], P2 [2..4], P3 [4..5], P2 [5..7], P4 [7..11], P1 [11..16]. Waiting times: P1=9, P2=1, P3=0, P4=2. Average WT = (9 + 1 + 0 + 2) / 4 = 3.',
    },
    {
      id: 'lq-20-2',
      lecNumber: 20,
      question:
        'In preemptive SJF (SRTF), when a new process arrives, under what exact condition does it preempt the currently running process?',
      options: [
        'Whenever its total burst time is less than the running process’s original total burst time',
        'Whenever its arrival time is odd',
        'Whenever its burst time is strictly less than the currently running process’s remaining burst time',
        'Always, regardless of burst times',
      ],
      correctIndex: 2,
      explanation:
        'SRTF compares the newly arrived process’s burst time against the *remaining* CPU time of the running process, preempting only if strictly smaller.',
    },
    {
      id: 'lq-20-3',
      lecNumber: 20,
      question:
        'In the preemptive SJF trace for P1 (AT=0, BT=7), P2 (AT=2, BT=4), P3 (AT=4, BT=1), and P4 (AT=5, BT=4), what are the Response Time and Waiting Time of P2?',
      options: [
        'RT = 0, WT = 1',
        'RT = 1, WT = 1',
        'RT = 0, WT = 0',
        'RT = 2, WT = 3',
      ],
      correctIndex: 0,
      explanation:
        'P2 arrives at t = 2 and immediately preempts P1 (RT = 2 - 2 = 0), runs [2..4], waits 1 unit during [4..5] for P3, and finishes [5..7] (WT = 1).',
    },
  ],

  21: [
    {
      id: 'lq-21-1',
      lecNumber: 21,
      question:
        'Apply preemptive SJF to P1 (AT=0, BT=8), P2 (AT=1, BT=4), P3 (AT=2, BT=9), and P4 (AT=3, BT=5). What is the average waiting time?',
      options: ['5.0', '7.5', '6.5', '8.0'],
      correctIndex: 2,
      explanation:
        'Gantt: P1 [0..1], P2 [1..5] (CT=5, WT=0), P4 [5..10] (CT=10, WT=2), P1 [10..17] (CT=17, WT=9), P3 [17..26] (CT=26, WT=15). Average WT = (9 + 0 + 15 + 2) / 4 = 6.5.',
    },
    {
      id: 'lq-21-2',
      lecNumber: 21,
      question:
        'During a preemptive SJF problem, a newly arriving process has a burst time EQUAL to the remaining burst time of the currently running process. Using standard FCFS tie-breaking, what should happen?',
      options: [
        'Preempt the running process immediately to favor the newer arrival.',
        'Do not preempt; let the currently running process continue because it arrived earlier.',
        'Split the CPU equally at every 0.5 time unit.',
        'Switch to the process with the highest PID.',
      ],
      correctIndex: 1,
      explanation:
        'With FCFS tie-breaking, the running process arrived earlier and is not preempted on a tie, avoiding an unnecessary context switch.',
    },
    {
      id: 'lq-21-3',
      lecNumber: 21,
      question:
        'Which arithmetic identity provides a fast verification check on any work-conserving preemptive SJF schedule with no CPU idle gaps starting at t = 0?',
      options: [
        'Final completion timestamp equals the maximum single burst time.',
        'Sum of waiting times always equals sum of burst times.',
        'Average response time always equals average turnaround time.',
        'Final completion timestamp equals ∑(BT_i), and ∑(TAT_i) = ∑(WT_i) + ∑(BT_i).',
      ],
      correctIndex: 3,
      explanation:
        'With no idle time from t = 0, the Gantt chart must end at ∑(BT_i), and summing WT = TAT - BT across all processes guarantees ∑(TAT_i) = ∑(WT_i) + ∑(BT_i).',
    },
  ],

  22: [
    {
      id: 'lq-22-1',
      lecNumber: 22,
      question:
        'Consider three processes under SRTF scheduling: P1 (AT=0, BT=9), P2 (AT=1, BT=4), and P3 (AT=2, BT=9). What is the average waiting time?',
      options: ['5', '4', '6', '7'],
      correctIndex: 0,
      explanation:
        'Gantt: P1 [0..1] (rem=8), P2 [1..5] (CT=5, WT=0), P1 [5..13] (CT=13, WT=4), P3 [13..22] (CT=22, WT=11). Average WT = (4 + 0 + 11) / 3 = 5.',
    },
    {
      id: 'lq-22-2',
      lecNumber: 22,
      question:
        'In the SRTF schedule for P1 (AT=0, BT=9), P2 (AT=1, BT=4), and P3 (AT=2, BT=9), why is P1 chosen over P3 at t = 5 when P2 completes?',
      options: [
        'Because P1 had a smaller original burst time than P3',
        'Because P1 ran for 1 unit during [0..1], so its remaining burst time is 8 compared to P3’s remaining burst time of 9',
        'Because SRTF ignores remaining times once a process is preempted',
        'Because P3 has not arrived yet at t = 5',
      ],
      correctIndex: 1,
      explanation:
        'At t = 5, P1’s remaining burst is 8 (having already completed 1 unit at [0..1]), which is strictly shorter than P3’s remaining burst of 9.',
    },
    {
      id: 'lq-22-3',
      lecNumber: 22,
      question:
        'In that same SRTF schedule for P1 (AT=0, BT=9), P2 (AT=1, BT=4), and P3 (AT=2, BT=9), how many preemptions (interrupting an unfinished running process) occur?',
      options: ['0', '2', '3', '1'],
      correctIndex: 3,
      explanation:
        'Only one preemption occurs: at t = 1 when P2 (BT=4) interrupts unfinished P1 (rem=8). Transitions at t = 5 and t = 13 happen after normal process completion.',
    },
  ],

  23: [
    {
      id: 'lq-23-1',
      lecNumber: 23,
      question:
        'Four processes arrive as P1 (AT=0, BT=20), P2 (AT=15, BT=25), P3 (AT=30, BT=10), and P4 (AT=45, BT=15). Under SRTF, what is the total waiting time of process P2?',
      options: ['5', '10', '15', '20'],
      correctIndex: 2,
      explanation:
        'Gantt: P1 [0..20], P2 [20..30] (rem=15), P3 [30..40], P2 [40..55] (not preempted at t=45 since rem=10 < 15), P4 [55..70]. WT(P2) = (55 - 15) - 25 = 15.',
    },
    {
      id: 'lq-23-2',
      lecNumber: 23,
      question:
        'Under SRTF (FCFS tie-breaking) for P1 (AT=0, BT=6), P2 (AT=1, BT=4), P3 (AT=2, BT=2), and P4 (AT=3, BT=1), what happens at t = 3 when P4 arrives?',
      options: [
        'P3 continues running to completion at t = 4 because P4’s burst (1) is not strictly less than P3’s remaining time (1).',
        'P4 preempts P3 immediately because P4 has the smallest original burst time.',
        'P1 resumes because it has waited the longest.',
        'P2 preempts P3 because P2 arrived earlier.',
      ],
      correctIndex: 0,
      explanation:
        'P3 runs [2..3], leaving remaining time 1, which ties P4’s burst of 1. Under FCFS tie-breaking, P3 is not preempted and finishes at t = 4.',
    },
    {
      id: 'lq-23-3',
      lecNumber: 23,
      question:
        'For the same SRTF process set P1 (AT=0, BT=6), P2 (AT=1, BT=4), P3 (AT=2, BT=2), and P4 (AT=3, BT=1), what is the average Turnaround Time?',
      options: ['5', '6', '7', '6.5'],
      correctIndex: 1,
      explanation:
        'Completion times: CT(P3)=4 (TAT=2), CT(P4)=5 (TAT=2), CT(P2)=8 (TAT=7), CT(P1)=13 (TAT=13). Average TAT = (13 + 7 + 2 + 2) / 4 = 24 / 4 = 6.',
    },
  ],

  24: [
    {
      id: 'lq-24-1',
      lecNumber: 24,
      question:
        'Three processes arrive at t = 0: P1 (BT=2), P2 (BT=4), and P3 (BT=3). Under Longest Remaining Time First (LRTF) with lowest-PID tie-breaking, what is the average Turnaround Time?',
      options: ['6', '7', '9', '8'],
      correctIndex: 3,
      explanation:
        'Unit-by-unit trace: P2[0..1], P2[1..2], P3[2..3], P1[3..4], P2[4..5], P3[5..6], P1[6..7] (CT=7), P2[7..8] (CT=8), P3[8..9] (CT=9). Average TAT = (7 + 8 + 9) / 3 = 8.',
    },
    {
      id: 'lq-24-2',
      lecNumber: 24,
      question:
        'Why does LRTF scheduling typically produce frequent context switches once processes are running?',
      options: [
        'Because running the longest-remaining process decreases its remaining time until it ties or falls below other ready processes, causing unit-by-unit alternation.',
        'Because LRTF permanently blocks any process after 1 time unit.',
        'Because LRTF forces every process to perform disk I/O every millisecond.',
        'Because LRTF selects processes completely at random.',
      ],
      correctIndex: 0,
      explanation:
        'As the longest job executes, its remaining time drops until multiple jobs share the maximum remaining time, causing continuous round-by-round tie-breaking switches.',
    },
    {
      id: 'lq-24-3',
      lecNumber: 24,
      question:
        'When P1, P2, and P3 all arrive at t = 0 under LRTF with lowest-PID tie-breaking, which process finishes LAST at time ∑(BT_i)?',
      options: [
        'Always the process with the smallest initial burst time',
        'Always P1 because it has the lowest PID',
        'Always P3 (the highest-PID process), because once all remaining times equalize at 1 unit, lowest-PID tie-breaking finishes P1, then P2, and finally P3',
        'Always the process with the largest initial burst time regardless of PID',
      ],
      correctIndex: 2,
      explanation:
        'LRTF equalizes remaining times down to 1 unit across all active processes; lowest-PID tie-breaking then finishes P1, then P2, leaving the highest-PID process (P3) to finish last.',
    },
  ],

  25: [
    {
      id: 'lq-25-1',
      lecNumber: 25,
      question:
        'How does Round Robin (RR) scheduling behave if the time quantum q is chosen to be larger than the longest CPU burst in the system?',
      options: [
        'It becomes equivalent to Shortest Remaining Time First (SRTF).',
        'It degenerates into First-Come First-Served (FCFS) scheduling.',
        'It causes infinite starvation for every process.',
        'It doubles the number of context switches per process.',
      ],
      correctIndex: 1,
      explanation:
        'When q exceeds every process’s burst time, no process is ever preempted by timer expiration, so RR executes jobs strictly in FCFS order.',
    },
    {
      id: 'lq-25-2',
      lecNumber: 25,
      question:
        'What is the main drawback of choosing an extremely small time quantum q in Round Robin scheduling?',
      options: [
        'Interactive response time becomes unbounded.',
        'Processes can no longer be placed in a FIFO ready queue.',
        'Context-switch overhead consumes a large fraction of CPU time, reducing useful throughput.',
        'Short processes are forced to wait behind long processes without preemption.',
      ],
      correctIndex: 2,
      explanation:
        'If q is too small relative to context-switch latency, the CPU spends excessive time switching contexts rather than executing user instructions.',
    },
    {
      id: 'lq-25-3',
      lecNumber: 25,
      question:
        'If there are n processes in a Round Robin ready queue and the time quantum is q (ignoring context-switch overhead), what is the maximum time any process waits before getting its next CPU turn?',
      options: ['(n - 1) * q', 'n * q', 'q / n', '(n + 1) * q'],
      correctIndex: 0,
      explanation:
        'At most the other (n - 1) processes ahead in the circular queue can each use up to q units before a given process receives the CPU again.',
    },
  ],

  26: [
    {
      id: 'lq-26-1',
      lecNumber: 26,
      question:
        'Three processes arrive at t = 0 in order P1 (BT=4), P2 (BT=2), and P3 (BT=3). Under Round Robin with time quantum q = 2, what is the average waiting time?',
      options: ['3', '5', '4', '4.5'],
      correctIndex: 2,
      explanation:
        'Gantt: P1[0..2], P2[2..4] (CT=4, WT=2), P3[4..6], P1[6..8] (CT=8, WT=4), P3[8..9] (CT=9, WT=6). Average WT = (4 + 2 + 6) / 3 = 4.',
    },
    {
      id: 'lq-26-2',
      lecNumber: 26,
      question:
        'In Round Robin with q = 4, suppose the currently running process has only 1 time unit of CPU burst left. What happens after that 1 unit finishes?',
      options: [
        'The CPU stays idle for the remaining 3 units until the quantum timer expires.',
        'The process immediately releases the CPU and the scheduler dispatches the next process in the ready queue.',
        'The remaining 3 units are added to the next process’s burst time.',
        'The process restarts from the beginning to fill the quantum.',
      ],
      correctIndex: 1,
      explanation:
        'When a process finishes mid-quantum, it voluntarily yields the CPU immediately and the next ready process starts right away without wasting CPU time.',
    },
    {
      id: 'lq-26-3',
      lecNumber: 26,
      question:
        'Under Round Robin (q = 2) with P1 (AT=0, BT=5), P2 (AT=1, BT=3), and P3 (AT=2, BT=1), what is the ready-queue order immediately after P1’s first quantum ends at t = 2?',
      options: [
        '[P1, P2, P3]',
        '[P3, P2, P1]',
        '[P2, P1, P3]',
        '[P2, P3, P1]',
      ],
      correctIndex: 3,
      explanation:
        'P2 arrives at t = 1 and P3 arrives at t = 2; both are enqueued before quantum-expired P1 is appended to the tail, giving [P2, P3, P1].',
    },
  ],

  27: [
    {
      id: 'lq-27-1',
      lecNumber: 27,
      question:
        'Apply Round Robin (q = 2) to P1 (AT=0, BT=4), P2 (AT=1, BT=5), P3 (AT=2, BT=2), and P4 (AT=4, BT=1), enqueuing new arrivals at time t before a quantum-expired process. What is the average Turnaround Time?',
      options: ['7', '6', '8', '7.5'],
      correctIndex: 0,
      explanation:
        'Gantt: P1[0..2], P2[2..4], P3[4..6] (CT=6, TAT=4), P1[6..8] (CT=8, TAT=8), P4[8..9] (CT=9, TAT=5), P2[9..12] (CT=12, TAT=11). Average TAT = (8 + 11 + 4 + 5) / 4 = 7.',
    },
    {
      id: 'lq-27-2',
      lecNumber: 27,
      question:
        'In the same Round Robin schedule (P1(0,4), P2(1,5), P3(2,2), P4(4,1), q = 2), how many switches between distinct processes occur after P1 starts at t = 0?',
      options: ['4', '5', '6', '7'],
      correctIndex: 1,
      explanation:
        'The execution sequence is P1 -> P2 -> P3 -> P1 -> P4 -> P2 (5 switches). At t = 11, P2 is the only process left so it continues to t = 12 without switching.',
    },
    {
      id: 'lq-27-3',
      lecNumber: 27,
      question:
        'In standard GATE Round Robin tracing, when a new process Px arrives at the exact timestamp t that running process Py’s time quantum expires, how are they ordered in the ready queue?',
      options: [
        'Py is always placed ahead of Px.',
        'Whichever has the shorter burst time goes first.',
        'Px (the new arrival) is enqueued first, and then Py (the preempted process) is placed behind it at the tail.',
        'Py is discarded until all other processes finish.',
      ],
      correctIndex: 2,
      explanation:
        'Standard exam convention processes new arrivals up to timestamp t before re-enqueuing the process whose quantum just expired at t.',
    },
  ],

  28: [
    {
      id: 'lq-28-1',
      lecNumber: 28,
      question:
        'Apply non-preemptive Priority Scheduling (smaller number = higher priority) to P1 (AT=0, BT=4, Prio=2), P2 (AT=1, BT=3, Prio=1), and P3 (AT=1, BT=2, Prio=3). What is the average waiting time?',
      options: ['2', '4', '3', '3.5'],
      correctIndex: 2,
      explanation:
        'P1 starts at t = 0 and runs non-preemptively [0..4] (WT=0); then P2 (Prio=1) runs [4..7] (WT=3); then P3 (Prio=3) runs [7..9] (WT=6). Average WT = (0 + 3 + 6) / 3 = 3.',
    },
    {
      id: 'lq-28-2',
      lecNumber: 28,
      question:
        'What is the classic drawback of pure static Priority Scheduling?',
      options: [
        'Indefinite blocking (starvation) of low-priority processes when higher-priority jobs keep arriving',
        'Inability to execute any high-priority process before t = 10',
        'Guaranteed Convoy Effect even when all bursts are equal to 1',
        'Violation of mutual exclusion inside the PCB',
      ],
      correctIndex: 0,
      explanation:
        'A steady stream of higher-priority processes can indefinitely prevent low-priority ready processes from ever receiving the CPU.',
    },
    {
      id: 'lq-28-3',
      lecNumber: 28,
      question:
        'How does the Aging technique resolve starvation in Priority Scheduling?',
      options: [
        'By terminating any process that waits longer than 10 ms',
        'By gradually increasing the priority of processes that wait in the ready queue over time',
        'By permanently lowering the priority of I/O-bound tasks',
        'By disabling preemption across the entire OS',
      ],
      correctIndex: 1,
      explanation:
        'Aging incrementally raises the priority of long-waiting processes so that even the lowest-priority job eventually reaches top priority and runs.',
    },
  ],

  29: [
    {
      id: 'lq-29-1',
      lecNumber: 29,
      question:
        'Apply preemptive Priority Scheduling (smaller number = higher priority) to P1 (AT=0, BT=4, Prio=2), P2 (AT=1, BT=3, Prio=1), and P3 (AT=1, BT=2, Prio=3). What are the completion times of P2 and P1?',
      options: [
        'CT(P2) = 7, CT(P1) = 4',
        'CT(P2) = 4, CT(P1) = 9',
        'CT(P2) = 6, CT(P1) = 7',
        'CT(P2) = 4, CT(P1) = 7',
      ],
      correctIndex: 3,
      explanation:
        'P1 runs [0..1] (rem=3), then P2 (Prio=1) preempts P1 and finishes [1..4] (CT=4). Next P1 (Prio=2) finishes [4..7] (CT=7), followed by P3 [7..9].',
    },
    {
      id: 'lq-29-2',
      lecNumber: 29,
      question:
        'Under preemptive Priority Scheduling where a HIGHER number means HIGHER priority (FCFS tie-breaking), what is the exact completion order for P1 (AT=0, BT=5, Prio=1), P2 (AT=1, BT=3, Prio=2), P3 (AT=2, BT=2, Prio=3), and P4 (AT=4, BT=1, Prio=2)?',
      options: [
        'P3, P2, P4, P1',
        'P3, P4, P2, P1',
        'P1, P2, P3, P4',
        'P2, P3, P4, P1',
      ],
      correctIndex: 0,
      explanation:
        'Trace: P1[0..1], P2[1..2], P3[2..4] (done 1st), P2[4..6] (ties P4 at Prio 2, wins FCFS; done 2nd), P4[6..7] (done 3rd), P1[7..11] (done 4th).',
    },
    {
      id: 'lq-29-3',
      lecNumber: 29,
      question:
        'Under preemptive Priority Scheduling, what happens if a newly arrived process has the exact SAME priority as the currently running process?',
      options: [
        'The new process always preempts the running process.',
        'The running process continues without preemption, and ties are resolved by FCFS.',
        'Both processes are moved to the Waiting state.',
        'The scheduler switches to Round Robin automatically.',
      ],
      correctIndex: 1,
      explanation:
        'Preemption requires strictly higher priority; on equal priority, the running process retains the CPU under FCFS tie-breaking.',
    },
  ],

  30: [
    {
      id: 'lq-30-1',
      lecNumber: 30,
      question:
        'What is the defining difference between Multilevel Queue (MLQ) and Multilevel Feedback Queue (MLFQ) scheduling?',
      options: [
        'MLQ uses multiple CPUs, while MLFQ runs only on single-core systems.',
        'MLQ permanently assigns each process to a single fixed queue, whereas MLFQ allows processes to move dynamically between queues based on execution behavior.',
        'MLFQ forbids Round Robin in all queues, whereas MLQ requires Round Robin in every queue.',
        'MLQ eliminates starvation automatically, whereas MLFQ cannot support aging.',
      ],
      correctIndex: 1,
      explanation:
        'In MLQ processes stay permanently in their assigned queue class; MLFQ dynamically promotes and demotes processes across queues according to CPU usage and waiting time.',
    },
    {
      id: 'lq-30-2',
      lecNumber: 30,
      question:
        'In a typical MLFQ, what happens when a process consumes its entire time quantum in a higher-priority queue without yielding for I/O?',
      options: [
        'It is promoted to an even higher-priority queue.',
        'It is terminated immediately as a runaway job.',
        'It is demoted to the next lower-priority queue (usually with a larger time quantum).',
        'Its remaining burst time is cut in half.',
      ],
      correctIndex: 2,
      explanation:
        'Exhausting a full quantum signals CPU-bound behavior, so MLFQ demotes the process to a lower-priority tier while keeping short/interactive jobs near the top.',
    },
    {
      id: 'lq-30-3',
      lecNumber: 30,
      question:
        'How does MLFQ prevent starvation of CPU-bound jobs that have been demoted to the lowest-priority queue?',
      options: [
        'By aging/promoting processes that wait too long in lower-priority queues back to higher-priority queues',
        'By never admitting new interactive processes once the bottom queue is non-empty',
        'By making the lowest queue preempt the highest queue every millisecond',
        'By disabling all time quanta in the top queue',
      ],
      correctIndex: 0,
      explanation:
        'Aging (periodic priority boost) moves long-waiting processes up from lower queues so they cannot starve indefinitely behind interactive arrivals.',
    },
  ],

  31: [
    {
      id: 'lq-31-1',
      lecNumber: 31,
      question:
        'A 3-level MLFQ has Q0 (RR, q = 4), Q1 (RR, q = 8), and Q2 (FCFS). A single CPU-bound process P1 with BT = 20 enters Q0 at t = 0. In which queue does P1 complete, and for how many units does it run in that final queue?',
      options: [
        'Completes in Q1 after 8 units',
        'Completes in Q2 after 12 units',
        'Completes in Q2 after 8 units',
        'Completes in Q0 after 20 units',
      ],
      correctIndex: 2,
      explanation:
        'P1 uses 4 units in Q0 (rem = 16), moves to Q1 and uses 8 units (rem = 8), then moves to Q2 and finishes its remaining 8 units there.',
    },
    {
      id: 'lq-31-2',
      lecNumber: 31,
      question:
        'In an MLFQ with strict priority Q0 (RR, q = 8) > Q1 (RR, q = 16) > Q2 (FCFS), P1 (AT=0, BT=10) and P2 (AT=0, BT=6) enter Q0 in order P1, P2. What are their completion times?',
      options: [
        'CT(P1) = 10, CT(P2) = 16',
        'CT(P2) = 14, CT(P1) = 16',
        'CT(P1) = 14, CT(P2) = 16',
        'CT(P2) = 6, CT(P1) = 16',
      ],
      correctIndex: 1,
      explanation:
        'In Q0, P1 runs [0..8] (rem=2, demoted to Q1), then P2 runs [8..14] and finishes in Q0 (CT=14). With Q0 empty, Q1 runs P1 [14..16] (CT=16).',
    },
    {
      id: 'lq-31-3',
      lecNumber: 31,
      question:
        'In an MLFQ enforcing strict inter-queue priority (Q0 > Q1 > Q2), process P1 is running in Q1 when a new process P2 arrives in Q0. What happens?',
      options: [
        'P2 must wait until Q1 is completely empty.',
        'P1 is demoted directly to Q2 without running further.',
        'Both P1 and P2 share the CPU 50/50 simultaneously.',
        'P1 is preempted immediately so P2 can run in higher-priority queue Q0.',
      ],
      correctIndex: 3,
      explanation:
        'Under strict inter-queue priority, any arrival in a higher-priority queue (Q0) preempts lower-priority execution (Q1).',
    },
  ],

  32: [
    {
      id: 'lq-32-1',
      lecNumber: 32,
      question:
        'How does a Hard Real-Time system differ from a Soft Real-Time system?',
      options: [
        'Hard real-time systems strictly guarantee that critical tasks complete before their deadlines (missing one is a failure), whereas soft real-time systems prioritize critical tasks without an absolute guarantee.',
        'Hard real-time systems only run on mechanical hard disks, whereas soft real-time systems run in RAM.',
        'Soft real-time systems never use priority scheduling.',
        'Hard real-time systems forbid interrupts completely.',
      ],
      correctIndex: 0,
      explanation:
        'Hard real-time systems require deterministic deadline guarantees, while soft real-time systems give critical processes priority over non-critical ones without strict deadline proof.',
    },
    {
      id: 'lq-32-2',
      lecNumber: 32,
      question:
        'For a single periodic real-time task with processing time C, relative deadline D, and period P, which inequality must hold?',
      options: [
        '0 <= P <= D <= C',
        '0 <= D <= C <= P',
        '0 <= C <= D <= P',
        'C + D <= P always',
      ],
      correctIndex: 2,
      explanation:
        'A periodic task must need no more execution time than its deadline, and its deadline is at most its period: 0 <= C <= D <= P.',
    },
    {
      id: 'lq-32-3',
      lecNumber: 32,
      question:
        'Which two kernel latencies must be kept minimal and strictly bounded to guarantee real-time event response?',
      options: [
        'Compilation latency and linking latency',
        'Interrupt latency and dispatch latency',
        'Disk formatting latency and boot latency',
        'Swap-file creation latency and login latency',
      ],
      correctIndex: 1,
      explanation:
        'Event latency in a real-time OS is governed by interrupt latency (time from interrupt arrival to ISR start) and dispatch latency (time to preempt and dispatch the real-time task).',
    },
  ],

  33: [
    {
      id: 'lq-33-1',
      lecNumber: 33,
      question:
        'How does Rate Monotonic Scheduling (RMS) assign priorities to periodic real-time tasks?',
      options: [
        'Statically, giving higher priority to tasks with longer periods',
        'Dynamically, changing priority whenever a task’s remaining burst changes',
        'Statically, giving higher priority to tasks with shorter periods (higher invocation rates)',
        'Randomly at the start of every hyperperiod',
      ],
      correctIndex: 2,
      explanation:
        'RMS is a static-priority algorithm that assigns priority inversely proportional to period P: shorter period (higher rate) = higher static priority.',
    },
    {
      id: 'lq-33-2',
      lecNumber: 33,
      question:
        'What is the Liu–Layland sufficient CPU utilization bound for n periodic tasks under RMS, and what limit does it approach as n grows large?',
      options: [
        'n(2^(1/n) - 1), approaching ln(2) ≈ 69.3%',
        '1 - (1/n), approaching 100%',
        '1 / n, approaching 0%',
        '2^(1/n), approaching 50%',
      ],
      correctIndex: 0,
      explanation:
        'If total utilization ∑(C_i / P_i) <= n(2^(1/n) - 1), RMS guarantees all deadlines are met; as n -> ∞, this bound converges to ln(2) ≈ 0.693 (69.3%).',
    },
    {
      id: 'lq-33-3',
      lecNumber: 33,
      question:
        'A set of 2 periodic tasks has total CPU utilization U = 0.85, which exceeds the 2-task RMS bound (2(√2 - 1) ≈ 0.828) but is below 1.0. What can we conclude?',
      options: [
        'The task set is guaranteed to miss deadlines under RMS.',
        'The task set is guaranteed to be schedulable under RMS without checking.',
        'The task set cannot even be scheduled under EDF.',
        'The RMS bound test is inconclusive (sufficient but not necessary), so we must construct the schedule or run response-time analysis to check feasibility.',
      ],
      correctIndex: 3,
      explanation:
        'The Liu–Layland utilization bound is sufficient, not necessary; task sets with U between the bound and 1.0 may still meet all deadlines under RMS and must be checked explicitly.',
    },
  ],

  34: [
    {
      id: 'lq-34-1',
      lecNumber: 34,
      question:
        'Two periodic tasks have T1 (C1 = 20, P1 = 50) and T2 (C2 = 35, P2 = 100). Which statement is true under Rate Monotonic Scheduling?',
      options: [
        'T2 gets higher priority and the task set misses a deadline.',
        'T1 gets higher priority, total utilization U = 0.75 <= 0.828, and the task set is guaranteed schedulable under RMS.',
        'Total utilization is U = 0.95, so it fails the RMS bound.',
        'T1 and T2 receive identical static priority.',
      ],
      correctIndex: 1,
      explanation:
        'Since P1 = 50 < P2 = 100, T1 has higher priority. Total utilization is 20/50 + 35/100 = 0.40 + 0.35 = 0.75, which is <= 0.828 and thus guaranteed schedulable.',
    },
    {
      id: 'lq-34-2',
      lecNumber: 34,
      question:
        'Consider T1 (C1 = 25, P1 = 50) and T2 (C2 = 35, P2 = 80) scheduled under RMS. What happens to the first instance of T2 (deadline = 80)?',
      options: [
        'It finishes early at t = 60 with 20 units to spare.',
        'It finishes right on time at t = 80.',
        'It misses its deadline at t = 80 because T1 preempts it at t = 50 for 25 units, leaving T2 only 30 units of CPU time before t = 80.',
        'It never gets to start before t = 80.',
      ],
      correctIndex: 2,
      explanation:
        'T1 runs [0..25], T2 runs [25..50] (25 units done, 10 left), T1’s 2nd instance preempts during [50..75], and T2 gets only [75..80] (5 more units), missing its t = 80 deadline by 5 units.',
    },
    {
      id: 'lq-34-3',
      lecNumber: 34,
      question:
        'For three periodic tasks T1 (C=1, P=4), T2 (C=1, P=5), and T3 (C=1, P=10), what is the total CPU utilization U, and is the set guaranteed schedulable by the 3-task RMS bound (~0.78)?',
      options: [
        'U = 0.55; yes, guaranteed schedulable (0.55 <= 0.78) with priority T1 > T2 > T3.',
        'U = 0.85; no, fails the 3-task RMS bound.',
        'U = 0.45; yes, with priority T3 > T2 > T1.',
        'U = 0.65; no, because three tasks cannot be scheduled by RMS.',
      ],
      correctIndex: 0,
      explanation:
        'U = 1/4 + 1/5 + 1/10 = 0.25 + 0.20 + 0.10 = 0.55 <= 0.78, so RMS guarantees schedulability with priority T1 > T2 > T3.',
    },
  ],

  35: [
    {
      id: 'lq-35-1',
      lecNumber: 35,
      question:
        'How does Earliest Deadline First (EDF) scheduling assign priorities to ready tasks?',
      options: [
        'Statically based on the shortest task period',
        'Dynamically, always giving highest priority to the ready task with the closest absolute deadline',
        'Statically based on the smallest execution time C',
        'In circular Round Robin order ignoring deadlines',
      ],
      correctIndex: 1,
      explanation:
        'EDF recalculates priority dynamically so whichever ready task currently has the earliest absolute deadline runs first.',
    },
    {
      id: 'lq-35-2',
      lecNumber: 35,
      question:
        'Ignoring context-switch overhead and assuming D_i = P_i, what is the theoretical uniprocessor CPU utilization bound for EDF schedulability?',
      options: ['69.3%', '82.8%', '50%', '100% (∑(C_i / P_i) <= 1.0)'],
      correctIndex: 3,
      explanation:
        'EDF is optimal on a single processor: a periodic task set with D_i = P_i is schedulable under EDF if and only if total CPU utilization ∑(C_i / P_i) <= 1.0 (100%).',
    },
    {
      id: 'lq-35-3',
      lecNumber: 35,
      question:
        'Consider T1 (C1 = 25, P1 = 50) and T2 (C2 = 35, P2 = 80) scheduled under EDF (instead of RMS). What happens at t = 50 when T1’s second instance arrives?',
      options: [
        'T1’s second instance preempts T2 immediately because T1 has a shorter period.',
        'Both T1 and T2 miss their deadlines at t = 80.',
        'T2 is NOT preempted because its deadline (80) is earlier than T1’s new deadline (100); T2 finishes at t = 60 and T1 finishes at t = 85.',
        'The CPU goes idle until t = 80.',
      ],
      correctIndex: 2,
      explanation:
        'At t = 50, T2 has absolute deadline 80 while T1’s 2nd instance has deadline 100. EDF keeps running T2 through [50..60], then runs T1 during [60..85], meeting all deadlines.',
    },
  ],

  36: [
    {
      id: 'lq-36-1',
      lecNumber: 36,
      question:
        'How does Shared Memory IPC differ from Message Passing IPC in terms of kernel involvement and speed?',
      options: [
        'Shared memory requires kernel intervention only to establish the shared segment, after which processes communicate directly in user space at memory speed; message passing invokes the kernel for every send/receive.',
        'Message passing bypasses the kernel completely, whereas shared memory requires a system call for every byte read.',
        'Shared memory works only across different networked computers, whereas message passing works only on one CPU.',
        'Both models require identical kernel copies on every single read and write.',
      ],
      correctIndex: 0,
      explanation:
        'Once the OS maps a shared memory region into cooperating processes, accesses proceed at RAM speed without system calls; message passing routes each message through kernel buffers.',
    },
    {
      id: 'lq-36-2',
      lecNumber: 36,
      question:
        'In Message Passing IPC, what distinguishes indirect communication from direct communication?',
      options: [
        'Indirect communication requires both processes to share a pointer in heap memory.',
        'Direct communication explicitly names the sender/receiver process, whereas indirect communication sends and receives messages through a shared mailbox or port.',
        'Direct communication is always asynchronous, whereas indirect communication is always zero-capacity.',
        'Indirect communication works only with hardware interrupts.',
      ],
      correctIndex: 1,
      explanation:
        'Direct communication addresses the peer process directly (send(P, msg)), while indirect communication decouples peers via a named mailbox or port (send(A, msg)).',
    },
    {
      id: 'lq-36-3',
      lecNumber: 36,
      question:
        'What is the purpose of a Signal in UNIX/POSIX Inter-Process Communication?',
      options: [
        'To transfer multi-gigabyte binary files directly between two processes',
        'To allocate a new virtual address space during exec()',
        'To deliver a lightweight asynchronous notification to a process that a specific event (such as SIGINT or SIGKILL) has occurred',
        'To replace the per-process file descriptor table',
      ],
      correctIndex: 2,
      explanation:
        'Signals asynchronously notify a target process of kernel or peer events (e.g., Ctrl+C SIGINT, termination requests, or faults) without carrying a bulk data stream.',
    },
  ],

  37: [
    {
      id: 'lq-37-1',
      lecNumber: 37,
      question:
        'After a UNIX process calls `int fd[2]; pipe(fd);`, how are the two file descriptors assigned?',
      options: [
        'fd[0] is the write end and fd[1] is the read end.',
        'Both fd[0] and fd[1] support simultaneous bidirectional reading and writing.',
        'fd[0] is the error stream and fd[1] is the status stream.',
        'fd[0] is the read end and fd[1] is the write end, forming a unidirectional byte stream.',
      ],
      correctIndex: 3,
      explanation:
        'pipe(fd) creates a unidirectional kernel-buffered FIFO byte stream where bytes written to fd[1] are read in order from fd[0].',
    },
    {
      id: 'lq-37-2',
      lecNumber: 37,
      question:
        'What is the key difference between an ordinary (anonymous) pipe and a named pipe (FIFO created via mkfifo)?',
      options: [
        'An ordinary pipe exists only in memory for related processes (such as parent-child after fork()), whereas a named pipe has a filesystem path so unrelated processes can communicate.',
        'An ordinary pipe persists on disk after reboot, whereas a named pipe disappears on fork().',
        'Named pipes can only transmit 1 byte at a time.',
        'Ordinary pipes work across two different computers over TCP/IP, whereas named pipes do not.',
      ],
      correctIndex: 0,
      explanation:
        'Anonymous pipes are ephemeral and require descriptor inheritance across fork(), while FIFOs have a directory entry in the filesystem allowing unrelated processes to open them.',
    },
    {
      id: 'lq-37-3',
      lecNumber: 37,
      question:
        'In a parent-to-child ordinary pipe where the buffer is empty, when does the child’s `read(fd[0], ...)` return 0 (EOF) instead of blocking?',
      options: [
        'Immediately after the first byte is written by the parent',
        'Only when all open file descriptors referring to the write end (fd[1]) across all processes—including the child’s own unused copy—have been closed',
        'Only when the parent calls fork() a second time',
        'Whenever the child closes fd[0] before calling read()',
      ],
      correctIndex: 1,
      explanation:
        'The kernel delivers EOF (return value 0) on an empty pipe only when the write-end reference count drops to zero, so the reader must close its unused copy of fd[1].',
    },
  ],
};
