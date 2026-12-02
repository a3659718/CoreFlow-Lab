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
    visual: L('Architecture diagrams', '架構圖解'),
    drill: L('Deep-dive drills: why / what if', '深挖追問鏈：為什麼 / 如果改成'),
    linux: L('Linux kernel', 'Linux kernel'),
    os: L('OS fundamentals', '作業系統核心觀念'),
    gpu: L('GPU architecture', 'GPU 架構'),
    embedded: L('Embedded C / RTOS', '嵌入式 C / RTOS'),
    design: L('Low-level system design', '底層系統設計'),
    debug: L('Debugging deep-dives', '除錯深度題'),
    quant: L('Quantification & trade-offs', '量化與架構取捨'),
    cprog: L('C coding drills', 'C 語言手寫題'),
    concur: L('Concurrency & memory model', '並行與記憶體模型'),
    arch: L('Computer architecture', '計算機架構'),
    bus: L('Bus protocols in practice', '匯流排協定實務'),
    power: L('Power management', '電源管理'),
    security: L('Security', '安全'),
    netvirt: L('Networking & virtualization', '網路與虛擬化'),
    control: L('Control & signal processing', '控制與訊號處理'),
    behavior: L('Behavioral interviews', '行為面試'),
    spec: L('Spec chapter map', '規格章節速查'),
    sensing: L('Lidar, photonics & autonomy', '光達、矽光與自駕'),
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
    /* ---------------- C coding drills (whiteboard / live coding) ---------------- */
    xcard({ cat: 'cprog', title: L('Implement memmove (overlap-safe memcpy)', '手寫 memmove（可處理重疊的 memcpy）'),
      points: [
        L('memcpy has undefined behaviour when the regions overlap; memmove must copy backward when dst lies inside [src, src + n).', 'memcpy 遇到重疊區域是未定義行為；memmove 在 dst 落在 [src, src + n) 內時必須從後往前複製。'),
        L('Say the edge cases out loud: n == 0, dst == src, NULL with n == 0, odd lengths, unaligned pointers.', '把邊界條件講出來：n == 0、dst == src、n == 0 時傳 NULL、奇數長度、未對齊指標。'),
        L('Optimisation follow-up: copy bytes until dst is word-aligned, then words (or SIMD), then the tail; with restrict the compiler may vectorise.', '優化追問：先逐 byte 複製到 dst 對齊，再一次搬一個 word（或 SIMD），最後處理尾巴；加 restrict 讓編譯器可向量化。'),
        L('Strictly, comparing pointers into different objects is undefined; production code casts to uintptr_t.', '嚴格來說，比較指向不同物件的指標是未定義的；正式程式會轉成 uintptr_t 比較。')],
      code: `void *my_memmove(void *dst, const void *src, size_t n)
{
    unsigned char *d = dst;
    const unsigned char *s = src;

    if (d == s || n == 0)
        return dst;
    if (d < s || d >= s + n) {        /* no harmful overlap: copy forward */
        while (n--)
            *d++ = *s++;
    } else {                          /* dst inside src: copy backward */
        d += n;
        s += n;
        while (n--)
            *--d = *--s;
    }
    return dst;
}`,
      followups: [L('Make it copy 4 bytes at a time. What happens on a Cortex-M0 if a pointer is unaligned?', '改成一次搬 4 bytes。指標沒對齊時在 Cortex-M0 會發生什麼事？'), L('How would you test it?', '你會怎麼測試它？')] }),
    xcard({ cat: 'cprog', title: L('Bit manipulation drills', '位元操作基本功'),
      points: [
        L('Set / clear / toggle / test a bit with |=, &= ~, ^=, &; always use unsigned types (1u << n) so shifts never hit the sign bit.', '設定 / 清除 / 反轉 / 測試位元用 |=、&= ~、^=、&；一律用無號型別（1u << n），避免移位碰到符號位元。'),
        L('x & (x − 1) clears the lowest set bit (Kernighan popcount, power-of-two test); x & −x isolates it.', 'x & (x − 1) 清掉最低的 1（Kernighan popcount、判斷 2 的次方）；x & −x 取出最低的 1。'),
        L('Reverse bits / swap bytes with divide-and-conquer masks: O(log n) steps, no loop per bit.', '反轉位元 / 交換位元組用分治遮罩：O(log n) 步，不用逐位元迴圈。'),
        L('Read-modify-write of a shared register is not atomic: an ISR between the read and the write loses its update (use bit-band, SET/CLR registers or disable IRQs).', '共用暫存器的讀-改-寫不是 atomic：讀和寫之間若進中斷，ISR 的修改會被蓋掉（用 bit-band、SET/CLR 暫存器或關中斷）。')],
      calc: { inputs: [
        { k: 'v', label: L('value (decimal)', '數值（十進位）'), v: 2952790016, min: 0, max: 4294967295, step: 1 },
        { k: 'n', label: L('bit n', '第 n 位元'), v: 3, min: 0, max: 31, step: 1 }],
        out: (v) => {
          const x = Math.floor(v.v) >>> 0, n = Math.floor(v.n);
          let c = 0, y = x; while (y) { y = (y & (y - 1)) >>> 0; c++; }
          let r = x;
          r = ((r >>> 16) | (r << 16)) >>> 0;
          r = (((r >>> 8) & 0x00FF00FF) | ((r & 0x00FF00FF) << 8)) >>> 0;
          r = (((r >>> 4) & 0x0F0F0F0F) | ((r & 0x0F0F0F0F) << 4)) >>> 0;
          r = (((r >>> 2) & 0x33333333) | ((r & 0x33333333) << 2)) >>> 0;
          r = (((r >>> 1) & 0x55555555) | ((r & 0x55555555) << 1)) >>> 0;
          const sw = (((x >>> 24) | ((x >>> 8) & 0xFF00) | ((x << 8) & 0xFF0000) | (x << 24)) >>> 0);
          const h = (z) => '0x' + z.toString(16).toUpperCase().padStart(8, '0');
          const low = (x & -x) >>> 0;
          return [[L('hex', '十六進位'), h(x)], [L('binary', '二進位'), x.toString(2).padStart(32, '0').replace(/(.{4})(?=.)/g, '$1_')],
            [L('popcount', '1 的個數'), String(c)], [L('power of two?', '是 2 的次方？'), x && !(x & (x - 1)) ? tr('yes', '是') : tr('no', '否')],
            [L('lowest set bit (x & −x)', '最低的 1（x & −x）'), x ? `${h(low)} (bit ${Math.log2(low)})` : '-'],
            [L('bits reversed', '位元反轉'), h(r)], [L('bytes swapped', '位元組交換'), h(sw)],
            [L('set bit n / clear bit n', '設定 / 清除第 n 位元'), `${h((x | (1 << n)) >>> 0)} / ${h((x & ~(1 << n)) >>> 0)}`]];
        } },
      code: `#define BIT(n)           (1u << (n))
#define SET_BIT(x, n)    ((x) |=  BIT(n))
#define CLR_BIT(x, n)    ((x) &= ~BIT(n))
#define TOGGLE_BIT(x, n) ((x) ^=  BIT(n))
#define IS_POW2(x)       ((x) && !((x) & ((x) - 1)))

unsigned popcount(uint32_t x)        /* one iteration per set bit */
{
    unsigned c = 0;
    while (x) { x &= x - 1; c++; }
    return c;
}

uint32_t reverse_bits(uint32_t x)    /* swap halves, then smaller groups */
{
    x = (x >> 16) | (x << 16);
    x = ((x >> 8) & 0x00FF00FFu) | ((x & 0x00FF00FFu) << 8);
    x = ((x >> 4) & 0x0F0F0F0Fu) | ((x & 0x0F0F0F0Fu) << 4);
    x = ((x >> 2) & 0x33333333u) | ((x & 0x33333333u) << 2);
    x = ((x >> 1) & 0x55555555u) | ((x & 0x55555555u) << 1);
    return x;
}`,
      followups: [L('Extract bits [11:4] of a register and write a new value into that field without touching the rest.', '取出暫存器的 [11:4] 欄位，並在不動其他位元的情況下寫入新值。'), L('Count set bits in O(1) without a loop or table.', '不用迴圈也不用查表，O(1) 數出 1 的個數。')] }),
    xcard({ cat: 'cprog', title: L('Endianness and portable byte access', 'Endianness 與可攜的位元組存取'),
      points: [
        L('Little-endian stores the least significant byte first (x86, most ARM, PCIe, USB); network byte order is big-endian.', 'Little-endian 先存最低位元組（x86、多數 ARM、PCIe、USB）；網路位元組順序是 big-endian。'),
        L('*(uint32_t *)buf is a bug twice: unaligned access (fault on Cortex-M0, slow elsewhere) and a strict-aliasing violation.', '*(uint32_t *)buf 錯兩次：未對齊存取（Cortex-M0 直接 fault，其他平台變慢），以及違反 strict aliasing。'),
        L('Assemble values from bytes with shifts (works on any host) or memcpy into a local; use htonl / be32_to_cpu / le16_to_cpu in drivers.', '用移位把 byte 組成數值（任何主機都對），或 memcpy 到區域變數；驅動裡用 htonl / be32_to_cpu / le16_to_cpu。'),
        L('Never send a C struct over a wire or store it in flash raw: padding, endianness and bit-field order are compiler-dependent.', '不要把 C struct 原樣送上傳輸線或存進 flash：padding、endianness、bit-field 順序都依編譯器而定。')],
      code: `static inline uint32_t get_le32(const uint8_t *p)   /* any host, any alignment */
{
    return (uint32_t)p[0]       | ((uint32_t)p[1] << 8) |
           ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static inline uint32_t bswap32(uint32_t x)
{
    return (x >> 24) | ((x >> 8) & 0x0000FF00u) |
           ((x << 8) & 0x00FF0000u) | (x << 24);
}

int is_little_endian(void)
{
    const uint16_t v = 1;
    return *(const uint8_t *)&v;     /* char access may alias anything */
}`,
      followups: [L('A sensor returns a 12-bit big-endian value left-justified in 2 bytes. Write the conversion.', '感測器回傳 2 bytes、靠左對齊的 12-bit big-endian 數值，寫出轉換程式。')] }),
    xcard({ cat: 'cprog', title: L('aligned_malloc / aligned_free', '手寫 aligned_malloc / aligned_free'),
      points: [
        L('Over-allocate by align − 1 + sizeof(void *), round the address up, and store the original pointer just below the returned block.', '多配置 align − 1 + sizeof(void *)，把位址往上對齊，並把原始指標存在回傳區塊的正下方。'),
        L('Round up: (p + a − 1) & ~(a − 1), valid only when a is a power of two: check it.', '往上對齊：(p + a − 1) & ~(a − 1)，只在 a 是 2 的次方時成立，記得檢查。'),
        L('Why it matters: DMA buffers must not share a cache line with other data; SIMD needs 16/32/64-byte alignment.', '為什麼重要：DMA 緩衝不能和其他資料共用 cache line；SIMD 需要 16/32/64 bytes 對齊。'),
        L('In real code: C11 aligned_alloc, posix_memalign, kmalloc (ARCH_DMA_MINALIGN) or dma_alloc_coherent.', '實務上：C11 aligned_alloc、posix_memalign、kmalloc（ARCH_DMA_MINALIGN）或 dma_alloc_coherent。')],
      code: `void *aligned_malloc(size_t size, size_t align)
{
    if (align == 0 || (align & (align - 1)))          /* power of two only */
        return NULL;
    if (size > SIZE_MAX - align - sizeof(void *))     /* overflow guard */
        return NULL;
    void *raw = malloc(size + align - 1 + sizeof(void *));
    if (!raw)
        return NULL;
    uintptr_t p = ((uintptr_t)raw + sizeof(void *) + align - 1)
                  & ~(uintptr_t)(align - 1);
    ((void **)p)[-1] = raw;                           /* stash original */
    return (void *)p;
}

void aligned_free(void *p)
{
    if (p)
        free(((void **)p)[-1]);
}`,
      followups: [L('Implement aligned_realloc.', '實作 aligned_realloc。'), L('Design a fixed-size block allocator for an RTOS with O(1) alloc and free.', '為 RTOS 設計一個 O(1) 配置與釋放的固定大小區塊配置器。')] }),
    xcard({ cat: 'cprog', title: L('Reading declarations: const, volatile, function pointers', '讀懂宣告：const、volatile、函式指標'),
      points: [
        L('Read right-to-left from the name (or the clockwise/spiral rule); const applies to what is on its left, or its right if nothing is on the left.', '從名稱開始由右往左讀（或順時針/螺旋規則）；const 修飾它左邊的東西，左邊沒東西時修飾右邊。'),
        L('volatile forces every access to be emitted in program order relative to other volatile accesses. It gives no atomicity, no CPU ordering and no cache coherence with DMA.', 'volatile 強制每次存取都真的發生，且與其他 volatile 存取保持程式順序；它不保證 atomic、不保證 CPU 間順序、也不處理 DMA 快取一致性。'),
        L('Use typedefs for function pointers: interviewers check that you can write a callback table and a vector table.', '函式指標請用 typedef：面試官會看你能不能寫出 callback 表與中斷向量表。')],
      table: [[L('Declaration', '宣告'), L('Meaning', '意義')],
        ['const int *p', tr('pointer to const int: *p is read-only, p can move', '指向 const int 的指標：*p 唯讀，p 可移動')],
        ['int *const p', tr('const pointer to int: p fixed, *p writable', 'const 指標：p 固定，*p 可寫')],
        ['const volatile uint32_t *sr', tr('read-only status register that hardware changes', '硬體會變動、軟體唯讀的狀態暫存器')],
        ['uint32_t *volatile p', tr('the pointer itself is changed by an ISR', '指標本身會被 ISR 修改')],
        ['int (*fp)(int)', tr('pointer to function taking int, returning int', '指向「參數 int、回傳 int」函式的指標')],
        ['int *fp(int)', tr('function returning int *', '回傳 int * 的函式')],
        ['int (*a)[10]', tr('pointer to an array of 10 ints', '指向 10 個 int 陣列的指標')],
        ['int *a[10]', tr('array of 10 pointers to int', '10 個 int 指標的陣列')],
        ['void (*signal(int, void (*)(int)))(int)', tr('function returning a pointer to a handler', '回傳 handler 指標的函式')]],
      code: `#define REG32(addr)  (*(volatile uint32_t *)(addr))
#define UART0_DR     REG32(0x4000C000u)
#define UART0_FR     REG32(0x4000C018u)

typedef void (*irq_handler_t)(void);
__attribute__((section(".isr_vector")))
const irq_handler_t vector_table[] = {
    (irq_handler_t)&_estack,   /* initial SP */
    reset_handler,
    nmi_handler,
    hardfault_handler,
};`,
      followups: [L('Is "volatile int counter; counter++;" safe between an ISR and main? Why not?', '「volatile int counter; counter++;」在 ISR 與 main 之間安全嗎？為什麼不？'), L('Can a variable be both const and volatile? Give an example.', '變數可以同時是 const 和 volatile 嗎？舉例。')] }),
    xcard({ cat: 'cprog', title: L('Struct padding, packing and bit-fields', 'Struct 的 padding、packed 與 bit-field'),
      points: [
        L('Each member is aligned to its natural size; the struct is aligned to its largest member and padded at the end so arrays stay aligned.', '每個成員對齊到自己的大小；struct 對齊到最大成員，並在尾端補齊，讓陣列中的每個元素都對齊。'),
        L('Order members largest-first to remove padding; check with sizeof and offsetof, enforce with _Static_assert.', '成員由大到小排列可去掉 padding；用 sizeof、offsetof 檢查，用 _Static_assert 強制。'),
        L('packed removes padding but makes members unaligned: slower or faulting access, and taking &s.member gives an unaligned pointer.', 'packed 去掉 padding，但成員會未對齊：存取變慢或 fault，取 &s.member 會得到未對齊的指標。'),
        L('Bit-field order, signedness and padding are implementation-defined: do not map registers or wire formats with them across compilers.', 'Bit-field 的順序、正負號與 padding 都由實作決定：不要跨編譯器拿它對應暫存器或傳輸格式。')],
      code: `struct a { char c; int i; char d; };   /* 12 B: 1 + 3 pad + 4 + 1 + 3 pad */
struct b { int i; char c; char d; };   /*  8 B: largest first, 2 pad at end */
struct __attribute__((packed)) p {
    char c;
    int  i;                            /*  5 B, i is unaligned */
};

_Static_assert(sizeof(struct b) == 8, "layout changed");
_Static_assert(offsetof(struct a, i) == 4, "unexpected padding");`,
      followups: [L('What is sizeof(struct { char a; double b; char c; }) on x86-64? On 32-bit ARM?', 'sizeof(struct { char a; double b; char c; }) 在 x86-64 是多少？在 32-bit ARM 呢？'), L('How do you define a register map safely?', '要怎麼安全地定義暫存器映射？')] }),
    xcard({ cat: 'cprog', title: L('Integer promotion & undefined-behaviour traps', '整數提升與未定義行為陷阱'),
      points: [
        L('Types narrower than int are promoted to int before arithmetic; mixing signed and unsigned converts the signed operand to unsigned.', '比 int 窄的型別運算前會先提升成 int；有號與無號混用時，有號那邊會被轉成無號。'),
        L('Signed overflow, oversized shifts, unsequenced modifications and type-punned pointers are undefined: the optimiser may delete your checks.', '有號溢位、過大的移位、未定序的修改、型別雙關指標都是未定義行為：最佳化器可能直接刪掉你的檢查。'),
        L('Tools: -Wall -Wextra -Wconversion, -fsanitize=undefined,address, static analysers, MISRA C for safety code.', '工具：-Wall -Wextra -Wconversion、-fsanitize=undefined,address、靜態分析、安全相關程式用 MISRA C。')],
      table: [[L('Expression', '運算式'), L('Result', '結果'), L('Why', '原因')],
        ['int i = -1; unsigned u = 1; i < u', 'false', tr('-1 is converted to UINT_MAX', '-1 被轉成 UINT_MAX')],
        ['uint8_t a = 200, b = 100; a + b', tr('300 (int)', '300（int）'), tr('promoted to int before the add', '相加前先提升成 int')],
        ['uint8_t x = 0x80; x << 24', tr('UB with 32-bit int', '32-bit int 下是 UB'), tr('promoted to signed int, shifts into the sign bit', '提升成有號 int，移進符號位元')],
        ['1 << 32', 'UB', tr('shift count ≥ width', '移位數 ≥ 位元寬度')],
        ['INT_MAX + 1', 'UB', tr('signed overflow; compiler assumes it never happens', '有號溢位；編譯器假設它不會發生')],
        ['i = i++ + 1', 'UB', tr('unsequenced modification of i', 'i 被未定序地修改')],
        ['*(float *)&u', 'UB', tr('strict aliasing: use memcpy or a union', 'strict aliasing：改用 memcpy 或 union')],
        ['sizeof(arr) for param int arr[]', 'sizeof(int *)', tr('array parameters decay to pointers', '陣列參數會退化成指標')],
        ['char c = 0xFF; c == 0xFF', tr('implementation-defined', '依實作而定'), tr('false where plain char is signed (x86)', 'char 為有號的平台（x86）結果是 false')],
        ['(int32_t)(now - deadline) >= 0', tr('correct', '正確'), tr('wrap-safe timer comparison on uint32_t ticks', 'uint32_t tick 溢位也正確的計時比較')]],
      followups: [L('Why can "if (x + 1 < x)" disappear at -O2?', '為什麼「if (x + 1 < x)」在 -O2 會被刪掉？'), L('A 32-bit millisecond tick wraps after how long? Write a wrap-safe timeout check.', '32-bit 毫秒 tick 多久會溢位？寫一個溢位也正確的逾時檢查。')] }),
    xcard({ cat: 'cprog', title: L('Linked lists & parsing under interview pressure', '面試現場常寫：鏈結串列與字串解析'),
      points: [
        L('Ask first: input range, error handling, memory ownership, can I use the standard library? Then write tests out loud: empty, one node, overflow, garbage.', '先問清楚：輸入範圍、錯誤處理、記憶體歸屬、能不能用標準函式庫？然後口頭列出測試：空的、單一節點、溢位、垃圾字元。'),
        L('Classics: reverse a list, detect a cycle (Floyd), find the middle, merge two sorted lists, remove the n-th from the end.', '經典題：反轉串列、偵測循環（Floyd）、找中點、合併兩個已排序串列、刪除倒數第 n 個。'),
        L('Kernel style: intrusive list_head + container_of(ptr, type, member) avoids extra allocations.', 'Kernel 寫法：侵入式 list_head + container_of(ptr, type, member)，不必額外配置記憶體。')],
      code: `struct node { int val; struct node *next; };

struct node *reverse(struct node *head)
{
    struct node *prev = NULL;
    while (head) {
        struct node *next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

/* atoi with error reporting: returns 0 on success, -1 on bad input */
int parse_int(const char *s, int *out)
{
    long long v = 0;
    int neg = 0;
    if (!s || !out) return -1;
    while (*s == ' ') s++;
    if (*s == '+' || *s == '-') neg = (*s++ == '-');
    if (*s < '0' || *s > '9') return -1;
    while (*s >= '0' && *s <= '9') {
        v = v * 10 + (*s++ - '0');
        if (v > (long long)INT_MAX + 1) return -1;    /* overflow */
    }
    if (*s != '\\0') return -1;                       /* trailing garbage */
    if (!neg && v > INT_MAX) return -1;
    *out = (int)(neg ? -v : v);
    return 0;
}`,
      followups: [L('Detect a cycle in O(1) extra memory and return where it starts.', '用 O(1) 額外記憶體偵測循環，並回傳循環起點。'), L('Implement container_of and explain why it works.', '實作 container_of 並解釋它為什麼可行。')] }),

    /* ---------------- concurrency & memory model ---------------- */
    xcard({ cat: 'concur', title: L('Memory ordering: SC vs x86-TSO vs ARM (litmus tests)', '記憶體順序：SC vs x86-TSO vs ARM（litmus 測試）'),
      points: [
        L('CPUs reorder memory operations to hide latency: store buffers delay stores, out-of-order cores issue loads early.', 'CPU 會重排記憶體操作來隱藏延遲：store buffer 會延後寫入，亂序核心會提早發出讀取。'),
        L('x86-TSO only lets a later load pass an earlier store (to a different address). ARMv8 and RISC-V allow almost any reordering unless you use barriers or acquire/release.', 'x86-TSO 只允許後面的讀取越過前面的寫入（不同位址）。ARMv8 與 RISC-V 幾乎允許任何重排，除非用屏障或 acquire/release。'),
        L('Code that "works on x86" can break on ARM: message passing without barriers is the classic bug. The compiler reorders too, so use atomics, not plain variables.', '在 x86 上「能跑」的程式到 ARM 可能壞掉：沒加屏障的 message passing 是經典 bug。編譯器也會重排，所以要用 atomic，不能用一般變數。'),
        L('Run the widget: pick a test and a model and see which outcomes appear over 10,000 random runs.', '操作小工具：選測試和模型，看 10,000 次隨機執行中出現哪些結果。')],
      widget: 'reorder',
      table: [[L('Reordering', '重排類型'), 'SC', 'x86-TSO', 'ARMv8 / RISC-V'],
        ['Load → Load', tr('no', '不允許'), tr('no', '不允許'), tr('yes', '允許')],
        ['Load → Store', tr('no', '不允許'), tr('no', '不允許'), tr('yes', '允許')],
        ['Store → Store', tr('no', '不允許'), tr('no', '不允許'), tr('yes', '允許')],
        ['Store → Load', tr('no', '不允許'), tr('yes (store buffer)', '允許（store buffer）'), tr('yes', '允許')],
        [tr('Full barrier', '完整屏障'), '-', 'mfence / LOCK-prefixed op', 'dmb ish / fence rw,rw'],
        [tr('One-way (acquire / release)', '單向（acquire / release）'), '-', tr('plain MOV already has it', '一般 MOV 就有'), 'ldar / stlr']],
      followups: [L('Which C11 memory_order makes the SB test safe? Which is enough for MP?', '哪一種 C11 memory_order 能讓 SB 測試安全？MP 測試用哪種就夠？'), L('Why is a compiler barrier enough on a single-core MCU but not on SMP?', '為什麼單核 MCU 用編譯器屏障就夠，SMP 卻不夠？')], tryIt: { staff: 'rb' } }),
    xcard({ cat: 'concur', title: L('Implement a spinlock with C11 atomics', '用 C11 atomic 手寫 spinlock'),
      points: [
        L('Test-and-set with acquire on lock and a release store on unlock: the critical section cannot leak outside the lock.', 'lock 用帶 acquire 的 test-and-set，unlock 用 release store：臨界區不會漏到鎖外面。'),
        L('Test-and-test-and-set: spin on a plain load so the cache line stays Shared instead of bouncing on every exchange.', 'Test-and-test-and-set：用一般讀取空轉，cache line 保持 Shared，不會每次 exchange 都在核心間彈來彈去。'),
        L('Fairness: ticket locks and MCS/qspinlock (Linux) give FIFO order and local spinning.', '公平性：ticket lock 與 MCS/qspinlock（Linux）提供 FIFO 順序並在本地空轉。'),
        L('Kernel rules: disable preemption (and IRQs if an ISR takes the lock); never sleep while holding it. On a single-core RTOS a "spinlock" is just IRQ disable.', 'Kernel 規則：要關搶占（ISR 也會拿鎖時還要關中斷）；持鎖時絕不能睡。單核 RTOS 上的「spinlock」其實就是關中斷。')],
      code: `#include <stdatomic.h>

typedef struct { atomic_int locked; } spinlock_t;

void spin_lock(spinlock_t *l)
{
    for (;;) {
        /* acquire: the critical section cannot move above this */
        if (!atomic_exchange_explicit(&l->locked, 1, memory_order_acquire))
            return;
        /* spin on a read: line stays Shared, no bus storm */
        while (atomic_load_explicit(&l->locked, memory_order_relaxed))
            cpu_relax();               /* PAUSE on x86, YIELD on ARM */
    }
}

void spin_unlock(spinlock_t *l)
{
    atomic_store_explicit(&l->locked, 0, memory_order_release);
}`,
      followups: [L('What happens if an ISR on the same core tries to take this lock?', '如果同一顆核心上的 ISR 也要拿這把鎖，會怎樣？'), L('Turn it into a ticket lock.', '把它改成 ticket lock。')], tryIt: { staff: 'pi' } }),
    xcard({ cat: 'concur', title: L('Compare-and-swap and the ABA problem', 'CAS 與 ABA 問題'),
      points: [
        L('CAS(addr, expected, new) succeeds only if *addr still equals expected; lock-free code loops until it wins.', 'CAS(addr, expected, new) 只有在 *addr 仍等於 expected 時才成功；lock-free 程式會一直重試直到成功。'),
        L('ABA: the value changes A → B → A between your read and your CAS, so the CAS succeeds on stale assumptions.', 'ABA：在你讀取與 CAS 之間，值從 A → B → A，所以 CAS 依過期的假設成功了。'),
        L('LL/SC (ARM LDXR/STXR, RISC-V LR/SC) fails on any intervening write, which avoids ABA for a single word.', 'LL/SC（ARM LDXR/STXR、RISC-V LR/SC）只要中間有任何寫入就會失敗，單一 word 不會有 ABA。')],
      steps: [
        [L('Implement push for a lock-free stack.', '實作 lock-free stack 的 push。'), L('Loop: n->next = top; CAS(&top, n->next, n). If another thread changed top, CAS fails, reload and retry.', '迴圈：n->next = top；CAS(&top, n->next, n)。若其他執行緒改了 top，CAS 失敗，重新讀取再試。')],
        [L('Now pop. Do you see a problem?', '接著寫 pop，有看到問題嗎？'), L('pop reads top = A and next = B, then CAS(top, A → B). Meanwhile another thread pops A, pops B, frees B and pushes A back. The CAS still succeeds and top now points to freed B.', 'pop 讀到 top = A、next = B，再 CAS(top, A → B)。期間另一個執行緒 pop 了 A、pop 了 B、釋放 B，又把 A push 回去。CAS 依然成功，top 指向已釋放的 B。')],
        [L('How do you fix it?', '怎麼修？'), L('Tag the pointer with a version counter and use a double-width CAS (cmpxchg16b / CASP), or never reuse memory while readers may hold it: hazard pointers, epoch-based reclamation or RCU.', '在指標旁加版本計數器並用雙倍寬度 CAS（cmpxchg16b / CASP），或在讀者可能還持有時絕不重用記憶體：hazard pointer、epoch-based 回收或 RCU。')],
        [L('When would you not use lock-free at all?', '什麼時候根本不該用 lock-free？'), L('Low contention or complex invariants: a mutex is simpler and often faster. Lock-free guarantees system-wide progress, not speed, and is hard to verify; prefer tested libraries (liburcu, kernel llist, kfifo).', '競爭低或不變式複雜時：mutex 更簡單也常更快。Lock-free 保證的是整體一定有人前進，不是速度，而且很難驗證；優先用驗證過的函式庫（liburcu、kernel llist、kfifo）。')]],
      code: `void push(struct node *n)
{
    n->next = atomic_load_explicit(&top, memory_order_relaxed);
    while (!atomic_compare_exchange_weak_explicit(&top, &n->next, n,
                memory_order_release, memory_order_relaxed))
        ;                              /* n->next reloaded on failure */
}`,
      followups: [L('Why does compare_exchange_weak exist when strong is available?', '既然有 compare_exchange_strong，為什麼還有 weak？')] }),
    xcard({ cat: 'concur', title: L('Producer / consumer with a condition variable', '用條件變數做生產者 / 消費者'),
      points: [
        L('Always wait in a while loop: spurious wakeups happen and another consumer may take the item first.', '一定要用 while 迴圈等待：會有虛假喚醒，另一個消費者也可能先拿走資料。'),
        L('pthread_cond_wait atomically releases the mutex and sleeps; checking the condition without the mutex causes lost wakeups.', 'pthread_cond_wait 會「原子地」釋放 mutex 並睡眠；不持鎖就檢查條件會造成喚醒遺失。'),
        L('signal wakes one waiter, broadcast wakes all (use it when waiters wait for different conditions).', 'signal 喚醒一個等待者，broadcast 喚醒全部（等待者等的條件不同時用 broadcast）。'),
        L('RTOS / ISR producers cannot take a mutex: use a queue, a ring buffer + semaphore give from ISR, or a task notification.', 'RTOS / ISR 生產者不能拿 mutex：用 queue、ring buffer + 在 ISR 裡 give semaphore，或 task notification。')],
      code: `/* consumer */
pthread_mutex_lock(&m);
while (count == 0)                       /* while, not if */
    pthread_cond_wait(&not_empty, &m);   /* unlocks m and sleeps atomically */
item = buf[tail];
tail = (tail + 1) % N;
count--;
pthread_cond_signal(&not_full);
pthread_mutex_unlock(&m);

/* producer */
pthread_mutex_lock(&m);
while (count == N)
    pthread_cond_wait(&not_full, &m);
buf[head] = item;
head = (head + 1) % N;
count++;
pthread_cond_signal(&not_empty);
pthread_mutex_unlock(&m);`,
      followups: [L('Rewrite it with two counting semaphores. What does each one count?', '改用兩個計數 semaphore 重寫，它們各自在數什麼？'), L('What is a lost wakeup? Show the interleaving.', '什麼是喚醒遺失？畫出交錯順序。')] }),
    xcard({ cat: 'concur', title: L('Reader-writer lock, seqlock, RCU', '讀寫鎖、seqlock、RCU'),
      points: [
        L('rwlock: many readers or one writer; readers still write the shared counter (cache-line bouncing) and writers can starve.', 'rwlock：多個讀者或一個寫者；讀者仍要寫共用計數器（cache line 彈跳），寫者可能餓死。'),
        L('seqlock: writers bump a sequence (odd while writing); readers never block and retry if the sequence changed. Best for small, rarely written data like timekeeping.', 'seqlock：寫者遞增序號（寫入時為奇數）；讀者不阻塞，序號變了就重讀。適合小且少寫的資料，例如時間。'),
        L('RCU: readers take no lock at all; writers publish a new copy and free the old one after a grace period. Best for read-mostly pointer-linked data.', 'RCU：讀者完全不拿鎖；寫者發佈新副本，等 grace period 後才釋放舊的。適合多讀少寫、用指標連結的資料。')],
      code: `/* writer (serialized by the seqlock's internal spinlock) */
write_seqlock(&ts_lock);        /* seq++ -> odd  */
ts.sec  = s;
ts.nsec = ns;
write_sequnlock(&ts_lock);      /* seq++ -> even */

/* reader: never blocks the writer, retries on overlap */
do {
    seq = read_seqbegin(&ts_lock);
    s  = ts.sec;
    ns = ts.nsec;
} while (read_seqretry(&ts_lock, seq));`,
      followups: [L('Why can a seqlock reader not follow a pointer inside the protected data?', '為什麼 seqlock 的讀者不能去追被保護資料裡的指標？'), L('A routing table is read 1M times/s and updated once a minute. Which primitive?', '路由表每秒被讀 100 萬次、每分鐘更新一次，選哪個？')] }),
    xcard({ cat: 'concur', title: L('False sharing and cache-line padding', 'False sharing 與 cache line 填充'),
      points: [
        L('Two cores writing different variables in the same 64-byte line force the line to bounce between caches (~50–100 ns each time).', '兩顆核心寫同一條 64 bytes cache line 裡的不同變數，會讓這條 line 在快取間來回搬（每次約 50–100 ns）。'),
        L('Fix: align hot per-thread data to the cache line, or use per-CPU counters summed on read.', '修法：把每個執行緒常寫的資料對齊到 cache line，或用 per-CPU 計數器，讀的時候再加總。'),
        L('Find it with perf c2c (HITM events) or by a scaling curve that gets worse with more threads.', '用 perf c2c（HITM 事件）找，或看到執行緒越多反而越慢的擴展曲線。')],
      calc: { inputs: [
        { k: 'n', label: L('threads', '執行緒數'), v: 8, min: 1, max: 1024, step: 1 },
        { k: 'm', label: L('increments per thread (M)', '每執行緒累加次數（百萬）'), v: 10, min: 0.001, max: 100000, step: 0.001 },
        { k: 'loc', label: L('local increment (ns)', '本地累加（ns）'), v: 1, min: 0.1, max: 1000, step: 0.1 },
        { k: 'xfer', label: L('line transfer (ns)', 'line 搬移（ns）'), v: 80, min: 1, max: 10000, step: 1 }],
        out: (v) => {
          const shared = v.n * v.m * 1e6 * v.xfer / 1e6;
          const padded = v.m * 1e6 * v.loc / 1e6;
          return [[L('same cache line (serialised)', '同一條 cache line（被序列化）'), `${shared.toFixed(1)} ms`, 'bad'], [L('padded, per-thread lines', '填充後各自一條 line'), `${padded.toFixed(1)} ms`, 'ok'], [L('slowdown', '變慢倍數'), `${(shared / padded).toFixed(0)} ×`]];
        } },
      code: `struct stats {
    _Alignas(64) atomic_ulong rx;   /* each counter on its own line */
    _Alignas(64) atomic_ulong tx;
};
/* Linux: ____cacheline_aligned_in_smp, or DEFINE_PER_CPU(u64, rx) */`,
      followups: [L('Your multi-threaded counter gets slower with more cores. Walk me through how you find out why.', '多執行緒計數器核心越多越慢，帶我走一遍你怎麼查原因。')] }),
    xcard({ cat: 'concur', title: L('Lock-free SPSC ring buffer', 'Lock-free 單生產者單消費者環形緩衝'),
      points: [
        L('One producer, one consumer: each index is written by exactly one side, so no CAS is needed, only acquire/release.', '單一生產者與單一消費者：每個索引只有一方寫，所以不需要 CAS，只需要 acquire/release。'),
        L('Free-running unsigned indices with a power-of-two size: full is head − tail == N, wrap-around is free.', '用持續遞增的無號索引加 2 的次方大小：滿是 head − tail == N，溢位繞回自然正確。'),
        L('Release on publish pairs with acquire on observe: the consumer is guaranteed to see the data written before head moved.', '發佈時用 release，觀察時用 acquire 配對：消費者保證看得到 head 移動前寫入的資料。'),
        L('For device rings use dma_wmb() before the ownership bit and writel() for the doorbell; MPMC needs per-slot sequence numbers.', '裝置的 DMA 環要在 ownership 位元前加 dma_wmb()，門鈴用 writel()；多生產多消費需要每個 slot 的序號。')],
      code: `#define N 1024                        /* power of two */
struct ring {
    _Alignas(64) atomic_size_t head;  /* written by producer only */
    _Alignas(64) atomic_size_t tail;  /* written by consumer only */
    uint32_t buf[N];
};

bool push(struct ring *r, uint32_t v)
{
    size_t h = atomic_load_explicit(&r->head, memory_order_relaxed);
    size_t t = atomic_load_explicit(&r->tail, memory_order_acquire);
    if (h - t == N)
        return false;                                  /* full */
    r->buf[h & (N - 1)] = v;
    atomic_store_explicit(&r->head, h + 1, memory_order_release);
    return true;
}

bool pop(struct ring *r, uint32_t *v)
{
    size_t t = atomic_load_explicit(&r->tail, memory_order_relaxed);
    size_t h = atomic_load_explicit(&r->head, memory_order_acquire);
    if (h == t)
        return false;                                  /* empty */
    *v = r->buf[t & (N - 1)];
    atomic_store_explicit(&r->tail, t + 1, memory_order_release);
    return true;
}`,
      followups: [L('What breaks if head is stored with memory_order_relaxed?', '如果 head 用 memory_order_relaxed 寫入，會壞在哪裡？'), L('The producer is an ISR on a Cortex-M4. What do you still need?', '生產者是 Cortex-M4 的 ISR，還需要什麼？')], tryIt: { staff: 'rb' } }),
    xcard({ cat: 'concur', title: L('volatile vs atomic vs barrier: what each guarantees', 'volatile、atomic、屏障各自保證什麼'),
      points: [L('Interviewers love this mix-up. Name the exact guarantee and what it does not cover.', '面試官很愛考這個混淆點。說出它確切保證什麼、以及不保證什麼。')],
      table: [[L('Tool', '工具'), L('Guarantees', '保證'), L('Does NOT guarantee', '不保證'), L('Use for', '用途')],
        ['volatile', tr('every access is emitted, in order with other volatile accesses', '每次存取都會發生，且與其他 volatile 存取保持順序'), tr('atomic ++, CPU ordering, DMA coherence', 'atomic ++、CPU 間順序、DMA 一致性'), tr('MMIO; flag set by an ISR on one core', 'MMIO；單核上 ISR 設定的旗標')],
        [tr('compiler barrier', '編譯器屏障'), tr('compiler keeps memory accesses on their side', '編譯器不會把記憶體存取移過它'), tr('CPU reordering', 'CPU 重排'), tr('IRQ-off sections on one core', '單核的關中斷區段')],
        [tr('atomic RMW', 'atomic 讀改寫'), tr('indivisible read-modify-write', '不可分割的讀-改-寫'), tr('ordering, unless memory_order says so', '順序（除非指定 memory_order）'), tr('counters, refcounts, flags', '計數器、參考計數、旗標')],
        ['acquire / release', tr('one-way ordering, cheaper than a full fence', '單向順序，比完整屏障便宜'), tr('Store → Load ordering (SB test)', 'Store → Load 順序（SB 測試）'), tr('publish / consume, locks', '發佈 / 消費、鎖')],
        ['smp_mb / dmb ish / mfence', tr('full ordering between CPUs', 'CPU 之間的完整順序'), tr('ordering against devices on every arch', '在所有架構上對裝置的順序'), tr('lock-free algorithms', 'lock-free 演算法')],
        ['mb / wmb / dma_wmb', tr('ordering against devices (descriptors, doorbells)', '對裝置的順序（描述符、門鈴）'), tr('atomicity', '原子性'), tr('driver DMA rings', '驅動的 DMA 環')],
        [tr('disable IRQs', '關中斷'), tr('atomicity on a single core', '單核上的原子性'), tr('anything on SMP', 'SMP 上什麼都不保證'), tr('short RTOS critical sections', 'RTOS 短臨界區')]],
      followups: [L('Is volatile enough for a flag shared between two threads on a dual-core MCU?', '雙核 MCU 上兩個執行緒共用的旗標，用 volatile 夠嗎？')] }),
    /* ---------------- computer architecture ---------------- */
    xcard({ cat: 'arch', title: L('Pipelines, hazards and CPI', '管線、hazard 與 CPI'),
      points: [
        L('Iron law: time = instructions × CPI × cycle time. Every trick trades one term against another.', '效能鐵律：時間 = 指令數 × CPI × 週期時間。每種技巧都是在這三項之間取捨。'),
        L('Data hazards (RAW) are fixed by forwarding; a load followed by a dependent use still costs a stall (load-use).', '資料 hazard（RAW）用 forwarding 解決；load 之後馬上使用其結果仍要停一拍（load-use）。'),
        L('Control hazards: branches resolve late, so the core predicts; a mispredict flushes ~10–20 cycles on deep pipelines.', '控制 hazard：分支結果出來得晚，所以核心要預測；預測錯誤在深管線上要清掉約 10–20 個週期。'),
        L('Structural hazards: two instructions need the same unit (single memory port, one divider).', '結構 hazard：兩條指令同時要用同一個單元（單一記憶體埠、一個除法器）。')],
      calc: { inputs: [
        { k: 'ld', label: L('loads (% of instr.)', 'load 佔指令（%）'), v: 25, min: 0, max: 100, step: 0.1 },
        { k: 'lu', label: L('load-use (% of loads)', 'load-use（佔 load %）'), v: 30, min: 0, max: 100, step: 0.1 },
        { k: 'br', label: L('branches (% of instr.)', '分支佔指令（%）'), v: 20, min: 0, max: 100, step: 0.1 },
        { k: 'mp', label: L('mispredict rate (%)', '預測錯誤率（%）'), v: 5, min: 0, max: 100, step: 0.1 },
        { k: 'pen', label: L('mispredict penalty (cycles)', '預測錯誤代價（週期）'), v: 15, min: 0, max: 100, step: 1 },
        { k: 'ghz', label: L('clock (GHz)', '時脈（GHz）'), v: 2, min: 0.001, max: 10, step: 0.001 }],
        out: (v) => {
          const lus = v.ld / 100 * v.lu / 100, brs = v.br / 100 * v.mp / 100 * v.pen;
          const cpi = 1 + lus + brs;
          return [[L('CPI', 'CPI'), cpi.toFixed(3), cpi > 1.5 ? 'warn' : 'ok'], [L('IPC', 'IPC'), (1 / cpi).toFixed(3)],
            [L('stalls from branches', '分支造成的停頓佔比'), `${(brs / Math.max(1e-9, cpi - 1) * 100).toFixed(0)} %`],
            [L('time for 10⁹ instructions', '執行 10⁹ 條指令時間'), `${(cpi / v.ghz * 1000).toFixed(1)} ms`]];
        } },
      followups: [L('Why can a deeper pipeline raise the clock but lower performance?', '為什麼更深的管線能提高時脈卻可能降低效能？'), L('Reorder this code to remove a load-use stall.', '重排這段程式碼來消除 load-use 停頓。')] }),
    xcard({ cat: 'arch', title: L('Branch prediction and branchless code', '分支預測與無分支寫法'),
      points: [
        L('Dynamic predictors: 2-bit saturating counters indexed by PC and global history (gshare, TAGE); BTB predicts the target, RAS the return address.', '動態預測器：以 PC 和全域歷史索引的 2-bit 飽和計數器（gshare、TAGE）；BTB 預測目標位址，RAS 預測返回位址。'),
        L('Random data → ~50% mispredicts; sorting the same data makes the branch predictable (the famous sorted-array speedup).', '隨機資料 → 約 50% 預測錯誤；同樣的資料排序後分支變得可預測（經典的排序陣列加速）。'),
        L('Branchless code (CMOV / CSEL, masks) removes the mispredict but always pays both paths: use it for unpredictable, cheap branches.', '無分支寫法（CMOV / CSEL、遮罩）消除預測錯誤，但兩條路都要付出成本：適合難預測又便宜的分支。'),
        L('Security link: Spectre v1 trains the predictor to speculatively read out of bounds.', '安全相關：Spectre v1 就是訓練預測器去推測性地越界讀取。')],
      code: `/* branchy: unpredictable for random data */
if (x >= 128)
    sum += x;

/* branchless: compiles to CMOV / CSEL */
sum += (x >= 128) ? x : 0;

/* mask trick */
int m = -(x >= 128);          /* all ones if true, 0 otherwise */
sum += x & m;

/* hint the common path (Linux likely / unlikely) */
if (__builtin_expect(err != 0, 0))
    handle_error();`,
      followups: [L('How would you measure mispredicts on Linux?', '在 Linux 上怎麼量預測錯誤次數？'), L('Why is a switch with 200 cases sometimes faster as a table of function pointers?', '為什麼 200 個 case 的 switch 有時改成函式指標表比較快？')] }),
    xcard({ cat: 'arch', title: L('Out-of-order, superscalar and speculation', '亂序執行、超純量與推測執行'),
      points: [
        L('Register renaming removes false dependencies (WAR, WAW); reservation stations issue instructions when operands are ready.', '暫存器重新命名消除假相依（WAR、WAW）；reservation station 在運算元就緒時發出指令。'),
        L('The reorder buffer retires in program order, which gives precise exceptions and lets the core throw away wrong-path work.', 'Reorder buffer 依程式順序退役，提供精確例外，並能丟掉錯誤路徑的工作。'),
        L('The store buffer lets stores retire before they reach the cache: this is exactly why x86 allows Store → Load reordering.', 'Store buffer 讓寫入在進快取前就能退役：這正是 x86 允許 Store → Load 重排的原因。'),
        L('In-order cores (Cortex-M, A55) stall on a cache miss; OoO cores (A7x, x86) overlap many misses (memory-level parallelism).', '循序核心（Cortex-M、A55）遇到 cache miss 就停；亂序核心（A7x、x86）能同時處理多個 miss（記憶體層級平行）。'),
        L('Meltdown / Spectre: squashed speculative work still leaves cache footprints that a timing side channel can read.', 'Meltdown / Spectre：被丟棄的推測執行仍會在快取留下痕跡，時間旁通道可以讀出來。')],
      followups: [L('Why does an OoO core still need memory barriers if it retires in order?', '亂序核心既然依序退役，為什麼還需要記憶體屏障？'), L('What limits how many instructions a core can keep in flight?', '什麼限制了核心能同時處理多少條指令？')] }),
    xcard({ cat: 'arch', title: L('Cache organisation: tag / index / offset', '快取組織：tag / index / offset'),
      points: [
        L('sets = size / (line × ways); offset bits = log2(line), index bits = log2(sets), tag = the rest.', 'set 數 = 容量 / (line × way 數)；offset 位元 = log2(line)，index 位元 = log2(set 數)，其餘是 tag。'),
        L('Direct-mapped is fast but conflict-prone; higher associativity reduces conflict misses at the cost of power and latency.', '直接映射快但容易衝突；提高 associativity 減少衝突 miss，代價是功耗與延遲。'),
        L('The 3 Cs: compulsory, capacity, conflict (+ coherence misses on multi-core).', '3C：強制（compulsory）、容量（capacity）、衝突（conflict）miss（多核還有一致性 miss）。'),
        L('Write-back + write-allocate is typical for CPUs; write-through suits small MCU caches and simplifies coherence.', 'CPU 通常用 write-back + write-allocate；write-through 適合小型 MCU 快取，一致性也較簡單。')],
      calc: { inputs: [
        { k: 'kb', label: L('cache size (KB)', '快取容量（KB）'), v: 32, min: 1, max: 1048576, step: 1 },
        { k: 'line', label: L('line size (B)', 'line 大小（B）'), v: 64, min: 4, max: 1024, step: 1 },
        { k: 'ways', label: L('ways', 'way 數'), v: 8, min: 1, max: 64, step: 1 },
        { k: 'abits', label: L('address bits', '位址位元數'), v: 48, min: 16, max: 52, step: 1 },
        { k: 'addr', label: L('address (decimal)', '位址（十進位）'), v: 305419896, min: 0, max: 4503599627370495, step: 1 }],
        out: (v) => {
          const p2 = (x) => x > 0 && Number.isInteger(Math.log2(x));
          const sets = v.kb * 1024 / (v.line * v.ways);
          if (!p2(v.line) || !p2(sets)) return [[L('error', '錯誤'), tr('line size and set count must be powers of two', 'line 大小與 set 數必須是 2 的次方'), 'bad']];
          const ob = Math.log2(v.line), ib = Math.log2(sets), tb = v.abits - ob - ib;
          const a = Math.floor(v.addr), hx = (n) => '0x' + n.toString(16).toUpperCase();
          return [[L('sets', 'set 數'), String(sets)], [L('tag | index | offset bits', 'tag | index | offset 位元'), `${tb} | ${ib} | ${ob}`],
            [L('address', '位址'), hx(a)], [L('offset', 'offset'), hx(a % v.line)], [L('set index', 'set index'), String(Math.floor(a / v.line) % sets)],
            [L('tag', 'tag'), hx(Math.floor(a / (v.line * sets)))],
            [L('same-set stride (conflict risk)', '映射到同一 set 的間距（衝突風險）'), fmtBytes(v.line * sets)]];
        } },
      followups: [L('Two arrays exactly 4 KB apart thrash a 32 KB 8-way cache. Why, and how do you fix it?', '兩個剛好相距 4 KB 的陣列讓 32 KB 8-way 快取一直互相踢出，為什麼？怎麼修？'), L('Why is the L1 often VIPT, and what limits its size?', '為什麼 L1 常是 VIPT？它的容量受什麼限制？')] }),
    xcard({ cat: 'arch', title: L('Memory hierarchy & AMAT', '記憶體階層與 AMAT'),
      points: [
        L('AMAT = hit time + miss rate × miss penalty, applied level by level.', 'AMAT = 命中時間 + miss 率 × miss 代價，逐層套用。'),
        L('A small change in L1 miss rate matters more than a faster DRAM because every access pays it.', 'L1 miss 率的小變化比 DRAM 變快更重要，因為每次存取都要付。'),
        L('Local miss rate = misses at this level / accesses to this level; global = misses / CPU accesses.', '區域 miss 率 = 本層 miss / 本層存取；全域 miss 率 = miss / CPU 總存取。')],
      calc: { inputs: [
        { k: 'h1', label: L('L1 hit (cycles)', 'L1 命中（週期）'), v: 4, min: 1, max: 100, step: 1 },
        { k: 'm1', label: L('L1 miss (%)', 'L1 miss（%）'), v: 5, min: 0, max: 100, step: 0.1 },
        { k: 'h2', label: L('L2 hit (cycles)', 'L2 命中（週期）'), v: 14, min: 1, max: 200, step: 1 },
        { k: 'm2', label: L('L2 local miss (%)', 'L2 區域 miss（%）'), v: 20, min: 0, max: 100, step: 0.1 },
        { k: 'h3', label: L('L3 hit (cycles)', 'L3 命中（週期）'), v: 40, min: 1, max: 500, step: 1 },
        { k: 'm3', label: L('L3 local miss (%)', 'L3 區域 miss（%）'), v: 30, min: 0, max: 100, step: 0.1 },
        { k: 'mem', label: L('DRAM (cycles)', 'DRAM（週期）'), v: 250, min: 1, max: 5000, step: 1 },
        { k: 'ghz', label: L('clock (GHz)', '時脈（GHz）'), v: 3, min: 0.001, max: 10, step: 0.001 }],
        out: (v) => {
          const m1 = v.m1 / 100, m2 = v.m2 / 100, m3 = v.m3 / 100;
          const amat = v.h1 + m1 * (v.h2 + m2 * (v.h3 + m3 * v.mem));
          const dram = m1 * m2 * m3 * v.mem;
          return [[L('AMAT', 'AMAT'), `${amat.toFixed(2)} ${tr('cycles', '週期')} = ${(amat / v.ghz).toFixed(2)} ns`],
            [L('global DRAM access rate', '全域 DRAM 存取率'), `${(m1 * m2 * m3 * 100).toFixed(3)} %`],
            [L('share of AMAT from DRAM', 'AMAT 中 DRAM 佔比'), `${(dram / amat * 100).toFixed(0)} %`, dram / amat > 0.3 ? 'warn' : 'ok']];
        } },
      followups: [L('Is it better to halve the L1 miss rate or halve DRAM latency? Use the calculator.', '把 L1 miss 率減半，還是把 DRAM 延遲減半比較好？用試算機算。')] }),
    xcard({ cat: 'arch', title: L('TLB, page walks and huge pages', 'TLB、page walk 與 huge page'),
      points: [
        L('A TLB miss on x86-64 / ARMv8 walks up to 4 levels of page tables (5 with LA57): up to 4 extra memory accesses, partly cached in page-walk caches.', 'x86-64 / ARMv8 的 TLB miss 要走最多 4 層頁表（LA57 是 5 層）：最多多 4 次記憶體存取，部分由 page-walk cache 快取。'),
        L('TLB reach = entries × page size. Huge pages (2 MB / 1 GB) multiply the reach by 512× / 262144×.', 'TLB reach = 項目數 × 頁大小。Huge page（2 MB / 1 GB）讓 reach 變成 512 倍 / 262144 倍。'),
        L('Context switches flush or tag (ASID / PCID) the TLB; munmap and permission changes need TLB shootdown IPIs on SMP.', '上下文切換會清空 TLB 或用標籤（ASID / PCID）區分；munmap 與權限變更在 SMP 上需要 TLB shootdown IPI。'),
        L('Devices have their own TLB too: the IOMMU IOTLB (ATS on PCIe).', '裝置也有自己的 TLB：IOMMU 的 IOTLB（PCIe 的 ATS）。')],
      calc: { inputs: [
        { k: 'e', label: L('L2 TLB entries', 'L2 TLB 項目數'), v: 1536, min: 1, max: 100000, step: 1 },
        { k: 'pg', label: L('page size (KB)', '頁大小（KB）'), v: 4, min: 1, max: 1048576, step: 1 },
        { k: 'hp', label: L('huge page (MB)', 'huge page（MB）'), v: 2, min: 1, max: 1024, step: 1 },
        { k: 'ws', label: L('working set (MB)', '工作集（MB）'), v: 512, min: 0.001, max: 1e7, step: 0.001 }],
        out: (v) => {
          const r = v.e * v.pg * 1024, rh = v.e * v.hp * 1048576, ws = v.ws * 1048576;
          return [[L('reach, base pages', 'reach（一般頁）'), fmtBytes(r)], [L('coverage, base pages', '涵蓋率（一般頁）'), `${Math.min(100, r / ws * 100).toFixed(1)} %`, r >= ws ? 'ok' : 'bad'],
            [L('reach, huge pages', 'reach（huge page）'), fmtBytes(rh)], [L('coverage, huge pages', '涵蓋率（huge page）'), `${Math.min(100, rh / ws * 100).toFixed(1)} %`, rh >= ws ? 'ok' : 'warn']];
        } },
      followups: [L('A database gets 15% faster with huge pages. Explain why with numbers.', '資料庫開 huge page 快了 15%，用數字解釋為什麼。')] }),
    xcard({ cat: 'arch', title: L('Locality: loop order, stride and blocking', '區域性：迴圈順序、stride 與分塊'),
      points: [
        L('C arrays are row-major: the inner loop must walk the last index to use every byte of each fetched line.', 'C 陣列是 row-major：內層迴圈必須走最後一個索引，才能用到每條載入 line 的所有 bytes。'),
        L('Hardware prefetchers detect constant strides, not pointer chasing: linked lists and trees are cache-hostile.', '硬體預取器能偵測固定 stride，但跟不上指標追逐：鏈結串列與樹對快取不友善。'),
        L('Blocking / tiling keeps a working tile in cache (matrix multiply, image filters).', '分塊（blocking / tiling）讓工作區塊留在快取裡（矩陣乘法、影像濾波）。'),
        L('Struct-of-arrays beats array-of-structs when a loop touches only one field (and is SIMD-friendly).', '迴圈只用到一個欄位時，struct-of-arrays 比 array-of-structs 好（也利於 SIMD）。')],
      code: `/* row-major: inner loop walks j, stride 4 B */
for (i = 0; i < N; i++)
    for (j = 0; j < N; j++)
        sum += a[i][j];      /* one miss per 64 B line (16 ints) */

/* column order: stride N * 4 B */
for (j = 0; j < N; j++)
    for (i = 0; i < N; i++)
        sum += a[i][j];      /* a miss on almost every access */`,
      followups: [L('Estimate the miss count of both loops for N = 4096.', '估算 N = 4096 時兩個迴圈各有多少次 miss。'), L('Why can a binary search on a sorted array beat a hash table for small sizes?', '為什麼資料量小時，排序陣列的二分搜尋可能比雜湊表快？')] }),
    xcard({ cat: 'arch', title: L('Cache coherence: MESI and DMA', '快取一致性：MESI 與 DMA'),
      points: [
        L('Snooping (broadcast) works for a few cores; directories scale to many cores and sockets. Variants: MOESI (AMD, ARM), MESIF (Intel).', 'Snooping（廣播）適合少數核心；目錄式可擴展到很多核心與多插槽。變體：MOESI（AMD、ARM）、MESIF（Intel）。'),
        L('A write to a Shared line must invalidate all other copies first: this is the cost behind false sharing and contended locks.', '寫入 Shared 狀態的 line 前必須先讓其他副本失效：這就是 false sharing 與鎖競爭的成本。'),
        L('Non-coherent DMA (many embedded SoCs): clean the cache before the device reads (TX), invalidate before the CPU reads (RX).', '不具一致性的 DMA（很多嵌入式 SoC）：裝置讀之前要 clean 快取（TX），CPU 讀之前要 invalidate（RX）。'),
        L('Coherent interconnects (ACE, CXL.cache, PCIe on x86) snoop for you, but you still need ordering barriers.', '具一致性的互連（ACE、CXL.cache、x86 上的 PCIe）會替你 snoop，但仍然需要順序屏障。')],
      table: [[L('State', '狀態'), L('Meaning', '意義'), L('On local write', '本地寫入時')],
        ['M  Modified', tr('only copy, dirty', '唯一副本，已修改'), tr('write directly', '直接寫')],
        ['E  Exclusive', tr('only copy, clean', '唯一副本，未修改'), tr('silent upgrade to M, no bus traffic', '靜默升級成 M，不需匯流排流量')],
        ['S  Shared', tr('possibly several clean copies', '可能有多個未修改副本'), tr('invalidate others, then M', '先讓其他副本失效，再變 M')],
        ['I  Invalid', tr('not present', '不在快取中'), tr('read-for-ownership, then M', '發出 read-for-ownership，再變 M')]],
      followups: [L('Walk through MESI states when two cores increment the same counter.', '兩顆核心累加同一個計數器時，逐步說明 MESI 狀態變化。')], tryIt: { coh: 'rx' } }),

    /* ---------------- bus protocols in practice ---------------- */
    xcard({ cat: 'bus', title: L('I2C: pull-ups, clock stretching and bus recovery', 'I2C：上拉電阻、clock stretching 與匯流排救援'),
      points: [
        L('Open-drain, wired-AND: any device can pull low, the resistor pulls high. Rise time t_r ≈ 0.8473 × Rp × Cb limits speed.', 'Open-drain、wired-AND：任何裝置都能拉低，電阻負責拉高。上升時間 t_r ≈ 0.8473 × Rp × Cb 限制了速度。'),
        L('Frame: START, 7-bit address + R/W, ACK, data bytes each ACKed, STOP. A register read is write(reg) + repeated START + read.', '訊框：START、7-bit 位址 + R/W、ACK、每個資料 byte 都要 ACK、STOP。讀暫存器是 write(reg) + repeated START + read。'),
        L('Common NAK causes: 8-bit vs 7-bit address confusion, device busy (EEPROM write cycle ~5 ms), device unpowered or held in reset.', '常見 NAK 原因：8-bit 與 7-bit 位址搞混、裝置忙碌（EEPROM 寫入週期約 5 ms）、裝置沒電或卡在 reset。'),
        L('A slave reset mid-transfer can hold SDA low forever: clock SCL up to 9 times, then generate a STOP.', 'slave 在傳輸途中被 reset 可能永遠拉住 SDA：送最多 9 個 SCL 脈衝，再產生 STOP。')],
      calc: { inputs: [
        { k: 'vdd', label: L('VDD (V)', 'VDD（V）'), v: 3.3, min: 1, max: 5.5, step: 0.1 },
        { k: 'cb', label: L('bus capacitance (pF)', '匯流排電容（pF）'), v: 200, min: 10, max: 4000, step: 1 },
        { k: 'khz', label: L('speed (kHz)', '速度（kHz）'), v: 400, min: 10, max: 1000, step: 1 }],
        out: (v) => {
          const trMax = v.khz <= 100 ? 1000 : v.khz <= 400 ? 300 : 120;
          const iol = v.khz > 400 ? 20 : 3;
          const cbMax = v.khz > 400 ? 550 : 400;
          const rmin = (v.vdd - 0.4) / iol, rmax = trMax / (0.8473 * v.cb);
          const ok = rmin <= rmax;
          return [[L('max rise time', '最大上升時間'), `${trMax} ns`], [L('Rp min (sink current limit)', 'Rp 最小值（灌電流限制）'), `${(rmin * 1000).toFixed(0)} Ω`],
            [L('Rp max (rise time limit)', 'Rp 最大值（上升時間限制）'), `${(rmax * 1000).toFixed(0)} Ω`, ok ? 'ok' : 'bad'],
            [L('verdict', '判斷'), !ok ? tr('impossible: cut capacitance, slow down or add a buffer', '無解：降低電容、降速或加緩衝器') : v.cb > cbMax ? tr(`works, but exceeds ${cbMax} pF spec`, `可用，但超過規格 ${cbMax} pF`) : tr('pick a value between min and max', '在最小與最大值之間挑一個'), !ok || v.cb > cbMax ? 'bad' : 'ok']];
        } },
      code: `/* Recover a slave that holds SDA low */
gpio_set_open_drain(SCL); gpio_set_input(SDA);
for (int i = 0; i < 9 && !gpio_read(SDA); i++) {
    gpio_write(SCL, 0); delay_us(5);
    gpio_write(SCL, 1); delay_us(5);   /* slave shifts out its pending bit */
}
gpio_set_open_drain(SDA);              /* STOP: SDA low -> high, SCL high */
gpio_write(SDA, 0); delay_us(5);
gpio_write(SCL, 1); delay_us(5);
gpio_write(SDA, 1); delay_us(5);
i2c_controller_reinit();`,
      followups: [L('Your 400 kHz bus works on the bench but fails with a 1 m cable. Why?', '你的 400 kHz 匯流排在桌上正常，接上 1 m 線就失敗，為什麼？')], tryIt: { tier: 'mcu', iface: 'i2c', fault: 'i2cLockup' } }),
    xcard({ cat: 'bus', title: L('SPI: modes, timing budget and max clock', 'SPI：模式、時序預算與最高時脈'),
      points: [
        L('Full duplex, no addressing (one CS per device), no ACK: you need CRC or read-back to know a write landed.', '全雙工、沒有定址（每個裝置一條 CS）、沒有 ACK：要靠 CRC 或讀回才知道寫入成功。'),
        L('Mode mismatch shows up as data shifted by one bit or every byte off by a factor of two.', '模式不一致的症狀是資料錯一位元，或每個 byte 剛好差兩倍。'),
        L('Reads are limited by round trip: clock goes out, data comes back, within half a period. Long traces, isolators and level shifters cap the read clock.', '讀取受來回延遲限制：時脈出去、資料回來都要在半個週期內完成。長走線、隔離器與電平轉換器都會壓低讀取時脈。'),
        L('Fixes: delayed (late) sampling in the controller, lower read clock than write clock, or source-synchronous return clock (QSPI DQS).', '解法：控制器延後取樣、讀取時脈低於寫入時脈，或用源同步回傳時脈（QSPI DQS）。')],
      table: [[L('Mode', '模式'), 'CPOL', 'CPHA', L('Idle clock', '閒置時脈'), L('Sample on', '取樣邊緣')],
        ['0', '0', '0', tr('low', '低'), tr('rising (1st edge)', '上升緣（第 1 個邊緣）')],
        ['1', '0', '1', tr('low', '低'), tr('falling (2nd edge)', '下降緣（第 2 個邊緣）')],
        ['2', '1', '0', tr('high', '高'), tr('falling (1st edge)', '下降緣（第 1 個邊緣）')],
        ['3', '1', '1', tr('high', '高'), tr('rising (2nd edge)', '上升緣（第 2 個邊緣）')]],
      calc: { inputs: [
        { k: 'cm', label: L('trace length (cm)', '走線長度（cm）'), v: 15, min: 0, max: 10000, step: 0.1 },
        { k: 'pd', label: L('propagation (ns/cm)', '傳播延遲（ns/cm）'), v: 0.07, min: 0.01, max: 1, step: 0.01 },
        { k: 'buf', label: L('buffer/isolator each way (ns)', '每方向緩衝/隔離器（ns）'), v: 0, min: 0, max: 1000, step: 0.1 },
        { k: 'tco', label: L('device clock-to-out (ns)', '裝置 clock-to-out（ns）'), v: 8, min: 0, max: 1000, step: 0.1 },
        { k: 'tsu', label: L('controller setup (ns)', '控制器 setup（ns）'), v: 5, min: 0, max: 1000, step: 0.1 }],
        out: (v) => {
          const half = 2 * (v.cm * v.pd + v.buf) + v.tco + v.tsu;
          if (half <= 0) return [[L('round-trip budget', '來回時間預算'), '0 ns'], [L('max read clock', '最高讀取時脈'), tr('no timing limit (all delays are 0)', '沒有時序限制（所有延遲為 0）'), 'warn']];
          return [[L('round-trip budget', '來回時間預算'), `${half.toFixed(1)} ns`], [L('max read clock (normal sampling)', '最高讀取時脈（一般取樣）'), `${(1000 / (2 * half)).toFixed(1)} MHz`],
            [L('with one-period delayed sampling', '延後一個週期取樣'), `${(1000 / half).toFixed(1)} MHz`]];
        } },
      followups: [L('A 50 MHz SPI flash reads garbage through a digital isolator but writes fine. Explain and fix.', '50 MHz SPI flash 經過數位隔離器後讀到亂碼，寫入卻正常，解釋並修正。')], tryIt: { la: 'mismatch' } }),
    xcard({ cat: 'bus', title: L('UART: baud error, framing and flow control', 'UART：鮑率誤差、framing 與流量控制'),
      points: [
        L('8N1 = start + 8 data + stop = 10 bits per byte. The receiver resyncs on every start bit, so error accumulates over one frame only.', '8N1 = start + 8 資料 + stop = 每 byte 10 位元。接收端在每個 start bit 重新同步，所以誤差只在一個訊框內累積。'),
        L('16× oversampling with majority vote in mid-bit; keep each side within about ±2% (combined well under ~4%).', '16 倍過取樣、在位元中間多數決；兩邊各自控制在約 ±2% 內（合計遠低於約 4%）。'),
        L('Errors: framing (stop bit is 0: baud mismatch or break), overrun (CPU too slow: use FIFO + DMA), parity.', '錯誤類型：framing（stop bit 為 0：鮑率不符或 break）、overrun（CPU 太慢：用 FIFO + DMA）、parity。'),
        L('Variable-length packets: DMA into a ring + idle-line interrupt; RTS/CTS hardware flow control above ~1 Mbit/s.', '變長封包：DMA 寫進環形緩衝 + idle-line 中斷；約 1 Mbit/s 以上用 RTS/CTS 硬體流控。')],
      calc: { inputs: [
        { k: 'clk', label: L('UART clock (MHz)', 'UART 時脈（MHz）'), v: 16, min: 0.001, max: 1000, step: 0.001 },
        { k: 'baud', label: L('baud rate', '鮑率'), v: 115200, min: 50, max: 20000000, step: 1 },
        { k: 'os', label: L('oversampling', '過取樣倍數'), v: 16, min: 4, max: 16, step: 1 }],
        out: (v) => {
          const ideal = v.clk * 1e6 / (v.os * v.baud);
          const div = Math.max(1, Math.round(ideal));
          const act = v.clk * 1e6 / (v.os * div), err = (act - v.baud) / v.baud * 100;
          const fdiv = Math.max(1, Math.round(ideal * 16) / 16);
          const ferr = (v.clk * 1e6 / (v.os * fdiv) - v.baud) / v.baud * 100;
          const cls = (e) => (Math.abs(e) < 1.5 ? 'ok' : Math.abs(e) < 2.5 ? 'warn' : 'bad');
          return [[L('integer divisor', '整數除數'), String(div)], [L('actual baud', '實際鮑率'), act.toFixed(0)], [L('error', '誤差'), `${err.toFixed(2)} %`, cls(err)],
            [L('with 1/16 fractional divisor', '用 1/16 小數除數'), `${fdiv.toFixed(4)} → ${ferr.toFixed(2)} %`, cls(ferr)],
            [L('time per byte (8N1)', '每 byte 時間（8N1）'), `${(10 / v.baud * 1e6).toFixed(1)} µs`]];
        } },
      followups: [L('115200 baud works but 921600 gives framing errors on the same board. What do you check?', '同一塊板 115200 正常、921600 出現 framing error，你檢查什麼？')] }),
    xcard({ cat: 'bus', title: L('CAN / CAN FD: arbitration, errors, bus load', 'CAN / CAN FD：仲裁、錯誤處理、匯流排負載'),
      points: [
        L('Dominant 0 overrides recessive 1 (wired-AND). Arbitration is bitwise on the ID: the lowest ID wins without destroying its frame.', '顯性 0 蓋過隱性 1（wired-AND）。仲裁逐位元比較 ID：ID 最小的獲勝，且其訊框不會被破壞。'),
        L('Bit stuffing after 5 equal bits, CRC, ACK slot. TEC > 127 → error passive, TEC > 255 → bus-off; recovery after 128 × 11 recessive bits.', '連續 5 個相同位元後插入填充位元，還有 CRC、ACK slot。TEC > 127 → error passive，TEC > 255 → bus-off；需等 128 × 11 個隱性位元才能恢復。'),
        L('Termination: 120 Ω at both ends → ~60 Ω between CAN_H and CAN_L with power off. Sample point ~75–87.5%.', '終端：兩端各 120 Ω → 斷電時量 CAN_H 與 CAN_L 之間約 60 Ω。取樣點約 75–87.5%。'),
        L('CAN FD: up to 64 data bytes and a faster data phase (bit-rate switch); transceiver delay compensation matters at 5 Mbit/s.', 'CAN FD：最多 64 bytes 資料、資料段可切換更高速率；5 Mbit/s 時收發器延遲補償很重要。')],
      calc: { inputs: [
        { k: 'kbps', label: L('bit rate (kbit/s)', '位元率（kbit/s）'), v: 500, min: 10, max: 1000, step: 1 },
        { k: 'fps', label: L('frames per second', '每秒訊框數'), v: 2000, min: 0, max: 100000, step: 1 },
        { k: 'n', label: L('data bytes (0–8)', '資料 bytes（0–8）'), v: 8, min: 0, max: 8, step: 1 }],
        out: (v) => {
          const n = Math.round(v.n);
          const bits = 47 + 8 * n + Math.floor((34 + 8 * n - 1) / 4);
          const load = v.fps * bits / (v.kbps * 1000) * 100;
          return [[L('worst-case bits per frame (11-bit ID)', '最差情況每訊框位元（11-bit ID）'), String(bits)], [L('frame time', '訊框時間'), `${(bits / v.kbps * 1000).toFixed(0)} µs`],
            [L('bus load', '匯流排負載'), `${load.toFixed(1)} %`, load > 70 ? 'bad' : load > 50 ? 'warn' : 'ok']];
        } },
      followups: [L('One ECU goes bus-off every few minutes. How do you find out whether it is the node or the wiring?', '某個 ECU 每隔幾分鐘就 bus-off，怎麼判斷是節點問題還是線路問題？')], tryIt: { tier: 'edge', iface: 'canlink', fault: 'canBusOff' } }),
    xcard({ cat: 'bus', title: L('"USB device not recognized": enumeration deep-dive', '「無法辨識的 USB 裝置」：列舉流程深度題'),
      points: [L('Know the enumeration sequence by heart; the failing step tells you whether it is electrical, firmware or descriptors.', '把列舉流程背熟；卡在哪一步就能判斷是電氣、韌體還是描述符問題。')],
      steps: [
        [L('Linux logs "device descriptor read/64, error -71". Where do you start?', 'Linux 顯示「device descriptor read/64, error -71」，從哪裡開始？'), L('-71 is EPROTO: the packet-level exchange failed before your descriptors matter. Capture with usbmon + Wireshark (or a hardware analyser) to see which transaction fails.', '-71 是 EPROTO：在描述符內容之前、封包層級的交換就失敗了。用 usbmon + Wireshark（或硬體分析儀）抓出是哪一筆交易失敗。')],
        [L('Walk me through enumeration.', '說明列舉流程。'), L('Attach (D+ pull-up, HS chirp) → bus reset → GET_DESCRIPTOR(Device) on address 0 to learn bMaxPacketSize0 → SET_ADDRESS → GET_DESCRIPTOR(Device, 18 B) → GET_DESCRIPTOR(Config, wTotalLength) → SET_CONFIGURATION → class driver binds.', '接上（D+ 上拉、HS chirp）→ 匯流排 reset → 在位址 0 GET_DESCRIPTOR(Device) 取得 bMaxPacketSize0 → SET_ADDRESS → GET_DESCRIPTOR(Device, 18 B) → GET_DESCRIPTOR(Config, wTotalLength) → SET_CONFIGURATION → class 驅動綁定。')],
        [L('The very first GET_DESCRIPTOR fails.', '第一次 GET_DESCRIPTOR 就失敗。'), L('Electrical/clock: crystal accuracy (FS ±0.25%, HS ±500 ppm), 48 MHz PLL, D+/D− swapped, VBUS sensing, pull-up enabled too early. Firmware: EP0 not answering in time (data stage within 500 ms, SET_ADDRESS within 50 ms).', '電氣/時脈：晶振精度（FS ±0.25%、HS ±500 ppm）、48 MHz PLL、D+/D− 接反、VBUS 偵測、上拉太早啟用。韌體：EP0 沒有及時回應（資料階段 500 ms 內、SET_ADDRESS 50 ms 內）。')],
        [L('Descriptors read fine, but no driver or the wrong driver binds.', '描述符讀得到，但沒有驅動或綁錯驅動。'), L('Check wTotalLength, bNumInterfaces, class/subclass/protocol and string indices with lsusb -v. Windows caches by VID/PID/bcdDevice: bump bcdDevice or remove the cached device.', '用 lsusb -v 檢查 wTotalLength、bNumInterfaces、class/subclass/protocol 與字串索引。Windows 以 VID/PID/bcdDevice 快取：遞增 bcdDevice 或移除快取的裝置。')],
        [L('It works on a desktop but fails behind a hub or on some laptops.', '接桌機正常，經過 hub 或某些筆電就失敗。'), L('Power: 100 mA before configuration, bMaxPower honoured, suspend current limit. Signal integrity at HS (eye diagram), LPM / selective suspend and remote-wakeup handling.', '電源：設定前只能用 100 mA、遵守 bMaxPower、休眠電流上限。HS 訊號完整性（眼圖）、LPM / 選擇性休眠與遠端喚醒處理。')]],
      followups: [L('What changes for USB 3.x SuperSpeed enumeration?', 'USB 3.x SuperSpeed 的列舉有什麼不同？')] }),
    xcard({ cat: 'bus', title: L('PCIe: TLPs, flow control, ordering and efficiency', 'PCIe：TLP、流量控制、順序與效率'),
      points: [
        L('Layers: transaction (TLPs), data link (sequence number, LCRC, ACK/NAK replay), physical (encoding, LTSSM).', '分層：交易層（TLP）、資料鏈結層（序號、LCRC、ACK/NAK 重送）、實體層（編碼、LTSSM）。'),
        L('Memory writes are posted (no completion); reads are non-posted and return completions. Credit-based flow control per type (P / NP / Cpl, header and data).', '記憶體寫入是 posted（沒有 completion）；讀取是 non-posted，會回 completion。依類型（P / NP / Cpl，header 與 data）分別用 credit 做流量控制。'),
        L('Ordering: a read cannot pass earlier posted writes, which is why drivers read back a register to flush writes.', '順序規則：讀取不能超越先前的 posted 寫入，這就是驅動會讀回暫存器來 flush 寫入的原因。'),
        L('Max Payload Size is set to the smallest in the path; small MPS or Max Read Request Size wastes bandwidth on headers.', 'Max Payload Size 取路徑上最小值；MPS 或 Max Read Request Size 太小，頻寬會浪費在 header 上。')],
      calc: { inputs: [
        { k: 'gen', label: L('generation (1–5)', '世代（1–5）'), v: 4, min: 1, max: 5, step: 1 },
        { k: 'lanes', label: L('lanes', 'lane 數'), v: 4, min: 1, max: 32, step: 1 },
        { k: 'mps', label: L('payload per TLP (B)', '每個 TLP payload（B）'), v: 256, min: 4, max: 4096, step: 4 },
        { k: 'hdr', label: L('TLP header (12 or 16 B)', 'TLP header（12 或 16 B）'), v: 16, min: 12, max: 16, step: 4 }],
        out: (v) => {
          const g = Math.round(v.gen);
          const lane = g <= 2 ? 2.5 * g * 0.8 / 8 : 8 * Math.pow(2, g - 3) * 128 / 130 / 8;
          const ovh = (g >= 3 ? 4 : 2) + 2 + v.hdr + 4;
          const eff = v.mps / (v.mps + ovh);
          const raw = lane * v.lanes;
          return [[L('raw link (per direction)', '原始連結（單向）'), `${raw.toFixed(2)} GB/s`], [L('overhead per TLP', '每個 TLP 額外開銷'), `${ovh} B`],
            [L('TLP efficiency', 'TLP 效率'), `${(eff * 100).toFixed(1)} %`, eff < 0.8 ? 'warn' : 'ok'],
            [L('≈ usable (−~5% DLLP ACK/FC)', '≈ 可用頻寬（扣約 5% DLLP ACK/FC）'), `${(raw * eff * 0.95).toFixed(2)} GB/s`]];
        } },
      followups: [L('Why do small random reads over PCIe get far less than the link bandwidth?', '為什麼透過 PCIe 做小量隨機讀取時，遠遠達不到連結頻寬？'), L('What does a correctable AER error tell you?', '可修正的 AER 錯誤代表什麼？')], tryIt: { tier: 'ssd', iface: 'pcie', fault: 'pcieDowntrain' } }),
    xcard({ cat: 'bus', title: L('"An I2C sensor NAKs intermittently"', '「I2C 感測器偶爾 NAK」'),
      points: [L('Classic bring-up deep-dive: measure first, then separate device behaviour, signal integrity and noise, and finish with a robust driver.', '經典的 bring-up 深度題：先量測，再區分裝置行為、訊號完整性與雜訊，最後把驅動寫穩。')],
      steps: [
        [L('What do you do first?', '你先做什麼？'), L('Put a logic analyser or scope on the sensor pins (not the MCU side) and decode which byte is NAKed: address, register or data.', '把邏輯分析儀或示波器接在感測器腳位（不是 MCU 端），解碼看是哪個 byte 被 NAK：位址、暫存器還是資料。')],
        [L('The address byte is NAKed about 1 in 1000 times.', '大約每 1000 次有 1 次位址 byte 被 NAK。'), L('The device is probably busy (internal write cycle, conversion, self-reset) or glitching on power. Check the datasheet busy behaviour; use ACK polling instead of a fixed delay.', '裝置可能正在忙（內部寫入、轉換中、自我 reset）或電源有突波。查資料手冊的忙碌行為；用 ACK polling 取代固定延遲。')],
        [L('The scope shows slow, rounded rising edges.', '示波器看到上升緣又慢又圓。'), L('Rise time is over the 300 ns limit for 400 kHz: pull-up too weak or bus capacitance too high. Lower Rp (use the pull-up calculator), shorten wiring, reduce speed or add an active buffer.', '上升時間超過 400 kHz 的 300 ns 上限：上拉太弱或匯流排電容太大。降低 Rp（用上拉試算機）、縮短走線、降速或加主動緩衝器。')],
        [L('Edges look fine, but NAKs correlate with a motor turning on.', '邊緣正常，但 NAK 跟馬達啟動同時出現。'), L('Ground bounce or coupled noise: check ground return, add series resistors / RC, use the controller glitch filter, route away from the motor and consider a differential bus for long runs.', '地彈或耦合雜訊：檢查回流地、加串聯電阻 / RC、啟用控制器的 glitch filter、走線遠離馬達，長距離考慮差動匯流排。')],
        [L('How do you make the driver robust regardless?', '不論原因，怎麼把驅動寫穩？'), L('Timeouts on every wait, bounded retries, bus recovery (9 clocks + STOP), error counters exposed in logs or sysfs, never an unbounded while (!(SR & TXE)).', '每個等待都有逾時、有限次數重試、匯流排救援（9 個 clock + STOP）、錯誤計數器顯示在 log 或 sysfs，絕不寫沒有上限的 while (!(SR & TXE))。')]],
      followups: [L('How would you prove the fix worked?', '你怎麼證明修好了？')], tryIt: { la: 'i2c' } }),
    /* ---------------- power management ---------------- */
    xcard({ cat: 'power', title: L('Linux suspend / resume, step by step', 'Linux 休眠 / 恢復流程逐步拆解'),
      points: [
        L('System sleep states: s2idle (freeze), S3 suspend-to-RAM (ACPI) / PSCI SYSTEM_SUSPEND (ARM), hibernate (suspend-to-disk).', '系統睡眠狀態：s2idle（freeze）、S3 suspend-to-RAM（ACPI）/ PSCI SYSTEM_SUSPEND（ARM）、hibernate（存到磁碟）。'),
        L('Device callbacks run in phases, children before parents on suspend and the reverse on resume.', '裝置 callback 分階段執行；休眠時先子裝置後父裝置，恢復時順序相反。'),
        L('Debug knobs: /sys/power/pm_test, no_console_suspend, initcall_debug, pm_print_times, rtcwake loops.', '除錯工具：/sys/power/pm_test、no_console_suspend、initcall_debug、pm_print_times、rtcwake 迴圈。')],
      steps: [
        [L('What happens when you write "mem" to /sys/power/state?', '寫「mem」到 /sys/power/state 會發生什麼？'), L('Sync filesystems, freeze user tasks and freezable kernel threads, then call device callbacks: prepare → suspend → suspend_late → suspend_noirq.', '同步檔案系統、凍結使用者行程與可凍結的 kernel thread，接著呼叫裝置 callback：prepare → suspend → suspend_late → suspend_noirq。')],
        [L('Then?', '然後呢？'), L('Disable non-boot CPUs, run syscore_ops, and hand over to the platform (ACPI _PTS + S3, or PSCI). DRAM goes into self-refresh; only wake sources stay powered.', '關掉非開機 CPU、執行 syscore_ops，交給平台（ACPI _PTS + S3，或 PSCI）。DRAM 進入 self-refresh，只有喚醒來源保持供電。')],
        [L('A wake event arrives. Walk me back.', '喚醒事件來了，倒回去說一遍。'), L('Firmware restores the CPU and jumps to the kernel resume vector → CPUs online → resume_noirq → resume_early → resume → complete → thaw tasks.', '韌體恢復 CPU 並跳到 kernel 的 resume 向量 → CPU 上線 → resume_noirq → resume_early → resume → complete → 解凍行程。')],
        [L('Your driver\'s suspend callback, what must it do?', '你的驅動 suspend callback 必須做什麼？'), L('Stop new I/O, drain or cancel in-flight DMA, save hardware state that will be lost, disable the IRQ (or arm it as a wake source), and put the device in its low-power state.', '停止新的 I/O、完成或取消進行中的 DMA、保存會遺失的硬體狀態、關中斷（或設成喚醒來源），然後讓裝置進入低功耗狀態。')]],
      code: `static int mydev_suspend(struct device *dev)
{
    struct mydev *p = dev_get_drvdata(dev);

    mydev_stop_queue(p);                 /* no new requests */
    mydev_wait_dma_idle(p);              /* drain in-flight DMA */
    p->saved_ctrl = readl(p->base + CTRL);
    if (device_may_wakeup(dev))
        enable_irq_wake(p->irq);
    clk_disable_unprepare(p->clk);
    return 0;
}

static DEFINE_SIMPLE_DEV_PM_OPS(mydev_pm_ops, mydev_suspend, mydev_resume);`,
      followups: [L('Why must the resume path re-program registers even if the device "kept power"?', '為什麼裝置「有保持供電」，resume 時仍要重寫暫存器？')], tryIt: { boot: 'x86' } }),
    xcard({ cat: 'power', title: L('Runtime PM and autosuspend', 'Runtime PM 與 autosuspend'),
      points: [
        L('Runtime PM powers a device down while the system is running: usage counter reaches 0 → idle → (after autosuspend delay) runtime_suspend.', 'Runtime PM 在系統運作時關掉閒置裝置：使用計數歸零 → idle →（autosuspend 延遲後）runtime_suspend。'),
        L('Every pm_runtime_get must be balanced by a put on every path, including errors; unbalanced counts keep the device on forever or turn it off mid-use.', '每個 pm_runtime_get 都要在所有路徑（包含錯誤路徑）配一個 put；計數不平衡會讓裝置永遠開著，或在使用中被關掉。'),
        L('Touching registers while runtime-suspended returns 0xFFFFFFFF on PCIe or causes a bus fault on SoCs.', 'runtime suspend 期間存取暫存器，在 PCIe 上會讀到 0xFFFFFFFF，在 SoC 上會造成 bus fault。'),
        L('Choose the autosuspend delay from the break-even time: too short wastes energy on transitions, too long wastes idle power.', 'autosuspend 延遲依損益平衡時間選：太短浪費在切換上，太長浪費在閒置功耗上。')],
      code: `static int mydev_xfer(struct mydev *p, void *buf, size_t len)
{
    int ret = pm_runtime_resume_and_get(p->dev);  /* powers up if needed */
    if (ret < 0)
        return ret;                               /* count already dropped */
    ret = mydev_do_xfer(p, buf, len);
    pm_runtime_mark_last_busy(p->dev);
    pm_runtime_put_autosuspend(p->dev);           /* balanced on all paths */
    return ret;
}`,
      followups: [L('An interrupt arrives while the device is runtime-suspended. What do you do in the handler?', '裝置在 runtime suspend 時來了中斷，handler 裡要怎麼處理？')] }),
    xcard({ cat: 'power', title: L('CPU idle states and break-even time', 'CPU 閒置狀態與損益平衡時間'),
      points: [
        L('Idle states trade power for exit latency: WFI (clock gated) → retention → power collapse (core / cluster off).', '閒置狀態用退出延遲換功耗：WFI（關時脈）→ retention → power collapse（關核心 / 叢集電源）。'),
        L('Each state has a target residency: entering it only saves energy if you sleep longer than the break-even time.', '每個狀態都有目標駐留時間：睡得比損益平衡時間久，進入它才會省電。'),
        L('cpuidle governors (menu, teo) predict the idle length from timers and history; PM QoS limits exit latency for real-time devices.', 'cpuidle governor（menu、teo）依計時器與歷史預測閒置時間；PM QoS 為即時裝置限制退出延遲。'),
        L('DVFS (cpufreq / schedutil, OPP tables) picks frequency and voltage; thermal throttling caps it.', 'DVFS（cpufreq / schedutil、OPP 表）選擇頻率與電壓；thermal throttling 會設上限。')],
      calc: { inputs: [
        { k: 'ps', label: L('shallow state power (mW)', '淺層狀態功耗（mW）'), v: 50, min: 0.001, max: 100000, step: 0.001 },
        { k: 'pd', label: L('deep state power (mW)', '深層狀態功耗（mW）'), v: 2, min: 0, max: 100000, step: 0.001 },
        { k: 'et', label: L('enter + exit energy (µJ)', '進入 + 退出能量（µJ）'), v: 60, min: 0, max: 1e7, step: 0.1 },
        { k: 'lat', label: L('exit latency (µs)', '退出延遲（µs）'), v: 300, min: 0, max: 1e7, step: 1 },
        { k: 'idle', label: L('expected idle (ms)', '預期閒置（ms）'), v: 5, min: 0.001, max: 1e6, step: 0.001 }],
        out: (v) => {
          if (v.ps <= v.pd) return [[L('error', '錯誤'), tr('deep state must use less power', '深層狀態功耗必須較低'), 'bad']];
          const be = v.et / (v.ps - v.pd);            // µJ / mW = ms
          const save = (v.ps - v.pd) * v.idle - v.et; // µJ
          const ok = v.idle > be && v.lat < v.idle * 1000;
          return [[L('break-even residency', '損益平衡駐留時間'), `${be.toFixed(2)} ms`], [L('energy saved this idle', '這次閒置省下能量'), `${save.toFixed(1)} µJ`, save > 0 ? 'ok' : 'bad'],
            [L('verdict', '判斷'), ok ? tr('enter the deep state', '進入深層狀態') : tr('stay shallow', '留在淺層狀態'), ok ? 'ok' : 'warn']];
        } },
      followups: [L('Audio glitches appear after enabling a deeper idle state. Why, and what is the fix?', '開啟更深的閒置狀態後音訊開始斷斷續續，為什麼？怎麼修？')], tryIt: { dvfs: 1 } }),
    xcard({ cat: 'power', title: L('MCU low-power modes and wake-up', 'MCU 低功耗模式與喚醒'),
      points: [
        L('Pick the deepest mode whose wake-up time and retained state still meet the requirement.', '在喚醒時間與保留狀態仍符合需求的前提下，挑最深的模式。'),
        L('Typical leaks in sleep: floating GPIO inputs, pull-ups fighting external drivers, peripherals left clocked, an attached debugger keeping clocks on, LDO quiescent current.', '睡眠時常見漏電：浮接的 GPIO 輸入、上拉跟外部驅動對抗、周邊時脈沒關、接著除錯器讓時脈保持開啟、LDO 靜態電流。'),
        L('Wake sources: RTC alarm, EXTI pin, LPUART / LPTIM, watchdog; re-initialise clocks after deep modes because the PLL is off.', '喚醒來源：RTC 鬧鐘、EXTI 腳位、LPUART / LPTIM、watchdog；深層模式醒來後 PLL 是關的，要重新初始化時脈。')],
      table: [[L('Mode (STM32-style)', '模式（STM32 類）'), L('Typical current', '典型電流'), L('Wake time', '喚醒時間'), L('What is kept', '保留內容')],
        ['Run', '~100 µA/MHz', '-', tr('everything', '全部')],
        ['Sleep (WFI)', tr('~30–50% of run', '約運行的 30–50%'), tr('~cycles', '數個週期'), tr('CPU state, RAM, peripherals', 'CPU 狀態、RAM、周邊')],
        ['Stop / Deep sleep', '~1–10 µA', '~5–50 µs', tr('RAM, registers; clocks off', 'RAM、暫存器；時脈關閉')],
        ['Standby', '~0.2–2 µA', '~50 µs – ms', tr('backup registers, RTC only', '只有備份暫存器與 RTC')],
        ['Shutdown / VBAT', '~10–100 nA', tr('like reset', '如同重開機'), tr('RTC (optional)', 'RTC（可選）')]],
      steps: [
        [L('Sleep current measures 400 µA instead of 5 µA. Where do you start?', '睡眠電流量到 400 µA，而不是 5 µA，從哪裡開始？'), L('Remove the debugger, then measure with a proper low-current meter (shunt + INA, Joulescope / Otii) at a high sample rate to see whether it is constant or bursty.', '先拔掉除錯器，再用適合的小電流量測工具（分流電阻 + INA、Joulescope / Otii）以高取樣率量，看是固定的還是一陣一陣的。')],
        [L('It is a constant 400 µA.', '是固定的 400 µA。'), L('Something is powered or leaking: bisect by putting peripherals into reset one by one, setting every unused GPIO to analog, and lifting external parts (sensor, LDO, level shifter).', '有東西沒關或在漏電：逐一讓周邊進 reset、把所有未使用 GPIO 設成類比模式、拆掉外部元件（感測器、LDO、電平轉換器）來二分。')],
        [L('It is bursty: short 3 mA peaks every 10 ms.', '是一陣一陣的：每 10 ms 有短暫 3 mA 尖峰。'), L('Something wakes the CPU: a SysTick or RTOS tick still running, a timer interrupt, or a noisy EXTI line. Use tickless idle and check the wake-up flag register after each wake.', '有東西在喚醒 CPU：SysTick 或 RTOS tick 還在跑、計時器中斷、或有雜訊的 EXTI 線。改用 tickless idle，每次醒來後檢查喚醒旗標暫存器。')]],
      followups: [L('How do you keep a UART able to receive while in Stop mode?', '在 Stop 模式下怎麼讓 UART 還能接收？')] }),
    xcard({ cat: 'power', title: L('Wakeup sources and "battery drains in suspend"', '喚醒來源與「休眠時電池掉很快」'),
      points: [
        L('Kernel side: device_init_wakeup(), enable_irq_wake(), pm_wakeup_event(); user-visible as wakeup_sources in debugfs.', 'Kernel 端：device_init_wakeup()、enable_irq_wake()、pm_wakeup_event()；在 debugfs 的 wakeup_sources 可看到。'),
        L('A pending wakeup event aborts or immediately ends suspend: one noisy IRQ can keep a phone awake all night.', '有待處理的喚醒事件會中止休眠或立刻醒來：一個有雜訊的中斷就能讓手機整晚醒著。')],
      steps: [
        [L('Users report 20%/night battery drain. What do you collect?', '使用者回報每晚掉 20% 電量，你收集什麼？'), L('Suspend statistics (/sys/power/suspend_stats), wakeup_sources (active_count, wakeup_count, prevent_suspend_time), /sys/power/pm_wakeup_irq and kernel logs with timestamps.', '休眠統計（/sys/power/suspend_stats）、wakeup_sources（active_count、wakeup_count、prevent_suspend_time）、/sys/power/pm_wakeup_irq，以及有時間戳的 kernel log。')],
        [L('One GPIO IRQ wakes the system every 30 seconds.', '某個 GPIO 中斷每 30 秒喚醒一次系統。'), L('Find the device behind it (DT / ACPI mapping). Check whether it is a real event (sensor data ready) or noise: edge vs level config, missing pull, debounce.', '找出它對應的裝置（DT / ACPI 對應）。確認是真的事件（感測器資料就緒）還是雜訊：邊緣/準位設定、少了上拉、去彈跳。')],
        [L('It is a sensor that should be idle in suspend.', '是一個休眠時應該閒置的感測器。'), L('Its driver never put it into low-power mode or left its interrupt armed as a wake source. Fix the suspend callback, disable wake unless the user needs it, and add a regression test for suspend current.', '它的驅動沒讓它進低功耗模式，或讓它的中斷保持為喚醒來源。修正 suspend callback、除非使用者需要否則關掉喚醒，並加入休眠電流的回歸測試。')]],
      followups: [L('What is the difference between a wakeup source and a wake IRQ?', 'wakeup source 和 wake IRQ 有什麼差別？')] }),

    /* ---------------- security ---------------- */
    xcard({ cat: 'security', title: L('Secure boot and the chain of trust', '安全開機與信任鏈'),
      points: [
        L('Root of trust: immutable boot ROM + a public-key hash burned in OTP fuses. Each stage verifies the signature of the next before jumping to it.', '信任根：不可修改的 boot ROM + 燒在 OTP fuse 的公鑰雜湊。每一階段在跳過去之前，先驗證下一階段的簽章。'),
        L('Verified boot refuses to run unsigned code; measured boot hashes every stage into TPM PCRs so a remote party can attest what ran.', 'Verified boot 拒絕執行未簽章的程式；measured boot 把每一階段的雜湊記錄進 TPM PCR，讓遠端可以驗證跑了什麼。'),
        L('Anti-rollback: a monotonic counter (fuses / RPMB) stops an attacker from installing an older, signed but vulnerable image.', 'Anti-rollback：單調遞增計數器（fuse / RPMB）防止攻擊者安裝較舊、有簽章但有漏洞的映像。'),
        L('Beyond the kernel: dm-verity / fs-verity protect the root filesystem; lock JTAG / SWD in production.', 'Kernel 之後：dm-verity / fs-verity 保護根檔案系統；量產時要鎖住 JTAG / SWD。')],
      followups: [L('Where exactly is the signature checked, and what happens if the check itself is glitched?', '簽章到底在哪裡被檢查？如果檢查本身被 glitch 攻擊會怎樣？'), L('How do you rotate a compromised signing key on devices already in the field?', '已出貨的裝置，簽章金鑰外洩時怎麼更換？')], tryIt: { boot: 'x86' } }),
    xcard({ cat: 'security', title: L('TrustZone and TEEs', 'TrustZone 與 TEE'),
      points: [
        L('Cortex-A: two worlds; the secure world (EL3 monitor, OP-TEE / trusted OS at S-EL1) is entered with SMC; memory and peripherals are partitioned by the TZASC / TZPC.', 'Cortex-A：兩個世界；用 SMC 進入安全世界（EL3 monitor、S-EL1 的 OP-TEE / trusted OS）；記憶體與周邊由 TZASC / TZPC 切分。'),
        L('Cortex-M (ARMv8-M): SAU / IDAU mark regions secure; non-secure code calls in only through non-secure-callable veneers (SG instruction).', 'Cortex-M（ARMv8-M）：SAU / IDAU 標記安全區域；非安全程式只能透過 non-secure-callable veneer（SG 指令）呼叫進來。'),
        L('Put keys, crypto, secure storage and attestation in the TEE; keep its attack surface (number of SMC calls, parsers) tiny.', '把金鑰、加解密、安全儲存與認證放進 TEE；讓它的攻擊面（SMC 呼叫數、解析器）盡量小。'),
        L('A TEE does not protect against physical attacks or side channels by itself.', 'TEE 本身不能防物理攻擊或旁通道攻擊。')],
      followups: [L('A secure-world function takes a pointer from the normal world. What must it check?', '安全世界的函式從一般世界拿到一個指標，它必須檢查什麼？')] }),
    xcard({ cat: 'security', title: L('Memory-safety bugs in firmware and drivers', '韌體與驅動的記憶體安全漏洞'),
      points: [
        L('Most firmware CVEs are untrusted length fields: a descriptor, packet or ioctl says "length = 300" and the code copies into a 256-byte buffer.', '大多數韌體 CVE 都是信任了外部長度欄位：描述符、封包或 ioctl 寫「長度 = 300」，程式就複製進 256 bytes 的緩衝。'),
        L('Integer overflow in the check itself (offset + len wraps), signed/unsigned confusion and off-by-one are the usual bypasses.', '檢查本身的整數溢位（offset + len 繞回）、有號/無號混淆、差一錯誤，是最常見的繞過方式。'),
        L('Double fetch (TOCTOU): reading a length from shared or DMA memory twice lets the other side change it between check and use.', 'Double fetch（TOCTOU）：從共享或 DMA 記憶體讀長度兩次，對方可以在檢查與使用之間改掉它。'),
        L('Mitigations: stack canaries, MPU no-execute for RAM, W^X, CFI, bounds-checked helpers, fuzzing (libFuzzer, syzkaller), memory-safe languages (Rust) for parsers.', '緩解：stack canary、用 MPU 讓 RAM 不可執行、W^X、CFI、有邊界檢查的工具函式、fuzzing（libFuzzer、syzkaller）、解析器用記憶體安全語言（Rust）。')],
      code: `/* BAD: len comes from the wire; offset + len can wrap */
if (offset + len > sizeof(buf))
    return -EINVAL;
memcpy(buf + offset, pkt->data, len);

/* GOOD: copy the header once, check without overflow */
struct hdr h;
memcpy(&h, shared, sizeof(h));            /* single fetch */
if (h.offset > sizeof(buf) || h.len > sizeof(buf) - h.offset)
    return -EINVAL;
memcpy(buf + h.offset, shared + sizeof(h), h.len);`,
      followups: [L('Write a libFuzzer harness for a USB descriptor parser.', '為 USB 描述符解析器寫一個 libFuzzer harness。')] }),
    xcard({ cat: 'security', title: L('Side channels and fault injection', '旁通道與故障注入攻擊'),
      points: [
        L('Timing: memcmp returns at the first mismatch, so the response time leaks how many bytes of a MAC or password were correct.', '時間：memcmp 遇到第一個不同就返回，回應時間會洩漏 MAC 或密碼對了幾個 byte。'),
        L('Power / EM analysis (SPA, DPA) recovers keys from current traces; countermeasures are masking, constant-time code and hardware crypto with protections.', '功耗 / 電磁分析（SPA、DPA）可從電流波形還原金鑰；對策是遮罩、常數時間程式與有防護的硬體加密。'),
        L('Voltage / clock glitching skips instructions, e.g. the branch after a signature check. Use redundant checks, non-trivial success values, random delays and glitch detectors.', '電壓 / 時脈 glitch 可以跳過指令，例如簽章檢查後的分支。對策：重複檢查、不容易湊到的成功值、隨機延遲與 glitch 偵測器。')],
      code: `/* constant-time compare: time does not depend on where bytes differ */
int ct_memeq(const uint8_t *a, const uint8_t *b, size_t n)
{
    uint8_t diff = 0;
    for (size_t i = 0; i < n; i++)
        diff |= a[i] ^ b[i];
    return diff == 0;
}

/* glitch-hardened decision: two independent checks, no 0/1 booleans */
#define SECURE_OK 0x5A3C96E1u
if (verify(img) == SECURE_OK && verify_again(img) == SECURE_OK)
    jump_to(img);`,
      followups: [L('Why can the compiler break your constant-time code, and how do you stop it?', '為什麼編譯器可能破壞你的常數時間程式？怎麼防止？')] }),
    xcard({ cat: 'security', title: L('Keys, debug ports and secure firmware updates', '金鑰、除錯埠與安全韌體更新'),
      points: [
        L('Never store private keys in firmware. Devices hold only public keys or keys derived from a hardware unique key (HUK, PUF, secure element).', '絕不在韌體裡放私鑰。裝置只存公鑰，或從硬體唯一金鑰（HUK、PUF、secure element）衍生的金鑰。'),
        L('Update images: sign (ECDSA P-256 / Ed25519) for authenticity, optionally encrypt for confidentiality, include a version for anti-rollback.', '更新映像：簽章（ECDSA P-256 / Ed25519）確保真實性，可選加密確保機密性，並帶版本號防降版。'),
        L('Debug: lock JTAG / SWD (readout protection levels, authenticated debug) before shipping; a forgotten UART console is a common way in.', '除錯：出貨前鎖 JTAG / SWD（讀出保護等級、認證除錯）；忘記關的 UART console 是常見的入侵管道。'),
        L('Plan for key revocation and a signed recovery path before the first device ships.', '在第一台裝置出貨前就規劃好金鑰撤銷與有簽章的救援路徑。')],
      followups: [L('An attacker can read your flash. What can they still not do if the design is right?', '攻擊者能讀出你的 flash。設計正確的話，他還有哪些事做不到？')], tryIt: { boot: 'arm' } }),
    xcard({ cat: 'security', title: L('"A researcher reports a crash in your USB parser"', '「研究人員回報你的 USB 解析器會當機」'),
      points: [L('Security incident follow-up chain: triage, root cause, fix, prevent, disclose.', '資安事件追問鏈：分級、根因、修正、預防、揭露。')],
      steps: [
        [L('You receive a crash report with a malformed descriptor. First step?', '你收到一個含畸形描述符的當機報告，第一步？'), L('Reproduce it in a controlled setup, then assess impact: crash only (DoS) or control of memory (code execution)? Which products and versions ship this parser?', '在受控環境重現，再評估影響：只是當機（DoS）還是能控制記憶體（執行任意程式）？哪些產品和版本有這個解析器？')],
        [L('Root cause is a trusted bLength field.', '根因是信任了 bLength 欄位。'), L('Fix with a bounds check against the remaining buffer, then search the codebase for the same pattern (variant analysis): other descriptor and TLV parsers.', '用「剩餘緩衝長度」做邊界檢查修正，接著在整個程式碼裡找同樣的模式（variant analysis）：其他描述符與 TLV 解析器。')],
        [L('How do you make sure this class of bug does not come back?', '怎麼確保這類 bug 不再出現？'), L('Add a fuzz harness to CI, keep the crashing input as a regression test, use a shared safe parsing helper, and consider rewriting parsers in Rust.', '在 CI 加入 fuzz harness、把會當機的輸入保留為回歸測試、改用共用的安全解析函式，並考慮把解析器改寫成 Rust。')],
        [L('And the process side?', '流程面呢？'), L('Coordinate disclosure with the reporter, request a CVE, ship a signed update with anti-rollback, publish an advisory, and thank the researcher.', '與回報者協調揭露時程、申請 CVE、發佈有簽章且防降版的更新、公告安全通報，並致謝研究人員。')]],
      followups: [L('How do you prioritise this against a feature deadline?', '這件事跟功能時程衝突時，怎麼排優先順序？')] }),
    /* ---------------- networking & virtualization ---------------- */
    xcard({ cat: 'netvirt', title: L('Linux packet receive path and NAPI', 'Linux 封包接收路徑與 NAPI'),
      points: [
        L('NIC DMAs the frame into an RX ring buffer → interrupt → driver masks the IRQ and schedules NAPI → poll() processes up to a budget (64) per call in softirq.', '網卡把訊框 DMA 進 RX 環 → 中斷 → 驅動遮蔽中斷並排程 NAPI → 在 softirq 中 poll() 每次最多處理 budget（64）個。'),
        L('Then GRO merges segments → netif_receive_skb → IP → TCP/UDP → socket queue → wake the reader → copy to user.', '接著 GRO 合併封包 → netif_receive_skb → IP → TCP/UDP → socket 佇列 → 喚醒讀取者 → 複製到使用者空間。'),
        L('Scaling: RSS (hardware queues per CPU), RPS / RFS (software steering), IRQ affinity, interrupt coalescing (ethtool -C).', '擴展：RSS（每顆 CPU 一個硬體佇列）、RPS / RFS（軟體導流）、IRQ affinity、中斷合併（ethtool -C）。'),
        L('Small packets are the hard case: the per-packet budget at 10–100 GbE is only tens of nanoseconds.', '小封包最難：10–100 GbE 下每個封包的預算只有數十奈秒。')],
      calc: { inputs: [
        { k: 'gbps', label: L('link (Gbit/s)', '連結（Gbit/s）'), v: 10, min: 0.001, max: 1600, step: 0.001 },
        { k: 'size', label: L('frame size (B)', '訊框大小（B）'), v: 64, min: 64, max: 9216, step: 1 },
        { k: 'ghz', label: L('CPU clock (GHz)', 'CPU 時脈（GHz）'), v: 3, min: 0.1, max: 10, step: 0.1 },
        { k: 'cores', label: L('cores processing', '處理用核心數'), v: 1, min: 1, max: 1024, step: 1 }],
        out: (v) => {
          const pps = v.gbps * 1e9 / ((v.size + 20) * 8);  // + preamble/SFD 8 B + IFG 12 B
          const ns = 1e9 / pps * v.cores;
          return [[L('packets per second', '每秒封包數'), `${(pps / 1e6).toFixed(2)} Mpps`], [L('time budget per packet per core', '每核心每封包時間預算'), `${ns.toFixed(1)} ns`],
            [L('cycles per packet per core', '每核心每封包週期數'), (ns * v.ghz).toFixed(0), ns * v.ghz < 300 ? 'bad' : ns * v.ghz < 1000 ? 'warn' : 'ok']];
        } },
      followups: [L('Why is the 64-byte case quoted as 14.88 Mpps on 10 GbE?', '為什麼 10 GbE 的 64 bytes 封包常說是 14.88 Mpps？'), L('What does NAPI budget exhaustion look like in /proc/net/softnet_stat?', 'NAPI budget 用完時在 /proc/net/softnet_stat 會看到什麼？')], tryIt: { tier: 'ai', iface: 'swnic' } }),
    xcard({ cat: 'netvirt', title: L('sk_buff, offloads and zero copy', 'sk_buff、硬體卸載與零拷貝'),
      points: [
        L('sk_buff: head / data / tail / end pointers; skb_push / skb_pull move data for headers without copying; clones share data, frags hold page fragments.', 'sk_buff：head / data / tail / end 指標；skb_push / skb_pull 移動 data 來加減 header，不用複製；clone 共用資料，frags 放分頁片段。'),
        L('Offloads: checksum, TSO / GSO (segmentation), GRO / LRO (aggregation), VLAN, hardware timestamps for PTP.', '硬體卸載：checksum、TSO / GSO（切段）、GRO / LRO（合併）、VLAN、PTP 用的硬體時間戳。'),
        L('Fewer copies and syscalls: sendfile, MSG_ZEROCOPY, io_uring; kernel bypass with AF_XDP / DPDK; drop or redirect early with XDP (eBPF) in the driver.', '減少複製與系統呼叫：sendfile、MSG_ZEROCOPY、io_uring；用 AF_XDP / DPDK 繞過 kernel；用 XDP（eBPF）在驅動裡提早丟棄或轉送。')],
      table: [[L('Technique', '技術'), L('Where it runs', '執行位置'), L('Good for', '適用')],
        ['XDP', tr('driver, before skb allocation', '驅動內，配置 skb 之前'), tr('DDoS drop, load balancing', 'DDoS 丟棄、負載平衡')],
        ['AF_XDP', tr('user space via shared UMEM rings', '使用者空間，透過共享 UMEM 環'), tr('fast packet I/O, still kernel-managed NIC', '高速封包 I/O，網卡仍由 kernel 管理')],
        ['DPDK', tr('user-space poll-mode driver', '使用者空間輪詢模式驅動'), tr('max pps, dedicated cores', '最高 pps、專用核心')],
        ['RDMA (RoCE / IB)', tr('NIC moves memory directly', '網卡直接搬記憶體'), tr('µs latency, AI clusters, storage', 'µs 級延遲、AI 叢集、儲存')],
        ['io_uring', tr('kernel, batched async syscalls', 'kernel 內，批次非同步系統呼叫'), tr('general high-rate I/O', '一般高速 I/O')]],
      followups: [L('When does GRO hurt latency?', 'GRO 什麼時候會傷害延遲？')], tryIt: { tier: 'ai', iface: 'p2p', fault: 'gpuDirectOff' } }),
    xcard({ cat: 'netvirt', title: L('CPU virtualization basics', 'CPU 虛擬化基礎'),
      points: [
        L('Trap-and-emulate: the guest runs natively; sensitive instructions and device accesses cause a VM exit to the hypervisor (VT-x / AMD-V / ARM EL2).', 'Trap-and-emulate：guest 直接在硬體上跑；敏感指令與裝置存取會造成 VM exit 回到 hypervisor（VT-x / AMD-V / ARM EL2）。'),
        L('Two-stage address translation (EPT / NPT / stage-2): guest virtual → guest physical → host physical; a TLB miss can cost up to 24 memory references.', '兩階段位址轉換（EPT / NPT / stage-2）：guest 虛擬 → guest 實體 → host 實體；一次 TLB miss 最多要 24 次記憶體存取。'),
        L('VM exits cost ~1 µs or more: reduce them with paravirtual devices, posted interrupts and huge pages.', 'VM exit 成本約 1 µs 以上：用半虛擬化裝置、posted interrupt 與 huge page 減少它。'),
        L('Type 1 (bare-metal: Xen, Hyper-V, ESXi, KVM as part of Linux) vs type 2 (hosted); embedded uses partitioning hypervisors (Jailhouse, ACRN) for mixed criticality.', 'Type 1（裸機：Xen、Hyper-V、ESXi，以及屬於 Linux 一部分的 KVM）vs type 2（寄宿型）；嵌入式用分區型 hypervisor（Jailhouse、ACRN）做混合關鍵性系統。')],
      followups: [L('Why does a guest with 4 KB pages suffer more from TLB misses than bare metal?', '為什麼用 4 KB 頁的 guest 比裸機更受 TLB miss 影響？')] }),
    xcard({ cat: 'netvirt', title: L('Device virtualization: virtio, VFIO, SR-IOV', '裝置虛擬化：virtio、VFIO、SR-IOV'),
      points: [
        L('Know the ladder and the trade-off at each step: performance vs isolation vs live migration.', '要知道每一階的取捨：效能、隔離、熱遷移。'),
        L('virtio: guest and host share virtqueues (descriptor table + available / used rings), like a DMA ring between two drivers; vhost moves the backend into the kernel or another process.', 'virtio：guest 與 host 共享 virtqueue（描述符表 + available / used 環），就像兩個驅動之間的 DMA 環；vhost 把後端搬進 kernel 或另一個行程。'),
        L('VFIO passthrough relies on the IOMMU so the guest-programmed DMA addresses can only reach that guest\'s memory.', 'VFIO 直通靠 IOMMU，讓 guest 設定的 DMA 位址只能存取該 guest 的記憶體。')],
      table: [[L('Method', '方式'), L('Performance', '效能'), L('Live migration', '熱遷移'), L('Notes', '備註')],
        [tr('Full emulation (QEMU e1000)', '完整模擬（QEMU e1000）'), tr('low', '低'), tr('easy', '容易'), tr('every register access traps', '每次暫存器存取都 trap')],
        ['virtio + vhost', tr('good', '好'), tr('easy', '容易'), tr('needs guest virtio drivers', '需要 guest 的 virtio 驅動')],
        [tr('VFIO passthrough', 'VFIO 直通'), tr('near native', '接近原生'), tr('hard', '困難'), tr('one device per VM, IOMMU required', '一個裝置給一台 VM，需要 IOMMU')],
        ['SR-IOV (PF / VF)', tr('near native', '接近原生'), tr('hard', '困難'), tr('one card exposes many VFs', '一張卡提供多個 VF')],
        ['vDPA', tr('near native', '接近原生'), tr('possible', '可行'), tr('virtio data path in hardware', 'virtio 資料路徑做在硬體')]],
      followups: [L('A VF is passed to a VM and DMA faults appear in dmesg. What do you check?', 'VF 直通給 VM 後 dmesg 出現 DMA fault，你檢查什麼？')], tryIt: { staff: 'sg' } }),
    xcard({ cat: 'netvirt', title: L('"Packets drop at 40% of line rate"', '「線速 40% 就開始掉封包」'),
      points: [L('Classic performance deep-dive: find which stage drops, then fix the bottleneck at that stage.', '經典效能深度題：先找出哪一段在掉，再修那一段的瓶頸。')],
      steps: [
        [L('Where do you look first?', '你先看哪裡？'), L('ethtool -S counters: rx_missed / rx_no_buffer / rx_fifo_errors mean the NIC had no free descriptors (host too slow); drops in /proc/net/softnet_stat or netstat -s point to the stack or socket.', 'ethtool -S 計數器：rx_missed / rx_no_buffer / rx_fifo_errors 代表網卡沒有空的描述符（主機太慢）；/proc/net/softnet_stat 或 netstat -s 的丟棄則指向協定堆疊或 socket。')],
        [L('rx_no_buffer is climbing, and one CPU shows 100% softirq.', 'rx_no_buffer 一直增加，一顆 CPU 的 softirq 是 100%。'), L('All traffic hashes to one queue: check RSS (ethtool -x), whether the flows differ (one big flow cannot be spread), IRQ affinity, and that irqbalance is not piling queues on one core.', '所有流量都被雜湊到同一個佇列：檢查 RSS（ethtool -x）、流量是否不同（單一大流量無法分散）、IRQ affinity，以及 irqbalance 是否把佇列都堆在同一顆核心。')],
        [L('Spread over 8 cores now, but still dropping in bursts.', '現在分散到 8 顆核心，但還是一陣一陣掉。'), L('Bursts exceed ring size: increase RX ring (ethtool -G), tune coalescing, raise the NAPI budget / netdev_budget, and check that the application drains its socket fast enough (rcvbuf, busy polling).', '突發超過環大小：加大 RX 環（ethtool -G）、調整中斷合併、提高 NAPI budget / netdev_budget，並確認應用程式夠快把 socket 讀完（rcvbuf、busy polling）。')],
        [L('How do you prove the fix?', '怎麼證明修好了？'), L('Reproduce with a traffic generator (pktgen, TRex) at the failing rate and packet sizes, graph drops vs rate before and after, and keep the test in CI or the lab regression suite.', '用流量產生器（pktgen、TRex）以出問題的速率和封包大小重現，畫出修正前後「丟包 vs 速率」的圖，並把測試放進 CI 或實驗室回歸測試。')]],
      followups: [L('How does this change if the traffic is a single 40 Gbit/s TCP flow?', '如果流量是單一條 40 Gbit/s 的 TCP 連線，做法有什麼不同？')] }),

    /* ---------------- control & signal processing ---------------- */
    xcard({ cat: 'control', title: L('PID control and integrator windup', 'PID 控制與積分飽和（windup）'),
      points: [
        L('u = Kp·e + Ki·∫e dt + Kd·de/dt. P reacts to the present error, I removes steady-state error, D adds damping but amplifies noise.', 'u = Kp·e + Ki·∫e dt + Kd·de/dt。P 反應當下誤差，I 消除穩態誤差，D 增加阻尼但會放大雜訊。'),
        L('Windup: while the actuator is saturated the integrator keeps growing, so the output overshoots badly once the error changes sign.', 'Windup：致動器飽和時積分器還在一直累加，等誤差變號後輸出就嚴重過衝。'),
        L('Fixes: conditional integration (clamping), back-calculation, or limiting the integrator; take the derivative of the measurement, not the error, to avoid setpoint kicks.', '解法：條件式積分（clamping）、back-calculation 或限制積分值；對量測值而不是誤差取微分，避免設定值跳動造成衝擊。'),
        L('Run the widget: change the gains and the output limit; red = no anti-windup, green = clamping. Compare the overshoot.', '操作小工具：改增益與輸出上限；紅線 = 沒有 anti-windup，綠線 = 條件式積分。比較兩者的過衝。')],
      widget: 'pid',
      code: `typedef struct {
    float kp, ki, kd, umin, umax;
    float integ, prev_meas;
} pid_t;

float pid_step(pid_t *c, float setpoint, float meas, float dt)
{
    float e = setpoint - meas;
    float d = -(meas - c->prev_meas) / dt;      /* derivative on measurement */
    c->prev_meas = meas;

    float u = c->kp * e + c->ki * c->integ + c->kd * d;
    float sat = u > c->umax ? c->umax : (u < c->umin ? c->umin : u);

    /* conditional integration: freeze when saturated in the same direction */
    if (sat == u || (u > c->umax && e < 0) || (u < c->umin && e > 0))
        c->integ += e * dt;
    return sat;
}`,
      followups: [L('How do you tune a loop on real hardware without a model?', '沒有模型的情況下，怎麼在真實硬體上調參？'), L('The derivative term makes the motor buzz. Why, and what do you change?', '微分項讓馬達發出嗡嗡聲，為什麼？要改什麼？')], tryIt: { tier: 'hdd', iface: 'vcm', fault: 'servoPid' } }),
    xcard({ cat: 'control', title: L('Fixed-point arithmetic (Q formats)', '定點數運算（Q 格式）'),
      points: [
        L('Qm.n: n fractional bits, value = integer / 2ⁿ. Q15 in int16 covers [−1, 1 − 2⁻¹⁵]; Q31 in int32 covers the same range with more precision.', 'Qm.n：n 個小數位元，數值 = 整數 / 2ⁿ。int16 的 Q15 範圍是 [−1, 1 − 2⁻¹⁵]；int32 的 Q31 範圍相同但精度更高。'),
        L('Multiply: widen to 32/64 bits, add the rounding constant, shift right by n, saturate. Add / subtract need saturation too.', '乘法：擴展到 32/64 位元、加上捨入常數、右移 n 位、飽和處理。加減也需要飽和。'),
        L('Use it on MCUs without an FPU, for deterministic timing, or with DSP instructions (SMLAD, QADD, CMSIS-DSP).', '用在沒有 FPU 的 MCU、需要確定性時間，或搭配 DSP 指令（SMLAD、QADD、CMSIS-DSP）。')],
      calc: { inputs: [
        { k: 'x', label: L('real value', '實數值'), v: 0.7071, min: -1e9, max: 1e9, step: 0.0001 },
        { k: 'n', label: L('fractional bits n', '小數位元 n'), v: 15, min: 0, max: 31, step: 1 },
        { k: 'w', label: L('word size (bits)', '字長（位元）'), v: 16, min: 8, max: 32, step: 8 }],
        out: (v) => {
          const w = Math.round(v.w / 8) * 8, n = Math.min(Math.round(v.n), w - 1);
          const lo = -Math.pow(2, w - 1), hi = Math.pow(2, w - 1) - 1;
          const raw = Math.round(v.x * Math.pow(2, n));
          const q = Math.min(hi, Math.max(lo, raw));
          const back = q / Math.pow(2, n);
          const hex = '0x' + (q < 0 ? Math.pow(2, w) + q : q).toString(16).toUpperCase().padStart(w / 4, '0');
          return [[L('format', '格式'), `Q${w - 1 - n}.${n} (int${w})`], [L('stored integer', '儲存的整數'), `${q} = ${hex}`, raw !== q ? 'bad' : 'ok'],
            [L('decoded value', '解碼後數值'), back.toPrecision(10)], [L('quantization error', '量化誤差'), raw !== q ? tr('saturated!', '已飽和！') : (v.x - back).toExponential(2), raw !== q ? 'bad' : ''],
            [L('range', '範圍'), `${(lo / Math.pow(2, n)).toPrecision(6)} … ${(hi / Math.pow(2, n)).toPrecision(6)}`], [L('resolution', '解析度'), Math.pow(2, -n).toExponential(3)]];
        } },
      code: `static inline int16_t q15_mul(int16_t a, int16_t b)
{
    int32_t p = (int32_t)a * b;           /* Q30 */
    p = (p + (1 << 14)) >> 15;            /* round, back to Q15 */
    if (p > INT16_MAX) p = INT16_MAX;     /* only -1 * -1 overflows */
    if (p < INT16_MIN) p = INT16_MIN;
    return (int16_t)p;
}`,
      followups: [L('Why does (−1) × (−1) overflow in Q15?', '為什麼 (−1) × (−1) 在 Q15 會溢位？'), L('Pick a Q format for a temperature from −40 to 125 °C with 0.01 °C resolution.', '為 −40 到 125 °C、解析度 0.01 °C 的溫度挑一個 Q 格式。')] }),
    xcard({ cat: 'control', title: L('FIR vs IIR filters and the one-line low-pass', 'FIR vs IIR 濾波與一行低通濾波器'),
      points: [
        L('FIR: always stable, linear phase possible, but needs many taps for sharp cut-offs. IIR: few coefficients, sharp, but non-linear phase and can go unstable with quantised coefficients.', 'FIR：一定穩定、可做到線性相位，但陡峭截止需要很多 tap。IIR：係數少、陡峭，但相位非線性，係數量化後可能不穩定。'),
        L('Implement higher-order IIRs as cascaded biquads (second-order sections) to stay numerically stable.', '高階 IIR 要拆成串接的 biquad（二階節）來保持數值穩定。'),
        L('The single-pole low-pass (exponential moving average) y += α(x − y) is the most used filter in firmware; α = 1 − e^(−2π·fc/fs).', '單極點低通（指數移動平均）y += α(x − y) 是韌體最常用的濾波器；α = 1 − e^(−2π·fc/fs)。'),
        L('Moving average: great for white noise, terrible frequency response; median filters remove spikes.', '移動平均：對白雜訊很好、頻率響應很差；中值濾波可去除尖峰。')],
      calc: { inputs: [
        { k: 'fs', label: L('sample rate (Hz)', '取樣率（Hz）'), v: 1000, min: 0.001, max: 1e9, step: 0.001 },
        { k: 'fc', label: L('cut-off (Hz)', '截止頻率（Hz）'), v: 10, min: 0.0001, max: 1e9, step: 0.0001 }],
        out: (v) => {
          if (v.fc >= v.fs / 2) return [[L('error', '錯誤'), tr('cut-off must be below fs / 2', '截止頻率必須低於 fs / 2'), 'bad']];
          const a = 1 - Math.exp(-2 * Math.PI * v.fc / v.fs);
          const n99 = Math.log(100) / -Math.log(1 - a);
          return [[L('α', 'α'), a.toFixed(6)], [L('α × 65536 (Q16)', 'α × 65536（Q16）'), String(Math.round(a * 65536))], [L('time constant', '時間常數'), `${(1 / (2 * Math.PI * v.fc) * 1000).toFixed(2)} ms`],
            [L('samples to settle 99%', '收斂到 99% 需要的樣本數'), n99.toFixed(0)], [L('shift-only approximation', '只用移位的近似'), `α ≈ 1/${Math.pow(2, Math.max(0, Math.round(Math.log2(1 / a))))}`]];
        } },
      code: `/* EMA low-pass: state keeps 16 extra fractional bits, no overflow */
static int64_t y;                          /* output << 16 */
int16_t lpf(int16_t x, uint32_t alpha_q16) /* alpha * 65536 */
{
    int64_t err = ((int64_t)x << 16) - y;
    y += (err * alpha_q16) >> 16;          /* arithmetic shift assumed */
    return (int16_t)(y >> 16);
}`,
      followups: [L('Your filtered sensor value lags too much for the control loop. What are your options?', '濾波後的感測值對控制迴路來說延遲太大，你有哪些選擇？')] }),
    xcard({ cat: 'control', title: L('Sampling, aliasing and ADC resolution', '取樣、混疊與 ADC 解析度'),
      points: [
        L('Sample above twice the highest frequency present (not just the one you care about), with an analog anti-alias filter in front of the ADC.', '取樣率要高於訊號中「實際存在」的最高頻率的兩倍（不只是你關心的頻率），ADC 前面要有類比抗混疊濾波器。'),
        L('Ideal SNR = 6.02·N + 1.76 dB; ENOB = (SINAD − 1.76) / 6.02 tells you how many bits are real.', '理想 SNR = 6.02·N + 1.76 dB；ENOB = (SINAD − 1.76) / 6.02 告訴你實際有效幾個位元。'),
        L('Oversampling by 4× and averaging gains 1 bit (6 dB) when the noise is white and ≥ 1 LSB (dither); it does nothing for a clean, constant signal.', '過取樣 4 倍再平均可多 1 bit（6 dB），前提是雜訊是白雜訊且 ≥ 1 LSB（dither）；訊號很乾淨又固定時沒有用。'),
        L('Jitter limits SNR at high input frequency: SNR = −20·log10(2π·f·tj).', '高輸入頻率時，時脈抖動會限制 SNR：SNR = −20·log10(2π·f·tj)。')],
      calc: { inputs: [
        { k: 'n', label: L('ADC bits', 'ADC 位元數'), v: 12, min: 1, max: 32, step: 1 },
        { k: 'osr', label: L('oversampling ratio', '過取樣倍數'), v: 16, min: 1, max: 1e6, step: 1 },
        { k: 'sinad', label: L('measured SINAD (dB)', '實測 SINAD（dB）'), v: 68, min: 0, max: 200, step: 0.1 },
        { k: 'f', label: L('input frequency (kHz)', '輸入頻率（kHz）'), v: 100, min: 0.001, max: 1e7, step: 0.001 },
        { k: 'tj', label: L('clock jitter (ps rms)', '時脈抖動（ps rms）'), v: 50, min: 0.001, max: 1e6, step: 0.001 }],
        out: (v) => {
          const snr = 6.02 * v.n + 1.76, gain = 10 * Math.log10(v.osr);
          const jit = -20 * Math.log10(2 * Math.PI * v.f * 1e3 * v.tj * 1e-12);
          return [[L('ideal SNR', '理想 SNR'), `${snr.toFixed(1)} dB`], [L('ENOB from measured SINAD', '由實測 SINAD 得 ENOB'), `${((v.sinad - 1.76) / 6.02).toFixed(2)} bits`],
            [L('gain from oversampling', '過取樣增益'), `+${gain.toFixed(1)} dB (+${(gain / 6.02).toFixed(2)} bits)`], [L('jitter-limited SNR', '抖動限制的 SNR'), `${jit.toFixed(1)} dB`, jit < snr ? 'warn' : 'ok']];
        } },
      followups: [L('A 50 Hz hum appears at 10 Hz in your data. Explain.', '資料裡 50 Hz 的市電雜訊出現在 10 Hz，解釋原因。')], tryIt: { tier: 'mcu', iface: 'ain', fault: 'adcSettling' } }),
    xcard({ cat: 'control', title: L('Real-time control loop timing', '即時控制迴路的時序'),
      points: [
        L('Run the loop 10–20× faster than the desired closed-loop bandwidth; jitter and latency matter as much as the average rate.', '迴路頻率要比期望的閉迴路頻寬快 10–20 倍；抖動與延遲和平均頻率一樣重要。'),
        L('Every microsecond of sensor-to-actuator delay costs phase: lag = 360° × f_c × delay, eating into the phase margin.', '感測到致動之間每一微秒的延遲都會吃掉相位：落後 = 360° × f_c × 延遲，直接減少相位裕度。'),
        L('Structure: timer-triggered ADC + DMA, control in the DMA-complete ISR or a top-priority task, PWM updated with shadow registers at a fixed point in the period.', '架構：計時器觸發 ADC + DMA，控制運算放在 DMA 完成中斷或最高優先權任務，PWM 用影子暫存器在週期中固定位置更新。'),
        L('Measure it: toggle a GPIO at loop start/end and look at it on a scope (period, jitter, execution time).', '量測：在迴路開始/結束時切換 GPIO，用示波器看週期、抖動與執行時間。')],
      calc: { inputs: [
        { k: 'fc', label: L('crossover frequency (Hz)', '交越頻率（Hz）'), v: 500, min: 0.01, max: 1e6, step: 0.01 },
        { k: 'fs', label: L('loop rate (Hz)', '迴路頻率（Hz）'), v: 10000, min: 1, max: 1e8, step: 1 },
        { k: 'comp', label: L('compute + I/O delay (µs)', '運算 + I/O 延遲（µs）'), v: 40, min: 0, max: 1e6, step: 0.1 },
        { k: 'pm', label: L('designed phase margin (°)', '設計相位裕度（°）'), v: 50, min: 0, max: 90, step: 1 }],
        out: (v) => {
          const delay = v.comp * 1e-6 + 0.5 / v.fs;   // compute + ZOH half sample
          const lag = 360 * v.fc * delay;
          const left = v.pm - lag;
          return [[L('rate / crossover', '迴路頻率 / 交越頻率'), `${(v.fs / v.fc).toFixed(1)} ×`, v.fs / v.fc < 10 ? 'warn' : 'ok'], [L('effective delay (incl. ZOH)', '等效延遲（含 ZOH）'), `${(delay * 1e6).toFixed(1)} µs`],
            [L('phase lost', '損失的相位'), `${lag.toFixed(1)}°`], [L('phase margin left', '剩餘相位裕度'), `${left.toFixed(1)}°`, left < 30 ? 'bad' : left < 45 ? 'warn' : 'ok']];
        } },
      followups: [L('The loop is stable at 10 kHz but oscillates after adding logging. Why?', '迴路在 10 kHz 穩定，加了 log 之後開始振盪，為什麼？')], tryIt: { tier: 'hdd', iface: 'vcm' } }),
    xcard({ cat: 'control', title: L('Sensor fusion: complementary and Kalman filters', '感測融合：互補濾波與卡爾曼濾波'),
      points: [
        L('Gyro: accurate short-term, drifts long-term. Accelerometer: absolute tilt, noisy and disturbed by motion. Fuse them.', '陀螺儀：短期準、長期飄移。加速度計：有絕對傾角，但雜訊大且受運動干擾。所以要融合。'),
        L('Complementary filter: high-pass the gyro integral, low-pass the accelerometer angle; one tuning constant.', '互補濾波：陀螺積分做高通、加速度角度做低通；只有一個調整參數。'),
        L('Kalman filter: predict with the model (covariance grows by Q), update with the measurement weighted by the Kalman gain (depends on R). Too small Q → sluggish; too small R → noisy.', '卡爾曼濾波：用模型預測（共變異數加上 Q），用量測更新並以卡爾曼增益加權（取決於 R）。Q 太小 → 反應遲鈍；R 太小 → 雜訊大。'),
        L('Practical issues: time-stamp alignment between sensors, calibration (bias, scale, axis alignment), magnetometer disturbances.', '實務問題：感測器之間的時間戳對齊、校正（偏移、比例、軸對齊）、磁力計受干擾。')],
      code: `/* complementary filter, dt in seconds, angles in radians */
const float k = 0.98f;                  /* tau = k * dt / (1 - k) */
angle = k * (angle + gyro_rate * dt) + (1.0f - k) * atan2f(acc_y, acc_z);`,
      followups: [L('How do you choose k for a 1 kHz loop if you want a 0.5 s time constant?', '1 kHz 迴路、想要 0.5 s 時間常數，k 怎麼選？')] }),
    /* ---------------- behavioral interviews ---------------- */
    xcard({ cat: 'behavior', title: L('The STAR method for engineers', '工程師版 STAR 回答法'),
      points: [
        L('Situation (1–2 sentences of context) → Task (what you owned) → Action (most of the time: what YOU did and why, with technical depth) → Result (numbers, and what you learned).', 'Situation（1–2 句背景）→ Task（你負責什麼）→ Action（時間花最多：「你」做了什麼、為什麼，要有技術深度）→ Result（數字，以及你學到什麼）。'),
        L('Say "I", not "we", for your part; interviewers are scoring your decisions, not the team\'s.', '講自己的部分要用「我」而不是「我們」；面試官評的是你的決策，不是團隊的。'),
        L('Keep each story at about 2–3 minutes and expect 3–5 follow-ups that dig into one decision.', '每個故事控制在約 2–3 分鐘，並預期會有 3–5 個追問深挖其中一個決定。'),
        L('Prepare 6–8 stories that each cover several themes, then map them to the question you get.', '準備 6–8 個能涵蓋多種主題的故事，面試時再對應到被問的題目。')],
      table: [[L('Story to prepare', '要準備的故事'), L('Questions it answers', '可以回答的題目')],
        [tr('Hardest bug you found', '你抓過最難的 bug'), tr('dive deep, persistence, technical depth', '深入研究、堅持、技術深度')],
        [tr('A disagreement on a design', '一次設計上的意見分歧'), tr('conflict, backbone, influence without authority', '衝突、堅持立場、沒有職權時的影響力')],
        [tr('A failure or a bug you shipped', '一次失敗或你放出去的 bug'), tr('ownership, learning, honesty', '當責、學習、誠實')],
        [tr('A deadline you almost missed', '一個差點趕不上的期限'), tr('prioritisation, trade-offs, delivering results', '排優先順序、取捨、交付成果')],
        [tr('Something you improved without being asked', '一件沒人要求你卻主動改善的事'), tr('ownership, bias for action, invent and simplify', '當責、行動導向、創新與簡化')],
        [tr('Helping a teammate or customer', '幫助隊友或客戶'), tr('collaboration, customer focus, mentoring', '合作、以客戶為中心、指導他人')],
        [tr('An ambiguous problem', '一個定義不清楚的問題'), tr('dealing with ambiguity, judgement', '處理模糊情境、判斷力')]],
      followups: [L('Tell me about a time you were wrong about a technical decision.', '講一次你在技術決策上判斷錯誤的經驗。')] }),
    xcard({ cat: 'behavior', title: L('Worked example: a firmware STAR story', '示範：一個韌體工程師的 STAR 故事'),
      points: [L('A complete story you can adapt, plus the follow-ups an interviewer is likely to ask.', '一個可以改寫成自己版本的完整故事，以及面試官可能追問的問題。')],
      steps: [
        [L('Situation', 'Situation（情境）'), L('Our SSD controller showed silent data corruption on about 1 in 10⁹ writes, only in the 64-drive burn-in rack, three weeks before a customer qualification.', '我們的 SSD 控制器在約 10⁹ 次寫入中出現 1 次無聲資料錯誤，只發生在 64 顆碟的燒機機櫃，而離客戶認證只剩三週。')],
        [L('Task', 'Task（任務）'), L('I owned the DMA and NAND scheduling firmware, so I took the root-cause investigation and the fix.', '我負責 DMA 與 NAND 排程韌體，所以由我負責找根因並修正。')],
        [L('Action', 'Action（行動）'), L('I added a per-buffer sequence number and CRC so corruption was detected at the source instead of at the host, which cut reproduction time from days to 2 hours. The pattern was whole 64-byte lines from the previous command, so I suspected cache maintenance. I proved it by switching that buffer to uncached memory: corruption disappeared. The root cause was a missing invalidate on an error-retry path. I fixed it, added a DMA-API-debug style check to our debug builds, and wrote a test that forces the retry path.', '我在每個緩衝加上序號與 CRC，讓錯誤在源頭就被抓到而不是等主機發現，重現時間從幾天縮短到 2 小時。錯誤樣式是整條 64 bytes、來自上一個命令的資料，所以我懷疑是快取維護。我把那塊緩衝改成不快取記憶體，問題消失，證實了猜測。根因是錯誤重試路徑漏了一個 invalidate。我修好它，在 debug 版本加入類似 DMA-API-debug 的檢查，並寫了一個強制走重試路徑的測試。')],
        [L('Result', 'Result（結果）'), L('Zero corruptions in 2 × 10¹² writes of re-test; qualification passed on schedule. The retry-path test later caught a similar bug in another product line.', '重測 2 × 10¹² 次寫入零錯誤；認證如期通過。那個重試路徑測試後來還在另一條產品線抓到類似的 bug。')],
        [L('Likely follow-up: what would you do differently?', '可能的追問：你會怎麼做得不一樣？'), L('Add the sequence-number and CRC instrumentation from day one, and review all error paths for cache maintenance, not just the main path. Show what you learned, not only what went well.', '從第一天就加上序號與 CRC 的檢測機制，並檢查所有錯誤路徑的快取維護，而不只是主要路徑。要展現你學到什麼，而不只是做得好的地方。')]],
      followups: [L('How did you convince the team that the fix was complete?', '你怎麼說服團隊這個修正已經完整？'), L('What did you do when the first hypothesis was wrong?', '第一個假設錯了的時候你怎麼做？')], tryIt: { staff: 'sg' } }),
    xcard({ cat: 'behavior', title: L('Amazon Leadership Principles, firmware edition', 'Amazon Leadership Principles（韌體工程師版）'),
      points: [
        L('Amazon publishes its Leadership Principles and its loops ask most behavioral questions against them. Bar raisers dig until they find the limits of your story.', 'Amazon 公開了它的 Leadership Principles，面試中大多數行為題都對應這些原則。Bar raiser 會一直追問，直到找到你故事的極限。'),
        L('Map each prepared story to 2–3 principles; have data for every claim.', '把每個準備好的故事對應到 2–3 個原則；每個說法都要有數據。')],
      table: [[L('Principle', '原則'), L('Firmware-flavoured example', '韌體工程師的例子')],
        ['Customer Obsession', tr('you changed a power-management default because field data showed customers losing battery', '因為現場數據顯示客戶電池掉很快，你改了電源管理的預設值')],
        ['Ownership', tr('you fixed a flaky CI test owned by another team because it blocked releases', '你修了別隊負責、會擋住發佈的不穩定 CI 測試')],
        ['Dive Deep', tr('you traced a corruption bug to a missing cache invalidate on a retry path', '你把資料錯誤追到重試路徑漏掉的快取 invalidate')],
        ['Bias for Action', tr('you shipped a safe mitigation first, then the full fix', '你先發佈安全的緩解措施，再推出完整修正')],
        ['Invent and Simplify', tr('you replaced three ad-hoc ring buffers with one tested library', '你用一個經過測試的函式庫取代三個臨時寫的環形緩衝')],
        ['Insist on the Highest Standards', tr('you blocked a release until the suspend/resume stress test passed', '你在休眠/恢復壓力測試通過前擋下發佈')],
        ['Have Backbone; Disagree and Commit', tr('you argued with data for polling over interrupts, lost, and then made the chosen design work', '你用數據主張輪詢優於中斷，沒被採納，接著全力讓被選中的設計成功')],
        ['Deliver Results', tr('you hit a qualification date by cutting scope you could defend', '你刪掉可以說明理由的範圍，準時趕上認證')]],
      followups: [L('Tell me about a time you disagreed with your manager.', '講一次你和主管意見不同的經驗。')] }),
    xcard({ cat: 'behavior', title: L('What different companies emphasise (public information)', '各公司行為面試重點（公開資訊）'),
      points: [
        L('Based on public descriptions of hiring processes; always check the recruiter\'s prep material for your specific role.', '依公開的招募流程說明整理；請以你應徵職位的招募人員提供的準備資料為準。'),
        L('Common across all of them: clear communication, owning mistakes, collaborating across hardware / software boundaries, and depth in your own projects.', '共通點：溝通清楚、為錯誤負責、能跨硬體 / 軟體邊界合作，以及對自己專案的深度理解。')],
      table: [[L('Company', '公司'), L('Publicly described focus', '公開描述的重點')],
        ['Amazon', tr('Leadership Principles in every interview; a bar raiser in the loop', '每場面試都對應 Leadership Principles；面試中有 bar raiser')],
        ['Google', tr('structured interviews scored on rubrics; "Googleyness" and leadership; a hiring committee decides', '依評分標準進行的結構化面試；「Googleyness」與領導力；由招聘委員會決定')],
        ['Meta', tr('behavioral round on impact, conflict, growth and motivation', '行為面試著重影響力、衝突、成長與動機')],
        ['Apple', tr('team-specific loops; deep questions on your own past work and attention to detail', '依團隊安排面試；深入追問你過去的工作與細節')],
        ['NVIDIA / AMD / Qualcomm', tr('team-run technical loops; behavior is often woven into project deep-dives', '由團隊主導的技術面試；行為面常融入專案深度討論')]],
      followups: [L('Why do you want to work on this team specifically?', '為什麼特別想加入這個團隊？')] }),
    xcard({ cat: 'behavior', title: L('Handling "I don\'t know", and questions to ask', '面對「我不知道」與反問面試官'),
      points: [
        L('When you do not know: say so, state what you do know, reason out loud from first principles, and say how you would find out. Guessing confidently is worse than reasoning honestly.', '不知道時：直接說，講你知道的部分，從基本原理出發把推理講出來，並說明你會怎麼查。自信地亂猜比誠實推理更糟。'),
        L('When stuck in a coding or design question, restate the problem, try a small example, and ask a clarifying question; silence is the worst signal.', '寫程式或設計題卡住時，重述問題、試一個小例子、問一個釐清問題；沉默是最糟的訊號。'),
        L('Good questions to ask: how is the team\'s work measured, what does the first 6 months look like, how are bugs triaged between HW and SW, what is the on-call / bring-up load, how are design decisions made.', '好的反問題：團隊工作怎麼被衡量、前 6 個月會做什麼、硬體與軟體之間的 bug 怎麼分派、on-call / bring-up 的負擔如何、設計決策怎麼做出來的。'),
        L('Close with a one-line summary of why you fit, tied to something you learned in the interview.', '最後用一句話總結你為什麼適合，並連結到你在面試中聽到的內容。')],
      followups: [L('What would you want to have accomplished after one year here?', '進來一年後，你希望完成什麼？')] }),
    /* ---------------- OS / architecture fundamentals (textbook interview set) ---------------- */
    xcard({ cat: 'os', title: L('ISR rules, interrupt kinds and nesting', 'ISR 規則、中斷種類與巢狀中斷'),
      points: [
        L('Flow: save context → look up the vector table → run the ISR → clear the interrupt flag → restore context → return.', '流程：保存現場 → 查中斷向量表 → 執行 ISR → 清中斷旗標 → 還原現場 → 返回。'),
        L('Inside an ISR: no blocking calls (sleep, mutex, waiting on I²C / SPI), no long computation, no non-reentrant functions (printf, malloc); no arguments, no return value.', 'ISR 內：不能呼叫會阻塞的函式（sleep、mutex、等 I²C / SPI 傳完）、不做耗時運算、不用不可重入函式（printf、malloc）；沒有參數也沒有回傳值。'),
        L('Variables shared with main() must be volatile (and access must be atomic or done with interrupts masked).', '和 main() 共用的變數要宣告 volatile（而且存取要是原子的，或在遮蔽中斷時進行）。'),
        L('A new interrupt during an ISR: higher priority + nesting allowed → preempts; lower / masked → pends until the ISR ends; equal priority → hardware order.', 'ISR 執行中又來新中斷：優先權較高且允許巢狀 → 搶占；較低或被遮蔽 → 等 ISR 結束；同優先權 → 依硬體預設順序。')],
      table: [[L('Kind', '種類'), L('Source', '來源'), L('Timing', '時機'), L('Example', '例子')],
        [tr('External interrupt', '外部中斷'), tr('peripheral outside the CPU', 'CPU 外的周邊'), tr('asynchronous', '非同步'), tr('I/O complete, timer, GPIO', 'I/O 完成、計時器、GPIO')],
        ['Fault', tr('the CPU, recoverable', 'CPU，可修復'), tr('synchronous', '同步'), tr('page fault → retry the instruction', 'page fault → 重新執行該指令')],
        ['Trap', tr('the CPU, on purpose', 'CPU，刻意觸發'), tr('synchronous', '同步'), tr('system call, breakpoint', '系統呼叫、中斷點')],
        ['Abort', tr('the CPU, unrecoverable', 'CPU，無法修復'), tr('synchronous', '同步'), tr('machine check, double fault', 'machine check、double fault')]],
      code: `volatile uint32_t ticks;              /* shared with main(): volatile */

void TIM2_IRQHandler(void)
{
    if (TIM2->SR & TIM_SR_UIF) {
        TIM2->SR = ~TIM_SR_UIF;           /* 1. clear the flag first */
        ticks++;                          /* 2. minimal work */
        BaseType_t woken = pdFALSE;
        vTaskNotifyGiveFromISR(worker, &woken);   /* 3. defer the rest */
        portYIELD_FROM_ISR(woken);
    }
}`,
      followups: [L('What happens if you forget to clear the interrupt flag?', '忘記清中斷旗標會發生什麼事？'), L('Why is printf() inside an ISR dangerous?', '為什麼在 ISR 裡呼叫 printf() 很危險？')], tryIt: { tier: 'touch', iface: 'int', fault: 'touchIntStorm' } }),
    xcard({ cat: 'os', title: L('Polling vs interrupt-driven I/O vs DMA', 'Polling vs 中斷驅動 I/O vs DMA'),
      points: [
        L('Polling: the CPU keeps reading a status register. Simple and lowest latency, but it burns CPU while waiting.', 'Polling：CPU 一直讀狀態暫存器。簡單、延遲最低，但等待時一直佔用 CPU。'),
        L('Interrupt-driven: the device signals when it needs service. No busy-waiting, but one interrupt per byte / packet does not scale.', '中斷驅動：裝置需要服務時才通知。不用忙等，但每個 byte / 封包都中斷就撐不住。'),
        L('DMA: a controller moves the whole block; the CPU only sets it up and handles one completion interrupt. Watch cache coherency.', 'DMA：由控制器搬整塊資料；CPU 只負責設定與處理一次完成中斷。要注意快取一致性。'),
        L('Real drivers mix them: DMA for data, interrupts for completion, polling when the event rate is very high (NAPI, io_uring polling).', '實際驅動會混用：資料用 DMA、完成用中斷，事件率非常高時改輪詢（NAPI、io_uring polling）。')],
      table: [[L('Method', '方式'), L('CPU cost', 'CPU 成本'), L('Latency', '延遲'), L('Best for', '適用')],
        ['Polling', tr('100% while waiting', '等待時 100%'), tr('lowest', '最低'), tr('µs-latency, very high event rates, boot code', 'µs 延遲、極高事件率、開機程式')],
        [tr('Interrupt', '中斷'), tr('per event (~µs each)', '每個事件（每次約 µs）'), tr('low', '低'), tr('occasional events, small transfers', '偶發事件、小量傳輸')],
        ['DMA', tr('setup + 1 IRQ per block', '設定 + 每塊一次中斷'), tr('block time', '一整塊的時間'), tr('bulk data: audio, video, storage, network', '大量資料：音訊、影像、儲存、網路')]],
      followups: [L('A UART at 3 Mbit/s drops bytes with interrupt-per-byte. What do you change?', 'UART 3 Mbit/s 用每 byte 中斷會掉資料，你會改什麼？')], tryIt: { tier: 'mcu', iface: 'spi', fault: 'spiOverrun' } }),
    xcard({ cat: 'os', title: L('Process states, queues and schedulers', '行程狀態、佇列與排程器'),
      points: [
        L('States: New → Ready → Running → Waiting (blocked on I/O / lock) → Ready … → Terminated.', '狀態：New → Ready → Running → Waiting（等 I/O / 鎖）→ Ready … → Terminated。'),
        L('Queues: job queue (all processes), ready queue (in memory, waiting for CPU), device queues (waiting for I/O).', '佇列：job queue（所有行程）、ready queue（已在記憶體、等 CPU）、device queue（等 I/O）。'),
        L('Short-term scheduler picks the next ready process (very often); long-term decides admission (degree of multiprogramming); medium-term swaps processes out and in.', '短期排程器挑下一個要執行的行程（非常頻繁）；長期排程器決定誰能進來（多工程度）；中期排程器負責換出 / 換入。'),
        L('Preemptive decisions happen on Running → Ready and Waiting → Ready; non-preemptive only on Running → Waiting and termination.', '搶占式決策發生在 Running → Ready 與 Waiting → Ready；非搶占式只在 Running → Waiting 與結束時。')],
      followups: [L('What is the difference between a mode switch and a context switch?', 'mode switch 和 context switch 有什麼差別？')], tryIt: { staff: 'pi' } }),
    xcard({ cat: 'os', diagram: 'memlayout', title: L('Process memory layout: text, data, bss, heap, stack', '行程記憶體配置：text、data、bss、heap、stack'),
      points: [
        L('.text (code, read-only) · .rodata (constants) · .data (initialised globals) · .bss (zero / uninitialised globals) · heap (grows up) · stack (grows down).', '.text（程式碼、唯讀）· .rodata（常數）· .data（有初值全域）· .bss（零 / 未初始化全域）· heap（往上長）· stack（往下長）。'),
        L('.bss takes no space in the executable: the loader (or MCU startup code) just zeroes it.', '.bss 在執行檔中不佔空間：載入器（或 MCU 的啟動程式）直接把它清零。'),
        L('Writing to .text or .rodata faults (segmentation fault / MPU fault).', '寫入 .text 或 .rodata 會出錯（segmentation fault / MPU fault）。'),
        L('Every process can use the same virtual addresses because the MMU maps them to different physical frames.', '每個行程都能用相同的虛擬位址，因為 MMU 會把它們映射到不同的實體頁框。')],
      code: `$ size firmware.elf
   text    data     bss     dec     hex filename
  48212    1024   20480   69716   11054 firmware.elf
# flash used = text + data ; RAM used = data + bss (+ heap + stack)`,
      followups: [L('Where do a static local variable, a string literal and a malloc\'d block live?', 'static 區域變數、字串常數、malloc 出來的記憶體各放在哪？'), L('Why do stack and heap grow toward each other?', '為什麼 stack 和 heap 要相向生長？')] }),
    xcard({ cat: 'os', title: L('Classic CPU scheduling algorithms', '經典 CPU 排程演算法'),
      points: [
        L('FCFS: simple, but the convoy effect (short jobs stuck behind a long one) gives long waits.', 'FCFS：簡單，但有護送效應（短工作卡在長工作後面），等待時間長。'),
        L('SJF gives the minimum average waiting time; its preemptive form is SRTF. It needs burst-length prediction.', 'SJF 平均等待時間最短；搶占式版本是 SRTF。需要預測 CPU burst 長度。'),
        L('Priority scheduling can starve low priorities: fix with aging.', '優先權排程可能讓低優先權餓死：用 aging 解決。'),
        L('Round Robin: time quantum q; small q → better response but more context switches. Multilevel (feedback) queues separate interactive and batch work.', 'Round Robin：時間片 q；q 小 → 反應快但切換多。多層（回饋）佇列把互動與批次工作分開。'),
        L('Criteria: CPU utilisation, throughput, turnaround, waiting and response time.', '評估準則：CPU 使用率、吞吐量、周轉時間、等待時間、反應時間。')],
      calc: { inputs: [
        { k: 'a', label: L('P1 burst (ms)', 'P1 burst（ms）'), v: 24, min: 1, max: 1000, step: 1 },
        { k: 'b', label: L('P2 burst (ms)', 'P2 burst（ms）'), v: 3, min: 1, max: 1000, step: 1 },
        { k: 'c', label: L('P3 burst (ms)', 'P3 burst（ms）'), v: 3, min: 1, max: 1000, step: 1 },
        { k: 'd', label: L('P4 burst (ms)', 'P4 burst（ms）'), v: 7, min: 1, max: 1000, step: 1 },
        { k: 'q', label: L('RR quantum (ms)', 'RR 時間片（ms）'), v: 4, min: 1, max: 1000, step: 1 }],
        out: (v) => {
          const bursts = [v.a, v.b, v.c, v.d].map(Math.round);
          const avgWait = (order) => { let t = 0, w = 0; order.forEach((b) => { w += t; t += b; }); return w / order.length; };
          const fcfs = avgWait(bursts);
          const sjf = avgWait([...bursts].sort((x, y) => x - y));
          const rem = [...bursts], fin = [0, 0, 0, 0];
          let t = 0, switches = 0, guard = 0;
          while (rem.some((r) => r > 0) && guard++ < 100000) for (let i = 0; i < 4; i++) if (rem[i] > 0) { const run = Math.min(Math.round(v.q), rem[i]); t += run; rem[i] -= run; switches++; if (!rem[i]) fin[i] = t; }
          const rr = fin.reduce((a, f, i) => a + f - bursts[i], 0) / 4;
          return [[L('FCFS avg waiting (P1→P4)', 'FCFS 平均等待（P1→P4）'), `${fcfs.toFixed(2)} ms`, fcfs > sjf * 1.5 ? 'warn' : ''], [L('SJF avg waiting', 'SJF 平均等待'), `${sjf.toFixed(2)} ms`, 'ok'],
            [L('RR avg waiting', 'RR 平均等待'), `${rr.toFixed(2)} ms`], [L('RR time slices used', 'RR 使用的時間片數'), String(switches)]];
        } },
      followups: [L('Why is SJF optimal for average waiting time, and why is it hard to implement?', '為什麼 SJF 的平均等待時間最佳？為什麼難以實作？')] }),
    xcard({ cat: 'os', title: L('Critical-section problem: 3 conditions, Peterson, TAS / CAS', '臨界區問題：三個條件、Peterson、TAS / CAS'),
      points: [
        L('A correct solution needs mutual exclusion, progress (no needless blocking when it is free) and bounded waiting (no starvation).', '正確的解法要滿足：互斥、進展（沒人用時不能無故擋人）、有限等待（不會餓死）。'),
        L('Unprotected critical section → race condition → data inconsistency.', '臨界區沒保護 → race condition → 資料不一致。'),
        L('Software: Peterson\'s algorithm (two threads, needs sequential consistency, so real CPUs need barriers). Hardware: test-and-set, compare-and-swap, or masking interrupts on a single core.', '軟體：Peterson 演算法（兩個執行緒，需要順序一致性，所以真實 CPU 要加屏障）。硬體：test-and-set、compare-and-swap，或單核上關中斷。'),
        L('OS tools: mutex (sleeps, has an owner), spinlock (busy-waits, short sections), semaphore (counter, no owner), RCU (read-mostly), monitor (lock + condition variables).', 'OS 工具：mutex（會睡、有擁有者）、spinlock（忙等、短臨界區）、semaphore（計數器、沒有擁有者）、RCU（多讀少寫）、monitor（鎖 + 條件變數）。')],
      code: `/* Peterson's algorithm for threads 0 and 1 */
volatile int flag[2], turn;

void lock(int i)
{
    int j = 1 - i;
    flag[i] = 1;
    turn = j;
    __sync_synchronize();          /* full barrier: needed on real CPUs */
    while (flag[j] && turn == j)
        ;                          /* busy wait */
}

void unlock(int i) { flag[i] = 0; }`,
      followups: [L('Show which of the three conditions a simple "if (!locked) locked = 1;" violates.', '說明簡單的「if (!locked) locked = 1;」違反三個條件中的哪一個。')], tryIt: { staff: 'rb' } }),
    xcard({ cat: 'os', title: L('Deadlock avoidance: the Banker\'s algorithm', '死結避免：銀行家演算法'),
      points: [
        L('Four ways to handle deadlock: prevention (break a Coffman condition), avoidance (stay in a safe state), detection (wait-for graph cycles) and recovery (kill or preempt).', '處理死結的四種方式：預防（破壞一個 Coffman 條件）、避免（保持在安全狀態）、偵測（等待圖找環）、恢復（終止或搶占）。'),
        L('Banker\'s: each process declares its maximum need; a request is granted only if the system stays in a safe state (some order lets everyone finish).', '銀行家：每個行程事先宣告最大需求；只有在系統仍處於安全狀態（存在一個讓所有人都能完成的順序）時才核准請求。'),
        L('Resource-allocation graph: no cycle → no deadlock; a cycle with single-instance resources → deadlock; with multiple instances → maybe.', '資源分配圖：沒有環 → 一定沒死結；單一實例資源有環 → 一定死結；多實例 → 可能死結。'),
        L('In firmware the practical tools are lock ordering, try-lock with timeouts and a watchdog as the last line of defence.', '韌體實務上用的是：固定上鎖順序、有逾時的 try-lock，以及最後一道防線 watchdog。')],
      calc: { inputs: [
        { k: 't', label: L('total instances', '資源總數'), v: 12, min: 1, max: 1000, step: 1 },
        { k: 'a1', label: L('P1 allocated', 'P1 已配置'), v: 5, min: 0, max: 1000, step: 1 }, { k: 'm1', label: L('P1 max', 'P1 最大需求'), v: 10, min: 0, max: 1000, step: 1 },
        { k: 'a2', label: L('P2 allocated', 'P2 已配置'), v: 2, min: 0, max: 1000, step: 1 }, { k: 'm2', label: L('P2 max', 'P2 最大需求'), v: 4, min: 0, max: 1000, step: 1 },
        { k: 'a3', label: L('P3 allocated', 'P3 已配置'), v: 2, min: 0, max: 1000, step: 1 }, { k: 'm3', label: L('P3 max', 'P3 最大需求'), v: 9, min: 0, max: 1000, step: 1 }],
        out: (v) => {
          const A = [v.a1, v.a2, v.a3].map(Math.round), M = [v.m1, v.m2, v.m3].map(Math.round);
          if (A.some((a, i) => a > M[i])) return [[L('error', '錯誤'), tr('allocated exceeds max', '已配置超過最大需求'), 'bad']];
          let avail = Math.round(v.t) - A.reduce((x, y) => x + y, 0);
          if (avail < 0) return [[L('error', '錯誤'), tr('more allocated than exists', '配置量超過資源總數'), 'bad']];
          const need = M.map((m, i) => m - A[i]), done = [false, false, false], seq = [];
          const start = avail;
          for (let round = 0; round < 3; round++) {
            const i = [0, 1, 2].find((k) => !done[k] && need[k] <= avail);
            if (i == null) break;
            done[i] = true; seq.push(`P${i + 1}`); avail += A[i];
          }
          const safe = seq.length === 3;
          return [[L('available now', '目前可用'), String(start)], [L('need (P1, P2, P3)', '仍需（P1、P2、P3）'), need.join(', ')],
            [L('state', '狀態'), safe ? tr(`SAFE: ${seq.join(' → ')}`, `安全：${seq.join(' → ')}`) : tr('UNSAFE: no order lets everyone finish', '不安全：找不到讓所有人完成的順序'), safe ? 'ok' : 'bad']];
        } },
      followups: [L('Why is the Banker\'s algorithm rarely used in real operating systems?', '為什麼真實作業系統很少使用銀行家演算法？')] }),
    xcard({ cat: 'os', title: L('From source code to a running program', '從原始碼到執行中的程式'),
      points: [
        L('Preprocess (#include, #define) → compile (to assembly, .s) → assemble (object file, .o) → link (resolve symbols, place sections) → load (map into memory, jump to the entry point).', '預處理（#include、#define）→ 編譯（組合語言 .s）→ 組譯（目的檔 .o）→ 連結（解析符號、安排區段）→ 載入（映射進記憶體、跳到進入點）。'),
        L('Static linking copies the library into the executable; dynamic linking resolves it at load / run time (.so / .dll) so it can be shared and updated.', '靜態連結把函式庫複製進執行檔；動態連結在載入 / 執行時才解析（.so / .dll），可以共用與單獨更新。'),
        L('Address binding: compile time (absolute code), load time (relocatable), execution time (with an MMU, the modern case).', '位址綁定：編譯時（絕對位址碼）、載入時（可重定位）、執行時（有 MMU，現代主流）。'),
        L('On an MCU the linker script places sections in flash / SRAM and the reset handler does the "loader" job: copy .data, zero .bss, call main().', 'MCU 上由 linker script 把區段放進 flash / SRAM，reset handler 負責「載入器」的工作：複製 .data、清 .bss、呼叫 main()。')],
      code: `gcc -E main.c -o main.i        # preprocess
gcc -S main.i -o main.s        # compile to assembly
gcc -c main.s -o main.o        # assemble
gcc main.o -o app -lm          # link (dynamic libm by default)
readelf -S app ; nm app ; ldd app ; objdump -d app`,
      followups: [L('An "undefined reference" error: which stage reports it and why?', '出現「undefined reference」錯誤是哪個階段報的？為什麼？')] }),
    xcard({ cat: 'os', title: L('Paging, demand paging and the page-fault path', '分頁、需求分頁與 page fault 流程'),
      points: [
        L('Paging uses fixed-size pages / frames (no external fragmentation, some internal); segmentation uses variable logical segments (external fragmentation). Modern systems page underneath.', '分頁用固定大小的頁 / 頁框（沒有外部碎片、有一點內部碎片）；分段用不定長度的邏輯段（有外部碎片）。現代系統底層都是分頁。'),
        L('Demand paging loads a page only when it is first touched; the valid bit in the page table tells the MMU whether the page is resident.', '需求分頁只在第一次存取時才載入；頁表的 valid 位元告訴 MMU 這頁是否在記憶體中。'),
        L('Copy-on-write: after fork both processes share read-only pages; the first write faults and copies only that page.', 'Copy-on-write：fork 之後兩個行程共用唯讀頁；第一次寫入時觸發 fault，只複製那一頁。'),
        L('Thrashing: too little memory for the working sets → constant paging. Fix: fewer processes, page-fault-frequency control, working-set model.', 'Thrashing：記憶體不足以容納工作集 → 不停換頁。解法：減少行程數、控制 page fault 頻率、工作集模型。')],
      steps: [
        [L('The CPU touches an address whose page is not resident. What happens?', 'CPU 存取的位址所在頁不在記憶體中，會發生什麼？'), L('The MMU walks the page table (after a TLB miss), finds the valid bit clear and raises a page-fault exception.', 'MMU（TLB miss 後）走訪頁表，發現 valid 位元為 0，觸發 page fault 例外。')],
        [L('What does the kernel check first?', '核心先檢查什麼？'), L('Whether the access is legal (inside a mapped region with the right permissions). If not → SIGSEGV / access violation.', '存取是否合法（在已映射的區域且權限正確）。不合法 → SIGSEGV / access violation。')],
        [L('Legal but not in memory. Next?', '合法但不在記憶體中，下一步？'), L('Find a free frame (or evict a victim with the replacement policy, writing it back if dirty), then read the page from disk / swap with DMA.', '找一個空頁框（或用置換策略挑一個犧牲頁，若是髒頁就先寫回），再用 DMA 從磁碟 / swap 讀進來。')],
        [L('And then?', '然後呢？'), L('Update the page table (valid = 1), and restart the faulting instruction as if nothing happened.', '更新頁表（valid = 1），重新執行剛才觸發 fault 的那條指令，就像沒發生過一樣。')]],
      followups: [L('Minor vs major page fault: what is the difference and how do you count them?', 'minor 與 major page fault 差在哪？怎麼統計？')] }),
    xcard({ cat: 'os', title: L('Page replacement: FIFO, LRU, OPT and Belady\'s anomaly', '頁面置換：FIFO、LRU、OPT 與 Belady 異常'),
      points: [
        L('FIFO evicts the oldest page; OPT evicts the page used furthest in the future (optimal, needs the future); LRU evicts the least recently used (good approximation of OPT); LFU evicts the least frequently used.', 'FIFO 換掉最早進來的頁；OPT 換掉未來最久才會用到的頁（最佳，但需要知道未來）；LRU 換掉最久沒用的頁（OPT 的好近似）；LFU 換掉使用次數最少的頁。'),
        L('Belady\'s anomaly: with FIFO, more frames can cause MORE faults. LRU and OPT (stack algorithms) never do.', 'Belady 異常：FIFO 增加頁框數反而可能讓 fault 變多。LRU 與 OPT（stack 演算法）不會。'),
        L('Real kernels approximate LRU with the clock / second-chance algorithm using the accessed bit.', '真實核心用 clock / second-chance 演算法搭配 accessed 位元來近似 LRU。')],
      calc: { inputs: [{ k: 'f', label: L('frames', '頁框數'), v: 3, min: 1, max: 8, step: 1 }],
        out: (v) => {
          const f = Math.round(v.f);
          const A = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
          const B = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
          const fifo = (r, n) => { const m = []; let x = 0; r.forEach((p) => { if (!m.includes(p)) { x++; if (m.length >= n) m.shift(); m.push(p); } }); return x; };
          const lru = (r, n) => { const m = []; let x = 0; r.forEach((p) => { const i = m.indexOf(p); if (i >= 0) m.splice(i, 1); else { x++; if (m.length >= n) m.shift(); } m.push(p); }); return x; };
          const opt = (r, n) => { const m = []; let x = 0; r.forEach((p, t) => { if (m.includes(p)) return; x++; if (m.length < n) { m.push(p); return; } let vi = 0, far = -1; m.forEach((q, i) => { const nx = r.indexOf(q, t + 1); const d = nx < 0 ? Infinity : nx; if (d > far) { far = d; vi = i; } }); m[vi] = p; }); return x; };
          const b1 = fifo(B, f), b2 = fifo(B, f + 1);
          return [[L('string A (20 refs): FIFO / LRU / OPT faults', '字串 A（20 次參考）：FIFO / LRU / OPT fault 數'), `${fifo(A, f)} / ${lru(A, f)} / ${opt(A, f)}`],
            [L(`string B: FIFO with ${f} vs ${f + 1} frames`, `字串 B：FIFO ${f} 個 vs ${f + 1} 個頁框`), `${b1} → ${b2}`, b2 > b1 ? 'bad' : ''],
            [L('Belady\'s anomaly?', 'Belady 異常？'), b2 > b1 ? tr('yes: more frames, more faults', '是：頁框變多 fault 反而變多') : tr('not at this frame count (try 3)', '這個頁框數沒有（試試 3）'), b2 > b1 ? 'bad' : 'ok']];
        } },
      followups: [L('Run the textbook string by hand with 3 frames under LRU and check the calculator.', '用 3 個頁框手算課本字串的 LRU，再用試算機對答案。')] }),
    xcard({ cat: 'arch', diagram: 'harvard', title: L('Von Neumann vs Harvard (and modified Harvard)', '馮紐曼 vs 哈佛（與修改型哈佛）'),
      points: [
        L('Von Neumann: instructions and data share one memory and one bus → the von Neumann bottleneck.', '馮紐曼：指令與資料共用一塊記憶體與一條匯流排 → 馮紐曼瓶頸。'),
        L('Harvard: separate instruction and data memories and buses → fetch and load / store in the same cycle; used by MCUs and DSPs.', '哈佛：指令與資料的記憶體、匯流排分開 → 同一週期可以取指令又讀寫資料；MCU 與 DSP 常用。'),
        L('Modern CPUs are modified Harvard: split L1 I / D caches inside, unified memory outside. Self-modifying or JIT code needs I-cache maintenance.', '現代 CPU 是修改型哈佛：內部 L1 I / D 快取分開、外部記憶體統一。自我修改或 JIT 程式需要做 I-cache 維護。')],
      followups: [L('Which pipeline hazard does a Harvard design remove?', '哈佛架構消除了哪一種管線 hazard？')] }),
    xcard({ cat: 'arch', title: L('ISA basics: RISC vs CISC, formats, addressing modes', 'ISA 基礎：RISC vs CISC、指令格式、定址模式'),
      points: [
        L('The ISA is the hardware / software contract: instructions, registers, addressing modes, data types, memory model (alignment, endianness).', 'ISA 是軟硬體之間的合約：指令、暫存器、定址模式、資料型別、記憶體模型（對齊、endianness）。'),
        L('RISC (ARM, RISC-V): fixed-length simple instructions, load / store architecture, many registers, pipeline-friendly. CISC (x86): variable-length complex instructions, decoded into RISC-like micro-ops inside.', 'RISC（ARM、RISC-V）：固定長度的簡單指令、load / store 架構、暫存器多、適合管線。CISC（x86）：可變長度的複雜指令，內部再解碼成類 RISC 的 micro-op。'),
        L('MIPS / RISC-V formats: R-type (register ops), I-type (immediates, loads), S / B / J-type (stores, branches, jumps). x0 is hard-wired to zero.', 'MIPS / RISC-V 格式：R-type（暫存器運算）、I-type（立即值、載入）、S / B / J-type（儲存、分支、跳躍）。x0 固定為 0。')],
      table: [[L('Addressing mode', '定址模式'), L('Example', '例子'), L('Operand is…', '運算元是…')],
        [tr('Immediate', '立即'), 'addi x1, x2, 4', tr('a constant inside the instruction', '指令內的常數')],
        [tr('Register', '暫存器'), 'add x1, x2, x3', tr('a register', '一個暫存器')],
        [tr('Base + displacement', '基底 + 位移'), 'lw x1, 100(x2)', tr('memory at x2 + 100', '位址 x2 + 100 的記憶體')],
        [tr('PC-relative', 'PC 相對'), 'beq x1, x2, label', tr('target = PC + offset', '目標 = PC + 偏移')]],
      followups: [L('Why can a RISC pipeline decode faster than an x86 front end?', '為什麼 RISC 管線的解碼比 x86 前端快？')] }),
    xcard({ cat: 'arch', title: L('Calling convention (ABI): caller- vs callee-saved', '呼叫慣例（ABI）：caller-saved vs callee-saved'),
      points: [
        L('The ABI fixes which registers carry arguments and return values, who preserves which registers, and how the stack is aligned.', 'ABI 規定哪些暫存器放參數與回傳值、誰負責保存哪些暫存器，以及堆疊如何對齊。'),
        L('Caller-saved (temporaries): the callee may overwrite them, so the caller saves them if it needs them after the call.', 'Caller-saved（暫存用）：被呼叫者可以覆寫，所以呼叫者若之後還要用，就要自己先存。'),
        L('Callee-saved: a function that uses them must save them in its prologue and restore them in its epilogue.', 'Callee-saved：函式若要使用，必須在開頭（prologue）保存、結尾（epilogue）還原。'),
        L('The split lets small leaf functions run without touching the stack at all.', '這樣劃分讓簡單的葉函式完全不用碰堆疊。')],
      table: [[L('ABI', 'ABI'), L('Arguments / return', '參數 / 回傳'), 'Caller-saved', 'Callee-saved'],
        ['RISC-V', 'a0–a7 / a0–a1', 't0–t6, a0–a7, ra', 's0–s11, sp'],
        ['ARM AAPCS (32-bit)', 'r0–r3 / r0–r1', 'r0–r3, r12, lr', 'r4–r11, sp'],
        ['AArch64', 'x0–x7 / x0', 'x0–x18', 'x19–x29, sp'],
        ['x86-64 System V', 'rdi, rsi, rdx, rcx, r8, r9 / rax', 'rax, rcx, rdx, rsi, rdi, r8–r11', 'rbx, rbp, r12–r15']],
      code: `# RISC-V: a non-leaf function that keeps a value across a call
foo:  addi sp, sp, -16
      sw   ra, 12(sp)        # return address (caller-saved, but we call bar)
      sw   s0,  8(sp)        # callee-saved: we must preserve it
      mv   s0, a0            # keep the argument across the call
      call bar
      add  a0, a0, s0
      lw   s0,  8(sp)
      lw   ra, 12(sp)
      addi sp, sp, 16
      ret`,
      followups: [L('What does an ISR have to save that a normal function does not?', 'ISR 需要保存哪些一般函式不用保存的東西？')] }),
    xcard({ cat: 'arch', title: L('Parallelism: ILP, DLP, TLP (SIMD, SMT, multi-core)', '平行處理：ILP、DLP、TLP（SIMD、SMT、多核）'),
      points: [
        L('ILP: overlap instructions in one core: pipelining, superscalar issue, out-of-order execution.', 'ILP：在單一核心內讓指令重疊：管線化、超純量發射、亂序執行。'),
        L('DLP: one instruction on many data elements: SIMD (SSE / AVX, NEON / SVE) and, at the extreme, GPUs.', 'DLP：一條指令處理多筆資料：SIMD（SSE / AVX、NEON / SVE），極致就是 GPU。'),
        L('TLP: different threads in parallel: multi-core, and SMT / Hyper-Threading (two register sets share one core’s units).', 'TLP：不同執行緒平行：多核心，以及 SMT / Hyper-Threading（兩組暫存器共用一個核心的執行單元）。'),
        L('Patterson & Hennessy’s great ideas: make the common case fast, parallelism, pipelining, prediction, memory hierarchy, redundancy, abstraction.', 'Patterson & Hennessy 的設計理念：讓常態情況變快、平行化、管線化、預測、記憶體階層、冗餘、抽象化。')],
      code: `/* DLP with ARM NEON: add 4 floats per instruction */
#include <arm_neon.h>
void add4(float *d, const float *a, const float *b, int n)
{
    for (int i = 0; i < n; i += 4)
        vst1q_f32(d + i, vaddq_f32(vld1q_f32(a + i), vld1q_f32(b + i)));
}`,
      followups: [L('Why did clock frequency stop scaling, pushing designs toward multi-core?', '為什麼時脈不再上升，迫使設計轉向多核心？')] }),
    xcard({ cat: 'arch', diagram: 'pipeline', title: L('Five-stage datapath: from single-cycle to pipelined', '五級資料路徑：從單週期到管線化'),
      points: [
        L('IF → ID → EX → MEM → WB. A single-cycle CPU does all five in one long cycle sized for the slowest instruction (lw).', 'IF → ID → EX → MEM → WB。單週期 CPU 在一個長週期內做完五步，週期長度由最慢的指令（lw）決定。'),
        L('Pipelining overlaps five instructions; pipeline registers hold each one’s state; throughput approaches one instruction per cycle.', '管線化讓五條指令重疊；管線暫存器保存各自的狀態；吞吐量接近每週期一條指令。'),
        L('Hazards: structural (one memory port → Harvard / split caches), data (forwarding, stall for load-use), control (prediction, flush).', 'Hazard：結構（單一記憶體埠 → 哈佛 / 分開快取）、資料（forwarding、load-use 要停頓）、控制（預測、清除）。')],
      followups: [L('Count the cycles for the four instructions in the diagram with and without forwarding.', '算出圖中四條指令在有與沒有 forwarding 時各需要幾個週期。')] }),
    xcard({ cat: 'embedded', diagram: 'nvme', title: L('Inside an SSD: firmware interrupts vs host interrupts', 'SSD 內部：韌體中斷 vs 主機中斷'),
      points: [
        L('Local (inside the SoC): an IP block finishes something (PCIe DMA done, NVMe command parsed) and interrupts a firmware core through the SoC interrupt controller; very low latency.', '本地（SoC 內部）：某個 IP 完成工作（PCIe DMA 完成、NVMe 命令解析完）後，經 SoC 中斷控制器中斷韌體核心；延遲極低。'),
        L('Host → SSD: the host writes the SQ doorbell; that write triggers the NVMe IP, which interrupts firmware: "new commands in the SQ".', '主機 → SSD：主機寫 SQ 門鈴；這個寫入觸發 NVMe IP，再中斷韌體：「SQ 有新命令」。'),
        L('SSD → host: when the command is done, firmware has the PCIe IP send an MSI-X message, which crosses the link and becomes a host CPU interrupt.', 'SSD → 主機：命令完成後，韌體讓 PCIe IP 送出 MSI-X 訊息，經過連結變成主機 CPU 的中斷。'),
        L('Firmware often polls hot queues instead of taking an interrupt per command, just like the host does at high IOPS.', '韌體常對繁忙的佇列改用輪詢，不再每個命令都中斷，就像主機在高 IOPS 時一樣。')],
      followups: [L('Where would you add a timestamp to measure command latency inside the drive?', '要量測碟內命令延遲，你會在哪裡加時間戳？')], tryIt: { tier: 'ssd', iface: 'dma' } }),
    xcard({ cat: 'quant', diagram: 'zerocopy', title: L('Counting copies: read/send vs mmap vs sendfile vs zero copy', '數複製次數：read/send vs mmap vs sendfile vs 零拷貝'),
      points: [
        L('A classic question: serve a file over the network. read() + send() copies twice on the CPU (page cache → user → socket) and crosses user / kernel four times.', '經典題：把檔案經網路送出。read() + send() 會用 CPU 複製兩次（page cache → 使用者 → socket），並在使用者 / 核心間切換四次。'),
        L('mmap removes one copy; sendfile keeps the data in the kernel (2 switches); with a scatter-gather NIC the CPU copies nothing.', 'mmap 省掉一次複製；sendfile 讓資料留在核心（2 次切換）；網卡支援 scatter-gather 時 CPU 完全不用複製。'),
        L('Each CPU copy costs time (~10 GB/s per core) and 2× the bytes in DRAM traffic; at 100 Gbit/s that is more than a core per copy.', '每次 CPU 複製都要花時間（每核心約 10 GB/s），還有 2 倍位元組的 DRAM 流量；100 Gbit/s 時每次複製就要超過一顆核心。'),
        L('How to optimise anywhere: share buffers instead of copying (dma-buf, fixed buffers), let devices DMA where the data is needed, batch to cut syscalls, poll when events are frequent.', '各處通用的優化：用共享緩衝取代複製（dma-buf、固定緩衝）、讓裝置直接 DMA 到需要資料的地方、批次處理減少系統呼叫、事件頻繁時改輪詢。')],
      calc: { inputs: [
        { k: 'rate', label: L('throughput (MB/s)', '吞吐量（MB/s）'), v: 5000, min: 1, max: 1e6, step: 1 },
        { k: 'mem', label: L('memcpy per core (GB/s)', '每核心 memcpy（GB/s）'), v: 10, min: 0.5, max: 200, step: 0.5 },
        { k: 'kb', label: L('bytes per call (KB)', '每次呼叫資料量（KB）'), v: 64, min: 0.5, max: 1e6, step: 0.5 },
        { k: 'sw', label: L('cost per user / kernel switch (µs)', '每次使用者 / 核心切換成本（µs）'), v: 0.5, min: 0.01, max: 100, step: 0.01 }],
        out: (v) => {
          const calls = v.rate * 1000 / v.kb;
          const cost = (cpu, sw) => cpu * v.rate / (v.mem * 1000) * 100 + calls * sw * v.sw / 1e6 * 100;
          const rows = [['read() + send()', 2, 4], ['mmap() + send()', 1, 4], ['sendfile()', 1, 2], ['sendfile() + SG-DMA', 0, 2]];
          return rows.map(([n, cpu, sw]) => { const c = cost(cpu, sw); const ct = c > 100 ? tr(`${(c / 100).toFixed(2)} cores`, `${(c / 100).toFixed(2)} 顆核心`) : `${c.toFixed(1)} % ${tr('of a core', '（一顆核心）')}`; return [n, `${ct} · DRAM ${((2 + 2 * cpu) * v.rate / 1000).toFixed(1)} GB/s`, c > 100 ? 'bad' : c > 30 ? 'warn' : 'ok']; });
        } },
      followups: [L('How many copies and switches does your logging path make per message?', '你的 log 路徑每則訊息會複製幾次、切換幾次？'), L('Why might sendfile not be zero-copy on your NIC?', '為什麼在你的網卡上 sendfile 可能不是零拷貝？')], tryIt: { tier: 'ai', iface: 'bounce' } }),

    /* ---------------- Lidar, photonics & autonomy ---------------- */
    xcard({ cat: 'sensing', title: L('Lidar: pulsed ToF vs FMCW', '光達：脈衝 ToF vs FMCW'),
      points: [L('Pulsed ToF: fire a ns pulse, time the echo, d = c·t / 2. 200 m is a 1.33 µs round trip; 1 ns of timing error = 15 cm.', '脈衝 ToF：打一發奈秒脈衝，量回波時間，d = c·t / 2。200 m 往返 1.33 µs；1 ns 計時誤差 = 15 cm。'),
        L('SPAD receivers count single photons; many shots are histogrammed and the peak is the range. Sunlight and other lidars add background counts.', 'SPAD 接收器計數單一光子；多發累積成直方圖，峰值就是距離。陽光與其他光達會增加背景計數。'),
        L('Max unambiguous range = c / (2·PRF): firing faster than the echo returns makes far objects alias to near ranges, unless pulses are coded.', '最大無歧義距離 = c / (2·PRF)：打得比回波回來還快，遠處物體會被誤判成近距離，除非對脈衝編碼。'),
        L('FMCW: send a frequency chirp, mix the echo with the local laser. Beat frequency ∝ range, Doppler shift = radial speed for every point; coherent detection rejects sunlight and other lidars.', 'FMCW：發出頻率 chirp，把回波和本地雷射混頻。拍頻 ∝ 距離，都卜勒偏移 = 每個點的徑向速度；同調偵測不受陽光與其他光達干擾。'),
        L('FMCW needs a narrow-linewidth, linear-chirp 1550 nm laser and coherent receivers: a natural fit for silicon photonics, but costlier today.', 'FMCW 需要窄線寬、chirp 線性的 1550 nm 雷射與同調接收器：很適合矽光子整合，但目前成本較高。')],
      table: [[L('', ''), 'ToF', 'FMCW'],
        [tr('Range from', '距離來自'), tr('echo time', '回波時間'), tr('beat frequency', '拍頻')],
        [tr('Velocity', '速度'), tr('differentiate frames', '跨幀微分'), tr('per point, instant', '每點即時')],
        [tr('Interference', '干擾'), tr('needs coding / filtering', '需要編碼 / 濾波'), tr('coherent, naturally robust', '同調，天生抗干擾')],
        [tr('Typical wavelength', '常見波長'), '905 nm (or 1550 nm)', '1550 nm']],
      calc: { inputs: [
        { k: 'd', label: L('distance (m)', '距離（m）'), v: 200, min: 0.1, max: 2000, step: 0.1 },
        { k: 'bin', label: L('timing bin (ps)', '計時解析度（ps）'), v: 250, min: 1, max: 10000, step: 1 },
        { k: 'prf', label: L('pulse rate (kHz)', '脈衝頻率（kHz）'), v: 500, min: 1, max: 10000, step: 1 }],
        out: (v) => {
          const C = 299792458, rmax = C / (2 * v.prf * 1000);
          return [[L('round trip', '往返時間'), `${(2 * v.d / C * 1e9).toFixed(1)} ns`],
            [L('range per bin', '每格距離'), `${(C * v.bin * 1e-12 / 2 * 100).toFixed(2)} cm`],
            [L('max unambiguous range', '最大無歧義距離'), `${rmax.toFixed(0)} m`, rmax >= v.d ? 'ok' : 'bad']];
        } },
      followups: [L('Why does a lidar lose range when it faces the sun?', '為什麼光達朝太陽時測距會變短？'), L('How would you detect and reject another car\'s lidar pulses?', '你會怎麼偵測並排除別台車的光達脈衝？')],
      tryIt: { px: 'lidar', part: 'l_tdc' } }),
    xcard({ cat: 'sensing', title: L('905 nm vs 1550 nm lidar', '光達 905 nm vs 1550 nm'),
      points: [L('905 nm: cheap GaAs lasers and silicon SPAD / SiPM detectors from CMOS fabs. But the eye focuses 905 nm onto the retina, so Class 1 caps the pulse energy → range.', '905 nm：便宜的 GaAs 雷射，加上 CMOS 晶圓廠做的矽 SPAD / SiPM。但眼睛會把 905 nm 聚焦到視網膜，Class 1 限制了脈衝能量 → 限制距離。'),
        L('1550 nm: absorbed in the cornea / lens, so eye-safe limits allow far more energy (often cited as orders of magnitude) → longer range. Needs fibre lasers and InGaAs (or Ge) detectors: more expensive.', '1550 nm：在角膜 / 水晶體就被吸收，眼睛安全上限允許多很多的能量（常說高好幾個數量級）→ 量得更遠。需要光纖雷射與 InGaAs（或 Ge）偵測器：比較貴。'),
        L('1550 nm is absorbed more by water: rain and fog hurt it somewhat more per metre, partly offset by the higher power.', '1550 nm 更容易被水吸收：雨霧中每公尺的衰減比較大，部分被較高功率抵銷。'),
        L('Camera sensors can be damaged by high-power lidar beams at some wavelengths: a known integration issue.', '高功率光達光束在某些波長可能損傷相機感測器：已知的整合問題。')],
      table: [[L('', ''), '905 nm', '1550 nm'],
        [tr('Detector', '偵測器'), 'Si SPAD / SiPM / APD', 'InGaAs / Ge APD'],
        [tr('Laser', '雷射'), 'EEL / VCSEL', tr('fibre laser / DFB + amp', '光纖雷射 / DFB + 放大器')],
        [tr('Eye-safe power', '眼睛安全功率'), tr('low', '低'), tr('much higher', '高很多')],
        [tr('Cost', '成本'), tr('lower', '較低'), tr('higher', '較高')]],
      followups: [L('Why does wavelength choice change the detector technology?', '為什麼波長選擇會改變偵測器技術？')],
      tryIt: { px: 'lidar', part: 'l_laser' } }),
    xcard({ cat: 'sensing', title: L('PTP / gPTP time sync for sensor fusion', '感測融合的 PTP / gPTP 時間同步'),
      points: [L('Fusion must know when each measurement happened. At 30 m/s, 1 ms of time error = 3 cm of position error; 10 ms = 30 cm.', '融合必須知道每筆量測發生的時間。30 m/s 時，1 ms 時間誤差 = 3 cm 位置誤差；10 ms = 30 cm。'),
        L('PTP exchange: master sends Sync at t1 (received t2), slave sends Delay_Req at t3 (received t4). offset = ((t2−t1) − (t4−t3)) / 2, delay = ((t2−t1) + (t4−t3)) / 2.', 'PTP 交換：主時鐘在 t1 送 Sync（t2 收到），從時鐘在 t3 送 Delay_Req（t4 收到）。offset = ((t2−t1) − (t4−t3)) / 2，delay = ((t2−t1) + (t4−t3)) / 2。'),
        L('The formula assumes a symmetric path. Asymmetry (different PHY latency each way) becomes a constant offset error you cannot see from the protocol.', '公式假設路徑對稱。不對稱（兩個方向 PHY 延遲不同）會變成協定本身看不到的固定誤差。'),
        L('gPTP (IEEE 802.1AS) is the automotive / TSN profile: every bridge is time-aware, peer-delay per link, hardware timestamps in the MAC / PHY, sub-µs accuracy.', 'gPTP（IEEE 802.1AS）是車用 / TSN 版本：每個橋接器都感知時間，每條連結量 peer delay，MAC / PHY 硬體時間戳，精度次微秒。'),
        L('Lidars also phase-lock their spin to the PPS / PTP second, so the scan sweeps past each camera at a predictable time.', '光達也會把旋轉相位鎖到 PPS / PTP 秒，讓掃描在可預期的時間掃過每台相機的視野。')],
      steps: [
        [L('Lidar and camera objects are offset when the car turns, fine when driving straight. Why?', '車子轉彎時光達和相機的物體會錯開，直走時正常，為什麼？'), L('Classic time misalignment: the error only shows when the scene moves relative to the sensors (yaw). Compare timestamps, not just extrinsic calibration.', '典型的時間沒對齊：只有場景相對感測器移動（轉向）時才看得出來。要比對時間戳，不只是外參校正。')],
        [L('How do you check the clocks?', '怎麼檢查時鐘？'), L('Read PTP state on each device (offset from master, path delay, port state). Then a physical test: flash an LED seen by camera and timestamp it against PPS.', '讀每個裝置的 PTP 狀態（與主時鐘的 offset、路徑延遲、埠狀態）。再做實體測試：用相機拍閃爍 LED，與 PPS 比對時間戳。')],
        [L('PTP says offset is 50 ns, but data is still 2 ms late.', 'PTP 顯示 offset 只有 50 ns，但資料還是晚了 2 ms。'), L('The clock is right but the timestamp is taken at the wrong moment: on packet arrival in software instead of at exposure / firing time. Fix the timestamp point.', '時鐘是對的，但時間戳打錯時機：在軟體收到封包時才打，而不是在曝光 / 發射時打。要修正打時間戳的位置。')]],
      calc: { inputs: [
        { k: 't1', label: L('t1: Sync sent (ns)', 't1：送出 Sync（ns）'), v: 1000, min: 0, max: 1e9, step: 1 },
        { k: 't2', label: L('t2: Sync received (ns)', 't2：收到 Sync（ns）'), v: 1650, min: 0, max: 1e9, step: 1 },
        { k: 't3', label: L('t3: Delay_Req sent (ns)', 't3：送出 Delay_Req（ns）'), v: 5000, min: 0, max: 1e9, step: 1 },
        { k: 't4', label: L('t4: Delay_Req received (ns)', 't4：收到 Delay_Req（ns）'), v: 5150, min: 0, max: 1e9, step: 1 },
        { k: 'spd', label: L('vehicle speed (km/h)', '車速（km/h）'), v: 60, min: 0, max: 300, step: 1 }],
        out: (v) => {
          const off = ((v.t2 - v.t1) - (v.t4 - v.t3)) / 2, dly = ((v.t2 - v.t1) + (v.t4 - v.t3)) / 2;
          const err = Math.abs(off) * 1e-9 * v.spd / 3.6 * 100;
          return [[L('offset (slave − master)', 'offset（從 − 主）'), `${off.toFixed(0)} ns`], [L('mean path delay', '平均路徑延遲'), `${dly.toFixed(0)} ns`],
            [L('position error if uncorrected', '未修正時的位置誤差'), `${err < 0.01 ? err.toExponential(1) : err.toFixed(3)} cm`, err < 1 ? 'ok' : 'warn']];
        } },
      followups: [L('What happens to fusion when the grandmaster fails over?', '主時鐘切換時融合會發生什麼事？'), L('Why use hardware timestamps instead of software ones?', '為什麼要用硬體時間戳，而不是軟體時間戳？')],
      tryIt: { px: 'avflow', part: 'a_switch' } }),
    xcard({ cat: 'sensing', title: L('Point-cloud bandwidth and logging', '點雲頻寬與資料記錄'),
      points: [L('Bandwidth = points/s × returns × bytes per return. A ~1.3 M point/s lidar with dual returns at 12 B is ~31 MB/s ≈ 250 Mb/s.', '頻寬 = 每秒點數 × 回波數 × 每個回波的 bytes。每秒約 1.3 M 點、雙回波、每個 12 B，大約 31 MB/s ≈ 250 Mb/s。'),
        L('UDP bursts per firing sequence: size switch buffers and socket buffers for the burst, not the average.', '每個發射序列都是 UDP 爆量：交換器與 socket 緩衝要以爆量來設計，不是平均。'),
        L('Receive path: NIC RSS / multiple queues, big rmem, pinned cores, zero-copy into the fusion buffer. Count drops at NIC, kernel and app.', '接收路徑：NIC RSS / 多佇列、加大 rmem、綁定核心、零拷貝進融合緩衝。在 NIC、kernel 與應用三處都要統計丟包。'),
        L('Cameras dominate raw bytes (13 × multi-MP × 30 fps). Logging everything is TB per hour: log on triggers, compress, upload selectively.', '原始資料量主要來自相機（13 顆 × 數百萬畫素 × 30 fps）。全部記錄每小時是 TB 等級：依觸發記錄、壓縮、選擇性上傳。')],
      calc: { inputs: [
        { k: 'pps', label: L('points / s per lidar (M)', '每顆光達每秒點數（M）'), v: 1.3, min: 0.01, max: 50, step: 0.01 },
        { k: 'ret', label: L('returns per point', '每點回波數'), v: 2, min: 1, max: 4, step: 1 },
        { k: 'bytes', label: L('bytes per return', '每個回波 bytes'), v: 12, min: 2, max: 64, step: 1 },
        { k: 'n', label: L('lidars', '光達數量'), v: 4, min: 1, max: 20, step: 1 }],
        out: (v) => {
          const per = v.pps * 1e6 * v.ret * v.bytes, mb = per * 8 / 1e6;
          return [[L('per lidar', '每顆光達'), `${(per / 1e6).toFixed(1)} MB/s (${mb.toFixed(0)} Mb/s)`],
            [L('1000BASE-T1 load', '1000BASE-T1 負載'), `${(mb / 10).toFixed(0)} %`, mb < 700 ? 'ok' : mb < 1000 ? 'warn' : 'bad'],
            [L('all lidars per hour', '全部光達每小時'), `${(per * v.n * 3600 / 1e9).toFixed(0)} GB`]];
        } },
      followups: [L('Where would you drop data first when the link saturates?', '連結飽和時你會先丟哪些資料？')],
      tryIt: { px: 'avflow', part: 'a_storage' } }),
    xcard({ cat: 'sensing', title: L('Co-packaged optics (CPO) vs pluggables', '共同封裝光學（CPO）vs 可插拔光模組'),
      points: [L('Pluggable: ASIC SerDes drives ~20 cm of PCB + connector to the front-panel module, which has its own DSP to clean the signal. Easy to replace, but ~15 pJ/bit end to end.', '可插拔：ASIC SerDes 推約 20 cm 的 PCB 與連接器到前面板模組，模組再用自己的 DSP 整理訊號。容易更換，但端到端約 15 pJ/bit。'),
        L('CPO: optical engines sit on the same package, millimetres from the ASIC. Short-reach SerDes, no DSP, no long trace → roughly 3× less optics power (public claims vary by vendor).', 'CPO：光學引擎放在同一個封裝上，離 ASIC 只有幾毫米。短距 SerDes、沒有 DSP、沒有長走線 → 光學功耗大約省到三分之一（各廠公開數字不同）。'),
        L('Silicon photonics engine: PIC (waveguides, micro-ring or Mach-Zehnder modulators, Ge photodetectors, fibre couplers) + EIC (drivers, TIAs) stacked together.', '矽光子引擎：PIC（波導、微環或馬赫-曾德調變器、鍺光偵測器、光纖耦合器）加 EIC（驅動器、TIA）疊在一起。'),
        L('Lasers stay outside in a front-panel external laser source (ELS): they are the least reliable part and need to be replaceable and kept cool.', '雷射留在外面，放在前面板的外部雷射光源（ELS）：雷射最不可靠，要能更換，也要保持低溫。'),
        L('Trade-offs: serviceability (no hot-swap of an engine), known-good-engine yield, fibre attach and handling, thermal crosstalk into micro-rings, and new test flows.', '取捨：可維修性（引擎不能熱插拔）、引擎良率、光纖接合與處理、熱對微環的影響，以及新的測試流程。')],
      table: [[L('', ''), L('Pluggable', '可插拔'), 'CPO'],
        [tr('Electrical reach', '電訊號距離'), '~15–25 cm', tr('mm', '毫米級')],
        [tr('DSP / retimer', 'DSP / retimer'), tr('yes', '有'), tr('no', '沒有')],
        [tr('Optics power', '光學功耗'), tr('~15 pJ/bit', '約 15 pJ/bit'), tr('~5 pJ/bit', '約 5 pJ/bit')],
        [tr('Field replace', '現場更換'), tr('hot-swap module', '熱插拔模組'), tr('replace ELS only', '只能換 ELS')]],
      calc: { inputs: [
        { k: 'tbps', label: L('switch bandwidth (Tb/s)', '交換頻寬（Tb/s）'), v: 102.4, min: 1, max: 1000, step: 0.1 },
        { k: 'pl', label: L('pluggable (pJ/bit)', '可插拔（pJ/bit）'), v: 15, min: 1, max: 50, step: 0.5 },
        { k: 'cpo', label: L('CPO (pJ/bit)', 'CPO（pJ/bit）'), v: 5, min: 0.5, max: 50, step: 0.5 }],
        out: (v) => {
          const a = v.tbps * v.pl, b = v.tbps * v.cpo;
          return [[L('pluggable optics', '可插拔光學功耗'), `${a.toFixed(0)} W`], [L('CPO optics', 'CPO 光學功耗'), `${b.toFixed(0)} W`],
            [L('saved per switch', '每台省下'), `${(a - b).toFixed(0)} W (${((1 - b / a) * 100).toFixed(0)} %)`, b < a ? 'ok' : 'warn']];
        } },
      followups: [L('Why keep the laser outside the package?', '為什麼雷射要放在封裝外面？'), L('What is LPO and how does it compare to CPO?', 'LPO 是什麼？跟 CPO 比起來如何？')],
      tryIt: { px: 'cpo', part: 'o_oe' } }),
    xcard({ cat: 'sensing', title: L('Optical module bring-up: CMIS and DOM', '光模組除錯：CMIS 與 DOM'),
      points: [L('CMIS is the management interface of QSFP-DD / OSFP modules: an I²C memory map with pages for identity, module state machine, per-lane data-path state, alarms / warnings and DOM.', 'CMIS 是 QSFP-DD / OSFP 模組的管理介面：I²C 記憶體映射，分頁放識別資訊、模組狀態機、每通道 data path 狀態、告警 / 警告與 DOM。'),
        L('DOM (digital optical monitoring): temperature, supply voltage, per-lane TX bias, TX power and RX power, each with high / low alarm and warning thresholds.', 'DOM（數位光學監控）：溫度、供電電壓、每通道 TX 偏壓、發送與接收光功率，各自有高 / 低告警與警告門檻。'),
        L('Host flow: detect presence → read identity → set application (speed / lanes) → release low-power mode → wait for ModuleReady → enable data paths → check DataPathActivated.', '主機流程：偵測插入 → 讀識別 → 設定 application（速度 / 通道）→ 解除低功耗模式 → 等 ModuleReady → 啟用 data path → 確認 DataPathActivated。'),
        L('The BMC / switch OS polls dozens of modules over muxed I²C: keep polling budgets, handle NACKs and clock stretching, and never block the data plane on it.', 'BMC / 交換器作業系統透過多工 I²C 輪詢數十顆模組：控制輪詢預算、處理 NACK 與 clock stretching，絕不能讓它卡住資料面。')],
      steps: [
        [L('Link is down on one port. First read?', '某個埠連結斷了，第一個讀什麼？'), L('Module state and per-lane flags: TX fault, RX LOS, LOL (loss of lock), then RX power vs threshold.', '模組狀態與每通道旗標：TX fault、RX LOS、LOL（失鎖），再看收光功率與門檻比較。')],
        [L('RX power is very low on all lanes.', '所有通道收光功率都很低。'), L('Fibre problem: dirty / damaged connector, wrong polarity, or the far-end TX is off. Check the far end\'s TX power and clean both ends.', '光纖問題：連接器髒污 / 損壞、極性接反，或對端 TX 沒開。檢查對端發送功率並清潔兩端。')],
        [L('RX power is fine, but the link flaps under load.', '收光功率正常，但負載高時連結會斷斷續續。'), L('Look at module temperature and pre-FEC BER over time. Rising temperature with rising BER → cooling or laser ageing.', '看模組溫度與 pre-FEC BER 的變化。溫度上升、BER 也上升 → 散熱問題或雷射老化。')]],
      followups: [L('Why is I²C a bottleneck in a 64-port switch?', '為什麼 I²C 在 64 埠交換器上會成為瓶頸？')],
      tryIt: { px: 'cpo', part: 'o_cmis' } }),
    card('sensing', L('Redundancy in a driverless car', '無人車的冗餘設計'),
      [L('No human backup, so every safety-critical chain needs a second path: compute (main + fallback), power (two LV networks), steering and braking (dual-channel by-wire), network paths and clocks.', '沒有人類當備援，所以每條安全關鍵鏈都要有第二條路：運算（主 + 備援）、電源（兩套低壓網路）、轉向與煞車（雙通道線控）、網路路徑與時鐘。'),
        L('Sensor diversity is redundancy too: camera, lidar and radar fail differently (glare, rain, multipath), so fusion can cross-check.', '感測器多樣性本身就是冗餘：相機、光達、雷達的失效方式不同（眩光、雨、多路徑），融合時可以互相驗證。'),
        L('Fallback goal is a minimal-risk condition (pull over / stop safely), not full driving. It must work with the main computer dead.', '備援的目標是最小風險狀態（靠邊 / 安全停車），不是完整駕駛；主電腦掛掉時也必須能做到。'),
        L('Look for common-cause failures: one fuse, one connector, one clock, one software library shared by both paths.', '找共因失效：兩條路共用同一個保險絲、接頭、時鐘或軟體函式庫。'),
        L('Standards vocabulary: ISO 26262 (functional safety, ASIL), ISO 21448 SOTIF (performance limits), UL 4600 (autonomy safety case).', '標準用語：ISO 26262（功能安全、ASIL）、ISO 21448 SOTIF（性能限制）、UL 4600（自駕安全論證）。')],
      [L('How would you test that the fallback really is independent?', '你怎麼測試備援真的獨立？'), L('What should happen when the remote-assistance link drops?', '遠端協助連線斷掉時應該怎樣？')], null, { px: 'avflow', part: 'a_fallback' }),
  ];

  /* ---------------- UI ---------------- */

  /** Follow-up questions, each with its reference answer folded underneath. */
  function followBlock(c, open) {
    if (!c.followups || !c.followups.length) return null;
    const fq = htmlEl('div', { class: 'kb-follow' });
    const head = htmlEl('div', { class: 'kb-follow-head' });
    head.append(htmlEl('span', { class: 'fixes-label' }, tr('Follow-up questions · click for the answer', '延伸追問 · 點題目看解答')));
    // ?qa=1 opens every answer (handy for links and screenshots)
    const openAll = open || new URLSearchParams(location.search).get('qa') === '1';
    const items = c.followups.map((f) => (CF.answers ? CF.answers.qa(f, openAll) : htmlEl('p', null, '❓ ' + T(f))));
    if (CF.answers && items.length) {
      const all = htmlEl('button', { type: 'button', class: 'btn ghost kb-qa-all' }, openAll ? tr('Hide all answers', '全部收合') : tr('Show all answers', '全部展開'));
      all.addEventListener('click', () => { const on = items.some((d) => !d.open); items.forEach((d) => { d.open = on; }); all.textContent = on ? tr('Hide all answers', '全部收合') : tr('Show all answers', '全部展開'); });
      head.append(all);
    }
    fq.append(head, ...items);
    return fq;
  }

  function tryIt(c) {
    const t = c.tryIt;
    if (!t) return;
    if (t.staff && CF.staffLab) { CF.staffLab.setMode('staff'); CF.staffLab.setScenario(t.staff); document.getElementById('faultPanel').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.la && CF.logicAnalyzer) {
      const la = CF.logicAnalyzer;
      la.setProtocol(t.la === 'i2c' ? 'i2c' : 'spi');
      la.setMismatch(t.la === 'mismatch');
      la.toggle(true);
      return;
    }
    if (t.dvfs) { document.getElementById('dvfsPanel').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.coh && CF.coherencyThermal) {
      if (CF.coherencyThermal.setDir) CF.coherencyThermal.setDir(t.coh); else CF.coherencyThermal.COH.dir = t.coh;
      CF.coherencyThermal.run('none');
      document.getElementById('coherencyPanel').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (t.boot && CF.bootFlow) { document.getElementById('bootPanel').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.px && CF.productExplorer) {
      CF.productExplorer.setView(t.px);
      if (t.part) CF.productExplorer.find(t.part); // find() also ends a running quiz and falls back to 2D if the part has no 3D box
      document.getElementById('explorerPanel').scrollIntoView({ behavior: 'smooth' });
      return;
    }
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

  /** Deep-dive drill: the interviewer asks, you think, then reveal; five levels deep. */
  function renderDrill(c, d) {
    const D = c.drill, N = D.layers.length;
    const box = htmlEl('div', { class: 'kb-drill' });
    const meter = htmlEl('div', { class: 'kb-drill-meter', 'aria-hidden': 'true' });
    const flow = htmlEl('div', { class: 'kb-drill-flow' });
    const btns = htmlEl('div', { class: 'kb-step-btns' });
    const go = htmlEl('button', { type: 'button', class: 'btn' });
    const all = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Show all levels', '全部展開'));
    const reset = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Start over', '重來'));
    btns.append(go, all, reset);
    box.append(htmlEl('span', { class: 'fixes-label' }, tr('Senior interviewer drill · answer each level out loud before revealing', '資深面試官追問 · 每一層先口頭回答，再看解答')), meter, flow, btns);
    // levels asked so far; whether the last one is answered (?lv=N opens N levels, answered)
    const lv0 = Math.min(N, parseInt(new URLSearchParams(location.search).get('lv'), 10) || 0);
    let level = lv0 || 1, revealed = lv0 > 0;
    const paint = () => {
      meter.replaceChildren();
      for (let i = 1; i <= N; i++) meter.append(htmlEl('i', { class: i < level || (i === level && revealed) ? 'on' : i === level ? 'now' : '' }));
      meter.append(htmlEl('span', null, tr(`Level ${level} / ${N}`, `第 ${level} / ${N} 層`)));
      flow.replaceChildren();
      D.layers.slice(0, level).forEach((x, i) => {
        const shown = i < level - 1 || revealed;
        const lv = htmlEl('div', { class: 'kb-drill-lv' + (shown ? ' done' : '') });
        lv.append(htmlEl('p', { class: 'kb-drill-q' }, `🎤 ${tr('Interviewer', '面試官')} · L${i + 1}　${T(x.q)}`));
        if (shown) {
          const a = htmlEl('div', { class: 'kb-drill-a' });
          a.append(htmlEl('p', null, '💡 ' + T(x.a)));
          if (x.key) a.append(htmlEl('p', { class: 'kb-drill-key' }, `✅ ${tr('Scoring point', '得分點')}：${T(x.key)}`));
          if (x.trap) a.append(htmlEl('p', { class: 'kb-drill-trap' }, `⚠️ ${tr('Weak answer', '扣分答法')}：${T(x.trap)}`));
          lv.append(a);
        } else lv.append(htmlEl('p', { class: 'hint kb-drill-think' }, tr('🤔 Think it through and say your answer out loud…', '🤔 先想一想，把你的答案講出來…')));
        flow.append(lv);
      });
      const done = level === N && revealed;
      if (done && D.wrap) {
        const w = htmlEl('div', { class: 'kb-drill-wrap' });
        w.append(htmlEl('b', null, tr('🏁 30-second summary to close with', '🏁 收尾用的 30 秒總結')), htmlEl('p', null, T(D.wrap)));
        flow.append(w);
      }
      go.textContent = !revealed ? tr('💭 Reveal the answer', '💭 我想好了，看解答') : done ? tr('✓ All 5 levels done', '✓ 5 層都完成') : tr('🎤 Interviewer digs deeper ▸', '🎤 面試官繼續追問 ▸');
      go.disabled = done;
    };
    go.addEventListener('click', () => { if (!revealed) revealed = true; else if (level < N) { level++; revealed = false; } paint(); });
    all.addEventListener('click', () => { level = N; revealed = true; paint(); });
    reset.addEventListener('click', () => { level = 1; revealed = false; paint(); });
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
    // stop by itself once the card is removed by a re-render (filter / search)
    const start = () => { if (!timer) timer = setInterval(() => { if (!cv.isConnected) { stop(); return; } i++; draw(); }, 1100); };
    const stop = () => { clearInterval(timer); timer = null; };
    cb.addEventListener('change', () => { i = 0; draw(); });
    if (d.tagName === 'DETAILS') d.addEventListener('toggle', () => (d.open ? start() : stop()));
    draw();
    if (d.tagName !== 'DETAILS' || d.open) start();
  }

  /** Memory-ordering litmus test: run SB / MP many times under SC, x86-TSO or a weak (ARM) model. */
  function renderReorder(d) {
    const box = htmlEl('div', { class: 'kb-widget' });
    const st = { test: 'sb', model: 'tso', fence: false };
    const TESTS = {
      sb: { t1: [['st', 'x'], ['ld', 'y', 'r1']], t2: [['st', 'y'], ['ld', 'x', 'r2']], c1: ['x = 1;', 'r1 = y;'], c2: ['y = 1;', 'r2 = x;'], init: 'x = y = 0', relaxed: '00' },
      mp: { t1: [['st', 'data'], ['st', 'flag']], t2: [['ld', 'flag', 'r1'], ['ld', 'data', 'r2']], c1: ['data = 1;', 'flag = 1;'], c2: ['r1 = flag;', 'r2 = data;'], init: 'data = flag = 0', relaxed: '10' },
    };
    const RUNS = 10000;
    const seg = (key, opts) => {
      const s = htmlEl('div', { class: 'seg', role: 'group' });
      opts.forEach(([v, label]) => {
        const b = htmlEl('button', { type: 'button', 'aria-pressed': String(st[key] === v) }, label);
        b.addEventListener('click', () => { st[key] = v; s.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run(); });
        s.append(b);
      });
      return s;
    };
    const ctl = htmlEl('div', { class: 'kb-reorder-ctl' });
    const lab = htmlEl('label', { class: 'check' });
    const cb = htmlEl('input', { type: 'checkbox' });
    lab.append(cb, document.createTextNode(tr('Barriers in both threads', '兩個執行緒都加屏障')));
    cb.addEventListener('change', () => { st.fence = cb.checked; run(); });
    const again = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Run 10,000 times again', '再跑 10,000 次'));
    again.addEventListener('click', () => run());
    ctl.append(seg('test', [['sb', tr('Store buffering (SB)', 'Store buffering（SB）')], ['mp', tr('Message passing (MP)', 'Message passing（MP）')]]),
      seg('model', [['sc', 'SC'], ['tso', 'x86-TSO'], ['arm', tr('ARMv8 / RISC-V (weak)', 'ARMv8 / RISC-V（弱序）')]]), lab, again);
    const cv = htmlEl('canvas', { width: 560, height: 210, class: 'kb-canvas wide', 'aria-label': 'memory ordering litmus test' });
    const note = htmlEl('p', { class: 'hint' });
    box.append(ctl, cv, note);
    d.append(box);
    const g = cv.getContext('2d');
    const C = CF.C, U = CF.util;
    let counts = {};

    // Can op a (earlier in program order) be performed after op b (later), to a different address?
    const canSwap = (a, b) => {
      if (st.fence || st.model === 'sc') return false;
      if (st.model === 'tso') return a[0] === 'st' && b[0] === 'ld';
      return true;
    };
    function once(t) {
      const th = [t.t1.slice(), t.t2.slice()];
      th.forEach((ops) => { if (canSwap(ops[0], ops[1]) && Math.random() < 0.3) ops.reverse(); });
      const mem = { x: 0, y: 0, data: 0, flag: 0 }, reg = {};
      const pc = [0, 0];
      while (pc[0] < 2 || pc[1] < 2) {
        const k = pc[0] >= 2 ? 1 : pc[1] >= 2 ? 0 : (Math.random() < 0.5 ? 0 : 1);
        const op = th[k][pc[k]++];
        if (op[0] === 'st') mem[op[1]] = 1; else reg[op[2]] = mem[op[1]];
      }
      return `${reg.r1}${reg.r2}`;
    }
    function run() {
      const t = TESTS[st.test];
      counts = { '00': 0, '01': 0, '10': 0, '11': 0 };
      for (let i = 0; i < RUNS; i++) counts[once(t)]++;
      draw();
    }
    function draw() {
      const t = TESTS[st.test];
      const W = cv.width, H = cv.height;
      g.fillStyle = '#0a0f1d'; g.fillRect(0, 0, W, H);
      const bar = st.fence ? (st.model === 'tso' ? 'mfence;' : st.model === 'arm' ? 'dmb ish;' : '') : '';
      U.txt(g, `init: ${t.init}`, 14, 18, C.dim, 11, 'left', U.MONO);
      [['T1', t.c1, 14], ['T2', t.c2, 124]].forEach(([name, lines, x]) => {
        U.txt(g, name, x, 42, C.cyan, 12, 'left', U.MONO, '700');
        const rows = bar ? [lines[0], bar, lines[1]] : lines;
        rows.forEach((s, i) => U.txt(g, s, x, 64 + i * 20, s === bar ? C.amber : C.text, 12, 'left', U.MONO));
      });
      U.txt(g, `${RUNS.toLocaleString()} ${tr('runs', '次')}`, 14, 150, C.dim, 10.5, 'left', U.MONO);
      // histogram
      const x0 = 250, bw = 62, gap = 12, base = 165, hMax = 120;
      const max = Math.max(1, ...Object.values(counts));
      ['00', '01', '10', '11'].forEach((k, i) => {
        const n = counts[k];
        const x = x0 + i * (bw + gap);
        const isRelaxed = k === t.relaxed;
        const col = isRelaxed ? (n ? C.red : C.dim) : C.cyan;
        const h = n ? Math.max(2, n / max * hMax) : 0;
        g.fillStyle = col; g.globalAlpha = isRelaxed && !n ? 0.35 : 0.85; g.fillRect(x, base - h, bw, h); g.globalAlpha = 1;
        g.strokeStyle = '#2a3a5e'; g.strokeRect(x, base - hMax, bw, hMax);
        U.txt(g, String(n), x + bw / 2, base - h - 8, col, 11, 'center', U.MONO, '700');
        U.txt(g, `r1=${k[0]} r2=${k[1]}`, x + bw / 2, base + 14, isRelaxed ? C.red : C.text, 10, 'center', U.MONO);
      });
      const seen = counts[t.relaxed] > 0;
      U.txt(g, seen ? tr('relaxed outcome observed', '出現了重排後的結果') : tr('relaxed outcome never observed', '重排結果從未出現'), x0 + 2 * (bw + gap) - gap / 2, 198, seen ? C.red : C.green, 12, 'center', U.MONO, '700');
      note.textContent = explain(seen);
    }
    function explain(seen) {
      const sb = st.test === 'sb';
      if (st.model === 'sc') return sb
        ? tr('Sequential consistency: some store must execute first in any interleaving, so r1 = r2 = 0 is impossible.', '順序一致性：任何交錯中總有一個寫入先發生，所以 r1 = r2 = 0 不可能出現。')
        : tr('Sequential consistency: if the reader sees flag = 1 it must also see data = 1.', '順序一致性：讀者看到 flag = 1，就一定看得到 data = 1。');
      if (st.fence) return sb
        ? tr('A full barrier (mfence / dmb ish, C11 seq_cst) drains the store buffer before the load: r1 = r2 = 0 disappears. acquire/release alone would NOT fix SB.', '完整屏障（mfence / dmb ish、C11 seq_cst）讓 store buffer 在讀取前清空：r1 = r2 = 0 消失。只用 acquire/release 修不好 SB。')
        : tr('Barriers keep data before flag in the writer and flag before data in the reader. Cheaper equivalent: store-release flag (stlr) + load-acquire flag (ldar), or smp_store_release / smp_load_acquire.', '屏障讓寫者先寫 data 再寫 flag、讀者先讀 flag 再讀 data。更便宜的等價寫法：store-release flag（stlr）+ load-acquire flag（ldar），或 smp_store_release / smp_load_acquire。');
      if (sb) return tr('Each store waits in its core\'s store buffer while the later load reads old memory, so both threads can read 0. This is allowed on x86 and on ARM. Fix: a full barrier between the store and the load.', '每個寫入還在各自核心的 store buffer 裡，後面的讀取就讀到舊值，所以兩個執行緒都可能讀到 0。x86 和 ARM 都允許。修法：在寫入與讀取之間加完整屏障。');
      if (st.model === 'tso') return tr('x86-TSO keeps stores in order and loads in order, so the reader never sees flag = 1 with stale data. But the compiler may still reorder plain variables: use atomics or a compiler barrier.', 'x86-TSO 保持寫入之間、讀取之間的順序，所以讀者不會看到 flag = 1 卻讀到舊 data。但編譯器仍可能重排一般變數：要用 atomic 或編譯器屏障。');
      return seen
        ? tr('On a weak model the writer\'s stores or the reader\'s loads can be reordered: the reader sees flag = 1 but data = 0. This is the classic "works on x86, breaks on ARM" bug. Turn on barriers.', '弱序模型下，寫者的兩個寫入或讀者的兩個讀取都可能被重排：讀者看到 flag = 1 但 data = 0。這就是經典的「x86 正常、ARM 壞掉」bug。打開屏障看看。')
        : tr('Allowed on a weak model, just rare in this run: press run again.', '弱序模型允許這個結果，只是這次比較少見：再跑一次。');
    }
    run();
  }

  /** PID step response on a motor-position plant, with and without anti-windup. */
  function renderPid(d) {
    const box = htmlEl('div', { class: 'kb-widget' });
    const P = { kp: 3, ki: 2, kd: 0.4, umax: 0.8 };
    const FIELDS = [
      ['kp', 'Kp', 0, 100, 0.1], ['ki', 'Ki', 0, 100, 0.1], ['kd', 'Kd', 0, 20, 0.01],
      ['umax', L('output limit ±', '輸出上限 ±'), 0.05, 100, 0.05]];
    const form = htmlEl('div', { class: 'kb-calc-in' });
    FIELDS.forEach(([k, label, min, max, step]) => {
      const l = htmlEl('label', { class: 'la-field' });
      l.append(htmlEl('span', null, T(label)));
      const i = htmlEl('input', { type: 'number', min, max, step, inputmode: 'decimal' });
      i.value = P[k];
      i.addEventListener('input', () => { const x = parseFloat(i.value); if (isFinite(x)) { P[k] = Math.min(max, Math.max(min, x)); draw(); } });
      i.addEventListener('change', () => { i.value = P[k]; });
      l.append(i);
      form.append(l);
    });
    const cv = htmlEl('canvas', { width: 560, height: 220, class: 'kb-canvas wide', 'aria-label': 'PID step response' });
    const stats = htmlEl('dl', { class: 'extras kb-calc-out kb-pid-out' });
    box.append(form, cv, stats);
    d.append(box);
    const g = cv.getContext('2d');
    const C = CF.C, U = CF.util;
    const T_END = 8, DT = 0.001, TAU = 0.4;

    function sim(aw) {
      let x = 0, v = 0, integ = 0, prev = 0;
      const ys = [], us = [];
      let unstable = false;
      for (let n = 0; n < T_END / DT; n++) {
        const e = 1 - x;
        const der = n ? -(x - prev) / DT : 0;
        prev = x;
        const uRaw = P.kp * e + P.ki * integ + P.kd * der;
        const u = Math.max(-P.umax, Math.min(P.umax, uRaw));
        if (!aw || u === uRaw || (uRaw > P.umax && e < 0) || (uRaw < -P.umax && e > 0)) integ += e * DT;
        v += DT * (u - v) / TAU;
        x += DT * v;
        if (!isFinite(x) || Math.abs(x) > 50) { unstable = true; break; }
        if (n % 10 === 0) { ys.push(x); us.push(u); }
      }
      const peak = Math.max(...ys);
      let settle = 0;
      for (let k = ys.length - 1; k >= 0; k--) if (Math.abs(ys[k] - 1) > 0.02) { settle = (k + 1) * DT * 10; break; }
      return { ys, us, unstable, over: Math.max(0, peak - 1) * 100, settle, final: ys[ys.length - 1] };
    }

    function draw() {
      const a = sim(false), b = sim(true);
      const W = cv.width, H = cv.height, x0 = 36, x1 = W - 10, y0 = 14, y1 = H - 26;
      const yMax = Math.max(1.2, Math.min(3, Math.max(...a.ys, ...b.ys) * 1.05));
      const X = (i) => x0 + (i / (T_END / DT / 10)) * (x1 - x0);
      const Y = (val) => y1 - (val / yMax) * (y1 - y0);
      g.fillStyle = '#0a0f1d'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#16203a'; g.lineWidth = 1;
      for (let s = 0; s <= T_END; s++) { const px = x0 + s / T_END * (x1 - x0); g.beginPath(); g.moveTo(px, y0); g.lineTo(px, y1); g.stroke(); U.txt(g, `${s}s`, px, H - 10, C.dim, 9.5, 'center'); }
      [0, 0.5, 1, 1.5, 2, 2.5, 3].filter((t) => t <= yMax).forEach((t) => { g.beginPath(); g.moveTo(x0, Y(t)); g.lineTo(x1, Y(t)); g.stroke(); U.txt(g, t.toFixed(1), x0 - 6, Y(t), C.dim, 9.5, 'right'); });
      g.strokeStyle = C.dim; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x0, Y(1)); g.lineTo(x1, Y(1)); g.stroke(); g.setLineDash([]);
      const line = (arr, col) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); arr.forEach((val, i) => { const py = Y(Math.max(-0.2, Math.min(yMax, val))); i ? g.lineTo(X(i), py) : g.moveTo(X(i), py); }); g.stroke(); };
      line(a.ys, C.red);
      line(b.ys, C.green);
      U.txt(g, tr('— no anti-windup', '— 無 anti-windup'), x1 - 230, y0 + 6, C.red, 10.5, 'left', U.MONO);
      U.txt(g, tr('— clamping anti-windup', '— 條件式積分 anti-windup'), x1 - 230, y0 + 21, C.green, 10.5, 'left', U.MONO);
      U.txt(g, tr('setpoint', '設定值'), x0 + 4, Y(1) - 7, C.dim, 9.5, 'left');
      const fmt = (r) => (r.unstable ? tr('unstable', '不穩定') : `${r.over.toFixed(1)} % · ${r.settle.toFixed(2)} s · ${tr('final', '終值')} ${r.final.toFixed(3)}`);
      stats.replaceChildren(
        htmlEl('dt', null, tr('no anti-windup: overshoot · 2% settling · final', '無 anti-windup：過衝 · 2% 收斂時間 · 終值')), htmlEl('dd', { class: a.unstable || a.over > 25 ? 'bad' : 'ok' }, fmt(a)),
        htmlEl('dt', null, tr('with anti-windup', '有 anti-windup')), htmlEl('dd', { class: b.unstable || b.over > 25 ? 'bad' : 'ok' }, fmt(b)));
    }
    draw();
  }

  /* ---------------- UI: category sidebar · question list · reader ---------------- */
  const GROUPS = [
    [L('Visual', '圖解'), ['visual']],
    [L('Senior-level drills', '資深面試深挖'), ['drill']],
    [L('Fundamentals', '核心基礎'), ['os', 'linux', 'concur', 'arch', 'cprog', 'embedded']],
    [L('Hardware & interfaces', '介面與硬體'), ['bus', 'spec', 'gpu', 'power', 'control', 'sensing']],
    [L('Systems & debugging', '系統與除錯'), ['design', 'debug', 'quant', 'netvirt', 'security']],
    [L('Career', '職涯'), ['behavior', 'company']],
  ];
  const KINDS = [['all', L('All types', '全部類型')], ['todo', L('Not mastered', '未掌握')], ['visual', L('Has diagram', '有圖解')], ['calc', L('Calculator', '有試算機')],
    ['widget', L('Interactive', '互動小工具')], ['steps', L('Follow-up chain', '追問鏈')], ['drill', L('Deep-dive drill (5 levels)', '深挖追問（5 層）')], ['code', L('Code', '有程式碼')]];
  const STORE = 'coreflow.kb.mastered';
  const keyOf = (c) => (Array.isArray(c.title) ? c.title[0] : c.title);
  const diagramOf = (c) => c.diagram || (CF.kbDiagrams && CF.kbDiagrams.ATTACH[keyOf(c)]) || null;
  const mastered = new Set((() => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (e) { return []; } })());
  const saveMastered = () => { try { localStorage.setItem(STORE, JSON.stringify([...mastered])); } catch (e) { /* private mode: progress lives for this page only */ } };

  let filter = 'all', search = '', kind = 'all', current = -1, practice = false;
  let root, layout, sideEl, listEl, readerEl, countEl, catSel, mockBox, progressEl;

  const matches = (c) => (filter === 'all' || c.cat === filter)
    && (!search || (JSON.stringify([c.title, c.points, c.followups, c.steps || [], c.table || [], c.drill || []]) + (CF.answers ? (c.followups || []).map(CF.answers.text).join(' ') : '')).toLowerCase().includes(search))
    && (kind === 'all' || (kind === 'todo' && !mastered.has(keyOf(c))) || (kind === 'visual' && diagramOf(c)) || (kind === 'calc' && c.calc) || (kind === 'widget' && c.widget) || (kind === 'steps' && c.steps) || (kind === 'drill' && c.drill) || (kind === 'code' && c.code));
  const visible = () => CARDS.map((c, i) => i).filter((i) => matches(CARDS[i]));
  const badgesOf = (c) => [c.drill ? '🔥' : '', diagramOf(c) ? '🖼' : '', c.steps ? (c.cat === 'design' ? '🧩' : '🔎') : '', c.calc ? '🧮' : '', c.widget ? '▶' : '', c.code ? '⌨' : ''].join('');
  const catCount = (k) => { const all = CARDS.filter((c) => k === 'all' || c.cat === k); return [all.filter((c) => mastered.has(keyOf(c))).length, all.length]; };

  function renderSide() {
    sideEl.replaceChildren();
    const mk = (k, label) => {
      const [done, total] = catCount(k);
      const b = htmlEl('button', { type: 'button', class: 'kb-cat', 'aria-pressed': String(filter === k) });
      b.append(htmlEl('span', null, label), htmlEl('small', null, `${done}/${total}`));
      const bar = htmlEl('i', { class: 'kb-cat-bar' });
      bar.style.width = `${total ? (done / total) * 100 : 0}%`;
      b.append(bar);
      b.addEventListener('click', () => setFilter(k));
      return b;
    };
    sideEl.append(mk('all', tr('All questions', '全部題目')));
    GROUPS.forEach(([g, keys]) => {
      sideEl.append(htmlEl('p', { class: 'kb-group' }, T(g)));
      keys.filter((k) => CATS[k]).forEach((k) => sideEl.append(mk(k, T(CATS[k]))));
    });
    if (catSel) catSel.value = filter;
    const [d, t] = catCount('all');
    progressEl.replaceChildren(htmlEl('span', null, `${tr('Mastered', '已掌握')} ${d} / ${t}`));
    const bar = htmlEl('i');
    bar.style.width = `${t ? (d / t) * 100 : 0}%`;
    const track = htmlEl('b');
    track.append(bar);
    progressEl.append(track);
  }

  function renderList() {
    listEl.replaceChildren();
    const ids = visible();
    countEl.textContent = tr(`${ids.length} questions`, `${ids.length} 題`);
    ids.forEach((i) => {
      const c = CARDS[i];
      const row = htmlEl('button', { type: 'button', class: 'kb-row' + (mastered.has(keyOf(c)) ? ' done' : ''), 'aria-current': String(i === current), 'data-i': i });
      row.append(htmlEl('span', { class: 'kb-row-check', 'aria-hidden': 'true' }, mastered.has(keyOf(c)) ? '✓' : ''));
      const body = htmlEl('span', { class: 'kb-row-body' });
      if (filter === 'all' || search) body.append(htmlEl('span', { class: 'kb-tag' }, T(CATS[c.cat])));
      body.append(htmlEl('span', { class: 'kb-row-title' }, T(c.title)));
      row.append(body, htmlEl('span', { class: 'kb-row-badges' }, badgesOf(c)));
      row.addEventListener('click', () => open(i));
      listEl.append(row);
    });
    if (!ids.length) listEl.append(htmlEl('p', { class: 'hint' }, tr('No question matches.', '沒有符合的題目。')));
  }

  /** Card content (points, diagram, widget, table, steps, calculator, code, follow-ups) into `box`. */
  function renderBody(c, box) {
    const dg = diagramOf(c);
    (Array.isArray(dg) ? dg : dg ? [dg] : []).forEach((k) => {
      const svg = CF.kbDiagrams && CF.kbDiagrams.build(k);
      if (!svg) return;
      const fig = htmlEl('figure', { class: 'kb-diagram' });
      fig.append(svg);
      box.append(fig);
    });
    const ul = htmlEl('ul', { class: 'kb-points' });
    c.points.forEach((p) => ul.append(htmlEl('li', null, T(p))));
    box.append(ul);
    if (c.widget === 'deadlock') renderDeadlock(box);
    if (c.widget === 'reorder') renderReorder(box);
    if (c.widget === 'pid') renderPid(box);
    if (c.table) renderTable(c, box);
    if (c.steps) renderSteps(c, box);
    if (c.drill) renderDrill(c, box);
    if (c.calc) renderCalc(c, box);
    if (c.code) box.append(htmlEl('pre', { class: 'kb-code' }, c.code));
  }

  function open(i, opts = {}) {
    if (i < 0 || i >= CARDS.length) return;
    current = i;
    const c = CARDS[i];
    readerEl.replaceChildren();
    const head = htmlEl('div', { class: 'kb-reader-head' });
    const back = htmlEl('button', { type: 'button', class: 'btn ghost kb-back' }, tr('← List', '← 題目清單'));
    back.addEventListener('click', () => { layout.classList.remove('kb-reading'); const row = listEl.querySelector(`[data-i="${i}"]`); if (row) row.focus(); });
    const titleBox = htmlEl('div', { class: 'kb-reader-title' });
    titleBox.append(htmlEl('span', { class: 'kb-tag' }, T(CATS[c.cat])), htmlEl('h3', null, T(c.title)));
    head.append(back, titleBox);
    const ids = visible();
    const pos = ids.indexOf(i);
    const act = htmlEl('div', { class: 'kb-reader-actions' });
    const isDone = mastered.has(keyOf(c));
    const bDone = htmlEl('button', { type: 'button', class: 'btn' + (isDone ? ' on' : ''), 'aria-pressed': String(isDone) }, isDone ? tr('✓ Mastered', '✓ 已掌握') : tr('Mark as mastered', '標記為已掌握'));
    bDone.addEventListener('click', () => { const k = keyOf(c); if (mastered.has(k)) mastered.delete(k); else mastered.add(k); saveMastered(); renderSide(); renderList(); open(i, { keepScroll: true }); });
    const bPrac = htmlEl('button', { type: 'button', class: 'btn ghost', 'aria-pressed': String(practice) }, practice ? tr('🙈 Self-test: on', '🙈 自測模式：開') : tr('🙈 Self-test', '🙈 自測模式'));
    bPrac.addEventListener('click', () => { practice = !practice; open(i, { keepScroll: true }); });
    const bLink = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('🔗 Copy link', '🔗 複製題目連結'));
    bLink.addEventListener('click', () => {
      const u = new URL(location.href);
      ['tier', 'iface', 'fault', 'settle', 'only', 'focus', 'tip', 'spec'].forEach((p) => u.searchParams.delete(p));
      u.searchParams.set('kb', c.cat); u.searchParams.set('card', String(i));
      const done = () => { bLink.textContent = tr('✓ Copied', '✓ 已複製'); setTimeout(() => { bLink.textContent = tr('🔗 Copy link', '🔗 複製題目連結'); }, 1500); };
      try { navigator.clipboard.writeText(u.toString()).then(done, () => window.prompt(tr('Copy this link:', '複製這個連結：'), u.toString())); } catch (e) { window.prompt(tr('Copy this link:', '複製這個連結：'), u.toString()); }
    });
    const bPrev = htmlEl('button', { type: 'button', class: 'btn ghost', disabled: pos <= 0 }, tr('◀ Prev', '◀ 上一題'));
    bPrev.addEventListener('click', () => open(ids[pos - 1]));
    const bNext = htmlEl('button', { type: 'button', class: 'btn ghost', disabled: pos < 0 || pos >= ids.length - 1 }, tr('Next ▶', '下一題 ▶'));
    bNext.addEventListener('click', () => open(ids[pos + 1]));
    act.append(bDone, bPrac, bLink, bPrev, htmlEl('span', { class: 'hint' }, pos >= 0 ? `${pos + 1} / ${ids.length}` : ''), bNext);
    readerEl.append(head, act);

    const answer = htmlEl('div', { class: 'kb-answer' });
    renderBody(c, answer);
    if (practice && !c.drill) {
      const q = htmlEl('div', { class: 'kb-selftest' });
      q.append(htmlEl('b', null, tr('🎤 Answer out loud first, then reveal:', '🎤 先口頭回答，再打開答案：')), htmlEl('p', null, T(c.title)));
      (c.followups || []).forEach((f) => q.append(htmlEl('p', { class: 'kb-follow-q' }, '❓ ' + T(f))));
      const reveal = htmlEl('button', { type: 'button', class: 'btn' }, tr('Show answer', '顯示答案'));
      reveal.addEventListener('click', () => { answer.hidden = false; reveal.remove(); });
      q.append(reveal);
      answer.hidden = true;
      const fq = followBlock(c, true);
      if (fq) answer.append(fq);
      readerEl.append(q, answer);
    } else {
      readerEl.append(answer);
      const fq = followBlock(c, false);
      if (fq) readerEl.append(fq);
    }
    if (c.tryIt) readerEl.append(htmlEl('button', { type: 'button', class: 'btn kb-try', onclick: () => tryIt(c) }, c.tryIt.px ? tr('▶ Open in the product teardown', '▶ 在產品拆解中打開') : tr('▶ Try it in the simulator', '▶ 在模擬器裡試試看')));
    listEl.querySelectorAll('.kb-row').forEach((r) => r.setAttribute('aria-current', String(+r.dataset.i === i)));
    const row = listEl.querySelector(`[data-i="${i}"]`);
    if (row) { const lr = listEl.getBoundingClientRect(), rr = row.getBoundingClientRect(); if (rr.top < lr.top || rr.bottom > lr.bottom) listEl.scrollTop += rr.top - lr.top - 40; }
    layout.classList.add('kb-reading');
    if (!opts.keepScroll) readerEl.scrollTop = 0;
    if (opts.reveal && window.matchMedia('(max-width: 900px)').matches) readerEl.scrollIntoView({ block: 'start' });
  }

  function setFilter(k, openFirst = true) {
    filter = k;
    renderSide();
    renderList();
    const ids = visible();
    if (openFirst && ids.length && !ids.includes(current) && !window.matchMedia('(max-width: 900px)').matches) open(ids[0]);
    if (window.matchMedia('(max-width: 900px)').matches) layout.classList.remove('kb-reading');
  }

  function mock() {
    const ids = visible();
    if (!ids.length) return;
    const i = ids[Math.floor(Math.random() * ids.length)];
    const c = CARDS[i];
    const ans = (f) => { const a = CF.answers && CF.answers.get(f); return a ? [a.en, a.zh] : null; };
    const qs = [...(c.followups || []).map((f) => [f, ans(f)]), ...(c.steps || []).map(([q, a]) => [q, a]), ...(c.drill ? c.drill.layers.map((l) => [l.q, l.a]) : [])];
    const [q, a] = qs.length ? qs[Math.floor(Math.random() * qs.length)] : [c.title, null];
    mockBox.replaceChildren();
    mockBox.hidden = false;
    mockBox.append(htmlEl('b', null, '🎤 ' + T(q)), htmlEl('span', { class: 'hint' }, `${T(CATS[c.cat])} · ${T(c.title)}`));
    const reveal = htmlEl('details');
    reveal.append(htmlEl('summary', null, tr('Show answer outline', '顯示回答大綱')));
    const ul = htmlEl('ul');
    if (a) ul.append(htmlEl('li', null, T(a)));
    c.points.forEach((p) => ul.append(htmlEl('li', null, T(p))));
    reveal.append(ul);
    const go = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Open this question', '打開這題'));
    go.addEventListener('click', () => open(i, { reveal: true }));
    const close = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Close', '關閉'));
    close.addEventListener('click', () => { mockBox.hidden = true; });
    const row = htmlEl('div', { class: 'kb-step-btns' });
    row.append(go, close);
    mockBox.append(reveal, row);
  }

  function init() {
    root = document.getElementById('kbPanel');
    if (!root) return;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Interview Knowledge Base', '面試知識庫')));
    progressEl = htmlEl('div', { class: 'kb-progress' });
    head.append(progressEl);
    root.append(head);

    const tools = htmlEl('div', { class: 'kb-tools' });
    catSel = htmlEl('select', { class: 'kb-cat-select', 'aria-label': tr('Category', '分類') });
    catSel.append(htmlEl('option', { value: 'all' }, tr('All questions', '全部題目')));
    GROUPS.forEach(([g, keys]) => {
      const og = htmlEl('optgroup', { label: T(g) });
      keys.filter((k) => CATS[k]).forEach((k) => og.append(htmlEl('option', { value: k }, T(CATS[k]))));
      catSel.append(og);
    });
    catSel.addEventListener('change', () => setFilter(catSel.value));
    const sIn = htmlEl('input', { type: 'search', class: 'kb-search', placeholder: tr('Search questions (e.g. RCU, DMA, warp)', '搜尋題目（例如 RCU、DMA、warp）'), 'aria-label': tr('Search questions', '搜尋題目') });
    sIn.addEventListener('input', () => { search = sIn.value.trim().toLowerCase(); renderList(); });
    const kSel = htmlEl('select', { 'aria-label': tr('Question type', '題型') });
    KINDS.forEach(([k, lab]) => kSel.append(htmlEl('option', { value: k }, T(lab))));
    kSel.addEventListener('change', () => { kind = kSel.value; renderList(); });
    tools.append(catSel, sIn, kSel, htmlEl('button', { type: 'button', class: 'btn challenge-btn', onclick: mock }, tr('🎲 Mock question', '🎲 隨機模擬題')));
    root.append(tools);
    mockBox = htmlEl('div', { class: 'kb-mock', hidden: true });
    root.append(htmlEl('p', { class: 'hint' }, tr('General guidance distilled from public material: not any company\'s internal question list. 🔥 5-level deep-dive drill · 🖼 diagram · 🔎 follow-up chain · 🧩 worked design · 🧮 calculator · ▶ interactive · ⌨ code', '依公開資料整理的通用準備方向，不是任何公司的內部題庫。🔥 5 層深挖追問 · 🖼 圖解 · 🔎 追問鏈 · 🧩 設計示範 · 🧮 試算機 · ▶ 互動 · ⌨ 程式碼')), mockBox);

    layout = htmlEl('div', { class: 'kb-layout' });
    sideEl = htmlEl('nav', { class: 'kb-side', 'aria-label': tr('Categories', '分類') });
    const listWrap = htmlEl('div', { class: 'kb-listwrap' });
    countEl = htmlEl('p', { class: 'kb-count hint' });
    listEl = htmlEl('div', { class: 'kb-list', role: 'list' });
    listWrap.append(countEl, listEl);
    readerEl = htmlEl('article', { class: 'kb-reader', 'aria-live': 'polite' });
    readerEl.append(htmlEl('p', { class: 'hint kb-empty' }, tr('Pick a question on the left.', '從左邊選一題開始。')));
    layout.append(sideEl, listWrap, readerEl);
    root.append(layout);

    // j / k move through the list while focus is inside the knowledge base (not while typing)
    root.addEventListener('keydown', (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const ids = visible(), pos = ids.indexOf(current);
      if (e.key === 'j' && pos < ids.length - 1) { open(ids[pos + 1]); e.preventDefault(); }
      if (e.key === 'k' && pos > 0) { open(ids[pos - 1]); e.preventDefault(); }
    });

    // deep links: ?kb=<category>  ?card=<index>  ?kbq=<search>  ?practice=1  ?drill=<id>&lv=<1-5>
    const q = new URLSearchParams(location.search);
    const kq = q.get('kb');
    if (kq && (kq === 'all' || CATS[kq])) filter = kq;
    if (q.get('kbq')) { search = q.get('kbq').toLowerCase(); sIn.value = q.get('kbq'); }
    if (q.get('practice')) practice = true;
    renderSide();
    renderList();
    const ci = parseInt(q.get('card'), 10);
    const ids = visible();
    const di = q.get('drill') ? CARDS.findIndex((c) => c.drill && c.drill.id === q.get('drill')) : -1;
    if (di >= 0) { if (kq !== 'all') filter = 'drill'; renderSide(); renderList(); open(di); }
    else if (isFinite(ci) && CARDS[ci]) open(ci);
    else if (ids.length && (kq || !window.matchMedia('(max-width: 900px)').matches)) open(ids[0]);
    if (kq && window.matchMedia('(max-width: 900px)').matches && !isFinite(ci)) layout.classList.remove('kb-reading');
  }

  /** Public API used by the toolbar / command palette. */
  function openCard(i) { const c = CARDS[i]; if (!c) return; if (filter !== 'all' && filter !== c.cat) setFilter(c.cat, false); open(i, { reveal: true }); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  if (CF.drills) CARDS.push(...CF.drills.map((d) => xcard({ cat: 'drill', title: d.title, points: [d.why], drill: d, tryIt: d.px ? { px: d.px, part: d.part } : undefined })));   // js/drills.js
  /** Open the drill with this id (used by the product teardown). */
  function openDrill(id) { const i = CARDS.findIndex((c) => c.drill && c.drill.id === id); if (i >= 0) openCard(i); }
  if (CF.specRefs && CF.specRefs.cards) CARDS.push(...CF.specRefs.cards);   // js/specRefs.js
  if (CF.kbDiagrams && CF.kbDiagrams.cards) CARDS.unshift(...CF.kbDiagrams.cards);   // js/kbDiagrams.js
  CF.interviewBank = { CARDS, CATS, GROUPS, openCard, openDrill, setFilter: (k) => setFilter(k), mock: () => mock() };
  CF.ready(init);
})();
