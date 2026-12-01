/*
 * CoreFlow module: Whiteboard Interview Challenge Mode
 * ----------------------------------------------------
 * Three timed (180 s) scenarios that break the simulator on purpose.
 * The HUD shows live pass/fail checks; when every check holds for the
 * required time the run is scored and an Architecture Review Summary
 * explains why the fix works.
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const { clamp, htmlEl, fmtUs } = CF.util;
  const S = CF.S;

  const TIME_LIMIT = 180;
  const tr = (window.CoreFlowI18n || { tr: (e) => e }).tr;

  const SCENARIOS = [
    {
      id: 1,
      tag: 'STM32',
      title: tr('100 kHz ADC + USB HS stream is dropping packets', '100 kHz ADC + USB HS 串流掉封包'),
      brief: tr('Field units stream a 100 kHz ADC capture over USB HS. The host sees gaps: SPI FIFO overruns and lost half-buffers. Make the stream lossless.', '現場裝置以 USB HS 串流 100 kHz 的 ADC 擷取資料，主機端看到資料缺口：SPI FIFO 溢位、半緩衝遺失。讓串流做到零遺失。'),
      hints: [tr('Open the SPI interface in the block diagram: the visualizer has the DMA switch.', '在方塊圖點 SPI 介面：視覺化上方有 DMA 開關。'), tr('Cortex-M NVIC: a lower number means a higher (pre-empting) priority.', 'Cortex-M NVIC：數字越小優先權越高（可搶占）。')],
      hold: 10,
      setup() {
        CF.selectProduct('mcu');
        Object.assign(S, { spiDma: false, dmaIrqPrio: 6, usbIrqPrio: 2 });
        CF.setParams({ packetRateKHz: 12.5 });   // 12.5 k frames/s × 8 channels = 100 kSPS
        CF.selectIface('dmabus', true);
        CF.refreshAll();
      },
      knobs: [
        { key: 'dmaIrqPrio', label: tr('GPDMA HT/TC IRQ priority', 'GPDMA HT/TC 中斷優先權'), min: 0, max: 15 },
        { key: 'usbIrqPrio', label: tr('USB OTG HS IRQ priority', 'USB OTG HS 中斷優先權'), min: 0, max: 15 },
      ],
      checks: [
        { label: tr('GPDMA circular ping-pong buffer enabled', '已開啟 GPDMA 環形 ping-pong 緩衝'), test: () => S.spiDma },
        { label: tr('DMA IRQ pre-empts USB ISR (lower NVIC number)', 'DMA 中斷可搶占 USB ISR（NVIC 數字較小）'), test: () => S.dmaIrqPrio < S.usbIrqPrio },
        { label: tr('Stream drop rate = 0%', '串流掉包率 = 0%'), test: () => CF.mcuStreamDropRate(S) === 0, live: () => `${(CF.mcuStreamDropRate(S) * 100).toFixed(1)}%` },
      ],
      summary: [
        tr('Root cause: every ADC sample raised an RXNE interrupt. At 100 kHz+ that is one ISR every few µs, so whenever the long USB ISR ran, the 4-byte SPI RX FIFO overflowed (OVR) and samples were lost.', '根因：每個 ADC 樣本都觸發一次 RXNE 中斷。100 kHz 以上等於每幾微秒一次 ISR，只要較長的 USB ISR 在跑，4-byte 的 SPI RX FIFO 就溢位（OVR），樣本遺失。'),
        tr('Fix 1: GPDMA in circular mode drains the FIFO in hardware into a ping-pong (double) buffer. The CPU only sees Half-Transfer / Transfer-Complete IRQs, which cuts interrupt load by ~256×.', '修正 1：環形模式的 GPDMA 用硬體把 FIFO 搬進 ping-pong（雙）緩衝。CPU 只處理半滿 / 全滿中斷，中斷負載降到約 1/256。'),
        tr('Fix 2: the HT/TC handler has a hard deadline: it must hand the finished half to USB before DMA wraps into it. Giving the DMA IRQ a higher NVIC priority (lower number) than USB lets it pre-empt the USB ISR, so the deadline is always met.', '修正 2：HT/TC handler 有硬性 deadline：必須在 DMA 繞回來寫之前把完成的那一半交給 USB。讓 DMA 中斷的 NVIC 優先權高於 USB（數字較小），就能搶占 USB ISR，永遠趕上 deadline。'),
        tr('Rule of thumb: deadline = (buffer size / 2) / sample rate. Size the buffer so that deadline is much longer than the worst-case latency of every higher-priority ISR.', '經驗法則：deadline =（緩衝大小 / 2）/ 取樣率。緩衝要大到 deadline 遠大於所有更高優先權 ISR 的最差延遲。'),
      ],
    },
    {
      id: 2,
      tag: 'NVMe SSD',
      title: tr('4K random write IOPS collapsed, WAF > 4.0', '4K 隨機寫入 IOPS 崩潰、WAF > 4.0'),
      brief: tr('A database host filled its NVMe drive to ~90% with no TRIM. Random-write IOPS fell off a cliff and tail latency exploded. Bring write amplification and latency back under control.', '資料庫主機在沒有 TRIM 的情況下把 NVMe 寫到約 90%。隨機寫入 IOPS 斷崖式下降、尾端延遲爆炸。把寫入放大與延遲拉回來。'),
      hints: [tr('Click the "FTL / GC" link: the PCIe/NAND visualizer has Over-Provisioning (OP %) and BG GC controls.', '點「FTL / GC」連線：PCIe/NAND 視覺化有 Over-Provisioning（OP %）與背景 GC 控制。'), tr('More spare area means GC victims hold fewer valid pages. Client drives ship ~7% OP, write-heavy enterprise drives 28% or more: watch the WAF readout settle after each change.', '預留空間越多，GC victim 的有效頁越少。消費級碟約 7% OP，寫入密集的企業級碟 28% 以上：每次調整後等 WAF 數值穩定。')],
      hold: 5,
      setup() {
        CF.selectProduct('ssd');
        Object.assign(S, { bgGc: false, wearLeveling: true });
        CF.NAND.fillTo(0.9);
        CF.setParams({ packetRateKHz: 1200, queueDepth: 4096 });
        CF.selectIface('pcie', true);
        CF.refreshAll();
      },
      knobs: [],
      checks: [
        { label: tr('Over-provisioning raised above the 7% factory default', 'Over-provisioning 提高到出廠預設 7% 以上'), test: () => S.nandOpPct > 7, live: () => `${S.nandOpPct}%` },
        { label: tr('Background GC scheduling enabled', '已開啟背景 GC 排程'), test: () => S.bgGc },
        { label: tr('Write amplification < 2.0', '寫入放大 < 2.0'), test: () => CF.NAND.wafEma < 2.0, live: () => CF.NAND.wafEma.toFixed(2) },
        { label: tr('Average latency < 5 ms', '平均延遲 < 5 ms'), test: () => S.metrics && S.metrics.lat < 5000, live: () => (S.metrics ? fmtUs(S.metrics.lat) : '—') },
      ],
      summary: [
        tr('Root cause: at ~90% utilization every GC victim block is still mostly valid, so reclaiming one free block means copying most of its pages (WAF ≈ 1 / (1 − u) for greedy GC under random writes). Foreground GC then stalls host writes and queues back up (Little\'s law).', '根因：使用率約 90% 時，每個 GC victim 區塊大多仍是有效頁，回收一個區塊就要搬大部分的頁（隨機寫入下貪婪 GC 的 WAF ≈ 1 / (1 − u)）。前景 GC 卡住主機寫入，佇列跟著堆積（Little\'s law）。'),
        tr('Fix 1: more over-provisioning (a smaller namespace, or TRIM of dead data) lowers the effective utilization u, so victims are mostly invalid and each erase reclaims more space per copy.', '修正 1：提高 over-provisioning（縮小 namespace 或 TRIM 失效資料）降低有效使用率 u，victim 大多是無效頁，每次抹除搬得少、回收得多。'),
        tr('Fix 2: background GC rebuilds the free-block pool during idle slots, so host writes rarely wait for a foreground GC pass: the stall factor and p99 latency drop.', '修正 2：背景 GC 在閒置時補充空閒區塊，主機寫入很少需要等前景 GC：停頓與 p99 延遲下降。'),
        tr('Production levers: enterprise drives ship 28% OP for write-heavy workloads; filesystems should issue TRIM/Deallocate (fstrim, discard); NVMe Streams / FDP keeps hot and cold data apart.', '實務做法：寫入密集的企業級碟預留 28% OP；檔案系統要送 TRIM/Deallocate（fstrim、discard）；NVMe Streams / FDP 把冷熱資料分開。'),
      ],
    },
    {
      id: 3,
      tag: 'AI Server',
      title: tr('8-GPU training cluster bottlenecked by Host CPU at 100%', '8-GPU 訓練叢集被 Host CPU 100% 卡住'),
      brief: tr('All-reduce traffic between nodes is pinned at the host-memory copy rate, CPUs are saturated and GPUs idle-wait. Remove the CPU from the data path while keeping GPU throughput at full rate.', '節點間 all-reduce 流量被主機記憶體複製速度卡住，CPU 滿載、GPU 閒置等待。把 CPU 從資料路徑拿掉，同時維持 GPU 滿速。'),
      hints: [tr('The OS toggle is top-right.', 'OS 切換在右上角。'), tr('The RDMA visualizer has GPUDirect and CXL pool switches; the PCIe Gen5/CXL link also has one.', 'RDMA 視覺化有 GPUDirect 與 CXL pool 開關；PCIe Gen5/CXL 連線上也有一個。')],
      hold: 5,
      setup() {
        CF.selectProduct('ai');
        CF.setOs('windows');
        Object.assign(S, { gpuDirect: false, cxlPool: false });
        CF.setParams({ packetRateKHz: 1500 });
        CF.selectIface('swnic', true);
        CF.refreshAll();
      },
      knobs: [],
      checks: [
        { label: tr('OS switched to Linux (rdma-core / ibverbs path)', 'OS 切到 Linux（rdma-core / ibverbs 路徑）'), test: () => S.os === 'linux' },
        { label: tr('GPUDirect RDMA (kernel bypass, zero-copy) enabled', '已啟用 GPUDirect RDMA（kernel bypass、零拷貝）'), test: () => S.gpuDirect },
        { label: tr('CXL memory pooling enabled', '已啟用 CXL 記憶體池化'), test: () => S.cxlPool },
        { label: tr('Host CPU load < 20%', 'Host CPU 負載 < 20%'), test: () => S.metrics && S.metrics.cpu < 20, live: () => (S.metrics ? `${S.metrics.cpu.toFixed(0)}%` : '—') },
        { label: tr('GPU throughput ≥ 90% of offered', 'GPU 吞吐 ≥ 需求的 90%'), test: () => S.metrics && S.metrics.served >= 0.9 * S.metrics.offered, live: () => (S.metrics ? `${((S.metrics.served / S.metrics.offered) * 100).toFixed(0)}%` : '—') },
      ],
      summary: [
        tr('Root cause: every RDMA message was bounced through pinned host DRAM (cudaMemcpy D2H, then NIC DMA from host memory): two extra copies at ~10 GB/s per core, plus host page-migration threads shuffling tensors between memory tiers.', '根因：每個 RDMA 訊息都經過鎖頁主機 DRAM 繞道（cudaMemcpy D2H，再由網卡從主機記憶體 DMA）：每核心約 10 GB/s 的兩次額外複製，再加上主機在記憶體層級之間搬移 tensor 的 page-migration 執行緒。'),
        tr('Fix 1: GPUDirect RDMA registers GPU memory with the NIC (nvidia-peermem / dma-buf), so the NIC DMA-reads HBM over PCIe P2P. The CPU only posts work requests and polls CQs from user space (ibverbs kernel bypass) and is out of the data path.', '修正 1：GPUDirect RDMA 把 GPU 記憶體註冊給網卡（nvidia-peermem / dma-buf），網卡經 PCIe P2P 直接 DMA 讀 HBM。CPU 只在使用者空間送 work request 並輪詢 CQ（ibverbs kernel bypass），不在資料路徑上。'),
        tr('Fix 2: Linux is the deployment target for this stack (rdma-core, NCCL net plugins, peer-memory clients). On Windows the equivalent path is NetworkDirect and GPU-memory registration support is limited.', '修正 2：這套堆疊（rdma-core、NCCL net plugin、peer-memory client）以 Linux 為部署目標。Windows 對應的是 NetworkDirect，GPU 記憶體註冊的支援有限。'),
        tr('Fix 3: CXL memory pooling exposes expansion memory as a CPU-less NUMA node (CXL.mem), so capacity tiering no longer needs host threads to migrate pages.', '修正 3：CXL 記憶體池化把擴充記憶體呈現為沒有 CPU 的 NUMA 節點（CXL.mem），容量分層不再需要主機執行緒搬頁。'),
      ],
    },
  ];

  const CH = {
    active: null,     // scenario object
    t: 0,
    holdT: 0,
    done: false,
    result: null,
    minimized: false,
    passed: [],
  };

  let hud;

  /* ------------------------------------------------------------------ */
  function open() {
    hud.hidden = false;
    document.getElementById('challengeBtn').setAttribute('aria-pressed', 'true');
    render();
  }
  function close() {
    hud.hidden = true;
    CH.active = null;
    document.getElementById('challengeBtn').setAttribute('aria-pressed', 'false');
  }

  function start(sc) {
    CH.active = sc;
    CH.t = 0; CH.holdT = 0; CH.done = false; CH.result = null; CH.minimized = false;
    sc.setup();
    CF.log(`🎯 Challenge ${sc.id} started: ${sc.title} (${TIME_LIMIT} s)`, 'bad');
    render();
  }

  function finish(win) {
    const sc = CH.active;
    CH.done = true;
    const remaining = Math.max(0, TIME_LIMIT - CH.t);
    const score = win ? Math.round(400 + 600 * (remaining / TIME_LIMIT)) : 0;
    const grade = !win ? 'F' : score >= 850 ? 'S' : score >= 700 ? 'A' : score >= 550 ? 'B' : 'C';
    CH.result = { win, score, grade, used: CH.t, snapshot: sc.checks.map((c) => [c.label, !!c.test(), c.live ? c.live() : '']) };
    CF.log(win ? `🏆 Challenge ${sc.id} PASSED in ${CH.t.toFixed(0)} s · score ${score} (${grade})` : `⏱ Challenge ${sc.id} FAILED: time is up`, win ? 'ok' : 'bad');
    render();
  }

  function tick(dt) {
    const sc = CH.active;
    if (!sc || CH.done) return;
    CH.t += dt;
    const allPass = sc.checks.every((c) => c.test());
    CH.holdT = allPass ? CH.holdT + dt : 0;
    if (CH.holdT >= sc.hold) finish(true);
    else if (CH.t >= TIME_LIMIT) finish(false);
  }

  /* ------------------------------------------------------------------ */
  function render() {
    if (!hud || hud.hidden) return;
    hud.replaceChildren();
    hud.classList.toggle('min', CH.minimized);
    const head = htmlEl('div', { class: 'hud-head' });
    head.append(htmlEl('strong', null, tr('Whiteboard Interview Challenge', '白板面試挑戰')));
    const tools = htmlEl('div', { class: 'hud-tools' });
    tools.append(
      htmlEl('button', { type: 'button', class: 'btn ghost', 'aria-label': CH.minimized ? 'Expand' : 'Minimize', onclick: () => { CH.minimized = !CH.minimized; render(); } }, CH.minimized ? '▢' : '–'),
      htmlEl('button', { type: 'button', class: 'btn ghost', 'aria-label': 'Close challenge', onclick: close }, '✕'));
    head.append(tools);
    hud.append(head);
    const body = htmlEl('div', { class: 'hud-body' });
    hud.append(body);

    const sc = CH.active;
    if (!sc) {
      body.append(htmlEl('p', { class: 'hud-brief' }, tr(`Pick a scenario. The simulator is broken on purpose; you have ${TIME_LIMIT} s to find and fix the bottleneck using the dashboard.`, `選一個情境。模擬器會被故意弄壞，你有 ${TIME_LIMIT} 秒用儀表板找出並修好瓶頸。`)));
      SCENARIOS.forEach((s) => {
        const b = htmlEl('button', { type: 'button', class: 'hud-scn', onclick: () => start(s) });
        b.append(htmlEl('span', { class: 'lv' }, `#${s.id} ${s.tag}`), htmlEl('span', null, s.title));
        body.append(b);
      });
      return;
    }

    const remaining = Math.max(0, TIME_LIMIT - CH.t);
    const top = htmlEl('div', { class: 'hud-top' });
    top.append(htmlEl('span', { class: 'lv' }, `#${sc.id} ${sc.tag}`), htmlEl('span', { class: 'hud-timer' + (remaining < 30 && !CH.done ? ' urgent' : ''), id: 'hudTimer' }, fmtClock(remaining)));
    body.append(top);
    const bar = htmlEl('div', { class: 'bar' });
    const fill = htmlEl('i', { id: 'hudBar' });
    fill.style.width = `${(remaining / TIME_LIMIT) * 100}%`;
    fill.style.background = remaining < 30 ? CF.C.red : CF.C.cyan;
    bar.append(fill);
    body.append(bar);
    body.append(htmlEl('h4', null, sc.title));
    if (CH.minimized) return;

    if (CH.done) { renderScorecard(body, sc); return; }

    body.append(htmlEl('p', { class: 'hud-brief' }, sc.brief));
    if (sc.knobs.length) {
      const kb = htmlEl('div', { class: 'hud-knobs' });
      sc.knobs.forEach((k) => {
        const l = htmlEl('label', { class: 'la-field' });
        l.append(htmlEl('span', null, `${k.label} (${k.min}–${k.max})`));
        const i = htmlEl('input', { type: 'number', min: k.min, max: k.max, step: 1 });
        i.value = S[k.key];
        i.addEventListener('change', () => {
          const x = parseFloat(i.value);
          const v = isFinite(x) ? clamp(Math.round(x), k.min, k.max) : S[k.key];   // keep the previous value on bad input
          i.value = v; S[k.key] = v;
          CF.log(`NVIC: ${k.label} = ${v}`, 'dim');
          CF.refreshAll();
        });
        l.append(i);
        kb.append(l);
      });
      body.append(kb);
    }
    const ul = htmlEl('ul', { class: 'hud-checks', id: 'hudChecks' });
    sc.checks.forEach((c, idx) => {
      const li = htmlEl('li', { 'data-i': idx });
      li.append(htmlEl('span', { class: 'mark' }, '✗'), htmlEl('span', { class: 'lbl' }, c.label), htmlEl('span', { class: 'live' }, ''));
      ul.append(li);
    });
    body.append(ul);
    body.append(htmlEl('div', { class: 'hud-hold', id: 'hudHold' }, ''));
    const hints = htmlEl('details', { class: 'hud-hints' });
    hints.append(htmlEl('summary', null, tr('Hints', '提示')));
    sc.hints.forEach((h) => hints.append(htmlEl('p', null, h)));
    body.append(hints);
    const act = htmlEl('div', { class: 'hud-actions' });
    act.append(
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => start(sc) }, tr('Restart', '重新開始')),
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { CH.active = null; render(); } }, tr('Scenarios', '情境列表')));
    body.append(act);
    updateLive();
  }

  function renderScorecard(body, sc) {
    const r = CH.result;
    const card = htmlEl('div', { class: 'hud-score ' + (r.win ? 'win' : 'lose') });
    card.append(htmlEl('div', { class: 'grade' }, r.grade), htmlEl('div', null, r.win ? `${tr('PASS', '通過')} · ${r.score} pts · ${r.used.toFixed(0)} s` : tr('FAIL · time is up', '失敗 · 時間到')));
    body.append(card);
    const ul = htmlEl('ul', { class: 'hud-checks' });
    r.snapshot.forEach(([l, ok, live]) => {
      const li = htmlEl('li', { class: ok ? 'pass' : 'fail' });
      li.append(htmlEl('span', { class: 'mark' }, ok ? '✓' : '✗'), htmlEl('span', { class: 'lbl' }, l), htmlEl('span', { class: 'live' }, live));
      ul.append(li);
    });
    body.append(ul);
    body.append(htmlEl('h5', null, tr('Architecture Review Summary', '架構檢討摘要')));
    sc.summary.forEach((p) => body.append(htmlEl('p', { class: 'hud-sum' }, p)));
    const act = htmlEl('div', { class: 'hud-actions' });
    act.append(
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => start(sc) }, tr('Try again', '再試一次')),
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { CH.active = null; render(); } }, tr('Other scenarios', '其他情境')));
    body.append(act);
  }

  const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /** Cheap per-frame update of the live parts (no full re-render). */
  function updateLive() {
    const sc = CH.active;
    if (!sc || hud.hidden) return;
    const remaining = Math.max(0, TIME_LIMIT - CH.t);
    const tEl = document.getElementById('hudTimer');
    if (tEl) { tEl.textContent = fmtClock(remaining); tEl.classList.toggle('urgent', remaining < 30 && !CH.done); }
    const bEl = document.getElementById('hudBar');
    if (bEl) { bEl.style.width = `${(remaining / TIME_LIMIT) * 100}%`; bEl.style.background = remaining < 30 ? CF.C.red : CF.C.cyan; }
    if (CH.done) return;
    const ul = document.getElementById('hudChecks');
    if (ul) {
      sc.checks.forEach((c, i) => {
        const li = ul.children[i];
        const ok = !!c.test();
        li.className = ok ? 'pass' : 'fail';
        li.querySelector('.mark').textContent = ok ? '✓' : '✗';
        li.querySelector('.live').textContent = c.live ? c.live() : '';
      });
    }
    const h = document.getElementById('hudHold');
    if (h) h.textContent = CH.holdT > 0 ? tr(`All checks green: holding ${CH.holdT.toFixed(1)} / ${sc.hold} s`, `全部綠燈：已維持 ${CH.holdT.toFixed(1)} / ${sc.hold} 秒`) : tr(`Keep all checks green for ${sc.hold} s to pass`, `全部維持綠燈 ${sc.hold} 秒即過關`);
  }

  /* ------------------------------------------------------------------ */
  let liveTimer = 0;
  function init() {
    hud = document.getElementById('challengeHud');
    const btn = document.getElementById('challengeBtn');
    if (!hud || !btn) return;
    btn.addEventListener('click', () => (hud.hidden ? open() : close()));
    CF.on('frame', (dt) => {
      const wasDone = CH.done;
      tick(dt);
      if (CH.done && !wasDone) return;
      liveTimer += dt;
      if (liveTimer > 0.2) { liveTimer = 0; updateLive(); }
    });
    const q = new URLSearchParams(location.search);
    const n = parseInt(q.get('challenge'), 10);
    if (n >= 1 && n <= 3) { open(); start(SCENARIOS[n - 1]); }
    else if (q.get('challenge') === 'menu') open();
  }

  CF.challenge = { SCENARIOS, state: CH, start, open, close };
  CF.ready(init);   // after the core has booted (all deferred scripts loaded)
})();
