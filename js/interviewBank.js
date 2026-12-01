/*
 * CoreFlow module: Interview Knowledge Base
 * -----------------------------------------
 * Cards for Linux kernel internals, GPU architecture, embedded C / RTOS coding,
 * debugging scenarios and how top-tier hardware / systems companies tend to
 * interview. Each card: key points, follow-up questions, optional code, and a
 * "Try it" jump into the matching simulator view. Includes a random mock
 * question with a reveal-able answer outline.
 * Content is general guidance distilled from public material, not any company's
 * internal question list.
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e, zh: false };
  const tr = I18N.tr;
  const { htmlEl } = CF.util;
  const L = (en, zh) => [en, zh];
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);

  const CATS = {
    linux: L('Linux kernel', 'Linux kernel'),
    gpu: L('GPU architecture', 'GPU 架構'),
    embedded: L('Embedded C / RTOS', '嵌入式 C / RTOS'),
    debug: L('Debugging scenarios', '除錯情境題'),
    company: L('How top companies interview', '頂尖大廠怎麼考'),
  };

  /** card(cat, title, points[], followups[], code?, tryIt?) */
  const card = (cat, title, points, followups, code, tryIt) => ({ cat, title, points, followups, code, tryIt });

  const CARDS = [
    /* ---------------- Linux kernel ---------------- */
    card('linux', L('Interrupt context vs process context', '中斷上下文 vs 行程上下文'),
      [L('Top half (hardirq): runs with the line masked, must not sleep, keep it microseconds; ack the device and schedule the rest.', 'Top half（hardirq）：該中斷線被遮蔽、不能睡眠，控制在微秒等級；確認裝置後把剩下的工作排出去。'),
        L('Bottom halves: softirq (per-CPU, cannot sleep, NET/BLOCK/TIMER), tasklet (legacy), workqueue (process context, can sleep), threaded IRQ (request_threaded_irq, can sleep).', 'Bottom half：softirq（per-CPU、不能睡，NET/BLOCK/TIMER）、tasklet（舊式）、workqueue（行程上下文，可睡）、threaded IRQ（request_threaded_irq，可睡）。'),
        L('in_interrupt() / in_atomic(): no mutex, no GFP_KERNEL, no copy_to_user in atomic context.', 'in_interrupt() / in_atomic()：atomic 上下文不能用 mutex、不能 GFP_KERNEL、不能 copy_to_user。'),
        L('IRQF_ONESHOT keeps a level-triggered line masked until the threaded handler finishes.', 'IRQF_ONESHOT 讓 level 觸發的中斷線在 threaded handler 結束前保持遮蔽。')],
      [L('Your I2C touch driver must read 64 bytes when INT# fires. Where do you do the read and why?', 'I2C 觸控驅動在 INT# 觸發時要讀 64 bytes，你在哪裡讀？為什麼？'), L('What happens if you call mutex_lock() in a top half?', '在 top half 呼叫 mutex_lock() 會怎樣？')],
      'ret = devm_request_threaded_irq(dev, irq, NULL, ts_thread_fn,\n                                IRQF_ONESHOT, "ts", priv);\n/* top half = NULL -> default handler just wakes the thread */',
      { tier: 'touch', iface: 'int' }),
    card('linux', L('Locking: spinlock, mutex, RCU, atomics', '鎖：spinlock、mutex、RCU、atomic'),
      [L('spinlock: busy-waits, disables preemption; use spin_lock_irqsave() if the same data is touched from an IRQ handler.', 'spinlock：忙等、關閉搶占；若 IRQ handler 也會碰同一份資料，用 spin_lock_irqsave()。'),
        L('mutex: sleeps, process context only, owner-tracked, priority inheritance under PREEMPT_RT (rt_mutex).', 'mutex：會睡眠、只能在行程上下文、記錄 owner，PREEMPT_RT 下有優先權繼承（rt_mutex）。'),
        L('RCU: lock-free readers (rcu_read_lock), writers publish with rcu_assign_pointer and free after synchronize_rcu / call_rcu.', 'RCU：讀者免鎖（rcu_read_lock），寫者用 rcu_assign_pointer 發佈，等 synchronize_rcu / call_rcu 後才釋放。'),
        L('seqlock for small, read-mostly data; atomic_t / refcount_t for counters; lockdep finds ordering bugs.', 'seqlock 適合小又多讀的資料；atomic_t / refcount_t 用於計數；lockdep 找出鎖順序錯誤。')],
      [L('Two locks A and B are taken in different orders in two paths. What happens and how do you detect it?', '兩條路徑以不同順序拿鎖 A、B，會發生什麼？怎麼偵測？'), L('When is RCU better than a reader-writer lock?', '什麼情況 RCU 比讀寫鎖好？')],
      'spin_lock_irqsave(&priv->lock, flags);\nlist_add_tail(&req->node, &priv->pending);\nspin_unlock_irqrestore(&priv->lock, flags);',
      { staff: 'pi' }),
    card('linux', L('Memory allocation & the DMA API', '記憶體配置與 DMA API'),
      [L('kmalloc: physically contiguous, small; vmalloc: virtually contiguous, can sleep; GFP_ATOMIC in atomic context.', 'kmalloc：實體連續、適合小塊；vmalloc：虛擬連續、可能睡眠；atomic 上下文用 GFP_ATOMIC。'),
        L('dma_alloc_coherent: CPU and device always see the same data (uncached or snooped); dma_map_single/sg: streaming, ownership passes with dma_sync_*.', 'dma_alloc_coherent：CPU 與裝置永遠看到一致資料（不快取或硬體 snoop）；dma_map_single/sg：streaming，以 dma_sync_* 轉移擁有權。'),
        L('The DMA address (IOVA) is not the physical address when an IOMMU is present; always use the dma_addr_t returned by the API.', '有 IOMMU 時 DMA 位址（IOVA）不等於實體位址；一定要用 API 回傳的 dma_addr_t。'),
        L('Buddy allocator for pages, SLUB for objects, CMA for large contiguous buffers.', 'Buddy allocator 管頁面、SLUB 管物件、CMA 提供大塊連續緩衝。')],
      [L('Why can you not pass a vmalloc buffer straight to a DMA engine?', '為什麼不能把 vmalloc 的緩衝直接給 DMA 引擎？'), L('Explain cache coherency problems with streaming DMA on ARM.', '說明 ARM 上 streaming DMA 的快取一致性問題。')],
      'buf = dma_alloc_coherent(dev, RING_BYTES, &ring_dma, GFP_KERNEL);\n/* program ring_dma (IOVA) into the device, use buf from the CPU */\naddr = dma_map_single(dev, skb->data, len, DMA_TO_DEVICE);\nif (dma_mapping_error(dev, addr)) goto err;',
      { staff: 'sg' }),
    card('linux', L('Linux device model & probe()', 'Linux 驅動模型與 probe()'),
      [L('bus ↔ device ↔ driver: the bus matches devices to drivers (PCI IDs, DT compatible, ACPI _HID), then calls probe().', 'bus ↔ device ↔ driver：匯流排用 PCI ID、DT compatible、ACPI _HID 比對裝置與驅動，然後呼叫 probe()。'),
        L('probe(): get resources (ioremap/devm_platform_ioremap_resource, IRQ, clocks, regulators), init hardware, register with a subsystem.', 'probe()：取得資源（ioremap/devm_platform_ioremap_resource、IRQ、clock、regulator）、初始化硬體、註冊到子系統。'),
        L('devm_* frees resources automatically on unbind; -EPROBE_DEFER retries when a supplier is not ready.', 'devm_* 在解除綁定時自動釋放資源；供應者還沒好時回 -EPROBE_DEFER 稍後重試。'),
        L('module_init/module_platform_driver, MODULE_DEVICE_TABLE for autoloading.', 'module_init / module_platform_driver，MODULE_DEVICE_TABLE 讓模組自動載入。')],
      [L('Walk me through what happens from insmod to your probe() being called.', '從 insmod 到你的 probe() 被呼叫，中間發生了什麼？'), L('Your driver probes on one board but not another. How do you debug?', '你的驅動在一塊板子上會 probe、另一塊不會，怎麼查？')],
      'static const struct of_device_id ts_of_match[] = {\n    { .compatible = "vendor,ts1234" }, { }\n};\nMODULE_DEVICE_TABLE(of, ts_of_match);\nmodule_platform_driver(ts_driver);',
      { tier: 'mcu', iface: 'i2c' }),
    card('linux', L('Character devices, ioctl, mmap, poll', '字元裝置、ioctl、mmap、poll'),
      [L('file_operations: open/read/write/unlocked_ioctl/mmap/poll/release.', 'file_operations：open/read/write/unlocked_ioctl/mmap/poll/release。'),
        L('copy_to_user / copy_from_user validate user pointers; never dereference them directly.', 'copy_to_user / copy_from_user 會驗證使用者指標；絕不能直接解參考。'),
        L('poll: wait_queue + poll_wait(); wake_up_interruptible() from the IRQ/bottom half.', 'poll：wait_queue + poll_wait()；在 IRQ/bottom half 呼叫 wake_up_interruptible()。'),
        L('mmap a DMA buffer with dma_mmap_coherent() for zero-copy user access.', '用 dma_mmap_coherent() 把 DMA 緩衝 mmap 給使用者，做到零拷貝。')],
      [L('Design the user API for an ADC streaming driver (blocking read vs mmap ring).', '為 ADC 串流驅動設計使用者 API（阻塞 read vs mmap 環形緩衝）。')],
      null, { tier: 'ssd', iface: 'c2h' }),
    card('linux', L('Scheduler, preemption and real-time', '排程器、搶占與即時性'),
      [L('CFS → EEVDF (6.6+) for SCHED_NORMAL; SCHED_FIFO / SCHED_RR / SCHED_DEADLINE for real-time.', 'SCHED_NORMAL 由 CFS → EEVDF（6.6+）；即時類別有 SCHED_FIFO / SCHED_RR / SCHED_DEADLINE。'),
        L('Preemption models: none / voluntary / full / PREEMPT_RT (threaded IRQs, sleeping spinlocks, rt_mutex PI).', '搶占模型：none / voluntary / full / PREEMPT_RT（中斷執行緒化、spinlock 可睡、rt_mutex 優先權繼承）。'),
        L('Latency sources: IRQs off, preempt off, long softirqs, SMIs; measure with cyclictest and ftrace.', '延遲來源：關中斷、關搶占、長 softirq、SMI；用 cyclictest 與 ftrace 量測。'),
        L('CPU isolation: isolcpus/nohz_full + IRQ affinity for latency-critical threads.', 'CPU 隔離：isolcpus/nohz_full + IRQ affinity 給延遲敏感的執行緒。')],
      [L('A 1 kHz control loop occasionally misses its deadline by 300 µs. How do you find the cause?', '1 kHz 控制迴路偶爾晚 300 µs，怎麼找原因？')],
      null, { staff: 'pi' }),
    card('linux', L('Virtual memory, page faults, TLB', '虛擬記憶體、page fault、TLB'),
      [L('4/5-level page tables (x86-64) or 4-level (ARM64, 4 KiB granule); TLB caches translations, ASID/PCID avoid full flushes.', '4/5 層頁表（x86-64）或 4 層（ARM64，4 KiB granule）；TLB 快取轉換結果，ASID/PCID 避免整個清掉。'),
        L('Page fault path: minor (page in memory, map it), major (read from disk), invalid (SIGSEGV / kernel oops).', 'Page fault 路徑：minor（頁在記憶體，建立對應）、major（要從磁碟讀）、無效（SIGSEGV / kernel oops）。'),
        L('Copy-on-write after fork, demand paging, huge pages to cut TLB misses.', 'fork 後的 copy-on-write、demand paging、用 huge page 減少 TLB miss。'),
        L('Kernel and user split; SMAP/SMEP/PAN prevent the kernel from touching user memory accidentally.', '核心與使用者空間分離；SMAP/SMEP/PAN 防止核心誤用使用者記憶體。')],
      [L('What is the difference between a virtual address, a physical address and a bus/IOVA address?', '虛擬位址、實體位址、匯流排/IOVA 位址有什麼差別？')],
      null, null),
    card('linux', L('Kernel debugging toolbox', 'Kernel 除錯工具箱'),
      [L('Oops/panic: decode with addr2line / scripts/decode_stacktrace.sh; look at RIP/PC and the call trace.', 'Oops/panic：用 addr2line / scripts/decode_stacktrace.sh 解析；看 RIP/PC 與 call trace。'),
        L('ftrace (function_graph, events), perf, bpftrace/eBPF, dynamic_debug, trace_printk.', 'ftrace（function_graph、事件）、perf、bpftrace/eBPF、dynamic_debug、trace_printk。'),
        L('KASAN (memory bugs), KCSAN (data races), lockdep, kmemleak, UBSAN.', 'KASAN（記憶體錯誤）、KCSAN（資料競爭）、lockdep、kmemleak、UBSAN。'),
        L('kdump/crash for post-mortem, kgdb/JTAG for live debugging, earlycon for early boot.', 'kdump/crash 做事後分析、kgdb/JTAG 做即時除錯、earlycon 處理早期開機。')],
      [L('The system hangs hard with no output. List your next five steps.', '系統完全卡死且沒有任何輸出，列出你接下來的五個步驟。')],
      'echo function_graph > /sys/kernel/tracing/current_tracer\necho nvme_* > /sys/kernel/tracing/set_ftrace_filter\ncat /sys/kernel/tracing/trace_pipe', null),
    card('linux', L('Interrupt controllers, MSI-X and affinity', '中斷控制器、MSI-X 與 affinity'),
      [L('x86: local APIC + IOAPIC; ARM: GICv3 (SPI, PPI, SGI, LPI via ITS for MSI).', 'x86：local APIC + IOAPIC；ARM：GICv3（SPI、PPI、SGI，MSI 走 ITS 的 LPI）。'),
        L('MSI/MSI-X is a posted memory write carrying a vector; MSI-X gives one vector per queue → per-CPU completion.', 'MSI/MSI-X 是帶向量號的 posted 記憶體寫入；MSI-X 讓每個佇列一個向量 → 每顆 CPU 各自完成。'),
        L('/proc/interrupts, /proc/irq/N/smp_affinity, irqbalance, managed affinity in blk-mq.', '/proc/interrupts、/proc/irq/N/smp_affinity、irqbalance、blk-mq 的 managed affinity。'),
        L('Interrupt storm mitigation: coalescing, NAPI, polling, threaded IRQs.', '中斷風暴緩解：合併中斷、NAPI、輪詢、中斷執行緒化。')],
      [L('Why does clearing the PCI Interrupt Disable bit not affect MSI-X?', '為什麼 PCI 的 Interrupt Disable bit 不影響 MSI-X？')],
      null, { tier: 'ssd', iface: 'pcie' }),
    card('linux', L('Block layer: blk-mq & io_uring', '區塊層：blk-mq 與 io_uring'),
      [L('blk-mq: per-CPU software queues map to hardware queues (NVMe SQ/CQ pairs); tags bound outstanding I/O.', 'blk-mq：per-CPU 軟體佇列對應到硬體佇列（NVMe SQ/CQ 對）；tag 限制在途 I/O 數。'),
        L('io_uring: shared SQ/CQ rings in user memory, batching, SQPOLL, IOPOLL, registered buffers/files.', 'io_uring：使用者記憶體裡的共享 SQ/CQ 環、批次、SQPOLL、IOPOLL、註冊緩衝/檔案。'),
        L('Schedulers: none for NVMe, mq-deadline/bfq for HDD.', '排程器：NVMe 用 none，HDD 用 mq-deadline/bfq。')],
      [L('Trace a 4 KiB read from read() to the NVMe doorbell and back.', '追蹤一個 4 KiB read()，從系統呼叫到 NVMe doorbell 再回來。')],
      null, { tier: 'ssd', iface: 'pcie' }),

    /* ---------------- GPU ---------------- */
    card('gpu', L('SIMT, warps and the SM', 'SIMT、warp 與 SM'),
      [L('A warp = 32 threads executing the same instruction; the SM has 4 schedulers, each issuing from its eligible warps every cycle.', 'warp = 32 個執行同一道指令的執行緒；SM 有 4 個排程器，每個週期從可發射的 warp 中挑一個發射。'),
        L('Latency is hidden by switching warps (zero-cost, state lives in the register file), not by caches alone.', '延遲靠切換 warp 來隱藏（零成本，狀態都在暫存器檔），不只靠快取。'),
        L('Branch divergence: both paths execute with masked lanes; independent thread scheduling (Volta+) allows per-thread progress.', '分支發散：兩條路徑都要執行、用遮罩關掉部分 lane；Volta 之後有獨立執行緒排程。')],
      [L('Why does a GPU need thousands of threads to be fast?', '為什麼 GPU 需要上千個執行緒才會快？')],
      null, { tier: 'ai', iface: 'hbm' }),
    card('gpu', L('Memory hierarchy & coalescing', '記憶體階層與合併存取'),
      [L('Registers → L1/shared memory (per SM) → L2 (shared) → HBM; global memory latency is hundreds of cycles.', '暫存器 → L1/shared memory（每 SM）→ L2（共用）→ HBM；全域記憶體延遲數百個週期。'),
        L('Coalescing: a warp\'s loads are grouped into 32-byte sectors; contiguous access = 4 sectors per 128 B.', '合併存取：warp 的讀取會合併成 32-byte sector；連續存取 = 128 B 只要 4 個 sector。'),
        L('Shared memory bank conflicts (32 banks × 4 B): pad arrays or change the access pattern.', 'Shared memory bank conflict（32 個 bank × 4 B）：陣列加 padding 或改存取模式。')],
      [L('Your kernel achieves 15% of peak bandwidth. What do you check first?', '你的 kernel 只達到 15% 峰值頻寬，第一個檢查什麼？')],
      null, { tier: 'ai', iface: 'hbm', fault: 'gpuUncoalesced' }),
    card('gpu', L('Occupancy & the roofline', '佔用率與 roofline'),
      [L('Occupancy = active warps / max warps, limited by registers, shared memory, block size and block slots.', '佔用率 = 活躍 warp / 最大 warp，受暫存器、shared memory、block 大小與 block 數限制。'),
        L('Higher occupancy is not always faster: enough to hide latency, then ILP and memory efficiency matter.', '佔用率不是越高越好：夠隱藏延遲就好，之後看 ILP 與記憶體效率。'),
        L('Roofline: attainable FLOPS = min(peak, arithmetic intensity × bandwidth); tells you memory- vs compute-bound.', 'Roofline：可達 FLOPS = min(峰值, 運算強度 × 頻寬)；判斷是記憶體瓶頸還是運算瓶頸。')],
      [L('How do you raise arithmetic intensity of a matrix multiply?', '矩陣乘法要怎麼提高運算強度？'), L('What does __launch_bounds__ do?', '__launch_bounds__ 做什麼？')],
      null, { tier: 'ai', iface: 'hbm', fault: 'gpuOccupancy' }),
    card('gpu', L('Kernel launch path & driver', 'Kernel 啟動路徑與驅動'),
      [L('cudaLaunchKernel → user-mode driver writes methods into a push buffer (channel) → doorbell → GPU front end / host interface → work distributor → SMs.', 'cudaLaunchKernel → 使用者態驅動把 method 寫進 push buffer（channel）→ doorbell → GPU front end / host interface → work distributor → SM。'),
        L('Streams = independent queues; events/semaphores for ordering; CUDA graphs cut launch overhead.', 'Stream = 獨立佇列；用 event/semaphore 排序；CUDA graph 降低啟動開銷。'),
        L('Unified memory: GPU page faults migrate pages (UVM driver); pinned host memory for fast DMA.', 'Unified memory：GPU page fault 會搬移頁面（UVM 驅動）；pinned host memory 讓 DMA 更快。')],
      [L('Why is launching 100 000 tiny kernels slow, and how do you fix it?', '為什麼啟動 10 萬個很小的 kernel 很慢？怎麼改？')],
      null, null),
    card('gpu', L('Multi-GPU: NVLink, collectives, GPUDirect', '多 GPU：NVLink、集合通訊、GPUDirect'),
      [L('All-reduce for data parallelism: ring vs tree algorithms; bandwidth term 2(N−1)/N × size.', '資料平行的 all-reduce：ring 與 tree 演算法；頻寬項 2(N−1)/N × 大小。'),
        L('NVLink/NVSwitch inside a node, RDMA (InfiniBand/RoCE) between nodes; GPUDirect RDMA removes host copies.', '節點內用 NVLink/NVSwitch，節點間用 RDMA（InfiniBand/RoCE）；GPUDirect RDMA 省掉主機複製。'),
        L('Overlap communication with computation (bucketing, streams).', '讓通訊與運算重疊（bucketing、stream）。')],
      [L('8 GPUs, 1 GB of gradients: estimate all-reduce time over 400 GB/s links.', '8 張 GPU、1 GB 梯度：估算在 400 GB/s 連結上的 all-reduce 時間。')],
      null, { tier: 'ai', iface: 'p2p' }),

    /* ---------------- embedded C / RTOS ---------------- */
    card('embedded', L('volatile, memory-mapped I/O and barriers', 'volatile、MMIO 與記憶體屏障'),
      [L('volatile stops the compiler from caching or removing accesses; it does NOT order accesses between CPUs or vs DMA.', 'volatile 阻止編譯器快取或刪除存取；它「不會」保證 CPU 之間或與 DMA 之間的順序。'),
        L('Use readl/writel (Linux) or CMSIS __DMB/__DSB/__ISB for ordering with devices.', '與裝置之間的順序用 readl/writel（Linux）或 CMSIS 的 __DMB/__DSB/__ISB。'),
        L('Read-modify-write of shared registers needs interrupts masked or bit-band / set-clear registers.', '共用暫存器的讀-改-寫要關中斷，或用 bit-band / set-clear 暫存器。')],
      [L('Is volatile enough to make a flag shared between an ISR and main() correct?', '只用 volatile 就能讓 ISR 與 main() 共用的旗標正確嗎？')],
      '#define REG32(a) (*(volatile uint32_t *)(a))\nREG32(DMA_BASE + CTRL) = 0;        /* stop DMA */\n__DSB();                            /* complete before reusing the buffer */',
      { staff: 'rb' }),
    card('embedded', L('Lock-free ring buffer (SPSC)', '無鎖環形緩衝區（SPSC）'),
      [L('Power-of-two size, free-running head/tail, index = n & (size−1); full when head − tail == size.', '大小取 2 的冪次、head/tail 一直累加、索引 = n & (size−1)；head − tail == size 時為滿。'),
        L('Producer: write data, release barrier, publish head. Consumer: read head, acquire barrier, read data.', '生產者：寫資料 → release 屏障 → 發佈 head。消費者：讀 head → acquire 屏障 → 讀資料。'),
        L('Single producer / single consumer needs no lock; ISR → task is the classic use.', '單生產者/單消費者不需要鎖；ISR → task 是經典用法。')],
      [L('Write push() and pop() and explain where the barriers go.', '寫出 push() 與 pop()，並說明屏障放在哪裡。')],
      'bool push(ring_t *r, uint8_t v) {\n    uint32_t h = r->head, t = __atomic_load_n(&r->tail, __ATOMIC_ACQUIRE);\n    if (h - t == RING_SIZE) return false;          /* full */\n    r->buf[h & (RING_SIZE - 1)] = v;\n    __atomic_store_n(&r->head, h + 1, __ATOMIC_RELEASE);\n    return true;\n}',
      { staff: 'rb' }),
    card('embedded', L('Bit manipulation & endianness', '位元操作與位元組序'),
      [L('Set/clear/toggle/test bits, extract fields with mask and shift, count bits, power-of-two checks (x & (x−1)).', '設定/清除/反轉/測試位元、以遮罩與位移取欄位、計算 1 的個數、判斷 2 的冪次（x & (x−1)）。'),
        L('Endianness: network/protocol order vs CPU order; use be32_to_cpu / htonl, never pointer-cast unaligned buffers.', '位元組序：網路/協定順序 vs CPU 順序；用 be32_to_cpu / htonl，不要對未對齊的緩衝直接轉型指標。'),
        L('Struct packing and alignment: __packed, offsetof, padding, unaligned access faults on some cores.', '結構封裝與對齊：__packed、offsetof、padding，某些核心未對齊存取會 fault。')],
      [L('Reverse the bits of a 32-bit word in O(log n).', '用 O(log n) 反轉 32-bit 字的位元順序。'), L('Implement container_of().', '實作 container_of()。')],
      '#define container_of(ptr, type, member) \\\n    ((type *)((char *)(ptr) - offsetof(type, member)))\nuint32_t rev(uint32_t x) {\n    x = (x >> 1 & 0x55555555) | (x & 0x55555555) << 1;\n    x = (x >> 2 & 0x33333333) | (x & 0x33333333) << 2;\n    x = (x >> 4 & 0x0F0F0F0F) | (x & 0x0F0F0F0F) << 4;\n    return __builtin_bswap32(x);\n}', null),
    card('embedded', L('RTOS: priorities, ISRs, stacks', 'RTOS：優先權、ISR、堆疊'),
      [L('Rate-monotonic priority assignment; keep ISRs short and signal tasks (FromISR APIs, task notifications).', 'Rate-monotonic 指定優先權；ISR 保持簡短，用 FromISR API / task notification 通知 task。'),
        L('Cortex-M: lower NVIC number = higher priority; BASEPRI masks below a level; PendSV for context switch.', 'Cortex-M：NVIC 數字越小優先權越高；BASEPRI 遮蔽某層以下；PendSV 做上下文切換。'),
        L('Stack sizing: worst-case call depth + ISR frames; use watermarks and MPU guards.', '堆疊大小：最深呼叫鏈 + ISR frame；用高水位檢查與 MPU 保護。')],
      [L('A task sometimes misses data from a 100 kHz ADC. Walk through your design changes.', '某個 task 偶爾漏掉 100 kHz ADC 的資料，說明你會怎麼改設計。')],
      null, { tier: 'mcu', iface: 'spi', fault: 'spiOverrun' }),
    card('embedded', L('Bootloaders and OTA updates', 'Bootloader 與 OTA 更新'),
      [L('A/B (dual-bank) images with a version + CRC/signature header; switch only after the new image boots and reports healthy.', 'A/B（雙 bank）映像加上版本 + CRC/簽章標頭；新映像開機並回報正常後才切換。'),
        L('Rollback on watchdog reset; anti-rollback counter in OTP.', '看門狗重置時回滾；OTP 中的防降版計數器。'),
        L('Jumping to the app: disable interrupts, set VTOR and MSP, then branch.', '跳到應用程式：關中斷、設定 VTOR 與 MSP，再跳轉。')],
      [L('Power is lost in the middle of an update. What state is the device in?', '更新到一半斷電，裝置會是什麼狀態？')],
      null, null),
    card('embedded', L('Peripheral buses in one minute', '一分鐘講清楚周邊匯流排'),
      [L('I2C: 2 wires, open-drain, addressed, ACK per byte, clock stretching, speed limited by rise time.', 'I2C：2 條線、開汲極、有位址、每 byte 一個 ACK、clock stretching，速度受上升時間限制。'),
        L('SPI: 4 wires, push-pull, full duplex, no ACK, CPOL/CPHA modes, fast (tens of MHz).', 'SPI：4 條線、推挽、全雙工、沒有 ACK、CPOL/CPHA 模式、很快（數十 MHz）。'),
        L('UART: asynchronous, start/stop bits, baud mismatch tolerance ~±2%.', 'UART：非同步、起始/停止位元，鮑率誤差容忍約 ±2%。'),
        L('CAN: differential, multi-master, arbitration by ID, error confinement (TEC/REC).', 'CAN：差動、多主控、以 ID 仲裁、錯誤侷限（TEC/REC）。')],
      [L('When would you pick SPI over I2C for a sensor?', '什麼情況感測器會選 SPI 而不是 I2C？')],
      null, { tier: 'mcu', iface: 'i2c' }),

    /* ---------------- debugging scenarios ---------------- */
    card('debug', L('"The device hangs after resume from suspend"', '「裝置從休眠恢復後卡住」'),
      [L('Reproduce with pm_test levels (freezer/devices/platform) to bisect where it breaks.', '用 pm_test 的各層級（freezer/devices/platform）二分找出壞在哪一層。'),
        L('Check device restore: registers lost in D3cold, firmware reload, IRQ re-enable, clocks/regulators order.', '檢查裝置恢復：D3cold 會丟暫存器、韌體要重載、IRQ 重新啟用、clock/regulator 順序。'),
        L('Use no_console_suspend, ftrace on resume path, hung-task detector, last PM trace (pm_trace).', '用 no_console_suspend、在 resume 路徑開 ftrace、hung-task 偵測、pm_trace。')],
      [L('How would you design the driver so this cannot happen again?', '你會怎麼設計驅動讓這種事不再發生？')], null, null),
    card('debug', L('"Random data corruption on DMA buffers"', '「DMA 緩衝偶爾資料錯亂」'),
      [L('Suspect cache maintenance (missing sync/invalidate), buffer reuse before completion, wrong DMA direction, IOMMU mapping lifetime.', '懷疑快取維護（少了 sync/invalidate）、完成前就重用緩衝、DMA 方向錯、IOMMU 對應的生命週期。'),
        L('Add canaries / CRC per buffer, enable CONFIG_DMA_API_DEBUG, KASAN, try dma_alloc_coherent to confirm.', '每個緩衝加 canary / CRC、開 CONFIG_DMA_API_DEBUG、KASAN，改用 dma_alloc_coherent 驗證。'),
        L('Check memory ordering between descriptor write and doorbell (wmb()).', '檢查描述符寫入與 doorbell 之間的記憶體順序（wmb()）。')],
      [L('Which bugs disappear when you add a printk, and why?', '哪些 bug 加了 printk 就消失？為什麼？')], null, { staff: 'sg' }),
    card('debug', L('"NVMe throughput is half of spec"', '「NVMe 吞吐只有規格的一半」'),
      [L('lspci -vv LnkSta (downgraded speed/width?), AER errors, NUMA locality, MSI-X vector count vs CPUs.', 'lspci -vv 看 LnkSta（速度/寬度降級？）、AER 錯誤、NUMA 位置、MSI-X 向量數 vs CPU 數。'),
        L('fio with the right iodepth/numjobs; check WAF/GC state, thermal throttling (smartctl), queue depth.', '用合適的 iodepth/numjobs 跑 fio；看 WAF/GC 狀態、過熱降速（smartctl）、佇列深度。'),
        L('perf top for CPU-bound submission; interrupt rate in /proc/interrupts.', 'perf top 看是否卡在 CPU 提交；/proc/interrupts 看中斷率。')],
      [L('How do you tell a device bottleneck from a host bottleneck?', '怎麼分辨瓶頸在裝置還是在主機？')], null, { tier: 'ssd', iface: 'pcie', fault: 'pcieDowntrain' }),
    card('debug', L('"Interrupt storm after a driver update"', '「更新驅動後中斷風暴」'),
      [L('/proc/interrupts delta per second, which line; level vs edge configuration; is the source being cleared?', '每秒看 /proc/interrupts 的增量、是哪條線；level 還是 edge 設定；中斷來源有沒有被清除？'),
        L('Shared IRQ returning IRQ_HANDLED wrongly, missing ack register write, MSI masking.', '共享 IRQ 錯誤地回傳 IRQ_HANDLED、少寫 ack 暫存器、MSI 遮罩問題。'),
        L('Kernel may disable the line ("nobody cared"); use irqpoll only as a diagnostic.', '核心可能直接停用那條線（"nobody cared"）；irqpoll 只當診斷用。')],
      [L('What does IRQ_NONE tell the kernel?', 'IRQ_NONE 告訴核心什麼？')], null, { tier: 'touch', iface: 'int', fault: 'touchIntStorm' }),
    card('debug', L('"Board does not boot after a new hardware revision"', '「新版電路板開不了機」'),
      [L('Get a serial console first; see how far it gets (ROM → SPL → U-Boot → kernel).', '先接上序列 console；看跑到哪一步（ROM → SPL → U-Boot → kernel）。'),
        L('Typical: DDR timings, PMIC defaults, strap pins, DTB mismatch, eMMC voltage.', '常見原因：DDR 時序、PMIC 預設值、strap 腳位、DTB 不符、eMMC 電壓。'),
        L('Compare schematics diff vs device tree diff; JTAG when there is no output.', '比對線路圖差異與 device tree 差異；沒有輸出就上 JTAG。')],
      [L('What information do you ask the hardware team for first?', '你會先跟硬體團隊要什麼資訊？')], null, { boot: 'arm' }),

    /* ---------------- company patterns ---------------- */
    card('company', L('Typical loop for systems / firmware roles', '系統 / 韌體職位的典型面試流程'),
      [L('Phone screen: C coding (pointers, bits, linked lists, ring buffer) + fundamentals quiz.', '電話面試：C 程式（指標、位元、鏈結串列、環形緩衝）+ 基礎觀念問答。'),
        L('Onsite (4–6 rounds): coding in C/C++, low-level system design, debugging deep-dive, domain knowledge (OS/driver/HW), behavioral.', '現場（4–6 輪）：C/C++ 程式、底層系統設計、除錯深度討論、領域知識（OS/驅動/硬體）、行為面試。'),
        L('Senior/staff: architecture trade-offs, leading cross-team bring-up, past project deep-dive with numbers.', '資深/Staff：架構取捨、帶跨團隊 bring-up、用數據深入講過去專案。')],
      [L('Prepare 2 stories with measurable impact (latency −40%, boot time 30 s → 8 s).', '準備 2 個有量化成果的故事（延遲 −40%、開機 30 秒 → 8 秒）。')], null, null),
    card('company', L('What different company types emphasize', '不同類型公司的考題重點'),
      [L('GPU / AI-accelerator companies: CUDA memory model, occupancy, PCIe/NVLink, driver submission path, C++ performance.', 'GPU / AI 加速器公司：CUDA 記憶體模型、佔用率、PCIe/NVLink、驅動提交路徑、C++ 效能。'),
        L('Cloud / hyperscalers: storage & network stacks (NVMe, RDMA, io_uring), reliability, debugging at fleet scale, kernel performance.', '雲端 / 超大規模業者：儲存與網路堆疊（NVMe、RDMA、io_uring）、可靠度、大規模除錯、kernel 效能。'),
        L('Consumer devices / mobile SoC: power management, boot, camera/display/touch pipelines, RTOS, low-level C.', '消費性裝置 / 行動 SoC：電源管理、開機、鏡頭/顯示/觸控管線、RTOS、底層 C。'),
        L('Automotive: CAN/Ethernet, functional safety (ISO 26262), determinism, AUTOSAR, secure boot.', '車用：CAN/乙太網路、功能安全（ISO 26262）、確定性、AUTOSAR、安全開機。'),
        L('Storage vendors: FTL/GC, NAND reliability, NVMe spec details, firmware debug with limited visibility.', '儲存廠商：FTL/GC、NAND 可靠度、NVMe 規格細節、在可見度有限下除錯韌體。')],
      [L('Pick the column that matches your target and go deep on the linked simulator views.', '挑出符合目標公司的那一欄，用對應的模擬畫面深入練習。')], null, null),
    card('company', L('Low-level system design questions', '底層系統設計題'),
      [L('Examples: design a driver for a high-rate ADC; a logging system that survives power loss; an OTA update; a DMA engine API; a sensor-fusion pipeline.', '例：為高速 ADC 設計驅動；斷電也不掉的日誌系統；OTA 更新；DMA 引擎 API；感測融合管線。'),
        L('Structure: requirements & numbers → data path & buffers → concurrency/interrupts → failure modes → observability → trade-offs.', '回答結構：需求與數字 → 資料路徑與緩衝 → 並行/中斷 → 失效模式 → 可觀測性 → 取捨。'),
        L('Always do the arithmetic: bandwidth, buffer size = rate × worst latency, interrupt rate, CPU budget.', '一定要算數：頻寬、緩衝大小 = 速率 × 最差延遲、中斷率、CPU 預算。')],
      [L('Design the capture path for a 2 GB/s FPGA stream into Linux user space.', '設計把 2 GB/s 的 FPGA 串流送進 Linux 使用者空間的路徑。')], null, { tier: 'ssd', iface: 'c2h' }),
    card('company', L('How to answer debugging deep-dives', '除錯深度題怎麼回答'),
      [L('State a hypothesis, the cheapest experiment to confirm it, and what result would change your mind.', '提出假設、最便宜的驗證實驗、以及什麼結果會推翻你的假設。'),
        L('Narrow by layers (HW → firmware → driver → OS → app) and by time (when did it start, what changed).', '用層級（硬體 → 韌體 → 驅動 → OS → 應用）與時間（何時開始、改了什麼）縮小範圍。'),
        L('Name concrete tools (scope, logic analyzer, JTAG, ftrace, perf, WinDbg) and what each tells you.', '說出具體工具（示波器、邏輯分析儀、JTAG、ftrace、perf、WinDbg）以及各自能告訴你什麼。')],
      [L('Practise on the Fault-Injection Lab: explain why the decoy fix is wrong before clicking the right one.', '用故障注入實驗室練習：先說明陷阱修法為什麼錯，再按正確修法。')], null, null),
  ];

  /* ---------------- UI ---------------- */
  let filter = 'all', search = '', grid, mockBox;
  const matches = (c) => (filter === 'all' || c.cat === filter) && (!search || JSON.stringify([c.title, c.points, c.followups]).toLowerCase().includes(search));

  function tryIt(c) {
    const t = c.tryIt;
    if (!t) return;
    if (t.staff && CF.staffLab) { CF.staffLab.setMode('staff'); CF.staffLab.setScenario(t.staff); document.getElementById('faultPanel').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.boot && CF.bootFlow) { document.getElementById('bootPanel').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.tier) {
      if (CF.S.productId !== t.tier) CF.selectProduct(t.tier);
      if (t.iface) CF.selectIface(t.iface);
      if (t.fault && CF.S.faultStatus[t.fault] !== 'active') CF.injectFault(t.fault);
      document.getElementById('diagramPanel').scrollIntoView({ behavior: 'smooth' });
    }
  }

  function renderCards() {
    grid.replaceChildren();
    CARDS.filter(matches).forEach((c) => {
      const d = htmlEl('details', { class: 'kb-card' });
      const s = htmlEl('summary');
      s.append(htmlEl('span', { class: 'kb-tag' }, T(CATS[c.cat])), document.createTextNode(T(c.title)));
      d.append(s);
      const ul = htmlEl('ul');
      c.points.forEach((p) => ul.append(htmlEl('li', null, T(p))));
      d.append(ul);
      if (c.code) d.append(htmlEl('pre', { class: 'kb-code' }, c.code));
      const fq = htmlEl('div', { class: 'kb-follow' });
      fq.append(htmlEl('span', { class: 'fixes-label' }, tr('Follow-up questions', '延伸追問')));
      c.followups.forEach((f) => fq.append(htmlEl('p', null, '❓ ' + T(f))));
      d.append(fq);
      if (c.tryIt) d.append(htmlEl('button', { type: 'button', class: 'btn', onclick: () => tryIt(c) }, tr('▶ Try it in the simulator', '▶ 在模擬器裡試試看')));
      grid.append(d);
    });
    if (!grid.children.length) grid.append(htmlEl('p', { class: 'hint' }, tr('No card matches.', '沒有符合的題目。')));
  }

  function mock() {
    const pool = CARDS.filter(matches);
    if (!pool.length) return;
    const c = pool[Math.floor(Math.random() * pool.length)];
    const f = c.followups[Math.floor(Math.random() * c.followups.length)];
    mockBox.replaceChildren();
    mockBox.hidden = false;
    mockBox.append(htmlEl('b', null, '🎤 ' + T(f)), htmlEl('span', { class: 'hint' }, `${T(CATS[c.cat])} · ${T(c.title)}`));
    const reveal = htmlEl('details');
    reveal.append(htmlEl('summary', null, tr('Show answer outline', '顯示回答大綱')));
    const ul = htmlEl('ul');
    c.points.forEach((p) => ul.append(htmlEl('li', null, T(p))));
    reveal.append(ul);
    mockBox.append(reveal);
  }

  function init() {
    const root = document.getElementById('kbPanel');
    if (!root) return;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Interview Knowledge Base', '面試知識庫')));
    const tools = htmlEl('div', { class: 'kb-tools' });
    const chips = htmlEl('div', { class: 'seg', role: 'group', 'aria-label': 'category' });
    const mk = (k, label) => {
      const b = htmlEl('button', { type: 'button', 'aria-pressed': String(filter === k), onclick: () => { filter = k; chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); renderCards(); } }, label);
      return b;
    };
    chips.append(mk('all', tr('All', '全部')));
    Object.entries(CATS).forEach(([k, v]) => chips.append(mk(k, T(v))));
    const sIn = htmlEl('input', { type: 'search', class: 'kb-search', placeholder: tr('Search (e.g. RCU, DMA, warp)', '搜尋（例如 RCU、DMA、warp）'), 'aria-label': 'search' });
    sIn.addEventListener('input', () => { search = sIn.value.trim().toLowerCase(); renderCards(); });
    tools.append(chips, sIn, htmlEl('button', { type: 'button', class: 'btn challenge-btn', onclick: mock }, tr('🎲 Mock question', '🎲 隨機模擬題')));
    head.append(tools);
    root.append(head);
    mockBox = htmlEl('div', { class: 'kb-mock', hidden: true });
    grid = htmlEl('div', { class: 'kb-grid' });
    root.append(htmlEl('p', { class: 'hint' }, tr('General guidance distilled from public material: not any company\'s internal question list.', '依公開資料整理的通用準備方向，不是任何公司的內部題庫。')), mockBox, grid);
    // ?kb=<category> pre-filters and opens the first cards (demos / screenshots)
    const kq = new URLSearchParams(location.search).get('kb');
    if (kq && (kq === 'all' || CATS[kq])) {
      filter = kq;
      chips.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', String(i === 0 ? kq === 'all' : Object.keys(CATS)[i - 1] === kq)));
    }
    renderCards();
    if (kq) [...grid.querySelectorAll('details')].slice(0, 3).forEach((d) => { d.open = true; });
  }

  CF.interviewBank = { CARDS, CATS };
  CF.ready(init);
})();
