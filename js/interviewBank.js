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
    os: L('OS fundamentals', '作業系統核心觀念'),
    gpu: L('GPU architecture', 'GPU 架構'),
    embedded: L('Embedded C / RTOS', '嵌入式 C / RTOS'),
    design: L('Low-level system design', '底層系統設計'),
    debug: L('Debugging deep-dives', '除錯深度題'),
    quant: L('Quantification & trade-offs', '量化與架構取捨'),
    company: L('How top companies interview', '頂尖大廠怎麼考'),
  };

  /** card(cat, title, points[], followups[], code?, tryIt?) */
  const card = (cat, title, points, followups, code, tryIt) => ({ cat, title, points, followups, code, tryIt });
  /** Extended card: { cat, title, points, followups, steps?, calc?, table?, widget?, code?, tryIt? } */
  const xcard = (o) => ({ followups: [], ...o });
  const fmtB = (bps) => (bps >= 1e9 ? `${(bps / 1e9).toFixed(2)} GB/s` : bps >= 1e6 ? `${(bps / 1e6).toFixed(2)} MB/s` : `${(bps / 1e3).toFixed(1)} kB/s`);
  const fmtBytes = (b) => (b >= 1 << 30 ? `${(b / (1 << 30)).toFixed(2)} GiB` : b >= 1 << 20 ? `${(b / (1 << 20)).toFixed(1)} MiB` : `${(b / 1024).toFixed(1)} KiB`);
  const fmtT = (sec) => (sec >= 3600 ? `${(sec / 3600).toFixed(2)} h` : sec >= 60 ? `${(sec / 60).toFixed(1)} min` : `${sec.toFixed(1)} s`);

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
    /* ---------------- debugging deep-dives (step-by-step follow-up chains) ---------------- */
    xcard({ cat: 'debug', title: L('"The device hangs after resume from suspend"', '「裝置從休眠恢復後卡住」'),
      points: [L('Bisect the PM path (pm_test), prove whether the kernel or only the device is dead, then compare device state before/after.', '先二分電源管理路徑（pm_test），確認是整個 kernel 還是只有裝置掛掉，再比對休眠前後的裝置狀態。')],
      steps: [
        [L('Interviewer: what do you check first?', '面試官：你第一個檢查什麼？'), L('Make it reproducible (rtcwake loop), keep the console alive (no_console_suspend), and check if the kernel itself is alive: SysRq, ping, SSH.', '先讓它能穩定重現（rtcwake 迴圈），保持 console（no_console_suspend），確認 kernel 本身還活著：SysRq、ping、SSH。')],
        [L('Kernel is alive, only your device is dead. Next?', 'Kernel 活著，只有你的裝置掛了，下一步？'), L('Read a known register (e.g. NVMe CSTS / chip ID). All 0xFFFFFFFF → the device is not powered or its link is down; sane values → driver state problem.', '讀一個已知暫存器（例如 NVMe CSTS / chip ID）。全部 0xFFFFFFFF → 裝置沒上電或連結斷了；數值正常 → 是驅動狀態問題。')],
        [L('Reads return 0xFFFFFFFF.', '讀回來全是 0xFFFFFFFF。'), L('Check lspci -vv after resume (LnkSta, D-state), ACPI _PS0 / power resources, and whether pci_restore_state() ran. D3cold loses config space.', '恢復後看 lspci -vv（LnkSta、D-state）、ACPI _PS0 / power resource，以及 pci_restore_state() 有沒有被呼叫。D3cold 會丟掉 config space。')],
        [L('Link and registers are fine now, but no interrupts arrive.', '連結和暫存器都正常了，但沒有中斷。'), L('/proc/interrupts does not increment → MSI-X table or vector mask not restored, or the driver never re-enabled its IRQ / reprogrammed queue base addresses.', '/proc/interrupts 沒在增加 → MSI-X table 或遮罩沒恢復，或驅動沒重新開中斷 / 沒重寫佇列基底位址。')],
        [L('How do you fix it and keep it fixed?', '怎麼修？怎麼確保不再發生？'), L('Resume callback restores all hardware state from a shadow copy (or re-runs init); add a 1000-cycle suspend/resume test to CI with a register self-check after each resume.', 'resume callback 從影子副本恢復所有硬體狀態（或重跑初始化）；在 CI 加 1000 次休眠/恢復測試，每次恢復後做暫存器自我檢查。')],
      ],
      followups: [L('Why does the bug disappear when you add a delay in resume?', '為什麼在 resume 裡加 delay 問題就消失？')] }),
    xcard({ cat: 'debug', title: L('"Random data corruption on DMA buffers"', '「DMA 緩衝偶爾資料錯亂」'),
      points: [L('Classify the corruption pattern first; it tells you whether it is cache maintenance, ordering, lifetime or hardware.', '先分類錯誤的樣式；它會告訴你是快取維護、順序、生命週期還是硬體問題。')],
      steps: [
        [L('What do you look at first?', '你先看什麼？'), L('The pattern: whole cache lines (64 B) stale → cache maintenance; old frame contents → buffer reused too early; single bits → hardware/ECC; shifted data → wrong length/alignment.', '錯誤樣式：整條 cache line（64 B）是舊的 → 快取維護；內容是上一個 frame → 緩衝太早被重用；單一位元 → 硬體/ECC；資料位移 → 長度/對齊錯。')],
        [L('It is whole 64-byte lines with old data.', '是整條 64 bytes 的舊資料。'), L('Check dma_sync_single_for_cpu() before the CPU reads RX buffers, DMA direction flags, and whether the buffer shares a cache line with other data (needs cache-line alignment).', '檢查 CPU 讀 RX 緩衝前有沒有 dma_sync_single_for_cpu()、DMA 方向參數，以及緩衝是否和其他資料共用 cache line（需要 cache line 對齊）。')],
        [L('How do you prove it quickly?', '怎麼快速證明？'), L('Switch that buffer to dma_alloc_coherent (uncached): if the corruption disappears, it is a maintenance bug. Also enable CONFIG_DMA_API_DEBUG, which flags missing syncs.', '把那個緩衝改成 dma_alloc_coherent（不快取）：問題消失就是快取維護 bug。再開 CONFIG_DMA_API_DEBUG，它會抓出漏掉的 sync。')],
        [L('Still happens with coherent memory, only under load.', '改成 coherent 還是會發生，只在高負載時。'), L('Look at ordering: descriptor written after the doorbell (missing wmb()/dma_wmb()), or the buffer recycled before the device\'s completion was observed. Add a per-buffer sequence number + CRC.', '看順序：描述符在 doorbell 之後才寫好（少了 wmb()/dma_wmb()），或還沒看到裝置完成就回收緩衝。每個緩衝加序號 + CRC。')],
      ],
      followups: [L('Which bugs disappear when you add a printk, and why?', '哪些 bug 加了 printk 就消失？為什麼？')], tryIt: { staff: 'sg' } }),
    xcard({ cat: 'debug', title: L('"NVMe throughput is half of spec"', '「NVMe 吞吐只有規格的一半」'),
      points: [L('Separate link, device and host bottlenecks with one measurement each.', '用一個量測各自分辨連結、裝置與主機的瓶頸。')],
      steps: [
        [L('Where do you start?', '從哪裡開始？'), L('Measure correctly first: fio with O_DIRECT, iodepth 32–128, numjobs = cores, the right block size. Many "half speed" reports are QD1 tests.', '先確定量測正確：fio 用 O_DIRECT、iodepth 32–128、numjobs = 核心數、正確 block size。很多「只有一半速度」其實是 QD1 測試。')],
        [L('Measured properly, still half.', '量測方式正確，還是一半。'), L('lspci -vv LnkSta: "Speed 8GT/s (downgraded)" or "Width x2" halves bandwidth. Also check AER corrected-error counters for a marginal link.', '看 lspci -vv 的 LnkSta：「Speed 8GT/s (downgraded)」或「Width x2」都會讓頻寬減半。也看 AER corrected error 計數，判斷連結是否邊緣。')],
        [L('Link is Gen4 x4. What next?', '連結是 Gen4 x4，下一步？'), L('Host side: perf top (CPU-bound submission?), /proc/interrupts (all vectors on one CPU?), NUMA (device on the other socket?). Device side: smartctl temperature/throttling, drive fill level → GC.', '主機端：perf top（卡在 CPU 提交？）、/proc/interrupts（中斷都在同一顆 CPU？）、NUMA（裝置在另一個 socket？）。裝置端：smartctl 看溫度/降速、碟的使用率 → GC。')],
        [L('Writes are slow only after the drive has been full for a while.', '只有寫滿一段時間後寫入才變慢。'), L('Steady-state GC: WAF rises as free blocks run out. Fixes: TRIM/discard, more over-provisioning, avoid small random writes, use FDP/streams.', '穩態 GC：空閒區塊耗盡時 WAF 上升。修法：TRIM/discard、更多 over-provisioning、避免小塊隨機寫、使用 FDP/streams。')],
      ],
      followups: [L('How do you tell a device bottleneck from a host bottleneck?', '怎麼分辨瓶頸在裝置還是在主機？')], tryIt: { tier: 'ssd', iface: 'pcie', fault: 'pcieDowntrain' } }),
    xcard({ cat: 'debug', title: L('"Interrupt storm after a driver update"', '「更新驅動後中斷風暴」'),
      points: [L('Identify the line, then prove whether the source is ever cleared.', '先找出是哪條中斷線，再證明中斷來源到底有沒有被清除。')],
      steps: [
        [L('First step?', '第一步？'), L('watch -d cat /proc/interrupts: which IRQ number grows by 100k+/s and which CPU takes it.', 'watch -d cat /proc/interrupts：看哪個 IRQ 每秒增加 10 萬次以上、在哪顆 CPU。')],
        [L('It is a GPIO line used by your device.', '是你的裝置用的 GPIO 中斷線。'), L('Check trigger type (level vs edge) and whether the handler clears the source (reads the status / writes the ack register). A level line that is never cleared re-fires forever.', '檢查觸發方式（level 還是 edge），以及 handler 有沒有清除來源（讀狀態 / 寫 ack 暫存器）。level 中斷沒清就會永遠重複觸發。')],
        [L('The handler needs I2C to clear it, so it cannot do it in hard IRQ context.', 'handler 要透過 I2C 才能清除，不能在 hard IRQ 上下文做。'), L('Use request_threaded_irq with IRQF_ONESHOT: the line stays masked until the thread has read the device.', '用 request_threaded_irq + IRQF_ONESHOT：在 thread 讀完裝置之前，這條線都保持遮蔽。')],
        [L('The kernel printed "irq 57: nobody cared" and disabled it.', 'Kernel 印出「irq 57: nobody cared」並停用它。'), L('Your handler returned IRQ_NONE too often (shared line or wrong status check). Return IRQ_HANDLED only when your device raised it; fix the status decode.', '你的 handler 太常回傳 IRQ_NONE（共享中斷線或狀態判斷錯）。只有確實是你的裝置觸發時才回 IRQ_HANDLED；修正狀態解碼。')],
      ],
      followups: [L('What does IRQ_NONE tell the kernel?', 'IRQ_NONE 告訴核心什麼？')], tryIt: { tier: 'touch', iface: 'int', fault: 'touchIntStorm' } }),
    xcard({ cat: 'debug', title: L('"Board does not boot after a new hardware revision"', '「新版電路板開不了機」'),
      points: [L('Find the last stage that printed something, then diff hardware vs configuration for that stage.', '找出最後有輸出的階段，再針對那一階段比對硬體與設定的差異。')],
      steps: [
        [L('What is your first action?', '你第一個動作？'), L('Serial console on the debug UART from power-on; note the last line (ROM → BL2 → U-Boot → kernel).', '從上電開始接 debug UART；記下最後一行輸出（ROM → BL2 → U-Boot → kernel）。')],
        [L('Nothing at all on the UART.', 'UART 完全沒有輸出。'), L('Check rails and reset with a scope, boot-mode straps, and whether the BootROM falls back to USB recovery (that proves the SoC runs). JTAG halt to read the PC.', '用示波器量電源與 reset、檢查開機模式 strap、看 BootROM 有沒有退回 USB recovery（能證明 SoC 有在跑）。用 JTAG 停住讀 PC。')],
        [L('BL2 prints, then stops at DDR training.', 'BL2 有輸出，停在 DDR training。'), L('Diff the DDR routing / part number vs the old revision; use the vendor DDR tool to retune timings; try lower frequency to confirm it is a margin issue.', '比對 DDR 走線 / 料號與舊版差異；用原廠 DDR 工具重調時序；先降頻確認是不是餘裕問題。')],
        [L('Kernel starts but hangs after "Starting kernel".', 'Kernel 開始了，但在「Starting kernel」之後卡住。'), L('Wrong DTB or console: enable earlycon, check stdout-path and the compatible string; then look for -EPROBE_DEFER loops in /sys/kernel/debug/devices_deferred.', 'DTB 或 console 錯：開 earlycon、檢查 stdout-path 與 compatible；接著看 /sys/kernel/debug/devices_deferred 有沒有 -EPROBE_DEFER 循環。')],
      ],
      followups: [L('What information do you ask the hardware team for first?', '你會先跟硬體團隊要什麼資訊？')], tryIt: { boot: 'arm' } }),

    /* ---------------- OS fundamentals ---------------- */
    xcard({ cat: 'os', title: L('Process vs thread & context switch', 'Process vs thread 與上下文切換'),
      points: [
        L('Process = address space + resources (fds, credentials); thread = execution context (registers, stack) sharing the process address space.', 'Process = 位址空間 + 資源（fd、權限）；thread = 執行上下文（暫存器、堆疊），共用所屬 process 的位址空間。'),
        L('Context switch saves/restores general registers, PC, SP, flags, FPU/SIMD state (often lazily), and on a process switch the page-table root (CR3 / TTBR0) with ASID/PCID to avoid a full TLB flush.', '上下文切換存取：通用暫存器、PC、SP、旗標、FPU/SIMD 狀態（常延遲處理），換 process 時還要換頁表根（CR3 / TTBR0），用 ASID/PCID 避免整個 TLB 清掉。'),
        L('Direct cost ~1–5 µs; the bigger cost is cold caches and TLB afterwards.', '直接成本約 1–5 µs；更大的成本是之後的 cache 與 TLB 變冷。'),
        L('Linux: both are task_struct; threads share mm_struct (clone flags).', 'Linux：兩者都是 task_struct；thread 共用 mm_struct（clone flags 決定）。')],
      followups: [L('Why is a thread switch cheaper than a process switch?', '為什麼 thread 切換比 process 切換便宜？'), L('What is in the kernel stack of a sleeping task?', '睡眠中 task 的 kernel stack 裡有什麼？')] }),
    xcard({ cat: 'os', title: L('System call path', '系統呼叫完整路徑'),
      points: [
        L('x86-64: syscall instruction → entry_SYSCALL_64 (switch to kernel stack, save regs) → sys_call_table[nr] → return via sysret/iret.', 'x86-64：syscall 指令 → entry_SYSCALL_64（切到 kernel stack、保存暫存器）→ sys_call_table[nr] → 以 sysret/iret 返回。'),
        L('ARM64: svc #0 → el0_svc → invoke_syscall → eret.', 'ARM64：svc #0 → el0_svc → invoke_syscall → eret。'),
        L('Arguments in registers; user pointers are validated with copy_from_user (fault handling via exception tables).', '參數放在暫存器；使用者指標用 copy_from_user 驗證（以 exception table 處理 fault）。'),
        L('vDSO avoids the trap for gettimeofday/clock_gettime; Spectre/Meltdown mitigations (KPTI) increased syscall cost.', 'vDSO 讓 gettimeofday/clock_gettime 不用陷入 kernel；Spectre/Meltdown 的緩解（KPTI）讓系統呼叫變貴。')],
      followups: [L('Trace read() on a file all the way to the page cache.', '追蹤一個檔案的 read() 一路到 page cache。')], code: 'mov  rax, 0        ; __NR_read\nmov  rdi, fd\nlea  rsi, [buf]\nmov  rdx, 4096\nsyscall           ; -> entry_SYSCALL_64 -> ksys_read -> vfs_read' }),
    xcard({ cat: 'os', title: L('Deadlock, livelock, starvation', 'Deadlock、livelock、starvation'),
      points: [
        L('Coffman conditions (all four needed): mutual exclusion, hold-and-wait, no preemption, circular wait.', 'Coffman 四條件（缺一不可）：互斥、持有並等待、不可搶占、循環等待。'),
        L('Prevention: global lock ordering (breaks circular wait), try-lock + back-off, acquire all at once; avoidance: banker\'s algorithm; detection: wait-for graph / lockdep.', '預防：全域鎖順序（打破循環等待）、try-lock + 退讓、一次拿齊；避免：banker\'s 演算法；偵測：wait-for graph / lockdep。'),
        L('Livelock: threads keep reacting to each other without progress (back-off needs randomness). Starvation: a waiter never gets the resource (needs fairness / aging).', 'Livelock：彼此一直讓來讓去卻沒進展（退讓需要隨機性）。Starvation：某個等待者永遠拿不到資源（需要公平性 / aging）。')],
      widget: 'deadlock',
      followups: [L('Two threads lock A then B and B then A. Show the fix with minimal code change.', '兩個 thread 分別以 A→B、B→A 拿鎖，用最小改動示範修法。')] }),
    xcard({ cat: 'os', title: L('Semaphore, mutex, condition variable', 'Semaphore、mutex、condition variable'),
      points: [
        L('Mutex: ownership (only the owner unlocks), may support priority inheritance. Semaphore: a counter, any thread may post, good for counting resources and ISR → task signalling.', 'Mutex：有擁有者（只有擁有者能解鎖），可支援優先權繼承。Semaphore：計數器，任何 thread 都能 post，適合計數資源與 ISR → task 通知。'),
        L('Condition variable: wait releases the mutex atomically; always re-check the predicate in a while loop (spurious wake-ups).', 'Condition variable：wait 會原子地釋放 mutex；一定要在 while 迴圈中重新檢查條件（spurious wake-up）。'),
        L('Bounded producer/consumer = mutex + 2 condition variables (not_full, not_empty) or 2 counting semaphores.', '有界生產者/消費者 = mutex + 2 個 condition variable（not_full、not_empty）或 2 個計數 semaphore。')],
      code: 'pthread_mutex_lock(&m);\nwhile (count == 0)                 /* predicate loop */\n    pthread_cond_wait(&not_empty, &m);\nitem = buf[tail++ % N]; count--;\npthread_cond_signal(&not_full);\npthread_mutex_unlock(&m);',
      followups: [L('Why must the predicate be checked in a loop and not an if?', '為什麼條件一定要用迴圈檢查，不能用 if？')] }),
    xcard({ cat: 'os', title: L('IPC mechanisms and when to use them', 'IPC 機制與使用時機'),
      points: [
        L('Pipe / FIFO: byte stream, simple, copies through the kernel. Message queue: framed messages with priority.', 'Pipe / FIFO：位元組串流、簡單、經 kernel 複製。Message queue：有邊界的訊息、可設優先權。'),
        L('Shared memory: fastest (no copy), needs your own synchronization (futex, semaphore, lock-free ring).', 'Shared memory：最快（不複製），但要自己同步（futex、semaphore、無鎖環形緩衝）。'),
        L('Unix domain sockets: bidirectional, can pass file descriptors (e.g. dma-buf fds). Signals: async notification only.', 'Unix domain socket：雙向，可傳遞 fd（例如 dma-buf fd）。Signal：只適合非同步通知。'),
        L('Zero-copy helpers: splice, sendfile, mmap, memfd + sealing.', '零拷貝工具：splice、sendfile、mmap、memfd + sealing。')],
      followups: [L('Design IPC between a 30 fps camera process and an inference process.', '設計 30 fps 鏡頭行程與推論行程之間的 IPC。')], tryIt: { tier: 'edge', iface: 'ddrlink' } }),
    xcard({ cat: 'os', title: L('Page replacement and thrashing', '頁面置換與 thrashing'),
      points: [
        L('FIFO (Belady\'s anomaly), optimal (theoretical), LRU (too expensive exactly) → Clock / second-chance approximations.', 'FIFO（有 Belady 異常）、最佳（理論值）、LRU（精確實作太貴）→ Clock / second-chance 近似。'),
        L('Linux: active/inactive LRU lists, MGLRU (multi-generational), dirty page write-back, swappiness, OOM killer.', 'Linux：active/inactive LRU 清單、MGLRU（多世代）、dirty page 回寫、swappiness、OOM killer。'),
        L('Thrashing: working set > RAM → page-fault rate explodes; fix by reducing working set or adding memory, not faster disks.', 'Thrashing：工作集 > RAM → page fault 率暴增；要縮小工作集或加記憶體，不是換更快的硬碟。')],
      followups: [L('Why do embedded systems often disable swap entirely?', '為什麼嵌入式系統常常整個關掉 swap？')] }),
    xcard({ cat: 'os', title: L('fork, exec, copy-on-write', 'fork、exec 與 copy-on-write'),
      points: [
        L('fork duplicates the page tables and marks pages read-only; the first write faults and copies the page (COW).', 'fork 複製頁表並把頁面標成唯讀；第一次寫入時 fault 才真的複製該頁（COW）。'),
        L('exec replaces the address space; vfork/posix_spawn avoid copying page tables for large processes.', 'exec 整個替換位址空間；vfork/posix_spawn 避免大行程複製頁表。'),
        L('Zombie: exited but not yet wait()ed; orphan: parent died, re-parented to init.', 'Zombie：已結束但還沒被 wait()；orphan：父行程已死，被 init 收養。'),
        L('Overcommit: fork of a 10 GB process succeeds because memory is only committed on write.', 'Overcommit：10 GB 的行程 fork 也會成功，因為記憶體要寫入時才真正配置。')],
      followups: [L('A process with 8 GB RSS forks and the child calls exec immediately. How much memory is copied?', '一個 RSS 8 GB 的行程 fork，子行程立刻 exec。實際複製多少記憶體？')] }),
    xcard({ cat: 'os', title: L('File systems, journaling, fsync', '檔案系統、journaling 與 fsync'),
      points: [
        L('inode (metadata + block map), dentry cache, page cache; write() usually only dirties the page cache.', 'inode（metadata + 區塊對應）、dentry cache、page cache；write() 通常只是把 page cache 標成 dirty。'),
        L('Journaling (ext4 ordered mode): metadata journaled, data written before the commit; CoW file systems (btrfs, ZFS) never overwrite in place.', 'Journaling（ext4 ordered 模式）：metadata 寫進 journal，資料在 commit 前寫好；CoW 檔案系統（btrfs、ZFS）從不原地覆寫。'),
        L('Durability needs fsync (file) + fsync of the directory for new files; drives need FLUSH/FUA (power-loss protection on enterprise SSDs).', '要持久化需要 fsync（檔案）+ 新檔要 fsync 目錄；硬碟還要 FLUSH/FUA（企業級 SSD 有斷電保護）。')],
      followups: [L('Write a crash-safe "update config file" routine.', '寫一個斷電安全的「更新設定檔」流程。')],
      code: 'fd = open("cfg.tmp", O_WRONLY|O_CREAT|O_TRUNC, 0644);\nwrite(fd, data, len); fsync(fd); close(fd);\nrename("cfg.tmp", "cfg");          /* atomic replace */\ndfd = open(".", O_DIRECTORY); fsync(dfd);   /* persist the rename */' }),
    xcard({ cat: 'os', title: L('Scheduling algorithms & real-time schedulability', '排程演算法與即時可排程性'),
      points: [
        L('FCFS, SJF (optimal average wait, needs prediction), round robin (quantum trade-off), MLFQ (interactive vs batch), priority + aging.', 'FCFS、SJF（平均等待最短，但要能預測）、Round Robin（time quantum 取捨）、MLFQ（互動 vs 批次）、優先權 + aging。'),
        L('Rate-monotonic: shorter period → higher priority; schedulable if U = Σ Ci/Ti ≤ n(2^{1/n} − 1) (≈ 69% for large n).', 'Rate-monotonic：週期越短優先權越高；若 U = Σ Ci/Ti ≤ n(2^{1/n} − 1)（n 大時約 69%）就一定可排程。'),
        L('EDF: dynamic priority by deadline; schedulable if U ≤ 100% (on one core, no blocking).', 'EDF：依 deadline 的動態優先權；單核、無阻塞時 U ≤ 100% 即可排程。')],
      calc: { inputs: [
        { k: 'n', label: L('tasks n', '任務數 n'), v: 3, min: 1, max: 20, step: 1 },
        { k: 'u', label: L('total utilization U (%)', '總使用率 U（%）'), v: 75, min: 1, max: 100, step: 1 }],
        out: (v) => {
          const bound = v.n * (2 ** (1 / v.n) - 1) * 100;
          return [[L('RM bound', 'RM 上限'), `${bound.toFixed(1)} %`],
            [L('RM verdict', 'RM 判定'), v.u <= bound ? tr('guaranteed schedulable', '保證可排程') : tr('not guaranteed (do response-time analysis)', '不保證（需做 response-time 分析）'), v.u <= bound ? 'ok' : 'warn'],
            [L('EDF verdict', 'EDF 判定'), v.u <= 100 ? tr('schedulable', '可排程') : tr('overloaded', '超載'), v.u <= 100 ? 'ok' : 'bad']];
        } },
      followups: [L('Three tasks: (1 ms, 4 ms), (2 ms, 8 ms), (3 ms, 20 ms). Schedulable under RM?', '三個任務（執行, 週期）：(1, 4)、(2, 8)、(3, 20) ms。RM 下可排程嗎？')], tryIt: { staff: 'pi' } }),
    xcard({ cat: 'os', title: L('Memory management & fragmentation', '記憶體管理與碎片化'),
      points: [
        L('Paging removes external fragmentation of physical memory; internal fragmentation remains (partially used pages/slabs).', '分頁消除實體記憶體的外部碎片；內部碎片仍存在（用不滿的頁 / slab）。'),
        L('Buddy allocator (power-of-two blocks, coalescing), slab/SLUB caches for fixed-size objects, malloc → brk / mmap for large blocks.', 'Buddy allocator（2 的冪次區塊、可合併）、slab/SLUB 快取固定大小物件、malloc 小塊走 brk、大塊走 mmap。'),
        L('Embedded rule: no heap after init; static pools / fixed-block allocators give deterministic time and no fragmentation.', '嵌入式原則：初始化後不再用 heap；靜態記憶體池 / 固定大小配置器時間可預測、沒有碎片。')],
      followups: [L('Implement a fixed-block allocator with O(1) alloc/free.', '實作 O(1) 配置/釋放的固定大小區塊配置器。')] }),
    xcard({ cat: 'os', title: L('Interrupts, exceptions and traps', '中斷、例外與陷阱'),
      points: [
        L('Interrupt: asynchronous, from a device. Exception: synchronous, caused by the instruction (fault = retry, e.g. page fault; trap = continue after, e.g. breakpoint/syscall; abort = fatal).', '中斷：非同步、來自裝置。例外：同步、由指令造成（fault 會重試，例如 page fault；trap 執行後繼續，例如中斷點/syscall；abort 無法恢復）。'),
        L('Interrupt latency = hardware + masked time + handler entry; Cortex-M ≈ 12 cycles with tail-chaining, Linux ≈ µs.', '中斷延遲 = 硬體 + 被遮蔽的時間 + 進入 handler；Cortex-M 約 12 個週期（含 tail-chaining），Linux 約數 µs。'),
        L('Nested interrupts and priority; keep critical sections that mask IRQs short and bounded.', '巢狀中斷與優先權；關中斷的臨界區要短且有上限。')],
      followups: [L('Is a page fault an interrupt? Explain.', 'Page fault 是中斷嗎？請說明。')] }),

    /* ---------------- low-level system design (worked solutions) ---------------- */
    xcard({ cat: 'design', title: L('Design: high-rate ADC driver into Linux user space', '設計：高速 ADC 驅動送進 Linux 使用者空間'),
      points: [L('Answer in order: requirements → numbers → data path → interrupts/concurrency → failure modes → observability → trade-offs.', '回答順序：需求 → 數字 → 資料路徑 → 中斷/並行 → 失效模式 → 可觀測性 → 取捨。')],
      steps: [
        [L('1. Requirements', '1. 需求'), L('8 channels × 250 kSPS × 16-bit, lossless, end-to-end latency < 20 ms, ≤ 10% of one core, timestamps per block.', '8 通道 × 250 kSPS × 16-bit、零遺失、端到端延遲 < 20 ms、最多用一顆核心的 10%、每個區塊附時間戳。')],
        [L('2. Numbers', '2. 數字'), L('8 × 250k × 2 B = 4 MB/s. Worst consumer stall (scheduler + page faults) ≈ 10 ms → buffer ≥ 40 KB; use 4 × 64 KB periods (256 KB) for margin.', '8 × 250k × 2 B = 4 MB/s。消費端最差停頓（排程 + page fault）約 10 ms → 緩衝 ≥ 40 KB；取 4 × 64 KB（256 KB）留餘裕。')],
        [L('3. Data path', '3. 資料路徑'), L('SPI + DMA in cyclic mode → dma_alloc_coherent ring → exposed via IIO buffer or a char device with mmap (zero-copy) + poll().', 'SPI + DMA 環形模式 → dma_alloc_coherent 環形緩衝 → 經 IIO buffer 或 char device + mmap（零拷貝）+ poll() 給使用者。')],
        [L('4. Interrupts & concurrency', '4. 中斷與並行'), L('One period-complete IRQ per 64 KB = 61 IRQ/s (vs 2M/s per sample). Producer index updated in the callback with smp_wmb(); consumer reads index, smp_rmb(), then data.', '每 64 KB 一次 period 完成中斷 = 61 次/秒（逐樣本則是 200 萬次/秒）。callback 更新生產者索引並 smp_wmb()；消費者讀索引 → smp_rmb() → 讀資料。')],
        [L('5. Failure modes', '5. 失效模式'), L('Overrun: hardware head laps the consumer → count it, mark the gap with a sequence number, never silently drop. DMA error → restart channel. Clock drift → timestamp each period with a hardware counter.', '溢位：硬體 head 追過消費者 → 計數、用序號標出缺口，絕不默默丟掉。DMA 錯誤 → 重啟通道。時脈漂移 → 每個 period 用硬體計數器打時間戳。')],
        [L('6. Observability', '6. 可觀測性'), L('sysfs/debugfs counters (periods, overruns, max latency), tracepoints in the callback, a test pattern mode (ADC ramp) for end-to-end CRC.', 'sysfs/debugfs 計數（period 數、溢位、最大延遲）、callback 裡的 tracepoint、測試圖樣模式（ADC 鋸齒波）做端到端 CRC。')],
        [L('7. Trade-offs', '7. 取捨'), L('Bigger periods = fewer IRQs but higher latency (64 KB / 4 MB/s = 16 ms). mmap avoids copies but complicates lifetime; read() is simpler at 4 MB/s and costs < 1% CPU.', 'period 越大中斷越少但延遲越高（64 KB / 4 MB/s = 16 ms）。mmap 省複製但生命週期管理較複雜；4 MB/s 下 read() 比較簡單且 CPU < 1%。')],
      ],
      calc: { inputs: [
        { k: 'ch', label: L('channels', '通道數'), v: 8, min: 1, max: 64, step: 1 },
        { k: 'sps', label: L('kSPS / channel', '每通道 kSPS'), v: 250, min: 1, max: 10000, step: 1 },
        { k: 'bytes', label: L('bytes / sample', '每樣本 bytes'), v: 2, min: 1, max: 8, step: 1 },
        { k: 'stall', label: L('worst stall (ms)', '最差停頓（ms）'), v: 10, min: 0.1, max: 1000, step: 0.1 },
        { k: 'period', label: L('period (KB)', 'period（KB）'), v: 64, min: 1, max: 4096, step: 1 },
        { k: 'cost', label: L('µs per IRQ', '每次中斷 µs'), v: 5, min: 0.1, max: 100, step: 0.1 }],
        out: (v) => {
          const bps = v.ch * v.sps * 1000 * v.bytes;
          const irq = bps / (v.period * 1024);
          return [[L('bandwidth', '頻寬'), fmtB(bps)], [L('min buffer', '最小緩衝'), fmtBytes(bps * v.stall / 1000)],
            [L('IRQ rate', '中斷率'), `${irq.toFixed(0)} /s`], [L('period latency', 'period 延遲'), `${(v.period * 1024 / bps * 1000).toFixed(1)} ms`],
            [L('CPU for IRQs', '中斷 CPU'), `${(irq * v.cost / 1e4).toFixed(3)} %`]];
        } },
      followups: [L('What changes if the requirement becomes 2 ms end-to-end latency?', '如果需求變成端到端 2 ms，設計要改什麼？')], tryIt: { tier: 'mcu', iface: 'ain' } }),
    xcard({ cat: 'design', title: L('Design: power-loss-safe logging on flash', '設計：斷電不掉資料的 flash 日誌'),
      points: [L('Append-only records + CRC + sequence numbers + a hold-up budget you can prove with arithmetic.', 'Append-only 紀錄 + CRC + 序號 + 用算式證明的斷電保持能量預算。')],
      steps: [
        [L('1. Requirements', '1. 需求'), L('Up to 100 records/s × 64 B, never lose a committed record, 10-year flash endurance, recover in < 1 s at boot.', '最多每秒 100 筆 × 64 B、已 commit 的紀錄絕不遺失、flash 壽命 10 年、開機恢復 < 1 秒。')],
        [L('2. Format', '2. 格式'), L('Fixed header {magic, seq, len, crc32}; records appended into erased pages; never overwrite in place; a sector is "sealed" when full.', '固定標頭 {magic, seq, len, crc32}；紀錄只追加到已抹除的頁；不原地覆寫；寫滿的 sector 視為封存。')],
        [L('3. Recovery', '3. 恢復'), L('At boot scan sectors by highest sequence; stop at the first bad CRC (torn write); that record was never acknowledged.', '開機時依最大序號掃描 sector；遇到第一個 CRC 錯誤（寫到一半）就停；那筆紀錄當初就沒被確認。')],
        [L('4. Endurance', '4. 壽命'), L('100 × 64 B/s = 6.4 KB/s ≈ 200 GB/year of writes; rotate sectors (wear leveling) and size the partition so each block sees < its P/E rating in 10 years.', '100 × 64 B/s = 6.4 KB/s ≈ 每年 200 GB 寫入；輪替 sector（磨損平均），分割區大小要讓每個區塊 10 年內低於 P/E 次數。')],
        [L('5. Power loss', '5. 斷電'), L('Detect brown-out (comparator IRQ), stop new writes, flush the RAM buffer. Energy from the hold-up capacitor: E = ½·C·(V1² − V2²) must exceed P × t_flush.', '偵測欠壓（比較器中斷）、停止新的寫入、把 RAM 緩衝 flush 出去。保持電容的能量 E = ½·C·(V1² − V2²) 必須大於 P × t_flush。')],
        [L('6. Trade-offs', '6. 取捨'), L('Write each record immediately (safe, more wear) vs batch in RAM (less wear, needs hold-up energy). Battery-backed RAM / FRAM removes the problem at BOM cost.', '每筆立刻寫（安全、磨損多）vs 在 RAM 批次（磨損少、需要保持能量）。用電池備援 RAM / FRAM 可解決，但增加 BOM 成本。')],
      ],
      calc: { inputs: [
        { k: 'c', label: L('hold-up C (µF)', '保持電容（µF）'), v: 470, min: 1, max: 100000, step: 1 },
        { k: 'v1', label: L('V start (V)', '起始電壓（V）'), v: 5, min: 0.5, max: 60, step: 0.1 },
        { k: 'v2', label: L('V min (V)', '最低電壓（V）'), v: 3.3, min: 0.5, max: 60, step: 0.1 },
        { k: 'p', label: L('load power (mW)', '負載功耗（mW）'), v: 300, min: 1, max: 100000, step: 1 },
        { k: 'flush', label: L('flush time (ms)', 'flush 時間（ms）'), v: 8, min: 0.1, max: 1000, step: 0.1 }],
        out: (v) => {
          const e = 0.5 * v.c * 1e-6 * (v.v1 ** 2 - v.v2 ** 2);
          const t = e / (v.p / 1000) * 1000;
          return [[L('stored energy', '儲存能量'), `${(e * 1000).toFixed(2)} mJ`], [L('hold-up time', '可維持時間'), `${t.toFixed(1)} ms`, t >= v.flush ? 'ok' : 'bad'],
            [L('margin vs flush', '相對 flush 的餘裕'), `${(t / v.flush).toFixed(2)} ×`, t >= 2 * v.flush ? 'ok' : t >= v.flush ? 'warn' : 'bad']];
        } },
      followups: [L('Power is lost while erasing a sector. What does recovery see?', '抹除 sector 到一半斷電，恢復時會看到什麼？')] }),
    xcard({ cat: 'design', title: L('Design: A/B OTA update with rollback', '設計：可回滾的 A/B OTA 更新'),
      points: [L('Two slots, signed images, a boot counter, and "mark good" only after a health check.', '兩個 slot、簽章映像、開機計數器，健康檢查通過後才標記成功。')],
      steps: [
        [L('1. Layout', '1. 配置'), L('Slots A and B (bootloader + kernel + rootfs each), a small metadata area with {active, try_count, good} written atomically (two copies + CRC).', 'A、B 兩個 slot（各含 bootloader + kernel + rootfs），一小塊 metadata {active, try_count, good}，以兩份 + CRC 原子更新。')],
        [L('2. Download & verify', '2. 下載與驗證'), L('Stream into the inactive slot, verify signature (and anti-rollback version in OTP) before touching metadata.', '串流寫入非使用中的 slot，修改 metadata 之前先驗證簽章（以及 OTP 中的防降版版本號）。')],
        [L('3. Switch', '3. 切換'), L('Set active = B, try_count = 3, good = 0; reboot. Bootloader decrements try_count each boot.', '設定 active = B、try_count = 3、good = 0；重開機。bootloader 每次開機遞減 try_count。')],
        [L('4. Health check', '4. 健康檢查'), L('Application proves it works (network up, main service running) then sets good = 1. If try_count hits 0 or the watchdog fires repeatedly, bootloader falls back to A.', '應用程式證明自己正常（網路通、主要服務在跑）才設 good = 1。try_count 歸零或看門狗反覆觸發時，bootloader 退回 A。')],
        [L('5. Power loss at every step', '5. 每一步都可能斷電'), L('During download: A untouched. During metadata write: CRC picks the valid copy. After switch: try_count bounds the attempts.', '下載中：A 完全沒動。寫 metadata 中：用 CRC 選出有效的那份。切換後：try_count 限制嘗試次數。')],
        [L('6. Trade-offs', '6. 取捨'), L('A/B doubles storage; delta updates save bandwidth but need the exact base image; single-slot + recovery partition saves space but has a non-bootable window.', 'A/B 需要兩倍儲存空間；差分更新省頻寬但需要完全相同的基底映像；單 slot + recovery 分割區省空間，但有一段無法開機的空窗期。')],
      ],
      calc: { inputs: [
        { k: 'size', label: L('image (MB)', '映像大小（MB）'), v: 256, min: 1, max: 100000, step: 1 },
        { k: 'link', label: L('link (Mbit/s)', '連線速度（Mbit/s）'), v: 10, min: 0.01, max: 10000, step: 0.01 },
        { k: 'flash', label: L('flash write (MB/s)', 'flash 寫入（MB/s）'), v: 20, min: 0.1, max: 5000, step: 0.1 },
        { k: 'delta', label: L('delta ratio (%)', '差分比例（%）'), v: 15, min: 1, max: 100, step: 1 }],
        out: (v) => {
          const full = (v.size * 8) / v.link;
          const delta = full * v.delta / 100;
          return [[L('full download', '完整下載'), fmtT(full)], [L('delta download', '差分下載'), fmtT(delta)], [L('flash write', '寫入 flash'), fmtT(v.size / v.flash)]];
        } },
      followups: [L('How do you stop an attacker from installing an older, vulnerable but validly signed image?', '怎麼防止攻擊者安裝舊版、有漏洞但簽章有效的映像？')], tryIt: { boot: 'arm' } }),
    xcard({ cat: 'design', title: L('Design: 2 GB/s FPGA capture into Linux', '設計：2 GB/s FPGA 擷取送進 Linux'),
      points: [L('Size the ring from rate × worst latency, keep the CPU out of the copy path, and make overflow visible.', '用「速率 × 最差延遲」決定環大小，讓 CPU 不碰資料複製，並讓溢位看得見。')],
      steps: [
        [L('1. Numbers', '1. 數字'), L('2 GB/s with 64 KiB descriptors → 30 500 descriptors/s. Gen3 x8 (~7.9 GB/s) or Gen4 x4 gives headroom.', '2 GB/s、每描述符 64 KiB → 每秒 30 500 個。Gen3 x8（約 7.9 GB/s）或 Gen4 x4 有足夠餘裕。')],
        [L('2. Ring sizing', '2. 環大小'), L('Worst consumer latency 2 ms (IRQ + scheduling) → ≥ 61 descriptors in flight; use 1024 (~64 MB) to absorb disk hiccups.', '消費端最差延遲 2 ms（中斷 + 排程）→ 至少 61 個在途；用 1024 個（約 64 MB）吸收硬碟抖動。')],
        [L('3. Memory', '3. 記憶體'), L('Pinned hugepages, mapped through the IOMMU (VFIO or a kernel driver with dma_map_sg), on the same NUMA node as the card.', 'Pinned hugepage，經 IOMMU 對應（VFIO 或 kernel 驅動 + dma_map_sg），放在與卡片同一個 NUMA 節點。')],
        [L('4. Notification', '4. 通知方式'), L('Interrupt every 32 descriptors (~950 IRQ/s) or a pinned polling thread on an isolated core for hard real-time.', '每 32 個描述符一次中斷（約 950 次/秒），硬即時需求則用隔離核心上的輪詢執行緒。')],
        [L('5. Consumer', '5. 消費端'), L('User space gets buffers by mmap; writes to NVMe with io_uring + O_DIRECT so data never passes through the page cache.', '使用者空間以 mmap 拿到緩衝；用 io_uring + O_DIRECT 寫到 NVMe，資料完全不經過 page cache。')],
        [L('6. Failure modes', '6. 失效模式'), L('Ring overflow → hardware drop counter + sequence numbers in each descriptor; PCIe errors → AER handler resets the DMA engine.', '環溢位 → 硬體丟棄計數 + 每個描述符的序號；PCIe 錯誤 → AER handler 重置 DMA 引擎。')],
      ],
      calc: { inputs: [
        { k: 'gbs', label: L('stream (GB/s)', '串流（GB/s）'), v: 2, min: 0.01, max: 64, step: 0.01 },
        { k: 'desc', label: L('descriptor (KiB)', '描述符（KiB）'), v: 64, min: 1, max: 4096, step: 1 },
        { k: 'jit', label: L('worst latency (ms)', '最差延遲（ms）'), v: 2, min: 0.01, max: 100, step: 0.01 },
        { k: 'co', label: L('IRQ every N desc', '每 N 個描述符一次中斷'), v: 32, min: 1, max: 1024, step: 1 }],
        out: (v) => {
          const rate = v.gbs * 1e9 / (v.desc * 1024);
          const need = Math.ceil(rate * v.jit / 1000);
          return [[L('descriptors/s', '描述符/秒'), rate.toFixed(0)], [L('min ring slots', '最少環格數'), String(need)],
            [L('ring memory @ 2× margin', '2 倍餘裕的環記憶體'), fmtBytes(need * 2 * v.desc * 1024)], [L('IRQ rate', '中斷率'), `${(rate / v.co).toFixed(0)} /s`]];
        } },
      followups: [L('What changes if the consumer must also compress the data?', '如果消費端還要壓縮資料，要改什麼？')], tryIt: { tier: 'ssd', iface: 'c2h', fault: 'fpgaRingOverflow' } }),

    /* ---------------- quantification & trade-offs ---------------- */
    xcard({ cat: 'quant', title: L('Numbers every systems engineer should know', '系統工程師必背的數量級'),
      points: [L('Order-of-magnitude values for back-of-the-envelope estimates (typical modern hardware, approximate).', '用來快速估算的數量級（一般現代硬體的近似值）。')],
      table: [[L('Item', '項目'), L('Latency', '延遲'), L('Bandwidth / note', '頻寬 / 備註')],
        ['L1 / L2 / L3 cache', '~1 / ~4 / ~15 ns', tr('per core / shared', '每核心 / 共用')],
        ['DRAM (DDR5)', '~80–100 ns', '~40 GB/s per channel'],
        ['HBM3 (GPU)', '~500+ cycles', '~3 TB/s per GPU'],
        ['Mutex (uncontended) / atomic', '~20 ns / ~5–20 ns', ''],
        ['Syscall / context switch', '~0.1–1 µs / ~1–5 µs', tr('+ cache/TLB refill', '+ cache/TLB 重填')],
        ['IRQ latency', 'Cortex-M ~12 cycles · Linux ~µs', ''],
        ['memcpy', '', '~10 GB/s per core'],
        ['PCIe lane Gen3 / 4 / 5', '~1 µs round trip', '~1 / 2 / 4 GB/s per lane'],
        ['NVMe 4K read (QD1)', '~70–100 µs', '~1M+ IOPS at high QD'],
        ['NAND tR / tPROG / tBERS', '~50 µs / ~600 µs / ~3 ms', ''],
        ['HDD seek + rotation', '~8 ms + ~4.2 ms (7200 rpm)', '~150–250 IOPS'],
        ['100 GbE', '~1–5 µs (RDMA)', '12.5 GB/s'],
        ['I2C 400k / SPI 50 MHz / USB HS', '', '~40 KB/s / ~6 MB/s / ~40 MB/s'],
        ['CAN / CAN FD', '', '500 kbit/s / 2–5 Mbit/s data']],
      followups: [L('Estimate how long it takes to read 1 GB from NVMe, DRAM and over 100 GbE.', '估算從 NVMe、DRAM、100 GbE 讀 1 GB 各要多久。')] }),
    xcard({ cat: 'quant', title: L("Little's law & queueing", "Little's law 與排隊模型"),
      points: [
        L('Little\'s law: L = λ × W (items in flight = throughput × latency). Needed queue depth = IOPS × latency.', 'Little\'s law：L = λ × W（在途數量 = 吞吐 × 延遲）。需要的佇列深度 = IOPS × 延遲。'),
        L('M/M/1: W = S / (1 − ρ). Latency explodes as utilization ρ → 1: at 80% it is 5× the service time, at 95% 20×.', 'M/M/1：W = S / (1 − ρ)。使用率 ρ → 1 時延遲爆炸：80% 時是服務時間的 5 倍，95% 時 20 倍。'),
        L('Tail latency (p99) of an exponential queue ≈ 4.6 × mean waiting time; run systems at 60–70% for latency SLOs.', '指數分布排隊的尾端延遲（p99）≈ 平均等待的 4.6 倍；有延遲 SLO 的系統建議跑在 60–70%。')],
      calc: { inputs: [
        { k: 'iops', label: L('target IOPS (k)', '目標 IOPS（k）'), v: 500, min: 0.001, max: 100000, step: 1 },
        { k: 'lat', label: L('device latency (µs)', '裝置延遲（µs）'), v: 80, min: 0.1, max: 1e6, step: 0.1 },
        { k: 'rho', label: L('utilization (%)', '使用率（%）'), v: 80, min: 1, max: 99, step: 1 }],
        out: (v) => {
          const qd = v.iops * 1000 * v.lat * 1e-6;
          const w = v.lat / (1 - v.rho / 100);
          return [[L('queue depth needed', '需要的佇列深度'), qd.toFixed(1)], [L('M/M/1 mean latency', 'M/M/1 平均延遲'), `${w.toFixed(1)} µs`], [L('≈ p99', '≈ p99'), `${(v.lat + (w - v.lat) * 4.6).toFixed(1)} µs`, v.rho > 85 ? 'bad' : v.rho > 70 ? 'warn' : 'ok']];
        } },
      followups: [L('A drive does 80 µs per I/O. What QD do you need for 1M IOPS?', '一顆碟每個 I/O 80 µs，要 100 萬 IOPS 需要多少 QD？')], tryIt: { tier: 'ssd', iface: 'pcie' } }),
    xcard({ cat: 'quant', title: L('Buffer sizing, interrupt rate & CPU budget', '緩衝大小、中斷率與 CPU 預算'),
      points: [
        L('Buffer ≥ data rate × worst-case consumer latency (plus margin).', '緩衝 ≥ 資料速率 × 消費端最差延遲（再加餘裕）。'),
        L('IRQ rate = data rate / bytes per interrupt; CPU % = IRQ rate × cost per IRQ.', '中斷率 = 資料速率 / 每次中斷的資料量；CPU % = 中斷率 × 每次中斷成本。'),
        L('Polling wins when IRQ rate × cost > one core, or when latency must be lower than the interrupt path.', '當中斷率 × 成本 > 一顆核心，或延遲要求比中斷路徑還低時，輪詢比較划算。')],
      calc: { inputs: [
        { k: 'mbs', label: L('rate (MB/s)', '速率（MB/s）'), v: 400, min: 0.001, max: 100000, step: 0.001 },
        { k: 'chunk', label: L('bytes per IRQ (KB)', '每次中斷資料量（KB）'), v: 4, min: 0.01, max: 100000, step: 0.01 },
        { k: 'cost', label: L('µs per IRQ', '每次中斷 µs'), v: 8, min: 0.1, max: 100, step: 0.1 },
        { k: 'lat', label: L('worst latency (ms)', '最差延遲（ms）'), v: 5, min: 0.01, max: 10000, step: 0.01 }],
        out: (v) => {
          const irq = v.mbs * 1e6 / (v.chunk * 1024);
          const cpu = irq * v.cost / 1e4;
          return [[L('IRQ rate', '中斷率'), `${irq.toFixed(0)} /s`], [L('CPU for IRQs', '中斷耗用 CPU'), `${cpu.toFixed(1)} % ${tr('of a core', '（一顆核心）')}`, cpu > 50 ? 'bad' : cpu > 20 ? 'warn' : 'ok'], [L('min buffer', '最小緩衝'), fmtBytes(v.mbs * 1e6 * v.lat / 1000)], [L('verdict', '判斷'), cpu > 50 ? tr('coalesce or poll', '應合併中斷或改輪詢') : tr('interrupts are fine', '用中斷即可'), cpu > 50 ? 'bad' : 'ok']];
        } },
      followups: [L('Why does a 4 KB-per-interrupt design fail at 400 MB/s?', '為什麼每次中斷 4 KB 的設計在 400 MB/s 會撐不住？')], tryIt: { tier: 'ssd', iface: 'pcie', fault: 'ssdIrqStorm' } }),
    xcard({ cat: 'quant', title: L("Amdahl's law & parallel scaling", 'Amdahl 定律與平行擴展'),
      points: [
        L('Speedup = 1 / ((1 − p) + p / N): the serial part caps you (p = 95% → max 20×).', '加速比 = 1 / ((1 − p) + p / N)：序列部分決定上限（p = 95% → 最多 20 倍）。'),
        L('Real systems also hit shared bottlenecks: one lock, one DMA channel, memory bandwidth.', '實際系統還會撞到共享瓶頸：一把鎖、一個 DMA 通道、記憶體頻寬。'),
        L('Gustafson: with bigger problems the parallel part grows, so scaling looks better.', 'Gustafson：問題變大時平行部分也變大，擴展性看起來較好。')],
      calc: { inputs: [
        { k: 'p', label: L('parallel fraction (%)', '可平行比例（%）'), v: 95, min: 0, max: 100, step: 0.1 },
        { k: 'n', label: L('cores N', '核心數 N'), v: 16, min: 1, max: 100000, step: 1 }],
        out: (v) => {
          const p = v.p / 100;
          const s = 1 / ((1 - p) + p / v.n);
          return [[L('speedup', '加速比'), `${s.toFixed(2)} ×`], [L('efficiency', '效率'), `${(s / v.n * 100).toFixed(0)} %`], [L('limit (N → ∞)', '上限（N → ∞）'), p < 1 ? `${(1 / (1 - p)).toFixed(1)} ×` : '∞']];
        } },
      followups: [L('Your driver scales to 4 cores and then flattens. What do you look for?', '你的驅動擴展到 4 核心就不再變快，你會找什麼？')] }),
    xcard({ cat: 'quant', title: L('Power, energy and battery life', '功耗、能量與電池壽命'),
      points: [
        L('Dynamic power P = C·V²·f·α; lowering V gives a quadratic gain, which is why DVFS lowers voltage with frequency.', '動態功耗 P = C·V²·f·α；降電壓有平方的效果，所以 DVFS 會跟著頻率一起降電壓。'),
        L('Race-to-idle: finish fast and sleep deep can use less energy than running slow, when sleep power is low.', 'Race-to-idle：睡眠功耗很低時，快點做完再深度睡眠可能比慢慢跑更省電。'),
        L('Battery life = capacity / average current; average current = duty × active + (1 − duty) × sleep.', '電池壽命 = 容量 / 平均電流；平均電流 = 工作比 × 工作電流 + (1 − 工作比) × 睡眠電流。')],
      calc: { inputs: [
        { k: 'mah', label: L('battery (mAh)', '電池容量（mAh）'), v: 2000, min: 1, max: 1e6, step: 1 },
        { k: 'act', label: L('active current (mA)', '工作電流（mA）'), v: 25, min: 0.001, max: 10000, step: 0.001 },
        { k: 'slp', label: L('sleep current (µA)', '睡眠電流（µA）'), v: 5, min: 0.01, max: 1e6, step: 0.01 },
        { k: 'duty', label: L('active duty (%)', '工作比例（%）'), v: 1, min: 0.001, max: 100, step: 0.001 }],
        out: (v) => {
          const avg = v.duty / 100 * v.act + (1 - v.duty / 100) * v.slp / 1000;
          const h = v.mah / avg;
          return [[L('average current', '平均電流'), `${(avg * 1000).toFixed(1)} µA`], [L('battery life', '電池壽命'), h > 24 * 365 ? `${(h / 24 / 365).toFixed(2)} ${tr('years', '年')}` : `${(h / 24).toFixed(1)} ${tr('days', '天')}`], [L('sleep share of energy', '睡眠佔總耗電'), `${((1 - v.duty / 100) * v.slp / 1000 / avg * 100).toFixed(0)} %`]];
        } },
      followups: [L('Your sensor node must last 5 years on a coin cell. Where do you start?', '感測節點要靠鈕扣電池撐 5 年，你從哪裡下手？')] }),
    xcard({ cat: 'quant', title: L('Estimating collective communication (all-reduce)', '估算集合通訊（all-reduce）'),
      points: [
        L('Ring all-reduce moves 2(N − 1)/N × S bytes per GPU; time ≈ that / link bandwidth + 2(N − 1) × per-step latency.', 'Ring all-reduce 每張 GPU 搬 2(N − 1)/N × S bytes；時間 ≈ 該值 / 連結頻寬 + 2(N − 1) × 每步延遲。'),
        L('Large messages are bandwidth-bound (ring), small ones latency-bound (tree, fewer steps).', '大訊息受頻寬限制（用 ring），小訊息受延遲限制（用 tree，步數少）。'),
        L('Overlap communication with backward computation to hide it.', '讓通訊與反向傳播運算重疊來隱藏時間。')],
      calc: { inputs: [
        { k: 'n', label: L('GPUs N', 'GPU 數 N'), v: 8, min: 2, max: 100000, step: 1 },
        { k: 'gb', label: L('gradients (GB)', '梯度（GB）'), v: 1, min: 0.001, max: 10000, step: 0.001 },
        { k: 'bw', label: L('link (GB/s)', '連結（GB/s）'), v: 400, min: 0.1, max: 10000, step: 0.1 },
        { k: 'lat', label: L('step latency (µs)', '每步延遲（µs）'), v: 5, min: 0, max: 10000, step: 0.1 }],
        out: (v) => {
          const bytes = 2 * (v.n - 1) / v.n * v.gb;
          const t = bytes / v.bw * 1000 + 2 * (v.n - 1) * v.lat / 1000;
          return [[L('bytes per GPU', '每張 GPU 搬移'), `${bytes.toFixed(3)} GB`], [L('ring all-reduce time', 'ring all-reduce 時間'), `${t.toFixed(2)} ms`]];
        } },
      followups: [L('8 GPUs, 1 GB of gradients, 400 GB/s links: estimate the all-reduce time.', '8 張 GPU、1 GB 梯度、400 GB/s 連結：估算 all-reduce 時間。')], tryIt: { tier: 'ai', iface: 'p2p' } }),
    xcard({ cat: 'quant', title: L('Architecture trade-off matrix', '架構取捨對照表'),
      points: [L('State both options, the deciding number, and the condition that flips your choice.', '說出兩個選項、決定性的數字，以及什麼條件會讓你改變選擇。')],
      table: [[L('Choice', '選擇'), L('Pick A when…', '選 A 的時機'), L('Pick B when…', '選 B 的時機')],
        [tr('Interrupt vs polling', '中斷 vs 輪詢'), tr('event rate × IRQ cost ≪ 1 core', '事件率 × 中斷成本 ≪ 一顆核心'), tr('millions of events/s or µs latency targets', '每秒數百萬事件或 µs 級延遲')],
        [tr('Spinlock vs mutex', 'Spinlock vs mutex'), tr('hold time < context-switch cost (~µs), IRQ context', '持鎖時間 < 上下文切換成本（約 µs）、IRQ 上下文'), tr('long or sleeping critical sections', '臨界區很長或會睡眠')],
        [tr('Copy vs zero-copy', '複製 vs 零拷貝'), tr('small buffers (< few KB), simpler lifetime', '小緩衝（< 幾 KB）、生命週期簡單'), tr('large/high-rate data; pinning + IOMMU cost amortised', '大量/高速資料；pin 與 IOMMU 成本可攤平')],
        [tr('Big vs small buffers', '大緩衝 vs 小緩衝'), tr('throughput, fewer IRQs', '要吞吐、少中斷'), tr('latency = buffer / rate must be small', '延遲 = 緩衝 / 速率必須很小')],
        [tr('Coherent vs streaming DMA', 'Coherent vs streaming DMA'), tr('small, long-lived control structures (rings)', '小而常駐的控制結構（環）'), tr('bulk data the CPU also processes (cached access)', 'CPU 也要處理的大量資料（需快取）')],
        [tr('DMA vs PIO / CPU copy', 'DMA vs PIO / CPU 複製'), tr('large or continuous transfers', '大量或連續傳輸'), tr('a few bytes where DMA setup costs more', '只有幾個 byte、DMA 設定成本更高')],
        [tr('Static vs dynamic allocation', '靜態 vs 動態配置'), tr('safety-critical / deterministic firmware', '安全關鍵 / 需確定性的韌體'), tr('variable workloads with an MMU', '有 MMU、負載多變')],
        [tr('Throughput vs tail latency', '吞吐 vs 尾端延遲'), tr('batch jobs: deep queues, big batches', '批次工作：深佇列、大批次'), tr('interactive SLOs: cap queue depth, ρ < 70%', '互動 SLO：限制佇列深度、ρ < 70%')]],
      followups: [L('Defend a design choice you made in the past with the deciding number.', '用決定性的數字為你過去做過的一個設計選擇辯護。')] }),
    xcard({ cat: 'quant', title: L('How to present trade-offs and impact', '怎麼講取捨與量化成果'),
      points: [
        L('Pattern: "We chose X over Y because metric M was N (vs threshold T); the cost was C; we would switch if Z."', '句型：「我們選 X 而不是 Y，因為指標 M 是 N（門檻 T）；代價是 C；如果發生 Z 我們會改。」'),
        L('Quantify impact with before/after numbers and the method: "p99 write latency 12 ms → 1.8 ms measured with fio over 24 h".', '用前後數字與量測方法量化成果：「p99 寫入延遲 12 ms → 1.8 ms，用 fio 量測 24 小時」。'),
        L('Mention what you measured to find the problem (profiling, tracing, scope) and what you ruled out.', '說明你量了什麼才找到問題（profiling、tracing、示波器），以及排除了哪些可能。'),
        L('Staff level: include cost/BOM, schedule risk, team impact and how you validated the decision.', 'Staff 級：還要講成本/BOM、時程風險、對團隊的影響，以及你怎麼驗證這個決定。')],
      followups: [L('Tell me about a performance problem you solved. What were the numbers before and after?', '講一個你解決過的效能問題，前後數字是多少？')] }),
  ];

  /* ---------------- UI ---------------- */
  let filter = 'all', search = '', grid, mockBox;
  const matches = (c) => (filter === 'all' || c.cat === filter) && (!search || JSON.stringify([c.title, c.points, c.followups, c.steps || [], c.table || []]).toLowerCase().includes(search));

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

  /** Follow-up chain: reveal one interviewer question / answer pair at a time. */
  function renderSteps(c, d) {
    const box = htmlEl('div', { class: 'kb-steps' });
    const label = c.cat === 'design' ? tr('Worked solution (step by step)', '示範解答（逐步展開）') : tr('Interview follow-up chain', '面試追問鏈');
    box.append(htmlEl('span', { class: 'fixes-label' }, label));
    const ol = htmlEl(c.cat === 'design' ? 'ul' : 'ol', { class: c.cat === 'design' ? 'kb-design-steps' : '' });
    box.append(ol);
    let shown = 0;
    const btns = htmlEl('div', { class: 'kb-step-btns' });
    const next = htmlEl('button', { type: 'button', class: 'btn' });
    const all = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Show all', '全部展開'));
    const reset = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Hide', '收起'));
    const paint = () => {
      ol.replaceChildren();
      c.steps.slice(0, shown).forEach(([q, a]) => {
        const li = htmlEl('li');
        li.append(htmlEl('b', null, T(q)), htmlEl('p', null, T(a)));
        ol.append(li);
      });
      next.textContent = shown < c.steps.length ? `${tr('Next ▸', '下一步 ▸')} (${shown}/${c.steps.length})` : tr('✓ Done', '✓ 完成');
      next.disabled = shown >= c.steps.length;
    };
    next.addEventListener('click', () => { shown = Math.min(c.steps.length, shown + 1); paint(); });
    all.addEventListener('click', () => { shown = c.steps.length; paint(); });
    reset.addEventListener('click', () => { shown = 0; paint(); });
    btns.append(next, all, reset);
    box.append(btns);
    shown = 1;
    paint();
    d.append(box);
  }

  function renderTable(c, d) {
    const t = htmlEl('table', { class: 'kb-table' });
    c.table.forEach((row, i) => {
      const tr0 = htmlEl('tr');
      row.forEach((cell) => tr0.append(htmlEl(i === 0 ? 'th' : 'td', null, T(cell))));
      t.append(tr0);
    });
    const wrap = htmlEl('div', { class: 'kb-table-wrap' });
    wrap.append(t);
    d.append(wrap);
  }

  /** Live calculator: numeric inputs → derived values. */
  function renderCalc(c, d) {
    const box = htmlEl('div', { class: 'kb-calc' });
    box.append(htmlEl('span', { class: 'fixes-label' }, tr('Calculator: change the numbers', '試算機：直接改數字')));
    const form = htmlEl('div', { class: 'kb-calc-in' });
    const outEl = htmlEl('dl', { class: 'extras kb-calc-out' });
    const vals = {};
    const compute = () => {
      outEl.replaceChildren();
      let rows;
      try { rows = c.calc.out(vals); } catch (e) { rows = [['error', String(e.message), 'bad']]; }
      rows.forEach(([k, v, cls]) => outEl.append(htmlEl('dt', null, T(k)), htmlEl('dd', { class: cls || '' }, v)));
    };
    c.calc.inputs.forEach((f) => {
      vals[f.k] = f.v;
      const l = htmlEl('label', { class: 'la-field' });
      l.append(htmlEl('span', null, T(f.label)));
      const i = htmlEl('input', { type: 'number', min: f.min, max: f.max, step: f.step, inputmode: 'decimal' });
      i.value = f.v;
      i.addEventListener('input', () => {
        const x = parseFloat(i.value);
        if (isFinite(x)) { vals[f.k] = Math.min(f.max, Math.max(f.min, x)); compute(); }
      });
      i.addEventListener('change', () => { i.value = vals[f.k]; });
      l.append(i);
      form.append(l);
    });
    box.append(form, outEl);
    compute();
    d.append(box);
  }

  /** Deadlock animation: two threads, two locks, optional global lock ordering. */
  function renderDeadlock(d) {
    const box = htmlEl('div', { class: 'kb-widget' });
    const l = htmlEl('label', { class: 'check' });
    const cb = htmlEl('input', { type: 'checkbox' });
    l.append(cb, document.createTextNode(tr('Enforce lock ordering (always A before B)', '強制鎖順序（一律先 A 後 B）')));
    const cv = htmlEl('canvas', { width: 420, height: 170, class: 'kb-canvas', 'aria-label': 'deadlock animation' });
    const st = htmlEl('p', { class: 'hint' });
    box.append(l, cv, st);
    d.append(box);
    const g = cv.getContext('2d');
    const C = CF.C;
    // timeline of {holds: {A, B}, waits: [[thread, lock]], note}
    const NO = [
      { h: {}, w: [], n: L('Both threads start.', '兩個執行緒開始。') },
      { h: { A: 'T1' }, w: [], n: L('T1 locks A.', 'T1 拿到 A。') },
      { h: { A: 'T1', B: 'T2' }, w: [], n: L('T2 locks B (opposite order).', 'T2 拿到 B（順序相反）。') },
      { h: { A: 'T1', B: 'T2' }, w: [['T1', 'B']], n: L('T1 needs B → waits for T2.', 'T1 需要 B → 等 T2。') },
      { h: { A: 'T1', B: 'T2' }, w: [['T1', 'B'], ['T2', 'A']], n: L('T2 needs A → waits for T1. Cycle T1→B→T2→A→T1: DEADLOCK (all 4 Coffman conditions hold).', 'T2 需要 A → 等 T1。形成循環 T1→B→T2→A→T1：DEADLOCK（Coffman 四條件全部成立）。'), dead: true },
      { h: { A: 'T1', B: 'T2' }, w: [['T1', 'B'], ['T2', 'A']], n: L('Nobody can make progress. lockdep would report the inverted order.', '沒有人能前進。lockdep 會回報這個反向的鎖順序。'), dead: true },
    ];
    const OK = [
      { h: {}, w: [], n: L('Both threads start; rule: take A before B.', '兩個執行緒開始；規則：先拿 A 再拿 B。') },
      { h: { A: 'T1' }, w: [], n: L('T1 locks A.', 'T1 拿到 A。') },
      { h: { A: 'T1' }, w: [['T2', 'A']], n: L('T2 also needs A first → waits (no lock held, so no cycle).', 'T2 也必須先拿 A → 等待（手上沒鎖，不會形成循環）。') },
      { h: { A: 'T1', B: 'T1' }, w: [['T2', 'A']], n: L('T1 locks B and finishes its critical section.', 'T1 拿到 B，完成臨界區。') },
      { h: { A: 'T2' }, w: [], n: L('T1 releases A and B; T2 gets A.', 'T1 釋放 A 與 B；T2 拿到 A。') },
      { h: { A: 'T2', B: 'T2' }, w: [], n: L('T2 gets B. Circular wait is impossible → no deadlock.', 'T2 拿到 B。循環等待不可能發生 → 不會 deadlock。'), ok: true },
    ];
    let i = 0;
    const pos = { T1: [70, 45], T2: [70, 125], A: [330, 45], B: [330, 125] };
    const arrow = (from, to, col, dash) => {
      const [x1, y1] = pos[from], [x2, y2] = pos[to];
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const sx = x1 + Math.cos(ang) * 26, sy = y1 + Math.sin(ang) * 26, ex = x2 - Math.cos(ang) * 26, ey = y2 - Math.sin(ang) * 26;
      g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(dash ? [6, 4] : []);
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]);
      g.fillStyle = col; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 9 * Math.cos(ang - 0.4), ey - 9 * Math.sin(ang - 0.4)); g.lineTo(ex - 9 * Math.cos(ang + 0.4), ey - 9 * Math.sin(ang + 0.4)); g.fill();
    };
    const draw = () => {
      const seq = cb.checked ? OK : NO;
      const s = seq[i % seq.length];
      g.fillStyle = '#0a0f1d'; g.fillRect(0, 0, cv.width, cv.height);
      Object.entries(s.h).forEach(([lock, th]) => arrow(lock, th, C.green, false));
      s.w.forEach(([th, lock]) => arrow(th, lock, s.dead ? C.red : C.amber, true));
      ['T1', 'T2'].forEach((k) => { const [x, y] = pos[k]; g.fillStyle = '#111a30'; g.strokeStyle = C.cyan; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 24, 0, Math.PI * 2); g.fill(); g.stroke(); CF.util.txt(g, k, x, y, C.cyan, 13, 'center', CF.util.MONO, '700'); });
      ['A', 'B'].forEach((k) => { const [x, y] = pos[k]; g.fillStyle = '#111a30'; g.strokeStyle = C.violet; g.lineWidth = 2; g.fillRect(x - 24, y - 20, 48, 40); g.strokeRect(x - 24, y - 20, 48, 40); CF.util.txt(g, `lock ${k}`, x, y, C.violet, 11, 'center', CF.util.MONO, '700'); });
      CF.util.txt(g, tr('solid = holds · dashed = waits for', '實線 = 持有 · 虛線 = 等待'), 210, 160, C.dim, 9.5, 'center');
      if (s.dead) CF.util.txt(g, 'DEADLOCK', 210, 85, C.red, 16, 'center', CF.util.MONO, '800');
      if (s.ok) CF.util.txt(g, tr('✓ no deadlock', '✓ 不會 deadlock'), 210, 85, C.green, 14, 'center', CF.util.MONO, '700');
      st.textContent = T(s.n);
    };
    let timer = null;
    const start = () => { if (!timer) timer = setInterval(() => { i++; draw(); }, 1100); };
    const stop = () => { clearInterval(timer); timer = null; };
    cb.addEventListener('change', () => { i = 0; draw(); });
    d.addEventListener('toggle', () => (d.open ? start() : stop()));
    draw();
    if (d.open) start();
  }

  function renderCards() {
    grid.replaceChildren();
    CARDS.filter(matches).forEach((c) => {
      const d = htmlEl('details', { class: 'kb-card' + (c.steps || c.calc || c.table ? ' kb-rich' : '') });
      const s = htmlEl('summary');
      const badges = [c.steps ? (c.cat === 'design' ? '🧩' : '🔎') : '', c.calc ? '🧮' : '', c.widget ? '▶' : ''].join('');
      s.append(htmlEl('span', { class: 'kb-tag' }, T(CATS[c.cat])), document.createTextNode(T(c.title) + (badges ? ' ' + badges : '')));
      d.append(s);
      const ul = htmlEl('ul');
      c.points.forEach((p) => ul.append(htmlEl('li', null, T(p))));
      d.append(ul);
      if (c.widget === 'deadlock') renderDeadlock(d);
      if (c.table) renderTable(c, d);
      if (c.steps) renderSteps(c, d);
      if (c.calc) renderCalc(c, d);
      if (c.code) d.append(htmlEl('pre', { class: 'kb-code' }, c.code));
      if (c.followups && c.followups.length) {
        const fq = htmlEl('div', { class: 'kb-follow' });
        fq.append(htmlEl('span', { class: 'fixes-label' }, tr('Follow-up questions', '延伸追問')));
        c.followups.forEach((f) => fq.append(htmlEl('p', null, '❓ ' + T(f))));
        d.append(fq);
      }
      if (c.tryIt) d.append(htmlEl('button', { type: 'button', class: 'btn', onclick: () => tryIt(c) }, tr('▶ Try it in the simulator', '▶ 在模擬器裡試試看')));
      grid.append(d);
    });
    if (!grid.children.length) grid.append(htmlEl('p', { class: 'hint' }, tr('No card matches.', '沒有符合的題目。')));
  }

  function mock() {
    const pool = CARDS.filter(matches);
    if (!pool.length) return;
    const c = pool[Math.floor(Math.random() * pool.length)];
    const qs = [...(c.followups || []).map((f) => [f, null]), ...(c.steps || []).map(([q, a]) => [q, a])];
    const [q, a] = qs[Math.floor(Math.random() * qs.length)];
    mockBox.replaceChildren();
    mockBox.hidden = false;
    mockBox.append(htmlEl('b', null, '🎤 ' + T(q)), htmlEl('span', { class: 'hint' }, `${T(CATS[c.cat])} · ${T(c.title)}`));
    const reveal = htmlEl('details');
    reveal.append(htmlEl('summary', null, tr('Show answer outline', '顯示回答大綱')));
    const ul = htmlEl('ul');
    if (a) ul.append(htmlEl('li', null, T(a)));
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
