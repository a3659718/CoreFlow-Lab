/*
 * CoreFlow module: Memory Coherency & Thermal/DVFS Engine
 * -------------------------------------------------------
 * Part 1 - DMA vs CPU cache coherency bug simulator (RX and TX directions),
 *          with Invalidate / Clean / Non-cacheable fixes animated step by step.
 * Part 2 - Live thermal + DVFS loop: P = Ceff · V² · f · activity + leakage,
 *          first-order thermal RC, governor that steps clock and voltage down
 *          along the V/f curve above the user's thermal limit. The resulting
 *          perf scale is fed back into the core simulator (S.perfScale).
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const { clamp, txt, roundRect, htmlEl, MONO, SANS } = CF.util;
  const C = CF.C;
  const S = CF.S;
  const tr = (window.CoreFlowI18n || { tr: (e) => e }).tr;

  /* =================================================================
   * Part 1: cache coherency
   * ================================================================= */
  const WORDS = 8;
  const COH = {
    dir: 'rx',                 // 'rx' = peripheral -> CPU, 'tx' = CPU -> peripheral
    attr: 'cacheable',         // MPU/MMU attribute of the DMA buffer
    l1: null, dram: null, dma: null, cpuReg: null,
    steps: [], cur: null, t: 0,
    narration: tr('Pick a direction and run the transfer.', '選擇方向後執行傳輸。'),
    verdict: null,             // null | 'ok' | 'bad'
    verdictText: '',
    lastAction: 'none',
  };

  function resetMemory() {
    const fill = (v) => new Array(WORDS).fill(v);
    if (COH.dir === 'rx') {
      // CPU memset() the RX buffer before arming DMA: the line is still DIRTY in L1.
      COH.l1 = { state: COH.attr === 'cacheable' ? 'dirty' : 'invalid', vals: fill(0x00) };
      COH.dram = fill(0x00);
      COH.dma = fill(0xff);            // fresh sensor samples waiting in the peripheral FIFO
    } else {
      COH.l1 = { state: 'invalid', vals: fill(0x00) };
      COH.dram = fill(0x00);
      COH.dma = fill(null);            // TX FIFO empty
    }
    COH.cpuReg = null;
    COH.verdict = null;
    COH.verdictText = '';
  }

  /** Build the step list for the current direction + maintenance action. */
  function plan(action) {
    const st = [];
    const cacheable = COH.attr === 'cacheable';
    const step = (text, from, to, label, color, apply, dur = 1.0) => st.push({ text, from, to, label, color, apply, dur });
    if (COH.dir === 'rx') {
      step(tr('DMA writes fresh sensor samples (0xFF) straight into DRAM: the CPU cache is NOT snooped on this MCU.', 'DMA 把新的感測資料（0xFF）直接寫進 DRAM：這顆 MCU 的 CPU cache 不會被 snoop。'), 'dma', 'dram', '0xFF × 8', C.green, () => { COH.dram = COH.dram.map(() => 0xff); COH.dma = COH.dma.map(() => null); });
      step(tr('DMA Transfer-Complete IRQ fires → driver hands rx_buf[] to the application.', 'DMA 傳輸完成中斷觸發 → 驅動把 rx_buf[] 交給應用程式。'), 'dma', 'cpu', 'TC IRQ', C.amber, null, 0.7);
      if (action === 'clean' && cacheable) {
        step(tr('SCB_CleanDCache_by_Addr(rx_buf): the stale DIRTY line (0x00) is written BACK over the DMA data!', 'SCB_CleanDCache_by_Addr(rx_buf)：舊的 DIRTY cache line（0x00）被寫回，蓋掉 DMA 的資料！'), 'l1', 'dram', '0x00 write-back', C.red, () => { if (COH.l1.state === 'dirty') { COH.dram = COH.l1.vals.slice(); COH.l1.state = 'valid'; } });
      }
      if (action === 'invalidate' && cacheable) {
        step(tr('SCB_InvalidateDCache_by_Addr(rx_buf, 32): drop the L1 copy (dirty data is discarded, DRAM is the truth).', 'SCB_InvalidateDCache_by_Addr(rx_buf, 32)：丟掉 L1 的副本（dirty 資料作廢，以 DRAM 為準）。'), 'cpu', 'l1', 'invalidate', C.violet, () => { COH.l1.state = 'invalid'; });
      }
      if (!cacheable) {
        step(tr('Buffer is Non-cacheable (MPU region): the load goes straight to DRAM.', '緩衝區設為 Non-cacheable（MPU 區域）：讀取直接到 DRAM。'), 'dram', 'cpu', 'uncached LDR', C.cyan, () => { COH.cpuReg = COH.dram[0]; });
      } else if (COH.l1.state === 'invalid' || action === 'invalidate') {
        step(tr('CPU load misses in L1 → line fill from DRAM.', 'CPU 讀取在 L1 miss → 從 DRAM 填入 cache line。'), 'dram', 'l1', 'line fill', C.cyan, () => { COH.l1 = { state: 'valid', vals: COH.dram.slice() }; });
        step(tr('CPU reads rx_buf[0] from the freshly filled line.', 'CPU 從剛填入的 cache line 讀 rx_buf[0]。'), 'l1', 'cpu', 'LDR hit', C.cyan, () => { COH.cpuReg = COH.l1.vals[0]; });
      } else {
        step(tr('CPU load HITS the old L1 line: it never sees the DMA data.', 'CPU 讀取命中舊的 L1 line：永遠看不到 DMA 的資料。'), 'l1', 'cpu', 'LDR hit (stale)', C.red, () => { COH.cpuReg = COH.l1.vals[0]; });
      }
      st.push({ final: () => {
        const ok = COH.cpuReg === 0xff;
        return [ok, ok ? 'CPU read 0xFF = DMA data ✔' : `CPU read ${hexb(COH.cpuReg)}, DMA wrote 0xFF`];
      } });
    } else {
      if (cacheable) {
        step(tr('CPU fills tx_buf[] with 0xA5: write-back cache keeps it in L1 (line DIRTY), DRAM untouched.', 'CPU 把 tx_buf[] 填成 0xA5：write-back cache 把它留在 L1（DIRTY），DRAM 沒變。'), 'cpu', 'l1', 'STR 0xA5', C.amber, () => { COH.l1 = { state: 'dirty', vals: new Array(WORDS).fill(0xa5) }; });
      } else {
        step(tr('Buffer is Non-cacheable: CPU stores go straight to DRAM (slower, but always coherent).', '緩衝區為 Non-cacheable：CPU 寫入直接到 DRAM（較慢，但永遠一致）。'), 'cpu', 'dram', 'uncached STR', C.cyan, () => { COH.dram = new Array(WORDS).fill(0xa5); });
      }
      if (action === 'clean' && cacheable) {
        step(tr('SCB_CleanDCache_by_Addr(tx_buf, 32): write the dirty line back to DRAM before the DMA starts.', 'SCB_CleanDCache_by_Addr(tx_buf, 32)：DMA 開始前把 dirty line 寫回 DRAM。'), 'l1', 'dram', 'clean 0xA5', C.violet, () => { if (COH.l1.state === 'dirty') { COH.dram = COH.l1.vals.slice(); COH.l1.state = 'valid'; } });
      }
      if (action === 'invalidate' && cacheable) {
        step(tr('SCB_InvalidateDCache_by_Addr(tx_buf): the DIRTY line is thrown away: the CPU\'s data is lost!', 'SCB_InvalidateDCache_by_Addr(tx_buf)：DIRTY line 被丟掉：CPU 的資料不見了！'), 'cpu', 'l1', 'invalidate', C.red, () => { COH.l1.state = 'invalid'; });
      }
      step(tr('CPU starts the TX DMA: the DMA engine reads tx_buf[] from DRAM, not from the cache.', 'CPU 啟動 TX DMA：DMA 引擎從 DRAM 讀 tx_buf[]，不是從 cache。'), 'dram', 'dma', 'DMA read', C.green, () => { COH.dma = COH.dram.slice(); });
      st.push({ final: () => {
        const ok = COH.dma[0] === 0xa5;
        return [ok, ok ? 'Peripheral transmitted 0xA5 ✔' : `Peripheral transmitted ${hexb(COH.dma[0])}, CPU wrote 0xA5`];
      } });
    }
    return st;
  }

  const ACTION_NOTES = {
    none: '',
    invalidate: { rx: 'Invalidate after DMA (and before arming it, so no dirty line can be evicted over the DMA data) is the correct RX recipe.', tx: 'Invalidate is the wrong tool for TX: it discards the CPU\'s dirty data instead of publishing it.' },
    clean: { rx: 'Clean is the wrong tool for RX: it pushes stale dirty data on top of what the DMA just wrote.', tx: 'Clean (flush) before starting DMA is the correct TX recipe.' },
    noncache: { rx: 'Non-cacheable works in both directions at the cost of every access hitting DRAM.', tx: 'Non-cacheable works in both directions at the cost of every access hitting DRAM.' },
  };

  /** Change DMA direction and keep the RX/TX buttons' aria-pressed in sync (deep links, knowledge base). */
  function setDir(v) {
    COH.dir = v;
    document.querySelectorAll('#coherencyPanel .seg button[data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === v)));
  }

  function run(action) {
    COH.lastAction = action;
    resetMemory();
    COH.steps = plan(action);
    COH.cur = null;
    COH.t = 0;
    COH.narration = 'Running…';
  }

  function tickCoherency(dt) {
    if (!COH.steps.length && !COH.cur) return;
    if (!COH.cur) {
      const next = COH.steps.shift();
      if (next.final) {
        const [ok, text] = next.final();
        COH.verdict = ok ? 'ok' : 'bad';
        COH.verdictText = text;
        const note = ACTION_NOTES[COH.lastAction] ? ACTION_NOTES[COH.lastAction][COH.dir] : '';
        CF.log(`${ok ? '✔' : '⚠ DATA CORRUPTION:'} ${COH.dir.toUpperCase()} DMA (${COH.attr}${COH.lastAction !== 'none' ? ', ' + COH.lastAction : ''}): ${text}${note ? '. ' + note : ''}`, ok ? 'ok' : 'bad');
        COH.narration = note || (ok ? 'Coherent.' : 'The CPU and the DMA engine disagree about the buffer contents.');
        return;
      }
      COH.cur = next;
      COH.t = 0;
      COH.narration = next.text;
    }
    COH.t += dt;
    if (COH.t >= COH.cur.dur) {
      if (COH.cur.apply) COH.cur.apply();
      COH.cur = null;
    }
  }

  const hexb = (v) => (v == null ? '--' : '0x' + v.toString(16).toUpperCase().padStart(2, '0'));

  function drawCoherency(g, W, H) {
    g.fillStyle = '#0a0f1d'; g.fillRect(0, 0, W, H);
    const bw = Math.min(210, (W - 60) / 3), gap = (W - 3 * bw) / 4;
    const by = 92, bh = 96;
    const X = (i) => gap + i * (bw + gap);
    const boxes = {
      l1: { x: X(0), y: by, label: 'CPU L1 D-Cache', sub: `line @0x2000_1000 · ${COH.attr === 'cacheable' ? COH.l1.state.toUpperCase() : 'BYPASSED'}` },
      dram: { x: X(1), y: by, label: 'Main DRAM / SRAM', sub: `${COH.dir === 'rx' ? 'rx_buf' : 'tx_buf'} · ${COH.attr === 'cacheable' ? 'Normal WB-cacheable' : 'MPU: Non-cacheable'}` },
      dma: { x: X(2), y: by, label: 'DMA Peripheral', sub: COH.dir === 'rx' ? 'ADC / sensor RX FIFO' : 'UART / SPI TX FIFO' },
      cpu: { x: X(0) + bw * 0.15, y: 14, w: bw * 0.7, h: 46, label: 'Cortex CPU core', sub: `r0 = ${hexb(COH.cpuReg)}` },
    };
    for (const k of ['l1', 'dram', 'dma']) { boxes[k].w = bw; boxes[k].h = bh; }
    for (const [k, b] of Object.entries(boxes)) {
      const bypass = k === 'l1' && COH.attr !== 'cacheable';
      g.fillStyle = '#111a30';
      g.strokeStyle = bypass ? '#1c2846' : k === 'cpu' ? C.violet : '#2a3a5e';
      roundRect(g, b.x, b.y, b.w, b.h, 7); g.fill(); g.stroke();
      txt(g, b.label, b.x + 9, b.y + 13, bypass ? C.dim : C.text, 11.5, 'left', SANS, '600');
      txt(g, b.sub, b.x + 9, b.y + 29, k === 'cpu' && COH.verdict ? (COH.verdict === 'ok' ? C.green : C.red) : C.muted, 9.5);
      if (k === 'cpu') continue;
      const vals = k === 'l1' ? COH.l1.vals : k === 'dram' ? COH.dram : COH.dma;
      const cw = (b.w - 18) / 4, ch = 22;
      for (let i = 0; i < WORDS; i++) {
        const cx = b.x + 9 + (i % 4) * cw, cy = b.y + 42 + Math.floor(i / 4) * (ch + 4);
        let stroke = '#22304f', fill = '#0d1528', col = C.text;
        if (k === 'l1') {
          const s = COH.l1.state;
          if (bypass || s === 'invalid') { col = C.dim; fill = '#0b111f'; }
          else if (s === 'dirty') { stroke = C.amber; fill = '#2a2108'; }
          else { stroke = C.cyan; fill = '#0b2633'; }
        } else if (vals[i] === 0xff || vals[i] === 0xa5) { stroke = C.green; fill = '#0b231c'; }
        g.fillStyle = fill; g.strokeStyle = stroke;
        g.fillRect(cx, cy, cw - 4, ch); g.strokeRect(cx, cy, cw - 4, ch);
        txt(g, k === 'l1' && (bypass || COH.l1.state === 'invalid') ? 'inv' : hexb(vals[i]), cx + (cw - 4) / 2, cy + ch / 2, col, 10, 'center');
      }
    }
    // bus lines
    g.strokeStyle = '#1c2846'; g.lineWidth = 2;
    const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
    g.beginPath(); g.moveTo(boxes.l1.x + bw, by + bh / 2); g.lineTo(boxes.dram.x, by + bh / 2); g.moveTo(boxes.dram.x + bw, by + bh / 2); g.lineTo(boxes.dma.x, by + bh / 2); g.stroke();
    g.beginPath(); g.moveTo(boxes.cpu.x + boxes.cpu.w / 2, boxes.cpu.y + boxes.cpu.h); g.lineTo(boxes.l1.x + bw / 2, by); g.stroke();
    g.lineWidth = 1;
    // moving token
    if (COH.cur && COH.cur.from) {
      const a = mid(boxes[COH.cur.from]), b = mid(boxes[COH.cur.to]);
      const p = clamp(COH.t / COH.cur.dur, 0, 1);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 36;
      g.font = `600 10px ${MONO}`;
      const tw = g.measureText(COH.cur.label).width + 14;
      g.fillStyle = COH.cur.color + '33'; g.strokeStyle = COH.cur.color;
      roundRect(g, x - tw / 2, y - 10, tw, 20, 10); g.fill(); g.stroke();
      txt(g, COH.cur.label, x, y, COH.cur.color, 10, 'center', MONO, '600');
    }
    // verdict banner
    if (COH.verdict) {
      const ok = COH.verdict === 'ok';
      const t = ok ? tr('✔ DATA COHERENT', '✔ 資料一致') : tr('⚠ DATA CORRUPTION', '⚠ 資料損壞');
      g.font = `700 13px ${MONO}`;
      const tw = g.measureText(t).width + 24;
      g.fillStyle = ok ? '#0b231c' : '#2a0f14'; g.strokeStyle = ok ? C.green : C.red;
      roundRect(g, W - tw - 12, 14, tw, 26, 6); g.fill(); g.stroke();
      txt(g, t, W - 12 - tw / 2, 27, ok ? C.green : C.red, 13, 'center', MONO, '700');
      txt(g, COH.verdictText, W - 12, 52, ok ? C.green : C.red, 10, 'right');
    }
    txt(g, COH.dir === 'rx' ? tr('RX: peripheral → DMA → DRAM → CPU', 'RX：周邊 → DMA → DRAM → CPU') : tr('TX: CPU → DRAM → DMA → peripheral', 'TX：CPU → DRAM → DMA → 周邊'), 12, H - 12, C.dim, 10);
  }

  /* =================================================================
   * Part 2: thermal + DVFS
   * ================================================================= */
  const DOMAINS = {
    mcu: { node: 'mcu', name: 'STM32 core domain', V0: 1100, Ceff: 0.45e-9, leak0: 0.004, Rth: 260, Tamb: 25, fNom: 160, unit: 'mW' },
    touch: { node: 'dsp', name: 'Touch controller ASIC', V0: 1000, Ceff: 0.9e-9, leak0: 0.002, Rth: 420, Tamb: 30, fNom: 48, unit: 'mW' },
    hdd: { node: 'soc', name: 'HDD SoC (Cortex-R)', V0: 900, Ceff: 1.6e-9, leak0: 0.15, Rth: 22, Tamb: 45, fNom: 800, unit: 'W' },
    ssd: { node: 'ctrl', name: 'SSD controller SoC', V0: 850, Ceff: 2.6e-9, leak0: 0.35, Rth: 8.5, Tamb: 35, fNom: 2000, unit: 'W' },
    edge: { node: 'npu', name: 'Edge AI SoC (ISP + NPU)', V0: 800, Ceff: 30e-9, leak0: 1.5, Rth: 2.2, Tamb: 40, fNom: 600, unit: 'W' },
    ai: { node: 'gpus', name: 'GPU / TPU complex (8 dies)', V0: 900, Ceff: 3.36e-6, leak0: 200, Rth: 0.0105, Tamb: 30, fNom: 2100, unit: 'W' },
  };
  const TH = {
    vUser: 1100, limit: 95, temp: 40, capMHz: null, actualMHz: 0, actualMV: 0,
    pDyn: 0, pLeak: 0, throttling: false, undervolt: false, govTimer: 0, hist: [], steps: 0,
  };
  const dom = () => DOMAINS[S.productId];
  const vReq = (d, f) => d.V0 * (0.55 + 0.45 * (f / d.fNom));
  const fMax = (d, mv) => d.fNom * clamp((mv / d.V0 - 0.55) / 0.45, 0.05, 3);

  function resetThermal() {
    const d = dom();
    TH.vUser = d.V0;
    TH.capMHz = null;
    TH.throttling = false;
    TH.steps = 0;
    TH.temp = d.Tamb + 15;
    TH.hist = [];
    S.perfScale = 1;
    syncThermalInputs();
  }

  function tickThermal(dt) {
    const d = dom();
    const target = S.params.clockMHz;
    if (TH.capMHz == null || TH.capMHz > target) TH.capMHz = target;
    // Governor runs every 0.5 s (like a cpufreq / firmware thermal loop).
    TH.govTimer += dt;
    if (TH.govTimer >= 0.5) {
      TH.govTimer = 0;
      const was = TH.throttling;
      if (TH.temp > TH.limit) {
        TH.capMHz = Math.max(target * 0.3, TH.capMHz * 0.88);
        TH.steps++;
      } else if (TH.temp < TH.limit - 4 && TH.capMHz < target) {
        TH.capMHz = Math.min(target, TH.capMHz * 1.04 + 1);
      }
      TH.throttling = TH.capMHz < target - 0.5;
      if (TH.throttling && !was) CF.log(`🔥 DVFS throttle: ${d.name} at ${TH.temp.toFixed(1)} °C > ${TH.limit} °C → stepping clock/voltage down`, 'warn');
      if (!TH.throttling && was) CF.log(`DVFS: back to target ${target} MHz (${TH.temp.toFixed(1)} °C)`, 'ok');
    }
    const fV = fMax(d, TH.vUser);
    TH.undervolt = fV < target * (1 - 1e-9);   // tolerance: (1 - 0.55) / 0.45 is 0.999… in floating point
    TH.actualMHz = Math.min(target, TH.capMHz, fV);
    TH.actualMV = TH.throttling ? Math.min(TH.vUser, Math.max(vReq(d, TH.actualMHz), d.V0 * 0.6)) : TH.vUser;
    S.perfScale = clamp(TH.actualMHz / target, 0.05, 1);

    // Power: P = Ceff · V² · f · activity + leakage(V, T)
    const util = S.metrics ? clamp(S.metrics.util, 0, 1) : 0.5;
    const traffic = S.metrics ? clamp(S.metrics.irq / 2e6, 0, 0.15) : 0;
    const activity = clamp(0.3 + 0.62 * util + traffic, 0.1, 1);
    const V = TH.actualMV / 1000;
    TH.pDyn = d.Ceff * V * V * TH.actualMHz * 1e6 * activity;
    TH.pLeak = d.leak0 * Math.pow(TH.actualMV / d.V0, 2) * Math.exp((TH.temp - 25) / 45);
    const tSteady = d.Tamb + (TH.pDyn + TH.pLeak) * d.Rth;
    TH.temp += (tSteady - TH.temp) * Math.min(1, dt / 3);
  }

  function fmtP(w) {
    if (w < 1) return (w * 1000).toFixed(1) + ' mW';
    if (w < 1000) return w.toFixed(2) + ' W';
    return (w / 1000).toFixed(2) + ' kW';
  }

  function applyGlow() {
    const d = dom();
    const el = CF.nodeEl(d.node);
    if (!el) return;
    const heat = clamp((TH.temp - 55) / (TH.limit + 10 - 55), 0, 1);
    if (heat <= 0.02) { el.style.filter = ''; return; }
    const r = Math.round(251 + (248 - 251) * heat), gch = Math.round(191 - 140 * heat), b = Math.round(36 + 60 * heat);
    el.style.filter = `drop-shadow(0 0 ${(3 + heat * 14).toFixed(1)}px rgba(${r},${gch},${b},${(0.35 + 0.6 * heat).toFixed(2)}))`;
  }

  function drawGauge(g, W, H) {
    g.fillStyle = '#0a0f1d'; g.fillRect(0, 0, W, H);
    const cx = Math.min(W * 0.3, 110), cy = H * 0.62, R = Math.min(cx - 14, H * 0.5);
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    const tMin = 20, tMax = 130;
    const ang = (t) => a0 + (a1 - a0) * clamp((t - tMin) / (tMax - tMin), 0, 1);
    g.lineWidth = 10; g.lineCap = 'round';
    g.strokeStyle = '#16203a'; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.stroke();
    const col = TH.temp > TH.limit ? C.red : TH.temp > TH.limit - 10 ? C.amber : C.green;
    g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, R, a0, ang(TH.temp)); g.stroke();
    g.lineCap = 'butt'; g.lineWidth = 2;
    const la = ang(TH.limit);
    g.strokeStyle = C.red;
    g.beginPath(); g.moveTo(cx + Math.cos(la) * (R - 9), cy + Math.sin(la) * (R - 9)); g.lineTo(cx + Math.cos(la) * (R + 9), cy + Math.sin(la) * (R + 9)); g.stroke();
    g.lineWidth = 1;
    txt(g, `${TH.temp.toFixed(1)}°C`, cx, cy - 4, col, 20, 'center', MONO, '700');
    txt(g, `${tr('limit', '上限')} ${TH.limit}°C`, cx, cy + 16, C.dim, 9.5, 'center');
    // history: temperature + clock
    const hx = cx + R + 22, hw = W - hx - 10, hy = 12, hh = H - 30;
    if (hw < 60) return;
    g.strokeStyle = '#16203a'; g.strokeRect(hx, hy, hw, hh);
    const yT = (t) => hy + hh - clamp((t - tMin) / (tMax - tMin), 0, 1) * hh;
    g.strokeStyle = C.red; g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(hx, yT(TH.limit)); g.lineTo(hx + hw, yT(TH.limit)); g.stroke(); g.setLineDash([]);
    const n = TH.hist.length;
    if (n > 1) {
      g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath();
      TH.hist.forEach((p, i) => { const x = hx + (i / 119) * hw; if (i) g.lineTo(x, yT(p.t)); else g.moveTo(x, yT(p.t)); });
      g.stroke();
      g.strokeStyle = C.cyan; g.lineWidth = 1.2; g.beginPath();
      TH.hist.forEach((p, i) => { const x = hx + (i / 119) * hw; const y = hy + hh - p.f * hh * 0.95; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.stroke();
      g.lineWidth = 1;
    }
    txt(g, tr('— temp', '— 溫度'), hx + 4, hy + hh + 10, col, 9);
    txt(g, tr('— clock (% of target)', '— 時脈（目標 %）'), hx + 56, hy + hh + 10, C.cyan, 9);
  }

  /* =================================================================
   * DOM
   * ================================================================= */
  let cohCanvas, cohCtx, cohNarr, gaugeCanvas, gaugeCtx, thInputs = {}, thRead;

  function buildCoherency() {
    const panel = document.getElementById('coherencyPanel');
    if (!panel) return;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Memory Coherency Lab · DMA vs CPU cache', '記憶體一致性實驗室 · DMA vs CPU Cache')), htmlEl('span', { class: 'hint' }, tr('classic embedded bug on Cortex-M7 / A-class without hardware coherency', '沒有硬體一致性的 Cortex-M7 / A 系列上的經典 bug')));
    panel.append(head);
    const ctl = htmlEl('div', { class: 'coh-controls' });
    const seg = htmlEl('div', { class: 'seg', role: 'group', 'aria-label': 'DMA direction' });
    const dirBtns = [['rx', tr('RX: sensor → CPU', 'RX：感測器 → CPU')], ['tx', tr('TX: CPU → peripheral', 'TX：CPU → 周邊')]].map(([v, l]) => {
      const b = htmlEl('button', { type: 'button', 'aria-pressed': String(COH.dir === v), onclick: () => { COH.dir = v; dirBtns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === v))); COH.steps = []; COH.cur = null; resetMemory(); COH.narration = tr('Direction changed. Run the transfer.', '方向已切換，請執行傳輸。'); } }, l);
      b.dataset.v = v;
      return b;
    });
    dirBtns.forEach((b) => seg.append(b));
    ctl.append(seg,
      htmlEl('button', { type: 'button', class: 'btn btn-inject', onclick: () => run('none') }, tr('▶ Run DMA transfer (no maintenance)', '▶ 執行 DMA 傳輸（不做快取維護）')),
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => { COH.attr = 'cacheable'; run('invalidate'); } }, tr('Execute Cache Invalidate (RX)', '執行 Cache Invalidate（RX）')),
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => { COH.attr = 'cacheable'; run('clean'); } }, tr('Execute Cache Clean/Flush (TX)', '執行 Cache Clean/Flush（TX）')),
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => { COH.attr = 'noncacheable'; CF.log('MPU: rx/tx buffer region marked Non-cacheable (Normal, non-shareable, no cache)', 'dim'); run('noncache'); } }, tr('Mark Buffer Non-Cacheable (MPU/MMU)', '把緩衝設為 Non-Cacheable（MPU/MMU）')),
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { COH.attr = 'cacheable'; COH.steps = []; COH.cur = null; resetMemory(); COH.narration = tr('Reset: buffer is cacheable again.', '已重置：緩衝區恢復為可快取。'); } }, tr('Reset', '重置')));
    panel.append(ctl);
    const wrap = htmlEl('div', { class: 'coh-canvas-wrap' });
    cohCanvas = htmlEl('canvas', { 'aria-label': 'Cache coherency animation' });
    wrap.append(cohCanvas);
    panel.append(wrap);
    cohNarr = htmlEl('p', { class: 'caption', 'aria-live': 'polite' });
    panel.append(cohNarr);
    cohCtx = cohCanvas.getContext('2d');
  }

  function thField(key, label, unit, min, max, step) {
    const wrap = htmlEl('div', { class: 'field' });
    wrap.append(htmlEl('label', { for: 'th-' + key }, `${label} `));
    wrap.firstChild.append(htmlEl('span', { class: 'unit' }, `(${unit})`));
    const iw = htmlEl('div', { class: 'input-wrap' });
    const i = htmlEl('input', { type: 'number', id: 'th-' + key, step, inputmode: 'decimal' });
    i.addEventListener('change', () => {
      let v = parseFloat(i.value);
      if (!isFinite(v)) { syncThermalInputs(); return; }
      v = clamp(Math.round(v), min(), max());
      if (key === 'clock') { CF.setParams({ clockMHz: v }); TH.capMHz = Math.min(TH.capMHz ?? v, v); }
      if (key === 'mv') TH.vUser = v;
      if (key === 'limit') TH.limit = v;
      CF.log(`DVFS: ${label} = ${v} ${unit}`, 'dim');
      syncThermalInputs();
    });
    thInputs[key] = { i, min, max };
    iw.append(i, htmlEl('span', { class: 'suffix', id: 'th-sfx-' + key }, ''));
    wrap.append(iw);
    return wrap;
  }

  function buildThermal() {
    const panel = document.getElementById('dvfsPanel');
    if (!panel) return;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Thermal & DVFS Engine', '熱管理與 DVFS 引擎')), htmlEl('span', { class: 'hint', id: 'thDomain' }, ''));
    panel.append(head);
    const form = htmlEl('div', { class: 'th-form' });
    const P = () => CF.PRODUCTS[S.productId].limits.clockMHz;
    form.append(
      thField('clock', tr('Target Clock', '目標時脈'), 'MHz', () => P()[0], () => P()[1], 1),
      thField('mv', tr('Core Voltage', '核心電壓'), 'mV', () => 550, () => 1400, 5),
      thField('limit', tr('Thermal Limit', '溫度上限'), '°C', () => 50, () => 125, 1));
    panel.append(form);
    const wrap = htmlEl('div', { class: 'th-canvas-wrap' });
    gaugeCanvas = htmlEl('canvas', { 'aria-label': 'Die temperature gauge' });
    wrap.append(gaugeCanvas);
    panel.append(wrap);
    gaugeCtx = gaugeCanvas.getContext('2d');
    thRead = htmlEl('dl', { class: 'extras th-read' });
    panel.append(thRead);
    panel.append(htmlEl('p', { class: 'caption' }, tr(tr('P_dyn = C_eff · V² · f · activity (activity follows live bus/CPU utilization). Raise Target Clock or Core Voltage until the die crosses the limit and watch the governor step down, and the packets in the block diagram slow down.', 'P_dyn = C_eff · V² · f · activity（activity 跟著即時匯流排/CPU 使用率）。把目標時脈或核心電壓調高到晶片溫度超過上限，就會看到調速器逐步降頻降壓，方塊圖上的封包也跟著變慢。'), 'P_dyn = C_eff · V² · f · activity（activity 跟著即時匯流排/CPU 使用率）。把目標時脈或核心電壓調高到晶片溫度超過上限，就會看到調速器逐步降頻降壓，方塊圖上的封包也跟著變慢。')));
  }

  function syncThermalInputs() {
    const set = (k, v, sfx) => {
      const o = thInputs[k];
      if (!o) return;
      o.i.min = o.min(); o.i.max = o.max();
      if (document.activeElement !== o.i) o.i.value = v;
      const s = document.getElementById('th-sfx-' + k);
      if (s) s.textContent = sfx;
    };
    const d = dom();
    set('clock', S.params.clockMHz, `${thInputs.clock ? thInputs.clock.min() : ''}–${thInputs.clock ? thInputs.clock.max() : ''}`);
    set('mv', Math.round(TH.vUser), tr(`nominal ${d.V0}`, `標稱 ${d.V0}`));
    set('limit', TH.limit, '50–125');
    const dl = document.getElementById('thDomain');
    if (dl) dl.textContent = d.name;
  }

  function renderThermalReadout() {
    if (!thRead) return;
    const d = dom();
    const total = TH.pDyn + TH.pLeak;
    const rows = [
      [tr('Actual clock', '實際時脈'), `${TH.actualMHz.toFixed(0)} MHz (${(S.perfScale * 100).toFixed(0)}%)`, TH.throttling ? 'bad' : 'ok'],
      [tr('Actual Vcore', '實際核心電壓'), `${TH.actualMV.toFixed(0)} mV`, ''],
      [tr('P dynamic / leakage', '動態 / 漏電功耗'), `${fmtP(TH.pDyn)} / ${fmtP(TH.pLeak)}`, ''],
      [tr('Total power', '總功耗'), fmtP(total), ''],
      [tr('θ (junction→ambient)', '熱阻 θ（接面→環境）'), `${d.Rth} °C/W · T_amb ${d.Tamb} °C`, ''],
      [tr('Governor', '調速器'), TH.throttling ? tr(`THROTTLING (${TH.steps} steps)`, `降頻中（${TH.steps} 階）`) : TH.undervolt ? tr('UNDERVOLT: clock limited by V/f curve', '電壓不足：時脈受 V/f 曲線限制') : tr('nominal', '正常'), TH.throttling ? 'bad' : TH.undervolt ? 'warn' : 'ok'],
    ];
    thRead.replaceChildren();
    for (const [k, v, c] of rows) thRead.append(htmlEl('dt', null, k), htmlEl('dd', { class: c }, v));
  }

  function fitCanvas(cv, h) {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(200, r.width), H = h || r.height;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [g, W, H];
  }

  /* =================================================================
   * Wiring
   * ================================================================= */
  let readTimer = 0, histTimer = 0;
  function init() {
    buildCoherency();
    buildThermal();
    resetMemory();
    resetThermal();
    CF.on('product', () => { resetThermal(); });
    CF.on('frame', (dt) => {
      tickThermal(dt);
      tickCoherency(dt);
      if (cohCanvas) {
        const [g, W, H] = fitCanvas(cohCanvas);
        drawCoherency(g, W, H);
        if (cohNarr.textContent !== COH.narration) cohNarr.textContent = COH.narration;
      }
      if (gaugeCanvas) { const [g, W, H] = fitCanvas(gaugeCanvas); drawGauge(g, W, H); }
      histTimer += dt;
      if (histTimer > 0.25) {
        histTimer = 0;
        TH.hist.push({ t: TH.temp, f: S.perfScale });
        if (TH.hist.length > 120) TH.hist.shift();
      }
      readTimer += dt;
      if (readTimer > 0.25) { readTimer = 0; renderThermalReadout(); applyGlow(); syncThermalInputs(); }
    });
    const q = new URLSearchParams(location.search);
    if (q.get('coh')) { setDir(q.get('coh') === 'tx' ? 'tx' : 'rx'); run(q.get('cohfix') || 'none'); }
    if (q.get('hot')) { const d = dom(); CF.setParams({ clockMHz: CF.PRODUCTS[S.productId].limits.clockMHz[1] }); TH.vUser = Math.round(d.V0 * 1.2); TH.temp = TH.limit + 3; syncThermalInputs(); }
    // ?settle=1 fast-forwards ~30 s of simulation (static screenshots / headless browsers)
    if (q.get('settle')) {
      for (let i = 0; i < 600; i++) {
        tickThermal(0.05);
        tickCoherency(0.05);
        if (i % 5 === 0) { TH.hist.push({ t: TH.temp, f: S.perfScale }); if (TH.hist.length > 120) TH.hist.shift(); }
      }
      renderThermalReadout();
    }
  }

  CF.coherencyThermal = { COH, TH, run, setDir };
  CF.ready(init);   // after the core has booted (all deferred scripts loaded)
})();
