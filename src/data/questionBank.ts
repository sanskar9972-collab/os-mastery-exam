import type { InterviewQuestion, CollegeExamQuestion } from '../types/os';

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // =========================================================================
  // TOPIC 1: OS OVERVIEW & INTERRUPTS (4 questions)
  // =========================================================================
  {
    id: 'iq-01',
    topicId: 'os-overview-interrupts',
    question:
      'What happens step-by-step in hardware and the OS during a read() system call compared to a normal library call like strlen()? Why does clock_gettime() avoid a real syscall on Linux?',
    difficulty: 'Easy',
    companies: ['Google', 'Microsoft', 'Intel', 'Red Hat'],
    category: 'Conceptual',
    answer:
      'A normal library call such as `strlen()` stays entirely in Ring 3 (user mode): the CPU pushes the return address via `call`, executes instructions on the user stack, and returns via `ret` in a few nanoseconds without touching privileged hardware state.\n\n' +
      'A `read()` system call must cross the user-to-kernel privilege boundary:\n' +
      '1. **libc wrapper**: Loads the syscall number (`__NR_read = 0` on x86-64) into `%rax` and arguments `(fd, buf, count)` into `%rdi`, `%rsi`, `%rdx`, then executes the `syscall` instruction (`svc #0` on AArch64).\n' +
      '2. **Hardware privilege transition**: `syscall` saves `%rip` into `%rcx` and `%rflags` into `%r11`, masks interrupts per `IA32_FMASK`, elevates CPL from Ring 3 to Ring 0, and jumps to the kernel entry point in `IA32_LSTAR` (`entry_SYSCALL_64`).\n' +
      '3. **Kernel stack & KPTI**: The entry stub executes `swapgs` to reach per-CPU kernel data, switches from the user stack pointer to the task\'s kernel stack, switches page tables if Kernel Page Table Isolation (KPTI) is active, and saves user registers onto `struct pt_regs`.\n' +
      '4. **Dispatch & work**: The kernel indexes `sys_call_table[%rax]`, invokes `__x64_sys_read` -> VFS -> filesystem/driver, validates the user buffer, and copies bytes via `copy_to_user()`.\n' +
      '5. **Return**: Restores registers, switches back to user page tables and user stack, and executes `sysretq` to drop back to Ring 3 with the byte count (or `-errno`) in `%rax`.\n\n' +
      '**Why `clock_gettime()` avoids a syscall**: Linux maps a read-only kernel-maintained shared page called the **vDSO** (virtual Dynamic Shared Object) and a `vvar` data page into every process\'s address space. `clock_gettime()` reads the monotonic TSC (`rdtsc`) plus kernel-updated clock calibration coefficients directly in user space—zero Ring 0 transition, ~15–25 ns instead of ~150–600 ns.',
    codeSnippet: `// x86-64 Linux raw read() syscall vs vDSO fast path
long raw_read(int fd, void *buf, size_t len) {
    long ret;
    register long rax __asm__("rax") = 0; // __NR_read
    register long rdi __asm__("rdi") = fd;
    register long rsi __asm__("rsi") = (long)buf;
    register long rdx __asm__("rdx") = (long)len;
    __asm__ volatile (
        "syscall"
        : "=a"(ret)
        : "a"(rax), "D"(rdi), "S"(rsi), "d"(rdx)
        : "rcx", "r11", "memory"
    );
    return ret;
}`,
    followUpTrap:
      'If vDSO avoids a Ring 0 trap, how does user space avoid reading a torn/inconsistent clock update when the kernel updates the `vvar` timekeeping struct concurrently on another CPU?',
    interviewerLooksFor: [
      'Accurate distinction between Ring 3 `call`/`ret` and Ring 0 `syscall`/`sysret` (and `swapgs`/kernel stack switch).',
      'Awareness of KPTI (Meltdown mitigation) inflating syscall latency via CR3 switches and TLB overhead.',
      'Understanding of vDSO + `vvar` mapping for read-only kernel state (`clock_gettime`, `getcpu`).',
      'Bonus for trap answer: Lockless **seqlock** (`seqcount`) retry loop in user space verifying an even, unchanged sequence counter before and after reading.'
    ]
  },
  {
    id: 'iq-02',
    topicId: 'os-overview-interrupts',
    question:
      'A high-frequency NIC or sensor interrupt fires while the CPU is already inside another ISR. How do hardware interrupt controllers and Linux handle interrupt priority, nesting, and interrupt storms?',
    difficulty: 'Medium',
    companies: ['Qualcomm', 'NVIDIA', 'Apple', 'Cisco'],
    category: 'Scenario / Debugging',
    answer:
      'Hardware controllers (x86 **LAPIC/IOAPIC** or ARM **GIC**) arbitrate pending IRQs using priority classes and per-CPU Interrupt Priority Registers (e.g., APIC TPR / GIC PMR). When an IRQ is accepted, the hardware masks equal-or-lower priority interrupts while optionally allowing strictly higher-priority IRQs to preempt (nested interrupts).\n\n' +
      '**Why modern Linux avoids deep hardirq nesting**:\n' +
      '- Historically Linux allowed `IRQF_DISABLED` vs nested IRQs, which risked kernel stack overflow (8–16 KB stacks) during interrupt bursts. Since Linux 2.6.35+, all hardirq handlers run with **local CPU interrupts disabled** (`local_irq_disable`) for the brief duration of the top half.\n' +
      '- To prevent missing time-critical events or starving user space, Linux strictly splits interrupt handling into two halves:\n' +
      '  1. **Top Half (HardIRQ)**: Minimal, non-blocking work—acknowledge hardware status register, copy descriptor index or mask device IRQ, schedule bottom half, and return in microseconds.\n' +
      '  2. **Bottom Half (SoftIRQ / Threaded IRQ / Workqueue)**: Runs with hardware interrupts **re-enabled**, allowing high-priority IRQs to preempt packet processing or DMA completion handling.\n' +
      '- **Interrupt Storm Mitigation**: Under heavy load, high-rate devices switch from interrupt-driven to polled mode (e.g., **NAPI** in networking, IRQ coalescing timers on NVMe/NICs), and `ksoftirqd` prevents softirqs from monopolizing 100% of CPU.',
    followUpTrap:
      'What happens if a level-triggered interrupt line is NOT cleared on the device before the hardirq returns and re-enables interrupts?',
    interviewerLooksFor: [
      'Clear understanding of APIC/GIC priority masking vs edge-triggered vs level-triggered IRQ semantics.',
      'Knowledge that modern Linux executes hardirqs with local IRQs disabled to bound kernel stack depth.',
      'Explanation of Top-Half vs Bottom-Half split and storm defenses (NAPI, interrupt coalescing, threaded IRQs).',
      'Trap answer: A level-triggered IRQ immediately re-fires in an infinite loop (hard lockup); if deferred to a threaded IRQ, Linux uses `IRQF_ONESHOT` to keep the line masked until the thread finishes.'
    ]
  },
  {
    id: 'iq-03',
    topicId: 'os-overview-interrupts',
    question:
      'Predict the exact number of processes and printed lines when fork() is combined with buffered printf() (without newline) and short-circuit boolean operators. How does Copy-on-Write (CoW) affect fork() performance?',
    difficulty: 'Medium',
    companies: ['Meta', 'Amazon', 'Uber', 'Microsoft'],
    category: 'Coding / Kernel',
    answer:
      'Two subtle OS + C-runtime mechanisms trip up candidates here:\n\n' +
      '1. **Boolean short-circuiting with `fork()`**: In `fork() && fork() || fork()`, `fork()` returns `0` in the child and `> 0` (child PID) in the parent.\n' +
      '   - Initial parent `P0` calls `fork1`: spawns `C1`. `P0` gets truthy -> evaluates `fork2` (spawns `C2`). `P0` gets truthy -> `&&` is true -> short-circuits `||` (does NOT call `fork3`).\n' +
      '   - `C1` got `0` from `fork1` -> skips `fork2` -> `&&` is false -> evaluates `fork3` (spawns `C3`).\n' +
      '   - `C2` got `0` from `fork2` -> `&&` is false -> evaluates `fork3` (spawns `C4`).\n' +
      '   - Total processes = **5** (`P0, C1, C2, C3, C4`), not $2^3 = 8$!\n\n' +
      '2. **stdio buffering duplication**: `stdout` is **line-buffered** on a TTY, but **fully buffered** (4–8 KB block buffer in user-space `FILE *stdout`) when redirected to a pipe or file (`./a.out > out.txt`). If `printf("OS")` lacks `\\n` before `fork()`, the unflushed user-space buffer is cloned into every child\'s address space—causing `"OS"` to be flushed multiple times on `exit()`!\n\n' +
      '3. **Copy-on-Write (CoW)**: `fork()` does NOT immediately copy physical RAM pages. It duplicates only the parent\'s **page tables** and marks writable PTEs read-only in both parent and child (incrementing page refcounts). A physical page is copied only upon a write page fault. However, for a 100 GB process (e.g., Redis `BGSAVE`), cloning the page tables themselves (~200 MB of PTEs) plus subsequent CoW write faults still causes noticeable latency spikes.',
    codeSnippet: `#include <stdio.h>
#include <unistd.h>

int main(void) {
    printf("Start ");            // Unflushed in user-space stdout buffer!
    // fflush(stdout);           // Fix: always flush before fork()
    if (fork() && fork()) {
        // Only original parent reaches here
    } else {
        fork();                  // Executed by C1 and C2
    }
    printf("End\\n");             // Redirected to file: "Start " prints 5x!
    return 0;
}`,
    followUpTrap:
      'Why does `vfork()` (or `posix_spawn()`) exist if Linux already implements Copy-on-Write for `fork()`?',
    interviewerLooksFor: [
      'Exact process-tree tracing of `fork()` return values (`0` vs `>0`) with C short-circuit evaluation.',
      'Recognition that `stdout` buffering changes from line-buffered (TTY) to fully-buffered (pipe/file) and lives in user-space RAM cloned by `fork()`.',
      'Accurate explanation of CoW mechanics: PTE duplication + read-only bit + write fault handler.',
      'Trap answer: Even with CoW, `fork()` on a multi-GB process must copy huge page tables and triggers TLB shootdowns; `vfork()`/`posix_spawn()` borrows the parent\'s `mm_struct` until `execve()`.'
    ]
  },
  {
    id: 'iq-04',
    topicId: 'os-overview-interrupts',
    question:
      'A high-throughput Linux network and storage service (100 Gbps / 1M IOPS) spends 45% of its CPU time in syscall entry/exit and interrupts. How do io_uring, eBPF/XDP, and kernel-bypass architectures eliminate these costs?',
    difficulty: 'Hard',
    companies: ['Cloudflare', 'Google', 'Red Hat', 'Meta'],
    category: 'System Design',
    answer:
      'Each traditional synchronous syscall (`read`/`write`/`epoll_wait`) pays a fixed cost: Ring 3->0 transition, KPTI CR3 switch, Spectre/MDS mitigations, VFS indirection, and cache pollution. Modern Linux attacks this via three architectural patterns:\n\n' +
      '1. **`io_uring` (Asynchronous Ring Buffers)**: Shares two lock-free circular queues (`SQ` Submission Queue and `CQ` Completion Queue) between user space and kernel via `mmap()`. The app enqueues 64–256 I/O ops in user memory and submits them with **one** `io_uring_enter()` syscall—or **zero syscalls** when `IORING_SETUP_SQPOLL` dedicates a kernel poller thread. Fixed buffers (`IORING_REGISTER_BUFFERS`) also eliminate per-IO page pinning.\n' +
      '2. **eBPF + XDP (eXpress Data Path)**: Runs JIT-compiled, verifier-proven bytecode inside the NIC driver right after DMA—**before** the kernel even allocates an `sk_buff`! Dropped DDoS packets or redirected load-balancer frames (`XDP_DROP`, `XDP_TX`) never traverse the TCP/IP stack or cross into user space.\n' +
      '3. **Kernel Bypass (DPDK / SPDK)**: Maps NIC/NVMe DMA rings directly into Ring 3 via VFIO/UIO and runs dedicated user-space busy-poll threads—eliminating interrupts, syscalls, and kernel copies altogether at the expense of burning 100% of pinned cores and losing standard OS socket/firewall tooling.',
    followUpTrap:
      'Why does Cloudflare prefer XDP + `AF_XDP` over pure DPDK for many production edge services?',
    interviewerLooksFor: [
      'Quantified intuition for syscall amortization via batching (`io_uring` SQ/CQ shared rings + `SQPOLL`).',
      'Understanding of XDP hook placement (pre-`sk_buff` allocation inside the driver) and eBPF verifier safety.',
      'Trade-offs of DPDK/SPDK (ultra-low latency vs dedicated 100% polling cores, losing standard Linux observability/routing).',
      'Trap answer: XDP lets fast-path traffic drop/redirect at line rate while seamlessly passing normal control/SSH/TCP traffic (`XDP_PASS`) to the standard Linux networking stack.'
    ]
  },

  // =========================================================================
  // TOPIC 2: THREADS & CONCURRENCY (4 questions)
  // =========================================================================
  {
    id: 'iq-05',
    topicId: 'threads-concurrency',
    question:
      'Compare processes, kernel threads (1:1), user threads (N:1), and M:N runtimes (like Go). How does Linux actually implement both processes and threads under the hood using clone()?',
    difficulty: 'Easy',
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft'],
    category: 'Conceptual',
    answer:
      'Linux makes no rigid architectural distinction between processes and threads: both are represented in the kernel as schedulable tasks (`struct task_struct`). The difference is solely which kernel resource namespaces are **shared** via `clone()` flags:\n\n' +
      '- **Shared across threads in a process**: Virtual address space (`CLONE_VM` -> same `mm_struct`, heap, globals, code), open file descriptor table (`CLONE_FILES`), signal dispositions (`CLONE_SIGHAND`), and Thread Group ID (`CLONE_THREAD` -> same POSIX `PID`, unique `TID`).\n' +
      '- **Private per thread**: CPU registers (`rip`, `rsp`, general-purpose), user stack & kernel stack, Thread-Local Storage (`CLONE_SETTLS` / `%fs` base), signal mask, and `errno`.\n\n' +
      '**Why thread context switch is faster than process context switch**: Both save/restore registers and kernel stacks, but switching between threads of the **same process** keeps the same `mm_struct` (same CR3 page-table root), avoiding a **TLB flush** (or ASID/PCID pressure) and preserving warm L1/L2 instruction & shared data caches.\n\n' +
      '**Threading models**:\n' +
      '- **1:1 (Linux NPTL `pthread`)**: True multicore parallelism and non-blocking sibling threads on I/O, but ~1–8 MB virtual stack reservations and kernel transition per block.\n' +
      '- **N:1 (green threads)**: Ultra-fast user-space switching, but a single blocking syscall stalls all threads and cannot use multiple CPU cores.\n' +
      '- **M:N (Go runtime G-M-P)**: Multiplexes millions of tiny growable-stack goroutines (2 KB start) onto `GOMAXPROCS` OS threads using non-blocking `epoll`/netpoller and work stealing.',
    codeSnippet: `// How glibc creates a process (fork) vs a POSIX thread (pthread_create)
// Process: copies mm_struct (CoW), files, sighand
clone(SIGCHLD, 0);

// Thread: shares address space, FDs, signal handlers, thread group (PID)
clone(CLONE_VM | CLONE_FS | CLONE_FILES | CLONE_SIGHAND |
      CLONE_THREAD | CLONE_SYSVSEM | CLONE_SETTLS |
      CLONE_PARENT_SETTID | CLONE_CHILD_CLEARTID, stack_top);`,
    followUpTrap:
      'If two processes share the same memory via `CLONE_VM` (threads), how can `errno` be thread-safe in C when it looks like a global variable?',
    interviewerLooksFor: [
      'Exact breakdown of shared (`mm_struct`, heap, FDs) vs private (stack, registers, TLS, signal mask) thread state.',
      'Linux `task_struct` + `clone()` flags (`CLONE_VM`, `CLONE_THREAD`) insight.',
      'Hardware reason thread switches beat process switches (no CR3 switch / TLB invalidation).',
      'Trap answer: `errno` is a macro expanding to `(*__errno_location())`, which returns a pointer to a per-thread variable stored in Thread-Local Storage (accessed via `%fs` on x86-64).'
    ]
  },
  {
    id: 'iq-06',
    topicId: 'threads-concurrency',
    question:
      'Four threads run on 4 CPU cores, each incrementing its own dedicated slot `counters[tid]` with ZERO locks or shared indices—yet adding more threads makes execution 5x SLOWER. Diagnose and fix this.',
    difficulty: 'Medium',
    companies: ['Meta', 'Intel', 'AMD', 'Apple'],
    category: 'Scenario / Debugging',
    answer:
      'This is textbook **False Sharing** caused by hardware cache coherency (MESI/MOESI protocol) operating at **cache-line granularity** (typically **64 bytes** on x86-64/ARM, 128 bytes on Apple Silicon M-series).\n\n' +
      '**What happens in hardware**:\n' +
      '1. `counters[0]` through `counters[3]` (four 8-byte `uint64_t`s = 32 bytes) all sit inside the **exact same 64-byte cache line**.\n' +
      '2. Core 0 writes `counters[0]`, requiring Exclusive/Modified (**M**) ownership of the cache line via a Read-For-Ownership (RFO) bus/interconnect message.\n' +
      '3. Nanoseconds later, Core 1 writes `counters[1]`—broadcasting an RFO that **invalidates (I)** Core 0\'s copy and forces a cache-to-cache transfer across the interconnect.\n' +
      '4. Every single increment ping-pongs the cache line across cores (cache-line bouncing), turning a 1-cycle L1 hit into a ~40–100 cycle L3/interconnect coherency stall.\n\n' +
      '**Diagnosis**: `perf c2c record` / `perf stat -e cache-misses` shows massive **HITM** (Hit Modified) stalls on the struct address.\n\n' +
      '**Fix**: Pad/align each per-thread counter to its own cache line (`alignas(64)` or `std::hardware_destructive_interference_size`), or accumulate in a thread-local register/variable and flush once at the end.',
    codeSnippet: `#include <stdalign.h>
#include <stdint.h>

// BAD: 4 counters share a single 64-byte cache line -> severe MESI ping-pong
struct BadCounters {
    uint64_t count[4];
};

// GOOD: Each thread owns a dedicated 64-byte cache line (128B on Apple Silicon)
struct alignas(64) PaddedCounter {
    uint64_t value;
    char pad[64 - sizeof(uint64_t)];
};

struct PaddedCounter counters[4]; // Zero cross-core invalidations`,
    followUpTrap:
      'Why might padding to 64 bytes STILL suffer false sharing on certain Intel CPUs with spatial prefetching or Apple M-series chips?',
    interviewerLooksFor: [
      'Immediate identification of false sharing and MESI cache-coherency RFO invalidations.',
      'Exact cache line size awareness (64 B standard; 128 B on Apple Silicon / adjacent-line prefetcher).',
      'Practical profiling proof (`perf c2c` HITM metrics) and clean fix (`alignas(64)` or local register accumulation).',
      'Trap answer: Intel\'s L2 adjacent cache-line prefetcher fetches 128-byte pairs, and Apple Silicon uses native 128-byte cache lines—so 128-byte alignment eliminates even prefetcher-induced false sharing.'
    ]
  },
  {
    id: 'iq-07',
    topicId: 'threads-concurrency',
    question:
      'A multithreaded C++ service occasionally hangs forever inside the child process right after calling fork(). Why is calling fork() from a multithreaded process dangerous, and how do you fix it?',
    difficulty: 'Medium',
    companies: ['Microsoft', 'NVIDIA', 'Cisco', 'Uber'],
    category: 'Coding / Kernel',
    answer:
      'Under POSIX semantics, **`fork()` clones ONLY the calling thread** into the child process—all other threads simply vanish in the child. However, the entire heap and global memory state (including every locked `pthread_mutex_t`) is copied verbatim!\n\n' +
      '**The Deadlock Mechanism**:\n' +
      '1. Suppose Thread B is inside `malloc()`, holding glibc\'s internal arena mutex `arena_lock`.\n' +
      '2. At that exact instant, Thread A calls `fork()`.\n' +
      '3. In the child process, Thread B **does not exist**, so nobody will EVER unlock `arena_lock`.\n' +
      '4. If the child calls `malloc()`, `printf()`, `syslog()`, or any non-async-signal-safe function before `execve()`, it tries to acquire `arena_lock` and **deadlocks permanently**.\n\n' +
      '**Fixes (in order of engineering preference)**:\n' +
      '1. **Best**: Replace `fork() + exec()` with **`posix_spawn()`** (which uses `clone(CLONE_VM | CLONE_VFORK)` safely inside libc).\n' +
      '2. **Mandatory if using `fork()`**: Between `fork()` and `execve()`, the child may ONLY call **async-signal-safe** functions (e.g., `close`, `dup2`, `_exit`, `execve`—NEVER `malloc`, `printf`, or C++ constructors).\n' +
      '3. **Library mitigation**: `pthread_atfork(prepare, parent, child)` acquires internal locks in `prepare` and releases them in `parent`/`child`—but this is notoriously fragile because global lock ordering across third-party libraries is nearly impossible.',
    codeSnippet: `// SAFE child path after fork() in a multithreaded process:
pid_t pid = fork();
if (pid == 0) {
    // ONLY async-signal-safe syscalls allowed! No malloc(), no printf()!
    dup2(pipe_fd[1], STDOUT_FILENO);
    close(pipe_fd[0]);
    close(pipe_fd[1]);
    char *const argv[] = { "/usr/bin/worker", NULL };
    execve(argv[0], argv, environ);
    _exit(127); // NOT exit()! exit() flushes locked stdio buffers!
}`,
    followUpTrap:
      'Why did the snippet call `_exit(127)` instead of `exit(127)` if `execve()` fails?',
    interviewerLooksFor: [
      'Exact POSIX rule: `fork()` duplicates only the calling thread while preserving locked mutex state from vanished threads.',
      'Concrete victim example (`malloc` arena lock, `stdio` lock, logging mutex).',
      'Restriction to async-signal-safe calls between `fork()` and `execve()`, and `posix_spawn()` preference.',
      'Trap answer: `exit()` invokes `atexit()` handlers and flushes `FILE*` stdio buffers (which both risks double-flushing parent data AND can deadlock on a vanished thread\'s stdio mutex), whereas `_exit()` terminates immediately in the kernel.'
    ]
  },
  {
    id: 'iq-08',
    topicId: 'threads-concurrency',
    question:
      'Design a Linux network server handling 1 million concurrent mostly-idle TCP connections (C10M). Compare thread-per-connection vs epoll event loop, and explain Edge-Triggered (EPOLLET) bugs and the Thundering Herd problem.',
    difficulty: 'Hard',
    companies: ['Cloudflare', 'Uber', 'Google', 'Meta'],
    category: 'System Design',
    answer:
      '**Why Thread-Per-Connection Fails at 1M Connections**:\n' +
      '- Even with shrunk 64 KB stacks + kernel stacks (16 KB) + `task_struct`, 1M threads burn ~80 GB RAM just for idle stacks, wreck L1/L2/TLB caches, and choke scheduler runqueues.\n\n' +
      '**Why `epoll` Scales (O(1) Ready-List)**:\n' +
      '- Unlike `select()`/`poll()`, which copy and scan an $O(N)$ FD array on every call (catastrophic at $N = 10^6$), `epoll` stores watched FDs in a kernel **Red-Black tree** and moves only active FDs onto an $O(1)$ doubly-linked **ready list** via socket waitqueue callbacks.\n' +
      '- Optimal architecture: **1 event-loop thread per CPU core** (pinned with `SO_REUSEPORT` so each core has its own accept queue and epoll instance—zero cross-core lock contention!), offloading heavy CPU/blocking disk work to a bounded worker pool or `io_uring`.\n\n' +
      '**Edge-Triggered (`EPOLLET`) vs Level-Triggered (`EPOLLLT`) Pitfall**:\n' +
      '- `EPOLLLT` notifies as long as unread bytes remain in the socket buffer.\n' +
      '- `EPOLLET` notifies **only once** when new data arrives. If you use blocking sockets or read only 1 KB of a 4 KB arrival and return to `epoll_wait()`, the remaining 3 KB **stalls forever**! Therefore `EPOLLET` MUST pair with **`O_NONBLOCK`** and loop `read()` until `EAGAIN`/`EWOULDBLOCK`.\n\n' +
      '**Thundering Herd**: If 32 workers share one listening socket in `epoll`, 1 incoming connection wakes all 32 threads while 31 fail with `EAGAIN`. Fix with **`SO_REUSEPORT`** (kernel hashes 4-tuple to one per-core listen queue) or **`EPOLLEXCLUSIVE`** (wakes only one waiter).',
    followUpTrap:
      'With `EPOLLET` looping `read()` until `EAGAIN`, how can one hyperactive client starve the other 999,999 sockets on the same event-loop thread?',
    interviewerLooksFor: [
      'Quantified comparison of memory/scheduler cost of 1M threads vs $O(1)$ `epoll` ready-list architecture.',
      'Clear explanation of `EPOLLET` mandatory contract (`O_NONBLOCK` + drain until `EAGAIN`).',
      'Thundering herd mitigation via `SO_REUSEPORT` (shard accept queues per core) or `EPOLLEXCLUSIVE`.',
      'Trap answer: Bounded read budget per tick (e.g., max 64 KB per socket per event-loop iteration), then re-queue the socket locally to maintain fairness across all connections.'
    ]
  },

  // =========================================================================
  // TOPIC 3: PROCESS SYNCHRONIZATION (4 questions)
  // =========================================================================
  {
    id: 'iq-09',
    topicId: 'process-synchronization',
    question:
      'Implement a thread-safe Bounded Buffer (Producer-Consumer) in C using POSIX mutexes and condition variables. Why MUST `pthread_cond_wait()` always be enclosed in a `while` loop rather than an `if` statement?',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    category: 'Coding / Kernel',
    answer:
      'A bounded circular buffer requires **mutual exclusion** around the queue indices (`head`, `tail`, `count`) plus **two condition variables**: `not_full` (producers wait here when `count == cap`) and `not_empty` (consumers wait here when `count == 0`).\n\n' +
      '**Why `while` (NEVER `if`) is mandatory**:\n' +
      '1. **Mesa Semantics (Stolen Predicate)**: POSIX uses Mesa (non-blocking signal) semantics. When a producer calls `pthread_cond_signal(&not_empty)` and unlocks the mutex, a newly arriving Consumer B can barge in, acquire the mutex before woken Consumer A is scheduled, and drain the sole item! When Consumer A finally re-acquires the mutex inside `pthread_cond_wait()`, `count` is `0` again—an `if` statement would immediately underflow the buffer.\n' +
      '2. **Spurious Wakeups**: Under POSIX/Linux `futex`, a thread blocked in `pthread_cond_wait()` may legally wake up even when no thread called signal (e.g., due to signal interruption or kernel optimization).\n' +
      '3. **Broadcast Wakeups**: If `pthread_cond_broadcast()` wakes 5 waiting consumers for 1 item, 4 of them must re-check `count == 0` and go back to sleep.\n\n' +
      '**Key atomicity invariant**: `pthread_cond_wait(&cv, &mtx)` atomically releases `mtx` and puts the thread to sleep—preventing the **lost wakeup** race that would occur if unlock and sleep were separate calls.',
    codeSnippet: `typedef struct {
    int *buf;
    int cap, head, tail, count;
    pthread_mutex_t mtx;
    pthread_cond_t not_full, not_empty;
} BoundedQueue;

void bq_push(BoundedQueue *q, int val) {
    pthread_mutex_lock(&q->mtx);
    while (q->count == q->cap)                // MUST be while, not if!
        pthread_cond_wait(&q->not_full, &q->mtx);
    q->buf[q->tail] = val;
    q->tail = (q->tail + 1) % q->cap;
    q->count++;
    pthread_cond_signal(&q->not_empty);       // Wake one consumer
    pthread_mutex_unlock(&q->mtx);
}

int bq_pop(BoundedQueue *q) {
    pthread_mutex_lock(&q->mtx);
    while (q->count == 0)                     // Re-verify predicate!
        pthread_cond_wait(&q->not_empty, &q->mtx);
    int val = q->buf[q->head];
    q->head = (q->head + 1) % q->cap;
    q->count--;
    pthread_cond_signal(&q->not_full);        // Wake one producer
    pthread_mutex_unlock(&q->mtx);
    return val;
}`,
    followUpTrap:
      'What happens if you use a SINGLE condition variable `cv` for both producers and consumers and call `pthread_cond_signal(&cv)` instead of `pthread_cond_broadcast(&cv)`?',
    interviewerLooksFor: [
      'Clean circular buffer with two distinct condvars (`not_full` and `not_empty`) and proper mutex scope.',
      'Clear articulation of Mesa semantics (barging/stolen predicate) AND spurious wakeups.',
      'Understanding of the atomic unlock-and-sleep invariant preventing lost wakeups.',
      'Trap answer: Deadlock! A consumer could wake another sleeping consumer instead of a sleeping producer when the buffer is empty, leaving every thread asleep forever.'
    ]
  },
  {
    id: 'iq-10',
    topicId: 'process-synchronization',
    question:
      'Compare Mutex, Spinlock, Binary Semaphore, and Linux Futex. When is spinning strictly faster than sleeping, and why can\'t a binary semaphore implement Priority Inheritance?',
    difficulty: 'Medium',
    companies: ['NVIDIA', 'Intel', 'AMD', 'Qualcomm'],
    category: 'Conceptual',
    answer:
      '1. **Spinlock**: Busy-waits in a tight loop using atomic CAS/TAS until free. Never invokes the scheduler. Optimal ONLY on multiprocessors when the critical section is shorter than **2x context-switch time** (~1–2 µs) and preemption/interrupts are disabled—spinning on a single-core CPU or while the lock holder is preempted wastes an entire time quantum.\n' +
      '2. **Mutex**: Blocking lock with strict **ownership** (only the locking thread may unlock it). On contention, the thread yields the CPU and sleeps on a wait queue. Ownership enables **Priority Inheritance** and recursive/deadlock checks.\n' +
      '3. **Binary Semaphore**: A signaling primitive initialized to `1` with **no ownership**—Thread A can `wait()` and Thread B (or an ISR) can `post()`. Because the kernel doesn\'t track a single owner thread, it **cannot** know whose priority to boost for Priority Inheritance.\n' +
      '4. **Futex (Fast Userspace Mutex)**: The foundation of Linux `pthread_mutex_t`. Uses a 32-bit atomic integer in user memory:\n' +
      '   - **Uncontended fast path**: Single user-space atomic `cmpxchg` (`0 -> 1`). **Zero syscalls!**\n' +
      '   - **Contended slow path**: Only when the atomic fails does the thread invoke `futex(FUTEX_WAIT)` to sleep in the kernel wait queue; unlocker sees the waiter flag and calls `futex(FUTEX_WAKE)`.',
    codeSnippet: `// Test-and-Test-and-Set (TTAS) Spinlock: avoids bus-locking storms while waiting
#include <stdatomic.h>

typedef struct { atomic_flag locked; } spinlock_t;

void spin_lock(spinlock_t *s) {
    for (;;) {
        // Fast acquire attempt
        if (!atomic_flag_test_and_set_explicit(&s->locked, memory_order_acquire))
            return;
        // Spin quietly on local cached copy (read-only) before hammering bus
        while (atomic_load_explicit((_Atomic bool *)&s->locked, memory_order_relaxed)) {
#if defined(__x86_64__)
            __builtin_ia32_pause(); // Reduces power + avoids memory-order pipeline flush
#endif
        }
    }
}

void spin_unlock(spinlock_t *s) {
    atomic_flag_clear_explicit(&s->locked, memory_order_release);
}`,
    followUpTrap:
      'Why does a naive Test-and-Set (TAS) spinlock kill scalability on a 64-core CPU compared to Test-and-Test-and-Set (TTAS) or Linux\'s MCS/qspinlock?',
    interviewerLooksFor: [
      'Precise threshold rule for spinning vs sleeping (< 2x context-switch cost, multi-core, non-preemptible holder).',
      'Ownership distinction explaining why mutexes support Priority Inheritance while semaphores cannot.',
      'Futex fast-path (user atomic, 0 syscalls) vs slow-path (`FUTEX_WAIT`/`FUTEX_WAKE`).',
      'Trap answer: Naive TAS executes an atomic write (RFO invalidation) every cycle, saturating the cache interconnect; TTAS spins on read-shared lines, and MCS/qspinlock gives each waiter its own local cache line to spin on.'
    ]
  },
  {
    id: 'iq-11',
    topicId: 'process-synchronization',
    question:
      'A high-priority real-time sensor thread (H) misses its deadlines whenever a medium-priority analytics thread (M) runs, even though H and M share zero locks or data. Diagnose this and compare Priority Inheritance vs Priority Ceiling protocols.',
    difficulty: 'Hard',
    companies: ['Apple', 'Qualcomm', 'Red Hat', 'NVIDIA'],
    category: 'Scenario / Debugging',
    answer:
      'This is **Unbounded Priority Inversion**—the exact bug that caused repeated watchdog resets on the **1997 Mars Pathfinder** spacecraft.\n\n' +
      '**Failure Chain**:\n' +
      '1. Low-priority thread `L` acquires mutex `X`.\n' +
      '2. High-priority thread `H` preempts `L` and tries to lock `X` -> `H` blocks waiting on `L`.\n' +
      '3. Medium-priority thread `M` becomes runnable. Since `prio(M) > prio(L)`, `M` preempts `L` indefinitely.\n' +
      '4. Because `L` cannot run to release `X`, `H` is effectively delayed by every medium-priority task in the system!\n\n' +
      '**Solutions**:\n' +
      '1. **Priority Inheritance Protocol (PIP)** (`PTHREAD_PRIO_INHERIT` / Linux `rt_mutex`): The moment `H` blocks on mutex `X` held by `L`, the kernel **transitively boosts** `L`\'s effective priority to `prio(H)` until `L` unlocks `X`. Now `M` cannot preempt `L`; `L` finishes its critical section quickly and wakes `H`. *Limitation*: Does NOT prevent deadlocks or chained blocking.\n' +
      '2. **Priority Ceiling Protocol (PCP)** (`PTHREAD_PRIO_PROTECT`): Every mutex is pre-assigned a static ceiling equal to the highest priority of any thread that ever locks it. A thread holding `X` immediately runs at `ceiling(X)` (Immediate PCP). *Advantage*: Prevents BOTH unbounded priority inversion AND mutual-exclusion deadlocks (and bounds blocking to at most 1 critical section), at the cost of requiring upfront static knowledge of all lock users.',
    followUpTrap:
      'How does **transitive** Priority Inheritance work if `H` waits on `L1` (holding lock `A`), and `L1` is blocked waiting on `L2` (holding lock `B`)?',
    interviewerLooksFor: [
      'Accurate 3-thread (`L`, `M`, `H`) trace explaining unbounded priority inversion.',
      'Clear comparison of PIP (dynamic boost on contention) vs PCP (static ceiling, also prevents deadlock).',
      'Real-world Linux/POSIX hooks (`PTHREAD_PRIO_INHERIT`, `futex(FUTEX_LOCK_PI)`, `rt_mutex`).',
      'Trap answer: The kernel walks the lock wait-chain (`H -> A -> L1 -> B -> L2`) propagating `prio(H)` down to `L2`, and reverts `L2` to the max remaining waiter priority (not necessarily its base priority!) upon release.'
    ]
  },
  {
    id: 'iq-12',
    topicId: 'process-synchronization',
    question:
      'Peterson\'s Algorithm is mathematically proven to guarantee Mutual Exclusion—yet if you implement it in C with `volatile bool flag[2]` and `volatile int turn` on an x86-64 or ARM multicore CPU, BOTH threads enter the critical section simultaneously! Why, and how do you fix it?',
    difficulty: 'Hard',
    companies: ['Intel', 'AMD', 'Meta', 'Apple'],
    category: 'Coding / Kernel',
    answer:
      'Peterson\'s proof assumes **Sequential Consistency (SC)**—that every memory load and store becomes globally visible in exact program order. Modern compilers and CPUs violate SC at **two levels**:\n\n' +
      '1. **Compiler Reordering**: In C/C++, `volatile` ONLY tells the compiler not to optimize away accesses to that variable (designed for MMIO registers and `sig_atomic_t`). It provides **zero** atomicity guarantees and does NOT forbid reordering non-volatile critical-section accesses around `volatile` operations.\n' +
      '2. **Hardware Store Buffers (x86 TSO & ARM Weak Ordering)**: On x86-64 (Total Store Order), a CPU buffers stores in a private per-core **Store Buffer** while speculatively executing subsequent loads from L1 cache (**Store-Load reordering**!).\n' +
      '   - Core 0 writes `flag[0] = 1` (sits in Core 0\'s store buffer) and `turn = 1`, then immediately reads `flag[1]` from cache -> sees **`0`**!\n' +
      '   - Core 1 writes `flag[1] = 1` (sits in Core 1\'s store buffer) and `turn = 0`, then immediately reads `flag[0]` from cache -> sees **`0`**!\n' +
      '   - Both threads bypass the `while` loop and corrupt the critical section simultaneously!\n\n' +
      '**Fix**: Use C11 `<stdatomic.h>` with **`memory_order_seq_cst`** (which emits `mfence` / `xchg` on x86-64 and `dmb ish` / `stlr`+`ldar` on ARM64) to drain store buffers before reading the rival\'s flag.',
    codeSnippet: `#include <stdatomic.h>
#include <stdbool.h>

atomic_bool flag[2] = { false, false };
atomic_int  turn    = 0;

void peterson_lock(int self) {
    int other = 1 - self;
    atomic_store_explicit(&flag[self], true, memory_order_relaxed);
    // seq_cst store + full fence drains hardware Store Buffer before load!
    atomic_exchange_explicit(&turn, other, memory_order_seq_cst);
    while (atomic_load_explicit(&flag[other], memory_order_acquire) &&
           atomic_load_explicit(&turn, memory_order_relaxed) == other) {
        // spin
    }
}

void peterson_unlock(int self) {
    atomic_store_explicit(&flag[self], false, memory_order_release);
}`,
    followUpTrap:
      'Would `memory_order_release` on the stores and `memory_order_acquire` on the loads be strong enough to fix Peterson\'s Algorithm?',
    interviewerLooksFor: [
      'Correctly explains why C `volatile` is NOT thread synchronization.',
      'Explains x86-64 TSO Store-Load reordering via per-core Store Buffers.',
      'Knows the exact hardware barrier instructions (`mfence`/`lock xchg` on x86; `dmb ish` on ARM64).',
      'Trap answer: **NO!** Acquire/Release still permits a `store` (release) followed by a `load` (acquire) to be reordered across each other—you strictly need `seq_cst` (or a full `atomic_thread_fence(memory_order_seq_cst)`) between storing `flag[self]`/`turn` and loading `flag[other]`.'
    ]
  },

  // =========================================================================
  // TOPIC 4: INTER-PROCESS COMMUNICATION (IPC) (4 questions)
  // =========================================================================
  {
    id: 'iq-13',
    topicId: 'ipc',
    question:
      'Compare POSIX Shared Memory, Pipes, POSIX Message Queues, and Unix Domain Sockets across performance, data framing, synchronization requirements, and security capabilities.',
    difficulty: 'Easy',
    companies: ['Amazon', 'Microsoft', 'Cisco', 'Red Hat'],
    category: 'Conceptual',
    answer:
      '| Mechanism | Kernel Copies | Framing | Built-in Sync? | Special Strengths |\n' +
      '|---|---|---|---|---|\n' +
      '| **Shared Memory** (`shm_open`+`mmap`) | **0 copies** (after setup) | Raw bytes | **No** (need mutex/sem/atomics) | Peak bandwidth & lowest latency (video frames, HFT, ML tensors) |\n' +
      '| **Pipes / FIFOs** (`pipe`/`mkfifo`) | 2 copies (user->kernel->user) | Byte stream | **Yes** (blocking read/write) | Ubiquitous shell pipelines; unidirectional; 4 KB atomic `PIPE_BUF` |\n' +
      '| **POSIX MQ** (`mq_open`) | 2 copies | Message-framed + priorities | **Yes** | Strict priority-ordered delivery + async notification (`mq_notify`) |\n' +
      '| **Unix Sockets** (`AF_UNIX`) | 2 copies (no TCP/IP stack) | Stream OR Datagram (`SEQPACKET`) | **Yes** | Full-duplex, `epoll`-friendly, passes **open FDs** (`SCM_RIGHTS`) & peer credentials (`SO_PEERCRED`) |\n\n' +
      '**Engineering Rule of Thumb**: Use **Unix Domain Sockets** as the default general-purpose IPC (full-duplex, multi-client, `epoll`-compatible, credential verification). Reach for **Shared Memory + ring buffer + eventfd/futex** only when profiling proves kernel copy overhead is the bottleneck—often pairing a Unix socket as the control channel (passing `memfd_create` FDs via `SCM_RIGHTS`) with shared memory as the data plane!',
    followUpTrap:
      'If two unrelated processes share a `pthread_mutex_t` inside `mmap` shared memory and the lock holder is killed with `kill -9`, how do you prevent the surviving process from hanging forever?',
    interviewerLooksFor: [
      'Accurate comparison of copy count (0 vs 2), byte-stream vs message-framed semantics, and sync ownership.',
      'Knowledge of `AF_UNIX` superpowers: `SCM_RIGHTS` FD passing and kernel-verified `SO_PEERCRED` (UID/GID/PID).',
      'Practical hybrid pattern: `AF_UNIX` control plane + `memfd`/`shm` zero-copy data plane.',
      'Trap answer: Initialize the mutex with `PTHREAD_PROCESS_SHARED` AND **`PTHREAD_MUTEX_ROBUST`**; on holder crash, the next locker gets `EOWNERDEAD`, repairs shared state, and calls `pthread_mutex_consistent()`.'
    ]
  },
  {
    id: 'iq-14',
    topicId: 'ipc',
    question:
      'A parent creates a pipe(), forks a child writer, waits for the child to write 1 KB and exit—yet the parent\'s read() loop hangs forever instead of returning 0 (EOF)! Diagnose this bug and explain SIGPIPE and PIPE_BUF.',
    difficulty: 'Medium',
    companies: ['Cloudflare', 'Meta', 'Uber', 'Amazon'],
    category: 'Scenario / Debugging',
    answer:
      '**Root Cause (Leaked Write-End Reference Count)**:\n' +
      'A pipe returns `0` (EOF) to `read()` ONLY when the kernel\'s open-file reference count for the **write end (`p[1]`) drops to zero** across ALL processes. After `fork()`, BOTH the parent and the child hold open file descriptors pointing to `p[1]`. When the child closes `p[1]` and exits, the **parent still holds `p[1]` open**! The kernel sees 1 writer still exists (the parent itself!), so `read(p[0], ...)` blocks forever waiting for data that will never arrive.\n\n' +
      '**Symmetrical Failure (`SIGPIPE` / `EPIPE`)**:\n' +
      '- Conversely, if ALL read ends (`p[0]`) are closed while a writer calls `write(p[1], ...)`, the kernel immediately delivers **`SIGPIPE`** (default action: terminate process!). Servers always set `signal(SIGPIPE, SIG_IGN)` (or `MSG_NOSIGNAL`) so `write()` cleanly returns `-1` with `errno = EPIPE` instead of killing the daemon.\n\n' +
      '**`PIPE_BUF` Atomicity**: POSIX guarantees that writes of `<= PIPE_BUF` bytes (**4096 bytes** on Linux) to a pipe/FIFO are **atomic**—concurrent writers will not interleave bytes mid-write. Writes larger than `PIPE_BUF` may be split and interleaved arbitrarily.',
    codeSnippet: `int p[2];
pipe(p);
if (fork() == 0) {
    close(p[0]);               // Child does NOT read
    write(p[1], "hello", 5);
    close(p[1]);               // Decrements write refcount
    _exit(0);
}
close(p[1]);                   // CRITICAL: without this, parent read() hangs forever!
char buf[64];
ssize_t n;
while ((n = read(p[0], buf, sizeof(buf))) > 0) {
    // Process bytes...
}                              // Now cleanly gets n == 0 (EOF) once child exits!
close(p[0]);`,
    followUpTrap:
      'What happens in a multi-threaded parent if Thread A creates a `pipe()` and Thread B simultaneously calls `fork() + exec()` before Thread A closes `p[1]`?',
    interviewerLooksFor: [
      'Pinpoints open file description reference count remaining 1 because parent forgot `close(p[1])`.',
      'Explains `SIGPIPE` / `EPIPE` when all read ends vanish, and why servers ignore `SIGPIPE`.',
      'Accurate statement of `PIPE_BUF` (4096 B) atomic-write guarantee.',
      'Trap answer: Classic FD leak race! Thread B\'s forked child inherits `p[1]` across `exec()`, keeping the pipe open forever—fixed atomically with `pipe2(p, O_CLOEXEC)`.'
    ]
  },
  {
    id: 'iq-15',
    topicId: 'ipc',
    question:
      'Why does calling printf() or malloc() inside a POSIX signal handler cause sporadic deadlocks or heap corruption? How do you cleanly integrate signals into a modern Linux event loop?',
    difficulty: 'Medium',
    companies: ['Google', 'Red Hat', 'Qualcomm', 'Cloudflare'],
    category: 'Coding / Kernel',
    answer:
      'A signal asynchronously interrupts a thread at **any** machine instruction and runs the signal handler on the **exact same thread**.\n\n' +
      '**Why non-reentrant functions deadlock**:\n' +
      '1. Suppose the main thread is mid-execution inside `malloc()` (or `printf()`), holding glibc\'s non-recursive heap/stdio lock and with internal free-list pointers half-updated.\n' +
      '2. `SIGTERM` arrives on that thread; the kernel pushes a signal frame onto the thread\'s stack and jumps to the handler.\n' +
      '3. The handler calls `printf("Shutting down\\n")` -> tries to acquire the **same mutex** already held by the interrupted frame on the **same thread** -> **instant self-deadlock** (or heap corruption if unlocked)!\n\n' +
      '**Safe Rules & Patterns**:\n' +
      '- Inside a raw signal handler, call ONLY POSIX **async-signal-safe** functions (e.g., `write()`, `_exit()`, `sem_post()`) or write to a `volatile sig_atomic_t` flag.\n' +
      '- **Self-Pipe Trick (Portable)**: Handler executes a single non-blocking `write(sig_pipe[1], &sig, 1)`. The main `epoll`/`poll` loop wakes up normally and handles shutdown safely with full libc access.\n' +
      '- **Linux `signalfd()` (Best on Linux)**: Block the signals via `pthread_sigmask()`, create a `signalfd()`, and register it directly in `epoll`—zero asynchronous signal handlers ever execute!',
    codeSnippet: `// Linux signalfd(): turn asynchronous signals into clean epoll-readable events
sigset_t mask;
sigemptyset(&mask);
sigaddset(&mask, SIGINT);
sigaddset(&mask, SIGTERM);
pthread_sigmask(SIG_BLOCK, &mask, NULL); // Block normal async delivery in ALL threads

int sfd = signalfd(-1, &mask, SFD_NONBLOCK | SFD_CLOEXEC);
// Register sfd in epoll; when readable:
struct signalfd_siginfo info;
if (read(sfd, &info, sizeof(info)) == sizeof(info)) {
    printf("Cleanly caught signal %u in normal context!\\n", info.ssi_signo);
}`,
    followUpTrap:
      'If a signal handler updates `errno` by calling `write()` inside the handler, what subtle bug can it introduce into the interrupted main thread?',
    interviewerLooksFor: [
      'Exact reentrancy / same-thread self-deadlock trace involving `malloc()`/`printf()` internal locks.',
      'Knowledge of async-signal-safe function constraints and `volatile sig_atomic_t`.',
      'Clean production patterns: Self-Pipe trick and Linux `signalfd()` + `pthread_sigmask()`.',
      'Trap answer: `write()` failing inside the handler overwrites the thread-local `errno` that the interrupted syscall in main was about to inspect! Always save and restore `int saved_errno = errno;` at handler entry/exit.'
    ]
  },
  {
    id: 'iq-16',
    topicId: 'ipc',
    question:
      'Design a lock-free Single-Producer Single-Consumer (SPSC) IPC ring buffer in POSIX shared memory capable of 5M+ messages/sec. Detail memory ordering, cache layout, and peer-crash detection.',
    difficulty: 'Hard',
    companies: ['NVIDIA', 'Google', 'Meta', 'Uber'],
    category: 'System Design',
    answer:
      'An SPSC ring buffer needs **zero mutexes and zero atomic RMW (`cmpxchg`) instructions**—only plain loads/stores with **Acquire-Release** memory ordering!\n\n' +
      '**Design Pillars**:\n' +
      '1. **Power-of-2 Capacity & Monotonic Indices**: Keep `head` (consumer read index) and `tail` (producer write index) as monotonically increasing 64-bit counters; slot index is `idx & (CAP - 1)`. Full when `(tail - head) == CAP`; empty when `tail == head`. (Avoids wasting a sentinel slot and eliminates modulo division).\n' +
      '2. **Memory Ordering (Happens-Before)**:\n' +
      '   - Producer writes payload into `slots[tail & mask]`, then publishes `tail + 1` with **`memory_order_release`** (guarantees payload stores are visible before the updated `tail`).\n' +
      '   - Consumer reads `tail` with **`memory_order_acquire`** (guarantees it sees the complete payload), reads payload, then publishes `head + 1` with **`memory_order_release`**.\n' +
      '3. **False-Sharing Elimination**: Place `head`, `tail`, and `slots[]` on **separate 64-byte cache lines**, and cache a local shadow copy of the rival\'s index so you only cross-read the shared line when the local shadow says full/empty.\n' +
      '4. **Crash & Wakeup Handling**: Pair the `shm` ring with an `eventfd` or `futex` for idle sleep (hybrid spin-then-sleep) and a companion Unix socket (`AF_UNIX` EOF/`EPOLLHUP`) or `pidfd` so either side immediately detects peer death.',
    codeSnippet: `struct alignas(64) SpscRing {
    alignas(64) atomic_uint64_t tail; // Owned by Producer
    alignas(64) atomic_uint64_t head; // Owned by Consumer
    alignas(64) Msg slots[RING_CAP];  // RING_CAP must be power of 2
};

bool spsc_push(struct SpscRing *r, const Msg *m) {
    uint64_t t = atomic_load_explicit(&r->tail, memory_order_relaxed);
    uint64_t h = atomic_load_explicit(&r->head, memory_order_acquire);
    if (t - h == RING_CAP) return false; // Full
    r->slots[t & (RING_CAP - 1)] = *m;
    atomic_store_explicit(&r->tail, t + 1, memory_order_release);
    return true;
}

bool spsc_pop(struct SpscRing *r, Msg *out) {
    uint64_t h = atomic_load_explicit(&r->head, memory_order_relaxed);
    uint64_t t = atomic_load_explicit(&r->tail, memory_order_acquire);
    if (h == t) return false;            // Empty
    *out = r->slots[h & (RING_CAP - 1)];
    atomic_store_explicit(&r->head, h + 1, memory_order_release);
    return true;
}`,
    followUpTrap:
      'Why does this SPSC implementation completely break if you add a SECOND producer thread (MPSC), even with `memory_order_seq_cst`?',
    interviewerLooksFor: [
      'Correct Acquire-Release pairing ensuring payload visibility without expensive `seq_cst` fences or CAS.',
      'Separate cache lines for `head` and `tail` (plus shadow-index caching for peak throughput).',
      'Power-of-2 bitmask indexing and monotonic wrap-safe unsigned subtraction `(t - h)`.',
      'Trap answer: Two producers loading `tail` will both claim the same slot; even using `fetch_add` on `tail`, Producer 2 could finish writing slot `t+1` before Producer 1 finishes slot `t`, letting the consumer read uninitialized slot `t`—requiring per-slot sequence numbers (Vyukov bounded MPMC queue).'
    ]
  },

  // =========================================================================
  // TOPIC 5: DEADLOCKS (4 questions)
  // =========================================================================
  {
    id: 'iq-17',
    topicId: 'deadlocks',
    question:
      'State Coffman\'s four necessary conditions for deadlock and how production systems break each one. Why don\'t Linux or Windows run Banker\'s Algorithm to avoid deadlocks?',
    difficulty: 'Easy',
    companies: ['Amazon', 'Microsoft', 'Google', 'Cisco'],
    category: 'Conceptual',
    answer:
      'Deadlock occurs ONLY if all four **Coffman conditions** hold simultaneously:\n' +
      '1. **Mutual Exclusion**: At least one resource is non-sharable. *Mitigation*: Lock-free atomics, read-copy-update (RCU), or spooling.\n' +
      '2. **Hold and Wait**: A thread holds >=1 resource while blocking for another. *Mitigation*: Acquire all needed locks atomically upfront (`std::scoped_lock`) or release held locks before requesting new ones.\n' +
      '3. **No Preemption**: Resources cannot be forcibly taken away. *Mitigation*: `pthread_mutex_trylock()` with randomized backoff; database transaction abort/rollback on lock timeout.\n' +
      '4. **Circular Wait**: Cycle $P_1 \to P_2 \to \dots \to P_n \to P_1$ in the wait-for graph. *Mitigation (most practical!)*: Enforce a strict **global lock hierarchy** (all code acquires locks in strictly ascending rank/address order).\n\n' +
      '**Why General-Purpose OSes Reject Banker\'s Algorithm**:\n' +
      '- Requires every process to declare its **maximum future demand** for every resource type upfront—impossible for dynamic workloads (`malloc`, sockets, files, mutexes).\n' +
      '- Assumes a **fixed number of processes and resources** (no hot-plugging, forks, or memory overcommit).\n' +
      '- Running the $O(m \cdot n^2)$ safety check on every single allocation/lock acquisition would destroy system throughput and artificially reject valid allocations (excessive conservatism). Hence OSes adopt the **Ostrich Algorithm** for user locks and rely on strict lock hierarchies + runtime detectors (`lockdep`) inside the kernel.',
    followUpTrap:
      'Wait—if you break Hold-and-Wait by using `trylock()` + unlock + retry, what NEW concurrency pathology can you accidentally introduce?',
    interviewerLooksFor: [
      'All four Coffman conditions paired with realistic engineering mitigations (especially global lock ordering).',
      'Sharp practical critique of Banker\'s Algorithm (unknown max demand, dynamic process/resource counts, $O(mn^2)$ latency).',
      'Understanding of why lock hierarchy is the #1 weapon in real kernels and databases.',
      'Trap answer: **Livelock**! Two threads repeatedly acquire Lock A / Lock B, fail `trylock` on the partner, release, and collide in lockstep forever—fixed with randomized exponential backoff or canonical ordering.'
    ]
  },
  {
    id: 'iq-18',
    topicId: 'deadlocks',
    question:
      'Write a deadlock-free `transfer(Account *from, Account *to, int64_t amount)` function in C that safely handles concurrent opposing transfers (`A->B` and `B->A`) as well as self-transfers (`A->A`).',
    difficulty: 'Medium',
    companies: ['Meta', 'Uber', 'Apple', 'Amazon'],
    category: 'Coding / Kernel',
    answer:
      'Naively locking `from->mtx` then `to->mtx` causes an immediate **AB-BA deadlock** when Thread 1 calls `transfer(A, B)` while Thread 2 calls `transfer(B, A)`—and a **self-deadlock** on a non-recursive mutex if `from == to`!\n\n' +
      '**Canonical Lock Ordering (Breaking Circular Wait)**:\n' +
      '1. First guard `if (from == to) return true;` (eliminates self-deadlock cleanly).\n' +
      '2. Impose a strict total order on locks using each account\'s immutable unique ID (`account->id`)—or, if IDs don\'t exist, pointer address cast to `uintptr_t` (`(uintptr_t)from < (uintptr_t)to`, avoiding undefined behavior of `<` between unrelated pointers in C).\n' +
      '3. Always lock `first` then `second`, perform the balance check and update atomically, and unlock in reverse order (`second`, then `first`).\n\n' +
      '**Proof of Deadlock Freedom**: Every thread acquires locks strictly in ascending order ($L_i < L_j$). A cycle $L_1 < L_2 < \dots < L_k < L_1$ is mathematically impossible.',
    codeSnippet: `#include <pthread.h>
#include <stdbool.h>
#include <stdint.h>

typedef struct {
    uint64_t id;
    int64_t balance;
    pthread_mutex_t mtx;
} Account;

bool transfer(Account *from, Account *to, int64_t amount) {
    if (amount <= 0 || from == to) return (amount >= 0); // Guard self-deadlock!

    // Canonical lock order by immutable account ID (fallback: uintptr_t)
    Account *first  = (from->id < to->id) ? from : to;
    Account *second = (from->id < to->id) ? to   : from;

    pthread_mutex_lock(&first->mtx);
    pthread_mutex_lock(&second->mtx);

    bool ok = false;
    if (from->balance >= amount) {
        from->balance -= amount;
        to->balance   += amount;
        ok = true;
    }

    pthread_mutex_unlock(&second->mtx);
    pthread_mutex_unlock(&first->mtx);
    return ok;
}`,
    followUpTrap:
      'What if the locks belong to objects that can be concurrently freed/reallocated at the same memory address, OR what if you need to lock 3 accounts whose order isn\'t known until after locking the first one?',
    interviewerLooksFor: [
      'Explicit `from == to` self-deadlock guard before acquiring locks.',
      'Total lock ordering by immutable ID (or `uintptr_t` to respect C pointer comparison rules).',
      'Proper unlock in reverse order and balance check strictly inside both locks.',
      'Trap answer: Pin objects via refcounts/RCU before locking; if a later-discovered lock violates hierarchy order, attempt `trylock()`, and on failure drop all held locks and re-acquire in sorted order (like `std::lock` / Linux `ww_mutex`).'
    ]
  },
  {
    id: 'iq-19',
    topicId: 'deadlocks',
    question:
      'A production Linux service has 200 worker threads completely frozen and 0% CPU usage. Walk through your exact live Linux debugging workflow to distinguish a user-space mutex deadlock, a kernel D-state hang, and a livelock.',
    difficulty: 'Medium',
    companies: ['Red Hat', 'Cisco', 'Intel', 'Meta'],
    category: 'Scenario / Debugging',
    answer:
      'Start with non-destructive observation before attaching a debugger (which pauses the process):\n\n' +
      '1. **Check thread states & kernel wait channels**:\n' +
      '   `ps -eLo pid,tid,stat,pcpu,wchan:32,comm | grep <app>`\n' +
      '   - **0% CPU + `Sl` (interruptible sleep) + `wchan = futex_wait_queue`**: User-space mutex/condvar deadlock (or missed wakeup).\n' +
      '   - **0% CPU + `D` (uninterruptible sleep) + `wchan = rpc_wait_bit` / `blk_mq_get_tag`**: Hung kernel I/O (e.g., dead NFS mount or failing NVMe controller)—NOT a user mutex deadlock!\n' +
      '   - **100%+ CPU + `R` (running) with zero request progress**: **Livelock** or spinlock starvation.\n' +
      '2. **Inspect kernel stacks (for `D`-state)**: `cat /proc/<pid>/task/<tid>/stack` and `dmesg | grep "blocked for more than"` (Linux `hung_task` detector).\n' +
      '3. **Inspect user-space mutex ownership (for `futex` deadlock)**: Attach `gdb -p <pid> -batch -ex "thread apply all bt"`. Inspect the blocked `pthread_mutex_t` struct in GDB (`print mutex.__data.__owner`)—it stores the exact **kernel TID** holding that lock! Follow the `__owner` pointers across frames to prove the cycle (`TID 104 -> lock A owned by TID 109 -> lock B owned by TID 104`).',
    codeSnippet: `# 1. Fast non-invasive triage: thread states & kernel wait channels
ps -eLo pid,tid,stat,pcpu,wchan:30,comm -p <PID>

# 2. Kernel stack for D-state / hung threads
cat /proc/<PID>/task/<TID>/stack

# 3. Extract all user thread stacks & mutex owner TIDs in GDB
gdb -batch -ex "thread apply all bt" -ex "p ((pthread_mutex_t*)0x7f...)->__data.__owner" -p <PID>`,
    followUpTrap:
      'What if `mutex.__data.__owner` points to a TID that is NO LONGER in `ps` (thread exited), or what if the mutex is a `pthread_cond_wait` where `__owner == 0`?',
    interviewerLooksFor: [
      'Clean differentiation of `Sl`/`futex` deadlock vs `D`-state kernel I/O hang vs high-CPU livelock.',
      'Practical command mastery: `ps -eLo ... wchan`, `/proc/<pid>/task/<tid>/stack`, `gdb thread apply all bt`.',
      'Knowing `pthread_mutex_t.__data.__owner` reveals the exact lock-holding TID to construct the wait-for cycle.',
      'Trap answer: Dead owner TID means a thread died/exited without unlocking; `cond_wait` with 0% CPU and unlocked mutex signals a **lost wakeup** or wrong predicate/signal bug rather than an AB-BA cycle.'
    ]
  },
  {
    id: 'iq-20',
    topicId: 'deadlocks',
    question:
      'How does the Linux kernel\'s `lockdep` runtime validator prove that a kernel driver contains an AB-BA or IRQ-inversion deadlock—even if the actual deadlock NEVER occurred during testing?',
    difficulty: 'Hard',
    companies: ['Google', 'Red Hat', 'Amazon', 'Intel'],
    category: 'System Design',
    answer:
      'Wait-for-graph deadlock detectors only catch deadlocks *after* threads actually freeze—which depends on lucky timing. Linux\'s **`lockdep`** (`CONFIG_PROVE_LOCKING`) performs **dynamic lock-order graph verification** over **lock classes**, catching *potential* deadlocks on the very first run of both paths!\n\n' +
      '**How `lockdep` works**:\n' +
      '1. **Lock Classes (not individual instances)**: Every lock initialized at a static call site shares a `lock_class_key` (e.g., all inode `i_rwsem` locks share one class). Tracking classes keeps the graph bounded (~thousands of nodes instead of millions).\n' +
      '2. **Directed Dependency Graph**: Whenever a task already holds lock class `A` and acquires lock class `B`, `lockdep` adds a directed edge `A -> B` to a global dependency graph and runs a fast BFS/DFS reachability check. If `B` can already reach `A` (from an earlier execution on ANY thread, even hours ago!), `lockdep` immediately prints a **Possible Circular Locking Dependency** splat with both stack traces.\n' +
      '3. **IRQ-Safety State Machine**: Each lock class tracks 4 usage states: used in hardirq (`HARDIRQ`), used in softirq (`SOFTIRQ`), held with IRQs enabled (`IN-HARDIRQ-W`), etc. If Thread Context ever acquires spinlock `L` with **IRQs enabled** (`spin_lock`) AND an ISR also acquires `L`, `lockdep` immediately flags an **IN-HARDIRQ-W -> HARDIRQ-W inversion** (self-deadlock if the ISR preempts the holder)—even if the interrupt didn\'t happen to hit inside the critical section!',
    followUpTrap:
      'Why does `lockdep` sometimes produce a **false positive** when locking two *different* instances of the same struct (e.g., renaming a file between parent directory inode and child directory inode)?',
    interviewerLooksFor: [
      'Distinction between reactive wait-for deadlock detection and proactive lock-order dependency graph verification.',
      'Key scaling insight: grouping lock instances into **lock classes**.',
      'Explanation of IRQ-state tracking catching `spin_lock` vs `spin_lock_irqsave` bugs without hitting the exact race window.',
      'Trap answer: Because both inodes share the same `lock_class_key`, acquiring `parent->i_rwsem` then `child->i_rwsem` looks like a self-loop (`class -> class`)! Fixed via **lock subclasses** (`mutex_lock_nested(child, I_MUTEX_CHILD)`).'
    ]
  },

  // =========================================================================
  // TOPIC 6: CPU SCHEDULING (4 questions)
  // =========================================================================
  {
    id: 'iq-21',
    topicId: 'cpu-scheduling',
    question:
      'Compare FCFS, SRTF, Round Robin, and MLFQ. Explain the Convoy Effect, how to choose a Round Robin time quantum, and how MLFQ prevents both starvation and scheduler gaming.',
    difficulty: 'Easy',
    companies: ['Amazon', 'Microsoft', 'Apple', 'Cisco'],
    category: 'Conceptual',
    answer:
      '- **FCFS**: Non-preemptive, simple, starvation-free—but suffers the **Convoy Effect**: one long CPU-bound job hogs the CPU while dozens of short I/O-bound jobs pile up behind it, leaving disks/NICs idle and destroying response time.\n' +
      '- **SRTF (Preemptive SJF)**: Mathematically **optimal** for minimizing average waiting time. Impractical in pure form because future CPU burst lengths are unknown (approximated via exponential averaging) and long jobs suffer **starvation**.\n' +
      '- **Round Robin (RR)**: Preemptive time-sliced fairness with quantum $q$.\n' +
      '  - If $q \to \infty$, RR degenerates into FCFS (bad response time).\n' +
      '  - If $q$ is tiny (near context-switch overhead $s$), CPU efficiency drops as $\\frac{q}{q+s}$ and cache thrashing explodes.\n' +
      '  - Rule of thumb: ~80% of interactive CPU bursts should finish within 1 quantum ($q \\approx 10\\text{–}100\\text{ ms}$, or $1\\text{–}4\\text{ ms}$ in modern desktop/server kernels).\n' +
      '- **MLFQ (Multi-Level Feedback Queue)**: Learns burst behavior dynamically without prior knowledge! Jobs start in the highest-priority queue; CPU-bound jobs burn their slice and drop to lower queues (longer quanta), while interactive I/O-bound jobs yield early and stay responsive.\n' +
      '  - **Preventing Starvation**: Periodic **Priority Boost** (every $S$ ms, move all jobs back to the top queue).\n' +
      '  - **Preventing Gaming**: Track **cumulative CPU allotment** at each priority level rather than resetting the quota on every I/O yield (stopping a malicious job from yielding at 99% of its quantum to stay at top priority forever).',
    followUpTrap:
      'If SRTF minimizes average waiting time, does it also minimize **maximum** waiting time or p99 tail latency?',
    interviewerLooksFor: [
      'Concrete Convoy Effect explanation tying CPU monopolization to I/O device underutilization.',
      'Quantitative RR quantum trade-off (FCFS degradation vs context-switch & cache-miss overhead).',
      'Both MLFQ protections: periodic priority boost (starvation) and cumulative allotment tracking (gaming).',
      'Trap answer: **No!** SRTF actually *worsens* p99/max waiting time because long jobs get repeatedly preempted by arriving short jobs; FCFS or fair-share/EEVDF bounds worst-case latency far better.'
    ]
  },
  {
    id: 'iq-22',
    topicId: 'cpu-scheduling',
    question:
      'How does the Linux Completely Fair Scheduler (CFS) work using `vruntime` and Red-Black trees? Why did Linux 6.6 replace CFS with EEVDF?',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Red Hat', 'Uber'],
    category: 'Conceptual',
    answer:
      '**Linux CFS Core Idea**: Approximates an ideal multi-tasking CPU where $N$ runnable tasks each receive $1/N$ of the processor simultaneously (weighted by `nice` value `-20..+19`).\n\n' +
      '1. **`vruntime` (Virtual Runtime)**: Tracks how much weighted CPU time a task has consumed:\n' +
      '   $$\\Delta \\text{vruntime} = \\Delta t_{\\text{exec}} \\times \\frac{\\text{NICE\\_0\\_LOAD (1024)}}{\\text{weight}(\\text{nice})}$$\n' +
      '   Higher-priority tasks (lower `nice`, larger weight—each nice step scales weight by ~1.25x, ~10% CPU shift) accumulate `vruntime` **more slowly**, so they get more physical CPU time.\n' +
      '2. **Red-Black Tree**: Runnable tasks are ordered by `vruntime`. The scheduler always picks the **leftmost node** (smallest `vruntime`, cached in `rb_leftmost` for $O(1)$ lookup; $O(\\log N)$ insert/delete).\n' +
      '3. **Sleeper Fairness**: When an I/O-bound task wakes up after sleeping for 10 seconds, its old `vruntime` would be wildly behind `min_vruntime`—if left untouched, it would starve all other tasks for 10 seconds! CFS clamps its `vruntime` to `max(vruntime, min_vruntime - thresh)`, giving it a modest wakeup latency bonus without starvation.\n\n' +
      '**Why EEVDF (Earliest Eligible Virtual Deadline First, Linux 6.6+) replaced CFS**:\n' +
      'CFS had no principled notion of **latency sensitivity**—it relied on ad-hoc heuristics (`GENTLE_FAIR_SLEEPERS`, `START_DEBIT`, `latency_nice` hacks). EEVDF computes each task\'s **lag** (owed service) and assigns a **virtual deadline** $v_d = v_e + \\frac{\\text{slice}}{\\text{weight}}$. Among all **eligible** tasks ($\\text{lag} \\ge 0$), EEVDF picks the earliest virtual deadline—cleanly giving latency-sensitive short-slice tasks rapid dispatch while guaranteeing exact proportional fairness.',
    codeSnippet: `// Core CFS weighted vruntime progression (simplified from kernel/sched/fair.c)
static inline u64 calc_delta_fair(u64 delta_exec, struct sched_entity *se) {
    if (unlikely(se->load.weight != NICE_0_LOAD)) {
        // NICE_0_LOAD = 1024; nice -5 -> weight 3121; nice +5 -> weight 335
        delta_exec = (delta_exec * NICE_0_LOAD) / se->load.weight;
    }
    return delta_exec;
}
// EEVDF virtual deadline: v_deadline = v_eligible + calc_delta_fair(slice, se);`,
    followUpTrap:
      'What happens if a brand-new task spawned via `fork()` starts with `vruntime = 0` on a machine that has been running for 30 days?',
    interviewerLooksFor: [
      'Exact `vruntime` weight formula (lower `nice` = higher weight = slower `vruntime` growth).',
      'RB-tree with cached leftmost node ($O(1)$ pick, $O(\\log N)$ update) and sleeper `min_vruntime` clamping.',
      'Why EEVDF superseded CFS: formal latency/slice control via eligibility (`lag >= 0`) and earliest virtual deadline.',
      'Trap answer: Starting at `vruntime = 0` would let the new child starve every existing process for 30 days! Instead, `place_entity()` initializes new tasks near `cfs_rq->min_vruntime` (plus a small penalty/slice).'
    ]
  },
  {
    id: 'iq-23',
    topicId: 'cpu-scheduling',
    question:
      'A latency-critical Kubernetes microservice experiences periodic 80–100 ms p99 latency spikes even though host CPU utilization is only 55% and the container\'s average CPU is below its limit! Diagnose and fix this.',
    difficulty: 'Medium',
    companies: ['Uber', 'Cloudflare', 'NVIDIA', 'Google'],
    category: 'Scenario / Debugging',
    answer:
      'This is the infamous **CFS Bandwidth Throttling** pathology in Linux containers (`cgroups` CPU limits), often compounded by NUMA/cache migration:\n\n' +
      '**Root Cause (Multi-Thread Burst Exhausting 100 ms Quota)**:\n' +
      '1. Suppose a Kubernetes pod has `limits.cpu: 2` (`cpu.max = 200000 100000` -> 200 ms of CPU time per 100 ms period).\n' +
      '2. The service has 16 worker threads (e.g., JVM GC or Go/HTTP request burst). All 16 threads run simultaneously across 16 cores and burn the entire 200 ms quota in just **$200 / 16 = 12.5\\text{ ms}$**!\n' +
      '3. For the remaining **$87.5\\text{ ms}$** of the 100 ms period, the kernel **throttles the entire cgroup**—zero threads can run, creating exact ~85–100 ms p99 latency spikes while average CPU still looks low!\n\n' +
      '**Diagnosis**: Check `/sys/fs/cgroup/cpu.stat` (`nr_throttled` and `throttled_usec` climbing rapidly) and `perf sched latency`.\n\n' +
      '**Fixes**:\n' +
      '1. Set **CPU requests** (weights / `cpu.weight`) without tight hard CPU limits on latency-critical pods, OR shorten the CFS period (`cpu.cfs_period_us` to 10–20 ms) / enable Linux 5.14+ **`cpu.max.burst`**.\n' +
      '2. Right-size worker thread pools (`GOMAXPROCS` / JVM `ActiveProcessorCount`) to match the cgroup CPU quota.\n' +
      '3. For noisy-neighbor L3/NUMA interference, use Kubernetes **Static CPU Manager** (`cpuset` pinning) and `numactl` local memory binding.',
    followUpTrap:
      'Why does setting `limits.cpu` on a Go or Java service WITHOUT matching `GOMAXPROCS` / GC threads make CFS throttling dramatically worse on a 64-core host?',
    interviewerLooksFor: [
      'Immediate recognition of cgroup CFS quota exhaustion (`cpu.cfs_quota_us` / `cpu.cfs_period_us = 100ms`).',
      'Exact math showing how $K$ parallel threads exhaust a 2-core quota in $200/K$ ms and stall for the remainder of the period.',
      'Diagnostic evidence (`cpu.stat` `nr_throttled` / `throttled_usec`) and concrete mitigations (`cpu.weight`, `cpu.max.burst`, `cpuset`).',
      'Trap answer: Go/JVM detect the host\'s 64 cores instead of the 2-core cgroup quota and spawn 64 parallel GC/worker threads, burning a 200 ms quota in just 3.1 ms and freezing the entire app for 96.9 ms!'
    ]
  },
  {
    id: 'iq-24',
    topicId: 'cpu-scheduling',
    question:
      'How does multicore SMP load balancing work in Linux? Explain per-CPU runqueues, scheduling domains (SMT -> L3 -> NUMA), work stealing, and how big.LITTLE / P-core + E-core asymmetric CPUs complicate scheduling.',
    difficulty: 'Hard',
    companies: ['Google', 'Intel', 'AMD', 'Qualcomm'],
    category: 'System Design',
    answer:
      'Early SMP kernels used a single global runqueue lock, which collapsed beyond ~8 cores due to lock contention and cache bouncing. Modern Linux uses **per-CPU runqueues (`struct rq`)** combined with hierarchical **Scheduling Domains (`sched_domain`)**:\n\n' +
      '1. **Hierarchical Topology**: CPUs are grouped into nested domains matching hardware sharing costs:\n' +
      '   - **SMT domain** (hyperthreads sharing L1/L2 + execution units)\n' +
      '   - **MC (Multi-Core) domain** (cores sharing an L3 LLC slice)\n' +
      '   - **NUMA domain** (sockets connected over UPI/Infinity Fabric with higher memory latency)\n' +
      '2. **Load Balancing Triggers**:\n' +
      '   - **Wakeup balancing** (`select_task_rq_fair`): Prefers an idle core inside the waking task\'s **previous L3/LLC domain** to keep caches warm.\n' +
      '   - **Idle balancing (Work Stealing)**: When a core goes idle (`newidle_balance`), it steals runnable tasks from the busiest core in the nearest domain first.\n' +
      '   - **Periodic balancing**: Runs at escalating intervals (every few ms inside MC, tens of ms across NUMA) and respects **`cache_hot`** heuristics so tasks aren\'t ping-ponged across sockets faster than their working set warms up.\n' +
      '3. **Asymmetric CPUs (ARM big.LITTLE / Intel Hybrid P+E cores)**: Equal task count != equal work! Linux tracks per-task CPU utilization via **PELT** (Per-Entity Load Tracking) and pairs it with **CPU capacity** (`1024` for big/P-core, e.g. `400` for little/E-core). **Energy-Aware Scheduling (EAS)** places low-utilization background tasks on E-cores to save power while migrating high-utilization/latency-critical tasks onto P-cores.',
    followUpTrap:
      'Why does the scheduler avoid migrating a task across NUMA nodes immediately even if Node 0 has 10% higher CPU load than Node 1?',
    interviewerLooksFor: [
      'Per-CPU runqueues eliminating global lock contention.',
      'Scheduling domain hierarchy (SMT -> L3/MC -> NUMA) and wakeup/idle/periodic load balancing.',
      'PELT utilization tracking + CPU capacity awareness for heterogeneous big.LITTLE / P+E cores (EAS).',
      'Trap answer: Moving a task away from its allocated physical RAM pages turns every LLC miss into a ~1.5–2x slower remote NUMA interconnect fetch (until AutoNUMA slowly migrates pages), which can hurt throughput far more than a brief 10% load imbalance.'
    ]
  },

  // =========================================================================
  // TOPIC 7: MEMORY & VIRTUAL MEMORY (4 questions)
  // =========================================================================
  {
    id: 'iq-25',
    topicId: 'memory-virtual-memory',
    question:
      'Walk through the exact 64-bit x86-64 4-level page-table translation for a 4 KB page. How do Huge Pages (2 MB / 1 GB) improve performance for databases and ML workloads, and what are their downsides?',
    difficulty: 'Easy',
    companies: ['Google', 'Intel', 'AMD', 'Meta'],
    category: 'Conceptual',
    answer:
      'On x86-64 (4-level paging, 48-bit canonical virtual addresses), bits `[63:48]` are sign-extended copies of bit 47, leaving 48 active bits split as:\n' +
      '- Bits `[47:39]` (**9 bits**, 512 entries): **PML4** (L4) index, rooted at physical register **`CR3`**\n' +
      '- Bits `[38:30]` (**9 bits**, 512 entries): **PDPT** (L3) index\n' +
      '- Bits `[29:21]` (**9 bits**, 512 entries): **PD** (L2) index\n' +
      '- Bits `[20:12]` (**9 bits**, 512 entries): **PT** (L1) index\n' +
      '- Bits `[11:0]` (**12 bits**, 4096 B): **Page Offset**\n\n' +
      '**Hardware Translation Flow**:\n' +
      '1. CPU checks **L1/L2 TLB** (associative cache of VPN->PFN + permission bits). On a hit (~1 cycle), PFN is concatenated with the 12-bit offset.\n' +
      '2. On a TLB miss, the hardware **Page Table Walker** performs up to **4 sequential physical memory reads** (accelerated by Page-Walk Caches for upper levels) to fetch the leaf PTE, checks Present/RW/User/NX bits, caches the entry in TLB, or raises a **#PF (Page Fault, interrupt 14)** if invalid/not-present.\n\n' +
      '**Huge Pages (2 MB via PD `PS=1` bit; 1 GB via PDPT `PS=1` bit)**:\n' +
      '- **Benefits**: Eliminates 1 or 2 page-table walk levels, slashes page-table RAM by 512x, and boosts **TLB reach** by 512x (e.g., 1024 TLB entries cover **2 GB** instead of just **4 MB**—huge wins for PostgreSQL, Redis, and LLM weights!).\n' +
      '- **Downsides**: Internal fragmentation for sparse allocations, higher **Copy-on-Write** fault cost (copying 2 MB instead of 4 KB on `fork()`—famous Redis latency killer with THP!), and kernel compaction stalls when contiguous 2 MB frames are scarce.',
    codeSnippet: `// Extracting 4-level x86-64 page table indices from a 48-bit virtual address
#define PML4_IDX(va)   (((va) >> 39) & 0x1FFULL) // bits 47..39 (9 bits)
#define PDPT_IDX(va)   (((va) >> 30) & 0x1FFULL) // bits 38..30 (9 bits)
#define PD_IDX(va)     (((va) >> 21) & 0x1FFULL) // bits 29..21 (9 bits)
#define PT_IDX(va)     (((va) >> 12) & 0x1FFULL) // bits 20..12 (9 bits)
#define PAGE_OFF(va)   ((va) & 0xFFFULL)         // bits 11..0  (12 bits)
#define HUGE2M_OFF(va) ((va) & 0x1FFFFFULL)      // bits 20..0  (21 bits when PD.PS=1)`,
    followUpTrap:
      'In a virtualized VM (guest OS running on KVM/VMware using Intel EPT / AMD NPT), how many physical memory accesses can a SINGLE worst-case TLB miss require with 4-level guest + 4-level host paging?',
    interviewerLooksFor: [
      'Exact 9+9+9+9+12 = 48-bit decomposition and `CR3` root pointer.',
      'Hardware TLB lookup -> 4-level walk -> permission check -> `#PF` exception path.',
      'Concrete Huge Page TLB-reach math (512x) plus real trade-offs (CoW 2 MB amplification, THP compaction stalls).',
      'Trap answer: Up to **24 memory accesses**! Each of the 4 guest page-table levels requires a 4-level host EPT walk ($4 \\times 4 = 16$), plus 4 guest table reads + 4 EPT walks for the final guest physical page = $4 \\times 5 + 4 = 24$ (making Huge Pages critical for VM performance!).'
    ]
  },
  {
    id: 'iq-26',
    topicId: 'memory-virtual-memory',
    question:
      'A Linux server process shows `VIRT = 16 GB`, `RES = 3.5 GB`, `SHR = 500 MB`, and gets killed by the OOM Killer even though `free -h` showed 2 GB "available" moments earlier. Explain VIRT/RES/overcommit and how Linux OOM selection works.',
    difficulty: 'Medium',
    companies: ['Meta', 'Amazon', 'Cloudflare', 'Uber'],
    category: 'Scenario / Debugging',
    answer:
      '**Decoding Memory Metrics**:\n' +
      '- **`VIRT` (Virtual Size)**: Total mapped virtual address space (`mmap`, thread stacks, reserved arenas, shared libs)—**does NOT consume physical RAM** until touched (demand paging).\n' +
      '- **`RES` (Resident Set Size)**: Physical RAM frames currently mapped into the process (anonymous heap/stack + resident file-backed pages including `SHR`).\n' +
      '- **`SHR`**: Subset of `RES` shared with other processes (`.so` libraries, `tmpfs`, shared `mmap`).\n' +
      '- **`PSS` (Proportional Set Size)**: In `/proc/<pid>/smaps_rollup`, divides shared pages by sharer count—the true memory footprint.\n\n' +
      '**Why OOM Killed It Despite "2 GB Available"**:\n' +
      '1. **Memory Overcommit (`vm.overcommit_memory = 0`)**: Linux lets `malloc()`/`mmap()` succeed optimistically without backing RAM; physical frames are only faulted in on first write. A sudden write burst (or CoW storm after `fork()`) can consume 2 GB in milliseconds between `free` samples.\n' +
      '2. **Cgroup OOM**: Inside Docker/Kubernetes, `free -h` reports **host** RAM, while the process gets OOM-killed for exceeding its **cgroup `memory.max`** (which includes page cache written by the container!).\n' +
      '3. **OOM Victim Scoring**: The kernel computes `oom_score` roughly proportional to `% of RAM + swap used` (normalized `0..1000`) plus user-configurable **`/proc/<pid>/oom_score_adj`** (`-1000` makes a daemon like `sshd` unkillable) and sends `SIGKILL` to the highest scorer.',
    followUpTrap:
      'Why can writing a large temporary file inside a container trigger a cgroup OOM kill—and yet on a bare-metal host, filling RAM with Linux Page Cache does NOT trigger OOM?',
    interviewerLooksFor: [
      'Crisp definitions of `VIRT`, `RES`, `SHR`, `PSS` and demand paging / lazy allocation.',
      'Recognition of both **host** overcommit + sudden fault bursts AND **cgroup** (`memory.max`) OOM kills.',
      'Understanding of `oom_score` and `oom_score_adj` (`-1000..+1000`).',
      'Trap answer: Clean file-backed page cache is reclaimable on demand, UNLESS it lives in **`tmpfs`/shmem** (which counts as anonymous/non-reclaimable without swap!) OR dirty pages cannot be written back fast enough under tight cgroup reclaim limits.'
    ]
  },
  {
    id: 'iq-27',
    topicId: 'memory-virtual-memory',
    question:
      'Implement `aligned_malloc(size_t size, size_t alignment)` and `aligned_free(void *ptr)` in C for arbitrary power-of-2 alignments. Then explain how the Linux kernel\'s Buddy + SLUB allocators avoid fragmentation.',
    difficulty: 'Medium',
    companies: ['NVIDIA', 'Apple', 'Qualcomm', 'Microsoft'],
    category: 'Coding / Kernel',
    answer:
      '**User-Space `aligned_malloc` Strategy**:\n' +
      'Standard `malloc()` only guarantees `alignof(max_align_t)` (16 bytes on 64-bit). To support 64-byte SIMD/cache-line or 4096-byte `O_DIRECT` alignment:\n' +
      '- Over-allocate `size + (alignment - 1) + sizeof(void *)`.\n' +
      '- Advance past `sizeof(void *)`, round up to the next multiple of `alignment` using bitmask `(addr + alignment - 1) & ~(alignment - 1)`.\n' +
      '- Store the **original raw pointer** immediately behind the aligned pointer (`((void **)aligned)[-1] = raw`) so `aligned_free()` can recover and `free(raw)` in $O(1)$.\n\n' +
      '**Linux Kernel Two-Tier Memory Allocator**:\n' +
      '1. **Buddy Allocator** (`alloc_pages`): Manages physical RAM in power-of-2 page orders ($2^0 = 4\\text{ KB}$ up to $2^{10} = 4\\text{ MB}$). Splits larger blocks on demand and coalesces adjacent buddies via $O(1)$ XOR address calculation (`addr ^ size`), fighting **external fragmentation**.\n' +
      '2. **SLUB Slab Allocator** (`kmalloc` / `kmem_cache_alloc`): A 4 KB minimum page from Buddy would cause massive **internal fragmentation** for 64-byte `dentry` or `task_struct` objects. SLUB slices Buddy pages into **per-CPU lockless caches** of fixed-size object pools (`kmalloc-64`, `inode_cache`, `sk_buff_head`), giving $O(1)$ allocation, zero external fragmentation, and warm CPU cache locality.',
    codeSnippet: `#include <stdint.h>
#include <stdlib.h>

void *aligned_malloc(size_t size, size_t align) {
    if (align == 0 || (align & (align - 1)) != 0) return NULL; // Must be power of 2
    if (align < sizeof(void *)) align = sizeof(void *);

    size_t extra = (align - 1) + sizeof(void *);
    if (size > SIZE_MAX - extra) return NULL;                  // Overflow guard!

    void *raw = malloc(size + extra);
    if (!raw) return NULL;

    uintptr_t start   = (uintptr_t)raw + sizeof(void *);
    uintptr_t aligned = (start + (align - 1)) & ~(uintptr_t)(align - 1);
    ((void **)aligned)[-1] = raw;                              // Stash base pointer
    return (void *)aligned;
}

void aligned_free(void *ptr) {
    if (ptr) free(((void **)ptr)[-1]);
}`,
    followUpTrap:
      'In the Linux kernel, when must a driver use `vmalloc()` instead of `kmalloc()`, and what is the performance/DMA consequence?',
    interviewerLooksFor: [
      'Bug-free `aligned_malloc` checking power-of-2 alignment, integer overflow, and stashing `raw` right before `aligned`.',
      'Clean explanation of Buddy Allocator (contiguous power-of-2 pages, XOR coalescing) vs SLUB (per-CPU fixed-size caches).',
      'Clear contrast between external fragmentation (Buddy target) and internal fragmentation (SLUB target).',
      'Trap answer: `kmalloc()` guarantees **physically contiguous** RAM (required for legacy non-scatter-gather DMA and faster direct-mapped TLB), but may fail for multi-MB buffers under fragmentation; `vmalloc()` stitches arbitrary physical pages into virtually contiguous space via kernel page tables—never fails on fragmentation, but uses extra TLB entries and cannot be handed directly to physical DMA.'
    ]
  },
  {
    id: 'iq-28',
    topicId: 'memory-virtual-memory',
    question:
      'Explain TLB Shootdowns on a 128-core server when a thread calls `munmap()` or `mprotect()`. Why do they bottleneck multithreaded apps, and how do PCID/ASID and batched shootdowns mitigate them?',
    difficulty: 'Hard',
    companies: ['Intel', 'AMD', 'Red Hat', 'Google'],
    category: 'Scenario / Debugging',
    answer:
      'Unlike L1/L2 data caches, **TLBs are NOT hardware-coherent across CPU cores**! Each core holds its own private TLB.\n\n' +
      '**TLB Shootdown Sequence**:\n' +
      '1. Core 0 executes `munmap()` (or `mprotect(PROT_READ)` / CoW / page swap-out), clearing the PTE in RAM.\n' +
      '2. Cores 1..63 running sibling threads of the same process may STILL have the stale VA->PA mapping cached in their private TLBs! If Core 0 reused that physical frame immediately, Core 7 could read/corrupt another process\'s private data!\n' +
      '3. Therefore, Core 0 must:\n' +
      '   - Flush its own TLB (`invlpg`),\n' +
      '   - Send an **Inter-Processor Interrupt (IPI)** to every core in `mm->cpu_bitmap` that ran this address space,\n' +
      '   - **Spin-wait synchronously** until EVERY target core takes the interrupt, executes `invlpg`, and acknowledges completion!\n' +
      '4. On a 128-core machine (or virtualized guest where a target vCPU is descheduled!), a single `munmap()` can stall dozens of cores for tens of microseconds.\n\n' +
      '**Mitigations**:\n' +
      '- **PCID (x86) / ASID (ARM)**: Tags TLB entries with an Address Space ID so normal **context switches** don\'t flush the TLB—NOTE: PCID helps context switches, NOT same-process `munmap()` shootdowns!\n' +
      '- **Batching & `madvise(MADV_DONTNEED)` pooling**: Allocators (`jemalloc`/`tcmalloc`) retain freed pages in user-space caches and unmap in large batches, sending 1 IPI for 1000 pages instead of 1000 IPIs.\n' +
      '- **Hardware Broadcast Invalidation**: ARM64 `TLBI ... IS` (Inner Shareable) and AMD `INVLPGB` broadcast TLB invalidations over the hardware interconnect without software IPIs!',
    followUpTrap:
      'Why does a thread calling `mmap()` to **map a brand-new region** NOT require a TLB shootdown, whereas `munmap()` or `mprotect(RW -> RO)` DOES?',
    interviewerLooksFor: [
      'Fundamental hardware fact: TLBs are software-managed for cross-core coherence (no MESI for TLBs).',
      'Complete IPI + synchronous barrier wait explanation explaining why scaling degrades with core count.',
      'Correct distinction between PCID/ASID (saves context-switch flushes) vs batching/ARM `TLBI IS` (reduces shootdowns).',
      'Trap answer: Upgrading permissions or adding a new valid PTE (`Not-Present -> Present` or `RO -> RW`) never leaves a dangerous stale permissive entry—if another core misses or hits a stale RO entry, it simply faults and reloads the fresh PTE; ONLY removing/downgrading permissions requires a shootdown!'
    ]
  },

  // =========================================================================
  // TOPIC 8: STORAGE & FILE SYSTEMS (4 questions)
  // =========================================================================
  {
    id: 'iq-29',
    topicId: 'storage-file-systems',
    question:
      'A disk hits 100% full, you delete a 50 GB log file with `rm /var/log/app.log`, yet `df -h` STILL shows 100% used while `du -sh /var/log` dropped by 50 GB! Explain VFS dentries, inodes, hard links vs symlinks, and why the space wasn\'t freed.',
    difficulty: 'Easy',
    companies: ['Amazon', 'Google', 'Red Hat', 'Cloudflare'],
    category: 'Conceptual',
    answer:
      'In UNIX/Linux filesystems (VFS + ext4/XFS), a filename is NOT the file—it is merely a **directory entry (dentry)** mapping a human-readable string to an **inode number**. The inode stores all metadata (permissions, timestamps, size, block pointers) and tracks **two distinct reference counts**:\n' +
      '1. **`i_nlink` (On-disk hard link count)**: Number of directory entries pointing to this inode.\n' +
      '2. **`i_count` (In-memory open reference count)**: Number of live kernel `struct file` handles / `mmap` mappings referencing this inode.\n\n' +
      '**What happened during `rm` (`unlink()`)**:\n' +
      '- `unlink()` removed the dentry `/var/log/app.log` and decremented `i_nlink` from `1` to `0`.\n' +
      '- Because the running logging daemon STILL holds an open file descriptor (`i_count > 0`), the kernel **cannot** reclaim the inode or its 50 GB of data blocks yet!\n' +
      '- `du` walks directory trees (can no longer find the unlinked file -> drops 50 GB), whereas `df` reads the filesystem **superblock\'s free-block counter** (still allocated -> shows 100% full!).\n' +
      '- The space is freed the instant the daemon closes the FD or restarts (or truncated in-place via `: > /proc/<pid>/fd/<n>`). Locate such files via `lsof +L1`.\n\n' +
      '**Hard Link vs Symlink**: A hard link creates a second dentry pointing to the **same inode** (`i_nlink++`, cannot cross filesystems or link directories to prevent cycles). A symlink is a separate inode storing a **path string**; deleting the target leaves a dangling symlink.',
    followUpTrap:
      'Why does POSIX forbid regular users from creating hard links to directories?',
    interviewerLooksFor: [
      'Exact separation of dentry vs inode, and `i_nlink` vs `i_count` (both must hit 0 to free blocks).',
      'Explains `du` (tree walk) vs `df` (superblock counters) discrepancy and remediation (`lsof +L1` / restart / truncate).',
      'Clear hard link vs symlink distinction.',
      'Trap answer: Directory hard links could create cycles in the directory graph—causing `find`/`du`/`rm -rf` to loop forever, breaking `..` parent uniqueness, and leaving unreachable orphan cycles whose `i_nlink` never drops to 0 (leaking disk space permanently).'
    ]
  },
  {
    id: 'iq-30',
    topicId: 'storage-file-systems',
    question:
      'An application writes a critical config file using `write()` and `close()`, the server loses power 50 ms later, and after reboot the file is empty (0 bytes) or corrupted! Why did this happen, and how do you implement crash-safe atomic file updates on Linux?',
    difficulty: 'Medium',
    companies: ['Meta', 'Uber', 'Microsoft', 'Amazon'],
    category: 'Scenario / Debugging',
    answer:
      '`write()` and `close()` do **NOT** guarantee data has reached non-volatile platters/NAND!\n\n' +
      '**Why Data Was Lost**:\n' +
      '1. **Linux Page Cache**: `write()` merely copies bytes from user space into RAM (marking pages dirty) and returns immediately; `pdflush`/writeback threads flush dirty pages asynchronously (often 5–30 seconds later).\n' +
      '2. **Non-atomic In-Place Overwrite**: Opening with `O_TRUNC` truncates the existing file to 0 bytes immediately. If power fails before the new bytes flush, you are left with a 0-byte file.\n' +
      '3. **Metadata vs Data Reordering + Volatile Disk Cache**: Even if the file data flushes, the directory entry or inode size update may still be buffered, AND the SSD/HDD\'s internal DRAM write cache can lose data unless flushed with a disk cache barrier (`FLUSH CACHE` / FUA triggered by `fsync()`).\n\n' +
      '**The Gold-Standard Atomic Crash-Safe Pattern**:\n' +
      '1. Write full new contents to a sibling temp file in the **same directory** (`config.json.tmp`).\n' +
      '2. Call **`fsync(tmp_fd)`** (flushes both file data blocks AND its inode metadata to durable media).\n' +
      '3. Call **`close(tmp_fd)`** (check return value!).\n' +
      '4. Call **`rename("config.json.tmp", "config.json")`** (POSIX guarantees atomic directory-entry replacement on the same filesystem).\n' +
      '5. Call **`fsync(parent_dir_fd)`** (ensures the `rename` directory entry itself is durable on disk!).',
    codeSnippet: `// Crash-safe atomic file replacement on POSIX/Linux
int atomic_write_file(const char *dir_path, const char *tmp_path,
                      const char *dst_path, const void *data, size_t len) {
    int fd = open(tmp_path, O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (fd < 0) return -1;
    // (Loop write_all until len bytes written...)
    if (write(fd, data, len) != (ssize_t)len || fsync(fd) < 0 || close(fd) < 0)
        return -1;

    if (rename(tmp_path, dst_path) < 0) return -1;

    // Crucial final step often missed: persist the directory entry rename!
    int dfd = open(dir_path, O_RDONLY | O_DIRECTORY);
    if (dfd >= 0) { fsync(dfd); close(dfd); }
    return 0;
}`,
    followUpTrap:
      'What is the difference between `fsync()` and `fdatasync()`, and why do databases like SQLite/PostgreSQL pre-allocate WAL files so they can call `fdatasync()` instead of `fsync()`?',
    interviewerLooksFor: [
      'Explains Page Cache writeback buffering and why `close()` does NOT flush to disk.',
      'Complete 4-step atomic durability sequence (`write tmp -> fsync tmp -> rename -> fsync parent dir`).',
      'Awareness of volatile disk caches and why `tmp` must reside on the same filesystem for atomic `rename()`.',
      'Trap answer: `fdatasync()` skips flushing non-essential metadata (like `mtime`/`atime`) if file size hasn\'t changed—pre-allocating WAL segments lets `fdatasync()` complete in **1 disk flush** instead of 2 (data + inode), doubling commit IOPS.'
    ]
  },
  {
    id: 'iq-31',
    topicId: 'storage-file-systems',
    question:
      'Compare ext4\'s three journaling modes (`data=journal`, `data=ordered`, `data=writeback`) and contrast Write-Ahead Journaling with Copy-on-Write (ZFS/Btrfs). Why is `data=writeback` a security vulnerability?',
    difficulty: 'Medium',
    companies: ['Red Hat', 'Amazon', 'Cisco', 'Apple'],
    category: 'Conceptual',
    answer:
      'Filesystem crashes between updating a bitmap, an inode, and a data block can corrupt structural integrity (requiring hours-long `fsck`). **Journaling (Write-Ahead Logging)** writes changes to a circular log first so recovery simply replays committed transactions in seconds.\n\n' +
      '**Ext4\'s 3 Journaling Modes**:\n' +
      '1. **`data=journal` (Safest, Slowest)**: Writes **both data and metadata** into the journal before checkpointing to final locations. Eliminates corruption completely, but **doubles all disk write bandwidth** (2x write amplification).\n' +
      '2. **`data=ordered` (Default, Best Balance)**: Journals **metadata only**, but strictly enforces ordering: the filesystem **flushes new data blocks to their final disk locations BEFORE committing the metadata transaction** to the journal. Zero double-write overhead, and an inode never points to uninitialized blocks.\n' +
      '3. **`data=writeback` (Fastest, Dangerous)**: Journals metadata only with **no data ordering**. If power fails after the inode/bitmap commit succeeds but before data blocks flush, the newly allocated file now points to **stale blocks previously owned by another user\'s deleted file** (e.g., `/etc/shadow` or private keys!)—a classic **data-leak security flaw**!\n\n' +
      '**Copy-on-Write (ZFS / Btrfs / APFS)**: Never overwrites blocks in place! Writes new data and updated parent tree nodes to free blocks, then atomically flips a single root **uberblock** pointer. Gives instant O(1) snapshots, end-to-end checksums, and zero write-hole—at the cost of random-write fragmentation and extra free-space requirements.',
    followUpTrap:
      'If `data=ordered` guarantees no stale-block leak on file append, does it still protect against torn partial writes when **overwriting** an existing file in place?',
    interviewerLooksFor: [
      'Exact behavioral & performance trade-off of `journal` (2x writes) vs `ordered` (data-before-metadata barrier) vs `writeback` (unordered).',
      'Security explanation of `data=writeback` exposing deleted blocks from other users after a crash.',
      'Architectural contrast with CoW (no in-place overwrite, atomic root pointer flip, cheap snapshots, fragmentation trade-off).',
      'Trap answer: **No!** Because overwriting an existing block doesn\'t change block allocation metadata, `data=ordered` does NOT journal the overwritten payload—a crash mid-write can still leave half-old, half-new data (torn write), unlike `data=journal` or CoW.'
    ]
  },
  {
    id: 'iq-32',
    topicId: 'storage-file-systems',
    question:
      'Why do classic HDD elevator schedulers (SCAN / C-SCAN) actively HURT performance on NVMe SSDs? Explain Linux `blk-mq`, SSD Flash Translation Layer (FTL) garbage collection, and write amplification.',
    difficulty: 'Hard',
    companies: ['NVIDIA', 'Google', 'Intel', 'Meta'],
    category: 'System Design',
    answer:
      '**Why HDD Elevators Fail on NVMe**:\n' +
      '- Traditional HDDs have ~5–10 ms mechanical seek latency and a single actuator (~200 IOPS), so sorting/delaying requests by LBA cylinder (SCAN/CFQ) gave massive wins while a single kernel request-queue spinlock was negligible.\n' +
      '- NVMe SSDs have **zero moving parts**, uniform ~10–80 µs random access latency, massive internal flash-channel parallelism, and up to **65,535 hardware submission/completion queues** capable of >1–3M IOPS! Holding requests to sort them adds pure latency, and a single global queue lock collapses throughput at ~200K IOPS.\n\n' +
      '**Linux `blk-mq` (Multi-Queue Block Layer)**:\n' +
      '- Replaces the single locked queue with **two lockless/per-CPU layers**: (1) **Software staging queues** (one per CPU core, zero cross-core lock contention), mapped cleanly to (2) **Hardware dispatch queues** (one per NVMe queue pair + per-core MSI-X interrupt). On NVMe, Linux defaults to the **`none`** scheduler (bypassing elevator sorting).\n\n' +
      '**SSD FTL, Garbage Collection & Write Amplification (WA)**:\n' +
      '- NAND flash reads/writes in **pages** (4–16 KB) but can ONLY **erase** in huge **erase blocks** (2–16 MB), and cannot overwrite a page in place.\n' +
      '- The **FTL** maps logical LBAs to physical flash pages out-of-place. When free blocks run low, **Garbage Collection (GC)** must read all valid pages out of a partially stale erase block, rewrite them elsewhere, and erase the block—causing **Write Amplification** ($\\text{WA} = \\frac{\\text{Flash bytes written}}{\\text{Host bytes written}}$) and ugly tail-latency spikes!\n' +
      '- **Mitigations**: **TRIM/Discard** (`fstrim`) tells the FTL which LBAs are deleted so GC skips copying dead data; **over-provisioning** (7–28% spare capacity) reduces GC frequency; **ZNS (Zoned Namespaces)** exposes append-only zones directly to the OS/DB.',
    followUpTrap:
      'Why does random-write performance on an SSD degrade catastrophically once the drive exceeds ~85–90% full?',
    interviewerLooksFor: [
      'Physical mismatch between mechanical seek-sorting elevators and parallel NVMe queues.',
      'Accurate `blk-mq` 2-level design (per-CPU software queues -> NVMe hardware dispatch queues + MSI-X).',
      'NAND page-write vs block-erase asymmetry driving FTL GC, write amplification, and TRIM/over-provisioning.',
      'Trap answer: As utilization approaches 100%, nearly every erase block holds mostly valid pages—so GC must copy huge amounts of live data just to reclaim a tiny handful of free pages, causing write amplification to explode asymptotically ($\\text{WA} \\propto \\frac{1}{1 - u}$).'
    ]
  },

  // =========================================================================
  // TOPIC 9: DISTRIBUTED OPERATING SYSTEMS (4 questions)
  // =========================================================================
  {
    id: 'iq-33',
    topicId: 'distributed-os',
    question:
      'Why can\'t physical timestamps (`gettimeofday()` / NTP) reliably order events across nodes in a distributed database? Contrast Lamport Clocks vs Vector Clocks and prove what each can and cannot detect.',
    difficulty: 'Easy',
    companies: ['Google', 'Meta', 'Amazon', 'Uber'],
    category: 'Conceptual',
    answer:
      '**Why Wall-Clock Time Fails Across Machines**:\n' +
      'Quartz oscillators drift at ~10–50 ppm (several ms/minute), asymmetric network delays limit NTP accuracy to ~1–50 ms, and NTP can **step clocks backward** (or smear leap seconds). Two causally related RPCs taking 0.2 ms apart can easily receive reversed wall-clock timestamps (`t(response) < t(request)`), corrupting Last-Write-Wins (LWW) databases.\n\n' +
      '**1. Lamport Logical Clocks** (single integer $L$ per node):\n' +
      '- Local event/send: $L \\leftarrow L + 1$; Receive msg with $t_m$: $L \\leftarrow \\max(L, t_m) + 1$.\n' +
      '- **Guarantee**: $a \\to b \\implies L(a) < L(b)$ (Clock Consistency Condition).\n' +
      '- **Limitation (Converse FAILS)**: $L(a) < L(b)$ does **NOT** imply $a \\to b$! Two totally independent concurrent events can have $L(a) = 1 < L(b) = 5$. Thus Lamport clocks CANNOT distinguish causality from concurrency.\n\n' +
      '**2. Vector Clocks** (array $V[1..N]$ of $N$ integers):\n' +
      '- Local event/send on $P_i$: $V_i[i]++$; Receive $V_m$: $V_i[k] = \\max(V_i[k], V_m[k])\\ \\forall k$, then $V_i[i]++$.\n' +
      '- **Isomorphism (IFF Guarantee)**: $a \\to b \\iff V(a) < V(b)$ (every entry $\\le$, at least one strictly $<$).\n' +
      '- If neither $V(a) < V(b)$ nor $V(b) < V(a)$, the events are provably **concurrent ($a \\parallel b$)**—letting systems like Amazon Dynamo detect write conflicts and preserve sibling versions instead of silently losing data!',
    codeSnippet: `// Vector Clock partial-order comparison for N nodes
enum Order { BEFORE, AFTER, EQUAL, CONCURRENT };

enum Order vc_compare(const int a[], const int b[], int n) {
    bool a_lt_b = false, b_lt_a = false;
    for (int i = 0; i < n; i++) {
        if (a[i] < b[i]) a_lt_b = true;
        if (a[i] > b[i]) b_lt_a = true;
    }
    if (a_lt_b && !b_lt_a) return BEFORE;     // a -> b (causally precedes)
    if (b_lt_a && !a_lt_b) return AFTER;      // b -> a
    if (!a_lt_b && !b_lt_a) return EQUAL;
    return CONCURRENT;                        // a || b (conflict!)
}`,
    followUpTrap:
      'If Vector Clocks are strictly more informative than Lamport Clocks, why don\'t massive planetary systems with 100,000 microservices attach a 100,000-element Vector Clock to every RPC?',
    interviewerLooksFor: [
      'Concrete reasons NTP/physical time breaks causality (drift, asymmetry, backward steps).',
      'Exact unidirectional ($a \\to b \\implies L(a) < L(b)$) vs bidirectional ($a \\to b \\iff V(a) < V(b)$) distinction.',
      'Clean vector-clock comparison rule for detecting concurrency $a \\parallel b$.',
      'Trap answer: Charron-Bost\'s theorem proves vector clocks MUST have size $\\Omega(N)$ (proportional to participant count)—unacceptable metadata bloat for dynamic large clusters; real systems bound size to active replicas (Dynamo), prune old entries, or use Hybrid Logical Clocks (HLC) / TrueTime.'
    ]
  },
  {
    id: 'iq-34',
    topicId: 'distributed-os',
    question:
      'Compare Cristian\'s and Berkeley clock synchronization algorithms with Google Spanner\'s TrueTime. How does TrueTime\'s `commit-wait` guarantee External Consistency across global datacenters?',
    difficulty: 'Medium',
    companies: ['Google', 'Uber', 'Cloudflare', 'Amazon'],
    category: 'System Design',
    answer:
      '**Classical LAN Clock Synchronization**:\n' +
      '- **Cristian\'s Algorithm (External Sync, Client-Server)**: Client measures RTT $= T_1 - T_0$ to a UTC time server and sets its clock to $T_{\\text{server}} + \\text{RTT}/2$, achieving accuracy $\\pm(\\text{RTT}/2 - d_{\\min})$. Single point of failure unless replicated.\n' +
      '- **Berkeley Algorithm (Internal Sync, No UTC needed)**: Master polls all nodes, discards faulty outliers, computes the **fault-tolerant average** offset, and sends relative adjustments (slewing clocks smoothly so time never jumps backward). Keeps cluster nodes mutually close even if drifted from UTC.\n\n' +
      '**Google Spanner\'s TrueTime (Bounded Uncertainty API)**:\n' +
      '- Instead of pretending clocks are exact, every datacenter deploys redundant **GPS receivers + rubidium atomic clocks** (independent failure modes!) so `TT.now()` returns a guaranteed **uncertainty interval** $[\\text{earliest}, \\text{latest}]$ where true absolute time $t_{\\text{abs}}$ is strictly inside $[t - \\varepsilon, t + \\varepsilon]$ (typically $\\varepsilon \\approx 1\\text{–}7\\text{ ms}$).\n' +
      '- **Commit-Wait Rule**: When transaction $T_1$ acquires locks and picks commit timestamp $s_1 = \\text{TT.now().latest}$, Spanner **waits until `TT.now().earliest > s_1`** (at most $2\\varepsilon$) BEFORE releasing locks and returning success to the client!\n' +
      '- **Why this guarantees External Consistency**: Any subsequent transaction $T_2$ that starts in real time *after* $T_1$ returned MUST observe `TT.now().latest >= t_abs > s_1`, so $s_2 > s_1$ globally—enabling lock-free consistent snapshot reads anywhere on Earth!',
    followUpTrap:
      'In Cristian\'s or Berkeley\'s algorithm, if a node\'s clock is found to be 15 seconds FAST, why must the OS NOT simply set the clock backward by 15 seconds?',
    interviewerLooksFor: [
      'Clean comparison: Cristian (external UTC, $\\text{RTT}/2$ bound) vs Berkeley (internal fault-tolerant average).',
      'TrueTime interval API $[\\text{earliest}, \\text{latest}]$ backed by GPS + atomic clocks.',
      'Exact `commit-wait` ($2\\varepsilon$) invariant proving $T_1 \\text{ ends before } T_2 \\text{ starts} \\implies s_1 < s_2$.',
      'Trap answer: Stepping wall-clock time backward breaks `make` build timestamps, causes negative latency measurements, invalidates lease expirations, and corrupts database WAL/MVCC ordering—instead the kernel **slews** (gradually slows the tick rate via `adjtime()` until synchronized).'
    ]
  },
  {
    id: 'iq-35',
    topicId: 'distributed-os',
    question:
      'Compare Distributed Mutual Exclusion algorithms (Centralized, Ricart-Agrawala, Maekawa, Token Ring). Why do real distributed systems use Raft/ZooKeeper leases instead of Ricart-Agrawala?',
    difficulty: 'Medium',
    companies: ['Amazon', 'Meta', 'Microsoft', 'Cisco'],
    category: 'Scenario / Debugging',
    answer:
      '| Algorithm | Messages / CS Entry | Sync Delay | Primary Failure Vulnerability |\n' +
      '|---|---|---|---|\n' +
      '| **Centralized** | `3` (Req, Grant, Rel) | `2T` | Single coordinator crash stalls entire cluster |\n' +
      '| **Ricart-Agrawala** | `2(N-1)` | `T` (1 RTT) | **ANY 1 of N nodes crashing** halts ALL future CS entries! |\n' +
      '| **Maekawa (Quorum)** | `3*sqrt(N)` to `5*sqrt(N)` | `2T` | Prone to deadlocks without `FAILED`/`INQUIRE`/`YIELD` messages |\n' +
      '| **Token Ring** | `1` to `infinity` | `0` to `(N-1)T` | Lost token or crashed ring neighbor requires complex regeneration |\n\n' +
      '**Why Ricart-Agrawala Fails in Production**:\n' +
      '- To enter the critical section, a requester MUST receive explicit `REPLY` approval from **ALL $N - 1$ other nodes** (an $N$-of-$N$ unanimity requirement!).\n' +
      '- In a 500-node cluster, if **even 1 node** reboots or experiences a network partition, **not a single node can ever acquire the lock**—availability drops to $(1 - p)^N \\to 0$!\n\n' +
      '**Why Production Uses Consensus Leases (Raft / Paxos / ZooKeeper / etcd)**:\n' +
      '- A 3- or 5-node consensus quorum requires only a **majority** ($\\lfloor K/2 \\rfloor + 1$)—surviving node crashes and network partitions cleanly.\n' +
      '- Clients hold **time-bounded leases** (ephemeral znodes / etcd leases) backed by heartbeats: if a lock holder crashes, its lease expires automatically so the system stays live without human intervention.',
    followUpTrap:
      'In Ricart-Agrawala, if two sites $S_1$ and $S_2$ simultaneously send `REQUEST` with the EXACT same Lamport timestamp `T = 7`, how is the tie broken so they don\'t deadlock?',
    interviewerLooksFor: [
      'Exact message complexity and sync delay comparison across all four classical algorithms.',
      'Sharp availability critique: Ricart-Agrawala requires $N$-of-$N$ responses, making a single crash fatal.',
      'Production bridge to Raft/ZooKeeper majority quorums and TTL-based ephemeral leases.',
      'Trap answer: Total ordering via `(timestamp, site_id)` pairs—the lower `site_id` wins (`(7, 1) < (7, 2)`), so $S_2$ immediately replies `OK` to $S_1$ while $S_1$ defers $S_2$, breaking symmetry deterministically.'
    ]
  },
  {
    id: 'iq-36',
    topicId: 'distributed-os',
    question:
      'Node A acquires a distributed lock (30s TTL) from etcd/ZooKeeper, pauses for 45s due to a JVM stop-the-world GC pause, its lease expires, Node B acquires the lock and updates storage—then Node A wakes up and blindly overwrites Node B\'s data! How do you make distributed locking truly safe?',
    difficulty: 'Hard',
    companies: ['Uber', 'Google', 'Cisco', 'Amazon'],
    category: 'Scenario / Debugging',
    answer:
      'This is Martin Kleppmann\'s classic **Zombie Client / Split-Brain Lock** failure. Checking `if (lock.isStillValid())` on the client right before writing **does NOT fix it**—a GC pause or network delay can strike *between* the check and the packet arriving at the storage server!\n\n' +
      '**The Only True Safety Fix: Monotonic Fencing Tokens**\n' +
      '1. Every time the lock service (ZooKeeper / etcd / Raft) grants a lock, it issues a strictly **monotonically increasing fencing token** (e.g., ZooKeeper `zxid` or etcd `mod_revision`: Node A gets token `33`, later Node B gets token `34`).\n' +
      '2. Every client MUST attach its fencing token to every write request sent to the downstream **storage service / database**.\n' +
      '3. The storage service persists the **highest fencing token ever seen** for that resource:\n' +
      '   - Node B writes with token `34` -> storage updates `max_token = 34` and commits.\n' +
      '   - Zombie Node A wakes up and sends a stale write with token `33` -> storage sees `33 < 34` and **atomically rejects it**!\n\n' +
      '**Key Architectural Lesson**: A distributed lock service ALONE only provides *efficiency* (avoiding duplicate work); **correctness/safety** requires cooperation from the resource being protected (fencing tokens, optimistic concurrency CAS / version numbers, or consensus-backed transactions).',
    followUpTrap:
      'What if the downstream resource is a dumb external system (like an S3 bucket or a third-party payment API) that CANNOT enforce monotonic fencing tokens?',
    interviewerLooksFor: [
      'Recognizes why client-side clock checks and shorter TTLs CANNOT eliminate GC/network-delay race windows.',
      'Complete fencing token protocol (monotonic token from consensus service -> verified and persisted by storage layer).',
      'Distinction between locks for *efficiency* vs locks for *correctness*.',
      'Trap answer: Use **idempotency keys** (for payment APIs), conditional puts (`If-Match` / `If-None-Match` ETag CAS on S3), or write to immutable token-versioned filenames (`tx_34.dat`) reconciled by a reader that picks the highest token.'
    ]
  },

  // =========================================================================
  // TOPIC 10: MOBILE OPERATING SYSTEMS (4 questions)
  // =========================================================================
  {
    id: 'iq-37',
    topicId: 'mobile-os',
    question:
      'Why do Android and iOS aggressively terminate background apps and refuse to use traditional disk swap partitions on flash storage? Explain zRAM, Android `lmkd`, and iOS Jetsam.',
    difficulty: 'Easy',
    companies: ['Qualcomm', 'Apple', 'Google', 'Meta'],
    category: 'Conceptual',
    answer:
      'Mobile devices face three constraints that desktop OSes don\'t:\n' +
      '1. **Flash Wear-Out (P/E Cycles)**: Embedded UFS/eMMC NAND flash cells endure a finite number of Program/Erase cycles (~1,000–3,000 for TLC/QLC). Continuous swap thrashing would physically destroy the soldered non-replaceable storage chip within months!\n' +
      '2. **Battery & Thermal Cost**: Writing to flash and waking storage controllers burns far more energy per byte than DRAM, and flash I/O stalls ruin 60/120 Hz UI frame deadlines (16.6 ms / 8.3 ms).\n' +
      '3. **Instant Foreground Responsiveness**: Users expect zero jank on the active app rather than keeping 20 idle background apps half-swapped.\n\n' +
      '**How Mobile OSes Manage Memory Pressure Instead**:\n' +
      '- **zRAM (Compressed In-RAM Swap)**: Instead of writing anonymous pages to flash, Android (and macOS/iOS memory compressor) compresses cold anonymous pages in RAM using fast LZ4/zstd (~2.5–3x compression ratio), trading cheap CPU cycles for extra effective RAM with **zero flash wear**.\n' +
      '- **Android `lmkd` (Low Memory Killer Daemon)**: Monitors kernel **PSI (Pressure Stall Information)** metrics and proactively kills background processes in descending order of **`oom_score_adj`** (`CACHED_APP = 900..999` -> `PREVIOUS = 700` -> `SERVICE = 500` -> `VISIBLE = 100` -> `FOREGROUND = 0`) after letting apps save lightweight UI state (`onSaveInstanceState`).\n' +
      '- **iOS Jetsam**: Enforces strict per-app physical memory footprints and terminates suspended/background apps immediately on memory pressure (no flash swap for general apps, except selective virtual memory swap on M-series iPads).',
    followUpTrap:
      'If Android kills a cached background app via `lmkd`, how does switching back to that app still appear to resume on the exact screen the user left?',
    interviewerLooksFor: [
      'Three concrete reasons against flash swap: NAND P/E wear-out, energy/battery cost, and UI frame-drop latency.',
      'Accurate explanation of **zRAM** (in-RAM LZ4/zstd compression) vs flash paging.',
      'Knowledge of Android `lmkd` + PSI + `oom_score_adj` priority tiers and iOS Jetsam.',
      'Trap answer: The Activity Manager retains the app\'s serialized `Bundle` (`onSaveInstanceState`) in `system_server`; on return, Android forks a fresh process from Zygote and rehydrates the Activity stack from that saved state.'
    ]
  },
  {
    id: 'iq-38',
    topicId: 'mobile-os',
    question:
      'How does Android Binder IPC achieve single-copy message transfer in the Linux kernel (vs two copies in pipes/sockets), and why did Android invent Binder instead of using standard POSIX IPC?',
    difficulty: 'Medium',
    companies: ['Google', 'Qualcomm', 'Meta', 'NVIDIA'],
    category: 'Coding / Kernel',
    answer:
      '**Why Standard POSIX IPC Wasn\'t Enough for Android**:\n' +
      'Android isolates every app in its own Linux UID/sandbox and splits system services (Camera, Location, SurfaceFlinger, ActivityManager) into separate processes—requiring tens of thousands of low-latency, authenticated RPCs per second. Standard SysV/POSIX IPC lacked: (1) 1-copy efficiency, (2) **unforgeable kernel-verified caller identity** (`UID`/`PID`), (3) passing live **object/FD capabilities** across processes, and (4) automatic thread-pool management & death notifications.\n\n' +
      '**How `/dev/binder` Achieves 1-Copy Transfer**:\n' +
      '- Traditional pipe/socket requires **2 copies**: `Sender User Space -> Kernel Buffer` (`copy_from_user`) AND `Kernel Buffer -> Receiver User Space` (`copy_to_user`).\n' +
      '- At startup, every Binder server calls `mmap()` on `/dev/binder` (default 1 MB minus 8 KB). The Binder kernel driver maps the **exact same physical RAM pages** into BOTH the **kernel virtual address space** AND the **receiving process\'s user virtual address space** (read-only to receiver user space).\n' +
      '- When Client invokes `ioctl(fd, BINDER_WRITE_READ)`: the kernel allocates a slice inside the Receiver\'s mapped region, performs **ONE single `copy_from_user()`** directly from Client user memory into that shared physical page, stamps the **kernel-verified caller `uid`/`pid`**, and wakes a Receiver Binder thread—which reads the payload directly from its `mmap` address with **zero second copy**!',
    codeSnippet: `// Conceptual Binder 1-copy transaction inside drivers/android/binder.c
// Receiver already ran: rx_base = mmap(NULL, 1016*1024, PROT_READ, MAP_PRIVATE, binder_fd, 0);
// Same physical pages are mapped at both:
//   - kernel VA: target_proc->buffer (writable by kernel)
//   - user VA:   rx_base             (read-only in Receiver)

// During Client ioctl(BINDER_WRITE_READ):
void *dst_kva = binder_alloc_new_buf(target_proc, tr->data_size);
copy_from_user(dst_kva, tr->data.ptr.buffer, tr->data_size); // ONLY 1 COPY!
t->sender_euid = current_euid();                             // Unforgeable identity!
// Receiver wakes up and reads directly at (rx_base + offset) -> 0 extra copies!`,
    followUpTrap:
      'What causes the infamous Android `TransactionTooLargeException`, and how should an app pass a 10 MB camera image across Binder instead?',
    interviewerLooksFor: [
      'Exact physical-page dual-mapping trick (kernel VA + receiver user `mmap` VA) achieving 1 copy instead of 2.',
      'Security superpowers: kernel-stamped unforgeable `UID`/`PID`, object handle refcounting, `linkToDeath` notifications.',
      'Understanding of Binder thread pool (`16` threads max per process by default) and synchronous RPC blocking.',
      'Trap answer: Each process\'s entire Binder `mmap` buffer is **1 MB total** shared across ALL concurrent transactions (so large payloads exhaust it -> `TransactionTooLargeException`). Pass large buffers by allocating **`ashmem` / `memfd` / `DMA-BUF`** shared memory and sending ONLY its **file descriptor** over Binder (zero-copy!).'
    ]
  },
  {
    id: 'iq-39',
    topicId: 'mobile-os',
    question:
      'How do ARMv8/v9 (AArch64) architectural differences from x86-64 directly impact OS kernel code, lock-free algorithms, and CPU scheduling on mobile SoCs?',
    difficulty: 'Medium',
    companies: ['Apple', 'Qualcomm', 'Intel', 'AMD'],
    category: 'Scenario / Debugging',
    answer:
      'Porting an OS or lock-free runtime from x86-64 to ARM64 exposes four deep architectural differences:\n\n' +
      '1. **Weakly Ordered Memory Model (Biggest Concurrency Trap!)**:\n' +
      '   - x86-64 follows **TSO (Total Store Order)**: only Store->Load can reorder; Loads never pass Loads, Stores never pass Stores.\n' +
      '   - ARM64 is **weakly ordered**: Load-Load, Load-Store, Store-Store, and Store-Load can ALL reorder across cores! Lock-free ring buffers or driver DMA descriptors that "worked by accident" on x86 break silently on ARM unless protected by explicit **`LDAR`/`STLR`** (Acquire/Release) or **`DMB ISH` / `DSB`** memory barriers.\n' +
      '2. **LL/SC vs LSE Atomics**: Early ARMv8 used Load-Exclusive / Store-Exclusive (`LDAXR`/`STLXR`) retry loops that suffered livelock under high contention; ARMv8.1 **LSE** added single-instruction atomics (`CASAL`, `LDADDAL`).\n' +
      '3. **Heterogeneous Asymmetric Cores (`big.LITTLE` / Prime+Perf+Eff)**: Unlike uniform x86 server SMP, mobile ARM SoCs mix cores with 3–4x different IPC and power curves. Linux uses **Energy-Aware Scheduling (EAS)** + **Energy Model** + **Capacity Clamping (`uclamp`)** to pick the lowest-energy core that still meets UI frame deadlines.\n' +
      '4. **Privilege & Discovery**: ARM uses **Exception Levels `EL0` (user), `EL1` (kernel), `EL2` (hypervisor), `EL3` (TrustZone secure monitor)** and discovers non-PCI SoC peripherals via static **Device Trees (`.dtb`)** rather than x86 ACPI/PCIe probing.',
    followUpTrap:
      'In a Linux device driver on ARM64, why is `DMB` (Data Memory Barrier) sufficient for cross-core RAM synchronization, whereas writing to a hardware DMA doorbell register requires `DSB` (Data Synchronization Barrier)?',
    interviewerLooksFor: [
      'Sharp contrast between x86 TSO and ARM64 weak memory ordering (`Load-Load`/`Store-Store` reordering bugs).',
      'Awareness of ARM64 barrier instructions (`DMB`/`DSB`/`ISB`, `LDAR`/`STLR`) and LL/SC vs LSE atomics.',
      'Heterogeneous scheduling (EAS, `uclamp`, thermal throttling) and `EL0–EL3` + Device Tree differences.',
      'Trap answer: `DMB` only orders memory visibility relative to other memory accesses without stalling the pipeline; `DSB` actually **stalls instruction execution** until all prior memory/cache/TLB maintenance ops truly complete—required before triggering a hardware side effect, `WFI`, or `ISB`!'
    ]
  },
  {
    id: 'iq-40',
    topicId: 'mobile-os',
    question:
      'An Android app causes 18% overnight battery drain while the phone sits untouched on a nightstand. Diagnose the OS/radio root causes (Wakelocks, RRC tail energy, Alarm storms) and explain how Doze Mode and WorkManager fix them.',
    difficulty: 'Hard',
    companies: ['Google', 'Apple', 'Qualcomm', 'Meta'],
    category: 'System Design',
    answer:
      'An idle smartphone expects **<0.5%/hour** drain by putting the Application Processor (AP) into **Suspend-to-RAM** (deep sleep, ~5–15 mW) and the cellular modem into **RRC Idle**. Overnight drain almost always stems from **preventing deep sleep**:\n\n' +
      '**Root Causes**:\n' +
      '1. **Leaked Partial Wakelocks**: Calling `PowerManager.PARTIAL_WAKE_LOCK` keeps the CPU cluster awake even with the screen off (blocking Linux `autosleep` suspend), burning ~200–500 mW continuously.\n' +
      '2. **Cellular Radio RRC Tail Energy**: Waking LTE/5G to send a tiny 200-byte heartbeat forces the modem into high-power **RRC Connected** (~800–1500 mW) and leaves it stuck in a **10–15 second inactivity tail** before dropping back to Idle! Pinging once every 30 seconds keeps the radio energized **50% of the night** for a few kilobytes!\n' +
      '3. **Inexact/Frequent `AlarmManager` Wakeups**: Unaligned alarms across 50 apps wake the SoC every few seconds instead of coalescing.\n\n' +
      '**OS Defenses & Fix**:\n' +
      '- Diagnose with **`adb shell dumpsys batterystats`** + **Battery Historian** (inspecting partial wakelock durations, kernel wakeup sources `/sys/kernel/debug/wakeup_sources`, and radio active time).\n' +
      '- **Android Doze Mode**: When stationary + screen off + unplugged, Android defers all non-exempt wakelocks, network access, alarms, and syncs, opening brief periodic **Maintenance Windows** (exponentially backed off: 1h -> 2h -> 4h -> 6h) so ALL apps batch their network bursts inside a **single** CPU + Radio wakeup!\n' +
      '- **App Standby Buckets + `WorkManager`/`JobScheduler`**: Replace raw wakelocks/alarms with constraint-driven `WorkManager` jobs (batched during Wi-Fi + charging windows).',
    followUpTrap:
      'Even with Doze Mode active, how does a WhatsApp call or urgent bank push notification still wake the phone immediately?',
    interviewerLooksFor: [
      'Quantified explanation of deep-sleep suspend (~10 mW) vs partial wakelock (~300+ mW) vs cellular RRC tail energy (~1 W for 10–15s per tiny packet).',
      'Concrete debugging tools (`dumpsys batterystats`, Battery Historian, kernel `wakeup_sources`).',
      'Exact mechanics of Doze Mode maintenance windows (batching to amortize wakeups) + App Standby Buckets + `WorkManager`.',
      'Trap answer: A single persistent TCP socket multiplexed by **FCM (Firebase Cloud Messaging) High-Priority Push** (or APNs on iOS) uses the modem\'s low-power paging channel to trigger a hardware wakeup interrupt, granting the app a brief temporary Doze whitelist window.'
    ]
  },

  // =========================================================================
  // TOPIC 11: UNIX & LINUX KERNEL INTERNALS (4 questions)
  // =========================================================================
  {
    id: 'iq-41',
    topicId: 'unix-linux-kernel',
    question:
      'Walk through Maurice Bach\'s UNIX `getblk(dev, blkno)` buffer cache algorithm and all 5 scenarios. Why is the outer `while (buffer not found)` retry loop strictly mandatory after waking from `sleep()`?',
    difficulty: 'Medium',
    companies: ['Red Hat', 'Google', 'Meta', 'Oracle'],
    category: 'Conceptual',
    answer:
      'The classic UNIX buffer cache organizes fixed-size disk blocks (`struct buf`) on **two orthogonal doubly-linked structures**:\n' +
      '- **Hash Queues** (indexed by `(dev, blkno) mod H`) for $O(1)$ lookup.\n' +
      '- **Free List** (LRU order: freed blocks append to tail, error/invalid blocks push to head) for eviction.\n\n' +
      '**The 5 Scenarios of `getblk(dev, blkno)`**:\n' +
      '1. **Scenario 1 (Cache Hit, Free)**: Block is on hash queue and NOT locked (`!B_BUSY`). Mark `B_BUSY`, remove from free list, return buffer.\n' +
      '2. **Scenario 2 (Cache Miss, Clean Free Buffer Available)**: Not on hash queue; take head buffer off free list (clean). Mark `B_BUSY`, re-hash to new `(dev, blkno)` queue, return buffer (caller issues disk read).\n' +
      '3. **Scenario 3 (Cache Miss, Free Buffer is Delayed-Write `B_DELWRI`)**: Head of free list is dirty (`B_DELWRI`)! Kernel **cannot** discard it—remove from free list, trigger **asynchronous write** to disk (clearing `B_DELWRI`; interrupt handler will put it on head of free list when done), and **continue searching** the free list for another buffer!\n' +
      '4. **Scenario 4 (Cache Miss, Free List Empty)**: No free buffers exist. `sleep()` waiting for *any* buffer to become free, then **restart from top of `while` loop**.\n' +
      '5. **Scenario 5 (Cache Hit, But Buffer Locked `B_BUSY`)**: Block is already on hash queue but locked by another process (e.g., mid-I/O). `sleep()` waiting for *this specific buffer* to unlock, then **restart from top of `while` loop**.\n\n' +
      '**Why the Retry Loop Is Mandatory**: While sleeping in Scenario 4 or 5, another process may have ALREADY loaded `(dev, blkno)` into the cache (violating uniqueness if you allocated a duplicate!) OR reassigned/invalidated the buffer you were waiting on! Re-checking from the top guarantees the invariant: **at most ONE buffer in the entire kernel represents `(dev, blkno)`**.',
    codeSnippet: `// M.J. Bach getblk() skeleton highlighting the mandatory retry invariant
struct buf *getblk(dev_t dev, daddr_t blkno) {
    while (1) {
        struct buf *bp = hash_lookup(dev, blkno);
        if (bp != NULL) {
            if (bp->b_flags & B_BUSY) {          // Scenario 5: Hit, locked
                bp->b_flags |= B_WANTED;
                sleep(bp);                       // MUST re-check from top!
                continue;
            }
            bp->b_flags |= B_BUSY;               // Scenario 1: Hit, free
            remove_from_freelist(bp);
            return bp;
        }
        // Not in hash queue: inspect LRU free list
        if (freelist_empty()) {                  // Scenario 4: No free bufs
            sleep(&freelist_wanted);             // MUST re-check from top!
            continue;
        }
        bp = pop_freelist_head();
        if (bp->b_flags & B_DELWRI) {            // Scenario 3: Dirty block!
            async_write(bp);                     // Flush async, keep looping
            continue;
        }
        bp->b_flags = B_BUSY;                    // Scenario 2: Clean miss
        rehash(bp, dev, blkno);
        return bp;
    }
}`,
    followUpTrap:
      'In Scenario 3, when the asynchronous delayed-write completes, why does the disk interrupt handler insert that flushed buffer at the **HEAD** of the free list instead of the **TAIL**?',
    interviewerLooksFor: [
      'Dual data-structure architecture (hash queues for lookup + LRU free list for eviction).',
      'Clean enumeration of all 5 scenarios without confusing Scenario 3 (async flush + continue) vs Scenario 4/5 (`sleep` + retry).',
      'Fundamental cache-coherency invariant justifying the `while (1)` retry loop (no duplicate `(dev, blkno)` blocks!).',
      'Trap answer: The block was ALREADY the least-recently-used buffer (at the head of the LRU free list) before it had to be flushed—placing it at the tail would falsely treat it as freshly accessed, violating LRU policy!'
    ]
  },
  {
    id: 'iq-42',
    topicId: 'unix-linux-kernel',
    question:
      'Explain how Linux\'s intrusive doubly-linked list (`struct list_head`) and the `container_of(ptr, type, member)` macro work. Why does the Linux kernel reject traditional `void *data` linked list nodes?',
    difficulty: 'Medium',
    companies: ['Red Hat', 'Intel', 'NVIDIA', 'Qualcomm'],
    category: 'Coding / Kernel',
    answer:
      'A textbook linked list wraps data inside a node (`struct node { void *data; struct node *next, *prev; }`). The Linux kernel flips this inside-out using an **intrusive circular doubly-linked list**: every struct embeds `struct list_head { struct list_head *next, *prev; };` **directly inside itself**!\n\n' +
      '**How `container_of(ptr, type, member)` Recovers the Enclosing Struct**:\n' +
      '- Given a pointer `ptr` to the embedded `member` inside `type`, subtracting the compile-time constant byte offset `offsetof(type, member)` (using `(char *)` byte-granularity pointer arithmetic!) yields the exact base address of the enclosing struct.\n' +
      '- Linux\'s macro adds a compile-time `typeof` type-safety check so passing the wrong pointer type triggers an immediate compiler warning/error.\n\n' +
      '**Why the Kernel Prefers Intrusive Lists**:\n' +
      '1. **Zero Extra Heap Allocations**: Adding an existing `task_struct` or `inode` to a list requires **zero `kmalloc()` calls**—critical in OOM/interrupt paths where memory allocation can fail or sleep!\n' +
      '2. **Multi-List Membership**: One struct (like `struct task_struct`) can simultaneously belong to 5+ orthogonal lists (`tasks`, `children`, `sibling`, `wait_queue`) simply by embedding multiple `list_head` fields.\n' +
      '3. **Better CPU Cache Locality & $O(1)$ Removal**: No extra pointer chase through a wrapper node, and removing an element given only its pointer is $O(1)$ without searching from the head.',
    codeSnippet: `#include <stddef.h>

struct list_head {
    struct list_head *next, *prev;
};

// Compile-time type-checked recovery of enclosing struct from embedded member ptr
#define container_of(ptr, type, member) ({                      \\
    const typeof( ((type *)0)->member ) *__mptr = (ptr);        \\
    (type *)( (char *)__mptr - offsetof(type, member) );        \\
})

struct my_task {
    int pid;
    char name[16];
    struct list_head run_node;   // Embedded directly—no separate wrapper alloc!
};

// Safe iteration when deleting nodes during traversal:
// list_for_each_entry_safe(pos, tmp, &head, run_node) { list_del(&pos->run_node); }`,
    followUpTrap:
      'Why will using `list_for_each_entry()` instead of `list_for_each_entry_safe()` crash the kernel if you call `list_del()` + `kfree()` inside the loop body?',
    interviewerLooksFor: [
      'Exact byte-offset pointer subtraction formula `(type *)((char *)ptr - offsetof(type, member))` + `typeof` safety check.',
      'Core systems advantages: zero extra `kmalloc` on insert (never fails under OOM/IRQ), cache locality, multiple simultaneous list memberships.',
      'Understanding of circular sentinel head (eliminates `NULL` special cases on empty/head/tail inserts).',
      'Trap answer: `list_del()` poisons `pos->next` with `LIST_POISON1` (and `kfree()` frees `pos`), so the loop increment `pos = list_next_entry(pos)` immediately dereferences poisoned/freed memory—`*_safe` pre-caches `tmp = next` before executing the loop body!'
    ]
  },
  {
    id: 'iq-43',
    topicId: 'unix-linux-kernel',
    question:
      'A production Linux box is burning 75% `%sys` (kernel) CPU and request throughput dropped by 4x. Walk through your live kernel profiling methodology using `perf`, `ftrace`, and `eBPF`/`bpftrace` to pinpoint the exact kernel bottleneck safely.',
    difficulty: 'Medium',
    companies: ['Cloudflare', 'Meta', 'Red Hat', 'Google'],
    category: 'Scenario / Debugging',
    answer:
      'High `%sys` CPU means the bottleneck is inside kernel space (syscall storms, spinlock contention, page faults, or softirqs), NOT user business logic. Follow Brendan Gregg\'s **USE Method + Top-Down Kernel Profiling**:\n\n' +
      '1. **Coarse System Triage (5 seconds)**:\n' +
      '   - `mpstat -P ALL 1` (distinguish `%sys` vs `%soft` softirq vs `%irq` hardirq).\n' +
      '   - `vmstat 1` & `pidstat -w 1` (check voluntary vs involuntary context switches `cs` and interrupts `in`).\n' +
      '   - `perf stat -a sleep 5` (check IPC < 0.5 -> memory/lock stalls; branch-misses; dTLB misses).\n' +
      '2. **Pinpoint Hot Kernel Functions (`perf` Sampling — low ~1–2% overhead)**:\n' +
      '   - `perf top -g` or `perf record -F 99 -a -g -- sleep 15; perf report` -> generate a **Flame Graph**.\n' +
      '   - Example smoking guns:\n' +
      '     - `native_queued_spin_lock_slowpath` under `dput`/`d_lookup` -> VFS dentry lock contention.\n' +
      '     - `smp_call_function_many` -> TLB shootdown storm from `munmap()`.\n' +
      '     - `entry_SYSCALL_64` + `ksys_read` -> unbuffered 1-byte syscall storm.\n' +
      '3. **Deep Latency & Call-Graph Tracing (`ftrace` / `eBPF`)**:\n' +
      '   - Use **`ftrace`** (`trace-cmd record -p function_graph -g <func>`) to see exact microsecond call trees inside a targeted kernel subsystem (never trace `*` globally in prod!).\n' +
      '   - Use **`bpftrace` / BCC** (`offcputime`, `syscount`, `funclatency`) for zero-copy in-kernel histograms of syscall rates, lock wait latency, and off-CPU blocking stacks.',
    codeSnippet: `# 1. Low-overhead CPU call-graph profile across all cores (99 Hz avoids lockstep aliasing)
perf record -F 99 -a -g --call-graph dwarf -- sleep 15
perf report --stdio --no-children

# 2. bpftrace: count top syscalls per process in-kernel (tiny overhead)
bpftrace -e 'tracepoint:raw_syscalls:sys_enter { @[comm] = count(); }'

# 3. ftrace: measure latency of a specific kernel function via trace-cmd
trace-cmd record -p function_graph -g ext4_sync_file sleep 5 && trace-cmd report`,
    followUpTrap:
      'Why do engineers sample at **`99 Hz`** (`perf record -F 99`) instead of `100 Hz` or `1000 Hz`, and when does `perf` (on-CPU sampling) completely blind you to a latency bottleneck?',
    interviewerLooksFor: [
      'Structured triage separating `%sys`, `%soft`, context switches, and IPC before diving into call graphs.',
      'Exact `perf record -F 99 -a -g` flame-graph workflow and ability to recognize real kernel hotspots (`native_queued_spin_lock_slowpath`, `smp_call_function_many`).',
      'Knowing when to switch from `perf` sampling to `ftrace` (`function_graph`) and `eBPF`/`bpftrace` histograms.',
      'Trap answer: `99 Hz` avoids lockstep aliasing with 100 Hz/1000 Hz periodic kernel timer ticks; and CPU sampling ONLY sees **on-CPU** work—if threads are stalled waiting on locks/disk/network (off-CPU), you must use **`offcputime` (eBPF)** or `perf sched` instead!'
    ]
  },
  {
    id: 'iq-44',
    topicId: 'unix-linux-kernel',
    question:
      'Explain the difference between Zombie (`Z`), Orphan, and Uninterruptible Sleep (`D`) processes in Linux. Why does `kill -9` (SIGKILL) fail to remove BOTH a `Z`-state process and a `D`-state process?',
    difficulty: 'Hard',
    companies: ['Red Hat', 'Qualcomm', 'Intel', 'Amazon'],
    category: 'Conceptual',
    answer:
      '1. **Zombie Process (`Z` / `EXIT_ZOMBIE`)**:\n' +
      '   - The process has ALREADY terminated and freed its memory, open FDs, and address space—ONLY its tiny `task_struct` slot (PID + exit status + `rusage` stats) remains in the process table so its **parent** can collect it via `wait()`/`waitpid()`.\n' +
      '   - **Why `kill -9` fails**: You cannot kill what is already dead! A zombie will NEVER execute again to receive `SIGKILL`. You must fix/signal the **parent** (`SIGCHLD` or kill the parent so the zombie is reparented to PID 1 / `systemd`, which immediately reaps it!). If thousands of zombies accumulate, they exhaust the PID table (`pid_max`), blocking new `fork()` calls.\n\n' +
      '2. **Orphan Process**:\n' +
      '   - A *living* process whose parent exited before it did. The kernel immediately **reparents** it to the nearest subreaper (`PR_SET_CHILD_SUBREAPER`) or `PID 1` (`init`/`systemd`), which will cleanly `wait()` on it when it exits. Orphans are completely harmless.\n\n' +
      '3. **Uninterruptible Sleep (`D` / `TASK_UNINTERRUPTIBLE`)**:\n' +
      '   - A process blocked deep inside a kernel I/O or driver wait path (`wait_event()`, e.g., hard NFS mount, dead disk controller) where aborting mid-transaction could leave kernel data structures or DMA hardware corrupted.\n' +
      '   - **Why `kill -9` fails**: Pending signals (even `SIGKILL`!) are ONLY checked when returning to user space or waking from `TASK_INTERRUPTIBLE` (`S`) / `TASK_KILLABLE`. A `D`-state task ignores ALL signals until the kernel event completes (or the machine is rebooted / NFS server returns).',
    followUpTrap:
      'How does modern Linux reduce permanently unkillable `D`-state hangs on network filesystems like NFS without risking kernel corruption?',
    interviewerLooksFor: [
      'Exact resource distinction: Zombie holds ONLY `task_struct`/PID (already freed RAM/FDs) awaiting parent `wait()`.',
      'Exact reason `kill -9` fails on BOTH `Z` (already dead) and `D` (signals not delivered while in `TASK_UNINTERRUPTIBLE`).',
      'Correct remediation for zombies (reap/restart parent -> reparented to PID 1) vs orphans (harmlessly reparented).',
      'Trap answer: Linux introduced **`TASK_KILLABLE`** (`TASK_WAKEKILL | TASK_UNINTERRUPTIBLE`), which still ignores benign signals (`SIGINT`, `SIGTERM`, `SIGSTOP`) to avoid mid-syscall corruption, but wakes up and cleanly unwinds on fatal **`SIGKILL`**!'
    ]
  },

  // =========================================================================
  // TOPIC 12: LINUX DEVICE DRIVERS (4 questions)
  // =========================================================================
  {
    id: 'iq-45',
    topicId: 'linux-device-drivers',
    question:
      'Why does calling `mutex_lock()` or `kmalloc(..., GFP_KERNEL)` inside a Linux interrupt handler (ISR) crash the kernel with `BUG: scheduling while atomic`? Explain `spin_lock_irqsave()` and Top-Half vs Workqueue deferral.',
    difficulty: 'Medium',
    companies: ['NVIDIA', 'Qualcomm', 'Intel', 'Red Hat'],
    category: 'Coding / Kernel',
    answer:
      'A hardware ISR executes in **Interrupt (Atomic) Context**—it has NO backing process (`current` just points to whatever arbitrary user thread happened to be interrupted!) and increments the per-CPU `preempt_count` HARDIRQ bits (`in_interrupt() != 0`).\n\n' +
      '**Why Sleeping in an ISR Is Fatal**:\n' +
      '- `mutex_lock()` (if contended) and `kmalloc(sz, GFP_KERNEL)` (if direct memory reclaim is needed) call **`schedule()`** to put the caller to sleep.\n' +
      '- You CANNOT put an interrupt to sleep—there is no task context to reschedule later, AND putting the randomly interrupted `current` task to sleep would freeze an innocent process permanently! The kernel scheduler detects `preempt_count() != 0` and immediately panics/oopses with **`BUG: scheduling while atomic`**.\n' +
      '- Inside an ISR, use ONLY non-sleeping primitives: `kmalloc(..., GFP_ATOMIC)` and **spinlocks**.\n\n' +
      '**Why Process Context MUST Use `spin_lock_irqsave()` (Not Plain `spin_lock()`) When Sharing Data With an ISR**:\n' +
      '- If Process Context acquires `spin_lock(&dev->lock)` on CPU 0 with IRQs still enabled, and the hardware IRQ fires on **CPU 0**, the ISR runs on CPU 0 and spins forever waiting for `dev->lock`—which can NEVER be unlocked because the interrupted Process Context is stuck beneath the ISR on the exact same core (**single-CPU self-deadlock**)!\n' +
      '- `spin_lock_irqsave(&lock, flags)` saves and disables local CPU interrupts before taking the lock, eliminating the deadlock.\n\n' +
      '**Deferring Blocking Work**: If the hardware event requires sleeping (I2C/SPI bus reads, mutexes, `GFP_KERNEL`), the hardirq top-half only acknowledges hardware and schedules a **Workqueue (`schedule_work()`)** or **Threaded IRQ (`request_threaded_irq` returning `IRQ_WAKE_THREAD`)**, which runs in real **kernel thread (process) context** where sleeping is completely legal!',
    codeSnippet: `struct my_dev {
    spinlock_t lock;
    struct work_struct rx_work;
    u32 pending_status;
};

// HardIRQ Top Half (atomic context: CANNOT sleep!)
static irqreturn_t my_isr(int irq, void *dev_id) {
    struct my_dev *d = dev_id;
    unsigned long flags;
    u32 status = ioread32(d->regs + REG_STATUS);
    iowrite32(status, d->regs + REG_ACK);        // Ack device quickly

    spin_lock_irqsave(&d->lock, flags);          // Safe even if nested/re-entrant
    d->pending_status |= status;
    spin_unlock_irqrestore(&d->lock, flags);

    schedule_work(&d->rx_work);                  // Defer sleeping work to kworker!
    return IRQ_HANDLED;
}

// Workqueue Bottom Half (process context: mutex_lock / GFP_KERNEL allowed!)
static void my_work_fn(struct work_struct *w) {
    struct my_dev *d = container_of(w, struct my_dev, rx_work);
    // Safe to sleep, allocate GFP_KERNEL, acquire mutexes here!
}`,
    followUpTrap:
      'Why does the kernel provide BOTH `spin_lock_irq()` AND `spin_lock_irqsave()`—what catastrophic bug happens if a helper function calls `spin_lock_irq()` / `spin_unlock_irq()` when interrupts were ALREADY disabled by its caller?',
    interviewerLooksFor: [
      'Exact reason ISR cannot sleep (no backing `task_struct`, `preempt_count` atomic check -> `scheduling while atomic`).',
      'Proof of single-CPU self-deadlock if process context uses plain `spin_lock()` on a lock shared with an ISR.',
      'Correct Top-Half (`GFP_ATOMIC`, `spin_lock_irqsave`) -> Bottom-Half (`workqueue` / `request_threaded_irq`) deferral pattern.',
      'Trap answer: `spin_unlock_irq()` **unconditionally re-enables** local interrupts—breaking a caller that expected IRQs to stay disabled! `spin_lock_irqsave` / `spin_unlock_irqrestore` saves and restores the exact prior `RFLAGS`/IRQ state.'
    ]
  },
  {
    id: 'iq-46',
    topicId: 'linux-device-drivers',
    question:
      'Why must a Linux character driver NEVER directly dereference a `__user` pointer in `read()`/`write()`? Explain SMAP/PAN, `__ex_table` page-fault fixups, `copy_to_user()`, and safe `cdev_add()` initialization order.',
    difficulty: 'Medium',
    companies: ['Qualcomm', 'Red Hat', 'AMD', 'Intel'],
    category: 'Coding / Kernel',
    answer:
      'Directly executing `memcpy(kbuf, user_ptr, count)` in kernel space is both a **kernel crash hazard** and a **critical privilege-escalation vulnerability**:\n\n' +
      '1. **Unmapped / Swapped-Out User Pages**: User memory may be paged out or intentionally invalid (e.g., `NULL` or unmapped). A raw kernel dereference causes a kernel oops/panic. `copy_to_user()` / `copy_from_user()` register their copy instructions in the kernel\'s **exception fixup table (`__ex_table`)**: if a page fault cannot be resolved, the page-fault handler cleanly redirects execution to a fixup stub that returns `-EFAULT` instead of crashing the OS!\n' +
      '2. **Arbitrary Kernel Memory Read/Write Attack**: Without `access_ok()` range validation inside `copy_*_user()`, a malicious user could pass a **kernel-space address** (`0xffff...`) to `read()`, tricking the driver into overwriting kernel credentials or leaking kernel secrets!\n' +
      '3. **Hardware SMAP (x86) / PAN (ARM64)**: Modern CPUs actively **hardware-fault** any Ring 0/EL1 direct access to user pages! `copy_*_user()` brackets the transfer with privileged **`STAC`/`CLAC`** (x86) or `PAN` toggles to open the smallest possible hardware window.\n\n' +
      '**`cdev_add()` Lifecycle Rule**: Call `cdev_add()` as the **VERY LAST step** of `module_init()`—the instant `cdev_add()` returns, user space can immediately `open()` and `read()` your device concurrently! Initializing locks or allocating buffers *after* `cdev_add()` creates an instant NULL-deref race.',
    codeSnippet: `static ssize_t mychar_read(struct file *filp, char __user *ubuf,
                           size_t count, loff_t *ppos) {
    struct my_dev *dev = filp->private_data;
    ssize_t ret;

    if (mutex_lock_interruptible(&dev->mtx))
        return -ERESTARTSYS;

    if (*ppos >= dev->data_len) {
        ret = 0;                                 // Clean EOF
        goto out;
    }
    count = min(count, (size_t)(dev->data_len - *ppos));
    if (copy_to_user(ubuf, dev->kbuf + *ppos, count)) {
        ret = -EFAULT;                           // Bad user pointer!
        goto out;
    }
    *ppos += count;
    ret = count;
out:
    mutex_unlock(&dev->mtx);
    return ret;
}`,
    followUpTrap:
      'Why does `copy_to_user()` return the **number of bytes NOT copied** (positive integer) instead of `-EFAULT` directly, and why must a driver NEVER read the same `__user` field twice (TOCTOU)?',
    interviewerLooksFor: [
      'All three security/safety pillars: `access_ok()` kernel-address protection, `__ex_table` fault fixup, and SMAP/PAN hardware enforcement.',
      'Proper char driver `read()` semantics: bounds clamping, `*ppos` update, EOF (`0`), `mutex_lock_interruptible`, `-EFAULT`.',
      'Critical lifecycle rule: `cdev_add()` MUST come *after* all locks/buffers are initialized.',
      'Trap answer: Returning uncopied byte count supports partial transfers before a fault; reading a `__user` pointer twice (first to validate length, second to copy) lets a concurrent user thread mutate the value between reads (**double-fetch TOCTOU kernel exploit**)—always copy once into a private kernel variable first!'
    ]
  },
  {
    id: 'iq-47',
    topicId: 'linux-device-drivers',
    question:
      'Compare PIO, MMIO (`pci_iomap` on PCIe BARs), Coherent DMA (`dma_alloc_coherent`), and Streaming DMA (`dma_map_single`). Why must PCIe drivers use `readl()`/`writel()` and how does the IOMMU protect host RAM?',
    difficulty: 'Hard',
    companies: ['NVIDIA', 'Intel', 'AMD', 'Qualcomm'],
    category: 'Conceptual',
    answer:
      '- **PIO (Port I/O)**: Legacy x86 `inb`/`outb` instructions in a separate 64 KB I/O address space—slow, CPU-bound, absent on ARM.\n' +
      '- **MMIO (Memory-Mapped I/O on PCIe BARs)**: PCIe devices advertise register/VRAM windows via **Base Address Registers (BARs 0–5)** in PCI config space. The driver maps a BAR into non-cacheable kernel virtual space using `pci_iomap()` / `ioremap()`.\n' +
      '  - **Why `readl()`/`writel()` instead of `*ptr`**: Compilers optimize/merge/reorder raw volatile accesses, and CPUs reorder writes via write-combining buffers. `readl()`/`writel()` prevent compiler merging AND insert the required architecture I/O memory barriers (e.g., `dma_wmb()` before ringing a PCIe doorbell so descriptors hit RAM before the NIC reads them!).\n' +
      '- **Coherent (Consistent) DMA (`dma_alloc_coherent`)**: Allocates long-lived, cache-coherent memory (e.g., NIC/NVMe **descriptor rings**) where CPU and device see each other\'s writes immediately without explicit cache flushes—more expensive per access on non-coherent ARM SoCs.\n' +
      '- **Streaming DMA (`dma_map_single` / `dma_map_sg`)**: Maps existing cacheable kernel buffers (e.g., `sk_buff` packet data) for one-shot directional transfers (`DMA_TO_DEVICE` / `DMA_FROM_DEVICE`), performing explicit cache clean/invalidate on map/unmap for maximum throughput.\n\n' +
      '**IOMMU (Intel VT-d / AMD-Vi / ARM SMMU)**: Sits between PCIe/DMA devices and RAM, translating device I/O Virtual Addresses (**IOVAs**) to physical frames via per-device page tables—isolating buggy/malicious peripherals (and VM passthrough VFIO GPUs!) from overwriting arbitrary host kernel memory, AND making scattered physical pages appear contiguous to legacy DMA engines.',
    followUpTrap:
      'On PCIe, writes to MMIO registers are **posted** (buffered asynchronously in PCIe bridges). If your driver executes `writel(IRQ_DISABLE, reg)` right before freeing an interrupt handler, how do you guarantee the write actually reached the silicon?',
    interviewerLooksFor: [
      'Clear distinction between PCIe BAR MMIO (`pci_iomap` + `readl`/`writel`) vs Coherent DMA (rings) vs Streaming DMA (payloads).',
      'Why `dma_wmb()` + `writel()` are critical before ringing a hardware doorbell register.',
      'Dual role of IOMMU/SMMU: security isolation (preventing rogue DMA / enabling safe VFIO) + scatter-gather IOVA contiguity.',
      'Trap answer: Issue a **dummy `readl()`** from the same BAR right after `writel()`! PCIe ordering rules forbid a non-posted Read from bypassing any prior posted Write on the same bus—forcing the write all the way to the device silicon before `readl()` returns.'
    ]
  },
  {
    id: 'iq-48',
    topicId: 'linux-device-drivers',
    question:
      'Trace a 10 Gbps / 10M pps packet through a Linux NIC driver. Explain Receive Livelock, how NAPI hybrid interrupt-polling eliminates it, and how `sk_buff` achieves zero-copy header push/pull across network layers.',
    difficulty: 'Hard',
    companies: ['Cloudflare', 'Cisco', 'NVIDIA', 'Red Hat'],
    category: 'System Design',
    answer:
      '**The Receive Livelock Problem**:\n' +
      'Under a 10M pps packet flood, raising one hardware IRQ per packet means an interrupt every **100 nanoseconds**! The CPU spends 100% of its cycles saving/restoring interrupt frames in hardirq top-halves, completely starving user-space applications and softirqs—so **actual delivered throughput drops to ZERO**!\n\n' +
      '**How NAPI (New API) Solves Receive Livelock**:\n' +
      '1. NIC DMAs incoming packet into a pre-allocated **RX Ring Buffer** and fires **ONE** MSI-X interrupt.\n' +
      '2. Driver\'s hardirq does **NOT** process the packet—it **masks (disables) NIC RX interrupts**, schedules the NAPI instance via `napi_schedule()` (raising `NET_RX_SOFTIRQ`), and exits immediately.\n' +
      '3. `net_rx_action` softirq invokes the driver\'s `poll(napi, budget)` function (default `budget = 64` packets per round-robin turn across devices).\n' +
      '4. Under heavy load, NAPI stays in **pure interrupt-free polling mode** (zero IRQ overhead!) and throttles fairly via `budget` (falling back to `ksoftirqd` if softirq time exceeds 2 ms so user space never starves). Only when the RX ring drains (`work_done < budget`) does the driver call `napi_complete_done()` and **re-enable NIC interrupts**.\n\n' +
      '**Zero-Copy `struct sk_buff` Framing**:\n' +
      'An `sk_buff` pre-allocates extra **headroom** and **tailroom** around packet payload using 4 pointers: `head <= data <= tail <= end`:\n' +
      '- **RX path (decapsulation)**: Ethernet -> IP -> TCP simply advance `data` forward via **`skb_pull(skb, hdr_len)`** ($O(1)$ pointer arithmetic, zero `memcpy`!).\n' +
      '- **TX path (encapsulation)**: TCP -> IP -> Ethernet simply move `data` backward into reserved headroom via **`skb_push(skb, hdr_len)`** and write headers in place!',
    codeSnippet: `// NAPI driver poll loop skeleton (hybrid interrupt -> polled budget)
static int mynic_napi_poll(struct napi_struct *napi, int budget) {
    int rx_done = 0;
    while (rx_done < budget && rx_ring_has_packet(napi)) {
        struct sk_buff *skb = build_skb_from_rx_ring(napi);
        napi_gro_receive(napi, skb);             // Coalesce TCP segments (GRO)
        rx_done++;
    }
    if (rx_done < budget) {                      // Ring drained: back to IRQ mode!
        if (napi_complete_done(napi, rx_done))
            mynic_enable_rx_irq(napi);
    }
    return rx_done;                              // If == budget, stay polling!
}`,
    followUpTrap:
      'Between checking `rx_done < budget` (ring empty) and calling `mynic_enable_rx_irq()`, what if a brand-new packet arrives in that tiny 50-nanosecond window? How do real NIC drivers avoid missing it forever?',
    interviewerLooksFor: [
      'Clear explanation of Receive Livelock (100% hardirq saturation -> 0% effective throughput).',
      'Exact NAPI state transition (1 IRQ -> mask RX IRQ -> `napi_schedule()` -> polled `budget=64` loop -> `napi_complete_done()` -> re-enable IRQ).',
      '`sk_buff` 4-pointer layout (`head/data/tail/end`) enabling $O(1)$ `skb_push`/`skb_pull` without copying payloads.',
      'Trap answer: Classic **missed-wakeup race**! After re-enabling RX interrupts, the driver performs a memory barrier and **re-checks the RX ring descriptor** once; if a new packet slipped in during the window, it immediately calls `napi_reschedule()`!'
    ]
  }
];

export const COLLEGE_EXAM_QUESTIONS: CollegeExamQuestion[] = [
  // =========================================================================
  // TOPIC 1: OS OVERVIEW & INTERRUPTS (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-01',
    topicId: 'os-overview-interrupts',
    question:
      'Explain the Interrupt Vector Table (IVT), interrupt priority masking, and nested interrupt execution. Trace the complete CPU, kernel stack, and control-flow timeline when a user program is interrupted at t = 10 ms by a Disk IRQ (Priority 2, duration 6 ms), and during the Disk ISR at t = 12 ms a higher-priority Timer IRQ (Priority 5, duration 3 ms) arrives, followed at t = 13 ms by a lower-priority Printer IRQ (Priority 1, duration 4 ms).',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Interrupt Vector Table (IVT) & Hardware Dispatch\n' +
      '- The **IVT** (or **IDT** on x86-64) is a fixed kernel-memory array indexed by the 8-bit interrupt vector number ($0\\text{–}255$) sent by the Interrupt Controller (PIC/APIC/GIC). Each entry holds the starting address of the corresponding **Interrupt Service Routine (ISR)** plus privilege/gate descriptors.\n' +
      '- When an unmasked IRQ arrives, hardware finishes the current instruction, switches from User Mode (Ring 3) to Kernel Mode (Ring 0), switches to the kernel stack, pushes `SS`, `RSP`, `PSW/RFLAGS`, `CS`, and `PC/RIP`, indexes `IVT[vec]`, and sets the current priority mask to the accepted IRQ\'s priority level.\n\n' +
      '### 2. Step-by-Step Nested Interrupt Timeline\n' +
      'Assuming strictly higher priority preempts current ISR (Priority 5 > Priority 2 > Priority 1 > User 0):\n' +
      '- **t = 0 -> 10 ms**: User Program executes (Priority 0).\n' +
      '- **t = 10 ms (Disk IRQ, Prio 2 arrives)**:\n' +
      '  - CPU saves `(PC_user, PSW_user)` onto Kernel Stack, masks priorities $\\le 2$, jumps via `IVT[disk]` to **Disk ISR**.\n' +
      '- **t = 10 -> 12 ms**: Disk ISR executes its first **2 ms** (4 ms remaining).\n' +
      '- **t = 12 ms (Timer IRQ, Prio 5 arrives)**:\n' +
      '  - Since $5 > 2$, Timer IRQ **preempts** Disk ISR! CPU pushes `(PC_disk, PSW_disk)` onto the Kernel Stack **above** the user frame, raises priority mask to $5$, and jumps via `IVT[timer]` to **Timer ISR**.\n' +
      '- **t = 13 ms (Printer IRQ, Prio 1 arrives)**:\n' +
      '  - Since $1 < 5$, Printer IRQ is **masked (held pending)** in the interrupt controller\'s IRR (Interrupt Request Register). Timer ISR continues uninterrupted!\n' +
      '- **t = 15 ms (Timer ISR finishes after 3 ms)**:\n' +
      '  - Timer ISR sends EOI and executes `IRET`, popping `(PC_disk, PSW_disk)` and restoring priority mask back to `2`.\n' +
      '  - Printer IRQ (Prio 1) is STILL $< 2$, so it remains pending while **Disk ISR resumes**!\n' +
      '- **t = 15 -> 19 ms**: Disk ISR completes its remaining **4 ms** ($2 + 4 = 6\\text{ ms}$ total).\n' +
      '- **t = 19 ms (Disk ISR finishes)**:\n' +
      '  - Disk ISR executes `IRET`, lowering priority mask to `0` (User). Before the next user instruction executes, the controller immediately delivers pending **Printer IRQ (Prio 1)**!\n' +
      '- **t = 19 -> 23 ms**: Printer ISR executes its **4 ms** and executes `IRET`, restoring `(PC_user, PSW_user)` and returning to Ring 3 at **t = 23 ms**.\n\n' +
      '### 3. Kernel Stack Growth (Peak at t = 12–15 ms, LIFO Unwind)\n' +
      '`[ Bottom: User Context (PC_user, PSW_user) ] -> [ Top: Disk ISR Context (PC_disk, PSW_disk) ]`\n' +
      '(Total interrupt time = $6 + 3 + 4 = 13\\text{ ms}$; User resumes at $10 + 13 = 23\\text{ ms}$.)',
    markingRubric: [
      '[2M] Accurate explanation of IVT/IDT indexing, privilege switch, and hardware PC/PSW save',
      '[3M] Exact timeline trace showing Timer (5) preempting Disk (2) and Printer (1) staying pending until t = 19 ms',
      '[2M] Correct Kernel Stack LIFO nesting & IRET restoration sequence',
      '[1M] Correct completion timestamps (Timer: 15 ms, Disk: 19 ms, Printer/Resume: 23 ms)'
    ],
    sourceNote: 'EXAM Mid-Sem Core — Silberschatz Ch. 1 & Stallings Ch. 1'
  },
  {
    id: 'ceq-02',
    topicId: 'os-overview-interrupts',
    question:
      'A 2 GHz CPU (0.5 ns/cycle) executes a `read()` system call with the following per-call overhead: dual-mode trap + return = 180 cycles, register save/restore = 120 cycles, KPTI page-table switch + TLB penalty = 400 cycles, and kernel VFS dispatch = 500 cycles, PLUS a data-copy cost of 0.5 cycles per byte copied. Compute:\n(a) Total time (in microseconds and seconds) to read a 4 MiB (4,194,304 bytes) file using 1-byte unbuffered `read()` syscalls.\n(b) Total time to read the same 4 MiB file using 4 KiB (4,096-byte) buffered `read()` syscalls.\n(c) The exact speedup ratio achieved by 4 KiB buffering and why `stdio` (`fread`) uses user-space buffers.',
    examType: 'Mid-Sem',
    marks: 6,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '### Step 1: Per-Syscall Fixed Cost & Total Data Copy Cycles\n' +
      '- Fixed overhead per `read()` syscall:\n' +
      '  $$C_{\\text{fixed}} = 180 + 120 + 400 + 500 = 1,200\\text{ cycles/syscall}$$\n' +
      '- Total file size: $S = 4\\text{ MiB} = 4 \\times 1,048,576 = 4,194,304\\text{ bytes}$.\n' +
      '- Total data-copy cycles (identical in both cases):\n' +
      '  $$C_{\\text{copy}} = 4,194,304 \\times 0.5 = 2,097,152\\text{ cycles}$$\n' +
      '- Clock period: $1\\text{ cycle} = \\frac{1}{2 \\times 10^9\\text{ Hz}} = 0.5\\text{ ns}$.\n\n' +
      '### (a) Unbuffered 1-Byte `read()` Syscalls\n' +
      '- Number of syscalls: $N_1 = 4,194,304$.\n' +
      '- Syscall overhead cycles: $4,194,304 \\times 1,200 = 5,033,164,800\\text{ cycles}$.\n' +
      '- Total cycles: $C_1 = 5,033,164,800 + 2,097,152 = 5,035,261,952\\text{ cycles}$.\n' +
      '- Total time:\n' +
      '  $$T_1 = 5,035,261,952 \\times 0.5\\text{ ns} = 2,517,630,976\\text{ ns} = \\mathbf{2,517,630.98\\ \\mu s \\approx 2.518\\ s}$$\n\n' +
      '### (b) Buffered 4 KiB (`4096`-Byte) `read()` Syscalls\n' +
      '- Number of syscalls: $N_2 = \\frac{4,194,304}{4,096} = 1,024$.\n' +
      '- Syscall overhead cycles: $1,024 \\times 1,200 = 1,228,800\\text{ cycles}$.\n' +
      '- Total cycles: $C_2 = 1,228,800 + 2,097,152 = 3,325,952\\text{ cycles}$.\n' +
      '- Total time:\n' +
      '  $$T_2 = 3,325,952 \\times 0.5\\text{ ns} = 1,662,976\\text{ ns} = \\mathbf{1,662.98\\ \\mu s \\approx 1.663\\ ms}$$\n\n' +
      '### (c) Speedup Ratio & Engineering Takeaway\n' +
      '$$\\text{Speedup} = \\frac{T_1}{T_2} = \\frac{5,035,261,952}{3,325,952} = \\frac{307,328}{203} \\approx \\mathbf{1,513.93\\times}$$\n' +
      '- In Case (a), **99.96%** of CPU time is wasted crossing the Ring 3 <-> Ring 0 boundary rather than moving data! Libraries like `glibc` `stdio` (`fread`/`fgetc`) fetch 4–8 KiB chunks in one `read()` syscall and serve byte-level requests purely in Ring 3 to amortize syscall overhead by >1,500x.',
    markingRubric: [
      '[1M] Correct fixed per-syscall cost (1,200 cycles) and copy cycles (2,097,152 cycles)',
      '[2M] Accurate Case (a) calculation: 5,035,261,952 cycles -> 2,517,630.98 us (2.518 s)',
      '[2M] Accurate Case (b) calculation: 1,024 syscalls -> 3,325,952 cycles -> 1,662.98 us (1.663 ms)',
      '[1M] Exact speedup (~1,513.93x) and user-space buffering justification'
    ],
    sourceNote: 'EXAM Mid-Sem Numerical — Syscall & Dual-Mode Overhead'
  },
  {
    id: 'ceq-03',
    topicId: 'os-overview-interrupts',
    question:
      'Compare Monolithic Kernel, Microkernel, and Hybrid Kernel OS architectures across IPC overhead, fault isolation, Trusted Computing Base (TCB) size, and extensibility. Additionally, justify why dual-mode hardware protection must classify (i) disabling interrupts, (ii) modifying the page-table base register (`CR3`), and (iii) setting hardware timer registers as privileged instructions.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. OS Architecture Comparison\n' +
      '| Dimension | Monolithic (Linux, FreeBSD) | Microkernel (L4, seL4, Minix 3, QNX) | Hybrid (Windows NT, macOS/iOS XNU) |\n' +
      '|---|---|---|---|\n' +
      '| **In Kernel Space (Ring 0)** | Scheduler, VMM, VFS, TCP/IP stack, all device drivers | ONLY IPC, basic scheduling, low-level address-space/IRQ dispatch | Core kernel + performance-critical drivers/FS; some subsystems in user servers |\n' +
      '| **Service Call Cost** | Ultra-fast direct function call inside Ring 0 (~ns) | Multiple context switches + user<->kernel IPC message copies | Low for in-kernel paths; moderate for user-mode subsystems |\n' +
      '| **Fault Isolation** | Weak: a null-pointer deref in a Wi-Fi driver panics the entire OS | Strong: crashed FS/driver server restarts cleanly in user space without panicking kernel | Moderate: kernel driver bugs still BSOD/panic, user services isolate cleanly |\n' +
      '| **TCB Size & Verification** | Huge (~30M+ LOC in Linux); impossible to formally prove bug-free | Tiny (~10K LOC in seL4); amenable to mathematical formal verification | Large (~millions of LOC) |\n' +
      '| **Extensibility** | Loadable Kernel Modules (LKMs `.ko`) dynamically linked into Ring 0 | Launch new user-space server processes dynamically | Modular kernel extensions + user-mode driver frameworks (UMDF) |\n\n' +
      '### 2. Why These 3 Instructions Must Be Privileged (Ring 0 Only)\n' +
      '1. **Disabling Interrupts (`cli`)**: If a user program could disable hardware interrupts, it could suppress the periodic **preemptive timer interrupt**, enter an infinite loop `while(1);`, and permanently hijack the CPU—breaking multiprogramming and responsiveness.\n' +
      '2. **Loading Page-Table Base Register (`mov cr3, rax`)**: Allowing Ring 3 code to modify `CR3` (or PTEs) would let a malicious process point its page tables to physical RAM belonging to the kernel or another user\'s process—completely destroying **memory isolation** and security.\n' +
      '3. **Programming the Hardware Timer**: Letting user code increase/disable the timer reload register would allow it to stretch its time slice indefinitely or starve other processes, violating OS scheduling fairness and real-time guarantees.',
    markingRubric: [
      '[4M] Structured comparison of Monolithic, Microkernel, and Hybrid architectures across all 4 criteria with real examples',
      '[1M] Proof of why disabling interrupts (`cli`) breaks preemptive control',
      '[1.5M] Proof of why modifying `CR3`/page tables breaks memory protection',
      '[1.5M] Proof of why setting timer registers breaks fair time-sharing and accounting'
    ],
    sourceNote: 'EXAM Mid-Sem — Silberschatz Ch. 2'
  },
  {
    id: 'ceq-04',
    topicId: 'os-overview-interrupts',
    question:
      '(a) Classify each event as an Asynchronous Interrupt, Trap, Fault, or Abort, and specify whether the saved Program Counter (PC) points to the **current** or **next** instruction: (1) Hardware timer tick, (2) `syscall` / `int 0x80`, (3) Page fault on a swapped-out page, (4) Uncorrectable ECC RAM parity error.\n(b) A DMA controller transfers 64 KiB (65,536 bytes) from disk to RAM over a 32-bit (4-byte) memory bus where each bus transfer takes 50 ns. If the entire transfer completes within 10 ms, calculate the percentage of CPU memory-bus time stolen via DMA cycle stealing.',
    examType: 'Quiz / Viva',
    marks: 5,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### (a) Exception & Interrupt Classification\n' +
      '| Event | Class | Sync / Async | Saved PC Target & Reason |\n' +
      '|---|---|---|---|\n' +
      '| 1. Hardware timer tick | **External Interrupt** | Asynchronous | **Next** instruction (current instruction finished cleanly before sampling IRQ pin) |\n' +
      '| 2. `syscall` / `int 0x80` | **Trap** | Synchronous (intentional) | **Next** instruction (after OS finishes syscall, execution resumes after the trap) |\n' +
      '| 3. Page fault (`#PF`) | **Fault** | Synchronous (recoverable) | **Current** faulting instruction (once OS loads the page into RAM, the CPU MUST **re-execute** the exact faulting memory instruction!) |\n' +
      '| 4. Uncorrectable ECC error | **Abort** | Hardware critical | **Unreliable / Non-recoverable** (OS terminates affected process or triggers kernel Machine Check panic) |\n\n' +
      '### (b) DMA Cycle-Stealing Overhead Calculation\n' +
      '- Total bytes transferred = $64\\text{ KiB} = 65,536\\text{ bytes}$.\n' +
      '- Bytes per 32-bit bus transfer = $4\\text{ bytes}$.\n' +
      '- Number of stolen memory-bus cycles:\n' +
      '  $$N_{\\text{bus}} = \\frac{65,536}{4} = 16,384\\text{ transfers}$$\n' +
      '- Total bus time consumed by DMA:\n' +
      '  $$T_{\\text{DMA}} = 16,384 \\times 50\\text{ ns} = 819,200\\text{ ns} = 819.2\\ \\mu\\text{s} = 0.8192\\text{ ms}$$\n' +
      '- Percentage of the 10 ms window stolen from the CPU memory bus:\n' +
      '  $$\\text{Overhead} = \\frac{0.8192\\text{ ms}}{10\\text{ ms}} \\times 100\\% = \\mathbf{8.192\\%}$$\n' +
      '- Meanwhile, the CPU executes freely from its L1/L2 caches during the remaining >91.8% of the 10 ms window—and only receives **1 single completion interrupt** at the end instead of 16,384 programmed-I/O interrupts!',
    markingRubric: [
      '[2M] Exact classification (Interrupt/Trap/Fault/Abort) and sync/async property for all 4 events',
      '[1M] Correct saved-PC distinction (specifically **current** instruction for Page Fault re-execution vs **next** for Trap/IRQ)',
      '[2M] Exact DMA cycle-stealing math: 16,384 transfers -> 0.8192 ms -> 8.192%'
    ],
    sourceNote: 'EXAM Quiz / Viva — Hardware Interrupts & DMA'
  },

  // =========================================================================
  // TOPIC 2: THREADS & CONCURRENCY (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-05',
    topicId: 'threads-concurrency',
    question:
      'Compare Many-to-One (User-Level Threads), One-to-One (Kernel-Level Threads), and Many-to-Many (M:N) threading models. Explain in detail how **Scheduler Activations** (Light-Weight Processes + Kernel Upcalls) resolve the blocking-syscall problem in M:N threading.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Threading Model Comparison\n' +
      '| Criterion | Many-to-One (Pure ULT) | One-to-One (KLT: Linux NPTL, Win32) | Many-to-Many (M:N: Go G-M-P, Solaris Legacy) |\n' +
      '|---|---|---|---|\n' +
      '| **Thread Switch Cost** | Very fast (pure user-space register save, no Ring 0 trap) | Moderate (kernel trap + scheduler dispatch) | Fast for user-level switches; kernel involved only on block/preempt |\n' +
      '| **True Multicore Parallelism** | **No** (kernel sees 1 task -> max 1 core) | **Yes** (each KLT scheduled independently across cores) | **Yes** (up to $N$ cores in parallel) |\n' +
      '| **Blocking Syscall Effect** | **Fatal**: 1 thread calling `read()` blocks the ENTIRE process! | Only the calling thread blocks; siblings keep running | Only the underlying KLT/LWP blocks; user runtime multiplexes other ULTs |\n' +
      '| **Scalability (100K+ threads)** | Excellent (tiny KB stacks) | Limited (kernel stacks + `task_struct` overhead) | Excellent (millions of goroutines on $N$ OS threads) |\n\n' +
      '### 2. Scheduler Activations (Anderson et al.)\n' +
      'In naive M:N systems, the user-level thread library doesn\'t know when the kernel blocks one of its kernel threads (LWPs) on I/O or page faults, leaving CPU cores idle even when runnable ULTs sit in user queues.\n' +
      '**Mechanism**:\n' +
      '1. The kernel provides the application with a set of virtual processors called **LWPs (Light-Weight Processes)** (typically 1 per CPU core).\n' +
      '2. The kernel communicates scheduling events directly to the user-level thread library via **Upcalls** (callbacks registered by the user runtime):\n' +
      '   - **`BLOCKED` Upcall**: When ULT $T_1$ running on LWP $L_1$ blocks in the kernel (e.g., disk `read()`), the kernel allocates a **fresh LWP $L_2$** and invokes the user runtime\'s upcall handler passing $T_1$\'s saved state. The user scheduler marks $T_1$ blocked and immediately dispatches another ready ULT $T_2$ on $L_2$—zero core idle time!\n' +
      '   - **`UNBLOCKED` Upcall**: When $T_1$\'s I/O finishes, the kernel notifies the user scheduler via another upcall so $T_1$ is moved back to the user ready queue (and extra LWPs are reclaimed).\n' +
      '   - **`PREEMPTED` Upcall**: Notifies the user runtime when a hardware core is reclaimed by the OS so it can reschedule high-priority ULTs accurately.',
    markingRubric: [
      '[3M] Complete comparison of Many-to-One, One-to-One, and M:N across switching, multicore, blocking I/O, and scalability',
      '[2M] Clear identification of the M:N kernel-user visibility gap (blocking syscall idling LWPs)',
      '[3M] Accurate trace of Scheduler Activations: LWP virtual processors + `BLOCKED` (fresh LWP), `UNBLOCKED`, and `PREEMPTED` upcalls'
    ],
    sourceNote: 'EXAM Mid-Sem — Silberschatz Ch. 4'
  },
  {
    id: 'ceq-06',
    topicId: 'threads-concurrency',
    question:
      'Trace the following POSIX C program carefully. Assuming all `fork()` and `pthread_create()` calls succeed and `stdout` is line-buffered, determine: (a) total number of processes and threads created, (b) the exact values of `g`, `*h`, and `s` printed by every `printf()`, and (c) what changes if `worker` calls `exit(0)` instead of `pthread_exit(NULL)`.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### Program Under Analysis\n' +
      '```c\n' +
      'int g = 10;                           // Global (.data)\n' +
      'int *h;                               // Heap pointer\n' +
      '\n' +
      'void *worker(void *arg) {\n' +
      '    int *s_ptr = (int *)arg;\n' +
      '    g += 5;\n' +
      '    *h += 20;\n' +
      '    *s_ptr += 1;\n' +
      '    pthread_exit(NULL);\n' +
      '}\n' +
      '\n' +
      'int main(void) {\n' +
      '    int s = 1;                        // Local stack variable\n' +
      '    h = malloc(sizeof(int)); *h = 100;\n' +
      '    pthread_t tid;\n' +
      '    pthread_create(&tid, NULL, worker, &s);\n' +
      '    pthread_join(tid, NULL);          // Barrier 1: worker completes!\n' +
      '    printf("P1: g=%d *h=%d s=%d\\n", g, *h, s);\n' +
      '\n' +
      '    if (fork() == 0) {\n' +
      '        g += 100; *h += 200; s += 50;\n' +
      '        printf("C1: g=%d *h=%d s=%d\\n", g, *h, s);\n' +
      '        _exit(0);\n' +
      '    }\n' +
      '    wait(NULL);                       // Barrier 2: child completes!\n' +
      '    printf("P2: g=%d *h=%d s=%d\\n", g, *h, s);\n' +
      '    return 0;\n' +
      '}\n' +
      '```\n\n' +
      '### (a) Process & Thread Counts\n' +
      '- **Total Processes**: **2** (Original parent process `P` + forked child process `C`).\n' +
      '- **Total Threads**: **3** execution threads total over the program\'s lifetime: `P`\'s main thread, `P`\'s `worker` thread (which exits before `fork()`), and `C`\'s single main thread.\n\n' +
      '### (b) Exact Deterministic Output Trace\n' +
      '1. **Inside `worker` (shares address space with `main`!)**:\n' +
      '   - Threads share `.data` (`g`), the heap (`*h`), AND even share virtual memory visibility of `main`\'s stack frame via pointer `&s`!\n' +
      '   - After `pthread_join()`: `g = 10 + 5 = 15`, `*h = 100 + 20 = 120`, `s = 1 + 1 = 2`.\n' +
      '   - **Line 1**: `P1: g=15 *h=120 s=2`\n' +
      '2. **Inside forked Child `C` (isolated Copy-on-Write address space!)**:\n' +
      '   - Child inherits `(15, 120, 2)` and mutates its own private copies (CoW faults allocate fresh physical pages for `C`).\n' +
      '   - `g = 15 + 100 = 115`, `*h = 120 + 200 = 320`, `s = 2 + 50 = 52`.\n' +
      '   - **Line 2**: `C1: g=115 *h=320 s=52`\n' +
      '3. **Back in Parent `P` after `wait(NULL)`**:\n' +
      '   - Child\'s mutations NEVER affect parent\'s virtual address space.\n' +
      '   - **Line 3**: `P2: g=15 *h=120 s=2`\n\n' +
      '### (c) Replacing `pthread_exit(NULL)` With `exit(0)`\n' +
      '- `pthread_exit()` terminates **only the calling thread**, allowing `main` to wake from `pthread_join()`.\n' +
      '- `exit(0)` invokes `exit_group(0)` and immediately terminates the **ENTIRE process (ALL threads)**! Neither `P1`, `fork()`, `C1`, nor `P2` would ever execute—output is completely **empty**!',
    markingRubric: [
      '[1.5M] Correct counts: 2 processes, 3 threads total',
      '[2M] Exact `P1: g=15 *h=120 s=2` explaining shared global, heap, and pointer-reachable stack in `pthread`',
      '[2.5M] Exact `C1: g=115 *h=320 s=52` and `P2: g=15 *h=120 s=2` explaining Copy-on-Write process isolation',
      '[2M] Accurate `exit(0)` vs `pthread_exit()` distinction (process-wide `exit_group` -> zero lines printed)'
    ],
    sourceNote: 'EXAM Mid-Sem Code Trace — Threads vs Fork Semantics'
  },
  {
    id: 'ceq-07',
    topicId: 'threads-concurrency',
    question:
      'A compute workload has a 20% strictly serial fraction ($s = 0.20$) and an 80% parallelizable fraction ($p = 0.80$), with baseline serial runtime $T_1 = 1.0$.\n(a) Using Amdahl\'s Law, calculate the ideal speedup on $N = 4$, $N = 16$, and $N \\to \\infty$ cores.\n(b) Suppose spawning $N$ threads adds a linear synchronization + context-switch overhead of $0.01(N - 1)$ to execution time: $T(N) = s + \\frac{p}{N} + 0.01(N - 1)$. Compute effective speedup for $N = 4, 8, 16$ and derive the **exact optimal integer thread count $N^*$** that maximizes speedup.',
    examType: 'End-Sem',
    marks: 6,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '### (a) Ideal Amdahl\'s Law Speedup\n' +
      '$$S(N) = \\frac{1}{s + \\frac{1 - s}{N}} = \\frac{1}{0.20 + \\frac{0.80}{N}}$$\n' +
      '- For **$N = 4$**: $S(4) = \\frac{1}{0.20 + 0.20} = \\frac{1}{0.40} = \\mathbf{2.50\\times}$.\n' +
      '- For **$N = 16$**: $S(16) = \\frac{1}{0.20 + 0.05} = \\frac{1}{0.25} = \\mathbf{4.00\\times}$.\n' +
      '- For **$N \\to \\infty$**: $S(\\infty) = \\frac{1}{0.20} = \\mathbf{5.00\\times}$ (hard asymptotic ceiling).\n\n' +
      '### (b) Effective Speedup With Synchronization Overhead\n' +
      'Simplify $T(N) = 0.20 + \\frac{0.80}{N} + 0.01N - 0.01 = 0.19 + \\frac{0.80}{N} + 0.01N$:\n' +
      '- **$N = 4$**: $T(4) = 0.19 + 0.20 + 0.04 = 0.43 \\implies S_{\\text{eff}}(4) = \\frac{1}{0.43} \\approx \\mathbf{2.326\\times}$.\n' +
      '- **$N = 8$**: $T(8) = 0.19 + 0.10 + 0.08 = 0.37 \\implies S_{\\text{eff}}(8) = \\frac{1}{0.37} \\approx \\mathbf{2.703\\times}$.\n' +
      '- **$N = 16$**: $T(16) = 0.19 + 0.05 + 0.16 = 0.40 \\implies S_{\\text{eff}}(16) = \\frac{1}{0.40} = \\mathbf{2.500\\times}$ (notice $N=16$ is now SLOWER than $N=8$!).\n\n' +
      '### Finding Optimal Integer Thread Count $N^*$\n' +
      'Minimize $T(N)$ by setting the first derivative to zero:\n' +
      '$$\\frac{dT}{dN} = -\\frac{0.80}{N^2} + 0.01 = 0 \\implies N^2 = \\frac{0.80}{0.01} = 80 \\implies N = \\sqrt{80} \\approx 8.944$$\n' +
      'Check adjacent integers ($N = 8$ and $N = 9$):\n' +
      '- $T(8) = 0.3700 \\implies S_{\\text{eff}}(8) \\approx 2.703\\times$.\n' +
      '- $T(9) = 0.19 + \\frac{0.80}{9} + 0.09 = 0.28 + 0.08889 = 0.36889 \\implies S_{\\text{eff}}(9) = \\frac{9}{3.32} \\approx \\mathbf{2.711\\times}$.\n' +
      '- $T(10) = 0.19 + 0.08 + 0.10 = 0.3700 \\implies S_{\\text{eff}}(10) \\approx 2.703\\times$.\n' +
      '- Therefore, the **optimal integer thread count is $N^* = 9$** (peak speedup **$2.711\\times$**)!',
    markingRubric: [
      '[2M] Exact Amdahl speedups: 2.50x (N=4), 4.00x (N=16), 5.00x (infinity)',
      '[2M] Accurate overhead-adjusted speedups: 2.326x (N=4), 2.703x (N=8), 2.500x (N=16)',
      '[2M] Calculus derivation N = sqrt(80) ~= 8.944 and integer comparison proving N* = 9 (2.711x)'
    ],
    sourceNote: 'EXAM End-Sem Numerical — Concurrency Scaling & Overhead'
  },
  {
    id: 'ceq-08',
    topicId: 'threads-concurrency',
    question:
      'Answer briefly with OS-level precision:\n(a) Why is **Deferred Cancellation** (`PTHREAD_CANCEL_DEFERRED`) strongly preferred over **Asynchronous Cancellation**?\n(b) How does POSIX route **synchronous** vs **asynchronous** signals in a multithreaded process, and what is the recommended pattern for handling `SIGTERM` cleanly?\n(c) How does the OS/compiler implement Thread-Local Storage (`__thread`) with $O(1)$ access?',
    examType: 'Quiz / Viva',
    marks: 5,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### (a) Deferred vs Asynchronous Thread Cancellation\n' +
      '- **Asynchronous cancellation** kills the target thread immediately at *any* machine instruction—even mid-`malloc()` or while holding a mutex—leaking memory and leaving mutexes permanently locked (deadlocking all surviving threads!).\n' +
      '- **Deferred cancellation** (POSIX default) sets a pending flag and only terminates the thread when it reaches a well-defined **cancellation point** (e.g., `read()`, `sleep()`, `pthread_cond_wait()`, `pthread_testcancel()`), allowing registered cleanup handlers (`pthread_cleanup_push`) to release locks and close FDs safely.\n\n' +
      '### (b) Signals in Multithreaded Processes\n' +
      '- **Synchronous signals** (e.g., `SIGSEGV`, `SIGFPE`, `SIGILL`) are caused by a specific thread\'s instruction and are delivered strictly to **that faulting thread**.\n' +
      '- **Asynchronous external signals** (e.g., `SIGTERM`, `SIGINT` sent to the PID) are delivered to **any ONE arbitrary thread** that does not currently have that signal blocked in its per-thread `sigmask`.\n' +
      '- **Best Practice**: Block `SIGTERM`/`SIGINT` in `main()` via `pthread_sigmask(SIG_BLOCK, ...)` *before* spawning worker threads (workers inherit the blocked mask), then dedicate ONE signal-handling thread calling synchronous **`sigwait()`** (or use `signalfd()`).\n\n' +
      '### (c) Thread-Local Storage (TLS) Implementation\n' +
      '- On x86-64 Linux, the kernel sets the per-thread segment base register **`%fs`** (`MSR_FS_BASE`, saved/restored on every context switch) to point to each thread\'s private Thread Control Block (TCB). Accessing a `__thread int x` compiles to a single $O(1)$ instruction (`mov %fs:-0x4, %eax`)—zero locks, zero hash-table lookups!',
    markingRubric: [
      '[2M] Clear explanation of async cancellation lock/resource-leak hazards vs deferred cancellation points & cleanup handlers',
      '[2M] Accurate sync vs async multithreaded signal routing + dedicated `sigwait()` / `pthread_sigmask` pattern',
      '[1M] Hardware TLS mechanism (`%fs` / `TPIDR_EL0` base register pointing to per-thread TCB)'
    ],
    sourceNote: 'EXAM Quiz / Viva — POSIX Threading Internals'
  },

  // =========================================================================
  // TOPIC 3: PROCESS SYNCHRONIZATION (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-09',
    topicId: 'process-synchronization',
    question:
      '(a) Write Peterson\'s 2-process critical-section algorithm for $P_0$ and $P_1$.\n(b) Formally prove that Peterson\'s algorithm satisfies all three critical-section requirements: **Mutual Exclusion**, **Progress**, and **Bounded Waiting** (assuming sequential consistency).\n(c) Prove via an explicit execution interleaving that **swapping** the two entry lines (`turn = j;` BEFORE `flag[i] = true;`) breaks Mutual Exclusion.',
    examType: 'Mid-Sem',
    marks: 10,
    questionStyle: 'Derivation / Proof',
    difficulty: 'Tough',
    solution:
      '### (a) Peterson\'s Algorithm (Process $P_i$, rival $P_j$ where $j = 1 - i$)\n' +
      'Shared state: `bool flag[2] = {false, false}; int turn = 0;`\n' +
      '```c\n' +
      'flag[i] = true;                  // Line 1: Announce intent to enter\n' +
      'turn = j;                        // Line 2: Politely yield priority to rival\n' +
      'while (flag[j] && turn == j) ;   // Line 3: Wait if rival wants in AND has priority\n' +
      '/* --- CRITICAL SECTION --- */\n' +
      'flag[i] = false;                 // Line 4: Release\n' +
      '```\n\n' +
      '### (b) Formal Proofs\n' +
      '1. **Mutual Exclusion (Proof by Contradiction)**:\n' +
      '   - Suppose BOTH $P_0$ and $P_1$ are simultaneously inside the Critical Section.\n' +
      '   - Then both executed Line 1, so `flag[0] == true` AND `flag[1] == true` before either exited Line 3.\n' +
      '   - Since `turn` is an atomic scalar holding either `0` or `1` (never both), one process wrote `turn` **last**. WLOG suppose $P_0$ wrote `turn = 1` *after* $P_1$ wrote `turn = 0`.\n' +
      '   - Then when $P_0$ subsequently evaluated Line 3 (`while (flag[1] && turn == 1)`), BOTH `flag[1] == true` (set before $P_1$ wrote `turn = 0`) AND `turn == 1` held! Thus $P_0$ **could NOT** have exited the `while` loop until $P_1$ exited CS and set `flag[1] = false` — **contradiction**! Hence Mutual Exclusion holds.\n\n' +
      '2. **Progress**:\n' +
      '   - If $P_j$ is not interested (`flag[j] == false`), $P_i$\'s `while` guard is immediately `false` and $P_i$ enters without delay.\n' +
      '   - If BOTH want to enter simultaneously (`flag[0] == flag[1] == true`), `turn` is deterministically either `0` (so $P_0$ enters) or `1` (so $P_1$ enters)—they cannot both spin forever, so selection finishes in finite steps.\n\n' +
      '3. **Bounded Waiting (Bound = at most 1 rival entry)**:\n' +
      '   - Suppose $P_i$ is waiting at Line 3 while $P_j$ is in CS. When $P_j$ exits CS, it sets `flag[j] = false`. Even if $P_j$ immediately loops around to re-enter, $P_j$ executes `flag[j] = true; turn = i;`! Now `turn == i`, so $P_j$ spins and $P_i$ is **guaranteed** to enter next—$P_i$ waits for **at most 1** entry by $P_j$.\n\n' +
      '### (c) Counterexample When Lines 1 & 2 Are Swapped (`turn = j;` then `flag[i] = true;`)\n' +
      '1. $P_0$ executes `turn = 1;` -> **context switch before `flag[0] = true;`!** (Currently `flag[0] == false`, `turn == 1`).\n' +
      '2. $P_1$ executes `turn = 0;`, `flag[1] = true;`, checks `while (flag[0] && turn == 0)`: since `flag[0]` is still **`false`**, $P_1$ **enters CS**!\n' +
      '3. Context switch back to $P_0$: $P_0$ executes `flag[0] = true;`, checks `while (flag[1] && turn == 1)`: since `turn` was overwritten to **`0`** by $P_1$, `turn == 1` is **`false`** -> $P_0$ **ALSO enters CS**!\n' +
      '4. **Both $P_0$ and $P_1$ are simultaneously inside the Critical Section — Mutual Exclusion VIOLATED!**',
    markingRubric: [
      '[2M] Exact Peterson\'s algorithm code with correct initialization',
      '[3M] Rigorous proof by contradiction of Mutual Exclusion using last-write to `turn`',
      '[2M] Rigorous proofs of Progress and Bounded Waiting (at most 1 turn)',
      '[3M] Complete step-by-step interleaving proving Mutual Exclusion fails when Lines 1 & 2 are swapped'
    ],
    sourceNote: 'EXAM Mid-Sem Core Proof — Silberschatz Ch. 6'
  },
  {
    id: 'ceq-10',
    topicId: 'process-synchronization',
    question:
      'Explain why the classic First Readers–Writers solution starves writers and the Second starves readers. Write a complete **Starvation-Free (Fair / Turnstile)** Readers–Writers solution using ONLY counting/binary semaphores, and trace the arrival sequence `R1 -> W1 -> R2` to prove `R2` cannot bypass waiting `W1`.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### 1. Why Classic Solutions Starve\n' +
      '- **First Readers–Writers (Reader-Preference)**: Once `read_count >= 1`, incoming readers bypass `rw_mutex` freely. A steady stream of overlapping readers keeps `read_count > 0` indefinitely—**starving waiting writers forever**.\n' +
      '- **Second Readers–Writers (Writer-Preference)**: Arriving writers jump ahead of queued readers, causing a stream of writers to **starve readers forever**.\n\n' +
      '### 2. Starvation-Free Turnstile Semaphore Solution (Assuming FIFO Semaphores)\n' +
      'Shared state:\n' +
      '- `semaphore turnstile = 1;` (FIFO queue gate blocking new arrivals behind any waiting writer)\n' +
      '- `semaphore rw_mutex = 1;` (exclusive resource lock shared by all concurrent readers OR 1 writer)\n' +
      '- `semaphore mutex = 1;` (protects `read_count`)\n' +
      '- `int read_count = 0;`\n\n' +
      '```c\n' +
      '/* --- WRITER --- */                   /* --- READER --- */\n' +
      'wait(turnstile);                       wait(turnstile);\n' +
      'wait(rw_mutex);                        signal(turnstile); // Release immediately!\n' +
      '/* === WRITE DATA === */               wait(mutex);\n' +
      'signal(turnstile);                     read_count++;\n' +
      'signal(rw_mutex);                      if (read_count == 1) wait(rw_mutex);\n' +
      '                                       signal(mutex);\n' +
      '                                       /* === READ DATA (CONCURRENT!) === */\n' +
      '                                       wait(mutex);\n' +
      '                                       read_count--;\n' +
      '                                       if (read_count == 0) signal(rw_mutex);\n' +
      '                                       signal(mutex);\n' +
      '```\n\n' +
      '### 3. Execution Trace: `R1 -> W1 -> R2`\n' +
      '1. **`R1` arrives**: Passes `turnstile` (`1->0->1`), increments `read_count` (`0->1`), acquires `rw_mutex` (`1->0`), and begins **reading**.\n' +
      '2. **`W1` arrives while `R1` is reading**: Acquires `turnstile` (`1->0`) and **holds it**! Then calls `wait(rw_mutex)` and **blocks** (because `R1` holds `rw_mutex`).\n' +
      '3. **`R2` arrives while `R1` is still reading and `W1` is waiting**: Calls `wait(turnstile)` -> **BLOCKS immediately** behind `W1` because `turnstile == 0`! `R2` CANNOT barge in alongside `R1`!\n' +
      '4. **`R1` finishes reading**: Decrements `read_count` (`1->0`) and calls `signal(rw_mutex)` -> wakes **`W1`**.\n' +
      '5. **`W1` writes exclusively**, then calls `signal(turnstile)` and `signal(rw_mutex)` -> wakes **`R2`** (and any subsequent queued readers in parallel!).\n' +
      '- **Result**: Multiple readers STILL run concurrently when no writer waits, yet **neither readers nor writers can ever starve**!',
    markingRubric: [
      '[2M] Accurate explanation of writer starvation (1st RW) and reader starvation (2nd RW)',
      '[4M] Correct Turnstile semaphore implementation (`turnstile`, `rw_mutex`, `mutex`, `read_count`) with zero deadlock',
      '[3M] Exact step-by-step `R1 -> W1 -> R2` trace proving `R2` blocks on `turnstile` until `W1` finishes',
      '[1M] Note on FIFO semaphore assumption & concurrent-reader preservation'
    ],
    sourceNote: 'EXAM End-Sem Classic — Downey Little Book of Semaphores / Silberschatz Ch. 7'
  },
  {
    id: 'ceq-11',
    topicId: 'process-synchronization',
    question:
      '(a) Write a deadlock-free **Monitor** solution to the Dining Philosophers problem (`pickup(i)`, `putdown(i)`, `test(i)`). Explain whether starvation is still possible and how to prevent it.\n(b) Write the complete **Sleeping Barber** solution using semaphores (`customers`, `barbers`, `mutex`, `waiting`, `CHAIRS`) and trace the exact deadlock that occurs if the customer swaps `signal(customers)` and `wait(barbers)`.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Code / Trace',
    difficulty: 'Challenge+',
    solution:
      '### (a) Deadlock-Free Dining Philosophers Monitor\n' +
      '```c\n' +
      'monitor DiningPhilosophers {\n' +
      '    enum { THINKING, HUNGRY, EATING } state[5]; // All init THINKING\n' +
      '    condition self[5];\n' +
      '\n' +
      '    void test(int i) {\n' +
      '        if (state[i] == HUNGRY &&\n' +
      '            state[(i + 4) % 5] != EATING &&\n' +
      '            state[(i + 1) % 5] != EATING) {\n' +
      '            state[i] = EATING;\n' +
      '            self[i].signal();\n' +
      '        }\n' +
      '    }\n' +
      '    void pickup(int i) {\n' +
      '        state[i] = HUNGRY;\n' +
      '        test(i);\n' +
      '        if (state[i] != EATING) self[i].wait(); // Use while() under Mesa!\n' +
      '    }\n' +
      '    void putdown(int i) {\n' +
      '        state[i] = THINKING;\n' +
      '        test((i + 4) % 5);   // Check left neighbor\n' +
      '        test((i + 1) % 5);   // Check right neighbor\n' +
      '    }\n' +
      '}\n' +
      '```\n' +
      '- **Deadlock Freedom**: A philosopher picks up **both** chopsticks atomically inside the monitor (`test(i)`) or holds **none**—breaking Hold-and-Wait and Circular Wait!\n' +
      '- **Starvation Possibility**: **YES!** Philosophers `0` and `2` can alternate eating so at least one neighbor of `1` is ALWAYS `EATING`, starving Philosopher `1` forever. *Fix*: Add a FIFO ticket/priority check inside `test(i)` so a neighbor cannot re-enter if an adjacent `HUNGRY` philosopher has waited longer.\n\n' +
      '### (b) Sleeping Barber Semaphore Solution\n' +
      'Shared: `semaphore customers = 0, barbers = 0, mutex = 1; int waiting = 0; const int CHAIRS = N;`\n' +
      '```c\n' +
      '/* --- BARBER --- */                     /* --- CUSTOMER --- */\n' +
      'while (true) {                           wait(mutex);\n' +
      '    wait(customers); // Sleep if empty   if (waiting < CHAIRS) {\n' +
      '    wait(mutex);                             waiting++;\n' +
      '    waiting--;                               signal(customers); // Wake barber!\n' +
      '    signal(barbers); // Ready for 1          signal(mutex);\n' +
      '    signal(mutex);                           wait(barbers);     // Wait turn\n' +
      '    cut_hair();                              get_haircut();\n' +
      '}                                        } else {\n' +
      '                                             signal(mutex);     // Shop full, leave!\n' +
      '                                         }\n' +
      '```\n' +
      '- **What Happens If Customer Swaps `signal(customers)` and `wait(barbers)` (or puts `wait(barbers)` BEFORE `signal(mutex)`)**:\n' +
      '  1. Barber is initially asleep on `wait(customers)` (`customers == 0`, `barbers == 0`).\n' +
      '  2. Customer arrives and calls `wait(barbers)` **BEFORE** `signal(customers)` -> Customer blocks because `barbers == 0`!\n' +
      '  3. Barber is STILL asleep on `wait(customers)` waiting for the customer to wake him -> **instant mutual deadlock** (and even worse, if `mutex` is still held, every subsequent customer also deadlocks on `wait(mutex)`!).',
    markingRubric: [
      '[4M] Complete, bug-free Dining Philosophers Monitor (`state`, `self`, `pickup`, `putdown`, `test`) + Mesa `while` note',
      '[1M] Proof of deadlock freedom AND concrete starvation scenario (`0` & `2` starving `1`) with fix',
      '[3M] Complete Sleeping Barber semaphore solution with proper `CHAIRS` overflow branch',
      '[2M] Exact deadlock trace when `signal(customers)` / `wait(barbers)` are swapped'
    ],
    sourceNote: 'EXAM End-Sem Challenge — Silberschatz Ch. 7 & Tanenbaum Ch. 2'
  },
  {
    id: 'ceq-12',
    topicId: 'process-synchronization',
    question:
      'Show why a naive hardware `TestAndSet(&lock)` spinlock satisfies Mutual Exclusion and Progress but **violates Bounded Waiting**. Write the bounded-waiting `TestAndSet` algorithm using `waiting[n]` and prove its worst-case waiting bound.',
    examType: 'Mid-Sem',
    marks: 6,
    questionStyle: 'Derivation / Proof',
    difficulty: 'Standard',
    solution:
      '### 1. Why Naive `while (TestAndSet(&lock));` Violates Bounded Waiting\n' +
      '- When Process $P_0$ exits the critical section and executes `lock = false;`, **every** waiting process ($P_1, P_2, \\dots, P_{n-1}$) races blindly to execute `TestAndSet(&lock)`. There is **no queuing or round-robin handoff**: $P_0$ itself (or $P_2$) could win the race repeatedly due to cache locality, causing $P_1$ to **starve indefinitely**.\n\n' +
      '### 2. Bounded-Waiting `TestAndSet` Algorithm ($n$ Processes)\n' +
      'Shared state: `bool waiting[n] = {false}; bool lock = false;`\n' +
      '```c\n' +
      '// Entry section for Process i\n' +
      'waiting[i] = true;\n' +
      'bool key = true;\n' +
      'while (waiting[i] && key)\n' +
      '    key = TestAndSet(&lock);\n' +
      'waiting[i] = false;\n' +
      '\n' +
      '/* --- CRITICAL SECTION --- */\n' +
      '\n' +
      '// Exit section: cyclic scan (i+1, i+2, ..., i-1) for next waiter\n' +
      'int j = (i + 1) % n;\n' +
      'while ((j != i) && !waiting[j])\n' +
      '    j = (j + 1) % n;\n' +
      'if (j == i)\n' +
      '    lock = false;        // Nobody waiting -> open lock\n' +
      'else\n' +
      '    waiting[j] = false;  // Direct handoff to P_j while lock stays true!\n' +
      '```\n\n' +
      '### 3. Proof of Worst-Case Bound ($n - 1$ Turns)\n' +
      '- **Mutual Exclusion**: Process $P_i$ enters CS only if either `key == false` (first to flip `lock` from `false->true`) OR the exiting process explicitly set `waiting[i] = false` (leaving `lock == true` so NO third process can get `key == false`). Thus at most 1 process enters.\n' +
      '- **Bounded Waiting**: When any process $P_i$ leaves CS, it scans indices in strict cyclic order $(i+1) \\bmod n, (i+2) \\bmod n, \\dots, (i-1) \\bmod n$ and hands entry directly to the **first** waiting process found. Every other waiting process can enter at most **once** before the cyclic scan reaches any given waiting process $P_k$—proving a strict worst-case wait of **$n - 1$ critical-section turns**.',
    markingRubric: [
      '[1.5M] Clear starvation counterexample showing why naive `TestAndSet` violates Bounded Waiting',
      '[3M] Exact bounded-waiting `waiting[n]` algorithm (entry loop + cyclic exit handoff)',
      '[1.5M] Proof of Mutual Exclusion (direct handoff keeping `lock=true`) and $n-1$ turn wait bound'
    ],
    sourceNote: 'EXAM Mid-Sem — Silberschatz Ch. 6 Hardware Synchronization'
  },

  // =========================================================================
  // TOPIC 4: INTER-PROCESS COMMUNICATION (IPC) (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-13',
    topicId: 'ipc',
    question:
      'Compare Shared Memory and Message Passing IPC models across kernel overhead, synchronization burden, throughput, and distributed extensibility. For Message Passing, contrast: (i) Direct vs Indirect (Mailbox) naming, (ii) Synchronous (blocking) vs Asynchronous (non-blocking) send/receive, and (iii) Zero-capacity, Bounded-capacity, and Unbounded-capacity buffering.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Shared Memory vs Message Passing\n' +
      '| Property | Shared Memory (`shm_open` + `mmap`) | Message Passing (`pipe`, `mq_*`, sockets) |\n' +
      '|---|---|---|\n' +
      '| **Kernel Involvement** | Only at **setup** (`shm_open`, `mmap`); subsequent reads/writes happen at pure RAM speed in Ring 3 | Kernel syscall (`write`/`send`, `read`/`recv`) and data copy on **every** message |\n' +
      '| **Synchronization** | **User responsibility** (must explicitly add process-shared mutex/semaphores/atomics to prevent races) | **OS-managed** automatically via blocking queue semantics |\n' +
      '| **Data Volume / Throughput** | Ideal for high-bandwidth bulk transfers (MB/GB video, IPC ring buffers) | Ideal for small control messages and clean request-response RPCs |\n' +
      '| **Fault Isolation & Distribution** | Weak isolation (1 buggy writer corrupts shared memory); single-host only | Strong isolation (copied payloads); extends naturally across a network (TCP/RPC) |\n\n' +
      '### 2. Message Passing Design Dimensions\n' +
      '1. **Direct vs Indirect (Mailbox/Port) Naming**:\n' +
      '   - *Direct*: `send(P, msg)` / `receive(Q, msg)` tightly couples sender & receiver PIDs (hard to swap servers).\n' +
      '   - *Indirect*: Processes send/receive through a named **Mailbox / Port** (`send(A, msg)`), enabling many-to-many producer/consumer pools and server replacement.\n' +
      '2. **Synchronous vs Asynchronous Semantics**:\n' +
      '   - *Blocking Send*: Sender blocks until receiver reads the message (or mailbox accepts it).\n' +
      '   - *Non-blocking Send*: Sender posts message and immediately resumes.\n' +
      '   - *Blocking Receive*: Receiver blocks until a message is available.\n' +
      '   - *Non-blocking Receive*: Receiver returns immediately with either a valid message or `EAGAIN`/null.\n' +
      '   - **Rendezvous**: Both send AND receive are blocking (tight lockstep handshake).\n' +
      '3. **Buffering Capacity**:\n' +
      '   - *Zero-capacity (length 0)*: No queue—sender MUST block until receiver is ready (pure rendezvous).\n' +
      '   - *Bounded-capacity (length $n$)*: Sender proceeds without blocking while queue $< n$, blocks when full (POSIX pipes & `mq_*`).\n' +
      '   - *Unbounded-capacity*: Queue grows arbitrarily; sender never blocks (only practical up to OS memory limits).',
    markingRubric: [
      '[3M] Clear 4-way comparison of Shared Memory vs Message Passing',
      '[1.5M] Direct vs Indirect (Mailbox/Port) naming trade-offs',
      '[2M] All 4 combinations of Synchronous/Asynchronous send & receive including Rendezvous',
      '[1.5M] Zero-capacity, Bounded-capacity, and Unbounded-capacity queue semantics'
    ],
    sourceNote: 'EXAM Mid-Sem — Silberschatz Ch. 3 IPC'
  },
  {
    id: 'ceq-14',
    topicId: 'ipc',
    question:
      'Write a complete POSIX C program implementing the shell pipeline `ls -l | wc -l` using `pipe()`, `fork()`, `dup2()`, `close()`, and `execlp()`. Draw the kernel File Descriptor Table -> Open File Description -> Pipe Inode mapping for Parent, Child 1, and Child 2, and explain the exact failure mode if the Parent forgets to close `p[1]`.',
    examType: 'Lab / Kernel',
    marks: 8,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### 1. Complete POSIX C Pipeline (`ls -l | wc -l`)\n' +
      '```c\n' +
      '#include <stdio.h>\n' +
      '#include <stdlib.h>\n' +
      '#include <unistd.h>\n' +
      '#include <sys/wait.h>\n' +
      '\n' +
      'int main(void) {\n' +
      '    int p[2];\n' +
      '    if (pipe(p) < 0) { perror("pipe"); exit(1); }\n' +
      '\n' +
      '    // Child 1: executes "ls -l" with stdout -> p[1]\n' +
      '    if (fork() == 0) {\n' +
      '        dup2(p[1], STDOUT_FILENO);   // FD 1 now points to Pipe Write End\n' +
      '        close(p[0]);                 // Unused read end\n' +
      '        close(p[1]);                 // Original FD closed (FD 1 keeps ref!)\n' +
      '        execlp("ls", "ls", "-l", (char *)NULL);\n' +
      '        perror("execlp ls"); _exit(127);\n' +
      '    }\n' +
      '\n' +
      '    // Child 2: executes "wc -l" with stdin -> p[0]\n' +
      '    if (fork() == 0) {\n' +
      '        dup2(p[0], STDIN_FILENO);    // FD 0 now points to Pipe Read End\n' +
      '        close(p[0]);                 // Original FD closed (FD 0 keeps ref!)\n' +
      '        close(p[1]);                 // CRITICAL: Child 2 must NOT hold write end!\n' +
      '        execlp("wc", "wc", "-l", (char *)NULL);\n' +
      '        perror("execlp wc"); _exit(127);\n' +
      '    }\n' +
      '\n' +
      '    // Parent MUST close BOTH pipe ends before waiting!\n' +
      '    close(p[0]);\n' +
      '    close(p[1]);\n' +
      '    wait(NULL);\n' +
      '    wait(NULL);\n' +
      '    return 0;\n' +
      '}\n' +
      '```\n\n' +
      '### 2. Kernel File Descriptor -> Pipe Inode Reference Diagram\n' +
      '- After `pipe(p)`: Kernel creates **Pipe Inode (64 KB ring buffer)** with two Open File Descriptions: `OFD_R` (read, `refcount=1`) and `OFD_W` (write, `refcount=1`).\n' +
      '- Immediately after both `fork()`s (before closes): `OFD_R.refcount = 3`, `OFD_W.refcount = 3` (Parent, Child 1, Child 2).\n' +
      '- After `dup2()` and all `close()` calls:\n' +
      '  - **Child 1 (`ls -l`)**: `FD 1 -> OFD_W` (`OFD_W.refcount = 1`), `FD 0 -> TTY`.\n' +
      '  - **Child 2 (`wc -l`)**: `FD 0 -> OFD_R` (`OFD_R.refcount = 1`), `FD 1 -> TTY`.\n' +
      '  - **Parent**: Holds **neither** `OFD_R` nor `OFD_W`.\n\n' +
      '### 3. Failure Mode If Parent Forgets `close(p[1])`\n' +
      '- When `ls -l` finishes and exits, `OFD_W.refcount` drops from `2` to **`1`** (still held by the Parent!).\n' +
      '- Therefore `wc -l` reading `STDIN` **never receives EOF (`read() == 0`)**—`wc -l` blocks forever waiting for more bytes, while the Parent blocks forever in `wait(NULL)` waiting for `wc -l` to exit -> **permanent pipeline deadlock**!',
    markingRubric: [
      '[4M] Bug-free C code with `pipe`, dual `fork`, `dup2` (STDOUT & STDIN), proper `close` in all 3 processes, `execlp`, and two `wait()` calls',
      '[2M] Clear kernel FD table -> Open File Description -> Pipe Inode reference-count trace',
      '[2M] Exact deadlock explanation when Parent forgets `close(p[1])` (write refcount stays 1 -> `wc` never gets EOF -> Parent hangs in `wait`)'
    ],
    sourceNote: 'EXAM Lab / End-Sem Programming — POSIX Pipes & File Descriptors'
  },
  {
    id: 'ceq-15',
    topicId: 'ipc',
    question:
      'Explain why **Unix Domain Sockets (`AF_UNIX`)** outperform TCP loopback (`127.0.0.1`) for same-host IPC, compare `SOCK_STREAM`, `SOCK_DGRAM`, and `SOCK_SEQPACKET`, and describe how `AF_UNIX` ancillary messages (`SCM_RIGHTS` and `SO_PEERCRED`) enable privilege-separated security architectures.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Why `AF_UNIX` Beats TCP Loopback (`AF_INET 127.0.0.1`)\n' +
      '- **No TCP/IP Protocol Stack Overhead**: `AF_UNIX` copies data directly between peer kernel socket buffers (`sk_buff` queues) in memory—completely bypassing Ethernet/IP/TCP header construction, checksums, routing table lookups, MTU fragmentation, TCP 3-way handshake/slow-start, and `TIME_WAIT` port exhaustion (~2–3x higher throughput and half the latency).\n' +
      '- **Filesystem / Abstract Access Control**: Bound to a filesystem path (e.g., `/run/docker.sock`) protected directly by standard UNIX `chmod`/group permissions and SELinux labels (or Linux abstract namespace `\\0name` that auto-cleans on exit without leaving stale socket files).\n\n' +
      '### 2. `AF_UNIX` Socket Types\n' +
      '- **`SOCK_STREAM`**: Connection-oriented, reliable, ordered **byte stream** (no message boundaries—like TCP).\n' +
      '- **`SOCK_DGRAM`**: Connectionless, **reliable** on local kernel (unlike UDP over WAN!), preserves **message boundaries**.\n' +
      '- **`SOCK_SEQPACKET`**: Best of both worlds—connection-oriented, reliable, ordered, AND preserves exact **message boundaries** (zero manual length-prefix framing!).\n\n' +
      '### 3. Security Superpowers: `SCM_RIGHTS` & `SO_PEERCRED`\n' +
      '1. **`SCM_RIGHTS` (File Descriptor Passing via `sendmsg()`/`recvmsg()`)**: Allows Process A to transfer an **open file descriptor** (pointing to a privileged file, bound port 80 socket, or `memfd` shared buffer) to an unrelated sandboxed Process B! The kernel duplicates the underlying `struct file` pointer directly into Process B\'s FD table—enabling **privilege separation** (e.g., OpenSSH / Chromium broker opens privileged resources and hands only specific FDs to unprivileged sandboxed workers).\n' +
      '2. **`SO_PEERCRED` (`getsockopt`)**: Lets a server query the **kernel-authenticated `(PID, UID, GID)`** of the connected client process—completely unforgeable by user space (used by `systemd`, `dbus`, `dockerd`, and PostgreSQL `peer` auth).',
    markingRubric: [
      '[2.5M] Clear kernel-level reasons `AF_UNIX` beats `127.0.0.1` TCP loopback (no TCP/IP headers, checksums, routing, `TIME_WAIT`)',
      '[1.5M] Accurate comparison of `SOCK_STREAM`, `SOCK_DGRAM`, and `SOCK_SEQPACKET`',
      '[2.5M] Exact explanation of `SCM_RIGHTS` kernel `struct file` transfer and privilege separation use case',
      '[1.5M] Accurate explanation of `SO_PEERCRED` unforgeable kernel credential authentication'
    ],
    sourceNote: 'EXAM End-Sem — Kerrisk TLPI & Advanced POSIX IPC'
  },
  {
    id: 'ceq-16',
    topicId: 'ipc',
    question:
      'A Linux process installs handlers via `sigaction()` for both `SIGINT` (standard signal #2) and `SIGRTMIN` (real-time signal #34). It blocks BOTH signals using `sigprocmask(SIG_BLOCK, ...)`. While blocked, another process sends **three** `SIGINT` signals and **three** `SIGRTMIN` signals (with payloads 10, 20, 30 via `sigqueue()`). The process then unblocks both signals.\n(a) Exactly how many times does the `SIGINT` handler execute, and how many times does the `SIGRTMIN` handler execute? Explain the kernel data structures behind this difference.\n(b) What is the purpose of the `SA_RESTART` flag in `sigaction()`, and why can `SIGKILL` and `SIGSTOP` never be blocked or caught?',
    examType: 'Quiz / Viva',
    marks: 6,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### (a) Signal Coalescing vs Real-Time Signal Queuing\n' +
      '- **`SIGINT` handler executes EXACTLY 1 time** (2 of the 3 signals are **lost/coalesced**!).\n' +
      '  - *Kernel reason*: Standard POSIX signals (`1..31`) are tracked in a **single bitmask** (`sigset_t pending`, 1 bit per signal number) inside `task_struct`. Setting bit #2 three times while blocked is idempotent (`0 -> 1 -> 1 -> 1`), so unblocking delivers only ONE `SIGINT`.\n' +
      '- **`SIGRTMIN` handler executes EXACTLY 3 times** in strict FIFO order with payloads `10`, `20`, `30`!\n' +
      '  - *Kernel reason*: Real-time signals (`SIGRTMIN..SIGRTMAX`, `34..64`) are stored in a per-task **linked queue (`struct sigpending.list`)** of `sigqueue` nodes, each carrying an `siginfo_t` value (`si_value.sival_int`). Multiple pending instances are preserved without coalescing (up to `RLIMIT_SIGPENDING`).\n\n' +
      '### (b) `SA_RESTART` and Unblockable Signals\n' +
      '- **`SA_RESTART`**: When a signal interrupts a "slow" blocking syscall (such as `read()` on a terminal/socket or `wait()`), the syscall normally fails immediately with `-1` and `errno = EINTR`. Setting `SA_RESTART` instructs the kernel to **automatically restart** the interrupted syscall once the signal handler returns, avoiding spurious `EINTR` failures.\n' +
      '- **Why `SIGKILL` (9) and `SIGSTOP` (19) Cannot Be Caught, Blocked, or Ignored**: They are the kernel\'s **non-negotiable administrative escape hatches**. If a runaway or malicious process could catch/block `SIGKILL`, neither the root administrator nor the kernel OOM Killer could ever guarantee termination of a misbehaving process.',
    markingRubric: [
      '[2M] Exact execution counts: `SIGINT` = 1 time (coalesced), `SIGRTMIN` = 3 times (queued FIFO with payloads)',
      '[2M] Kernel implementation contrast: standard signal bitmask vs real-time `sigpending` linked list queue',
      '[1M] Accurate explanation of `SA_RESTART` vs `EINTR` on slow syscalls',
      '[1M] Security/admin rationale for unblockable `SIGKILL` and `SIGSTOP`'
    ],
    sourceNote: 'EXAM Quiz / Viva — POSIX Signals Internals'
  },

  // =========================================================================
  // TOPIC 5: DEADLOCKS (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-17',
    topicId: 'deadlocks',
    question:
      'A system has 5 processes ($P_0\\text{–}P_4$) and 3 resource types with Total System Resources $E = (A=12, B=9, C=10)$. The current Allocation and Max matrices are:\n- $P_0$: Alloc $(1,1,2)$, Max $(6,4,5)$\n- $P_1$: Alloc $(2,1,0)$, Max $(4,3,2)$\n- $P_2$: Alloc $(3,0,2)$, Max $(8,4,6)$\n- $P_3$: Alloc $(2,2,1)$, Max $(4,4,4)$\n- $P_4$: Alloc $(1,2,2)$, Max $(5,5,4)$\n(a) Compute the `Available` vector and `Need` matrix, and determine if the system is currently in a **safe state** (showing the step-by-step `Work` vector updates and a valid safe sequence).\n(b) From the original state, can request $\\text{Req}_4 = (2, 1, 1)$ by $P_4$ be granted immediately?\n(c) From the original state, can request $\\text{Req}_3 = (1, 1, 1)$ by $P_3$ be granted immediately?',
    examType: 'Mid-Sem',
    marks: 10,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '### (a) `Available`, `Need`, and Initial Safety Check\n' +
      '- Sum of Allocations:\n' +
      '  - $A$: $1 + 2 + 3 + 2 + 1 = 9 \\implies \\text{Avail}_A = 12 - 9 = 3$\n' +
      '  - $B$: $1 + 1 + 0 + 2 + 2 = 6 \\implies \\text{Avail}_B = 9 - 6 = 3$\n' +
      '  - $C$: $2 + 0 + 2 + 1 + 2 = 7 \\implies \\text{Avail}_C = 10 - 7 = 3$\n' +
      '  - **`Available` = `(3, 3, 3)`**\n\n' +
      '- **`Need = Max - Allocation`**:\n' +
      '  - $P_0$: $(6-1, 4-1, 5-2) = (5, 3, 3)$\n' +
      '  - $P_1$: $(4-2, 3-1, 2-0) = (2, 2, 2)$\n' +
      '  - $P_2$: $(8-3, 4-0, 6-2) = (5, 4, 4)$\n' +
      '  - $P_3$: $(4-2, 4-2, 4-1) = (2, 2, 3)$\n' +
      '  - $P_4$: $(5-1, 5-2, 4-2) = (4, 3, 2)$\n\n' +
      '- **Safety Algorithm Trace (`Work` starts at `(3, 3, 3)`)**:\n' +
      '  1. $P_1$: $\\text{Need}_1 (2,2,2) \\le (3,3,3)$ ✓ -> `Work` $= (3,3,3) + (2,1,0) = (5, 4, 3)$.\n' +
      '  2. $P_0$: $\\text{Need}_0 (5,3,3) \\le (5,4,3)$ ✓ -> `Work` $= (5,4,3) + (1,1,2) = (6, 5, 5)$.\n' +
      '  3. $P_2$: $\\text{Need}_2 (5,4,4) \\le (6,5,5)$ ✓ -> `Work` $= (6,5,5) + (3,0,2) = (9, 5, 7)$.\n' +
      '  4. $P_3$: $\\text{Need}_3 (2,2,3) \\le (9,5,7)$ ✓ -> `Work` $= (9,5,7) + (2,2,1) = (11, 7, 8)$.\n' +
      '  5. $P_4$: $\\text{Need}_4 (4,3,2) \\le (11,7,8)$ ✓ -> `Work` $= (11,7,8) + (1,2,2) = (12, 9, 10) = E$ ✓.\n' +
      '  - **Result**: System is **SAFE** with safe sequence **$<P_1, P_0, P_2, P_3, P_4>$** (other valid sequences like $<P_1, P_3, P_4, P_0, P_2>$ also exist).\n\n' +
      '### (b) Evaluate Request $\\text{Req}_4 = (2, 1, 1)$ by $P_4$\n' +
      '1. Check $\\text{Req}_4 (2,1,1) \\le \\text{Need}_4 (4,3,2)$ ✓ and $\\text{Req}_4 (2,1,1) \\le \\text{Available} (3,3,3)$ ✓.\n' +
      '2. Pretend allocation:\n' +
      '   - `Available\'` $= (3,3,3) - (2,1,1) = (1, 2, 2)$\n' +
      '   - `Alloc\'_4` $= (1,2,2) + (2,1,1) = (3, 3, 3)$, `Need\'_4` $= (4,3,2) - (2,1,1) = (2, 2, 1)$.\n' +
      '3. Run Safety Algorithm with `Work = (1, 2, 2)`:\n' +
      '   - $P_0(5,3,3) > (1,2,2)$, $P_1(2,2,2) > (1,2,2)$, $P_2(5,4,4) > (1,2,2)$, $P_3(2,2,3) > (1,2,2)$, $P_4(2,2,1) > (1,2,2)$.\n' +
      '   - **NO process** has $\\text{Need}_i \\le (1, 2, 2)$ (every single process needs $\\ge 2$ of resource $A$, while only $1$ remains!).\n' +
      '   - **Decision**: State is **UNSAFE** -> **DENY** $\\text{Req}_4$ ($P_4$ must wait) and roll back.\n\n' +
      '### (c) Evaluate Request $\\text{Req}_3 = (1, 1, 1)$ by $P_3$\n' +
      '1. Check $(1,1,1) \\le \\text{Need}_3 (2,2,3)$ ✓ and $(1,1,1) \\le (3,3,3)$ ✓.\n' +
      '2. Pretend allocation: `Available\'` $= (2, 2, 2)$, `Alloc\'_3` $= (3, 3, 2)$, `Need\'_3` $= (1, 1, 2)$.\n' +
      '3. Safety trace with `Work = (2, 2, 2)`:\n' +
      '   - $P_1(2,2,2) \\le (2,2,2)$ ✓ -> `Work` $= (4, 3, 2)$\n' +
      '   - $P_3(1,1,2) \\le (4,3,2)$ ✓ -> `Work` $= (7, 6, 4)$\n' +
      '   - $P_4(4,3,2) \\le (7,6,4)$ ✓ -> `Work` $= (8, 8, 6)$\n' +
      '   - $P_0(5,3,3) \\le (8,8,6)$ ✓ -> `Work` $= (9, 9, 8)$\n' +
      '   - $P_2(5,4,4) \\le (9,9,8)$ ✓ -> `Work` $= (12, 9, 10) = E$.\n' +
      '   - **Decision**: **SAFE** with sequence **$<P_1, P_3, P_4, P_0, P_2>$** -> **GRANT** $\\text{Req}_3$ immediately!',
    markingRubric: [
      '[2M] Exact `Available = (3,3,3)` and `Need` matrix for all 5 processes',
      '[2M] Valid initial Safety Algorithm trace with exact `Work` vector progression',
      '[3M] Correct evaluation of Req4 (2,1,1) -> pretend Available=(1,2,2) -> UNSAFE -> DENIED',
      '[3M] Correct evaluation of Req3 (1,1,1) -> pretend Available=(2,2,2) -> SAFE <P1,P3,P4,P0,P2> -> GRANTED'
    ],
    sourceNote: 'EXAM Mid-Sem High-Weightage Numerical — Banker\'s Algorithm'
  },
  {
    id: 'ceq-18',
    topicId: 'deadlocks',
    question:
      'Using Resource Allocation Graphs (RAGs):\n(a) Prove that when every resource type has **exactly 1 instance**, a directed cycle in the RAG is BOTH a **necessary and sufficient** condition for deadlock.\n(b) Prove by constructing an explicit multi-instance RAG (4 processes, 2 resource types with 2 instances each) that when resource types have **multiple instances**, a cycle is necessary but **NOT sufficient** for deadlock, and show its step-by-step graph reduction.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Derivation / Proof',
    difficulty: 'Tough',
    solution:
      '### (a) Single-Instance RAG Proof (Cycle <=> Deadlock)\n' +
      '- **Necessity (Deadlock => Cycle)**: Suppose a non-empty subset $D$ of processes is deadlocked. Every $P_i \\in D$ is blocked waiting for a request edge $P_i \\to R_k$ whose sole instance is assigned via $R_k \\to P_j$ where $P_j \\in D$ (if $P_j \\notin D$, $P_j$ would eventually finish and release $R_k$). Following outgoing edges inside finite set $D$ must revisit a vertex by the Pigeonhole Principle, forming a directed cycle.\n' +
      '- **Sufficiency (Cycle => Deadlock)**: Suppose a directed cycle $P_1 \\to R_1 \\to P_2 \\to R_2 \\to \\dots \\to P_k \\to R_k \\to P_1$ exists. Because each resource type $R_m$ has **only 1 instance**, the SOLE instance of $R_m$ is held by $P_{m+1}$. Thus $P_m$ cannot proceed until $P_{m+1}$ releases $R_m$, which cannot happen until $P_{m+2}$ releases $R_{m+1}$, ..., cycling back to $P_1$. No external process holds an alternate instance of any $R_m$ to break the wait! Every process in the cycle is permanently deadlocked.\n\n' +
      '### (b) Multi-Instance Counterexample (Cycle Present, ZERO Deadlock)\n' +
      'Construct RAG with processes $\\{P_1, P_2, P_3, P_4\\}$ and resources $R_1$ (2 instances), $R_2$ (2 instances):\n' +
      '- **Assignment edges** ($R \\to P$): $R_1 \\to P_1$, $R_1 \\to P_2$, $R_2 \\to P_3$, $R_2 \\to P_4$.\n' +
      '- **Request edges** ($P \\to R$): $P_1 \\to R_2$, $P_3 \\to R_1$ (note $P_2$ and $P_4$ have NO outgoing request edges!).\n' +
      '- **Cycle exists**: $P_1 \\to R_2 \\to P_3 \\to R_1 \\to P_1$!\n' +
      '- **Graph Reduction Proof (No Deadlock)**:\n' +
      '  1. $P_2$ is unblocked (no request edge) -> finishes and releases its instance of $R_1$ ($R_1$ now has 1 free instance).\n' +
      '  2. $P_3$\'s request $P_3 \\to R_1$ is satisfied by that free instance -> $P_3$ finishes and releases BOTH $R_1$ and $R_2$.\n' +
      '  3. $P_1$\'s request $P_1 \\to R_2$ is satisfied -> $P_1$ finishes; $P_4$ finishes independently.\n' +
      '  - All edges reduce cleanly to empty -> **NOT deadlocked** despite the cycle!',
    markingRubric: [
      '[3M] Formal proof of Necessity AND Sufficiency for single-instance RAGs',
      '[3M] Explicit valid 4-process, 2-resource multi-instance RAG containing a clear directed cycle',
      '[2M] Step-by-step graph reduction proving every process finishes without deadlock'
    ],
    sourceNote: 'EXAM Mid-Sem — Silberschatz Ch. 8 RAG Theory'
  },
  {
    id: 'ceq-19',
    topicId: 'deadlocks',
    question:
      'A system has $n = 6$ processes competing for identical instances of a single non-preemptable resource $R$.\n(a) If every process requires at most $k = 4$ units of $R$ to finish, derive the formula and find the **minimum** number of units $M$ that guarantees deadlock can NEVER occur.\n(b) Now suppose the 6 processes have heterogeneous maximum demands: $m_1 = 3, m_2 = 5, m_3 = 2, m_4 = 6, m_5 = 4, m_6 = 3$. Derive the general formula and compute the exact minimum number of units $M$ that guarantees deadlock freedom.',
    examType: 'End-Sem',
    marks: 6,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '### (a) Homogeneous Maximum Demand ($n = 6, k = 4$)\n' +
      '- **Worst-case non-completing allocation**: Every process can hold up to $k - 1 = 3$ units without being able to finish and release them.\n' +
      '- Across $n = 6$ processes, the maximum units that can still result in deadlock is $n(k - 1) = 6 \\times 3 = 18$ units (each holds 3, each requests 1 more, 0 free -> total deadlock).\n' +
      '- Adding **1 additional unit** guarantees by the Pigeonhole Principle that at least one process receives its $k$-th unit, runs to completion, and releases all $k$ units—allowing all remaining processes to finish sequentially!\n' +
      '$$M = n(k - 1) + 1 = 6(4 - 1) + 1 = 18 + 1 = \\mathbf{19\\text{ units}}$$\n\n' +
      '### (b) Heterogeneous Maximum Demands ($m_1..m_6$)\n' +
      '- In the worst deadlock state, process $P_i$ holds $m_i - 1$ units (1 short of completion) for every $i = 1, \\dots, n$.\n' +
      '- Total units held in maximum deadlock = $\\sum_{i=1}^n (m_i - 1)$.\n' +
      '- Adding 1 unit guarantees at least one $P_i$ reaches its full demand $m_i$, finishes, and unlocks the rest:\n' +
      '$$M = 1 + \\sum_{i=1}^n (m_i - 1) = 1 + \\left(\\sum_{i=1}^n m_i\\right) - n$$\n' +
      '- Substituting $m = (3, 5, 2, 6, 4, 3)$:\n' +
      '  - $\\sum (m_i - 1) = (3-1) + (5-1) + (2-1) + (6-1) + (4-1) + (3-1) = 2 + 4 + 1 + 5 + 3 + 2 = 17$.\n' +
      '  - Cross-check: $(3 + 5 + 2 + 6 + 4 + 3) - 6 = 23 - 6 = 17$.\n' +
      '  - Therefore:\n' +
      '  $$M = 17 + 1 = \\mathbf{18\\text{ units}}$$',
    markingRubric: [
      '[2M] Pigeonhole worst-case derivation and formula $M = n(k-1) + 1$',
      '[1M] Exact Part (a) answer: 19 units',
      '[1.5M] General heterogeneous formula $M = 1 + \\sum (m_i - 1)$',
      '[1.5M] Exact Part (b) arithmetic: 17 + 1 = 18 units'
    ],
    sourceNote: 'EXAM / GATE-Caliber Deadlock Numerical'
  },
  {
    id: 'ceq-20',
    topicId: 'deadlocks',
    question:
      'Compare the four deadlock-handling strategies (Prevention, Avoidance, Detection + Recovery, Ignorance/Ostrich). For **Deadlock Recovery**, critically analyze **Process Termination** vs **Resource Preemption**, specifically detailing how rollback and victim-selection metrics prevent **victim starvation**.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Four Deadlock Handling Strategies\n' +
      '1. **Prevention**: Structurally breaks at least one Coffman condition (e.g., global lock ordering breaks Circular Wait). Zero runtime detection cost, but can lower resource utilization or constrain app design.\n' +
      '2. **Avoidance (Banker\'s / RAG Claim Edges)**: Dynamically denies safe-violating requests. Requires unrealistic *a priori* max-demand declarations and $O(mn^2)$ per request.\n' +
      '3. **Detection & Recovery**: Allows deadlocks to occur, runs a periodic Wait-For Graph cycle check (single-instance, $O(n^2)$) or Detection Matrix check (multi-instance, $O(mn^2)$), and recovers. Widely used in **RDBMS engines** (PostgreSQL/InnoDB row-lock deadlocks).\n' +
      '4. **Ostrich Algorithm (Ignore)**: Pretend deadlocks never happen (used for general user-level resources in Linux/Windows because rare deadlocks cost less than constant overhead).\n\n' +
      '### 2. Deadlock Recovery Trade-offs\n' +
      '- **Method A: Process Termination**\n' +
      '  - *Abort ALL deadlocked processes*: Guaranteed instant break, but loses massive completed work.\n' +
      '  - *Abort ONE process at a time* (re-running detection after each kill): Preserves maximum work, but incurs repeated detection overhead. Victim selection weighs: process priority, CPU time already consumed vs remaining, resources held, resources still needed, and interactive vs batch status.\n' +
      '- **Method B: Resource Preemption**\n' +
      '  - Forcibly reclaims a resource from a victim and grants it to another process. Requires solving **3 hard issues**:\n' +
      '    1. **Selecting a Victim**: Minimize cost (prefer processes holding few non-checkpointed updates).\n' +
      '    2. **Rollback**: The preempted process cannot simply resume mid-transaction—it must be rolled back to a **safe checkpoint** (or total restart), requiring transaction logs/undo journals (natural in databases, very hard for arbitrary OS I/O!).\n' +
      '    3. **Preventing Victim Starvation**: If cost-based selection always picks the *same* lowest-priority/youngest process as the victim, it will be rolled back forever! **Fix**: Include the **number of prior rollbacks** directly in the cost factor (e.g., `cost += W * rollback_count`), guaranteeing a victim can be preempted only a strictly bounded number of times.',
    markingRubric: [
      '[3M] Structured comparison of Prevention, Avoidance, Detection+Recovery, and Ostrich strategies with real examples',
      '[2M] Process Termination analysis (abort-all vs one-by-one + victim criteria)',
      '[3M] Resource Preemption analysis: victim selection, checkpoint/rollback mechanics, and rollback-count cost term preventing starvation'
    ],
    sourceNote: 'EXAM End-Sem — Silberschatz Ch. 8'
  },

  // =========================================================================
  // TOPIC 6: CPU SCHEDULING (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-21',
    topicId: 'cpu-scheduling',
    question:
      'Consider 5 processes with Arrival Time (AT) and Burst Time (BT) in ms:\n- $P_1$: AT=0, BT=7\n- $P_2$: AT=2, BT=4\n- $P_3$: AT=4, BT=1\n- $P_4$: AT=5, BT=4\n- $P_5$: AT=6, BT=2\nDraw the Gantt chart and compute Completion Time (CT), Turnaround Time (TAT), Waiting Time (WT), Response Time (RT), Average TAT, and Average WT for:\n(a) **Preemptive SRTF** (tie-breaker: earlier AT, then lower PID).\n(b) **Round Robin with time quantum $q = 3\\text{ ms}$** (newly arriving processes enter the ready queue *before* a preempted process re-entering at the exact same timestamp).',
    examType: 'Mid-Sem',
    marks: 10,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '*(Total CPU burst = $7 + 4 + 1 + 4 + 2 = 18\\text{ ms}$; zero idle time.)*\n\n' +
      '### (a) Preemptive SRTF\n' +
      '- **Gantt Chart**:\n' +
      '  `| P1 (0-2) | P2 (2-4) | P3 (4-5) | P2 (5-7) | P5 (7-9) | P4 (9-13) | P1 (13-18) |`\n' +
      '- **Trace highlights**: At $t=2$, $P_2(4)$ preempts $P_1(5)$; at $t=4$, $P_3(1)$ preempts $P_2(2)$; at $t=5$, $P_2(2)$ beats $P_4(4), P_1(5)$ and finishes at $t=7$; at $t=7$, $P_5(2)$ beats $P_4(4), P_1(5)$.\n' +
      '- **Metrics Table (SRTF)**:\n' +
      '  | Process | AT | BT | CT | TAT (CT-AT) | WT (TAT-BT) | RT (First-AT) |\n' +
      '  |---|---:|---:|---:|---:|---:|---:|\n' +
      '  | P1 | 0 | 7 | 18 | 18 | 11 | 0 |\n' +
      '  | P2 | 2 | 4 | 7 | 5 | 1 | 0 |\n' +
      '  | P3 | 4 | 1 | 5 | 1 | 0 | 0 |\n' +
      '  | P4 | 5 | 4 | 13 | 8 | 4 | 4 |\n' +
      '  | P5 | 6 | 2 | 9 | 3 | 1 | 1 |\n' +
      '- **Averages (SRTF)**:\n' +
      '  - $\\text{Avg TAT} = (18 + 5 + 1 + 8 + 3) / 5 = 35 / 5 = \\mathbf{7.0\\text{ ms}}$\n' +
      '  - $\\text{Avg WT} = (11 + 1 + 0 + 4 + 1) / 5 = 17 / 5 = \\mathbf{3.4\\text{ ms}}$ (Check: $35 - 18 = 17$ ✓)\n' +
      '  - $\\text{Avg RT} = (0 + 0 + 0 + 4 + 1) / 5 = \\mathbf{1.0\\text{ ms}}$\n\n' +
      '### (b) Round Robin ($q = 3\\text{ ms}$)\n' +
      '- **Ready Queue Evolution**:\n' +
      '  - $t=0$: Run `P1` (0->3, rem 4). `P2` arrives at 2 -> Q: `[P2, P1]`.\n' +
      '  - $t=3$: Run `P2` (3->6, rem 1). `P3`(4), `P4`(5), `P5`(6) arrive before `P2` re-enqueues -> Q: `[P1, P3, P4, P5, P2]`.\n' +
      '  - $t=6$: Run `P1` (6->9, rem 1) -> Q: `[P3, P4, P5, P2, P1]`.\n' +
      '  - $t=9$: Run `P3` (9->10, DONE) -> Q: `[P4, P5, P2, P1]`.\n' +
      '  - $t=10$: Run `P4` (10->13, rem 1) -> Q: `[P5, P2, P1, P4]`.\n' +
      '  - $t=13$: Run `P5` (13->15, DONE) -> Q: `[P2, P1, P4]`.\n' +
      '  - $t=15$: Run `P2` (15->16, DONE); $t=16$: Run `P1` (16->17, DONE); $t=17$: Run `P4` (17->18, DONE).\n' +
      '- **Gantt Chart**:\n' +
      '  `| P1 (0-3) | P2 (3-6) | P1 (6-9) | P3 (9-10) | P4 (10-13) | P5 (13-15) | P2 (15-16) | P1 (16-17) | P4 (17-18) |`\n' +
      '- **Metrics Table (RR, $q=3$)**:\n' +
      '  | Process | AT | BT | CT | TAT | WT | RT |\n' +
      '  |---|---:|---:|---:|---:|---:|---:|\n' +
      '  | P1 | 0 | 7 | 17 | 17 | 10 | 0 |\n' +
      '  | P2 | 2 | 4 | 16 | 14 | 10 | 1 |\n' +
      '  | P3 | 4 | 1 | 10 | 6 | 5 | 5 |\n' +
      '  | P4 | 5 | 4 | 18 | 13 | 9 | 5 |\n' +
      '  | P5 | 6 | 2 | 15 | 9 | 7 | 7 |\n' +
      '- **Averages (RR, $q=3$)**:\n' +
      '  - $\\text{Avg TAT} = (17 + 14 + 6 + 13 + 9) / 5 = 59 / 5 = \\mathbf{11.8\\text{ ms}}$\n' +
      '  - $\\text{Avg WT} = (10 + 10 + 5 + 9 + 7) / 5 = 41 / 5 = \\mathbf{8.2\\text{ ms}}$ (Check: $59 - 18 = 41$ ✓)\n' +
      '  - $\\text{Avg RT} = (0 + 1 + 5 + 5 + 7) / 5 = \\mathbf{3.6\\text{ ms}}$',
    markingRubric: [
      '[2M] Exact SRTF Gantt chart with all preemptions at t=2 and t=4',
      '[3M] Exact SRTF CT/TAT/WT/RT table and averages (Avg TAT = 7.0 ms, Avg WT = 3.4 ms)',
      '[2M] Exact Round Robin (q=3) ready-queue trace and Gantt chart',
      '[3M] Exact RR CT/TAT/WT/RT table and averages (Avg TAT = 11.8 ms, Avg WT = 8.2 ms)'
    ],
    sourceNote: 'EXAM Mid-Sem Core Numerical — CPU Scheduling'
  },
  {
    id: 'ceq-22',
    topicId: 'cpu-scheduling',
    question:
      '(a) **SJF Exponential Averaging**: Given initial prediction $\\tau_0 = 10\\text{ ms}$, smoothing factor $\\alpha = 0.5$, and observed CPU bursts $t_0 = 6, t_1 = 4, t_2 = 8, t_3 = 12\\text{ ms}$, compute predicted bursts $\\tau_1, \\tau_2, \\tau_3, \\tau_4$ and explain the boundary behaviors $\\alpha = 0$ and $\\alpha = 1$.\n(b) **Preemptive Priority Scheduling With Aging**: Lower number = higher priority (ties broken by earlier AT). Every **4 ms** a process spends waiting in the ready queue decreases its priority number by 1 (improves priority). Schedule:\n- $P_1$: AT=0, BT=4, Prio=3\n- $P_2$: AT=1, BT=4, Prio=1\n- $P_3$: AT=5, BT=5, Prio=2\n- $P_4$: AT=8, BT=4, Prio=2\nDraw the Gantt chart, compute WT for all 4 processes WITH aging, and show how much $P_1$\'s waiting time improves compared to NO aging.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '### (a) Exponential Averaging ($\\tau_{n+1} = \\alpha t_n + (1 - \\alpha)\\tau_n$, $\\alpha = 0.5$)\n' +
      '- $\\tau_1 = 0.5(6) + 0.5(10) = 3 + 5 = \\mathbf{8.0\\text{ ms}}$\n' +
      '- $\\tau_2 = 0.5(4) + 0.5(8) = 2 + 4 = \\mathbf{6.0\\text{ ms}}$\n' +
      '- $\\tau_3 = 0.5(8) + 0.5(6) = 4 + 3 = \\mathbf{7.0\\text{ ms}}$\n' +
      '- $\\tau_4 = 0.5(12) + 0.5(7) = 6 + 3.5 = \\mathbf{9.5\\text{ ms}}$\n' +
      '- **Boundary cases**:\n' +
      '  - $\\alpha = 0 \\implies \\tau_{n+1} = \\tau_0$ (ignores all recent observations; static constant guess).\n' +
      '  - $\\alpha = 1 \\implies \\tau_{n+1} = t_n$ (memoryless; predicts strictly the most recent burst).\n\n' +
      '### (b) Preemptive Priority Scheduling WITH Aging (-1 Prio per 4 ms waited)\n' +
      '- **$t = 0 \\to 1$**: Only $P_1$ (Prio 3) available -> runs 1 ms (`rem = 3`).\n' +
      '- **$t = 1$**: $P_2$ arrives (Prio 1 < 3) -> **preempts $P_1$**! $P_1$ enters ready queue at $t = 1$.\n' +
      '- **$t = 1 \\to 5$**: $P_2$ runs to completion (**$P_2$ CT = 5**).\n' +
      '- **$t = 5$ (Aging Triggers!)**: $P_1$ has waited $5 - 1 = 4\\text{ ms} \\implies P_1$\'s priority ages from **$3 \\to 2$**! Simultaneously $P_3$ arrives with Prio `2`. Tie between $P_1$ (Prio 2, AT=0) and $P_3$ (Prio 2, AT=5) -> earlier AT selects **$P_1$**!\n' +
      '- **$t = 5 \\to 8$**: $P_1$ runs its remaining 3 ms to completion (**$P_1$ CT = 8**).\n' +
      '- **$t = 8$**: $P_3$ (waited 3 ms, Prio 2, AT=5) ties newly arriving $P_4$ (Prio 2, AT=8) -> earlier AT selects **$P_3$**!\n' +
      '- **$t = 8 \\to 13$**: $P_3$ finishes (**$P_3$ CT = 13**; note at $t=12$ $P_4$ ages $2 \\to 1$, WAIT—let\'s check preemption at $t=12$!).\n' +
      '  - **Careful check at $t = 12$**: $P_4$ arrived at $t = 8$ and waited $12 - 8 = 4\\text{ ms}$! At $t = 12$, $P_4$ ages from $2 \\to 1$! Since $1 < 2$ (strictly higher than running $P_3$\'s Prio `2`!), **$P_4$ preempts $P_3$ at $t = 12$** ($P_3$ has `rem = 1`)!\n' +
      '  - **$t = 12 \\to 16$**: $P_4$ runs 4 ms to completion (**$P_4$ CT = 16**).\n' +
      '  - **$t = 16 \\to 17$**: $P_3$ runs its final 1 ms (**$P_3$ CT = 17**).\n' +
      '- **Gantt Chart (WITH Aging)**:\n' +
      '  `| P1 (0-1) | P2 (1-5) | P1 (5-8) | P3 (8-12) | P4 (12-16) | P3 (16-17) |`\n' +
      '- **Waiting Times (WITH Aging)**:\n' +
      '  - $P_1$: $\\text{CT}=8, \\text{TAT}=8, \\mathbf{\\text{WT}=4\\text{ ms}}$\n' +
      '  - $P_2$: $\\text{CT}=5, \\text{TAT}=4, \\mathbf{\\text{WT}=0\\text{ ms}}$\n' +
      '  - $P_3$: $\\text{CT}=17, \\text{TAT}=12, \\mathbf{\\text{WT}=7\\text{ ms}}$\n' +
      '  - $P_4$: $\\text{CT}=16, \\text{TAT}=8, \\mathbf{\\text{WT}=4\\text{ ms}}$\n' +
      '  - (Check: $\\sum \\text{BT} = 17$, $\\sum \\text{TAT} = 32$, $\\sum \\text{WT} = 15 = 32 - 17$ ✓!)\n\n' +
      '### Comparison WITHOUT Aging\n' +
      '- Without aging, $P_1$ stays Prio 3 forever: `| P1 (0-1) | P2 (1-5) | P3 (5-10) | P4 (10-14) | P1 (14-17) |`.\n' +
      '- Without aging, $P_1$ finishes at `CT = 17` with **`WT = 13 ms`**! Aging cut $P_1$\'s waiting time from **13 ms down to 4 ms** (saving **9 ms** and proving starvation immunity!).',
    markingRubric: [
      '[2.5M] Exact exponential averaging sequence (8.0, 6.0, 7.0, 9.5 ms) + alpha=0 / alpha=1 interpretation',
      '[2.5M] Exact Aging Gantt chart catching BOTH aging events (P1 at t=5 AND P4 preempting P3 at t=12!)',
      '[2M] Accurate CT/TAT/WT table for all 4 processes with aging',
      '[1M] Correct no-aging baseline showing P1 WT dropping from 13 ms to 4 ms'
    ],
    sourceNote: 'EXAM Mid-Sem Numerical — Priority Aging & Burst Prediction'
  },
  {
    id: 'ceq-23',
    topicId: 'cpu-scheduling',
    question:
      'State the 5 design rules of a **Multi-Level Feedback Queue (MLFQ)** scheduler (Arpaci-Dusseau / OSTEP formulation). Trace how MLFQ automatically separates an interactive I/O-bound editor from a long CPU-bound video encoder without knowing burst times in advance, and explain the exact rule changes that defeat (i) **starvation** and (ii) **scheduler gaming**.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. The 5 Rules of Modern MLFQ\n' +
      '- **Rule 1**: If $\\text{Priority}(A) > \\text{Priority}(B)$, $A$ runs ($B$ doesn\'t).\n' +
      '- **Rule 2**: If $\\text{Priority}(A) = \\text{Priority}(B)$, $A$ and $B$ run in **Round Robin** using that queue\'s time slice (higher queues have shorter quanta, e.g., $8\\text{ ms} \\to 16\\text{ ms} \\to 32\\text{ ms}$).\n' +
      '- **Rule 3**: When a job enters the system, it is placed at the **highest priority** (optimistically assuming it is short/interactive).\n' +
      '- **Rule 4 (Revised Anti-Gaming Accounting)**: Once a job uses up its **total time allotment** at a given level (*regardless of how many times it voluntarily yielded the CPU for I/O!*), its priority is **demoted** by one level.\n' +
      '- **Rule 5 (Anti-Starvation Priority Boost)**: After a periodic interval $S$ (e.g., $S = 200\\text{ ms}$), **move ALL jobs in the system back to the topmost queue**.\n\n' +
      '### 2. Automatic Workload Separation Trace\n' +
      '- **Interactive Editor** (1 ms CPU burst -> 50 ms keyboard wait): Starts at top queue $Q_2$, finishes its 1 ms burst well within its 8 ms slice, yields for I/O, and stays near the top for instant keystroke response.\n' +
      '- **Video Encoder** (continuous CPU): Starts at $Q_2$, burns its full 8 ms allotment -> demotes to $Q_1$ (16 ms) -> burns 16 ms -> sinks to bottom queue $Q_0$ (32 ms), running efficiently with low context-switch overhead whenever the interactive job sleeps.\n\n' +
      '### 3. Defeating Both Pathologies\n' +
      '1. **Defeating Starvation (Rule 5)**: Without Priority Boost $S$, dozens of interactive jobs keep $Q_2$ busy so the Video Encoder at $Q_0$ NEVER runs—AND if a CPU-bound job later turns interactive, it would stay trapped at $Q_0$! Periodic boost $S$ guarantees every job receives top-queue service and adapts to phase changes.\n' +
      '2. **Defeating Gaming (Rule 4)**: Under naive MLFQ (resetting the slice whenever a job yields), an adversarial process could run for 7.9 ms of an 8 ms quantum, issue a dummy 1-byte `read()` to yield, and monopolize **99% of the CPU at top priority forever**! Tracking **cumulative time allotment** at each level closes this loophole completely.',
    markingRubric: [
      '[3M] Accurate statement of all 5 MLFQ rules (including revised Rule 4 and Rule 5)',
      '[2M] Clear behavioral trace contrasting interactive I/O-bound vs long CPU-bound jobs',
      '[1.5M] Starvation & phase-change justification for periodic Priority Boost $S$',
      '[1.5M] Gaming exploit trace (yielding at 99% of slice) and cumulative-allotment fix'
    ],
    sourceNote: 'EXAM End-Sem — OSTEP Ch. 8 & Silberschatz Ch. 5'
  },
  {
    id: 'ceq-24',
    topicId: 'cpu-scheduling',
    question:
      '(a) **Linux CFS `vruntime` Math**: Two CPU-bound tasks $A$ (`nice = 0`, weight $w_0 = 1024$) and $B$ (`nice = +5`, weight $w_5 = 335$) share 1 core with `sched_latency = 24 ms`. Compute each task\'s physical time slice ($t_A, t_B$) in one scheduling epoch, and calculate $\\Delta \\text{vruntime}_A$ and $\\Delta \\text{vruntime}_B$ to prove mathematically that CFS keeps both tasks\' virtual clocks synchronized.\n(b) **Real-Time RMS vs EDF Schedulability**: Consider two periodic real-time tasks $T_1(C_1 = 20, P_1 = 50)$ and $T_2(C_2 = 35, P_2 = 80)$ (deadlines = periods). Evaluate CPU utilization, the Liu–Layland RMS sufficient bound, exact RMS Response-Time Analysis (RTA), and EDF schedulability.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Numerical',
    difficulty: 'Challenge+',
    solution:
      '### (a) Linux CFS Proportional Slice & `vruntime` Synchronization Proof\n' +
      '- Total runqueue weight: $W = w_A + w_B = 1024 + 335 = 1,359$.\n' +
      '- Allocated physical time slices in `sched_latency = 24 ms`:\n' +
      '  $$t_A = 24 \\times \\frac{1024}{1359} = \\frac{24576}{1359} \\approx \\mathbf{18.084\\text{ ms}}$$\n' +
      '  $$t_B = 24 \\times \\frac{335}{1359} = \\frac{8040}{1359} \\approx \\mathbf{5.916\\text{ ms}}$$\n' +
      '  *(Check: $18.084 + 5.916 = 24.000\\text{ ms}$ ✓; $A$ gets 75.35% CPU, $B$ gets 24.65% CPU.)*\n' +
      '- `vruntime` increments ($\\Delta v_i = t_i \\times \\frac{w_0}{w_i}$):\n' +
      '  $$\\Delta v_A = t_A \\times \\frac{1024}{1024} = 24 \\times \\frac{1024}{1359} \\approx \\mathbf{18.084\\text{ ms}}$$\n' +
      '  $$\\Delta v_B = t_B \\times \\frac{1024}{335} = \\left(24 \\times \\frac{335}{1359}\\right) \\times \\frac{1024}{335} = 24 \\times \\frac{1024}{1359} \\approx \\mathbf{18.084\\text{ ms}}$$\n' +
      '- **Proof**: The task weight $w_i$ cancels identically! Both tasks advance by the **exact same $\\Delta v = 18.084\\text{ ms}$**, proving CFS\'s Red-Black tree maintains exact proportional fairness across arbitrary `nice` weights.\n\n' +
      '### (b) Real-Time Scheduling: RMS vs EDF\n' +
      '1. **Total CPU Utilization**:\n' +
      '   $$U = \\frac{20}{50} + \\frac{35}{80} = 0.40 + 0.4375 = \\mathbf{0.8375\\ (83.75\\%)}$$\n' +
      '2. **EDF Schedulability**: Necessary & sufficient condition is $U \\le 1.0$. Since $0.8375 \\le 1.0$, the task set is **SCHEDULABLE under EDF**.\n' +
      '3. **RMS Liu–Layland Bound ($n = 2$)**:\n' +
      '   $$U_{\\text{LL}}(2) = 2(2^{1/2} - 1) \\approx \\mathbf{0.8284\\ (82.84\\%)}$$\n' +
      '   Since $0.8375 > 0.8284$, the sufficient test is **INCONCLUSIVE** (do NOT blindly conclude unschedulable!).\n' +
      '4. **Exact RMS Response-Time Analysis (RTA)** ($T_1$ has higher priority since $P_1 = 50 < P_2 = 80$):\n' +
      '   - $T_1$: $R_1 = C_1 = 20 \\le 50$ ✓.\n' +
      '   - $T_2$: Solve $R_2^{(k+1)} = C_2 + \\lceil R_2^{(k)} / P_1 \\rceil C_1$ starting from $R_2^{(0)} = 35$:\n' +
      '     - $R_2^{(1)} = 35 + \\lceil 35 / 50 \\rceil \\cdot 20 = 35 + 1(20) = 55$\n' +
      '     - $R_2^{(2)} = 35 + \\lceil 55 / 50 \\rceil \\cdot 20 = 35 + 2(20) = 75$\n' +
      '     - $R_2^{(3)} = 35 + \\lceil 75 / 50 \\rceil \\cdot 20 = 35 + 2(20) = \\mathbf{75}$ (converged!)\n' +
      '   - Since worst-case response time $R_2 = 75 \\le D_2 = 80$, the task set **IS ALSO SCHEDULABLE under RMS** (demonstrating that Liu–Layland is sufficient, NOT necessary!).',
    markingRubric: [
      '[2M] Exact CFS slices (tA = 18.084 ms, tB = 5.916 ms)',
      '[2M] Algebraic cancellation proving Delta_vA == Delta_vB == 18.084 ms',
      '[1.5M] Correct U = 0.8375, EDF = Schedulable, and Liu-Layland bound = 0.8284 (inconclusive)',
      '[2.5M] Exact iterative RTA fixed-point (35 -> 55 -> 75 <= 80) proving RMS IS schedulable'
    ],
    sourceNote: 'EXAM End-Sem Challenge — Linux CFS & Real-Time Scheduling'
  },
  // =========================================================================
  // TOPIC 7: MEMORY & VIRTUAL MEMORY (5 exam questions)
  // =========================================================================
  {
    id: 'ceq-25',
    topicId: 'memory-virtual-memory',
    question:
      'A 64-bit processor uses 39-bit virtual addresses (Sv39-style), 36-bit physical addresses, a 4 KiB ($2^{12}$ B) page size, and 8-byte Page Table Entries (PTEs).\n(a) Compute the number of virtual pages, physical frames, and the exact size of a flat single-level page table.\n(b) Design a multi-level page table where every table fits in exactly one 4 KiB frame: find the number of levels and exact bit split.\n(c) Suppose a process actually uses only **16 MiB** of contiguous code/heap at the bottom of virtual memory (`0x0..`) and **4 MiB** of contiguous stack at the very top of virtual memory. Calculate the **exact total RAM** consumed by all allocated page tables for this process, and the memory savings factor vs a flat page table.',
    examType: 'Mid-Sem',
    marks: 10,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '### (a) Flat Page Table Dimensions\n' +
      '- Page offset bits: $\\log_2(4096) = \\mathbf{12\\text{ bits}}$.\n' +
      '- Virtual Page Number (VPN): $39 - 12 = \\mathbf{27\\text{ bits}} \\implies \\mathbf{2^{27}}$ virtual pages ($134,217,728$ pages).\n' +
      '- Physical Frame Number (PFN): $36 - 12 = \\mathbf{24\\text{ bits}} \\implies \\mathbf{2^{24}}$ physical frames ($16,777,216$ frames, 64 GiB physical RAM).\n' +
      '- Flat single-level page table size:\n' +
      '  $$2^{27} \\text{ entries} \\times 8\\text{ bytes/entry} = 2^{30}\\text{ bytes} = \\mathbf{1\\text{ GiB per process!}}$$\n\n' +
      '### (b) Multi-Level Page Table Design\n' +
      '- Entries per 4 KiB page table frame:\n' +
      '  $$E = \\frac{4096\\text{ B}}{8\\text{ B}} = 512 = 2^9 \\implies \\mathbf{9\\text{ index bits per level}}$$\n' +
      '- Number of levels required: $\\lceil 27 / 9 \\rceil = \\mathbf{3\\text{ levels}}$ (exact division!).\n' +
      '- **39-bit Virtual Address Split**:\n' +
      '  `[ L1 Root: 9 bits (38..30) | L2 Mid: 9 bits (29..21) | L3 Leaf: 9 bits (20..12) | Offset: 12 bits (11..0) ]`\n' +
      '  *(Check: $9 + 9 + 9 + 12 = 39$ bits ✓.)*\n\n' +
      '### (c) Exact Page-Table Memory Footprint for the Sparse Process\n' +
      '- Virtual memory spanned by **1 L3 (leaf) table** $= 512 \\times 4\\text{ KiB} = \\mathbf{2\\text{ MiB}}$.\n' +
      '- Virtual memory spanned by **1 L2 table** $= 512 \\times 2\\text{ MiB} = \\mathbf{1\\text{ GiB}}$.\n' +
      '- **Allocated Tables**:\n' +
      '  1. **L1 Root Table**: **1 table** (always allocated).\n' +
      '  2. **Bottom Region (16 MiB at `0x0`)**:\n' +
      '     - Fits inside the first 1 GiB slot (`L1[0]`) -> needs **1 L2 table**.\n' +
      '     - Number of L3 tables = $16\\text{ MiB} / 2\\text{ MiB} = \\mathbf{8\\text{ L3 tables}}$.\n' +
      '  3. **Top Region (4 MiB at top of VA space)**:\n' +
      '     - Fits inside the last 1 GiB slot (`L1[511]`) -> needs **1 L2 table**.\n' +
      '     - Number of L3 tables = $4\\text{ MiB} / 2\\text{ MiB} = \\mathbf{2\\text{ L3 tables}}$.\n' +
      '- **Grand Total Page Tables**: $1\\text{ (L1)} + 2\\text{ (L2)} + (8 + 2)\\text{ (L3)} = \\mathbf{13\\text{ tables}}$.\n' +
      '- **Total Page-Table RAM**: $13 \\times 4\\text{ KiB} = \\mathbf{52\\text{ KiB}}$!\n' +
      '- **Savings Ratio vs 1 GiB Flat Table**:\n' +
      '  $$\\frac{1\\text{ GiB}}{52\\text{ KiB}} = \\frac{1,048,576\\text{ KiB}}{52\\text{ KiB}} \\approx \\mathbf{20,164.9\\times\\text{ reduction!}}$$',
    markingRubric: [
      '[2M] Exact virtual pages (2^27), physical frames (2^24), and flat table size (1 GiB)',
      '[2M] Correct 512 entries/table -> 3 levels with exact 9+9+9+12 bit split',
      '[4M] Exact sparse table accounting: 1 L1 + 2 L2 + 8 bottom L3 + 2 top L3 = 13 tables = 52 KiB',
      '[2M] Correct coverage derivation (2 MiB/L3, 1 GiB/L2) and ~20,165x savings factor'
    ],
    sourceNote: 'EXAM Mid-Sem / End-Sem Core — Multi-Level Paging (Sv39)'
  },
  {
    id: 'ceq-26',
    topicId: 'memory-virtual-memory',
    question:
      'A 2-level paged virtual memory system performs sequential TLB lookups taking $T_{\\text{TLB}} = 10\\text{ ns}$, with RAM access time $T_{\\text{mem}} = 100\\text{ ns}$ and TLB hit ratio $h = 90\\%$.\n(a) Compute the fault-free Effective Access Time ($\\text{EAT}_0$).\n(b) Now suppose $p = 0.0001$ ($10^{-4}$) of all memory references trigger a page fault. Servicing a page fault takes $8\\text{ ms}$ if the replaced victim frame is clean, and $20\\text{ ms}$ if the victim frame is dirty. If $40\\%$ of victim frames are dirty, compute: (i) average page fault service time $T_{\\text{PF}}$, (ii) the new Effective Access Time, and (iii) the maximum allowable page-fault rate $p_{\\max}$ so that total EAT degrades by **at most 10%** over $\\text{EAT}_0$.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '### (a) Fault-Free Effective Access Time ($\\text{EAT}_0$)\n' +
      '- **TLB Hit ($h = 0.90$)**: TLB lookup + 1 RAM read for data:\n' +
      '  $$T_{\\text{hit}} = 10 + 100 = 110\\text{ ns}$$\n' +
      '- **TLB Miss ($1 - h = 0.10$)**: TLB lookup + **2 RAM reads** (2-level page table walk) + 1 RAM read for data:\n' +
      '  $$T_{\\text{miss}} = 10 + 2(100) + 100 = 310\\text{ ns}$$\n' +
      '- **Fault-Free EAT**:\n' +
      '  $$\\text{EAT}_0 = 0.90(110) + 0.10(310) = 99 + 31 = \\mathbf{130\\text{ ns}}$$\n\n' +
      '### (b) Page-Fault Adjusted EAT & Max Fault Rate $p_{\\max}$\n' +
      '1. **Average Page Fault Service Time ($T_{\\text{PF}}$)**:\n' +
      '   - $60\\%$ clean ($8\\text{ ms}$), $40\\%$ dirty ($20\\text{ ms}$):\n' +
      '   $$T_{\\text{PF}} = 0.60(8\\text{ ms}) + 0.40(20\\text{ ms}) = 4.8 + 8.0 = \\mathbf{12.8\\text{ ms}} = 12,800,000\\text{ ns}$$\n' +
      '2. **New EAT with $p = 10^{-4}$**:\n' +
      '   $$\\text{EAT} = (1 - p)\\cdot \\text{EAT}_0 + p \\cdot T_{\\text{PF}}$$\n' +
      '   $$\\text{EAT} = 0.9999(130) + 0.0001(12,800,000) = 129.987 + 1,280 = \\mathbf{1,409.987\\text{ ns}} \\approx 1.41\\ \\mu\\text{s}$$\n' +
      '   *(Just 1 page fault in 10,000 accesses causes a **$10.85\\times$** slowdown!)*\n' +
      '3. **Maximum Fault Rate $p_{\\max}$ for $\\le 10\\%$ Degradation**:\n' +
      '   - Target upper bound: $1.10 \\times 130 = 143\\text{ ns}$.\n' +
      '   - Solve $(1 - p_{\\max})(130) + p_{\\max}(12,800,000) \\le 143$:\n' +
      '   $$130 + p_{\\max}(12,800,000 - 130) \\le 143 \\implies p_{\\max} \\le \\frac{13}{12,799,870} \\approx \\mathbf{1.0156 \\times 10^{-6}}$$\n' +
      '   *(The system must experience fewer than **1 page fault per ~984,605 memory accesses** to stay within 10% overhead!)*',
    markingRubric: [
      '[2M] Exact 2-level TLB miss cost (310 ns) and fault-free EAT_0 = 130 ns',
      '[2M] Exact weighted page-fault service time T_PF = 12.8 ms (12,800,000 ns)',
      '[2M] Exact new EAT = 1,409.987 ns (~1.41 us)',
      '[2M] Exact inequality setup and p_max <= 1.0156 x 10^-6 (< 1 fault per 984,605 refs)'
    ],
    sourceNote: 'EXAM Mid-Sem / End-Sem Numerical — Silberschatz Ch. 9–10'
  },
  {
    id: 'ceq-27',
    topicId: 'memory-virtual-memory',
    question:
      'Consider the 12-page reference string: `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`.\n(a) Compute the exact frame-by-frame trace and total page faults for **FIFO**, **LRU**, and **Optimal (OPT)** using **3 frames** AND **4 frames**.\n(b) Explicitly identify **Belady\'s Anomaly** in your results, and explain mathematically using the **Stack Algorithm Inclusion Property** why LRU and Optimal can NEVER suffer from Belady\'s Anomaly.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '### (a) Exact Page Replacement Fault Counts (`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`)\n' +
      '1. **FIFO ($f = 3$ frames)** -> **9 Page Faults** (3 hits):\n' +
      '   `1(F:[1]) 2(F:[1,2]) 3(F:[1,2,3]) 4(F:evict 1->[4,2,3]) 1(F:evict 2->[4,1,3]) 2(F:evict 3->[4,1,2]) 5(F:evict 4->[5,1,2]) 1(H) 2(H) 3(F:evict 1->[5,3,2]) 4(F:evict 2->[5,3,4]) 5(H)`\n' +
      '2. **FIFO ($f = 4$ frames)** -> **10 Page Faults** (2 hits) — **BELADY\'S ANOMALY!**\n' +
      '   `1(F) 2(F) 3(F) 4(F:[1,2,3,4]) 1(H) 2(H) 5(F:evict 1->[5,2,3,4]) 1(F:evict 2->[5,1,3,4]) 2(F:evict 3->[5,1,2,4]) 3(F:evict 4->[5,1,2,3]) 4(F:evict 5->[4,1,2,3]) 5(F:evict 1->[4,5,2,3])`\n' +
      '3. **LRU ($f = 3$ frames)** -> **10 Page Faults** (2 hits):\n' +
      '   `1(F) 2(F) 3(F) 4(F:evict 1->{2,3,4}) 1(F:evict 2->{3,4,1}) 2(F:evict 3->{4,1,2}) 5(F:evict 4->{1,2,5}) 1(H) 2(H) 3(F:evict 5->{1,2,3}) 4(F:evict 1->{2,3,4}) 5(F:evict 2->{3,4,5})`\n' +
      '4. **LRU ($f = 4$ frames)** -> **8 Page Faults** (4 hits):\n' +
      '   `1(F) 2(F) 3(F) 4(F) 1(H) 2(H) 5(F:evict 3->{4,1,2,5}) 1(H) 2(H) 3(F:evict 4->{5,1,2,3}) 4(F:evict 5->{1,2,3,4}) 5(F:evict 1->{2,3,4,5})`\n' +
      '5. **Optimal ($f = 3$ frames)** -> **7 Page Faults** (5 hits):\n' +
      '   `1(F) 2(F) 3(F) 4(F:evict 3->{1,2,4}) 1(H) 2(H) 5(F:evict 4->{1,2,5}) 1(H) 2(H) 3(F:evict 1->{3,2,5}) 4(F:evict 2->{3,4,5}) 5(H)`\n' +
      '6. **Optimal ($f = 4$ frames)** -> **6 Page Faults** (6 hits):\n' +
      '   `1(F) 2(F) 3(F) 4(F) 1(H) 2(H) 5(F:evict 4->{1,2,3,5}) 1(H) 2(H) 3(H) 4(F:evict 1->{4,2,3,5}) 5(H)`\n\n' +
      '| Algorithm | 3 Frames | 4 Frames | Monotonic? |\n' +
      '|---|---:|---:|---|\n' +
      '| **FIFO** | **9** | **10** | **NO (Belady\'s Anomaly: +1 fault!)** |\n' +
      '| **LRU** | **10** | **8** | Yes (-2 faults) |\n' +
      '| **Optimal** | **7** | **6** | Yes (-1 fault) |\n\n' +
      '### (b) Stack Algorithm Inclusion Property Proof\n' +
      '- **Belady\'s Anomaly** occurs when giving a process *more* physical frames counterintuitively *increases* page faults (here FIFO jumps from `9 -> 10`!). Notice at reference #10 (`page 3`), FIFO-3 holds `{5, 1, 2}` while FIFO-4 holds `{5, 1, 2, 4}`—`{5, 1, 2}` is a subset here, yet earlier at ref #7 (`page 5`), FIFO-3 held `{5, 1, 2}` while FIFO-4 evicted `1` leaving `{5, 2, 3, 4}`: **`1` is in FIFO-3 but NOT in FIFO-4!**\n' +
      '- **Inclusion Property**: A replacement policy is a **Stack Algorithm** if at every step $t$, the set of resident pages with $n$ frames is ALWAYS a subset of the resident pages with $n + 1$ frames: $B(n, t) \\subseteq B(n + 1, t)$.\n' +
      '- **LRU** always keeps the $n$ most recently used pages (independent of $n$!), so the top-$n$ pages are trivially a subset of the top-$(n+1)$ pages. **Optimal** always keeps the $n$ pages needed soonest in the future (also independent of $n$). Hence any hit in $n$ frames is **guaranteed** to be a hit in $n + 1$ frames, proving $F(n + 1) \\le F(n)$ strictly—Belady\'s Anomaly is mathematically impossible!',
    markingRubric: [
      '[3M] Exact FIFO traces for 3 frames (9 faults) and 4 frames (10 faults) clearly flagging Belady\'s Anomaly',
      '[2.5M] Exact LRU traces for 3 frames (10 faults) and 4 frames (8 faults)',
      '[2.5M] Exact Optimal traces for 3 frames (7 faults) and 4 frames (6 faults)',
      '[2M] Formal Stack Inclusion Property proof ($B(n,t) \\subseteq B(n+1,t)$) explaining why LRU/OPT are immune while FIFO fails'
    ],
    sourceNote: 'EXAM End-Sem Classic — Page Replacement & Belady\'s Anomaly'
  },
  {
    id: 'ceq-28',
    topicId: 'memory-virtual-memory',
    question:
      'Define **Thrashing** and explain why a naive OS scheduler that raises the degree of multiprogramming whenever CPU utilization drops makes thrashing catastrophically worse. Compare **Denning\'s Working-Set Model** ($W(t, \\Delta)$) and the **Page-Fault Frequency (PFF)** strategy for controlling thrashing, and contrast **local** vs **global** page replacement.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Thrashing & The Positive-Feedback Collapse Loop\n' +
      '- **Thrashing** occurs when processes spend more time paging (swapping pages to/from disk) than executing useful instructions, causing CPU utilization to plunge toward ~0% while disk I/O saturates at 100%.\n' +
      '- **The Vicious Feedback Loop**:\n' +
      '  1. Combined working sets exceed physical RAM frames -> processes begin faulting heavily and blocking on disk I/O.\n' +
      '  2. Ready queue empties -> CPU utilization plunges.\n' +
      '  3. A naive long-term scheduler sees low CPU utilization and **admits EVEN MORE processes** to increase CPU load!\n' +
      '  4. Under **global replacement**, new processes steal active frames from existing processes -> fault rates explode exponentially -> system collapses into total thrashing!\n\n' +
      '### 2. Local vs Global Replacement\n' +
      '- **Global Replacement**: A faulting process can steal frames from *any* process (higher throughput normally, but lets one thrashing process drag the entire OS down).\n' +
      '- **Local Replacement**: Each process only evicts its own allocated frames (contains thrashing to the offending process, though disk swap bandwidth is still shared).\n\n' +
      '### 3. Thrashing Control Algorithms\n' +
      '1. **Denning\'s Working-Set Model**:\n' +
      '   - Defines $WSS_i = |W(t, \\Delta)|$ = number of distinct pages referenced by process $P_i$ during the last $\\Delta$ memory references (exploiting **locality of reference**).\n' +
      '   - Total demand $D = \\sum_i WSS_i$. Compare against total available frames $m$:\n' +
      '     - If $D \\le m$: allocate $WSS_i$ frames to each process.\n' +
      '     - If $D > m$: **Thrashing is guaranteed!** The OS **suspends/swaps out** one or more processes and redistributes their frames until $D \\le m$.\n' +
      '   - *Trade-off*: Choosing $\\Delta$ too small misses the locality; too large spans multiple phases; exact tracking requires hardware reference-bit approximations.\n' +
      '2. **Page-Fault Frequency (PFF) Strategy**:\n' +
      '   - Directly monitors each process\'s actual page-fault rate against two hysteresis thresholds (**Upper Bound** and **Lower Bound**):\n' +
      '     - Fault rate $>$ Upper Bound -> **allocate another frame** to this process (if no free frames exist, **suspend a process**).\n' +
      '     - Fault rate $<$ Lower Bound -> **reclaim a frame** from this process.\n' +
      '   - Far simpler to implement in real kernels than exact $\\Delta$-window tracking.',
    markingRubric: [
      '[2.5M] Clear definition of thrashing and the positive-feedback multiprogramming collapse curve',
      '[1.5M] Crisp contrast between Local vs Global page replacement',
      '[2M] Working-Set Model ($W(t,\\Delta)$, $D = \\sum WSS_i > m$ suspension trigger, $\\Delta$ sensitivity)',
      '[2M] Page-Fault Frequency (PFF) upper/lower hysteresis bounds and suspend fallback'
    ],
    sourceNote: 'EXAM End-Sem — Silberschatz Ch. 10 Virtual Memory'
  },
  {
    id: 'ceq-29',
    topicId: 'memory-virtual-memory',
    question:
      '(a) Given contiguous memory partitions (holes) in order: `100 KB, 500 KB, 200 KB, 300 KB, 600 KB`, show how **First-Fit**, **Best-Fit**, and **Worst-Fit** allocate sequential process requests of `212 KB, 417 KB, 112 KB, 426 KB`. Which algorithm(s) satisfy all 4 requests?\n(b) Trace a **Binary Buddy Allocator** starting from a single `1024 KB` free block (`[0, 1024)`) through: `alloc A (100 KB)`, `alloc B (240 KB)`, `alloc C (64 KB)`, `free A`, `free C`. Compute internal fragmentation for each allocation and state the final coalesced free blocks.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '### (a) Dynamic Partition Placement (`100, 500, 200, 300, 600` KB)\n' +
      '1. **First-Fit**:\n' +
      '   - `212 KB` -> `500 KB` hole (rem `288`): `[100, 288, 200, 300, 600]`\n' +
      '   - `417 KB` -> `600 KB` hole (rem `183`): `[100, 288, 200, 300, 183]`\n' +
      '   - `112 KB` -> `288 KB` hole (rem `176`): `[100, 176, 200, 300, 183]`\n' +
      '   - `426 KB` -> **FAILS!** (Max remaining hole is `300 KB` despite `959 KB` total free — classic external fragmentation!)\n' +
      '2. **Best-Fit**:\n' +
      '   - `212 KB` -> `300 KB` hole (rem `88`): `[100, 500, 200, 88, 600]`\n' +
      '   - `417 KB` -> `500 KB` hole (rem `83`): `[100, 83, 200, 88, 600]`\n' +
      '   - `112 KB` -> `200 KB` hole (rem `88`): `[100, 83, 88, 88, 600]`\n' +
      '   - `426 KB` -> `600 KB` hole (rem `174`): `[100, 83, 88, 88, 174]` -> **ALL 4 SATISFIED!**\n' +
      '3. **Worst-Fit**:\n' +
      '   - `212 KB` -> `600 KB` hole (rem `388`): `[100, 500, 200, 300, 388]`\n' +
      '   - `417 KB` -> `500 KB` hole (rem `83`): `[100, 83, 200, 300, 388]`\n' +
      '   - `112 KB` -> `388 KB` hole (rem `276`): `[100, 83, 200, 300, 276]`\n' +
      '   - `426 KB` -> **FAILS!** (Max remaining hole is `300 KB`).\n' +
      '- **Result**: **ONLY Best-Fit** satisfies all 4 requests.\n\n' +
      '### (b) Binary Buddy System Trace (`1024 KB` initial block)\n' +
      '1. **`alloc A (100 KB)`**: Rounds up to $2^7 = \\mathbf{128\\text{ KB}}$. Split `1024 -> 512+512 -> 256+256 -> 128+128`.\n' +
      '   - `A` gets **`[0, 128)`** (Internal frag = $128 - 100 = \\mathbf{28\\text{ KB}}$).\n' +
      '   - Free blocks: `[128, 256)` (128K), `[256, 512)` (256K), `[512, 1024)` (512K).\n' +
      '2. **`alloc B (240 KB)`**: Rounds up to $2^8 = \\mathbf{256\\text{ KB}}$.\n' +
      '   - `B` gets **`[256, 512)`** (Internal frag = $256 - 240 = \\mathbf{16\\text{ KB}}$).\n' +
      '   - Free blocks: `[128, 256)` (128K), `[512, 1024)` (512K).\n' +
      '3. **`alloc C (64 KB)`**: Rounds up to $2^6 = \\mathbf{64\\text{ KB}}$. Split `[128, 256) -> [128, 192) + [192, 256)`.\n' +
      '   - `C` gets **`[128, 192)`** (Internal frag = $64 - 64 = \\mathbf{0\\text{ KB}}$).\n' +
      '   - Free blocks: `[192, 256)` (64K), `[512, 1024)` (512K).\n' +
      '4. **`free A` (`[0, 128)`)**: Its 128K buddy (`0 XOR 128 = 128` -> `[128, 256)`) is currently split/partially occupied by `C`, so **NO coalescing yet**! Free: `[0, 128)`, `[192, 256)`, `[512, 1024)`.\n' +
      '5. **`free C` (`[128, 192)`)**:\n' +
      '   - Coalesces with 64K buddy (`128 XOR 64 = 192` -> `[192, 256)`) to form **`[128, 256)` (128K)**.\n' +
      '   - Cascade! `[128, 256)` IMMEDIATELY coalesces with its free 128K buddy (`128 XOR 128 = 0` -> `[0, 128)`) to form **`[0, 256)` (256K)**!\n' +
      '   - Stops here because its 256K buddy `[256, 512)` is still held by `B`.\n' +
      '- **Final State**: `B` occupies `[256, 512)`; Free blocks are **`[0, 256)` (256 KB)** and **`[512, 1024)` (512 KB)**.',
    markingRubric: [
      '[4M] Exact First-Fit (fails 426), Best-Fit (all 4 succeed), and Worst-Fit (fails 426) hole evolution',
      '[2M] Exact Buddy splits and internal fragmentation (A: 28 KB, B: 16 KB, C: 0 KB)',
      '[2M] Exact `free A` (no merge) and cascading `free C` buddy coalescing -> final free `[0,256)` & `[512,1024)`'
    ],
    sourceNote: 'EXAM Mid-Sem Numerical — Silberschatz Ch. 9 Contiguous & Buddy Allocation'
  },

  // =========================================================================
  // TOPIC 8: STORAGE & FILE SYSTEMS (5 exam questions)
  // =========================================================================
  {
    id: 'ceq-30',
    topicId: 'storage-file-systems',
    question:
      'A disk drive has 200 cylinders numbered `0` through `199`. The disk head is currently positioned at cylinder **`53`** and moving toward **higher cylinder numbers (increasing direction)**. The pending request queue is: `98, 183, 37, 122, 14, 124, 65, 67`.\nCompute the exact service order and total head movement (in cylinders) for:\n(a) **SSTF** (Shortest Seek Time First)\n(b) **SCAN** (Elevator)\n(c) **C-SCAN** (Circular SCAN — clearly report both total movement including return sweep and service-only movement)\n(d) **LOOK**',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '*(Sorted request set: `14, 37, 65, 67, 98, 122, 124, 183`. Initial head = `53`, moving UP toward `199`.)*\n\n' +
      '### (a) SSTF (Always pick closest unserviced cylinder)\n' +
      '- Sequence: `53 -> 65 -> 67 -> 37 -> 14 -> 98 -> 122 -> 124 -> 183`\n' +
      '- Step distances:\n' +
      '  - $|65 - 53| = 12$, $|67 - 65| = 2$, $|37 - 67| = 30$, $|14 - 37| = 23$,\n' +
      '  - $|98 - 14| = 84$, $|122 - 98| = 24$, $|124 - 122| = 2$, $|183 - 124| = 59$.\n' +
      '- **Total SSTF** $= 12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = (67 - 53) + (67 - 14) + (183 - 14) = 14 + 53 + 169 = \\mathbf{236\\text{ cylinders}}$.\n\n' +
      '### (b) SCAN (Sweep up to end cylinder `199`, then reverse down)\n' +
      '- Sequence: `53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> (199) -> 37 -> 14`\n' +
      '- **Total SCAN** $= (199 - 53) + (199 - 14) = 146 + 185 = \\mathbf{331\\text{ cylinders}}$.\n\n' +
      '### (c) C-SCAN (Sweep up to `199`, wrap circularly to `0`, sweep up to `37`)\n' +
      '- Sequence: `53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> (199) -> (0) -> 14 -> 37`\n' +
      '- **Total C-SCAN (including full return sweep `199 -> 0`)**:\n' +
      '  $(199 - 53) + (199 - 0) + (37 - 0) = 146 + 199 + 37 = \\mathbf{382\\text{ cylinders}}$.\n' +
      '- *(Note: Under the textbook convention that excludes the non-servicing fast return jump `199 -> 0`, service movement = $146 + 37 = \\mathbf{183\\text{ cylinders}}$.)*\n\n' +
      '### (d) LOOK (Sweep up to highest request `183`, reverse immediately without touching `199`)\n' +
      '- Sequence: `53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> 37 -> 14`\n' +
      '- **Total LOOK** $= (183 - 53) + (183 - 14) = 130 + 169 = \\mathbf{299\\text{ cylinders}}$.\n' +
      '  *(Check: saves $2 \\times (199 - 183) = 32$ cylinders vs SCAN: $331 - 32 = 299$ ✓!)*',
    markingRubric: [
      '[2.5M] Exact SSTF sequence (`53->65->67->37->14->98->122->124->183`) and total = 236 cylinders',
      '[2.5M] Exact SCAN sequence (hitting 199) and total = 331 cylinders',
      '[2.5M] Exact C-SCAN sequence (199 -> 0 -> 14 -> 37) and total = 382 cylinders (with 183 service-only noted)',
      '[2.5M] Exact LOOK sequence (reversing at 183) and total = 299 cylinders'
    ],
    sourceNote: 'EXAM End-Sem High-Frequency Numerical — Silberschatz Ch. 11 Disk Scheduling'
  },
  {
    id: 'ceq-31',
    topicId: 'storage-file-systems',
    question:
      'A UNIX filesystem uses a **4 KiB (4,096 B)** block size and **4-byte (32-bit)** block pointers. Every inode contains: **12 direct pointers**, **1 single-indirect pointer**, **1 double-indirect pointer**, and **1 triple-indirect pointer**.\n(a) Calculate the exact maximum supported file size (in total data blocks, exact bytes, and TiB), and verify whether 32-bit block addressing restricts this limit.\n(b) Assuming the file\'s inode is already cached in RAM (while no indirect or data blocks are cached), compute the **exact number of disk block reads** required to read byte offset **`5,000,000`** of this file, identifying the exact indirect level and indices traversed.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '### (a) Maximum File Size Calculation\n' +
      '- Pointers per indirect block:\n' +
      '  $$P = \\frac{4096\\text{ B}}{4\\text{ B}} = 1,024 = 2^{10}\\text{ pointers/block}$$\n' +
      '- Addressable data blocks per inode tier:\n' +
      '  1. **Direct (12 pointers)**: $12\\text{ blocks} = 12 \\times 4\\text{ KiB} = \\mathbf{48\\text{ KiB}}$ ($49,152\\text{ B}$)\n' +
      '  2. **Single-Indirect**: $2^{10} = 1,024\\text{ blocks} = 2^{22}\\text{ B} = \\mathbf{4\\text{ MiB}}$ ($4,194,304\\text{ B}$)\n' +
      '  3. **Double-Indirect**: $(2^{10})^2 = 2^{20} = 1,048,576\\text{ blocks} = 2^{32}\\text{ B} = \\mathbf{4\\text{ GiB}}$ ($4,294,967,296\\text{ B}$)\n' +
      '  4. **Triple-Indirect**: $(2^{10})^3 = 2^{30} = 1,073,741,824\\text{ blocks} = 2^{42}\\text{ B} = \\mathbf{4\\text{ TiB}}$ ($4,398,046,511,104\\text{ B}$)\n' +
      '- **Total Maximum Data Blocks**:\n' +
      '  $$12 + 1,024 + 1,048,576 + 1,073,741,824 = \\mathbf{1,074,791,436\\text{ blocks}}$$\n' +
      '- **Exact Maximum File Size**:\n' +
      '  $$4\\text{ TiB} + 4\\text{ GiB} + 4\\text{ MiB} + 48\\text{ KiB} = \\mathbf{4,402,345,721,856\\text{ bytes}} \\approx \\mathbf{4.0039\\text{ TiB}}$$\n' +
      '- **32-Bit Block Pointer Check**: 32-bit block numbers can address up to $2^{32}$ blocks $= 2^{32} \\times 4\\text{ KiB} = 16\\text{ TiB} > 4.0039\\text{ TiB}$. Thus the inode pointer layout (not the 32-bit pointer width) is the limiting bound!\n\n' +
      '### (b) Disk Block Reads for Byte Offset `5,000,000`\n' +
      '- Compute 0-based logical block number and intra-block offset:\n' +
      '  $$\\text{Block \\#} = \\left\\lfloor \\frac{5,000,000}{4,096} \\right\\rfloor = \\mathbf{1,220} \\quad (1,220 \\times 4,096 = 4,997,120;\\text{ byte offset } = 2,880)$$\n' +
      '- Locate block `1,220` across inode ranges:\n' +
      '  - Direct: blocks `0 .. 11` (12 blocks)\n' +
      '  - Single-Indirect: blocks `12 .. 1,035` ($12 + 1,024 - 1 = 1,035$)\n' +
      '  - **Double-Indirect**: blocks `1,036 .. 1,049,611`! Since $1,036 \\le 1,220 \\le 1,049,611$, block `1,220` is in the **Double-Indirect** tier!\n' +
      '- Exact indices inside Double-Indirect ($1,220 - 1,036 = 184$):\n' +
      '  - L1 Double-Indirect slot = $\\lfloor 184 / 1024 \\rfloor = \\mathbf{0}$\n' +
      '  - L2 Indirect slot = $184 \\bmod 1024 = \\mathbf{184}$\n' +
      '- **Disk Reads Required (inode already in RAM)**:\n' +
      '  1. Read L1 Double-Indirect block (fetch slot `0`)\n' +
      '  2. Read L2 Indirect block (fetch slot `184`)\n' +
      '  3. Read target Data block `#1,220`\n' +
      '  - **Total = `3` disk block reads!** *(4 if inode was not cached.)*',
    markingRubric: [
      '[1.5M] Correct pointers per block (P = 1,024 = 2^10)',
      '[3.5M] Exact sizes for all 4 tiers and total: 1,074,791,436 blocks = 4 TiB + 4 GiB + 4 MiB + 48 KiB (4.0039 TiB) + 32-bit check',
      '[3M] Exact logical block index #1,220 and proof it falls in Double-Indirect (offset 184 -> L1[0], L2[184])',
      '[2M] Exact disk read count = 3 reads (L1 indirect + L2 indirect + data block)'
    ],
    sourceNote: 'EXAM End-Sem Classic Numerical — UNIX Inode Structure'
  },
  {
    id: 'ceq-32',
    topicId: 'storage-file-systems',
    question:
      'A storage server has **8 identical 4 TB enterprise HDDs** (32 TB raw).\n(a) Compare **RAID 0**, **RAID 5**, **RAID 6**, and **RAID 10 (1+0)** in a structured table across: usable capacity, guaranteed vs best-case fault tolerance, small random-write I/O penalty, and rebuild risk.\n(b) Explain the **RAID 5 Small-Write Penalty (4 I/Os)** and why **RAID 10** is strongly preferred over RAID 5 for OLTP databases and large multi-TB drives.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### (a) Quantitative Comparison (8 x 4 TB = 32 TB Raw)\n' +
      '| RAID Level | Layout | Usable Capacity | Disk Failures Tolerated | Small Random-Write Penalty | Sequential Read Speed |\n' +
      '|---|---|---:|---|---:|---|\n' +
      '| **RAID 0** | Pure striping | **32 TB** (100%) | **0** (any failure loses all data) | 1 I/O | ~8x |\n' +
      '| **RAID 5** | Striping + rotating XOR parity | **28 TB** ($7 \\times 4$) | **1** disk | **4 I/Os** (Read-Modify-Write) | ~7x |\n' +
      '| **RAID 6** | Striping + dual P+Q parity | **24 TB** ($6 \\times 4$) | **2** simultaneous disks | **6 I/Os** (Read old D,P,Q; Write D,P,Q) | ~6x |\n' +
      '| **RAID 10** | Stripe of 4 mirrored pairs | **16 TB** ($4 \\times 4$) | **1 guaranteed** (up to **4** best-case if 1 per mirror pair!) | **2 I/Os** (Write mirror A & B) | ~8x |\n\n' +
      '### (b) The RAID 5 Small-Write Penalty & Rebuild URE Risk\n' +
      '1. **RAID 5 4-I/O Write Penalty**: Updating a single 4 KB data block $D_{\\text{old}} \\to D_{\\text{new}}$ requires updating that stripe\'s XOR parity block via $P_{\\text{new}} = P_{\\text{old}} \\oplus D_{\\text{old}} \\oplus D_{\\text{new}}$. That forces **4 physical disk I/Os**:\n' +
      '   - Read $D_{\\text{old}}$, Read $P_{\\text{old}}$, Write $D_{\\text{new}}$, Write $P_{\\text{new}}$!\n' +
      '   - By contrast, **RAID 10** simply issues **2 parallel writes** (one to each mirror sibling)—giving **2x the random-write IOPS** of RAID 5 for OLTP databases!\n' +
      '2. **Multi-TB Rebuild Danger (URE & Write Hole)**:\n' +
      '   - When 1 disk dies in a 28 TB RAID 5 array, rebuilding requires reading **all 28 TB** ($2.24 \\times 10^{14}$ bits) from the 7 surviving disks without error. With a typical consumer/SATA Unrecoverable Read Error (URE) rate of $10^{-14}$, the probability of hitting a fatal second-disk read error *during rebuild* is alarmingly high—destroying the entire array!\n' +
      '   - Furthermore, RAID 10 rebuilds only copy 1 single 4 TB mirror partner (much faster, zero parity XOR load) and avoids the classic **RAID 5 write-hole** (torn data/parity update on power loss without BBU/ZFS CoW).',
    markingRubric: [
      '[3M] Exact 8 x 4 TB table: capacities (32/28/24/16 TB), fault tolerance (0 / 1 / 2 / 1-guaranteed up to 4), and write penalties (1/4/6/2 I/Os)',
      '[2.5M] Exact XOR derivation of RAID 5\'s 4-I/O small-write Read-Modify-Write penalty vs RAID 10\'s 2-I/O write',
      '[2.5M] Multi-TB URE rebuild failure math/risk + RAID 5 write-hole justification for RAID 10/RAID 6'
    ],
    sourceNote: 'EXAM End-Sem — Patterson/Gibson/Katz RAID & Silberschatz Ch. 11'
  },
  {
    id: 'ceq-33',
    topicId: 'storage-file-systems',
    question:
      'Appending a new 4 KB block to a file requires updating three on-disk structures: **Data Block ($D$)**, **Inode ($I$)**, and **Block Allocation Bitmap ($B$)**.\n(a) Show all **3 distinct crash-inconsistency anomalies** that occur if power fails mid-update on a non-journaled filesystem (like ext2).\n(b) Trace the exact Write-Ahead Logging (WAL) journal lifecycle (`TxB -> Entries -> TxE -> Checkpoint`) and contrast how **ext4 `data=journal`**, **`data=ordered`**, and **`data=writeback`** behave on crash recovery.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Tough',
    solution:
      '### (a) Three Non-Journaled Crash Inconsistency Anomalies (ext2)\n' +
      'Because disk controllers reorder pending writes arbitrarily, a crash after only 1 or 2 of `{D, I, B}` reach disk creates severe corruption:\n' +
      '1. **Only `B` written** (or `D + B`, missing `I`): Block is marked "allocated" in the bitmap, yet NO inode references it -> **Permanent Storage Space Leak** (orphan block).\n' +
      '2. **Only `I` written** (missing `B` and `D`): Inode points to a block still marked "free" in the bitmap -> future files will allocate the SAME block (**Cross-Linked Corruption**!), AND the file reads uninitialized **stale/garbage bytes** from a deleted file!\n' +
      '3. **`I + B` written, missing `D`**: Filesystem metadata is internally consistent (`fsck` won\'t even complain!), yet the newly appended file contains **stale data left over by another user** (privacy/security leak + silent data corruption).\n\n' +
      '### (b) Ext4 WAL Journaling Lifecycle & 3 Modes\n' +
      '**Ordered Mode (`data=ordered`, Linux ext4 default) Transaction Lifecycle**:\n' +
      '1. **Data Write (Barrier)**: Flush new Data Block $D$ directly to its final on-disk location FIRST.\n' +
      '2. **Journal Write**: Append `[TxB (Transaction Begin)] + [Updated Inode I] + [Updated Bitmap B]` sequentially to the circular journal.\n' +
      '3. **Journal Commit**: After barrier, write `[TxE (Transaction End / Commit block + checksum)]` -> transaction is now **atomically committed**.\n' +
      '4. **Checkpoint**: Lazily write `I` and `B` to their home filesystem locations, then free the journal slot.\n' +
      '- *Crash Recovery*: On mount, scan journal—discard any incomplete transaction missing `TxE`; **redo (replay)** all committed transactions containing `TxE` in milliseconds (no full-disk `fsck`!).\n\n' +
      '**Mode Comparison**:\n' +
      '- **`data=journal`**: Writes `D`, `I`, AND `B` into the journal before checkpointing -> prevents even in-place torn overwrites, but **2x write amplification**.\n' +
      '- **`data=ordered`**: Journals ONLY metadata (`I`, `B`) while enforcing `D` hits disk before `TxE` -> zero double-writing AND prevents Anomaly #3 (stale-data leak on append).\n' +
      '- **`data=writeback`**: Journals ONLY metadata (`I`, `B`) with NO ordering on `D` -> fastest, but **vulnerable to Anomaly #3** (stale deleted blocks exposed after crash)!',
    markingRubric: [
      '[3M] All 3 distinct non-journaled crash anomalies (space leak, cross-linked corruption, stale-data leak) mapped cleanly to `{D, I, B}` subsets',
      '[2.5M] Exact WAL 4-phase sequence (`Data barrier -> TxB+Meta -> TxE Commit -> Checkpoint`) and redo recovery rule',
      '[2.5M] Accurate contrast of `data=journal`, `data=ordered`, and `data=writeback` on performance and crash safety'
    ],
    sourceNote: 'EXAM End-Sem — OSTEP Ch. 42 FSCK & Journaling'
  },
  {
    id: 'ceq-34',
    topicId: 'storage-file-systems',
    question:
      '(a) Compare **Contiguous**, **Linked**, **FAT (File Allocation Table)**, and **Multi-Level Indexed** file allocation methods across random-access speed, external fragmentation, and dynamic file growth.\n(b) Compute the exact size (in MiB) of a **Free-Space Bitmap** for a **1 TiB ($2^{40}$ B)** disk formatted with **4 KiB ($2^{12}$ B)** blocks, and compare Bitmaps vs Linked Free Lists for finding contiguous block runs.',
    examType: 'Quiz / Viva',
    marks: 6,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### (a) File Allocation Comparison\n' +
      '| Method | Random Access (`seek` to block $k$) | External Fragmentation | Dynamic Growth | Reliability / Overhead |\n' +
      '|---|---|---|---|---|\n' +
      '| **Contiguous** | **$O(1)$** (`start + k`) — fastest sequential & random | **Severe** (requires compaction/extents) | Hard (must relocate if adjacent blocks occupied) | Simple; used in ISO-9660/extents |\n' +
      '| **Linked (On-disk)** | **$O(k)$** (must chase $k$ disk block pointers!) | **Zero** | Trivial ($O(1)$ append) | Fragile: 1 corrupt pointer breaks entire tail; wastes pointer bytes per block |\n' +
      '| **FAT (Cached Linked)** | **$O(k)$ in RAM**, **$O(1)$ disk read** (if FAT cached in RAM) | **Zero** | Trivial | FAT table grows huge on multi-TB drives; single point of corruption without backup FAT |\n' +
      '| **Indexed (UNIX Inode)** | **$O(1)$** (at most 1–3 indirect levels) | **Zero** | Easy up to max inode limit | Small overhead for tiny files (direct pointers) + scales to multi-TB |\n\n' +
      '### (b) Free-Space Bitmap Size Calculation (1 TiB Disk, 4 KiB Blocks)\n' +
      '- Total disk blocks:\n' +
      '  $$N_{\\text{blocks}} = \\frac{1\\text{ TiB}}{4\\text{ KiB}} = \\frac{2^{40}\\text{ B}}{2^{12}\\text{ B}} = 2^{28}\\text{ blocks} \\ (268,435,456\\text{ blocks})$$\n' +
      '- At 1 bit per block ($8 = 2^3$ bits per byte):\n' +
      '  $$\\text{Bitmap Size} = \\frac{2^{28}\\text{ bits}}{2^3\\text{ bits/byte}} = 2^{25}\\text{ bytes} = \\mathbf{32\\text{ MiB}}$$\n' +
      '- **Bitmap vs Linked Free List**: A **Bitmap** makes finding $k$ *contiguous* free blocks (critical for ext4 extents & sequential throughput!) effortless using fast CPU bit-scan instructions (`ffs`/`tzcnt`) over a compact RAM-cached array, whereas a **Linked Free List** scatters pointers across disk blocks and cannot easily identify contiguous runs.',
    markingRubric: [
      '[3M] Accurate 4-method comparison table across random access, fragmentation, and file growth',
      '[2M] Exact Free-Space Bitmap math: 2^40 / 2^12 = 2^28 blocks -> 2^25 bytes = 32 MiB',
      '[1M] Clear justification of Bitmap superiority for contiguous extent allocation via CPU bit-ops'
    ],
    sourceNote: 'EXAM Quiz / Viva — Silberschatz Ch. 14 File-System Implementation'
  },

  // =========================================================================
  // TOPIC 9: DISTRIBUTED OPERATING SYSTEMS (5 exam questions)
  // =========================================================================
  {
    id: 'ceq-35',
    topicId: 'distributed-os',
    question:
      '(a) **Cristian\'s Algorithm**: A client queries a UTC time server at local time $T_0 = 10:15:20.100$ and receives reply timestamp $T_{\\text{server}} = 10:15:22.450$ at local time $T_1 = 10:15:20.220$. Given minimum one-way propagation delay $d_{\\min} = 20\\text{ ms}$, calculate the RTT, the synchronized client time, and the exact worst-case accuracy bound ($\\pm\\text{error}$).\n(b) **Berkeley Algorithm**: Coordinator $M$ (`03:00`) polls three nodes and receives timestamps $S_1 = \\text{02:50}$, $S_2 = \\text{03:25}$, and $S_3 = \\text{04:40}$ (ignore negligible RTTs). Given a fault-tolerance outlier threshold of $\\pm 30\\text{ min}$ from $M$, compute the fault-tolerant average time and the exact adjustment sent to each node.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Numerical',
    difficulty: 'Standard',
    solution:
      '### (a) Cristian\'s Algorithm Numerical\n' +
      '- Round-Trip Time:\n' +
      '  $$\\text{RTT} = T_1 - T_0 = 10:15:20.220 - 10:15:20.100 = \\mathbf{120\\text{ ms}}$$\n' +
      '- Estimated one-way delay = $\\text{RTT} / 2 = 60\\text{ ms}$.\n' +
      '- **Synchronized Client Clock**:\n' +
      '  $$T_{\\text{new}} = T_{\\text{server}} + \\frac{\\text{RTT}}{2} = 10:15:22.450 + 0.060 = \\mathbf{10:15:22.510}$$\n' +
      '- **Exact Worst-Case Accuracy Bound**:\n' +
      '  - The earliest the server could have generated $T_{\\text{server}}$ is $T_0 + d_{\\min}$ (making return delay $= \\text{RTT} - d_{\\min} = 100\\text{ ms}$).\n' +
      '  - The latest the server could have generated $T_{\\text{server}}$ is $T_1 - d_{\\min}$ (making return delay $= d_{\\min} = 20\\text{ ms}$).\n' +
      '  - Thus true UTC time at $T_1$ lies strictly in $[T_{\\text{server}} + 20\\text{ ms},\\ T_{\\text{server}} + 100\\text{ ms}]$.\n' +
      '  - Centered at $T_{\\text{server}} + 60\\text{ ms}$, the worst-case accuracy bound is:\n' +
      '    $$\\pm\\left(\\frac{\\text{RTT}}{2} - d_{\\min}\\right) = \\pm(60 - 20) = \\mathbf{\\pm 40\\text{ ms}}$$\n\n' +
      '### (b) Berkeley Algorithm (Fault-Tolerant Internal Sync)\n' +
      '- Express all clocks as offsets relative to Coordinator $M$ (`03:00 = 0 min`):\n' +
      '  - $M = 0\\text{ min}$\n' +
      '  - $S_1 = \\text{02:50} \\to -10\\text{ min}$ (within $\\pm 30\\text{ min}$ ✓)\n' +
      '  - $S_2 = \\text{03:25} \\to +25\\text{ min}$ (within $\\pm 30\\text{ min}$ ✓)\n' +
      '  - $S_3 = \\text{04:40} \\to +100\\text{ min}$ (**OUTLIER** $|+100| > 30\\text{ min}$ -> **DISCARDED** from average!)\n' +
      '- **Fault-Tolerant Average Offset** (over valid nodes $\\{M, S_1, S_2\\}$):\n' +
      '  $$\\Delta_{\\text{avg}} = \\frac{0 + (-10) + (+25)}{3} = \\frac{+15}{3} = \\mathbf{+5\\text{ min}}$$\n' +
      '- Target synchronized cluster time = `03:00 + 5 min` = **`03:05`**.\n' +
      '- **Adjustments Sent by Coordinator $M$**:\n' +
      '  - **$M$**: **`+5 min`** (`03:00 -> 03:05`)\n' +
      '  - **$S_1$**: **`+15 min`** (`02:50 -> 03:05`)\n' +
      '  - **$S_2$**: **`-20 min`** (`03:25 -> 03:05`, applied gradually via **clock slewing**, NOT stepping backward!)\n' +
      '  - **$S_3$**: **`-95 min`** (or flagged faulty / resynchronized to `03:05`).',
    markingRubric: [
      '[2M] Exact Cristian RTT = 120 ms and synchronized time = 10:15:22.510',
      '[2M] Exact Cristian error bound derivation: +/-(RTT/2 - d_min) = +/-40 ms',
      '[2M] Correct outlier rejection of S3 (+100 min) and fault-tolerant average = +5 min (03:05)',
      '[2M] Exact relative adjustments (M: +5, S1: +15, S2: -20, S3: -95) + note on clock slewing for negative deltas'
    ],
    sourceNote: 'EXAM End-Sem Numerical — Tanenbaum Distributed Systems Ch. 6'
  },
  {
    id: 'ceq-36',
    topicId: 'distributed-os',
    question:
      'Three distributed processes $P_1, P_2, P_3$ start with zero clocks. Nine events occur:\n- $e_{11}$: internal at $P_1$; $e_{12}$: $P_1$ sends $m_1$ to $P_2$\n- $e_{21}$: internal at $P_2$; $e_{22}$: $P_2$ receives $m_1$; $e_{23}$: $P_2$ sends $m_2$ to $P_3$\n- $e_{31}$: internal at $P_3$; $e_{32}$: $P_3$ receives $m_2$; $e_{33}$: $P_3$ sends $m_3$ to $P_1$\n- $e_{13}$: $P_1$ receives $m_3$\n(a) Compute BOTH the **Lamport Timestamp $L(e)$** and the **Vector Timestamp $V(e)$** for all 9 events.\n(b) Using your computed timestamps, classify the causal relationship ($\\to$ or $\\parallel$) for pairs $(e_{11}, e_{32})$, $(e_{31}, e_{12})$, and $(e_{21}, e_{13})$, and explicitly use $(e_{31}, e_{12})$ to prove why Lamport\'s converse fails while Vector Clocks succeed.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### (a) Complete Lamport & Vector Clock Table\n' +
      '*Rules*: Local/send increments own slot by 1; receive takes element-wise `max(local, msg)` and increments own slot by 1.\n\n' +
      '| Event | Process & Action | Lamport $L(e)$ | Vector Clock $V(e) = [P_1, P_2, P_3]$ |\n' +
      '|---|---|---:|---|\n' +
      '| $e_{11}$ | $P_1$: internal | `1` | `[1, 0, 0]` |\n' +
      '| $e_{12}$ | $P_1$: send $m_1$ (carries $L=2, V=[2,0,0]$) | `2` | `[2, 0, 0]` |\n' +
      '| $e_{21}$ | $P_2$: internal | `1` | `[0, 1, 0]` |\n' +
      '| $e_{22}$ | $P_2$: recv $m_1$ ($\\max(1,2)+1=3$; $\\max([0,1,0],[2,0,0])+[0,1,0]$) | `3` | `[2, 2, 0]` |\n' +
      '| $e_{23}$ | $P_2$: send $m_2$ (carries $L=4, V=[2,3,0]$) | `4` | `[2, 3, 0]` |\n' +
      '| $e_{31}$ | $P_3$: internal | `1` | `[0, 0, 1]` |\n' +
      '| $e_{32}$ | $P_3$: recv $m_2$ ($\\max(1,4)+1=5$; $\\max([0,0,1],[2,3,0])+[0,0,1]$) | `5` | `[2, 3, 2]` |\n' +
      '| $e_{33}$ | $P_3$: send $m_3$ (carries $L=6, V=[2,3,3]$) | `6` | `[2, 3, 3]` |\n' +
      '| $e_{13}$ | $P_1$: recv $m_3$ ($\\max(2,6)+1=7$; $\\max([2,0,0],[2,3,3])+[1,0,0]$) | `7` | `[3, 3, 3]` |\n\n' +
      '### (b) Happens-Before ($\\to$) vs Concurrency ($\\parallel$) Proof\n' +
      '1. **$(e_{11}, e_{32})$**: $V(e_{11}) = [1,0,0]$ vs $V(e_{32}) = [2,3,2]$. Every component satisfies $1 \\le 2, 0 \\le 3, 0 \\le 2$ with strict inequality -> **$e_{11} \\to e_{32}$ (Causally precedes via $m_1 \\to m_2$)**.\n' +
      '2. **$(e_{21}, e_{13})$**: $V(e_{21}) = [0,1,0] < [3,3,3] = V(e_{13})$ -> **$e_{21} \\to e_{13}$ (Causally precedes via $m_2 \\to m_3$)**.\n' +
      '3. **$(e_{31}, e_{12})$ — Counterexample to Lamport\'s Converse**:\n' +
      '   - Notice Lamport timestamps satisfy **$L(e_{31}) = 1 < L(e_{12}) = 2$**!\n' +
      '   - Someone looking ONLY at Lamport clocks might falsely suspect $e_{31} \\to e_{12}$.\n' +
      '   - Inspecting Vector Clocks: $V(e_{31}) = [0,0,1]$ vs $V(e_{12}) = [2,0,0]$ -> slot 1 has $0 < 2$, while slot 3 has $1 > 0$ (**incomparable**!).\n' +
      '   - Thus **$e_{31} \\parallel e_{12}$ (Strictly Concurrent!)**, proving $L(a) < L(b) \\not\\Rightarrow a \\to b$, whereas Vector Clocks satisfy the exact isomorphism $a \\to b \\iff V(a) < V(b)$.',
    markingRubric: [
      '[3M] Exact Lamport timestamps for all 9 events (1, 2, 1, 3, 4, 1, 5, 6, 7)',
      '[4M] Exact Vector timestamps for all 9 events ending at e13 = [3, 3, 3]',
      '[3M] Accurate causal/concurrent verdict on all 3 pairs plus explicit Lamport-converse counterexample using (e31, e12)'
    ],
    sourceNote: 'EXAM End-Sem Core Trace — Lamport & Vector Clocks'
  },
  {
    id: 'ceq-37',
    topicId: 'distributed-os',
    question:
      'Consider a 3-site distributed system ($S_1, S_2, S_3$) running the **Ricart–Agrawala** mutual exclusion algorithm.\n(a) Trace every `REQUEST`, `REPLY`, and deferred-queue action when $S_1$ requests CS with timestamp `5` and $S_3$ concurrently requests CS with timestamp `3`, while $S_2$ is NOT requesting CS.\n(b) Derive the exact **message complexity per CS entry** and **synchronization delay** of Ricart–Agrawala ($N$ sites) and compare them quantitatively against **Centralized Coordinator** and **Token Ring**.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Derivation / Proof',
    difficulty: 'Standard',
    solution:
      '### (a) Ricart–Agrawala Step-by-Step Trace ($S_1: T=5$, $S_3: T=3$, $S_2$: idle)\n' +
      '1. **Multicast Requests**:\n' +
      '   - $S_1$ sends `REQUEST(5, S1)` to $S_2$ and $S_3$ (needs 2 `REPLY`s).\n' +
      '   - $S_3$ sends `REQUEST(3, S3)` to $S_1$ and $S_2$ (needs 2 `REPLY`s).\n' +
      '2. **At Idle Site $S_2$**: Neither in CS nor requesting -> immediately sends `REPLY` to $S_1$ AND `REPLY` to $S_3$.\n' +
      '3. **At $S_1$ receiving `REQUEST(3, S3)`**: Compare $(3, S_3) < (5, S_1)$ -> $S_3$ has **strictly higher priority**! $S_1$ immediately sends `REPLY` to $S_3$.\n' +
      '4. **At $S_3$ receiving `REQUEST(5, S1)`**: Compare $(3, S_3) < (5, S_1)$ -> $S_3$ wins priority! $S_3$ **DEFERS** replying and appends `S1` to `Deferred_Q(S3)`.\n' +
      '5. **$S_3$ Enters CS**: $S_3$ now has both `REPLY`s (from $S_1$ and $S_2$) -> executes Critical Section while $S_1$ waits with only 1 `REPLY` (from $S_2$).\n' +
      '6. **$S_3$ Exits CS**: $S_3$ flushes `Deferred_Q(S3)` and sends the delayed `REPLY` to $S_1$ -> $S_1$ now holds 2 `REPLY`s and **enters CS**!\n\n' +
      '### (b) Complexity Derivation & Comparison ($N$ Sites, 1-way delay = $T$)\n' +
      '- **Ricart–Agrawala**:\n' +
      '  - *Messages*: $(N - 1)$ `REQUEST`s + $(N - 1)$ `REPLY`s = **`2(N - 1)` messages/CS** (here $2(2) = 4$ messages per site!).\n' +
      '  - *Sync Delay*: When exiting site $S_3$ sends deferred `REPLY` to waiting $S_1$, $S_1$ enters after just **1 message hop = `$T$`**!\n' +
      '| Algorithm | Messages / CS Entry | Synchronization Delay | Single-Node Crash Behavior |\n' +
      '|---|---|---|---|\n' +
      '| **Centralized** | `3` (Req, Grant, Rel) | `2T` (Rel -> Grant) | Coordinator crash halts system (needs election) |\n' +
      '| **Ricart–Agrawala** | `2(N - 1)` | **`T`** (optimal 1-hop!) | **Any single site crash** permanently blocks all future entries |\n' +
      '| **Token Ring** | `1` (heavy load) to `infinity` (idle circulation) | `0` to `(N - 1)T` | Crashed neighbor or lost token breaks ring until repaired |',
    markingRubric: [
      '[4M] Complete Ricart-Agrawala trace showing S3(3) beating S1(5), S1 replying immediately, S3 deferring S1, and S3 flushing Deferred_Q on exit',
      '[2M] Exact derivation of `2(N-1)` messages and `T` synchronization delay',
      '[2M] Accurate comparative table against Centralized (`3`, `2T`) and Token Ring (`1..inf`, `0..(N-1)T`)'
    ],
    sourceNote: 'EXAM End-Sem — Distributed Mutual Exclusion (Singhal & Shivaratri)'
  },
  {
    id: 'ceq-38',
    topicId: 'distributed-os',
    question:
      'Six distributed nodes have unique IDs `{1, 2, 3, 4, 5, 6}`. Current Coordinator `6` crashes suddenly while nodes `{1, 2, 3, 4, 5}` remain alive. Node `2` detects the timeout and initiates an election.\n(a) Trace EVERY message (`ELECTION`, `OK`, `COORDINATOR`) under the **Bully Algorithm** and compute the **exact total message count**.\n(b) Trace the **Ring Election Algorithm** over logical ring `1 -> 2 -> 3 -> 4 -> 5 -> (6 dead) -> 1` initiated by Node `2`, listing the exact message payload at each hop and total message count.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Code / Trace',
    difficulty: 'Standard',
    solution:
      '### (a) Bully Algorithm Trace (`6` crashed; `2` initiates)\n' +
      '1. **Node `2`** sends `ELECTION` to all higher IDs `{3, 4, 5, 6}` (**4 messages**).\n' +
      '   - `6` is dead (no response). Nodes `3, 4, 5` each send `OK` to `2` (**3 messages**). Node `2` yields.\n' +
      '2. **Node `3`** holds its own election: sends `ELECTION` to `{4, 5, 6}` (**3 messages**).\n' +
      '   - Nodes `4, 5` send `OK` to `3` (**2 messages**). Node `3` yields.\n' +
      '3. **Node `4`** holds its own election: sends `ELECTION` to `{5, 6}` (**2 messages**).\n' +
      '   - Node `5` sends `OK` to `4` (**1 message**). Node `4` yields.\n' +
      '4. **Node `5`** holds its own election: sends `ELECTION` to `{6}` (**1 message**).\n' +
      '   - Timeout (zero `OK` replies)! Node `5` declares itself the **new Coordinator**!\n' +
      '5. **Node `5`** broadcasts `COORDINATOR(5)` to all lower alive nodes `{1, 2, 3, 4}` (**4 messages**).\n' +
      '- **Exact Message Count (Bully)**:\n' +
      '  - `ELECTION`: $4 + 3 + 2 + 1 = 10$\n' +
      '  - `OK`: $3 + 2 + 1 = 6$\n' +
      '  - `COORDINATOR`: $4$\n' +
      '  - **Total = $10 + 6 + 4 = \\mathbf{20\\text{ messages}}$** (scales as $O(N^2)$ worst-case when lowest ID initiates!).\n\n' +
      '### (b) Ring Election Trace (`1 -> 2 -> 3 -> 4 -> 5 -> [skip 6] -> 1`, initiated by `2`)\n' +
      '1. **Phase 1 (`ELECTION` list circulates clockwise across 5 alive nodes)**:\n' +
      '   - `2 -> 3`: `ELECTION([2])`\n' +
      '   - `3 -> 4`: `ELECTION([2, 3])`\n' +
      '   - `4 -> 5`: `ELECTION([2, 3, 4])`\n' +
      '   - `5 -> 1` (skips unresponsive `6`): `ELECTION([2, 3, 4, 5])`\n' +
      '   - `1 -> 2`: `ELECTION([2, 3, 4, 5, 1])` — **5 hops**.\n' +
      '2. **Phase 2 (`COORDINATOR` announcement)**:\n' +
      '   - `2` sees its own ID back in the list, elects `max([2, 3, 4, 5, 1]) = 5`, and circulates `COORDINATOR(5)` around all 5 alive nodes: `2 -> 3 -> 4 -> 5 -> 1 -> 2` — **5 hops**.\n' +
      '- **Total Ring Messages = $5 + 5 = \\mathbf{10\\text{ messages}}$** ($2k = O(N)$ for $k=5$ alive nodes—half the traffic of Bully!).',
    markingRubric: [
      '[3M] Complete Bully cascade trace (2 -> 3 -> 4 -> 5 -> COORDINATOR(5)) without missing dead-node probes',
      '[2M] Exact Bully tally: 10 ELECTION + 6 OK + 4 COORDINATOR = 20 messages ($O(N^2)$)',
      '[2M] Complete Ring trace showing exact growing ID list skipping dead node 6',
      '[1M] Exact Ring tally: 5 ELECTION + 5 COORDINATOR = 10 messages ($O(N)$)'
    ],
    sourceNote: 'EXAM End-Sem Trace — Leader Election Algorithms (Tanenbaum)'
  },
  {
    id: 'ceq-39',
    topicId: 'distributed-os',
    question:
      'A 3-site distributed system executes the **Chandy–Misra–Haas (CMH) Edge-Chasing** distributed deadlock detection algorithm (AND model). Current local and cross-site Wait-For edges are:\n- **Site $S_1$**: $P_1 \\to P_2$, $P_2 \\to P_3$ (remote at $S_2$), $P_7 \\to P_1$\n- **Site $S_2$**: $P_3 \\to P_4$, $P_4 \\to P_5$ (remote at $S_3$), $P_3 \\to P_8$ (local at $S_2$, where $P_8$ is **currently executing/active**)\n- **Site $S_3$**: $P_5 \\to P_6$, $P_6 \\to P_7$ (remote at $S_1$)\n(a) Trace EVERY `PROBE(initiator, sender, receiver)` message generated when $P_1$ initiates deadlock detection, showing what happens on both branches at $S_2$ and the exact step where deadlock is declared.\n(b) Explain why edge-chasing avoids **phantom (false) deadlocks** far better than naive centralized WFG aggregation, and note its message size advantage.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Code / Trace',
    difficulty: 'Challenge+',
    solution:
      '### (a) Chandy–Misra–Haas Edge-Chasing Probe Trace (Initiator = $P_1$)\n' +
      '*Rule*: A probe is a fixed 3-tuple `PROBE(i, j, k)` meaning: "Initiator $P_i$ is blocked and has traced a dependency chain through local process $P_j$ waiting on remote process $P_k$."\n\n' +
      '1. **At Site $S_1$ ($P_1$ initiates)**:\n' +
      '   - $S_1$ checks its local wait-for paths from $P_1$: $P_1 \\to P_2$, and $P_2$ is locally blocked waiting on remote $P_3$ at $S_2$.\n' +
      '   - $S_1$ sets `dependent_1[1] = true` (Wait—at $S_1$, sends probe across site boundary):\n' +
      '   - **Send #1 (`S1 -> S2`)**: **`PROBE(1, 2, 3)`**\n' +
      '2. **At Site $S_2$ (receives `PROBE(1, 2, 3)`)**:\n' +
      '   - $P_3$ IS blocked and `dependent_3[1]` was `false` -> mark `dependent_3[1] = true`.\n' +
      '   - Trace all local dependencies out of $P_3$:\n' +
      '     - **Branch A ($P_3 \\to P_8$)**: $P_8$ is **ACTIVE (not blocked)**! Because $P_8$ is not waiting on any process, **NO probe is propagated** along this branch (branch terminates silently).\n' +
      '     - **Branch B ($P_3 \\to P_4 \\to P_5$)**: $P_4$ is blocked waiting on remote $P_5$ at $S_3$.\n' +
      '   - **Send #2 (`S2 -> S3`)**: **`PROBE(1, 4, 5)`**\n' +
      '3. **At Site $S_3$ (receives `PROBE(1, 4, 5)`)**:\n' +
      '   - $P_5$ is blocked -> mark `dependent_5[1] = true`. Local chain $P_5 \\to P_6$ waits on remote $P_7$ at $S_1$.\n' +
      '   - **Send #3 (`S3 -> S1`)**: **`PROBE(1, 6, 7)`**\n' +
      '4. **At Site $S_1$ (receives `PROBE(1, 6, 7)`)**:\n' +
      '   - $P_7$ is blocked waiting locally on **$P_1$**!\n' +
      '   - Because the reached blocked target **$P_1$ EQUALS the probe initiator `i = 1`** (Wait-For cycle closed: $P_1 \\to P_2 \\to P_3 \\to P_4 \\to P_5 \\to P_6 \\to P_7 \\to P_1$), **$S_1$ immediately declares DISTRIBUTED DEADLOCK**!\n\n' +
      '### (b) Advantages Over Centralized WFG Aggregation\n' +
      '1. **Zero False/Phantom Deadlocks (under stable static waits)**: Centralized collectors merge asynchronous local WFG snapshots taken at different times—a resource released at $S_1$ before $S_3$ acquires it can appear as a fake cycle ("phantom deadlock"). CMH probes follow live causality chains dynamically; if any process releases its lock and becomes active before the probe arrives, the probe is immediately dropped.\n' +
      '2. **Tiny Fixed-Size Messages**: Every probe is a constant **3-integer tuple `(i, j, k)`** (never grows with path length!) and needs no global Wait-For Graph storage at any site, bounding probes to $O(E)$ inter-site edges.',
    markingRubric: [
      '[4M] Exact 3 inter-site probes in order: PROBE(1,2,3) -> PROBE(1,4,5) -> PROBE(1,6,7)',
      '[1.5M] Correct termination of Branch A (P8 is active -> dropped) and deadlock declaration when P7->P1 matches initiator=1',
      '[2.5M] Clear explanation of phantom-deadlock avoidance vs centralized WFG snapshots + O(1) 3-tuple message efficiency'
    ],
    sourceNote: 'EXAM End-Sem Challenge — Chandy-Misra-Haas Distributed Deadlock Detection'
  },

  // =========================================================================
  // TOPIC 10: MOBILE OPERATING SYSTEMS (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-40',
    topicId: 'mobile-os',
    question:
      'Analyze 5 key architectural differences between **ARM (AArch64 / ARMv8–v9)** and **x86-64** processors and explain the concrete OS kernel design impact of each on mobile operating systems (Android / iOS).',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '| Dimension | ARM (AArch64) | x86-64 | Concrete Mobile OS Kernel Impact |\n' +
      '|---|---|---|---|\n' +
      '| **1. ISA & Power Efficiency** | RISC: fixed 32-bit instructions, load-store, 31 general registers (`X0–X30`), simpler decode | CISC: variable 1–15 B instructions, complex micro-op decoders | Lower transistor leakage & decode power allows passive fanless cooling in 3–5 W smartphone thermal envelopes |\n' +
      '| **2. Memory Ordering Model** | **Weakly Ordered** (Load/Store can reorder freely across cores!) | **TSO** (only Store->Load reorders) | Mobile OS locks, lock-free queues, & drivers MUST insert explicit `DMB`/`DSB`/`LDAR`/`STLR` barriers or suffer silent race corruption |\n' +
      '| **3. Core Symmetry** | **Heterogeneous `big.LITTLE` / Prime+Perf+Eff** asymmetric clusters | Historically homogeneous SMP (recently hybrid P+E) | Requires **Energy-Aware Scheduling (EAS)**, PELT utilization + CPU capacity tables, and `uclamp` to balance 120 Hz UI smoothness vs battery life |\n' +
      '| **4. Privilege & Security** | 4 clean Exception Levels: **`EL0`** (app), **`EL1`** (OS), **`EL2`** (hypervisor), **`EL3`** (**TrustZone** Secure Monitor) | Rings `0–3` + SMM / SGX | Hardware **TrustZone** runs a separate Secure OS (TEE) for biometric/DRM/keystore isolation directly on the main SoC |\n' +
      '| **5. Hardware Discovery & IRQs** | Non-discoverable SoC buses described via static **Device Trees (`.dtb`)** + **GIC** interrupt controller | Self-discoverable **PCIe + ACPI** tables + **APIC** | Mobile kernels ship board-specific `.dtb` overlays per phone model (driving Android **Project Treble** / **GKI** standardization!) |',
    markingRubric: [
      '[1.5M] RISC vs CISC decode/power impact on mobile thermal envelope',
      '[2M] Weak memory ordering (`DMB`/`DSB`/`LDAR`/`STLR`) vs x86 TSO kernel concurrency impact',
      '[1.5M] Heterogeneous big.LITTLE cores driving Energy-Aware Scheduling (EAS)',
      '[1.5M] Exception Levels (`EL0–EL3`) & TrustZone hardware TEE isolation',
      '[1.5M] Device Tree (`.dtb`) + GIC vs ACPI/PCIe + APIC hardware discovery impact'
    ],
    sourceNote: 'EXAM End-Sem — Mobile OS & ARM Architecture'
  },
  {
    id: 'ceq-41',
    topicId: 'mobile-os',
    question:
      'Compare **Android** and **iOS** operating system architectures across: (a) Kernel design (Monolithic Linux + Android extensions vs XNU Hybrid Mach+BSD), (b) App execution & startup (**Zygote + ART AOT/JIT** vs native LLVM/Swift binaries), (c) Primary IPC (**Binder 1-copy `mmap`** vs **Mach Ports / XPC**), and (d) App Sandboxing & Security.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Kernel Architecture\n' +
      '- **Android**: Built on a **Monolithic Linux Kernel** extended with mobile subsystems: **Binder IPC**, **ashmem/memfd**, **wakelocks/autosleep**, **PSI + `lmkd`**, and **EAS**.\n' +
      '- **iOS**: Built on Apple\'s **XNU Hybrid Kernel** combining the **Mach microkernel** (threads, virtual memory, Mach port IPC), a **BSD subsystem** (POSIX syscalls, VFS, networking, PID/UID permissions), and **I/O Kit** (C++ object-oriented device driver framework).\n\n' +
      '### 2. App Execution & Startup\n' +
      '- **Android (Zygote + ART)**: At boot, a warm template process called **Zygote** preloads core Android framework classes & resources into RAM. Launching any app simply **`fork()`s Zygote** using **Copy-on-Write (CoW)**—sharing megabytes of read-only framework pages across all apps for fast launch! Bytecode (`.dex`) runs on **ART (Android Runtime)** using **profile-guided hybrid JIT + AOT** compilation (compiling hot paths ahead-of-time while idle/charging to maximize speed without huge install delays).\n' +
      '- **iOS (Native Ahead-of-Time LLVM)**: Apps written in Swift/Obj-C compile directly to **native ARM64 machine code** (zero bytecode interpreter/GC pauses!), using **ARC (Automatic Reference Counting)** deterministic memory reclamation instead of stop-the-world garbage collection—giving tighter RAM efficiency and consistent UI frame pacing.\n\n' +
      '### 3. Primary IPC Mechanisms\n' +
      '- **Android Binder (`/dev/binder`)**: Object-oriented, **1-copy IPC** via receiver-`mmap` shared kernel buffers, carrying kernel-verified `UID`/`PID` credentials and live object/FD handles across isolated services.\n' +
      '- **iOS Mach Ports & XPC**: Capability-based message passing over **Mach Ports** (wrapped in high-level **XPC** services), supporting out-of-line virtual-memory Copy-on-Write page transfers for large buffers.\n\n' +
      '### 4. Security & Sandboxing\n' +
      '- **Android**: Assigns every installed app a **unique Linux UID**, enforces Mandatory Access Control via **SELinux**, filters syscalls via **seccomp-bpf**, and isolates keys in **StrongBox / TrustZone**.\n' +
      '- **iOS**: Mandatory code-signing of every executable page (no unsigned JIT for normal apps), **Seatbelt** kernel sandbox profiles restricting filesystem/IPC access, hardware **Secure Enclave** coprocessor, and strict data-protection file encryption classes.',
    markingRubric: [
      '[2M] Accurate kernel contrast: Monolithic Linux+Android patches vs Hybrid XNU (Mach + BSD + I/O Kit)',
      '[2M] Clear explanation of Zygote CoW `fork()` + ART hybrid JIT/AOT vs iOS native ARM64 + ARC',
      '[2M] Exact IPC contrast: Binder 1-copy `mmap` vs Mach Ports / XPC',
      '[2M] Accurate security sandbox comparison (UID-per-app + SELinux + seccomp vs Code Signing + Seatbelt + Secure Enclave)'
    ],
    sourceNote: 'EXAM End-Sem — Android vs iOS Internals'
  },
  {
    id: 'ceq-42',
    topicId: 'mobile-os',
    question:
      'A mobile ARM CPU runs a task requiring $3 \\times 10^9$ cycles with a deadline of $T_{\\text{deadline}} = 3.0\\text{ s}$. Dynamic power follows $P_{\\text{dyn}} = C V^2 f$ with effective capacitance $C = 1.0\\text{ nF}$ ($10^{-9}\\text{ F}$). Static awake power is $P_{\\text{static}} = 0.20\\text{ W}$, and deep-sleep power (after finishing early) is $P_{\\text{sleep}} = 0.01\\text{ W}$.\nTwo DVFS Operating Performance Points (OPPs) exist:\n- **OPP-High (Race-to-Idle)**: $f_H = 2.0\\text{ GHz}$, $V_H = 1.2\\text{ V}$\n- **OPP-Low (DVFS Slowdown)**: $f_L = 1.0\\text{ GHz}$, $V_L = 0.8\\text{ V}$\n(a) Compute active runtime, dynamic power, total awake power, and **total energy consumed over the 3.0 s window** for BOTH OPPs.\n(b) Which OPP saves more battery energy, and by what percentage?\n(c) Derive the exact static-power threshold $P_s^*$ above which **Race-to-Idle (OPP-High)** becomes MORE energy-efficient than DVFS slowdown!',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Numerical',
    difficulty: 'Tough',
    solution:
      '*(Unit identity: $C \\cdot V^2 \\cdot f = (10^{-9}\\text{ F}) \\cdot V^2 \\cdot (f_{\\text{GHz}} \\times 10^9\\text{ Hz}) = V^2 \\cdot f_{\\text{GHz}}\\text{ Watts}$.)*\n\n' +
      '### (a) Energy Analysis Over the 3.0 s Window\n' +
      '**1. OPP-High ($f_H = 2.0\\text{ GHz}, V_H = 1.2\\text{ V}$ — Race-to-Idle)**:\n' +
      '- Active execution time: $t_H = \\frac{3 \\times 10^9}{2.0 \\times 10^9} = \\mathbf{1.5\\text{ s}}$; Deep-sleep time: $t_{\\text{sleep}} = 3.0 - 1.5 = \\mathbf{1.5\\text{ s}}$.\n' +
      '- Dynamic power: $P_{\\text{dyn}, H} = 1.0 \\times (1.2)^2 \\times 2.0 = 1.44 \\times 2.0 = \\mathbf{2.88\\text{ W}}$.\n' +
      '- Total awake power: $P_{\\text{awake}, H} = 2.88 + 0.20 = \\mathbf{3.08\\text{ W}}$.\n' +
      '- Active energy: $E_{\\text{act}, H} = 3.08 \\times 1.5 = 4.62\\text{ J}$; Sleep energy: $E_{\\text{slp}, H} = 0.01 \\times 1.5 = 0.015\\text{ J}$.\n' +
      '- **Total Energy (OPP-High)**: $E_H = 4.62 + 0.015 = \\mathbf{4.635\\text{ J}}$.\n\n' +
      '**2. OPP-Low ($f_L = 1.0\\text{ GHz}, V_L = 0.8\\text{ V}$ — DVFS Slowdown)**:\n' +
      '- Active execution time: $t_L = \\frac{3 \\times 10^9}{1.0 \\times 10^9} = \\mathbf{3.0\\text{ s}}$ (meets deadline exactly; $t_{\\text{sleep}} = 0\\text{ s}$).\n' +
      '- Dynamic power: $P_{\\text{dyn}, L} = 1.0 \\times (0.8)^2 \\times 1.0 = \\mathbf{0.64\\text{ W}}$.\n' +
      '- Total awake power: $P_{\\text{awake}, L} = 0.64 + 0.20 = \\mathbf{0.84\\text{ W}}$.\n' +
      '- **Total Energy (OPP-Low)**: $E_L = 0.84 \\times 3.0 = \\mathbf{2.520\\text{ J}}$.\n\n' +
      '### (b) Winner & Percentage Savings\n' +
      '- **OPP-Low (DVFS)** wins decisively by exploiting the $V^2$ quadratic voltage-scaling advantage!\n' +
      '- Energy saved $= 4.635 - 2.520 = 2.115\\text{ J}$.\n' +
      '- Percentage reduction:\n' +
      '  $$\\frac{2.115}{4.635} \\times 100\\% = \\frac{47}{103} \\times 100\\% \\approx \\mathbf{45.63\\%\\text{ battery energy saved!}}$$\n\n' +
      '### (c) Crossover Static-Power Threshold $P_s^*$ for Race-to-Idle\n' +
      'Let unknown awake platform/static power be $P_s$ (with sleep power still $0.01\\text{ W}$):\n' +
      '- $E_H(P_s) = (2.88 + P_s)(1.5) + (0.01)(1.5) = 4.335 + 1.5 P_s$\n' +
      '- $E_L(P_s) = (0.64 + P_s)(3.0) = 1.920 + 3.0 P_s$\n' +
      '- Race-to-Idle wins when $E_H(P_s) < E_L(P_s)$:\n' +
      '  $$4.335 + 1.5 P_s < 1.920 + 3.0 P_s \\implies 2.415 < 1.5 P_s \\implies P_s > \\frac{2.415}{1.5} = \\mathbf{1.61\\text{ W}}$$\n' +
      '- **Mobile OS Insight**: When only the CPU is active ($P_s = 0.20\\text{ W} < 1.61\\text{ W}$), **DVFS slowdown** saves ~46% energy; when a power-hungry OLED display or 5G modem forces high whole-platform awake static power ($P_s > 1.61\\text{ W}$), **Race-to-Idle** wins by finishing fast so the entire SoC can sleep sooner!',
    markingRubric: [
      '[3M] Exact OPP-High calculations: t=1.5s, P_dyn=2.88W, E_total = 4.635 J',
      '[2M] Exact OPP-Low calculations: t=3.0s, P_dyn=0.64W, E_total = 2.520 J',
      '[1M] Exact savings: 2.115 J = 45.63% energy saved by DVFS',
      '[2M] Exact crossover inequality deriving P_s* = 1.61 W and physical Race-to-Idle interpretation'
    ],
    sourceNote: 'EXAM End-Sem Numerical — Mobile Power Management & DVFS Physics'
  },
  {
    id: 'ceq-43',
    topicId: 'mobile-os',
    question:
      'Explain how mobile operating systems minimize idle battery drain using: (a) Linux **`autosleep`** and **Wakelocks** (distinguishing Full vs Partial wakelocks and why leaked wakelocks are fatal), (b) **Cellular Radio RRC Tail Energy** (why 20 tiny periodic packets drain far more battery than 1 batched transfer), and (c) Android **Doze Mode** maintenance windows and **App Standby Buckets**.',
    examType: 'Quiz / Viva',
    marks: 6,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### (a) `autosleep` & Wakelocks\n' +
      '- Unlike desktop Linux (which stays awake idling at ~10–30 W until a 30-minute suspend timer fires), Android uses opportunistic **`autosleep`**: the instant the count of active kernel **wakeup sources (wakelocks)** drops to zero, the SoC immediately enters **Suspend-to-RAM** (~5–15 mW).\n' +
      '- **Full Wakelock** (deprecated): Keeps screen backlight + CPU on. **Partial Wakelock**: Allows screen to turn off while forcing the CPU cluster to stay awake (~300+ mW). A buggy app that acquires a partial wakelock without releasing it (or forgetting a timeout) blocks `autosleep` completely, draining the battery overnight.\n\n' +
      '### (b) Cellular Radio RRC Tail Energy\n' +
      '- LTE/5G modems operate as power state machines (**RRC Idle** ~10 mW -> **RRC Connected** ~1,000 mW). After transmitting even a single 100-byte packet, the modem stays stuck in high-power RRC Connected for a **10–15 second inactivity tail** before dropping back to Idle!\n' +
      '- Sending 20 separate pings spaced 30 seconds apart incurs **20 separate 12-second high-power tails** (~240 s of 1 W radio burn!), whereas coalescing all 20 payloads into **1 batched sync** pays ONLY **1 tail** (~12 s)—a ~20x radio energy reduction!\n\n' +
      '### (c) Android Doze Mode & App Standby Buckets\n' +
      '- **Doze Mode**: Activates when the device is unplugged, screen-off, and stationary. Defers background network, standard `AlarmManager` alarms, syncs, and non-exempt partial wakelocks, opening brief synchronized **Maintenance Windows** at exponentially growing intervals (1h -> 2h -> 4h -> 6h) so ALL apps amortize a single SoC + radio wakeup!\n' +
      '- **App Standby Buckets**: Categorizes apps by usage recency (`Active`, `Working Set`, `Frequent`, `Rare`, `Restricted`), progressively throttling job/alarm/FCM quotas for unused apps.',
    markingRubric: [
      '[2M] Clear explanation of opportunistic `autosleep`, Full vs Partial wakelocks, and wakelock leak impact',
      '[2M] Accurate cellular RRC Connected->Idle tail-energy physics justifying network batching',
      '[2M] Doze Mode exponential maintenance-window coalescing + App Standby Buckets'
    ],
    sourceNote: 'EXAM Quiz / Viva — Mobile Power Architecture'
  },

  // =========================================================================
  // TOPIC 11: UNIX & LINUX KERNEL INTERNALS (4 exam questions)
  // =========================================================================
  {
    id: 'ceq-44',
    topicId: 'unix-linux-kernel',
    question:
      'Based on Maurice J. Bach\'s *The Design of the UNIX Operating System*:\n(a) Draw/describe the dual data-structure architecture of the **UNIX Buffer Cache** (Hash Queues + LRU Free List) and explain the roles of `B_BUSY`, `B_DELWRI`, and `B_WANTED` flags.\n(b) Trace ALL **5 Scenarios** of the `getblk(dev, blkno)` algorithm explicitly.\n(c) Explain WHY `getblk()` must loop back to the top of `while (buffer not found)` after waking up in Scenario 4 and Scenario 5, and why Scenario 3\'s completed delayed-write buffer is placed at the **head** (not tail) of the free list.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### (a) UNIX Buffer Cache Dual Architecture\n' +
      'Every buffer header (`struct buf`) is simultaneously linked into:\n' +
      '1. **Hash Queues** (`H` buckets indexed by `(dev, blkno) mod H`): Doubly-linked lists providing $O(1)$ lookup of any cached disk block.\n' +
      '2. **Free List**: A single circular doubly-linked LRU list containing all currently **unlocked** buffers (`!B_BUSY`). Normal `brelse()` appends released buffers to the **tail** (MRU); `getblk()` evicts from the **head** (LRU).\n' +
      '- **Key Status Flags**: `B_BUSY` (buffer locked by a process/I/O), `B_DELWRI` (dirty: contains modified data not yet written to disk), `B_WANTED` (at least one process is sleeping waiting for this buffer to unlock).\n\n' +
      '### (b) All 5 Scenarios of `getblk(dev, blkno)`\n' +
      '1. **Scenario 1 (Block on Hash Queue, NOT Busy)**: Mark `B_BUSY`, remove from Free List, return buffer immediately (fast cache hit!).\n' +
      '2. **Scenario 2 (Block NOT on Hash Queue; Head of Free List is Clean)**: Remove head buffer from Free List, mark `B_BUSY`, remove from old hash queue, insert onto new `(dev, blkno)` hash queue, return buffer (caller issues disk read).\n' +
      '3. **Scenario 3 (Block NOT on Hash Queue; Head of Free List is Marked `B_DELWRI`)**: Cannot overwrite dirty data! Remove from Free List, clear `B_DELWRI`, initiate **asynchronous disk write**, and **continue scanning** the Free List for a clean buffer (do NOT wait for the write!).\n' +
      '4. **Scenario 4 (Block NOT on Hash Queue; Free List is Completely Empty)**: No buffers available to evict -> `sleep()` on event "any buffer becomes free", then **restart `while` loop from top** upon wakeup!\n' +
      '5. **Scenario 5 (Block ON Hash Queue, BUT Marked `B_BUSY`)**: Another process owns it -> set `B_WANTED`, `sleep()` on event "this specific buffer unlocks", then **restart `while` loop from top** upon wakeup!\n\n' +
      '### (c) Crucial Invariants\n' +
      '- **Why Restart `while` Loop After Scenario 4 & 5**:\n' +
      '  - In **Scenario 4**, while Process A slept waiting for any free buffer, Process B may have ALREADY fetched `(dev, blkno)` into the hash queue! Blindly allocating a second buffer would create **two conflicting copies** of the same disk block (catastrophic cache corruption!).\n' +
      '  - In **Scenario 5**, between the owner calling `brelse()` and Process A getting scheduled, a third Process C could lock the buffer again OR evict and reassign it to a completely different block!\n' +
      '- **Why Scenario 3\'s Flushed Buffer Goes to HEAD of Free List**: That block was ALREADY the **Least Recently Used** block (sitting at the head of the LRU list) and was only written to clean it—not because anyone accessed it! Putting it at the tail would falsely promote cold data as MRU, breaking LRU eviction.',
    markingRubric: [
      '[2M] Clear dual-linked architecture (Hash Queues + LRU Free List) and `B_BUSY`/`B_DELWRI`/`B_WANTED` flags',
      '[5M] Complete, exact trace of all 5 `getblk()` scenarios (1M each, especially async flush in Scenario 3)',
      '[2M] Exact race-condition proof justifying the `while` retry loop in Scenarios 4 and 5',
      '[1M] Correct LRU explanation for putting Scenario 3\'s flushed buffer at the HEAD of the free list'
    ],
    sourceNote: 'EXAM End-Sem Signature Question — M.J. Bach Ch. 3 Buffer Cache'
  },
  {
    id: 'ceq-45',
    topicId: 'unix-linux-kernel',
    question:
      'Draw and explain Maurice Bach\'s **9-State UNIX Process State Transition Diagram** (`User Running`, `Kernel Running`, `Ready in Memory`, `Asleep in Memory`, `Ready Swapped`, `Sleeping Swapped`, `Preempted`, `Created`, `Zombie`). Trace the exact sequence of states a process visits during: (i) a blocking `read()` from disk, (ii) a timer quantum expiration while returning from a syscall, and (iii) `exit()` followed by parent `wait()`.',
    examType: 'Mid-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### 1. Bach\'s 9 UNIX Process States\n' +
      '1. **Created (`NEW`)**: Newly allocated by `fork()` before becoming runnable.\n' +
      '2. **Ready to Run in Memory**: Loaded in RAM, waiting on scheduler runqueue.\n' +
      '3. **Kernel Running**: Executing kernel code (after syscall, interrupt, or fault).\n' +
      '4. **User Running**: Executing user-space instructions in Ring 3.\n' +
      '5. **Preempted**: Kernel-to-user return intercepted by scheduler (logically equivalent to Ready in Memory, separated in Bach\'s diagram because classic UNIX kernels are **non-preemptive inside kernel mode**!).\n' +
      '6. **Asleep in Memory**: Blocked waiting for an event/I/O while still resident in RAM.\n' +
      '7. **Sleeping Swapped**: Blocked AND swapped out to disk by the swapper (`PID 0`) under memory pressure.\n' +
      '8. **Ready to Run Swapped**: Woken up while swapped out—runnable, waiting for swapper to reload into RAM.\n' +
      '9. **Zombie**: Terminated via `exit()`; address space freed, awaiting parent `wait()`.\n\n' +
      '### 2. Three Exact State Transition Traces\n' +
      '- **(i) Blocking Disk `read()`**:\n' +
      '  `User Running` --(`syscall read()`)--> `Kernel Running` --(`sleep()` on buffer I/O)--> `Asleep in Memory` --(disk IRQ `wakeup()`)--> `Ready to Run in Memory` --(scheduler dispatch)--> `Kernel Running` --(finish copying bytes & `sysret`)--> `User Running`.\n' +
      '  *(If RAM ran tight while sleeping: `Asleep in Memory` -> `Sleeping Swapped` -> `Ready Swapped` -> `Ready in Memory`.)*\n' +
      '- **(ii) Timer Preemption Returning From Syscall**:\n' +
      '  Classic SVR2 UNIX never preempts a process mid-kernel-mode! When a clock tick expires its quantum while in `Kernel Running`, the kernel sets a reschedule flag and completes its syscall; **at the exact boundary of returning to User Mode**, the process transitions `Kernel Running` --(`resched`)--> **`Preempted`** --(later scheduled)--> `Kernel Running` -> `User Running`.\n' +
      '- **(iii) Termination & Reaping**:\n' +
      '  `User Running` --(`exit()` syscall)--> `Kernel Running` --(free pages/FDs, send `SIGCHLD` to parent)--> **`Zombie`** --(parent calls `wait()`)--> *Removed from process table*!',
    markingRubric: [
      '[3M] Complete, accurate list/diagram of all 9 Bach UNIX states including the two swapped states and Preempted',
      '[2M] Exact blocking disk `read()` transition path (including swapped-memory detour)',
      '[1.5M] Exact explanation of `Preempted` state reflecting classic UNIX non-preemptive kernel return boundary',
      '[1.5M] Exact `exit()` -> `Zombie` -> `wait()` reaping lifecycle'
    ],
    sourceNote: 'EXAM Mid-Sem / End-Sem — M.J. Bach Ch. 6 Process Structure'
  },
  {
    id: 'ceq-46',
    topicId: 'unix-linux-kernel',
    question:
      'Detail the complete workflow to **configure, compile, install, and boot a custom Linux kernel** from source (`kernel.org`). Explain:\n(a) The role of `Kconfig`, `.config` tristate options (`y`, `m`, `n`), and `make localmodconfig` vs `make menuconfig`.\n(b) What `make -j$(nproc)`, `make modules_install`, and `make install` each produce and write to the filesystem.\n(c) Why **`initramfs`** is essential during early boot BEFORE mounting the root filesystem (`/`), and how GRUB hands control to `vmlinuz` -> `PID 1`.',
    examType: 'Lab / Kernel',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Standard',
    solution:
      '### (a) Configuration Phase (`Kconfig` & `.config`)\n' +
      '- Every kernel subsystem defines build options and dependencies in **`Kconfig`** files; user selections are saved in the root **`.config`** file using tristate values:\n' +
      '  - **`y` (built-in)**: Statically linked directly into the core kernel image (`vmlinux`/`bzImage`), always resident in RAM.\n' +
      '  - **`m` (module)**: Compiled as a separate Loadable Kernel Module (`.ko`) loaded on demand via `modprobe`/`insmod`.\n' +
      '  - **`n` (disabled)**: Excluded from compilation.\n' +
      '- **`make menuconfig`** opens an interactive ncurses UI; **`make localmodconfig`** inspects currently loaded `lsmod` modules to strip unused drivers, slashing build time from ~45 min down to ~5 min!\n\n' +
      '### (b) Compilation & Installation Commands\n' +
      '1. **`make -j$(nproc)`**: Parallelizes compilation across all CPU cores, producing:\n' +
      '   - `vmlinux`: Uncompressed ELF kernel binary (with debug symbols for GDB/perf).\n' +
      '   - `arch/x86/boot/bzImage`: Compressed bootable kernel image.\n' +
      '   - `*.ko`: Dynamically loadable driver/filesystem kernel modules.\n' +
      '2. **`sudo make modules_install`**: Copies all `*.ko` modules into **`/lib/modules/<kernel-version>/`** and runs `depmod` to build `modules.dep` dependency maps.\n' +
      '3. **`sudo make install`**: Copies `bzImage` -> **`/boot/vmlinuz-<ver>`**, `System.map` -> `/boot/System.map-<ver>`, invokes **`update-initramfs` / `dracut`** to build **`/boot/initrd.img-<ver>`**, and runs **`update-grub`** so GRUB lists the new kernel entry (keeping the old kernel as a safe fallback!).\n\n' +
      '### (c) Boot Pipeline & Why `initramfs` Is Essential\n' +
      '- **Chicken-and-Egg Problem**: Distro kernels compile NVMe, RAID, LVM, LUKS disk-encryption, and ext4/XFS drivers as **modules (`.ko`)** stored inside `/lib/modules`—which live *on the root filesystem (`/`) that the kernel hasn\'t mounted yet!*\n' +
      '- **Boot Sequence**: UEFI/BIOS -> **GRUB** loads BOTH `vmlinuz` and the compressed cpio archive **`initramfs`** into RAM -> Kernel boots, unpacks `initramfs` as a tiny temporary RAM root filesystem (`tmpfs`), loads storage/LUKS/FS modules and unlocks encrypted partitions -> mounts real `/` -> executes **`switch_root`** -> launches **`/sbin/init` (`systemd`, PID 1)**!',
    markingRubric: [
      '[2.5M] Clear explanation of `Kconfig`, `.config` (`y`/`m`/`n`), and `menuconfig` vs `localmodconfig`',
      '[2.5M] Exact outputs and target paths of `make -j`, `make modules_install` (`/lib/modules`), and `make install` (`/boot/vmlinuz`, GRUB)',
      '[3M] Chicken-and-egg justification for `initramfs` and full UEFI/GRUB -> `vmlinuz` -> `initramfs` -> `switch_root` -> `PID 1` trace'
    ],
    sourceNote: 'EXAM Lab / Kernel — Linux Kernel Build & Boot Workflow'
  },
  {
    id: 'ceq-47',
    topicId: 'unix-linux-kernel',
    question:
      'A multi-core Linux server running a custom file-indexing daemon shows severe throughput collapse. You capture the following diagnostics:\n- `vmstat 1`: `us=12%`, **`sy=68%`**, `id=18%`, `wa=2%`, `cs=240,000/s`\n- `perf stat -a sleep 5`: **`IPC = 0.34`** (low!), `context-switches = 1.2M`\n- `perf report` top symbols: **`48.2% [kernel] native_queued_spin_lock_slowpath`**, `14.6% [kernel] _raw_spin_lock`, `11.1% [kernel] lockref_get_not_dead` (caller: `d_lookup` / `path_openat`).\n(a) Diagnose the exact kernel bottleneck from these 4 quantitative clues.\n(b) Write the exact **`perf`** and **`ftrace`** commands to isolate which process, syscall, and call stack are triggering the contention.\n(c) Propose 2 concrete user-space/kernel mitigations to eliminate it.',
    examType: 'Lab / Kernel',
    marks: 8,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### (a) Quantitative Bottleneck Diagnosis\n' +
      '1. **`sy=68%` vs `us=12%` & `wa=2%`**: The bottleneck is NOT disk I/O (`wa=2%`) and NOT user compute (`us=12%`)—it is **pure kernel-mode CPU overhead**.\n' +
      '2. **`IPC = 0.34`**: Modern CPUs execute 2–4 IPC on healthy code; `0.34` proves cores are heavily stalled waiting on cross-core cache-coherency / atomic spin loops.\n' +
      '3. **Smoking Gun (`native_queued_spin_lock_slowpath` = 48.2% under `lockref_get_not_dead` / `d_lookup` / `path_openat`)**: Massive **VFS dentry spinlock (`d_lock`) contention**! Multiple worker threads across many cores are simultaneously calling `open()`/`stat()` on the **exact same hot directory/path**, bouncing the shared `dentry->d_lockref` cache line across cores and falling off the fast lockless RCU path-walk into the slow contended spinlock path!\n\n' +
      '### (b) Targeted `perf` & `ftrace` Isolation Commands\n' +
      '```bash\n' +
      '# 1. Capture full kernel+user call stacks at 99 Hz to find exact user caller\n' +
      'perf record -F 99 -a -g --call-graph dwarf -- sleep 10\n' +
      'perf report --stdio -g graph,0.5,caller\n' +
      '\n' +
      '# 2. Inspect top contested lock wait times via perf lock\n' +
      'perf lock contention -ab -E 15 -- sleep 5\n' +
      '\n' +
      '# 3. Use ftrace function_graph scoped strictly to path_openat (low overhead)\n' +
      'echo function_graph > /sys/kernel/debug/tracing/current_tracer\n' +
      'echo path_openat    > /sys/kernel/debug/tracing/set_graph_function\n' +
      'echo 1              > /sys/kernel/debug/tracing/tracing_on\n' +
      'sleep 2; echo 0     > /sys/kernel/debug/tracing/tracing_on\n' +
      'head -n 60 /sys/kernel/debug/tracing/trace\n' +
      '```\n\n' +
      '### (c) Concrete Mitigations\n' +
      '1. **Cache Open Directory FDs & Use `openat()`**: Instead of repeatedly resolving `/var/data/index/shard/...` from root `/` on every file, open each shard directory once (`dirfd = open(..., O_DIRECTORY)`) and call `openat(dirfd, fname, ...)`—eliminating repeated root/parent `d_lockref` increments.\n' +
      '2. **Batch / Cache `stat()` Metadata & Shard Directories**: Deduplicate redundant `stat()`/`open()` calls in user space (or use `io_uring` registered FDs), and split hot directories across per-thread/hashed subdirectories so sibling cores touch independent `dentry` cache lines (staying on Linux\'s lockless **RCU path-walk** fast path!).',
    markingRubric: [
      '[3M] Exact diagnosis tying `sy=68%`, low `IPC=0.34`, and `native_queued_spin_lock_slowpath` under `d_lookup`/`lockref_get_not_dead` to VFS dentry spinlock contention',
      '[3M] Valid, scoped `perf record -g` / `perf lock` AND `ftrace` (`function_graph` + `set_graph_function`) diagnostic commands',
      '[2M] Two concrete, actionable fixes (`openat(dirfd)` caching, sharding hot directories, staying on RCU walk)'
    ],
    sourceNote: 'EXAM Lab / Kernel — Performance Engineering (`perf` & `ftrace`)'
  },

  // =========================================================================
  // TOPIC 12: LINUX DEVICE DRIVERS (5 exam questions — full coverage!)
  // =========================================================================
  {
    id: 'ceq-48',
    topicId: 'linux-device-drivers',
    question:
      'Write a complete, thread-safe Linux Character Device Driver (`/dev/exambuf`, 256-byte internal kernel buffer) implementing:\n- Dynamic major/minor allocation (`alloc_chrdev_region`, `cdev_init`, `cdev_add`, `class_create`, `device_create`),\n- `struct file_operations` with `open`, `release`, `read` (handling `*ppos`, EOF, and `copy_to_user()`), and `write` (`copy_from_user()` + `mutex_lock_interruptible()`),\n- Clean reverse-order teardown in `module_exit()`.\nAlso explain WHY `cdev_add()` must be called LAST in `module_init()`.',
    examType: 'Lab / Kernel',
    marks: 10,
    questionStyle: 'Code / Trace',
    difficulty: 'Tough',
    solution:
      '### Complete Linux Character Device Driver (`exam_char.c`)\n' +
      '```c\n' +
      '#include <linux/module.h>\n' +
      '#include <linux/fs.h>\n' +
      '#include <linux/cdev.h>\n' +
      '#include <linux/device.h>\n' +
      '#include <linux/uaccess.h>\n' +
      '#include <linux/mutex.h>\n' +
      '\n' +
      '#define DEV_NAME "exambuf"\n' +
      '#define BUF_SIZE 256\n' +
      '\n' +
      'static dev_t dev_num;\n' +
      'static struct cdev my_cdev;\n' +
      'static struct class *my_class;\n' +
      'static DEFINE_MUTEX(buf_lock);\n' +
      'static char kbuf[BUF_SIZE];\n' +
      'static size_t data_len = 0;\n' +
      '\n' +
      'static int my_open(struct inode *inode, struct file *filp) { return 0; }\n' +
      'static int my_release(struct inode *inode, struct file *filp) { return 0; }\n' +
      '\n' +
      'static ssize_t my_read(struct file *filp, char __user *ubuf,\n' +
      '                       size_t count, loff_t *ppos) {\n' +
      '    ssize_t ret;\n' +
      '    if (mutex_lock_interruptible(&buf_lock)) return -ERESTARTSYS;\n' +
      '    if (*ppos >= data_len) { ret = 0; goto out; }        // Clean EOF!\n' +
      '    count = min(count, data_len - (size_t)*ppos);\n' +
      '    if (copy_to_user(ubuf, kbuf + *ppos, count)) {\n' +
      '        ret = -EFAULT; goto out;\n' +
      '    }\n' +
      '    *ppos += count;\n' +
      '    ret = count;\n' +
      'out:\n' +
      '    mutex_unlock(&buf_lock);\n' +
      '    return ret;\n' +
      '}\n' +
      '\n' +
      'static ssize_t my_write(struct file *filp, const char __user *ubuf,\n' +
      '                        size_t count, loff_t *ppos) {\n' +
      '    ssize_t ret;\n' +
      '    if (mutex_lock_interruptible(&buf_lock)) return -ERESTARTSYS;\n' +
      '    if (count > BUF_SIZE) count = BUF_SIZE;\n' +
      '    if (copy_from_user(kbuf, ubuf, count)) {\n' +
      '        ret = -EFAULT; goto out;\n' +
      '    }\n' +
      '    data_len = count;\n' +
      '    *ppos = count;\n' +
      '    ret = count;\n' +
      'out:\n' +
      '    mutex_unlock(&buf_lock);\n' +
      '    return ret;\n' +
      '}\n' +
      '\n' +
      'static const struct file_operations fops = {\n' +
      '    .owner = THIS_MODULE, .open = my_open, .release = my_release,\n' +
      '    .read = my_read, .write = my_write,\n' +
      '};\n' +
      '\n' +
      'static int __init my_init(void) {\n' +
      '    int err = alloc_chrdev_region(&dev_num, 0, 1, DEV_NAME);\n' +
      '    if (err) return err;\n' +
      '    cdev_init(&my_cdev, &fops);\n' +
      '    my_cdev.owner = THIS_MODULE;\n' +
      '    // All internal state/mutexes are ALREADY initialized BEFORE cdev_add!\n' +
      '    err = cdev_add(&my_cdev, dev_num, 1);\n' +
      '    if (err) goto err_unreg;\n' +
      '    my_class = class_create(DEV_NAME); // (THIS_MODULE, DEV_NAME) on <6.4\n' +
      '    if (IS_ERR(my_class)) { err = PTR_ERR(my_class); goto err_cdev; }\n' +
      '    if (IS_ERR(device_create(my_class, NULL, dev_num, NULL, DEV_NAME))) {\n' +
      '        err = -ENOMEM; goto err_class;\n' +
      '    }\n' +
      '    return 0;\n' +
      'err_class: class_destroy(my_class);\n' +
      'err_cdev:  cdev_del(&my_cdev);\n' +
      'err_unreg: unregister_chrdev_region(dev_num, 1);\n' +
      '    return err;\n' +
      '}\n' +
      '\n' +
      'static void __exit my_exit(void) {\n' +
      '    device_destroy(my_class, dev_num);\n' +
      '    class_destroy(my_class);\n' +
      '    cdev_del(&my_cdev);\n' +
      '    unregister_chrdev_region(dev_num, 1);\n' +
      '}\n' +
      'module_init(my_init); module_exit(my_exit); MODULE_LICENSE("GPL");\n' +
      '```\n\n' +
      '### Why `cdev_add()` Must Come AFTER Initializing All Device State\n' +
      '- The very nanosecond `cdev_add()` succeeds, the device goes **live** in the VFS—any user process with the major/minor number can immediately invoke `open()`, `read()`, or `write()` on another CPU core! If buffers, locks, or hardware mappings were initialized *after* `cdev_add()`, concurrent user calls would dereference uninitialized pointers and panic the kernel.',
    markingRubric: [
      '[2.5M] Correct `alloc_chrdev_region`, `cdev_init`, `cdev_add`, `class_create`/`device_create`, and reverse-order error unwind + `module_exit`',
      '[3M] Safe `my_read()` with `mutex_lock_interruptible`, `*ppos >= data_len` EOF return `0`, `min()` clamp, `copy_to_user()`, and `*ppos += count`',
      '[2.5M] Safe `my_write()` with `BUF_SIZE` clamp, `copy_from_user()`, `-EFAULT`, and mutex unlock on every path',
      '[2M] Accurate explanation of `cdev_add()` live-publication race and why `MODULE_LICENSE("GPL")` + `THIS_MODULE` matter'
    ],
    sourceNote: 'EXAM Lab / End-Sem — Corbet/Rubini/Kroah-Hartman LDD3 Ch. 3'
  },
  {
    id: 'ceq-49',
    topicId: 'linux-device-drivers',
    question:
      '(a) Explain at the Linux scheduler level (`current`, `preempt_count`, `in_interrupt()`) why calling `mutex_lock()`, `kmalloc(..., GFP_KERNEL)`, or `msleep()` inside a hardware Interrupt Service Routine (ISR) crashes the kernel with **`BUG: scheduling while atomic`**.\n(b) Compare Linux\'s deferred execution (Bottom-Half) mechanisms: **HardIRQ (Top-Half)**, **SoftIRQ**, **Tasklet**, **Workqueue (`struct work_struct`)**, and **Threaded IRQ (`request_threaded_irq`)** across execution context, ability to sleep, SMP concurrency, and ideal use case.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Tough',
    solution:
      '### (a) Why Sleeping in an ISR Panics the Kernel (`BUG: scheduling while atomic`)\n' +
      '1. **No Backing Process Context**: A hardware ISR runs in **Interrupt (Atomic) Context**—it has NO `struct task_struct` of its own! The `current` macro still points to whichever innocent user thread happened to be executing on that CPU when the IRQ pin fired.\n' +
      '2. **`preempt_count` & `in_interrupt()`**: Upon entering a hardirq, the kernel increments the per-CPU `HARDIRQ_MASK` bits inside `preempt_count` (`in_interrupt() != 0`), disabling preemption and scheduling.\n' +
      '3. **The Fatal Crash**: If the ISR calls `mutex_lock()` (when contended), `kmalloc(GFP_KERNEL)` (when page reclaim sleeps), or `msleep()`, those routines invoke **`__schedule()`** to put `current` on a wait queue and switch away. Putting an interrupt to sleep is impossible (nothing could ever wake/resume an interrupt frame, AND you would put the unrelated interrupted user process to sleep indefinitely!). `__schedule()` explicitly checks `if (unlikely(preempt_count() != 0))` and immediately triggers **`BUG: scheduling while atomic`** (kernel oops/panic).\n' +
      '   - *Rules in ISR*: Use ONLY `spin_lock_irqsave()` and `kmalloc(..., GFP_ATOMIC)`—never mutexes or `copy_to_user()`!\n\n' +
      '### (b) Top-Half vs Bottom-Half Mechanisms Comparison\n' +
      '| Mechanism | Execution Context | Can Sleep (`mutex`/`GFP_KERNEL`)? | SMP Concurrency | Ideal Use Case |\n' +
      '|---|---|---|---|---|\n' +
      '| **HardIRQ (Top-Half)** | Interrupt (local IRQs off) | **NO** | Same IRQ line serialized; different IRQs run concurrently | Minimal microsecond HW ack, status read, schedule BH |\n' +
      '| **SoftIRQ** | Interrupt (Atomic, IRQs on) | **NO** | **Same softirq runs simultaneously on multiple CPUs** (must be reentrant/per-CPU!) | High-frequency core subsystems only (`NET_RX`, `BLOCK`, `TIMER`, `RCU`) — static compile-time only |\n' +
      '| **Tasklet** *(deprecated in modern Linux)* | Interrupt (built on `TASKLET_SOFTIRQ`) | **NO** | **Same tasklet serialized** (never runs on 2 CPUs at once) | Legacy drivers; replaced by Threaded IRQs / Workqueues |\n' +
      '| **Workqueue (`kworker`)** | **Process Context** (kernel thread) | **YES!** | Runs across per-CPU or unbound `kworker` threads | Any deferred work requiring mutexes, `GFP_KERNEL`, or slow I2C/SPI/disk I/O |\n' +
      '| **Threaded IRQ (`request_threaded_irq`)** | **Process Context** (dedicated RT kthread) | **YES!** | Serialized per IRQ with `IRQF_ONESHOT` | Modern default for slow buses (I2C/SPI touchscreens, sensors, PREEMPT_RT!) |',
    markingRubric: [
      '[3M] Scheduler-level explanation (`current` hijacking, `preempt_count`/`in_interrupt()`, `__schedule()` atomic bug check)',
      '[4M] Accurate 5-row comparison across context, sleeping capability, SMP serialization, and use cases',
      '[1M] Correct ISR-safe alternatives (`GFP_ATOMIC`, `spin_lock_irqsave`) and note on Tasklet deprecation'
    ],
    sourceNote: 'EXAM End-Sem Core — LDD3 Ch. 10 & Robert Love LKD Ch. 7–8'
  },
  {
    id: 'ceq-50',
    topicId: 'linux-device-drivers',
    question:
      '(a) Derive the Linux kernel **`container_of(ptr, type, member)`** macro from first principles (including `offsetof` and GCC `typeof` compile-time type safety).\n(b) Consider on a 64-bit Linux system:\n```c\nstruct sensor_node {\n    int id;               // 4 bytes\n    uint32_t value;       // 4 bytes\n    struct list_head list;// 16 bytes (2 x 8-byte pointers)\n};\n```\nIf `ptr` (pointing to `node->list`) has address **`0xffff888001000028`**, compute the exact byte offset of `list` and the exact hex base address returned by `container_of(ptr, struct sensor_node, list)`.\n(c) Write kernel C code to initialize a `LIST_HEAD`, insert 2 dynamically allocated `sensor_node`s, and **safely iterate & delete** all nodes with `value == 0` using `list_for_each_entry_safe()` + `kfree()`.',
    examType: 'Lab / Kernel',
    marks: 8,
    questionStyle: 'Code / Trace',
    difficulty: 'Challenge+',
    solution:
      '### (a) Derivation of `container_of(ptr, type, member)`\n' +
      '1. **Byte offset of `member`**: `offsetof(type, member)` computes `((size_t)&((type *)0)->member)`—the exact byte distance from the start of `struct type` to `member` (accounting for compiler struct padding!).\n' +
      '2. **Pointer subtraction**: Casting `ptr` to **`(char *)`** ensures subtraction happens in **1-byte units** (subtracting from a typed pointer would scale by `sizeof(*ptr)`—a classic bug!). Subtracting `offsetof` lands on byte 0 of the enclosing struct.\n' +
      '3. **GCC `typeof` Type-Safety Check**: Assigning `ptr` to `const typeof(((type *)0)->member) *__mptr` forces the compiler to verify at compile time that `ptr` truly matches the type of `type.member`:\n' +
      '```c\n' +
      '#define container_of(ptr, type, member) ({                  \\\n' +
      '    const typeof(((type *)0)->member) *__mptr = (ptr);      \\\n' +
      '    (type *)((char *)__mptr - offsetof(type, member));      \\\n' +
      '})\n' +
      '```\n\n' +
      '### (b) Exact 64-Bit Struct Layout & Hex Address Calculation\n' +
      '- `int id`: offset `0..3` (4 bytes)\n' +
      '- `uint32_t value`: offset `4..7` (4 bytes)\n' +
      '- `struct list_head list`: 8-byte aligned -> starts cleanly at **offset `8`** (no padding gap needed since $4 + 4 = 8$ is already divisible by 8!), spans bytes `8..23` (total `sizeof(struct sensor_node) = 24` bytes).\n' +
      '- Subtracting `offsetof = 8` from `ptr = 0xffff888001000028`:\n' +
      '  $$\\text{base} = \\texttt{0xffff888001000028} - \\texttt{0x8} = \\mathbf{\\texttt{0xffff888001000020}}$$\n\n' +
      '### (c) Safe Intrusive List Insertion, Deletion & Cleanup\n' +
      '```c\n' +
      'LIST_HEAD(sensor_list);  // Circular sentinel head\n' +
      '\n' +
      'struct sensor_node *n1 = kmalloc(sizeof(*n1), GFP_KERNEL);\n' +
      'struct sensor_node *n2 = kmalloc(sizeof(*n2), GFP_KERNEL);\n' +
      'n1->id = 1; n1->value = 0;  list_add_tail(&n1->list, &sensor_list);\n' +
      'n2->id = 2; n2->value = 42; list_add_tail(&n2->list, &sensor_list);\n' +
      '\n' +
      '// MUST use *_safe variant because we delete & kfree(pos) inside the loop!\n' +
      'struct sensor_node *pos, *tmp;\n' +
      'list_for_each_entry_safe(pos, tmp, &sensor_list, list) {\n' +
      '    if (pos->value == 0) {\n' +
      '        list_del(&pos->list);\n' +
      '        kfree(pos);  // Safe: tmp already cached next entry!\n' +
      '    }\n' +
      '}\n' +
      '```',
    markingRubric: [
      '[3M] Exact `container_of` macro derivation explaining `(char *)` byte arithmetic, `offsetof`, and `typeof` type check',
      '[2M] Exact 64-bit alignment proof (`offsetof = 8`, `sizeof = 24`) and hex address `0xffff888001000020`',
      '[3M] Clean kernel list code using `LIST_HEAD`, `list_add_tail`, `list_for_each_entry_safe`, `list_del`, and `kfree`'
    ],
    sourceNote: 'EXAM Lab / End-Sem — Linux Kernel Data Structures (`linux/list.h`)'
  },
  {
    id: 'ceq-51',
    topicId: 'linux-device-drivers',
    question:
      '(a) Trace the complete Linux **PCIe Device Driver** `probe()` initialization sequence (`pci_device_id`, `pci_enable_device`, `pci_request_regions`, **BAR mapping via `pci_iomap`**, DMA mask, and MSI/MSI-X interrupts), explaining what a PCI BAR is and why MMIO requires `ioread32()`/`iowrite32()`.\n(b) Explain the Linux **USB Driver** architecture: the 4-level descriptor hierarchy (**Device -> Configuration -> Interface -> Endpoint**), the 4 USB transfer types, and the asynchronous lifecycle of a **USB Request Block (`struct urb`)**.',
    examType: 'End-Sem',
    marks: 8,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Challenge+',
    solution:
      '### (a) Linux PCIe Driver Probe & BAR Mapping\n' +
      '- **What is a PCIe BAR (Base Address Register)?** Every PCIe function exposes up to 6 hardware configuration registers (`BAR0..BAR5`, 32-bit or paired 64-bit) telling the BIOS/OS the **size and physical bus address window** of the device\'s MMIO control registers or onboard memory (e.g., GPU VRAM / NIC registers).\n' +
      '- **`pci_driver.probe(struct pci_dev *pdev, const struct pci_device_id *id)` Sequence**:\n' +
      '  1. **Match**: Kernel PCI core matches hardware `(vendor_id, device_id)` against the driver\'s `MODULE_DEVICE_TABLE(pci, ...)`.\n' +
      '  2. **`pci_enable_device(pdev)`**: Powers on device and enables I/O & MMIO decoding; call `pci_set_master(pdev)` to enable PCIe Bus Mastering (required for DMA!).\n' +
      '  3. **`pci_request_regions(pdev, DRV_NAME)`**: Reserves the device\'s BAR physical ranges exclusively so no other driver collides.\n' +
      '  4. **`void __iomem *regs = pci_iomap(pdev, 0, 0)`**: Maps BAR 0\'s physical bus window into **non-cacheable kernel virtual memory** (`ioremap`).\n' +
      '  5. **`dma_set_mask_and_coherent(&pdev->dev, DMA_BIT_MASK(64))`**: Declares 64-bit DMA addressability.\n' +
      '  6. **`pci_alloc_irq_vectors(..., PCI_IRQ_MSIX | PCI_IRQ_MSI)`** + `request_irq()`: Registers per-queue MSI-X message-signaled interrupts.\n' +
      '- **Why `ioread32()` / `iowrite32()`**: Prevent compiler optimizations (caching/merging register writes), handle architecture endianness (PCIe is little-endian), and enforce I/O ordering barriers.\n\n' +
      '### (b) Linux USB Architecture & `struct urb` Lifecycle\n' +
      '- **4-Level USB Descriptor Hierarchy**:\n' +
      '  `USB Device` (1 per physical gadget) -> `Configuration` (power/bandwidth profile) -> **`Interface`** (1 logical function—e.g., webcam video vs webcam mic; **each Linux USB driver binds to an Interface!**) -> **`Endpoint`** (unidirectional data pipe: IN or OUT).\n' +
      '- **4 USB Transfer Types**:\n' +
      '  1. **Control** (Endpoint 0): Enumeration, configuration, small reliable commands.\n' +
      '  2. **Bulk**: Large, error-checked, non-real-time bursts (USB flash drives, printers).\n' +
      '  3. **Interrupt**: Small, periodic, bounded-latency polling (keyboards, mice, HID).\n' +
      '  4. **Isochronous**: Guaranteed bandwidth, **no retries** on bit errors (real-time USB audio/video).\n' +
      '- **Asynchronous `struct urb` (USB Request Block) Lifecycle**:\n' +
      '  1. Allocate: `urb = usb_alloc_urb(0, GFP_KERNEL);`\n' +
      '  2. Populate: `usb_fill_bulk_urb(urb, udev, pipe, buf, len, complete_cb, ctx);`\n' +
      '  3. Submit (non-blocking!): `usb_submit_urb(urb, GFP_ATOMIC);` -> USB Host Controller (xHCI) executes DMA asynchronously.\n' +
      '  4. Completion: Host controller IRQ invokes `complete_cb(urb)` in **interrupt context** (inspect `urb->status` and `urb->actual_length`, NEVER sleep!), then eventually `usb_free_urb(urb)`.',
    markingRubric: [
      '[4M] Complete PCIe `probe()` sequence (`enable`, `set_master`, `request_regions`, BAR `pci_iomap`, DMA mask, MSI-X) + BAR & `ioread32`/`iowrite32` rationale',
      '[2M] Exact USB 4-level hierarchy (noting Linux binds drivers to **Interfaces**) and all 4 transfer types',
      '[2M] Exact asynchronous `struct urb` lifecycle (`alloc -> fill -> submit -> IRQ completion callback -> free`)'
    ],
    sourceNote: 'EXAM End-Sem Challenge — LDD3 Ch. 12 (PCI) & Ch. 13 (USB)'
  },
  {
    id: 'ceq-52',
    topicId: 'linux-device-drivers',
    question:
      'Compare the kernel data structures and I/O pipelines of Linux\'s three specialized driver subsystems:\n(a) **Network Drivers**: `struct net_device`, **`struct sk_buff`** (`head`, `data`, `tail`, `end` pointers and `skb_push`/`skb_pull`), and **NAPI** interrupt mitigation.\n(b) **Block Drivers**: **`struct bio`**, **`blk-mq`** (software per-CPU staging queues -> hardware dispatch queues), and why `blk-mq` replaced the single request-queue lock.\n(c) **TTY Drivers**: The 3-layer TTY architecture (**TTY Core** <-> **Line Discipline `N_TTY`** <-> **Low-Level UART Driver**) and what each layer owns.',
    examType: 'End-Sem',
    marks: 10,
    questionStyle: 'Conceptual / Long Answer',
    difficulty: 'Challenge+',
    solution:
      '### (a) Network Drivers (`net_device`, `sk_buff`, NAPI)\n' +
      '- Unlike char/block devices, network interfaces have **no `/dev` node**—they register a **`struct net_device`** (`eth0`) exposing `net_device_ops` (`ndo_open`, `ndo_start_xmit`) accessed via sockets.\n' +
      '- **`struct sk_buff` (Socket Buffer)**: Manages a contiguous buffer using 4 pointers: `head <= data <= tail <= end`.\n' +
      '  - Pre-allocated **headroom** (`data - head`) lets TX layers prepend TCP, IP, and Ethernet headers via $O(1)$ **`skb_push()`** with **zero payload `memcpy`**!\n' +
      '  - On RX, layers strip headers in $O(1)$ via **`skb_pull()`** (advancing `data` forward).\n' +
      '- **NAPI (New API)**: Under high packet rates, receiving 1 IRQ per packet causes **Receive Livelock** (100% hardirq CPU, 0% app progress). On the first packet IRQ, NAPI **masks NIC RX interrupts** and polls batches of up to `budget = 64` packets inside `NET_RX_SOFTIRQ`, re-enabling interrupts ONLY when the RX ring empties.\n\n' +
      '### (b) Block Drivers (`struct bio` & `blk-mq`)\n' +
      '- **`struct bio` (Block I/O)**: Represents an in-flight scatter-gather block transfer as an array of `struct bio_vec` (`(page, offset, len)` tuples), decoupling logical I/O from physical contiguity.\n' +
      '- **Legacy Bottleneck**: Pre-3.13 Linux funneled all CPUs through **one global `request_queue` spinlock**, capping IOPS at ~200K—completely choking modern NVMe SSDs capable of >2M IOPS!\n' +
      '- **`blk-mq` (Multi-Queue Block Layer)**: Splits queuing into **two levels**:\n' +
      '  1. **Per-CPU Software Staging Queues (`blk_mq_ctx`)**: Lockless/local-CPU insertion & merging of `bio`s into `struct request`s—zero cross-core lock contention.\n' +
      '  2. **Hardware Dispatch Queues (`blk_mq_hw_ctx`)**: Mapped directly 1:1 to NVMe hardware submission/completion queue pairs and per-core MSI-X interrupts, invoking driver `blk_mq_ops.queue_rq()` in parallel across all cores!\n\n' +
      '### (c) TTY Drivers (3-Layer Architecture)\n' +
      'Linux cleanly decouples physical serial hardware from terminal editing/protocol behavior via **3 layers**:\n' +
      '1. **TTY Core (`tty_struct`, `/dev/ttyS0`, `/dev/pts/0`)**: Implements the VFS `file_operations` interface (`read`/`write`/`ioctl`), session & job-control management.\n' +
      '2. **TTY Line Discipline (`tty_ldisc`, default `N_TTY`)**: Pluggable middle transformation engine! Handles **canonical (cooked) line editing** (backspace, line buffering until `Enter`), character echo, CR/LF translation, and converting control keys (`Ctrl+C` -> **`SIGINT`**, `Ctrl+Z` -> **`SIGTSTP`**) into signals for the foreground process group! Swapping the line discipline (e.g., `N_PPP`, `N_SLIP`, `N_HCI` Bluetooth) turns the exact same serial port into a network/Bluetooth link without touching the UART driver!\n' +
      '3. **Low-Level TTY / UART Driver (`tty_driver`, `uart_ops`)**: Talks strictly to silicon registers/DMA/IRQs (baud rate, FIFO bytes in/out, flow control) and pushes received bytes up into the Line Discipline via `tty_insert_flip_string()` + `tty_flip_buffer_push()`.',
    markingRubric: [
      '[3.5M] Network subsystem: `net_device` (no `/dev`), `sk_buff` 4-pointer zero-copy `skb_push`/`skb_pull`, and NAPI receive-livelock mitigation',
      '[3.5M] Block subsystem: `struct bio` scatter-gather vectors + `blk-mq` 2-level per-CPU software -> NVMe hardware dispatch queues eliminating the single queue lock',
      '[3M] TTY 3-layer split (TTY Core, pluggable Line Discipline `N_TTY` handling canonical editing/echo/`Ctrl+C`->`SIGINT`, and low-level UART hardware driver)'
    ],
    sourceNote: 'EXAM End-Sem Challenge — LDD3 Ch. 16 (Block), Ch. 17 (Network), Ch. 18 (TTY)'
  }
];
