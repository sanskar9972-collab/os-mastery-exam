import type { LectureCheckQuestion } from '../types/os';

export const LECTURE_QUIZZES_PART_3: Record<number, LectureCheckQuestion[]> = {
  // ── Lec 75 · OS44c - Solved Example 3 | TLB | Page Table | GATE ──
  75: [
    {
      id: "lq-75-1",
      lecNumber: 75,
      question: "In a single-level paging system with sequential TLB lookup, the TLB access time is 15 ns, main-memory access time is 100 ns, and the TLB hit ratio is 80%. Assuming no page faults, what is the Effective Access Time (EAT)?",
      options: [
        "115 ns",
        "135 ns",
        "155 ns",
        "195 ns",
      ],
      correctIndex: 1,
      explanation: "A TLB hit takes 15 + 100 = 115 ns and a miss takes 15 + 2×100 = 215 ns. Thus EAT = 0.8×115 + 0.2×215 = 92 + 43 = 135 ns.",
    },
    {
      id: "lq-75-2",
      lecNumber: 75,
      question: "A system with sequential TLB lookup has t_TLB = 20 ns and t_mem = 100 ns (no page faults). What minimum TLB hit ratio α is required to achieve an Effective Access Time of 130 ns?",
      options: [
        "90%",
        "70%",
        "80%",
        "85%",
      ],
      correctIndex: 0,
      explanation: "Solving 20 + (2 − α)×100 = 130 gives (2 − α)×100 = 110, so 2 − α = 1.1 and α = 0.90 (90%).",
    },
    {
      id: "lq-75-3",
      lecNumber: 75,
      question: "In a single-level paging system with t_TLB = 10 ns and t_mem = 100 ns, suppose TLB search and page-table lookup happen in parallel. Assuming the page is in RAM, how long does a TLB miss take?",
      options: [
        "110 ns",
        "200 ns",
        "210 ns",
        "220 ns",
      ],
      correctIndex: 1,
      explanation: "Because the page-table fetch starts concurrently with the TLB lookup (and 10 ns < 100 ns), the TLB latency is overlapped; the miss takes 100 ns for the page table plus 100 ns for data = 200 ns.",
    },
  ],

  // ── Lec 76 · OS45 - Hierarchical (Multi-level) Page Table | Two-level Page Table ──
  76: [
    {
      id: "lq-76-1",
      lecNumber: 76,
      question: "What is the primary motivation for replacing a single flat page table with a hierarchical (two-level or multi-level) page table?",
      options: [
        "To eliminate the need for a TLB in hardware",
        "To reduce the number of memory accesses on a TLB miss",
        "To eliminate internal fragmentation inside physical frames",
        "To avoid allocating massive contiguous RAM for unused regions of a large virtual address space",
      ],
      correctIndex: 3,
      explanation: "Hierarchical paging pages the page table itself, allocating inner tables on demand only for virtual address regions the process actually uses.",
    },
    {
      id: "lq-76-2",
      lecNumber: 76,
      question: "A two-level paging system uses a 4 KB page size and 4-byte page-table entries (PTEs). How many bits are required for the inner page-table index so that each inner page table fits inside exactly one physical frame?",
      options: [
        "8 bits",
        "10 bits",
        "12 bits",
        "14 bits",
      ],
      correctIndex: 1,
      explanation: "One 4 KB frame holds 4096 / 4 = 1024 = 2^10 PTEs, so 10 bits are needed to index an inner page table.",
    },
    {
      id: "lq-76-3",
      lecNumber: 76,
      question: "In a two-level hierarchical page table system without a TLB (or on a TLB miss), how many main-memory accesses are required to read a single data word (assuming no page fault)?",
      options: [
        "1",
        "2",
        "3",
        "4",
      ],
      correctIndex: 2,
      explanation: "The hardware performs 1 access for the outer page directory, 1 access for the inner page table, and 1 access for the target data word (3 total).",
    },
  ],

  // ── Lec 77 · OS45a - Solved Example | 3-Level Page Table | GATE ──
  77: [
    {
      id: "lq-77-1",
      lecNumber: 77,
      question: "A 39-bit virtual address space uses 4 KB pages and 8-byte PTEs with a 3-level hierarchical page table where every table fits in one frame. What is the exact bit split (Level-1 : Level-2 : Level-3 : Offset)?",
      options: [
        "9 : 9 : 9 : 12",
        "10 : 10 : 7 : 12",
        "8 : 9 : 10 : 12",
        "9 : 10 : 10 : 10",
      ],
      correctIndex: 0,
      explanation: "A 4 KB page needs a 12-bit offset, leaving 27 VPN bits; each 4 KB frame holds 4096 / 8 = 512 = 2^9 entries, splitting evenly into 9 + 9 + 9 bits.",
    },
    {
      id: "lq-77-2",
      lecNumber: 77,
      question: "In a 3-level paging system where every page-table node occupies exactly one 4 KB frame, what is the minimum page-table memory allocated for a process that uses only a single virtual page?",
      options: [
        "4 KB",
        "8 KB",
        "12 KB",
        "16 KB",
      ],
      correctIndex: 2,
      explanation: "Even for one active virtual page, the OS must allocate one Level-1 directory, one Level-2 table, and one Level-3 table, totaling 3 × 4 KB = 12 KB.",
    },
    {
      id: "lq-77-3",
      lecNumber: 77,
      question: "A 32-bit virtual address system uses 1 KB pages and 4-byte PTEs with a 3-level page table where each lower-level table fits in one 1 KB frame. What is the bit allocation (L1 : L2 : L3 : Offset)?",
      options: [
        "8 : 8 : 6 : 10",
        "6 : 8 : 8 : 10",
        "7 : 7 : 8 : 10",
        "4 : 9 : 9 : 10",
      ],
      correctIndex: 1,
      explanation: "Offset is log2(1024) = 10 bits, leaving 22 VPN bits. Each 1 KB table holds 1024 / 4 = 256 = 2^8 entries, so L3 = 8, L2 = 8, and L1 = 22 − 16 = 6 bits.",
    },
  ],

  // ── Lec 78 · OS45b - Solved Example | Multi-level Page Table | GATE ──
  78: [
    {
      id: "lq-78-1",
      lecNumber: 78,
      question: "A system has a 46-bit virtual address space, 4 KB page size, and 4-byte PTEs. What is the minimum number of page-table levels required so that the outermost page directory fits within a single 4 KB frame?",
      options: [
        "2 levels",
        "3 levels",
        "4 levels",
        "5 levels",
      ],
      correctIndex: 2,
      explanation: "Offset is 12 bits (leaving 34 VPN bits) and each frame holds 4096 / 4 = 2^10 entries (10 bits/level). Thus ceil(34 / 10) = 4 levels are needed.",
    },
    {
      id: "lq-78-2",
      lecNumber: 78,
      question: "In a 4-level hierarchical paging system with sequential TLB lookup time t_TLB = 10 ns and main-memory access time t_mem = 50 ns, how long does a TLB miss take (assuming no page fault)?",
      options: [
        "210 ns",
        "250 ns",
        "260 ns",
        "310 ns",
      ],
      correctIndex: 2,
      explanation: "A TLB miss walks 4 page-table levels plus 1 data access (5 memory reads): 10 + 5×50 = 260 ns.",
    },
    {
      id: "lq-78-3",
      lecNumber: 78,
      question: "For a k-level hierarchical page table with sequential TLB lookup (hit ratio α, TLB latency t_TLB, memory latency t_mem, and no page faults), which expression equals the Effective Access Time (EAT)?",
      options: [
        "α(t_TLB + t_mem) + (1 − α)(t_TLB + (k + 1)·t_mem)",
        "α(t_TLB + t_mem) + (1 − α)(t_TLB + k·t_mem)",
        "α·t_TLB + (1 − α)(k + 1)·t_mem",
        "t_TLB + α·t_mem + (1 − α)·k·t_mem",
      ],
      correctIndex: 0,
      explanation: "A TLB hit needs 1 memory access (data), while a TLB miss needs k memory accesses for the page-table walk plus 1 access for the actual data word.",
    },
  ],

  // ── Lec 79 · OS46 - Hashed Page Table ──
  79: [
    {
      id: "lq-79-1",
      lecNumber: 79,
      question: "Why are hashed page tables especially attractive for sparse 64-bit virtual address spaces?",
      options: [
        "They map active VPNs into a compact table without allocating deep trees of empty intermediate page-table levels",
        "They guarantee zero hash collisions for all virtual page numbers",
        "They store one entry per physical frame instead of per virtual page",
        "They remove the need to store physical frame numbers in memory",
      ],
      correctIndex: 0,
      explanation: "Hashing the VPN directly into a fixed-size hash table avoids the multi-level pointer-chasing and empty-table overhead of deep hierarchical trees on sparse 64-bit spaces.",
    },
    {
      id: "lq-79-2",
      lecNumber: 79,
      question: "In a standard hashed page table using separate chaining, what three fields are stored in each linked-list node?",
      options: [
        "Virtual page number (VPN), mapped physical frame number (PFN), and pointer to the next node",
        "Process ID, base register, and limit register",
        "Page offset, dirty bit, and reference timestamp",
        "Segment number, segment length, and disk block address",
      ],
      correctIndex: 0,
      explanation: "When the hash of the VPN indexes a bucket, the OS walks the chain comparing the stored VPN against the requested VPN to retrieve the matching PFN.",
    },
    {
      id: "lq-79-3",
      lecNumber: 79,
      question: "How does a clustered page table improve upon a standard hashed page table for 64-bit systems?",
      options: [
        "It replaces hashing with binary search over sorted physical frames",
        "It allocates all 2^52 entries contiguously at boot time",
        "It compresses the page offset field to 4 bits",
        "Each linked-list entry holds mappings for several contiguous virtual pages instead of just one, improving spatial locality and shortening chains",
      ],
      correctIndex: 3,
      explanation: "Clustered page tables group multiple adjacent virtual pages (e.g., 16) into a single hash-chain entry, reducing metadata overhead and chain traversal length.",
    },
  ],

  // ── Lec 80 · OS47 - Inverted page table ──
  80: [
    {
      id: "lq-80-1",
      lecNumber: 80,
      question: "A machine has 4 GB of physical RAM, 4 KB pages, 48-bit virtual addresses, and 64 active processes. If each Inverted Page Table (IPT) entry is 8 bytes, what is the total memory consumed by the IPT?",
      options: [
        "8 MB",
        "64 MB",
        "512 MB",
        "1 GB",
      ],
      correctIndex: 0,
      explanation: "An IPT stores exactly one entry per physical frame system-wide, independent of process count: (4 GB / 4 KB) × 8 B = 2^20 × 8 B = 8 MB.",
    },
    {
      id: "lq-80-2",
      lecNumber: 80,
      question: "Why must every entry in an Inverted Page Table include a Process ID (PID) alongside the virtual page number (VPN)?",
      options: [
        "To compute the byte offset within the physical frame",
        "To prevent the TLB from caching kernel pages",
        "To determine the disk cylinder number during swapping",
        "Because multiple processes can use the same VPN while mapping to different physical frames in the single global table",
      ],
      correctIndex: 3,
      explanation: "Since only one global IPT exists for all processes, the pair (PID, VPN) is required to uniquely identify which process owns a given frame.",
    },
    {
      id: "lq-80-3",
      lecNumber: 80,
      question: "Which pair of challenges is a well-known drawback of Inverted Page Tables compared to per-process page tables?",
      options: [
        "Huge per-process table memory and external fragmentation",
        "Inability to support demand paging and larger page offsets",
        "Requirement for contiguous process allocation and Belady anomaly",
        "Slower VPN-to-PFN lookup (requiring search or hashing) and difficulty mapping shared memory pages to one frame",
      ],
      correctIndex: 3,
      explanation: "Because an IPT is indexed by physical frame rather than VPN, lookups need an auxiliary hash table and each physical frame can directly record only one (PID, VPN) mapping, complicating shared pages.",
    },
  ],

  // ── Lec 81 · OS48 - Swapping in Operating Systems ──
  81: [
    {
      id: "lq-81-1",
      lecNumber: 81,
      question: "A 20 MB process must be swapped out to a backing store with a sustained transfer rate of 40 MB/s and an average disk latency of 8 ms. What is the total swap-out time?",
      options: [
        "58 ms",
        "258 ms",
        "500 ms",
        "508 ms",
      ],
      correctIndex: 3,
      explanation: "Data transfer time is 20 MB / (40 MB/s) = 0.5 s = 500 ms; adding 8 ms of disk latency gives 508 ms.",
    },
    {
      id: "lq-81-2",
      lecNumber: 81,
      question: "Which OS scheduling component is primarily responsible for swapping entire processes out to backing store and later swapping them back in to control the degree of multiprogramming?",
      options: [
        "Medium-term scheduler",
        "Short-term (CPU) scheduler",
        "I/O interrupt dispatcher",
        "Hardware MMU",
      ],
      correctIndex: 0,
      explanation: "The medium-term scheduler manages memory pressure by swapping inactive or lower-priority processes out to disk and bringing them back when RAM frees up.",
    },
    {
      id: "lq-81-3",
      lecNumber: 81,
      question: "Why do modern general-purpose operating systems rely primarily on demand paging rather than standard full-process swapping?",
      options: [
        "Full-process swapping cannot work with secondary disk storage",
        "Demand paging requires zero hardware support from the MMU",
        "Full-process swapping causes external fragmentation in the TLB",
        "Transferring an entire process image incurs very high I/O latency, whereas demand paging moves only the individual pages actually needed",
      ],
      correctIndex: 3,
      explanation: "Full-process swap transfer times are huge relative to CPU execution speeds, so modern OSes page individual frames on demand and only swap whole processes under severe memory shortage.",
    },
  ],

  // ── Lec 82 · OS49 - Virtual Memory | Demand Paging | Page Fault ──
  82: [
    {
      id: "lq-82-1",
      lecNumber: 82,
      question: "Under demand paging, what immediately occurs in hardware when a process references a virtual page whose Page Table Entry has its valid-invalid bit set to invalid?",
      options: [
        "The MMU triggers a page-fault trap to the operating system",
        "The process is immediately terminated with a segmentation fault",
        "The CPU stalls and reads the page directly from disk without OS involvement",
        "The TLB flushes all entries and retries the instruction",
      ],
      correctIndex: 0,
      explanation: "An invalid bit raises a page-fault trap into the OS kernel, which checks an internal table to distinguish an illegal access from a valid page currently on backing store.",
    },
    {
      id: "lq-82-2",
      lecNumber: 82,
      question: "In the 6-step page-fault servicing sequence, what happens immediately after the OS fetches the missing page from backing store into a free physical frame?",
      options: [
        "The process is swapped out by the medium-term scheduler",
        "The OS marks the page dirty and schedules a write-back",
        "The OS updates the page table (frame number and valid bit = 1) and restarts the trapped instruction",
        "The CPU skips the faulting instruction and advances the program counter",
      ],
      correctIndex: 2,
      explanation: "Once disk I/O finishes, the OS updates the internal table and PTE to mark the page resident/valid, then restarts the exact instruction that faulted.",
    },
    {
      id: "lq-82-3",
      lecNumber: 82,
      question: "Why can even a very small page-fault rate (such as 1 fault per 1,000 memory accesses) drastically degrade Effective Access Time?",
      options: [
        "Because page faults double the virtual address width",
        "Because millisecond-scale disk service time is roughly 10^4 to 10^5 times slower than nanosecond-scale RAM access",
        "Because every page fault permanently disables the TLB",
        "Because page faults require recompiling the process binary",
      ],
      correctIndex: 1,
      explanation: "Due to the massive speed gap between RAM (ns) and backing store (ms), even p = 10^-3 adds thousands of nanoseconds to the average memory access time.",
    },
  ],

  // ── Lec 83 · OS49a - Solved Example 1 | Page Fault | GATE ──
  83: [
    {
      id: "lq-83-1",
      lecNumber: 83,
      question: "A demand-paging system has a main-memory access time of 100 ns, an average page-fault service time of 5 ms, and a page-fault probability p = 10^-4. What is the Effective Access Time (EAT)?",
      options: [
        "150.00 ns",
        "500.00 ns",
        "599.99 ns",
        "600.10 ns",
      ],
      correctIndex: 2,
      explanation: "Converting 5 ms = 5,000,000 ns gives EAT = (1 − 0.0001)×100 + 0.0001×5,000,000 = 99.99 + 500 = 599.99 ns.",
    },
    {
      id: "lq-83-2",
      lecNumber: 83,
      question: "Given t_mem = 200 ns and average page-fault service time t_pf = 10 ms, what is the approximate maximum page-fault probability p allowed to keep performance degradation at or below 10% (EAT <= 220 ns)?",
      options: [
        "2 × 10^-4",
        "2 × 10^-5",
        "2 × 10^-6",
        "2 × 10^-7",
      ],
      correctIndex: 2,
      explanation: "From 200 + p×(10,000,000 − 200) <= 220, we get p <= 20 / 9,999,800 ≈ 2 × 10^-6 (1 fault per 500,000 accesses).",
    },
    {
      id: "lq-83-3",
      lecNumber: 83,
      question: "When evaluating EAT = (1 − p)·t_mem + p·t_pf in numerical problems, what is the exact conversion factor between milliseconds (ms) and nanoseconds (ns)?",
      options: [
        "1 ms = 10^3 ns",
        "1 ms = 10^5 ns",
        "1 ms = 10^6 ns",
        "1 ms = 10^9 ns",
      ],
      correctIndex: 2,
      explanation: "Since 1 ms = 10^-3 s and 1 ns = 10^-9 s, every millisecond equals 10^6 (one million) nanoseconds.",
    },
  ],

  // ── Lec 84 · OS49b - Solved Example 2 | Page Fault | GATE ──
  84: [
    {
      id: "lq-84-1",
      lecNumber: 84,
      question: "In a demand-paging system, servicing a page fault takes 8 ms if the replaced page is unmodified (clean) and 20 ms if it is modified (dirty). If 70% of replaced pages are modified, what is the average page-fault service time?",
      options: [
        "11.6 ms",
        "14.0 ms",
        "16.4 ms",
        "18.2 ms",
      ],
      correctIndex: 2,
      explanation: "Average t_pf = 0.30×8 ms + 0.70×20 ms = 2.4 + 14.0 = 16.4 ms.",
    },
    {
      id: "lq-84-2",
      lecNumber: 84,
      question: "A system has t_mem = 100 ns, clean page-fault time = 10 ms, and dirty page-fault time = 25 ms, with 40% of evicted victims modified. What approximate maximum page-fault rate p keeps EAT <= 180 ns?",
      options: [
        "5 × 10^-5",
        "5 × 10^-6",
        "8 × 10^-6",
        "1 × 10^-5",
      ],
      correctIndex: 1,
      explanation: "First compute average t_pf = 0.60×10 + 0.40×25 = 16 ms = 16,000,000 ns. Solving 100 + p×(16,000,000 − 100) <= 180 gives p ≈ 80 / 16,000,000 = 5 × 10^-6.",
    },
    {
      id: "lq-84-3",
      lecNumber: 84,
      question: "Suppose clean page-fault time is 8 ms and dirty page-fault time is 20 ms. If the proportion of modified victim pages drops from 70% to 20%, by how much does the average page-fault service time decrease?",
      options: [
        "4.0 ms",
        "6.0 ms",
        "8.0 ms",
        "10.4 ms",
      ],
      correctIndex: 1,
      explanation: "At 70% dirty, t_pf = 0.3×8 + 0.7×20 = 16.4 ms; at 20% dirty, t_pf = 0.8×8 + 0.2×20 = 10.4 ms, a reduction of 6.0 ms.",
    },
  ],

  // ── Lec 85 · OS49c - Solved Example 3 | Page Fault | GATE ──
  85: [
    {
      id: "lq-85-1",
      lecNumber: 85,
      question: "Consider a single 3-address machine instruction `ADD [C], [A], [B]` that fetches the instruction, reads memory operands A and B, and writes to a distinct memory destination C. If the instruction and each operand can independently straddle a page boundary, what is the worst-case number of page faults for executing this single instruction?",
      options: [
        "4",
        "6",
        "8",
        "10",
      ],
      correctIndex: 2,
      explanation: "Each of the 4 memory accesses (instruction fetch, operand A, operand B, destination C) can span up to 2 pages, giving 2 + 2 + 2 + 2 = 8 page faults in the worst case.",
    },
    {
      id: "lq-85-2",
      lecNumber: 85,
      question: "On a system with 4 KB pages, a fixed-length 4-byte instruction is guaranteed to be strictly 4-byte aligned in virtual memory. At most how many page faults can the instruction-fetch phase alone trigger?",
      options: [
        "0",
        "1",
        "2",
        "4",
      ],
      correctIndex: 1,
      explanation: "Because 4096 is an exact multiple of 4, a 4-byte aligned instruction can never straddle a 4 KB page boundary, so fetching it can cause at most 1 page fault.",
    },
    {
      id: "lq-85-3",
      lecNumber: 85,
      question: "Why must CPU hardware support clean instruction restart (such as undoing auto-increment register changes or saving intermediate state) in a demand-paged system?",
      options: [
        "Because a page fault can occur mid-instruction (e.g., on an operand fetch or overlapping block move) and the instruction must re-execute without corrupting state",
        "Because page faults only happen before an instruction begins",
        "Because the OS cannot modify page tables while a process is paused",
        "Because demand paging disables hardware interrupts during arithmetic operations",
      ],
      correctIndex: 0,
      explanation: "If an instruction faults after partially updating registers or memory, restarting it without architectural undo/resume support would produce incorrect results.",
    },
  ],

  // ── Lec 86 · OS50 - Copy on Write | Operating Systems ──
  86: [
    {
      id: "lq-86-1",
      lecNumber: 86,
      question: "Immediately after a parent process invokes `fork()` in an OS using Copy-on-Write (CoW), how are the parent and child data pages mapped in physical memory?",
      options: [
        "Every parent page is eagerly duplicated into brand-new frames for the child",
        "Parent and child share the same physical frames with their PTEs marked read-only (CoW)",
        "The child receives zero page-table entries until it calls `exec()`",
        "The parent pages are swapped out to disk while the child runs",
      ],
      correctIndex: 1,
      explanation: "Copy-on-Write avoids eager copying by pointing both parent and child page tables to the same physical frames marked read-only.",
    },
    {
      id: "lq-86-2",
      lecNumber: 86,
      question: "Under Copy-on-Write, what sequence of actions occurs when the child process writes to a shared page after `fork()`?",
      options: [
        "A protection fault traps to the OS, which allocates a new frame, copies the page, updates the child PTE as writable, and restarts the write",
        "The write modifies the shared frame directly so both parent and child see the new value",
        "The OS terminates the child process with a read-only violation",
        "The OS copies the entire address space of the parent into new frames at once",
      ],
      correctIndex: 0,
      explanation: "Only the specific page being modified triggers a CoW fault and gets lazily duplicated into a private writable frame, keeping all unmodified pages shared.",
    },
    {
      id: "lq-86-3",
      lecNumber: 86,
      question: "Why does Copy-on-Write make the classic Unix `fork()` followed immediately by `exec()` pattern dramatically faster?",
      options: [
        "Because `exec()` discards the inherited address space anyway, so CoW completely eliminates wasted copying of parent pages during `fork()`",
        "Because `exec()` reuses the parent stack without creating a new address space",
        "Because CoW keeps the child process inside the parent PID",
        "Because CoW disables page-fault traps during `exec()`",
      ],
      correctIndex: 0,
      explanation: "When the child immediately calls `exec()`, almost none of the parent pages are written before replacement, so zero-copy sharing avoids duplicating megabytes of RAM unnecessarily.",
    },
  ],

  // ── Lec 87 · OS51 - Page Replacement | Dirty Bit ──
  87: [
    {
      id: "lq-87-1",
      lecNumber: 87,
      question: "How does the hardware Dirty (Modified) bit in a Page Table Entry reduce page-fault overhead during page replacement?",
      options: [
        "It prevents a modified page from ever being chosen as a victim",
        "It doubles the disk transfer bandwidth when flushing pages",
        "It allows unmodified victim pages (Dirty = 0) to be overwritten immediately without writing them back to disk",
        "It eliminates the need for a valid-invalid bit",
      ],
      correctIndex: 2,
      explanation: "If Dirty = 0, the copy on backing store is still identical to the frame in RAM, so the OS skips the disk write-back and performs only a single read transfer.",
    },
    {
      id: "lq-87-2",
      lecNumber: 87,
      question: "When physical memory is full and the selected victim page has Dirty = 1, how many disk page transfers are required to complete the page fault?",
      options: [
        "0 transfers",
        "1 transfer",
        "2 transfers",
        "3 transfers",
      ],
      correctIndex: 2,
      explanation: "Two disk transfers are needed: first writing the modified victim frame out to backing store, then reading the newly requested page into that frame.",
    },
    {
      id: "lq-87-3",
      lecNumber: 87,
      question: "Who sets a page’s Dirty bit to 1, and when is it cleared back to 0?",
      options: [
        "Hardware sets it automatically whenever any byte in the page is written; the OS clears it when the page is freshly loaded from (or flushed to) disk",
        "The OS sets it on every memory read; hardware clears it on a TLB miss",
        "The compiler sets it at compile time; the linker clears it at load time",
        "Hardware sets it on instruction fetch; the CPU clears it on context switch",
      ],
      correctIndex: 0,
      explanation: "The MMU hardware sets the Dirty bit to 1 on any write access to that page, and the OS resets it to 0 once the frame is synchronized with backing store.",
    },
  ],

  // ── Lec 88 · OS52 - FIFO Page Replacement Algorithm | Belady's Anomaly ──
  88: [
    {
      id: "lq-88-1",
      lecNumber: 88,
      question: "What is Belady’s Anomaly in virtual-memory page replacement?",
      options: [
        "A situation where allocating more physical frames to a process results in more page faults for certain reference strings",
        "A drop in CPU utilization caused by excessive disk fragmentation",
        "A hardware bug where the TLB returns a stale frame number",
        "A condition where FIFO always causes fewer faults than Optimal replacement",
      ],
      correctIndex: 0,
      explanation: "Counterintuitively, under non-stack algorithms like FIFO, increasing the frame count can cause a different eviction sequence that produces strictly more page faults.",
    },
    {
      id: "lq-88-2",
      lecNumber: 88,
      question: "For the classic Belady’s Anomaly reference string `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5` under FIFO replacement, how many page faults occur with 3 frames versus 4 frames?",
      options: [
        "10 faults with 3 frames; 9 faults with 4 frames",
        "9 faults with 3 frames; 10 faults with 4 frames",
        "8 faults with 3 frames; 9 faults with 4 frames",
        "9 faults with 3 frames; 8 faults with 4 frames",
      ],
      correctIndex: 1,
      explanation: "Tracing FIFO on this 12-reference string produces 9 page faults with 3 frames (hits on 1, 2, 5) and 10 page faults with 4 frames (hits only on the first 1, 2).",
    },
    {
      id: "lq-88-3",
      lecNumber: 88,
      question: "Which formal property does FIFO violate, making it susceptible to Belady’s Anomaly?",
      options: [
        "The principle of spatial locality",
        "The stack (inclusion) property",
        "The mutual exclusion property",
        "The Banker’s safety property",
      ],
      correctIndex: 1,
      explanation: "FIFO violates the stack inclusion property because the set of resident pages with n frames is not guaranteed to be a subset of the resident pages with n + 1 frames.",
    },
  ],

  // ── Lec 89 · OS52a - Solved example | FIFO Page Replacement | GATE ──
  89: [
    {
      id: "lq-89-1",
      lecNumber: 89,
      question: "Trace the reference string `7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2` with 3 initially empty frames under FIFO page replacement. What is the total number of page faults?",
      options: [
        "8",
        "9",
        "10",
        "11",
      ],
      correctIndex: 2,
      explanation: "Only three references hit in RAM (the first repeated 0 at step 5, plus 3 and 2 at steps 12–13), leaving 13 − 3 = 10 page faults.",
    },
    {
      id: "lq-89-2",
      lecNumber: 89,
      question: "Under FIFO page replacement, how does a page hit affect the referenced page’s position in the replacement queue?",
      options: [
        "It leaves the page’s queue position completely unchanged",
        "It moves the page to the back (newest position) of the queue",
        "It moves the page to the front (oldest position) of the queue",
        "It resets the timestamps of all other resident pages",
      ],
      correctIndex: 0,
      explanation: "FIFO tracks only when a page was originally loaded into memory; subsequent hits never refresh its position in the eviction queue.",
    },
    {
      id: "lq-89-3",
      lecNumber: 89,
      question: "Trace `4, 7, 6, 1, 7, 6, 1, 2, 7, 2` with 3 initially empty frames under FIFO. Which page is evicted when page `2` is first referenced (step 8), and what is the total page-fault count?",
      options: [
        "Page 1 is evicted; 6 total faults",
        "Page 6 is evicted; 5 total faults",
        "Page 7 is evicted; 7 total faults",
        "Page 7 is evicted; 6 total faults",
      ],
      correctIndex: 3,
      explanation: "Before step 8 the queue (oldest→newest) is [7, 6, 1] because hits on 7, 6, 1 do not alter FIFO order; thus 2 evicts 7 (fault #5), then 7 evicts 6 (fault #6), and the final 2 hits.",
    },
  ],

  // ── Lec 90 · OS53 - Least Recently Used (LRU) Page Replacement Algorithm ──
  90: [
    {
      id: "lq-90-1",
      lecNumber: 90,
      question: "Trace the reference string `7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2` with 3 initially empty frames under LRU page replacement. How many page faults occur?",
      options: [
        "7",
        "8",
        "9",
        "10",
      ],
      correctIndex: 2,
      explanation: "Under LRU, hits occur at steps 5 (0), 7 (0), 12 (3), and 13 (2)—4 hits out of 13 references—yielding 13 − 4 = 9 page faults.",
    },
    {
      id: "lq-90-2",
      lecNumber: 90,
      question: "Why is the LRU page replacement algorithm guaranteed to be immune to Belady’s Anomaly?",
      options: [
        "Because LRU predicts future page accesses accurately",
        "Because LRU never evicts dirty pages",
        "Because LRU uses a circular FIFO queue internally",
        "Because LRU satisfies the stack inclusion property: the k most recently used pages are always a subset of the k + 1 most recently used pages",
      ],
      correctIndex: 3,
      explanation: "Adding an extra frame under LRU strictly preserves every page that would have been resident with fewer frames, so faults can never increase.",
    },
    {
      id: "lq-90-3",
      lecNumber: 90,
      question: "Which data structure implements exact LRU replacement in O(1) victim selection without scanning all page-table timestamps?",
      options: [
        "A singly linked FIFO queue updated only on misses",
        "A circular array indexed by physical frame number",
        "A doubly linked list (stack) where every referenced page is moved to the top and the victim is always removed from the bottom",
        "A hash table sorted by virtual page number",
      ],
      correctIndex: 2,
      explanation: "Moving each accessed page to the MRU end of a doubly linked list keeps the least recently used victim immediately available at the LRU tail.",
    },
  ],

  // ── Lec 91 · OS54 - Optimal Page Replacement Algorithm ──
  91: [
    {
      id: "lq-91-1",
      lecNumber: 91,
      question: "Trace the reference string `7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2` with 3 initially empty frames under Optimal (OPT) page replacement. How many page faults occur?",
      options: [
        "6",
        "7",
        "8",
        "9",
      ],
      correctIndex: 1,
      explanation: "Optimal faults on 7, 0, 1 (cold misses), 2 (evicts 7), 3 (evicts 1), 4 (evicts 0), and 0 at step 11 (evicts 4), giving 7 total faults.",
    },
    {
      id: "lq-91-2",
      lecNumber: 91,
      question: "Why is Optimal (OPT) page replacement used mainly as an offline theoretical benchmark rather than an online OS policy?",
      options: [
        "It requires exact knowledge of future memory references, which an OS cannot know in advance",
        "It suffers severely from Belady’s Anomaly",
        "It requires more physical RAM than FIFO or LRU",
        "It only works when page sizes are smaller than 1 KB",
      ],
      correctIndex: 0,
      explanation: "OPT evicts the page whose next reference is farthest in the future, which is impossible to know during live execution but provides the exact theoretical lower bound.",
    },
    {
      id: "lq-91-3",
      lecNumber: 91,
      question: "During an Optimal page replacement trace, suppose two resident pages will never be referenced again in the remainder of the string. How does choosing one over the other affect the total Optimal fault count?",
      options: [
        "Evicting the older page always produces strictly fewer faults",
        "Both choices produce the exact same minimum total number of page faults",
        "Evicting the lower-numbered page always produces strictly fewer faults",
        "It triggers Belady’s Anomaly on the next reference",
      ],
      correctIndex: 1,
      explanation: "Both never-again-used pages have infinite distance to next use, so either is an optimal victim and yields the identical minimum fault count.",
    },
  ],

  // ── Lec 92 · OS54a - Solved Example | Page Replacement | GATE ──
  92: [
    {
      id: "lq-92-1",
      lecNumber: 92,
      question: "Compare FIFO, LRU, and Optimal on the reference string `1, 2, 3, 2, 1, 5, 2, 1, 6, 2, 5, 6` using 3 initially empty frames. What are the exact page-fault counts (FIFO, LRU, OPT)?",
      options: [
        "FIFO = 7, LRU = 6, OPT = 5",
        "FIFO = 8, LRU = 7, OPT = 6",
        "FIFO = 8, LRU = 6, OPT = 5",
        "FIFO = 9, LRU = 6, OPT = 5",
      ],
      correctIndex: 2,
      explanation: "With 3 frames, FIFO suffers 8 faults (evicting active pages 1 and 2), LRU adapts to recency for 6 faults, and Optimal evicts 3 then 1 for just 5 faults.",
    },
    {
      id: "lq-92-2",
      lecNumber: 92,
      question: "A reference string accesses 6 distinct virtual pages on a system with 3 initially empty frames. How many compulsory (cold-miss) page faults must occur under ANY demand-paging algorithm?",
      options: [
        "3",
        "9",
        "Depends on whether FIFO or LRU is used",
        "6",
      ],
      correctIndex: 3,
      explanation: "The very first access to each of the 6 distinct pages must always miss in initially empty frames, creating 6 unavoidable compulsory faults regardless of policy.",
    },
    {
      id: "lq-92-3",
      lecNumber: 92,
      question: "For any reference string and fixed number of frames m, which relationship between page-fault counts is always guaranteed?",
      options: [
        "OPT <= LRU <= FIFO always",
        "LRU <= OPT <= FIFO always",
        "FIFO <= LRU whenever m >= 4",
        "OPT <= LRU and OPT <= FIFO (while LRU and FIFO can beat each other depending on the workload)",
      ],
      correctIndex: 3,
      explanation: "Optimal is always a lower bound on faults, whereas on certain cyclic/looping strings FIFO can actually incur fewer faults than LRU.",
    },
  ],

  // ── Lec 93 · OS55 - Frame Allocation | Operating Systems ──
  93: [
    {
      id: "lq-93-1",
      lecNumber: 93,
      question: "What determines the strict minimum number of physical frames that an OS must allocate to each running process?",
      options: [
        "The CPU instruction-set architecture—specifically the maximum distinct pages a single instruction may need to reference to complete",
        "The total size of the hard disk swap partition",
        "The average number of open files per process",
        "The size of the L1 cache divided by the page size",
      ],
      correctIndex: 0,
      explanation: "If a process has fewer frames than the maximum pages touched by a single instruction (including indirect addressing), that instruction will fault endlessly without ever finishing.",
    },
    {
      id: "lq-93-2",
      lecNumber: 93,
      question: "An OS distributes 60 available physical frames using proportional allocation among three processes of sizes 20 KB, 40 KB, and 60 KB. How many frames does each process receive?",
      options: [
        "20, 20, and 20 frames",
        "10, 20, and 30 frames",
        "15, 20, and 25 frames",
        "12, 24, and 24 frames",
      ],
      correctIndex: 1,
      explanation: "Total size S = 120 KB. Using a_i = (s_i / S) × m gives (20/120)×60 = 10, (40/120)×60 = 20, and (60/120)×60 = 30 frames.",
    },
    {
      id: "lq-93-3",
      lecNumber: 93,
      question: "What is the main drawback of using equal frame allocation when running a mix of very small utility processes and large data-intensive processes?",
      options: [
        "It violates the architecture minimum-frame requirement for small processes",
        "It requires recomputing page offsets on every context switch",
        "It forces the OS to switch from paging to segmentation",
        "It wastes frames on small processes that do not need them while starving large processes of needed working memory",
      ],
      correctIndex: 3,
      explanation: "Giving every process m / n frames ignores process size and memory demand, leaving surplus frames idle in tiny processes while large processes page-fault heavily.",
    },
  ],

  // ── Lec 94 · OS56 - Global vs Local Page Replacement | Operating Systems ──
  94: [
    {
      id: "lq-94-1",
      lecNumber: 94,
      question: "In global page replacement, from which pool of frames may the OS choose a victim when process P1 incurs a page fault?",
      options: [
        "Only from frames currently allocated to P1",
        "Only from kernel-space locked frames",
        "Only from frames whose Dirty bit is 0",
        "From all replaceable frames in physical memory, including frames held by other processes",
      ],
      correctIndex: 3,
      explanation: "Global replacement allows a faulting process to reclaim a frame from any other process (subject to priority/minimum limits), dynamically changing each process’s frame count.",
    },
    {
      id: "lq-94-2",
      lecNumber: 94,
      question: "What is the primary disadvantage of global page replacement compared to local page replacement?",
      options: [
        "It always produces lower aggregate system throughput than local replacement",
        "It leaves idle frames permanently locked inside inactive processes",
        "It prevents sharing read-only code pages across processes",
        "A process cannot control its own page-fault rate because other memory-hungry processes can steal its frames",
      ],
      correctIndex: 3,
      explanation: "Under global replacement, one process’s sudden paging burst can evict frames belonging to unrelated processes, causing unpredictable performance degradation.",
    },
    {
      id: "lq-94-3",
      lecNumber: 94,
      question: "Why does global page replacement generally deliver higher overall system throughput than strict local replacement?",
      options: [
        "It dynamically shifts underutilized frames from quiet processes to active processes that need more memory",
        "It eliminates disk I/O during dirty-page evictions",
        "It guarantees zero page faults for high-priority jobs",
        "It avoids updating page tables on context switches",
      ],
      correctIndex: 0,
      explanation: "Local replacement traps unused frames inside processes that are not actively using them, whereas global replacement redistributes those frames to raise overall utilization.",
    },
  ],

  // ── Lec 95 · OS57 - Thrashing | Working Set ──
  95: [
    {
      id: "lq-95-1",
      lecNumber: 95,
      question: "How does the classic thrashing feedback spiral collapse CPU utilization when multiprogramming rises too high?",
      options: [
        "Processes finish too quickly, leaving the ready queue empty",
        "The TLB overflows and forces the CPU to run in single-user mode",
        "High CPU utilization overheats the disk controller and slows seek times",
        "Heavy paging stalls processes on disk I/O, causing CPU utilization to plunge; the scheduler misreads low CPU usage and admits even more processes, worsening paging",
      ],
      correctIndex: 3,
      explanation: "When processes spend more time paging than executing, CPU utilization drops sharply; admitting additional processes shrinks each process’s frames even further and deepens the collapse.",
    },
    {
      id: "lq-95-2",
      lecNumber: 95,
      question: "Given the page reference string `2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6, 2` and a working-set window Δ = 5, what is the Working Set Size (WSS) immediately after the 10th reference (`1`)?",
      options: [
        "2",
        "3",
        "4",
        "5",
      ],
      correctIndex: 1,
      explanation: "The 5 most recent references ending at index 10 are `7, 7, 7, 5, 1`, which contain 3 distinct pages `{1, 5, 7}`, so WSS = 3.",
    },
    {
      id: "lq-95-3",
      lecNumber: 95,
      question: "In Denning’s Working-Set model, if the sum of active working-set sizes D = Σ WSS_i exceeds the total available physical frames m, what must the OS do to stop thrashing?",
      options: [
        "Suspend (swap out) one or more processes and reallocate their frames to the remaining processes until D <= m",
        "Admit more CPU-bound processes to raise CPU utilization",
        "Switch the page replacement policy from LRU to FIFO",
        "Reduce the working-set window Δ to 1",
      ],
      correctIndex: 0,
      explanation: "Whenever total working-set demand D exceeds available frames m, thrashing is imminent; suspending a process lowers the degree of multiprogramming so remaining processes keep their working sets resident.",
    },
  ],

  // ── Lec 96 · OS58 - Kernel Memory Allocation | Buddy System ──
  96: [
    {
      id: "lq-96-1",
      lecNumber: 96,
      question: "A kernel Buddy System manages a 256 KB contiguous memory pool. If the kernel requests 35 KB, what block size is allocated and how much internal fragmentation results?",
      options: [
        "36 KB allocated; 1 KB internal fragmentation",
        "64 KB allocated; 29 KB internal fragmentation",
        "128 KB allocated; 93 KB internal fragmentation",
        "64 KB allocated; 0 KB internal fragmentation",
      ],
      correctIndex: 1,
      explanation: "The Buddy System rounds every request up to the next power of 2 (64 KB >= 35 KB), leaving 64 − 35 = 29 KB of internal fragmentation.",
    },
    {
      id: "lq-96-2",
      lecNumber: 96,
      question: "Starting from a single free 256 KB segment in a Buddy System, after a 35 KB request is satisfied (allocating a 64 KB block), what free blocks remain in the pool?",
      options: [
        "Three 64 KB blocks",
        "One 32 KB block, one 64 KB block, and one 128 KB block",
        "One contiguous 192 KB block",
        "One 64 KB block and one 128 KB block",
      ],
      correctIndex: 3,
      explanation: "The 256 KB segment splits into 128 KB + 128 KB, and one 128 KB half splits into 64 KB (allocated) + 64 KB (free), leaving free buddies of 64 KB and 128 KB.",
    },
    {
      id: "lq-96-3",
      lecNumber: 96,
      question: "What is the key strength of the Buddy System for kernel allocations, and what is its main trade-off?",
      options: [
        "Fast splitting and rapid coalescing of adjacent free buddies into physically contiguous power-of-2 blocks, at the cost of power-of-2 internal fragmentation",
        "Zero internal fragmentation, at the cost of non-contiguous physical pages",
        "Elimination of external fragmentation with O(n) compaction on every free()",
        "Ability to allocate arbitrary odd byte sizes without rounding",
      ],
      correctIndex: 0,
      explanation: "Adjacent freed buddies coalesce immediately back into larger physically contiguous chunks (essential for DMA), though rounding up to powers of 2 wastes up to nearly 50% of a block.",
    },
  ],

  // ── Lec 97 · OS59 - Hard Disk Drive | Disk Scheduling ──
  97: [
    {
      id: "lq-97-1",
      lecNumber: 97,
      question: "In a multi-platter Hard Disk Drive, what does the term \"cylinder\" refer to?",
      options: [
        "The collection of all concentric tracks at the same radial arm position across all platter surfaces",
        "A single 512-byte sector on the outermost platter surface",
        "The spindle motor that rotates the platters at constant RPM",
        "The total number of sectors located on one platter surface",
      ],
      correctIndex: 0,
      explanation: "All read/write heads move together on one actuator arm, so the aligned tracks at a single radius across every platter surface form a cylinder accessible without seeking.",
    },
    {
      id: "lq-97-2",
      lecNumber: 97,
      question: "What is the average rotational latency of a hard disk spinning at 6,000 RPM?",
      options: [
        "2.5 ms",
        "5.0 ms",
        "10.0 ms",
        "12.0 ms",
      ],
      correctIndex: 1,
      explanation: "At 6,000 RPM = 100 revolutions/second, one full rotation takes 10 ms, so average rotational latency (half a rotation) is 10 / 2 = 5.0 ms.",
    },
    {
      id: "lq-97-3",
      lecNumber: 97,
      question: "Disk I/O latency consists of seek time, rotational latency, and data transfer time. Which component do disk scheduling algorithms (FCFS, SSTF, SCAN, C-SCAN) primarily optimize?",
      options: [
        "Rotational latency",
        "Electronic bus transfer time",
        "Spindle startup time",
        "Seek time (radial head movement across cylinders)",
      ],
      correctIndex: 3,
      explanation: "Seek time is the slowest mechanical step, so disk schedulers reorder pending requests by cylinder number to minimize total radial arm travel.",
    },
  ],

  // ── Lec 98 · OS59a - Solved Example 1 | Hard Disk | GATE ──
  98: [
    {
      id: "lq-98-1",
      lecNumber: 98,
      question: "A hard disk has 4 platters (recording on both sides of each platter), 1,024 tracks per surface, 64 sectors per track, and 512 bytes per sector. What is its total capacity?",
      options: [
        "128 MB",
        "256 MB",
        "512 MB",
        "1 GB",
      ],
      correctIndex: 1,
      explanation: "There are 4×2 = 8 surfaces. Total capacity = 8 × 1,024 × 64 × 512 = 2^3 × 2^10 × 2^6 × 2^9 = 2^28 bytes = 256 MB.",
    },
    {
      id: "lq-98-2",
      lecNumber: 98,
      question: "A hard disk spins at 7,200 RPM. What is its average rotational latency (rounded to two decimal places)?",
      options: [
        "2.08 ms",
        "4.17 ms",
        "8.33 ms",
        "12.00 ms",
      ],
      correctIndex: 1,
      explanation: "7,200 RPM = 120 RPS, so one full revolution takes 1000 / 120 = 8.33 ms; average rotational latency is half of that, 4.17 ms.",
    },
    {
      id: "lq-98-3",
      lecNumber: 98,
      question: "A disk rotates at 6,000 RPM (10 ms per revolution) and has 200 sectors per track. How long does it take to transfer one sector once the head is aligned at the beginning of that sector?",
      options: [
        "0.025 ms",
        "0.05 ms",
        "0.5 ms",
        "2.0 ms",
      ],
      correctIndex: 1,
      explanation: "One full track passes under the head in 10 ms, so transferring 1 of 200 sectors takes 10 / 200 = 0.05 ms (50 microseconds).",
    },
  ],

  // ── Lec 99 · OS59b - Solved Example 2 | Hard Disk | GATE ──
  99: [
    {
      id: "lq-99-1",
      lecNumber: 99,
      question: "A disk rotates at 6,000 RPM and stores 128 sectors per track with 512 bytes per sector (64 KB per track). What is its sustained track data transfer rate?",
      options: [
        "640 KB/s",
        "3,200 KB/s",
        "6,400 KB/s",
        "12,800 KB/s",
      ],
      correctIndex: 2,
      explanation: "At 6,000 RPM = 100 RPS, one full 64 KB track is read per revolution, yielding a transfer rate of 64 KB × 100 = 6,400 KB/s.",
    },
    {
      id: "lq-99-2",
      lecNumber: 99,
      question: "A hard disk has an average seek time of 8 ms, spins at 6,000 RPM, and transfers data at 4,000 KB/s. What is the total average time to read a 4 KB block?",
      options: [
        "9 ms",
        "13 ms",
        "14 ms",
        "19 ms",
      ],
      correctIndex: 2,
      explanation: "Total time = avg seek (8 ms) + avg rotational latency at 6,000 RPM (5 ms) + transfer time (4 KB / 4,000 KB/s = 1 ms) = 14 ms.",
    },
    {
      id: "lq-99-3",
      lecNumber: 99,
      question: "If a hard disk’s rotational speed doubles from 5,400 RPM to 10,800 RPM while bytes per track remain constant, how do average rotational latency and peak transfer rate change?",
      options: [
        "Rotational latency halves and peak transfer rate doubles",
        "Both double",
        "Rotational latency halves while peak transfer rate stays unchanged",
        "Both are cut in half",
      ],
      correctIndex: 0,
      explanation: "Average rotational latency is 1 / (2 × RPS) so it halves when RPS doubles, while peak transfer rate (bytes/track × RPS) doubles.",
    },
  ],

  // ── Lec 100 · OS60 - FCFS Disk Scheduling | Disk Scheduling ──
  100: [
    {
      id: "lq-100-1",
      lecNumber: 100,
      question: "A disk head starts at cylinder 50 and services the request queue `95, 180, 34, 119, 11` using FCFS scheduling. What is the total head movement (in cylinders)?",
      options: [
        "361 cylinders",
        "424 cylinders",
        "469 cylinders",
        "512 cylinders",
      ],
      correctIndex: 2,
      explanation: "Summing sequential hops gives |95−50| + |180−95| + |34−180| + |119−34| + |11−119| = 45 + 85 + 146 + 85 + 108 = 469 cylinders.",
    },
    {
      id: "lq-100-2",
      lecNumber: 100,
      question: "Which key guarantee does FCFS disk scheduling provide despite its high total seek distance?",
      options: [
        "Globally minimum head movement",
        "Lowest possible rotational latency",
        "Automatic grouping of adjacent cylinders",
        "Strict fairness with zero starvation",
      ],
      correctIndex: 3,
      explanation: "Because requests are served strictly in arrival order, every request is guaranteed to complete in bounded order without ever starving.",
    },
    {
      id: "lq-100-3",
      lecNumber: 100,
      question: "Why does FCFS disk scheduling perform poorly compared to SSTF or SCAN on random disk workloads?",
      options: [
        "It forces the disk to spin at half its rated RPM",
        "It ignores cylinder proximity, causing the actuator arm to swing back and forth wildly across the platter",
        "It drops requests located at cylinder 0",
        "It requires sorting the request queue after every I/O",
      ],
      correctIndex: 1,
      explanation: "By honoring arrival order alone, FCFS repeatedly traverses the entire disk even when other pending requests lie just a few cylinders away.",
    },
  ],

  // ── Lec 101 · OS61 - SCAN Disk Scheduling ──
  101: [
    {
      id: "lq-101-1",
      lecNumber: 101,
      question: "A disk has cylinders 0–199, the head starts at cylinder 53 moving toward 199, and pending requests are `98, 183, 37, 122, 14, 124, 65, 67`. Under standard SCAN, what is the total head movement?",
      options: [
        "236 cylinders",
        "299 cylinders",
        "331 cylinders",
        "382 cylinders",
      ],
      correctIndex: 2,
      explanation: "SCAN sweeps from 53 up to boundary 199 (199 − 53 = 146), then reverses down to the lowest request 14 (199 − 14 = 185), totaling 146 + 185 = 331 cylinders.",
    },
    {
      id: "lq-101-2",
      lecNumber: 101,
      question: "For the same disk (cylinders 0–199, head at 53, requests `98, 183, 37, 122, 14, 124, 65, 67`), what is the total head movement under standard SCAN if the head initially moves toward cylinder 0?",
      options: [
        "183 cylinders",
        "208 cylinders",
        "236 cylinders",
        "331 cylinders",
      ],
      correctIndex: 2,
      explanation: "SCAN sweeps from 53 down to boundary 0 (53 cylinders), then reverses up to the highest request 183 (183 cylinders), totaling 53 + 183 = 236 cylinders.",
    },
    {
      id: "lq-101-3",
      lecNumber: 101,
      question: "Why is SCAN called the \"elevator algorithm\", and what issue of SSTF does it resolve?",
      options: [
        "It only services the highest-numbered track first, resolving rotational delay",
        "It jumps directly from cylinder 199 to 0 without servicing on the way back",
        "It executes requests in strict arrival order like FCFS",
        "It sweeps monotonically in one direction to the disk boundary before reversing, eliminating the distant-track starvation of SSTF",
      ],
      correctIndex: 3,
      explanation: "Like an elevator servicing floors on the way up and down, SCAN guarantees every track is visited on each back-and-forth pass, preventing starvation.",
    },
  ],

  // ── Lec 102 · OS61a - Shortest Seek Time First (SSTF) Scheduling | Hard Disk | Solved example | GATE ──
  102: [
    {
      id: "lq-102-1",
      lecNumber: 102,
      question: "A disk head starts at cylinder 53 with pending requests `98, 183, 37, 122, 14, 124, 65, 67`. Under SSTF, what are the first four cylinders serviced and the total head movement across all 8 requests?",
      options: [
        "65, 67, 98, 122; 208 cylinders",
        "65, 67, 37, 14; 236 cylinders",
        "37, 14, 65, 67; 208 cylinders",
        "65, 67, 37, 14; 252 cylinders",
      ],
      correctIndex: 1,
      explanation: "From 53 the nearest sequence is 65 (+12) → 67 (+2) → 37 (+30) → 14 (+23) → 98 (+84) → 122 (+24) → 124 (+2) → 183 (+59) = 236 cylinders.",
    },
    {
      id: "lq-102-2",
      lecNumber: 102,
      question: "What is the primary weakness of SSTF disk scheduling under continuous heavy I/O traffic?",
      options: [
        "It always moves more cylinders than FCFS",
        "It requires the head to travel to cylinder 0 after every request",
        "It cannot handle more than one request per cylinder",
        "Starvation of requests near the inner or outer edges when new requests keep arriving close to the current head position",
      ],
      correctIndex: 3,
      explanation: "Because SSTF always greedily picks the closest pending cylinder, a steady stream of nearby requests can indefinitely starve far-away cylinders.",
    },
    {
      id: "lq-102-3",
      lecNumber: 102,
      question: "Is SSTF guaranteed to achieve the globally minimum total head movement for every static batch of pending requests?",
      options: [
        "Yes—choosing the locally shortest seek at every step is always globally optimal",
        "No—SSTF is a greedy heuristic, and occasionally moving to a slightly farther boundary first yields lower total travel",
        "Yes—provided the disk has fewer than 200 cylinders",
        "No—only FCFS achieves the globally minimum seek distance",
      ],
      correctIndex: 1,
      explanation: "SSTF optimizes only the next immediate hop; in cases where a slightly farther side has fewer tracks to backtrack across, a non-greedy order can achieve smaller total movement.",
    },
  ],

  // ── Lec 103 · OS61b - Solved Example 1 | SSTF, FCFS Disk Scheduling | GATE ──
  103: [
    {
      id: "lq-103-1",
      lecNumber: 103,
      question: "A disk head starts at cylinder 50 with pending queue `82, 170, 43, 140, 24, 16, 190`. How many fewer cylinders does SSTF traverse compared to FCFS?",
      options: [
        "208 cylinders",
        "434 cylinders",
        "450 cylinders",
        "642 cylinders",
      ],
      correctIndex: 1,
      explanation: "FCFS travels 32 + 88 + 127 + 97 + 116 + 8 + 174 = 642 cylinders. SSTF goes 50→43→24→16→82→140→170→190 for (50−16) + (190−16) = 208 cylinders, saving 642 − 208 = 434 cylinders.",
    },
    {
      id: "lq-103-2",
      lecNumber: 103,
      question: "A disk head starts at cylinder 60 with pending requests `100, 20, 80, 10` and a seek time of 3 ms per cylinder. How much total seek time does SSTF save over FCFS?",
      options: [
        "120 ms",
        "240 ms",
        "360 ms",
        "390 ms",
      ],
      correctIndex: 2,
      explanation: "FCFS moves |100−60| + |20−100| + |80−20| + |10−80| = 250 cyl (750 ms). SSTF goes 60→80→100→20→10 = 130 cyl (390 ms), saving 120 cyl × 3 ms = 360 ms.",
    },
    {
      id: "lq-103-3",
      lecNumber: 103,
      question: "In SSTF, suppose the disk arm just moved upward from cylinder 30 to cylinder 50, and the two closest pending requests are at cylinders 40 and 60 (both 10 cylinders away). What is the standard tie-breaking rule?",
      options: [
        "Always jump to cylinder 0 first",
        "Drop both requests and service the farthest cylinder",
        "Switch the remaining queue to FCFS",
        "Continue in the current direction of head travel (to cylinder 60) to avoid an unnecessary arm reversal",
      ],
      correctIndex: 3,
      explanation: "When two requests are equidistant in SSTF, continuing in the existing movement direction avoids mechanical deceleration and reversal.",
    },
  ],

  // ── Lec 104 · OS62 - C-SCAN Disk Scheduling ──
  104: [
    {
      id: "lq-104-1",
      lecNumber: 104,
      question: "What is the main advantage of C-SCAN (Circular SCAN) over standard SCAN disk scheduling?",
      options: [
        "It provides a more uniform wait time across all cylinders by servicing requests in only one sweep direction",
        "It always produces a shorter total cylinder count than SCAN",
        "It eliminates the need to ever reach a disk boundary",
        "It removes rotational latency completely",
      ],
      correctIndex: 0,
      explanation: "Standard SCAN favors cylinders near the reversing edge; treating the disk as a circular list in C-SCAN gives every cylinder a more uniform wait time.",
    },
    {
      id: "lq-104-2",
      lecNumber: 104,
      question: "A disk has cylinders 0–199, the head starts at 53 moving toward 199, and pending requests are `98, 183, 37, 122, 14, 124, 65, 67`. Under standard C-SCAN (counting the full return jump from 199 to 0), what is the total head movement?",
      options: [
        "183 cylinders",
        "331 cylinders",
        "382 cylinders",
        "405 cylinders",
      ],
      correctIndex: 2,
      explanation: "C-SCAN sweeps 53→199 (146), wraps 199→0 (199), and continues 0→14→37 (37), totaling 146 + 199 + 37 = 382 cylinders.",
    },
    {
      id: "lq-104-3",
      lecNumber: 104,
      question: "In that same C-SCAN run (cylinders 0–199, starting at 53 moving toward 199, pending requests including `37` and `14`), in what order are `37` and `14` serviced?",
      options: [
        "37 first, then 14 during the return sweep",
        "37 first, then 14 before reaching cylinder 199",
        "Neither is serviced until the queue is empty",
        "14 first, then 37 after wrapping around to cylinder 0",
      ],
      correctIndex: 3,
      explanation: "C-SCAN does not service any requests during its return jump from 199 back to 0; once at 0 it resumes sweeping upward, servicing 14 then 37.",
    },
  ],

  // ── Lec 105 · OS63 - Introduction to Files | Directory ──
  105: [
    {
      id: "lq-105-1",
      lecNumber: 105,
      question: "What is the fundamental purpose of the OS \"file\" abstraction?",
      options: [
        "To force user programs to compute raw cylinder-head-sector addresses directly",
        "To replace RAM paging during process execution",
        "To guarantee contiguous physical placement of every program on disk",
        "To present a uniform, named, permission-controlled logical storage unit mapped onto physical secondary-storage blocks",
      ],
      correctIndex: 3,
      explanation: "Files hide hardware-specific disk block geometry behind a logical named byte/record sequence managed by the operating system.",
    },
    {
      id: "lq-105-2",
      lecNumber: 105,
      question: "Which of the following sets consists strictly of standard file attributes maintained by an operating system?",
      options: [
        "CPU burst length, quantum size, TLB hit ratio, and page offset",
        "Platter count, spindle RPM, seek rate, and sector interleave",
        "PID, ready-queue priority, stack pointer, and dirty bit",
        "Name, unique identifier, type, location, size, protection, and timestamps",
      ],
      correctIndex: 3,
      explanation: "File metadata stored in directory/FCB/inode structures tracks the filename, unique ID, type, on-disk location, current size, access permissions, and time/user stamps.",
    },
    {
      id: "lq-105-3",
      lecNumber: 105,
      question: "In a file system, what is the primary structural role of a directory?",
      options: [
        "To hold the raw binary contents of all user programs in one contiguous block",
        "To act as a symbol table translating user-visible filenames into their persistent file identifiers or metadata structures",
        "To schedule disk arm movement across cylinders",
        "To cache virtual-to-physical memory translations",
      ],
      correctIndex: 1,
      explanation: "Directories separate human-readable names from underlying storage blocks by mapping each filename to its file control block (or inode number).",
    },
  ],

  // ── Lec 106 · OS64 - File operations | File access ──
  106: [
    {
      id: "lq-106-1",
      lecNumber: 106,
      question: "Why do operating systems require an `open()` operation before repeated `read()` or `write()` calls on a file?",
      options: [
        "To search the directory once and cache the file’s metadata in an in-memory open-file table so subsequent I/O uses a fast handle",
        "To copy the entire file into RAM before reading a single byte",
        "To convert a sequential file into a contiguous file on disk",
        "To lock the entire disk volume from all other processes",
      ],
      correctIndex: 0,
      explanation: "Without `open()`, every `read()` or `write()` would have to repeat an expensive disk directory traversal to locate the file’s metadata.",
    },
    {
      id: "lq-106-2",
      lecNumber: 106,
      question: "When an OS maintains both a per-process open-file table and a system-wide open-file table, which item is stored in the per-process table?",
      options: [
        "The file’s on-disk starting block address",
        "The process’s individual current file-position (read/write offset) pointer and access mode",
        "The total system-wide open count for that file",
        "The file’s creation timestamp and total byte size on disk",
      ],
      correctIndex: 1,
      explanation: "Multiple processes opening the same file share one system-wide entry (size, disk location, open count) but each tracks its own current offset in its per-process table.",
    },
    {
      id: "lq-106-3",
      lecNumber: 106,
      question: "Which file access method allows reading or writing logical block `k` directly in O(1) logical steps without traversing blocks `0` through `k − 1`?",
      options: [
        "Direct (random/relative) access",
        "Sequential access",
        "Tape-stream access",
        "FIFO queued access",
      ],
      correctIndex: 0,
      explanation: "Direct access models a file as a numbered sequence of blocks/records so the OS can jump immediately to any block number `k` (essential for databases).",
    },
  ],

  // ── Lec 107 · OS65 - Directory Structure ──
  107: [
    {
      id: "lq-107-1",
      lecNumber: 107,
      question: "What major limitation of a single-level directory structure is resolved by two-level and tree-structured directories?",
      options: [
        "Inability to store files larger than 4 KB",
        "External fragmentation of free disk blocks",
        "Inability to perform sequential file reads",
        "Global filename collisions—every file across all users had to have a unique name in a single-level directory",
      ],
      correctIndex: 3,
      explanation: "Separating directories per user (two-level) or hierarchically (tree) lets different users and subdirectories reuse identical filenames cleanly via distinct paths.",
    },
    {
      id: "lq-107-2",
      lecNumber: 107,
      question: "In an acyclic-graph directory supporting file sharing, what happens when the original directory entry of a shared file is deleted if another directory points to it via a symbolic (soft) link versus a hard link?",
      options: [
        "The symbolic link becomes a dangling pointer, whereas a hard link keeps the file alive until its reference count drops to zero",
        "Both links become dangling pointers immediately",
        "The hard link becomes a dangling pointer, whereas the symbolic link preserves the file data",
        "Deleting the original entry automatically deletes every symbolic link in the file system",
      ],
      correctIndex: 0,
      explanation: "A symbolic link stores only a pathname and breaks if the target path disappears; a hard link increments the inode’s reference count so storage is freed only when the last link is removed.",
    },
    {
      id: "lq-107-3",
      lecNumber: 107,
      question: "Why do general-graph directories (which permit cycles between directories) complicate file-system management compared to acyclic-graph directories?",
      options: [
        "Relative pathnames stop working completely",
        "Users can no longer create subdirectories",
        "Files inside cycles cannot be opened for reading",
        "Directory traversals can enter infinite loops, and self-referencing cycles can prevent reference counts from reaching zero without garbage collection",
      ],
      correctIndex: 3,
      explanation: "Cycles break simple tree searches unless loop detection is added, and isolated cyclic structures retain nonzero reference counts, requiring a garbage-collection pass to reclaim space.",
    },
  ],

  // ── Lec 108 · OS66 - Directory Implementation ──
  108: [
    {
      id: "lq-108-1",
      lecNumber: 108,
      question: "What is the main performance bottleneck of implementing a directory as an unsorted linear list of `(filename, pointer)` entries?",
      options: [
        "Finding an existing file—or checking for duplicate names on creation—requires an O(n) linear search",
        "It requires a fixed maximum number of files per folder",
        "It cannot store variable-length file data blocks",
        "It suffers from hash-bucket collisions",
      ],
      correctIndex: 0,
      explanation: "While trivial to program, scanning an unsorted linear directory list takes O(n) time and becomes very slow in directories with thousands of entries.",
    },
    {
      id: "lq-108-2",
      lecNumber: 108,
      question: "How does a hash-table directory implementation improve lookup speed over a linear list, and what trade-off does it introduce?",
      options: [
        "It reduces average lookup time to near O(1), but requires managing hash collisions and fixed table sizing/resizing",
        "It guarantees zero collisions and uses less disk space than a linear list",
        "It eliminates the need to store filenames in the directory",
        "It automatically keeps directory entries sorted alphabetically",
      ],
      correctIndex: 0,
      explanation: "Hashing the filename jumps directly to a bucket in near-O(1) time, though collision resolution (such as chained overflow lists) and hash-table sizing must be handled.",
    },
    {
      id: "lq-108-3",
      lecNumber: 108,
      question: "Which software technique is widely used alongside directory lists or trees to avoid repeated slow disk scans for frequently accessed filenames?",
      options: [
        "Keeping an in-memory directory-entry cache of recently resolved filenames",
        "Reformatting the directory after every delete",
        "Disabling relative pathnames",
        "Storing every directory entry in the hardware TLB",
      ],
      correctIndex: 0,
      explanation: "Caching recently looked-up directory entries in RAM exploits locality of reference so repeated path lookups avoid disk reads.",
    },
  ],

  // ── Lec 109 · OS67 - Contiguous Allocation | File Storage ──
  109: [
    {
      id: "lq-109-1",
      lecNumber: 109,
      question: "Under contiguous file allocation, a file starts at disk block 240 and occupies 50 consecutive 4 KB blocks. Which physical disk block contains byte offset 10,000 of this file?",
      options: [
        "Block 241",
        "Block 243",
        "Block 242",
        "Block 244",
      ],
      correctIndex: 2,
      explanation: "Logical block index = floor(10,000 / 4,096) = 2 (bytes 8,192–12,287). Adding the starting block gives 240 + 2 = block 242 in O(1) time.",
    },
    {
      id: "lq-109-2",
      lecNumber: 109,
      question: "What are the two major drawbacks of pure contiguous disk allocation?",
      options: [
        "Slow sequential reads and O(n) random block access",
        "Pointer corruption breaking the entire chain and high index-block waste",
        "Inability to know the file size from the directory entry",
        "External fragmentation of free disk space and difficulty growing a file dynamically in place",
      ],
      correctIndex: 3,
      explanation: "Contiguous allocation leaves scattered unusable free holes (external fragmentation) and forces costly relocation or compaction when a file outgrows its reserved run.",
    },
    {
      id: "lq-109-3",
      lecNumber: 109,
      question: "How do extent-based file systems mitigate the rigidity of pure contiguous allocation while retaining fast sequential I/O?",
      options: [
        "By storing a next-block pointer inside every individual data block",
        "By forcing every file to be exactly one disk cylinder long",
        "By allocating a file as a small sequence of contiguous multi-block chunks (extents) when additional space is needed",
        "By placing all files inside a single hash table in RAM",
      ],
      correctIndex: 2,
      explanation: "If a file outgrows its initial contiguous extent, the OS appends another contiguous extent rather than copying the entire file to a new larger hole.",
    },
  ],

  // ── Lec 110 · OS68 - Linked Allocation | FAT | File Storage ──
  110: [
    {
      id: "lq-110-1",
      lecNumber: 110,
      question: "Why is random (direct) access to logical block 150 slow in pure linked file allocation (without a FAT)?",
      options: [
        "Because linked allocation suffers from severe external fragmentation",
        "Because linked allocation forbids files larger than 128 blocks",
        "Because the directory does not store the starting block of the file",
        "Because the OS must read blocks 0 through 149 sequentially from disk to follow embedded next-block pointers to block 150",
      ],
      correctIndex: 3,
      explanation: "Since each block’s address is stored only inside the preceding data block, reaching block k requires O(k) disk reads.",
    },
    {
      id: "lq-110-2",
      lecNumber: 110,
      question: "A file system uses pure linked allocation with 1 KB (1,024-byte) disk blocks, reserving 4 bytes per block for the next-block pointer. How many disk blocks are required to store a 5,100-byte file?",
      options: [
        "4 blocks",
        "5 blocks",
        "6 blocks",
        "7 blocks",
      ],
      correctIndex: 1,
      explanation: "Each block holds 1,024 − 4 = 1,020 bytes of user data, so a 5,100-byte file requires ceil(5,100 / 1,020) = 5 blocks exactly.",
    },
    {
      id: "lq-110-3",
      lecNumber: 110,
      question: "How does a File Allocation Table (FAT) dramatically improve random-access performance over pure linked allocation?",
      options: [
        "It forces every file to occupy contiguous disk sectors",
        "It replaces block pointers with binary search trees inside every sector",
        "It centralizes all next-block pointers into one table that can be cached in RAM, so chain traversal requires no intermediate data-block disk reads",
        "It eliminates the need for a directory entry",
      ],
      correctIndex: 2,
      explanation: "With the FAT cached in memory, the OS follows the link chain to block k in RAM and performs only a single disk seek/read for the target data block.",
    },
  ],

  // ── Lec 111 · OS69 - Indexed Allocation | File Storage ──
  111: [
    {
      id: "lq-111-1",
      lecNumber: 111,
      question: "A file system uses single-level indexed allocation with a 4 KB disk block size and 4-byte block pointers. What is the maximum file size supported by one index block?",
      options: [
        "1 MB",
        "2 MB",
        "4 MB",
        "16 MB",
      ],
      correctIndex: 2,
      explanation: "One 4 KB index block stores 4,096 / 4 = 1,024 block pointers, addressing up to 1,024 × 4 KB = 4,096 KB = 4 MB.",
    },
    {
      id: "lq-111-2",
      lecNumber: 111,
      question: "A combined UNIX-style inode has 12 direct pointers, 1 single-indirect pointer, and 1 double-indirect pointer. With 4 KB blocks and 4-byte block pointers (1,024 pointers per indirect block), what is the maximum number of data blocks a single file can address?",
      options: [
        "1,036 blocks",
        "1,048,588 blocks",
        "1,049,612 blocks",
        "2,097,152 blocks",
      ],
      correctIndex: 2,
      explanation: "Total addressable blocks = 12 (direct) + 1,024 (single-indirect) + 1,024^2 (double-indirect) = 12 + 1,024 + 1,048,576 = 1,049,612 blocks (4 GB + 4 MB + 48 KB).",
    },
    {
      id: "lq-111-3",
      lecNumber: 111,
      question: "What is the key advantage of indexed allocation, and what overhead does a naive per-file index block incur for tiny files?",
      options: [
        "Zero pointer overhead for small files, at the cost of severe external fragmentation",
        "Zero external fragmentation and O(1) direct random access, at the cost of dedicating an entire index block even for a 1-block file",
        "Faster sequential access than contiguous allocation, at the cost of O(n) random seeks",
        "Elimination of internal fragmentation inside data blocks, at the cost of disabling file growth",
      ],
      correctIndex: 1,
      explanation: "Collecting all block pointers in an index block gives direct access without external fragmentation, while UNIX combined inodes add direct pointers so small files avoid wasting an extra index block.",
    },
  ],
};
