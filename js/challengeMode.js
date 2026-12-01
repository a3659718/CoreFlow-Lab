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

  const SCENARIOS = [
    {
      id: 1,
      tag: 'STM32',
      title: '100 kHz ADC + USB HS stream is dropping packets',
      brief: 'Field units stream a 100 kHz ADC capture over USB HS. The host sees gaps: SPI FIFO overruns and lost half-buffers. Make the stream lossless.',
      hints: ['Open the SPI interface in the block diagram: the visualizer has the DMA switch.', 'Cortex-M NVIC: a lower number means a higher (pre-empting) priority.'],
      hold: 10,
      setup() {
        CF.selectProduct('mcu');
        Object.assign(S, { spiDma: false, dmaIrqPrio: 6, usbIrqPrio: 2 });
        CF.setParams({ packetRateKHz: 8 });
        CF.selectIface('dmabus', true);
        CF.refreshAll();
      },
      knobs: [
        { key: 'dmaIrqPrio', label: 'GPDMA HT/TC IRQ priority', min: 0, max: 15 },
        { key: 'usbIrqPrio', label: 'USB OTG HS IRQ priority', min: 0, max: 15 },
      ],
      checks: [
        { label: 'GPDMA circular ping-pong buffer enabled', test: () => S.spiDma },
        { label: 'DMA IRQ pre-empts USB ISR (lower NVIC number)', test: () => S.dmaIrqPrio < S.usbIrqPrio },
        { label: 'Stream drop rate = 0%', test: () => CF.mcuStreamDropRate(S) === 0, live: () => `${(CF.mcuStreamDropRate(S) * 100).toFixed(1)}%` },
      ],
      summary: [
        'Root cause: every ADC sample raised an RXNE interrupt. At 100 kHz+ that is one ISR every few µs, so whenever the long USB ISR ran, the 4-byte SPI RX FIFO overflowed (OVR) and samples were lost.',
        'Fix 1: GPDMA in circular mode drains the FIFO in hardware into a ping-pong (double) buffer. The CPU only sees Half-Transfer / Transfer-Complete IRQs, which cuts interrupt load by ~256×.',
        'Fix 2: the HT/TC handler has a hard deadline: it must hand the finished half to USB before DMA wraps into it. Giving the DMA IRQ a higher NVIC priority (lower number) than USB lets it pre-empt the USB ISR, so the deadline is always met.',
        'Rule of thumb: deadline = (buffer size / 2) / sample rate. Size the buffer so that deadline is much longer than the worst-case latency of every higher-priority ISR.',
      ],
    },
    {
      id: 2,
      tag: 'NVMe SSD',
      title: '4K random write IOPS collapsed, WAF > 4.0',
      brief: 'A database host filled its NVMe drive to ~90% with no TRIM. Random-write IOPS fell off a cliff and tail latency exploded. Bring write amplification and latency back under control.',
      hints: ['Click the "ONFI NAND" link: the PCIe/NAND visualizer has Over-Provisioning (OP %) and BG GC controls.', 'More spare area means GC victims hold fewer valid pages. Client drives ship ~7% OP, write-heavy enterprise drives 28% or more: watch the WAF readout settle after each change.'],
      hold: 5,
      setup() {
        if (S.productId !== 'storage') CF.selectProduct('storage');
        if (S.media !== 'ssd') CF.selectMedia('ssd');
        CF.selectProduct('storage');
        Object.assign(S, { bgGc: false, wearLeveling: true });
        CF.NAND.fillTo(0.9);
        CF.setParams({ packetRateKHz: 1200, queueDepth: 4096 });
        CF.selectIface('pcie', true);
        CF.refreshAll();
      },
      knobs: [],
      checks: [
        { label: 'Over-provisioning raised above the 7% factory default', test: () => S.nandOpPct > 7, live: () => `${S.nandOpPct}%` },
        { label: 'Background GC scheduling enabled', test: () => S.bgGc },
        { label: 'Write amplification < 2.0', test: () => CF.NAND.wafEma < 2.0, live: () => CF.NAND.wafEma.toFixed(2) },
        { label: 'Average latency < 5 ms', test: () => S.metrics && S.metrics.lat < 5000, live: () => (S.metrics ? fmtUs(S.metrics.lat) : '—') },
      ],
      summary: [
        'Root cause: at ~90% utilization every GC victim block is still mostly valid, so reclaiming one free block means copying most of its pages (WAF ≈ 1 / (1 − u) for greedy GC under random writes). Foreground GC then stalls host writes and queues back up (Little\'s law).',
        'Fix 1: more over-provisioning (a smaller namespace, or TRIM of dead data) lowers the effective utilization u, so victims are mostly invalid and each erase reclaims more space per copy.',
        'Fix 2: background GC rebuilds the free-block pool during idle slots, so host writes rarely wait for a foreground GC pass: the stall factor and p99 latency drop.',
        'Production levers: enterprise drives ship 28% OP for write-heavy workloads; filesystems should issue TRIM/Deallocate (fstrim, discard); NVMe Streams / FDP keeps hot and cold data apart.',
      ],
    },
    {
      id: 3,
      tag: 'AI Server',
      title: '8-GPU training cluster bottlenecked by Host CPU at 100%',
      brief: 'All-reduce traffic between nodes is pinned at the host-memory copy rate, CPUs are saturated and GPUs idle-wait. Remove the CPU from the data path while keeping GPU throughput at full rate.',
      hints: ['The OS toggle is top-right.', 'The RDMA visualizer has GPUDirect and CXL pool switches; the PCIe Gen5/CXL link also has one.'],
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
        { label: 'OS switched to Linux (rdma-core / ibverbs path)', test: () => S.os === 'linux' },
        { label: 'GPUDirect RDMA (kernel bypass, zero-copy) enabled', test: () => S.gpuDirect },
        { label: 'CXL memory pooling enabled', test: () => S.cxlPool },
        { label: 'Host CPU load < 20%', test: () => S.metrics && S.metrics.cpu < 20, live: () => (S.metrics ? `${S.metrics.cpu.toFixed(0)}%` : '—') },
        { label: 'GPU throughput ≥ 90% of offered', test: () => S.metrics && S.metrics.served >= 0.9 * S.metrics.offered, live: () => (S.metrics ? `${((S.metrics.served / S.metrics.offered) * 100).toFixed(0)}%` : '—') },
      ],
      summary: [
        'Root cause: every RDMA message was bounced through pinned host DRAM (cudaMemcpy D2H, then NIC DMA from host memory): two extra copies at ~10 GB/s per core, plus host page-migration threads shuffling tensors between memory tiers.',
        'Fix 1: GPUDirect RDMA registers GPU memory with the NIC (nvidia-peermem / dma-buf), so the NIC DMA-reads HBM over PCIe P2P. The CPU only posts work requests and polls CQs from user space (ibverbs kernel bypass) and is out of the data path.',
        'Fix 2: Linux is the deployment target for this stack (rdma-core, NCCL net plugins, peer-memory clients). On Windows the equivalent path is NetworkDirect and GPU-memory registration support is limited.',
        'Fix 3: CXL memory pooling exposes expansion memory as a CPU-less NUMA node (CXL.mem), so capacity tiering no longer needs host threads to migrate pages.',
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
    head.append(htmlEl('strong', null, 'Whiteboard Interview Challenge'));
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
      body.append(htmlEl('p', { class: 'hud-brief' }, `Pick a scenario. The simulator is broken on purpose; you have ${TIME_LIMIT} s to find and fix the bottleneck using the dashboard.`));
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
          const v = clamp(Math.round(parseFloat(i.value) || 0), k.min, k.max);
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
    hints.append(htmlEl('summary', null, 'Hints'));
    sc.hints.forEach((h) => hints.append(htmlEl('p', null, h)));
    body.append(hints);
    const act = htmlEl('div', { class: 'hud-actions' });
    act.append(
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => start(sc) }, 'Restart'),
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { CH.active = null; render(); } }, 'Scenarios'));
    body.append(act);
    updateLive();
  }

  function renderScorecard(body, sc) {
    const r = CH.result;
    const card = htmlEl('div', { class: 'hud-score ' + (r.win ? 'win' : 'lose') });
    card.append(htmlEl('div', { class: 'grade' }, r.grade), htmlEl('div', null, r.win ? `PASS · ${r.score} pts · ${r.used.toFixed(0)} s` : 'FAIL · time is up'));
    body.append(card);
    const ul = htmlEl('ul', { class: 'hud-checks' });
    r.snapshot.forEach(([l, ok, live]) => {
      const li = htmlEl('li', { class: ok ? 'pass' : 'fail' });
      li.append(htmlEl('span', { class: 'mark' }, ok ? '✓' : '✗'), htmlEl('span', { class: 'lbl' }, l), htmlEl('span', { class: 'live' }, live));
      ul.append(li);
    });
    body.append(ul);
    body.append(htmlEl('h5', null, 'Architecture Review Summary'));
    sc.summary.forEach((p) => body.append(htmlEl('p', { class: 'hud-sum' }, p)));
    const act = htmlEl('div', { class: 'hud-actions' });
    act.append(
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => start(sc) }, 'Try again'),
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { CH.active = null; render(); } }, 'Other scenarios'));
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
    if (h) h.textContent = CH.holdT > 0 ? `All checks green: holding ${CH.holdT.toFixed(1)} / ${sc.hold} s` : `Keep all checks green for ${sc.hold} s to pass`;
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
