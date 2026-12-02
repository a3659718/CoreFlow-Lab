/*
 * CoreFlow: SoC, Interface & OS Architecture Lab
 * ------------------------------------------------
 * Dependency-free static simulator (SVG block diagram + Canvas 2D visualizers).
 * Every number here is a first-order teaching model (queueing / Little's law),
 * not a vendor datasheet value.
 *
 * Code map
 *   1. Utilities & palette
 *   2. Global state
 *   3. Device simulations (NAND FTL, HDD NCQ, PAM4 link, thermal)
 *   4. Performance models per product
 *   5. Product catalog (nodes, links, defaults)
 *   6. Fault catalog
 *   7. OS driver stacks & code snippets
 *   8. Visualizers (wave scope, bus timeline, PCIe/NVMe, RDMA/CPO)
 *   9. Block diagram + packet flow animator
 *  10. UI rendering (tiers, params, metrics, OS, faults, log)
 *  11. Main loop & bootstrap
 */
'use strict';

(() => {
  /* =====================================================================
   * 1. Utilities & palette
   * ===================================================================== */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const MONO = '"JetBrains Mono","Cascadia Mono",Consolas,ui-monospace,monospace';
  const SANS = '"Inter","Segoe UI",system-ui,sans-serif';
  const C = {
    bg: '#0a0f1d', grid: '#16203a', text: '#dbe4f3', muted: '#8a97b0', dim: '#5b6782',
    cyan: '#22d3ee', green: '#34d399', amber: '#fbbf24', red: '#f87171', violet: '#a78bfa',
    blue: '#60a5fa', pink: '#f472b6', gray: '#6b7280', box: '#111a30', boxLine: '#2a3a5e',
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const smooth = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const hex = (n, w = 2) => '0x' + (n >>> 0).toString(16).toUpperCase().padStart(w, '0');

  function gauss() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }

  /** Complementary error function (Numerical Recipes erfcc, |err| < 1.2e-7). */
  function erfc(x) {
    const z = Math.abs(x);
    const t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }

  function fmtSI(v, d = 1) {
    if (!isFinite(v)) return '∞';
    const a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(d) + 'G';
    if (a >= 1e6) return (v / 1e6).toFixed(d) + 'M';
    if (a >= 1e3) return (v / 1e3).toFixed(d) + 'k';
    return v.toFixed(a < 10 && a > 0 ? d : 0);
  }
  function fmtRate(bytesPerSec) {
    if (!isFinite(bytesPerSec)) return '—';
    if (bytesPerSec >= 1e9) return (bytesPerSec / 1e9).toFixed(1) + ' GB/s';
    if (bytesPerSec >= 1e6) return (bytesPerSec / 1e6).toFixed(1) + ' MB/s';
    if (bytesPerSec >= 1e3) return (bytesPerSec / 1e3).toFixed(1) + ' kB/s';
    return bytesPerSec.toFixed(0) + ' B/s';
  }
  function fmtUs(us) {
    if (!isFinite(us)) return '∞';
    if (us >= 1e6) return (us / 1e6).toFixed(2) + ' s';
    if (us >= 1e3) return (us / 1e3).toFixed(2) + ' ms';
    return us.toFixed(us < 10 ? 2 : 1) + ' µs';
  }

  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function htmlEl(tag, attrs, text) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (k === 'class') e.className = v;
        else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else if (v === true) e.setAttribute(k, '');
        else if (v !== false && v != null) e.setAttribute(k, v);
      }
    }
    if (text != null) e.textContent = text;
    return e;
  }
  const val = (x) => (typeof x === 'function' ? x(S) : x);

  /* ---------- i18n (js/i18n.js) ---------- */
  const I18N = window.CoreFlowI18n || {
    zh: false, tr: (en) => en, t: (k, f) => f, product: () => null, fault: () => null,
    vizTitle: () => null, caption: () => null, extra: (k) => k,
  };
  const tr = I18N.tr;
  const pText = (p, key) => { const z = I18N.product(p.id); return (z && z[key]) || p[key]; };
  /** Fault texts in the active language (falls back to the English catalog). */
  function fText(id) {
    const f = FAULTS[id], z = I18N.fault(id);
    if (!z) return { name: f.name, title: f.title, symptom: f.symptom, fixes: f.fixes.map((x) => ({ label: x.label, explain: x.explain })), osNote: f.osNote };
    return {
      name: z.name, title: z.title, symptom: z.symptom,
      fixes: f.fixes.map((x, i) => ({ label: (z.fixes[i] || [])[0] || x.label, explain: (z.fixes[i] || [])[1] || x.explain })),
      osNote: z.osNote || f.osNote,
    };
  }

  /** Canvas text helper. */
  function txt(g, s, x, y, color = C.text, size = 11, align = 'left', font = MONO, weight = '') {
    g.fillStyle = color;
    g.font = `${weight} ${size}px ${font}`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(s, x, y);
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  /** Wrap text into lines that fit maxW (canvas). */
  function wrapLines(g, s, maxW) {
    const words = s.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* =====================================================================
   * 2. Global state
   * ===================================================================== */
  const S = {
    productId: 'mcu',
    os: 'windows',
    ifaceId: null,
    params: { clockMHz: 160, packetRateKHz: 1, queueDepth: 8 },
    media: 'ssd',
    faultStatus: {},          // faultId -> 'active' | 'resolved'
    viz: null,
    vizPaused: false,
    metrics: null,
    // Lv.1 MCU
    i2cStuck: false, i2cRecoveryRequested: false,
    intTrigger: 'edge', intAckDeferred: true, spiDma: true,
    // Lv.2 storage
    completionMode: 'msix', wearLeveling: true, bgGc: true, ncq: true,
    // Lv.3 AI cluster
    gpuDirect: true, fec: true, laserDegraded: false, serdesRetrained: true, laserOverBias: false,
    fanFail: false, fanBoost: false, powerCap: false, gpuTemp: 64,
    // Added by the module bridge (challenge / DVFS / sandbox)
    cxlPool: true,             // CXL memory pooling (Lv.3)
    dmaIrqPrio: 2, usbIrqPrio: 5, // Cortex-M NVIC priorities: lower number = higher priority
    nandOpPct: 7,              // SSD over-provisioning %
    perfScale: 1,              // DVFS throttle factor (1 = full clock)
  };

  function resetDeviceState() {
    Object.assign(S, {
      faultStatus: {},
      i2cStuck: false, i2cRecoveryRequested: false, intTrigger: 'edge', intAckDeferred: true, spiDma: true,
      completionMode: 'msix', wearLeveling: true, bgGc: true, ncq: true,
      gpuDirect: true, fec: true, laserDegraded: false, serdesRetrained: true, laserOverBias: false,
      fanFail: false, fanBoost: false, powerCap: false, gpuTemp: 64,
      cxlPool: true, dmaIrqPrio: 2, usbIrqPrio: 5, nandOpPct: 7,
    }, cloneDefaults());
    S.media = S.productId === 'hdd' ? 'hdd' : 'ssd';
    NAND.reset();
    HDD.reset();
  }
  const faultActive = (id) => S.faultStatus[id] === 'active';

  /* =====================================================================
   * 3. Device simulations
   * ===================================================================== */

  /**
   * Tiny NAND flash translation layer: 32 blocks x 16 pages, page-mapped L2P,
   * greedy GC, optional dynamic + static wear leveling, hot/cold skewed writes.
   */
  class NandSim {
    constructor(blocks = 32, pages = 16) {
      this.B = blocks; this.P = pages; this.N = blocks * pages;
      this.reset();
    }
    reset() {
      const { B, N } = this;
      this.state = new Uint8Array(N);              // 0 free, 1 valid, 2 invalid
      this.owner = new Int32Array(N).fill(-1);     // reverse map page -> LBA
      this.valid = new Uint16Array(B);
      this.erase = new Uint32Array(B);
      this.flash = new Float32Array(B);            // erase highlight timer
      this.isFree = new Uint8Array(B).fill(1);
      this.L = Math.floor(N * (1 - S.nandOpPct / 100)); // user capacity (rest = over-provisioning)
      this.map = new Int32Array(this.L).fill(-1);  // L2P table
      this.free = [];
      for (let b = B - 1; b >= 0; b--) this.free.push(b);
      this.active = -1; this.wp = 0; this.span = 0;
      this.gcActive = -1; this.gcWp = 0;            // separate open block for GC relocations (cold stream)
      this.gcRuns = 0; this.hostWrites = 0; this.nandWrites = 0;
      this.wafEma = 1; this.fgEma = 0;
      this.fillTo(0.55);
      this.wafEma = 1; this.fgEma = 0;
    }
    validFrac() {
      let v = 0;
      for (let b = 0; b < this.B; b++) v += this.valid[b];
      return v / this.N;
    }
    eraseStats() {
      let mn = Infinity, mx = 0;
      for (let b = 0; b < this.B; b++) { mn = Math.min(mn, this.erase[b]); mx = Math.max(mx, this.erase[b]); }
      return { min: mn, max: mx };
    }
    get latFactor() { return 1 + this.fgEma * 0.9; }

    pickFree() {
      if (!this.free.length) return -1;
      let idx = this.free.length - 1;                // LIFO: most recently erased = hot block reuse
      if (S.wearLeveling) {                          // dynamic WL: youngest free block
        for (let i = 0; i < this.free.length; i++) if (this.erase[this.free[i]] < this.erase[this.free[idx]]) idx = i;
      }
      const b = this.free.splice(idx, 1)[0];
      this.isFree[b] = 0;
      return b;
    }
    alloc(gc = false) {
      if (gc) {
        if (this.gcActive < 0 || this.gcWp >= this.P) {
          const b = this.pickFree();
          if (b < 0) return -1;
          this.gcActive = b; this.gcWp = 0;
        }
        return this.gcActive * this.P + this.gcWp++;
      }
      if (this.active < 0 || this.wp >= this.P) {
        const b = this.pickFree();
        if (b < 0) return -1;
        this.active = b; this.wp = 0;
      }
      return this.active * this.P + this.wp++;
    }
    invalidate(pg) {
      this.state[pg] = 2; this.owner[pg] = -1; this.valid[(pg / this.P) | 0]--;
    }
    /** Write one LBA; GC relocations go to their own (cold) open block. */
    program(lba, gc = false) {
      const pg = this.alloc(gc);
      if (pg < 0) return false;
      const old = this.map[lba];
      if (old >= 0) this.invalidate(old);
      this.state[pg] = 1; this.owner[pg] = lba; this.map[lba] = pg;
      this.valid[(pg / this.P) | 0]++;
      this.nandWrites++;
      return true;
    }
    /** One GC pass. Returns copied pages, or -1 when no victim exists. */
    gcOnce() {
      const { B, P } = this;
      let victim = -1;
      const candidate = (b) => b !== this.active && b !== this.gcActive && !this.isFree[b];
      // Static wear leveling: occasionally migrate the coldest (least erased) block.
      if (S.wearLeveling && this.gcRuns % 24 === 23 && this.free.length >= 2) {
        const { max } = this.eraseStats();
        let cold = -1;
        for (let b = 0; b < B; b++) if (candidate(b) && (cold < 0 || this.erase[b] < this.erase[cold])) cold = b;
        if (cold >= 0 && max - this.erase[cold] > 8) victim = cold;
      }
      if (victim < 0) {
        for (let b = 0; b < B; b++) {
          if (candidate(b) && this.valid[b] < P && (victim < 0 || this.valid[b] < this.valid[victim])) victim = b;
        }
      }
      if (victim < 0) return -1;
      let copies = 0;
      for (let p = 0; p < P; p++) {
        const idx = victim * P + p;
        if (this.state[idx] === 1) {
          if (!this.program(this.owner[idx], true)) break;
          copies++;
        }
      }
      if (this.valid[victim] > 0) return copies;      // could not finish (out of space)
      for (let p = 0; p < P; p++) { this.state[victim * P + p] = 0; this.owner[victim * P + p] = -1; }
      this.erase[victim]++; this.flash[victim] = 1;
      this.isFree[victim] = 1; this.free.push(victim);
      this.gcRuns++;
      return copies;
    }
    hostWrite(lba) {
      let copies = 0, guard = 0;
      while (this.free.length <= 1 && guard++ < 4) {     // foreground GC: host write waits
        const c = this.gcOnce();
        if (c < 0) break;
        copies += c;
      }
      if (this.program(lba)) this.hostWrites++;
      this.fgEma = this.fgEma * 0.97 + 0.03 * copies;
    }
    step(n) {
      if (this.span <= 0) return;
      const h0 = this.hostWrites, n0 = this.nandWrites;
      for (let i = 0; i < n; i++) {
        if (S.bgGc && this.free.length <= 2) this.gcOnce();   // background GC keeps a small free pool ahead of the host
        const hot = Math.max(1, (this.span * 0.2) | 0);       // 80% of writes hit 20% of LBAs
        const lba = Math.random() < 0.8 ? randInt(0, hot - 1) : randInt(hot, this.span - 1);
        this.hostWrite(lba);
      }
      const dh = this.hostWrites - h0, dn = this.nandWrites - n0;
      if (dh > 0) this.wafEma = this.wafEma * 0.93 + 0.07 * (dn / dh);
    }
    fillTo(frac) {
      const target = Math.min(this.L, Math.floor(this.N * frac));
      for (let l = 0; l < target; l++) if (this.map[l] < 0) this.hostWrite(l);
      this.span = target;
    }
    /** Host TRIM / Deallocate of every LBA above frac of physical capacity. */
    trim(frac) {
      const keep = Math.floor(this.N * frac);
      for (let l = keep; l < this.L; l++) {
        const pg = this.map[l];
        if (pg >= 0) { this.invalidate(pg); this.map[l] = -1; }
      }
      this.span = keep;
    }
    decay(dt) { for (let b = 0; b < this.B; b++) this.flash[b] = Math.max(0, this.flash[b] - dt * 4); }
    /** Re-size the user namespace: LBAs beyond the new capacity are deallocated. */
    setOverProvisioning(pct) {
      S.nandOpPct = pct;
      const newL = Math.floor(this.N * (1 - pct / 100));
      if (newL < this.L) {
        for (let l = newL; l < this.L; l++) {
          const pg = this.map[l];
          if (pg >= 0) this.invalidate(pg);
        }
      }
      const map = new Int32Array(newL).fill(-1);
      map.set(this.map.subarray(0, Math.min(newL, this.L)));
      this.map = map; this.L = newL;
      this.span = Math.min(this.span, newL);
    }
    /** Burst of background GC to rebuild the free-block pool. */
    gcBurst(maxRuns = 12) {
      let runs = 0;
      while (this.free.length < this.B / 4 && runs++ < maxRuns) if (this.gcOnce() < 0) break;
      return runs;
    }
  }

  /** HDD with rotating platter, single actuator and NCQ (rotational position ordering). */
  class HddSim {
    constructor() { this.reset(); }
    reset() {
      this.reqs = []; this.head = 0.5; this.rot = 0; this.target = null;
      this.t = 0; this.tag = 0; this.svcEma = 1.2; this.done = 0; this.flash = 0;
    }
    get omega() { return TAU * 0.45; }            // slowed-down visual RPM
    update(dt) {
      this.t += dt;
      this.rot = (this.rot + this.omega * dt) % TAU;
      this.flash = Math.max(0, this.flash - dt * 3);
      const qd = Math.min(32, Math.max(1, S.params.queueDepth));
      while (this.reqs.length < qd) {
        this.reqs.push({ track: rand(0.18, 0.95), angle: rand(0, TAU), tag: this.tag++ % 32, born: this.t });
      }
      if (this.reqs.length > qd) this.reqs.length = qd;
      if (!this.target || !this.reqs.includes(this.target)) {
        this.target = S.ncq ? this.pickRpo() : this.reqs[0];
        if (this.target) this.target.start = this.t;
      }
      const tgt = this.target;
      if (!tgt) return;
      const seekSpeed = 0.9;
      const d = tgt.track - this.head;
      const step = seekSpeed * dt;
      if (Math.abs(d) > step) { this.head += Math.sign(d) * step; return; }
      this.head = tgt.track;
      const pos = (tgt.angle + this.rot) % TAU;     // sector angle in head frame (head at 0 rad)
      if (Math.min(pos, TAU - pos) < 0.09) {
        const svc = this.t - tgt.start;
        this.svcEma = this.svcEma * 0.85 + 0.15 * svc;
        this.reqs.splice(this.reqs.indexOf(tgt), 1);
        this.target = null; this.done++; this.flash = 1;
      }
    }
    pickRpo() {
      let best = null, bestCost = Infinity;
      for (const r of this.reqs) {
        const seekT = Math.abs(r.track - this.head) / 0.9;
        const arrival = (r.angle + this.rot + this.omega * seekT) % TAU;
        const wait = ((TAU - arrival) % TAU) / this.omega;
        const cost = seekT + wait;
        if (cost < bestCost) { bestCost = cost; best = r; }
      }
      return best;
    }
    /** Visual seconds -> real ms (one visual revolution = 8.33 ms at 7200 rpm). */
    get avgAccessMs() { return this.svcEma * (8.33 / (TAU / this.omega)); }
  }

  const NAND = new NandSim(64, 16);
  const HDD = new HddSim();

  /** PAM4 optical link quality model -> eye noise, compression and BER. */
  function linkEye() {
    let sigma = 0.042, comp = 1;
    if (S.laserDegraded && !S.serdesRetrained) { sigma = 0.085; comp = 0.74; }
    else if (S.laserDegraded) { sigma = 0.04; comp = 0.92; }
    if (S.laserOverBias) sigma += 0.012;
    return { sigma, comp };
  }
  function linkBer() {
    const { sigma, comp } = linkEye();
    const q = (comp / 3 / 2) / sigma;                       // half level spacing / noise
    const pre = Math.min(0.5, 0.75 * erfc(q / Math.SQRT2)); // Gray-coded PAM4 BER ~ 3/4 erfc(Q/√2)
    const KP4_LIMIT = 2.4e-4;                               // RS(544,514) pre-FEC threshold
    const post = S.fec ? (pre <= KP4_LIMIT ? 1e-15 : Math.min(0.5, pre * 0.6)) : pre;
    return { pre, post, q, sigma, comp, limit: KP4_LIMIT };
  }

  function updateThermal(dt) {
    const util = S.metrics ? clamp(S.metrics.util, 0, 1) : 0.5;
    const target = 56 + util * 20 + (S.fanFail ? 34 : 0) - (S.fanBoost ? 14 : 0) - (S.powerCap ? 10 : 0);
    S.gpuTemp += (target - S.gpuTemp) * Math.min(1, dt * 0.6);
  }

  /* =====================================================================
   * 4. Product catalog (js/products.js): tiers, models, faults, OS stacks
   * ===================================================================== */
  if (typeof window.CoreFlowCatalog !== 'function') throw new Error('js/products.js must load before assets/app.js');
  const CATALOG = window.CoreFlowCatalog({
    C, S, NAND, HDD, clamp, rand, randInt, fmtSI, fmtRate, fmtUs, hex, erfc, gauss, TAU,
    linkBer, linkEye, faultActive,
    setParams: (...a) => setParams(...a),
    startI2cRecovery: () => startI2cRecovery(),
  });
  const { PRODUCTS, FAULTS, OS_STACKS, SNIPPETS, calc } = CATALOG;
  const mcuStreamDropRate = CATALOG.mcuStreamDropRate;
  const cloneDefaults = () => JSON.parse(JSON.stringify(CATALOG.stateDefaults));
  Object.assign(S, cloneDefaults());

  function computeMetrics() {
    const prod = PRODUCTS[S.productId];
    const m = prod.model(S.params, S);
    let cap = m.capOps;
    let livelock = false;
    if (m.cpuFixedUs >= m.cpuBudgetUs * 0.995) { livelock = true; cap *= 0.03; }
    else cap = Math.min(cap, (m.cpuBudgetUs - m.cpuFixedUs) / Math.max(1e-9, m.cpuPerOpUs));
    // DVFS throttling (coherencyThermal module) scales the effective clock.
    const perf = clamp(S.perfScale, 0.05, 1);
    cap *= perf;
    m.baseLatUs *= 1 + (1 - perf) * 0.6;
    const offered = m.offeredOps;
    const served = Math.min(offered, cap);
    const rho = cap > 0 ? offered / cap : Infinity;
    const qd = S.params.queueDepth;
    // M/M/1 sojourn time, bounded by the closed-system limit QD / throughput (Little's law).
    const lat = cap > 0 ? Math.min(m.baseLatUs / (1 - Math.min(rho, 0.995)), m.baseLatUs + (qd / cap) * 1e6) : Infinity;
    const p99 = isFinite(lat) ? m.baseLatUs * 1.35 + (lat - m.baseLatUs) * 4.6 : Infinity; // exp tail: ln(100) ≈ 4.6
    const qOcc = isFinite(lat) ? Math.min(qd, (served * lat) / 1e6) : qd;
    const cpu = livelock ? 100 : Math.min(100, ((served * m.cpuPerOpUs + m.cpuFixedUs) / m.cpuBudgetUs) * 100);
    const irq = served * m.irqPerOp + m.irqFixed;
    return {
      ...m, cap, offered, served, rho, lat, p99, qOcc, cpu, irq, livelock,
      drops: Math.max(0, offered - cap), util: cap > 0 ? served / cap : 1,
    };
  }

  /* =====================================================================
   * 8. Visualizers
   * ===================================================================== */

  /**
   * Generic scrolling logic-analyzer. A generator appends "slots" (one level
   * per channel) plus annotation labels; newest data enters at the right edge.
   */
  class WaveViz {
    constructor(cfg) {
      Object.assign(this, {
        kind: cfg.kind, mode: cfg.mode || null, channels: cfg.channels, colors: cfg.colors,
        slotW: cfg.slotW || 6, speed: cfg.speed || 40, gen: cfg.gen, side: cfg.side || null,
        sideFrac: cfg.sideFrac ?? 0.33, onDisposeCb: cfg.onDispose || null,
      });
      this.slots = []; this.labels = []; this.events = [];
      this.base = 0; this.pos = 0; this.visible = 120; this.st = {};
    }
    get end() { return this.base + this.slots.length; }
    push(levels) { this.slots.push(levels); }
    label(start, len, text, color) { this.labels.push({ start, len, text, color }); }
    at(idx, fn, critical = false) { this.events.push({ at: idx, fn, critical }); }
    /** Drop not-yet-displayed data so a state change shows up immediately. */
    onStateChange() {
      const cut = Math.ceil(this.pos + this.visible);
      if (cut >= this.end) return;
      this.slots.length = Math.max(0, cut - this.base);
      this.labels = this.labels.filter((l) => l.start < cut);
      for (const l of this.labels) if (l.start + l.len > cut) l.len = cut - l.start;
      const dropped = this.events.filter((e) => e.at >= cut);
      this.events = this.events.filter((e) => e.at < cut);
      dropped.filter((e) => e.critical).forEach((e) => e.fn());
    }
    dispose() {
      this.events.filter((e) => e.critical).forEach((e) => e.fn());
      this.events = [];
      if (this.onDisposeCb) this.onDisposeCb(this);
    }
    update(dt, W) {
      const waveW = W * (this.side ? 1 - this.sideFrac : 1) - 70;
      this.visible = waveW / this.slotW;
      this.pos += dt * this.speed;
      let guard = 0;
      while (this.end < this.pos + this.visible + 2 && guard++ < 60) this.gen(this);
      const now = this.pos + this.visible;
      if (this.events.length) {
        const due = this.events.filter((e) => e.at <= now);
        if (due.length) {
          this.events = this.events.filter((e) => e.at > now);
          due.forEach((e) => e.fn());
        }
      }
      const drop = Math.floor(this.pos - 4 - this.base);
      if (drop > 400) {
        this.slots.splice(0, drop);
        this.base += drop;
        this.labels = this.labels.filter((l) => l.start + l.len > this.base);
      }
    }
    draw(g, W, H) {
      const waveW = W * (this.side ? 1 - this.sideFrac : 1);
      const left = 66, top = 12, stripH = 26;
      const n = this.channels.length;
      const rowH = (H - top - stripH - 16) / n;
      g.save();
      g.beginPath(); g.rect(left, 0, waveW - left - 6, H); g.clip();
      // grid every 8 slots
      g.strokeStyle = C.grid; g.lineWidth = 1;
      const first = Math.ceil(this.pos / 8) * 8;
      for (let i = first; i < this.pos + this.visible + 8; i += 8) {
        const x = left + (i - this.pos) * this.slotW;
        g.beginPath(); g.moveTo(x, top); g.lineTo(x, H - 8); g.stroke();
      }
      const i0 = Math.max(this.base, Math.floor(this.pos));
      const i1 = Math.min(this.end - 1, Math.ceil(this.pos + this.visible) + 1);
      for (let c = 0; c < n; c++) {
        const yHi = top + c * rowH + rowH * 0.2;
        const yLo = top + c * rowH + rowH * 0.8;
        g.strokeStyle = this.colors[c]; g.lineWidth = 1.7;
        g.beginPath();
        for (let i = i0; i <= i1; i++) {
          const lv = this.slots[i - this.base][c];
          const x = left + (i - this.pos) * this.slotW;
          const y = lv ? yHi : yLo;
          if (i === i0) g.moveTo(x, y); else g.lineTo(x, y);
          g.lineTo(x + this.slotW, y);
        }
        g.stroke();
      }
      // annotation strip
      const ly = top + n * rowH + 4;
      for (const l of this.labels) {
        if (l.start + l.len < this.pos || l.start > this.pos + this.visible) continue;
        const x = left + (l.start - this.pos) * this.slotW;
        const w = l.len * this.slotW;
        g.fillStyle = l.color + '2e';
        g.strokeStyle = l.color;
        g.lineWidth = 1;
        g.fillRect(x + 0.5, ly, w - 1, stripH - 4);
        g.strokeRect(x + 0.5, ly, w - 1, stripH - 4);
        if (l.text && w > 9) {
          g.save(); g.beginPath(); g.rect(x, ly, w, stripH); g.clip();
          txt(g, l.text, x + w / 2, ly + (stripH - 4) / 2, l.color, 10, 'center');
          g.restore();
        }
      }
      g.restore();
      for (let c = 0; c < n; c++) {
        txt(g, this.channels[c], 8, top + c * rowH + rowH / 2, this.colors[c], 11, 'left', MONO, '600');
      }
      txt(g, 'decode', 8, ly + stripH / 2 - 2, C.dim, 10);
      txt(g, 'now ▸', waveW - 10, 6, C.dim, 9.5, 'right');
      if (this.side) {
        g.strokeStyle = C.grid;
        g.beginPath(); g.moveTo(waveW + 0.5, 8); g.lineTo(waveW + 0.5, H - 8); g.stroke();
        this.side(g, waveW + 12, 8, W - waveW - 20, H - 16, this);
      }
    }
  }

  /** Common I2C bit-level helpers bound to a push function W(scl, sda). */
  function i2cOps(v, W) {
    return {
      idle(n) { for (let i = 0; i < n; i++) W(1, 1); },
      start() { const s = v.end; W(1, 1); W(1, 0); W(0, 0); v.label(s, 3, 'S', C.green); },
      rstart() { const s = v.end; W(0, 1); W(1, 1); W(1, 0); W(0, 0); v.label(s, 4, 'Sr', C.green); },
      byte(value, text, color, ack) {
        const s = v.end;
        for (let b = 7; b >= 0; b--) { const bit = (value >> b) & 1; W(0, bit); W(1, bit); }
        v.label(s, 16, text, color);
        const a = v.end; W(0, ack); W(1, ack);
        v.label(a, 2, ack ? 'N' : 'A', ack ? C.red : C.green);
      },
      stop() { const s = v.end; W(0, 0); W(1, 0); W(1, 1); v.label(s, 3, 'P', C.green); },
    };
  }

  function i2cConfig(mode) {
    const smbus = mode === 'smbus', sensor = mode === 'sensor';
    return {
      kind: 'i2c', mode,
      channels: smbus ? ['SCL', 'SDA', 'ALERT#'] : sensor ? ['SCL', 'SDA', 'WP'] : ['INT#', 'SCL', 'SDA'],
      colors: smbus ? [C.cyan, C.amber, C.red] : sensor ? [C.cyan, C.amber, C.violet] : [C.pink, C.cyan, C.amber],
      slotW: 6, speed: 44,
      gen: smbus ? genSmbus : sensor ? genSensor : genTouch,
      side: smbus ? drawSmbusSide : sensor ? drawSensorSide : drawTouchSide,
      onDispose: (v) => { if (v.st.recovering) finishI2cRecovery(); },
    };
  }

  /**
   * Shared bus-fault handling for I2C generators (lockup + 9-clock recovery).
   * Returns true when it produced the slots for this call.
   */
  function i2cFaultPrelude(v, W, op, st) {
    if (S.i2cRecoveryRequested) {
      S.i2cRecoveryRequested = false;
      st.recovering = true;
      const s0 = v.end; W(1, 0); W(1, 0); v.label(s0, 2, 'GPIO', C.violet);
      for (let k = 0; k < 9; k++) {
        const sda = k < 4 ? 0 : 1;                      // slave finishes its byte, then releases SDA
        const s = v.end; W(0, sda); W(1, sda);
        v.label(s, 2, String(k + 1), C.amber);
      }
      op.stop();
      op.idle(8);
      v.at(v.end, () => { st.recovering = false; finishI2cRecovery(); }, true);
      return true;
    }
    if (S.i2cStuck && !st.recovering) {
      const s = v.end;
      for (let i = 0; i < 30; i++) W(1, 0);
      v.label(s, 30, 'SDA STUCK LOW · BUS BUSY', C.red);
      return true;
    }
    if (st.recovering) { op.idle(10); return true; }
    return false;
  }

  function genTouch(v) {
    const st = v.st;
    if (!st.init) Object.assign(st, { init: true, t: 0, trail: [], report: null, count: 0, aux: 1 });
    const W = (scl, sda) => v.push([st.aux, scl, sda]);
    const op = i2cOps(v, W);
    st.aux = 1;
    if (i2cFaultPrelude(v, W, op, st)) return;
    if (S.intTrigger === 'level' && !S.intAckDeferred) {
      st.aux = 0;
      const s = v.end;
      for (let i = 0; i < 6; i++) W(1, 1);
      v.label(s, 6, 'ISR↻', C.red);
      return;
    }
    // Touch read: INT# low -> S, addr W, register, Sr, addr R, contact bytes, P.
    const addr = S.productId === 'touch' ? 0x5d : 0x38;
    st.t += 0.23;
    const x = Math.round(640 + 470 * Math.cos(st.t));
    const y = Math.round(400 + 260 * Math.sin(st.t * 1.7));
    op.idle(3);
    st.aux = 0;
    const si = v.end; op.idle(2); v.label(si, 2, 'INT', C.pink);
    op.start();
    op.byte(addr << 1, `${hex(addr)} W`, C.blue, 0);
    op.byte(0x02, S.productId === 'touch' ? 'input reg' : 'reg 0x02', C.violet, 0);
    op.rstart();
    op.byte((addr << 1) | 1, `${hex(addr)} R`, C.blue, 0);
    const data = [0x01, 0x80 | ((x >> 8) & 0x0f), x & 0xff, (y >> 8) & 0x0f, y & 0xff];
    const names = ['N', 'XH', 'XL', 'YH', 'YL'];
    data.forEach((d, i) => op.byte(d, `${names[i]} ${hex(d)}`, C.amber, i === data.length - 1 ? 1 : 0));
    op.stop();
    st.aux = 1;
    v.at(v.end, () => {
      st.report = { x, y };
      st.trail.push({ x, y });
      if (st.trail.length > 28) st.trail.shift();
      st.count++;
    });
    const gap = clamp(Math.round(4 / Math.sqrt(Math.max(0.01, S.params.packetRateKHz))), 3, 70);
    op.idle(gap);
  }

  /** TMP117 temperature read + 24LC256 page write with ACK polling. */
  function genSensor(v) {
    const st = v.st;
    if (!st.init) Object.assign(st, { init: true, n: 0, temps: [], eeAddr: 0x0030, wraps: 0, lastTemp: null, pollNacks: 0, aux: 1 });
    const W = (scl, sda) => v.push([scl, sda, st.aux]);       // WP held low = writes allowed
    const op = i2cOps(v, W);
    st.aux = 0;
    if (i2cFaultPrelude(v, W, op, st)) return;
    st.n++;
    if (st.n % 3 !== 0) {
      // TMP117: pointer 0x00 (temperature), repeated START, 2 bytes, 7.8125 m°C / LSB
      const tC = 24 + 3 * Math.sin(st.n * 0.15) + Math.random() * 0.05;
      const raw = Math.round(tC / 0.0078125) & 0xffff;
      op.idle(4);
      op.start();
      op.byte(0x90, '0x48 W', C.blue, 0);
      op.byte(0x00, 'ptr TEMP', C.violet, 0);
      op.rstart();
      op.byte(0x91, '0x48 R', C.blue, 0);
      op.byte(raw >> 8, `MSB ${hex(raw >> 8)}`, C.amber, 0);
      op.byte(raw & 0xff, `LSB ${hex(raw & 0xff)}`, C.amber, 1);
      op.stop();
      v.at(v.end, () => { st.lastTemp = tC; st.temps.push(tC); if (st.temps.length > 60) st.temps.shift(); });
      op.idle(10);
      return;
    }
    // 24LC256 page write: 24 bytes of calibration data per transaction
    const addr = st.eeAddr;
    const page = 64;
    const room = page - (addr % page);
    const n = S.eepromPageAware ? Math.min(24, room) : 24;
    const wraps = !S.eepromPageAware && n > room;
    op.idle(4);
    op.start();
    op.byte(0xa0, '0x50 W', C.blue, 0);
    op.byte(addr >> 8, `A ${hex(addr >> 8)}`, C.violet, 0);
    op.byte(addr & 0xff, `A ${hex(addr & 0xff)}`, C.violet, 0);
    for (let i = 0; i < Math.min(n, 4); i++) {
      const a = addr + i;
      const wrapped = !S.eepromPageAware && (a % page) < (addr % page) ? true : false;
      op.byte((0x40 + i) & 0xff, `${hex(a & 0xffff, 4)}`, wrapped ? C.red : C.green, 0);
    }
    const s = v.end;
    op.idle(2);
    v.label(s, 2, n > 4 ? `+${n - 4}` : '', C.green);
    op.stop();
    if (wraps) {
      const s2 = v.end; op.idle(18);
      v.label(s2, 18, `ROLLOVER → ${hex(addr - (addr % page), 4)} overwritten`, C.red);
    }
    // ACK polling while the internal write cycle (t_WR ≤ 5 ms) runs
    for (let k = 0; k < 2; k++) {
      op.start();
      op.byte(0xa0, 'poll 0x50', C.gray, 1);
      v.labels[v.labels.length - 1].text = 'NACK (busy)';
      op.stop();
      op.idle(3);
    }
    op.start();
    op.byte(0xa0, 'poll 0x50', C.blue, 0);
    op.stop();
    v.at(v.end, () => {
      if (wraps) st.wraps++;
      st.eeAddr = S.eepromPageAware ? addr + n : addr + n;
      if (st.eeAddr >= 0x0080) st.eeAddr = 0x0030;
    });
    op.idle(10);
  }

  function drawSensorSide(g, x, y, w, h, v) {
    const st = v.st;
    txt(g, 'TMP117 + 24LC256 on one I2C bus', x, y + 6, C.text, 11.5, 'left', SANS, '600');
    const t = st.lastTemp;
    txt(g, t == null ? '-- °C' : `${t.toFixed(3)} °C`, x, y + 30, C.amber, 20, 'left', MONO, '700');
    txt(g, '16-bit two\'s complement · 7.8125 m°C/LSB', x, y + 50, C.dim, 9.5);
    const hy = y + 60, hh = Math.max(28, h * 0.2), bw = w - 4;
    g.strokeStyle = C.grid; g.strokeRect(x, hy, bw, hh);
    const temps = st.temps || [];
    if (temps.length > 1) {
      g.strokeStyle = C.amber; g.lineWidth = 1.4; g.beginPath();
      temps.forEach((tv, i) => { const px = x + (i / 59) * bw, py = hy + hh - ((tv - 20) / 8) * hh; if (i) g.lineTo(px, py); else g.moveTo(px, py); });
      g.stroke(); g.lineWidth = 1;
    }
    // EEPROM page map: 2 pages of 64 bytes around the write pointer
    let ly = hy + hh + 14;
    txt(g, 'EEPROM pages (64 B) · write pointer', x, ly, C.muted, 10); ly += 10;
    const cell = Math.max(2, Math.min(5, (bw - 8) / 64));
    for (let p = 0; p < 2; p++) {
      for (let i = 0; i < 64; i++) {
        const a = p * 64 + i;
        const written = a >= 0x30 && a < (st.eeAddr || 0x30);
        const clobbered = st.wraps > 0 && p === 0 && i < 0x30 && !S.eepromPageAware;
        g.fillStyle = clobbered ? C.red : written ? C.green : '#16203a';
        g.fillRect(x + i * cell, ly + p * 10, cell - 0.5, 8);
      }
    }
    ly += 30;
    const rows = [
      ['Page-aware writes', S.eepromPageAware ? 'yes (split at boundary)' : 'NO', S.eepromPageAware ? C.green : C.red],
      ['Page rollovers', String(st.wraps || 0), st.wraps ? C.red : C.green],
      ['Write cycle', 't_WR ≤ 5 ms → ACK polling', C.muted],
      ['Bus', S.i2cStuck ? 'HUNG' : '400 kHz Fm', S.i2cStuck ? C.red : C.green],
    ];
    rows.forEach(([k, vv, c]) => { txt(g, k, x, ly, C.muted, 10.5); txt(g, vv, x + w - 4, ly, c, 10.5, 'right'); ly += 15; });
  }


  function genSmbus(v) {
    const st = v.st;
    if (!st.init) Object.assign(st, { init: true, hist: [], last: null });
    const alert = () => (S.gpuTemp >= 85 ? 0 : 1);
    const W = (scl, sda) => v.push([scl, sda, alert()]);
    const op = i2cOps(v, W);
    const t = clamp(Math.round(S.gpuTemp), 0, 127);
    op.idle(4);
    op.start();
    op.byte(0x98, '0x4C W', C.blue, 0);
    op.byte(0x00, 'cmd TEMP', C.violet, 0);
    op.rstart();
    op.byte(0x99, '0x4C R', C.blue, 0);
    op.byte(t, `${t} °C`, t >= 85 ? C.red : C.amber, 1);
    op.stop();
    v.at(v.end, () => {
      st.last = t;
      st.hist.push(t);
      if (st.hist.length > 60) st.hist.shift();
    });
    op.idle(24);
  }

  function drawTouchSide(g, x, y, w, h, v) {
    const st = v.st;
    txt(g, 'Touch → HID report flow', x, y + 6, C.text, 11.5, 'left', SANS, '600');
    const pw = w - 4;
    const ph = Math.min(h * 0.42, pw * 0.625);
    const py = y + 18;
    g.fillStyle = '#0d1528'; g.strokeStyle = C.boxLine;
    roundRect(g, x, py, pw, ph, 6); g.fill(); g.stroke();
    const sx = (px) => x + (px / 1280) * pw;
    const sy = (pyv) => py + (pyv / 800) * ph;
    (st.trail || []).forEach((p, i, arr) => {
      g.fillStyle = `rgba(34,211,238,${(i + 1) / arr.length * 0.5})`;
      g.beginPath(); g.arc(sx(p.x), sy(p.y), 2.2, 0, TAU); g.fill();
    });
    const stuck = S.i2cStuck, storm = S.intTrigger === 'level' && !S.intAckDeferred;
    if (st.report && !stuck && !storm) {
      g.fillStyle = C.cyan;
      g.beginPath(); g.arc(sx(st.report.x), sy(st.report.y), 5.5, 0, TAU); g.fill();
    }
    let ly = py + ph + 14;
    if (stuck || storm) {
      txt(g, stuck ? '✖ No reports: I2C bus hung' : '✖ Host livelocked in INT# ISR', x, ly, C.red, 11, 'left', MONO, '600');
      ly += 16;
    }
    const r = st.report || { x: 0, y: 0 };
    const rep = [0x01, 0x01, 0x00, r.x & 0xff, r.x >> 8, r.y & 0xff, r.y >> 8, 0x01];
    txt(g, `X=${r.x}  Y=${r.y}  reports=${st.count || 0}`, x, ly, C.text, 10.5); ly += 15;
    txt(g, 'HID input report (ID 0x01, 8 B):', x, ly, C.muted, 10); ly += 14;
    txt(g, rep.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' '), x, ly, C.green, 10.5); ly += 18;
    const chain = S.os === 'windows'
      ? ['Touch ctrl', 'INT#', 'GpioClx ISR', 'hidi2c', 'hidclass', 'win32k']
      : ['Touch ctrl', 'INT#', 'threaded IRQ', 'i2c-hid', 'hid-multitouch', 'evdev'];
    g.font = `10px ${MONO}`;
    let cx = x;
    chain.forEach((c, i) => {
      const cw = g.measureText(c).width + 8;
      if (cx + cw > x + w) { cx = x; ly += 18; }
      g.fillStyle = '#0b1a2e'; g.strokeStyle = '#1e3654';
      roundRect(g, cx, ly - 7, cw, 14, 3); g.fill(); g.stroke();
      txt(g, c, cx + 4, ly, i === 1 && stuck ? C.red : C.cyan, 10);
      cx += cw + (i < chain.length - 1 ? 10 : 0);
      if (i < chain.length - 1 && cx < x + w) txt(g, '›', cx - 8, ly, C.dim, 10);
    });
  }

  function drawSmbusSide(g, x, y, w, h, v) {
    const st = v.st;
    txt(g, 'BMC ⇄ GPU thermal sensor (SMBus Read Byte)', x, y + 6, C.text, 11, 'left', SANS, '600');
    const t = S.gpuTemp;
    const col = t >= 88 ? C.red : t >= 80 ? C.amber : C.green;
    txt(g, `${t.toFixed(1)} °C`, x, y + 34, col, 26, 'left', MONO, '600');
    const by = y + 58, bw = w - 4;
    g.fillStyle = '#0a1120'; g.fillRect(x, by, bw, 8);
    const f = (tv) => clamp((tv - 30) / 70, 0, 1);
    g.fillStyle = col; g.fillRect(x, by, bw * f(t), 8);
    [[85, 'ALERT'], [88, 'THROTTLE']].forEach(([tv, l]) => {
      g.fillStyle = C.red; g.fillRect(x + bw * f(tv), by - 3, 1.5, 14);
      txt(g, l, x + bw * f(tv), by + 18, C.dim, 9, tv === 85 ? 'right' : 'left');
    });
    const hy = by + 32, hh = Math.max(30, h * 0.28);
    g.strokeStyle = C.grid; g.strokeRect(x, hy, bw, hh);
    const hist = st.hist || [];
    if (hist.length > 1) {
      g.strokeStyle = C.amber; g.lineWidth = 1.5; g.beginPath();
      hist.forEach((tv, i) => {
        const px = x + (i / 59) * bw, pyv = hy + hh - f(tv) * hh;
        if (i) g.lineTo(px, pyv); else g.moveTo(px, pyv);
      });
      g.stroke();
    }
    let ly = hy + hh + 16;
    const rows = [
      ['Fans', S.fanFail ? (S.fanBoost ? '1 failed · others boosted' : '1 FAILED') : (S.fanBoost ? 'boosted' : 'nominal'), S.fanFail && !S.fanBoost ? C.red : C.green],
      ['GPU power cap', S.powerCap ? 'applied' : 'off', S.powerCap ? C.green : C.muted],
      ['ALERT#', t >= 85 ? 'ASSERTED → BMC IRQ' : 'idle', t >= 85 ? C.red : C.green],
      ['Throttle', t >= 88 ? 'HW slowdown' : 'none', t >= 88 ? C.red : C.green],
    ];
    rows.forEach(([k, vv, c]) => { txt(g, k, x, ly, C.muted, 10.5); txt(g, vv, x + w - 4, ly, c, 10.5, 'right'); ly += 15; });
  }

  /**
   * SPI scope. mode 'adc': 8-ch 16-bit SAR ADC (AD7689-style, 2-deep pipeline)
   * on CS_ADC# plus a 24-bit DAC write on CS_DAC# every 8 frames.
   * mode 'hid': HID-over-SPI input report read (touch tier).
   */
  function spiConfig(mode = 'adc') {
    if (mode === 'hid') {
      return {
        kind: 'spi', mode, channels: ['INT#', 'CS#', 'SCLK', 'MOSI', 'MISO'], colors: [C.red, C.pink, C.cyan, C.amber, C.green],
        slotW: 3, speed: 120,
        gen(v) {
          const st = v.st;
          if (!st.init) Object.assign(st, { init: true, n: 0 });
          st.n++;
          const P = (cs, sck, mosi, miso, intr = 0) => v.push([intr, cs, sck, mosi, miso]);
          for (let i = 0; i < 4; i++) P(1, 0, 0, 0, 1);
          const s0 = v.end; P(1, 0, 0, 0, 0); P(1, 0, 0, 0, 0); v.label(s0, 2, 'INT', C.red);
          const bytes = [[0x0b, 'READ'], [0x00, 'addr'], [0x10, ''], [0x00, '']];
          const rsp = [0x01, 0x40, 0x00, 0x01, 0x07];          // header + report id + contact count
          const sendByte = (mo, mi, text, col) => {
            const s = v.end;
            for (let b = 7; b >= 0; b--) { P(0, 0, (mo >> b) & 1, (mi >> b) & 1); P(0, 1, (mo >> b) & 1, (mi >> b) & 1); }
            if (text) v.label(s, 16, text, col);
          };
          bytes.forEach(([b, t]) => sendByte(b, 0xff, t ? `${t} ${hex(b)}` : hex(b), C.amber));
          rsp.forEach((b, i) => sendByte(0, b, i === 0 ? 'hdr' : hex(b), C.green));
          const s1 = v.end; for (let i = 0; i < 16; i++) P(0, i % 2, 0, (i >> 2) & 1); v.label(s1, 16, '… 64 B report', C.green);
          for (let i = 0; i < 8; i++) P(1, 0, 0, 0, 1);
        },
        side(g, x, y, w) {
          txt(g, 'HID-over-SPI report read', x, y + 6, C.text, 11.5, 'left', SANS, '600');
          const t = calc.touch();
          const rows = [['SPI clock', '10 MHz (mode 0/3)'], ['Report', '64 B multi-touch'], ['Transfer', `${(t.xferUs).toFixed(0)} µs`], ['Frame budget @240 Hz', '4.17 ms'], ['Why SPI?', '240 Hz+ & pen data without I2C rise-time limits']];
          let ly = y + 28;
          g.font = `10.5px ${MONO}`;
          rows.forEach(([k, vv]) => { txt(g, k, x, ly, C.muted, 10.5); txt(g, vv, x + w - 4, ly, C.cyan, 10.5, 'right'); ly += 16; });
        },
      };
    }
    return {
      kind: 'spi', mode, channels: ['CS_ADC#', 'CS_DAC#', 'SCLK', 'MOSI', 'MISO'], colors: [C.pink, C.violet, C.cyan, C.amber, C.green],
      slotW: 4, speed: 80,
      gen(v) {
        const st = v.st;
        if (!st.init) Object.assign(st, { init: true, n: 0, ch: 0, pipe: [null, null], last: new Array(8).fill(0), samples: [], lost: 0, dacN: 0 });
        const P = (csA, csD, sck, mosi, miso) => v.push([csA, csD, sck, mosi, miso]);
        st.n++;
        const ad = calc.adc();
        // Every 8th frame: DAC update on the second chip select (24-bit: cmd 0x3 = write & update, addr, 16-bit code)
        if (st.n % 9 === 0) {
          const code = Math.round(32768 + 20000 * Math.sin(st.dacN++ * 0.4)) & 0xffff;
          const word = (0x3 << 20) | (0 << 16) | code;
          P(1, 1, 0, 0, 0);
          const s = v.end;
          for (let b = 23; b >= 0; b--) { const bit = (word >> b) & 1; P(1, 0, 0, bit, 0); P(1, 0, 1, bit, 0); }
          v.label(s, 8, 'WR&UPD', C.violet);
          v.label(s + 8, 8, 'DAC A', C.violet);
          v.label(s + 16, 32, `code ${hex(code, 4)}`, C.violet);
          P(1, 1, 0, 0, 0); P(1, 1, 0, 0, 0);
          return;
        }
        // ADC frame: MOSI = 14-bit config (channel select), MISO = result of conversion n-2
        const ch = st.ch;
        st.ch = (st.ch + 1) % 8;
        const settleLsb = Math.min(ad.settleErrLsb, 32767);
        const ideal = Math.round(32768 + 26000 * Math.sin(st.n * 0.07 + ch * 0.8));
        // Crosstalk from an unsettled sample cap: pulled toward the previous channel's value
        const prevVal = st.last[(ch + 7) % 8];
        const frac = Math.min(1, settleLsb / 65536);
        const measured = Math.round(ideal * (1 - frac) + prevVal * frac + (Math.random() - 0.5) * 3) & 0xffff;
        st.pipe.push({ ch, val: measured });
        const out = st.pipe.shift();                         // 2-deep pipeline
        const overrun = !S.spiDma && st.n % 3 === 0;
        P(1, 1, 0, 0, 0); P(1, 1, 0, 0, 0);
        const s = v.end;
        const cfg = (1 << 13) | (0b110 << 10) | (ch << 7) | (1 << 6) | (0b001 << 3);   // CFG|INCC|INx|BW|REF
        for (let b = 15; b >= 0; b--) {
          const mosi = b >= 2 ? (cfg >> (b - 2)) & 1 : 0;
          const miso = overrun ? (Math.random() < 0.5 ? 1 : 0) : out ? (out.val >> b) & 1 : 0;
          P(0, 1, 0, mosi, miso); P(0, 1, 1, mosi, miso);
        }
        v.label(s, 14, `CFG IN${ch}`, C.amber);
        v.label(s + 14, 18, overrun ? 'OVR! lost' : out ? `CH${out.ch}=${hex(out.val, 4)}` : 'pipeline fill', overrun ? C.red : C.green);
        P(1, 1, 0, 0, 0);
        const conv = v.end; for (let i = 0; i < 4; i++) P(1, 1, 0, 0, 0);
        v.label(conv, 4, 'tCONV', C.dim);
        v.at(v.end, () => {
          if (out) {
            if (overrun) st.lost++;
            else st.last[out.ch] = out.val;
            if (out.ch === 0) { st.samples.push(overrun ? null : out.val); if (st.samples.length > 140) st.samples.shift(); }
          }
        });
      },
      side(g, x, y, w, h, v) {
        const st = v.st;
        const ad = calc.adc();
        txt(g, '8-ch 16-bit SAR · latest codes', x, y + 6, C.text, 11.5, 'left', SANS, '600');
        const bh = Math.max(40, h * 0.34), by = y + 18, bwid = (w - 4) / 8;
        g.strokeStyle = C.grid; g.strokeRect(x, by, w - 4, bh);
        (st.last || []).forEach((val, i) => {
          const f = val / 65535;
          g.fillStyle = ad.settleErrLsb > 0.5 ? C.amber : C.green;
          g.fillRect(x + i * bwid + 3, by + bh - f * bh, bwid - 6, f * bh);
          txt(g, `IN${i}`, x + i * bwid + bwid / 2, by + bh + 9, C.dim, 9, 'center');
        });
        const py = by + bh + 22, ph = Math.max(30, h * 0.2);
        g.strokeStyle = C.grid; g.strokeRect(x, py, w - 4, ph);
        g.strokeStyle = C.cyan; g.lineWidth = 1.3; g.beginPath();
        let pen = false;
        (st.samples || []).forEach((sv, i) => {
          const px = x + (i / 139) * (w - 4);
          if (sv == null) { pen = false; g.save(); g.fillStyle = C.red; g.fillRect(px - 1, py, 2, ph); g.restore(); return; }
          const pyv = py + ph - (sv / 65535) * ph;
          if (pen) g.lineTo(px, pyv); else { g.moveTo(px, pyv); pen = true; }
        });
        g.stroke(); g.lineWidth = 1;
        let ly = py + ph + 14;
        txt(g, S.spiDma ? 'GPDMA circular ping-pong (HT/TC IRQ)' : 'CPU RXNE IRQ per sample → OVR', x, ly, S.spiDma ? C.green : C.red, 10); ly += 14;
        txt(g, `LSB ${ad.lsbUv.toFixed(1)} µV · ${fmtSI(ad.spsTotal)}SPS · lost ${st.lost || 0}`, x, ly, C.muted, 10);
      },
    };
  }


  function clockConfig() {
    return {
      kind: 'clock', channels: ['SYSCLK', 'HCLK/2', 'PCLK/4', 'SCK/8'], colors: [C.violet, C.cyan, C.blue, C.amber],
      slotW: 7, speed: 30,
      gen(v) {
        const st = v.st;
        if (!st.init) Object.assign(st, { init: true, n: 0 });
        const s = v.end;
        for (let i = 0; i < 32; i++) {
          const n = st.n++;
          v.push([(n & 1) ^ 1, ((n >> 1) & 1) ^ 1, ((n >> 2) & 1) ^ 1, ((n >> 3) & 1) ^ 1]);
        }
        const f = S.params.clockMHz;
        v.label(s, 32, `SYSCLK ${f} MHz · T=${(1000 / f).toFixed(2)} ns`, C.violet);
      },
      side(g, x, y, w) {
        const f = S.params.clockMHz;
        const hse = 25, m = 5, pdiv = 2;
        const nmul = (f * pdiv * m) / hse;
        txt(g, 'RCC / PLL configuration', x, y + 6, C.text, 11.5, 'left', SANS, '600');
        const rows = [
          ['HSE crystal', `${hse} MHz`],
          ['PLL M (÷)', `${m} → ${hse / m} MHz ref`],
          ['PLL N (×)', `${nmul.toFixed(2)}${Number.isInteger(nmul) ? '' : '  (fractional)'}`],
          ['VCO', `${(f * pdiv).toFixed(0)} MHz`],
          ['PLL P (÷)', `${pdiv} → SYSCLK ${f} MHz`],
          ['HCLK / PCLK', `${f / 2} / ${f / 4} MHz`],
          ['I2C kernel', f >= 64 ? 'Fm+ 1 MHz capable' : 'Fm 400 kHz'],
          ['ADC SPI rate', `${fmtSI(Math.min(1e6, f * 1e6 / 80))}SPS`],
        ];
        let ly = y + 28;
        rows.forEach(([k, vv]) => { txt(g, k, x, ly, C.muted, 10.5); txt(g, vv, x + w - 4, ly, C.cyan, 10.5, 'right'); ly += 16; });
        ly += 6;
        g.font = `10.5px ${SANS}`;
        wrapLines(g, 'Faster SYSCLK shortens ISR cost (cycles/µs) but raises dynamic power ∝ C·V²·f; above ~200 MHz most parts need a higher voltage scale and more flash wait states.', w - 4)
          .forEach((l) => { txt(g, l, x, ly, C.dim, 10.5, 'left', SANS); ly += 14; });
      },
    };
  }

  /** Transaction-level timeline for buses we don't decode bit-by-bit. */
  const BUS_PROFILES = {
    ahb: {
      title: 'AHB matrix · GPDMA bursts',
      frame: (st) => [['CPU fetch', C.violet, 3], [S.spiDma ? 'GPDMA INCR8 → SRAM' : 'CPU ld/st (copy loop)', S.spiDma ? C.blue : C.red, 7], ['CPU ld/st', C.violet, 3], st.n % 6 === 5 && S.spiDma ? ['HT/TC IRQ', C.amber, 4] : null, ['idle', null, 2]],
      info: () => ['Multi-layer AHB/AXI matrix: CPU and GPDMA masters arbitrate for SRAM slaves.', 'GPDMA linked-list mode reloads descriptors with zero CPU work.', 'Half-Transfer + Transfer-Complete IRQs implement a ping-pong buffer.', 'On cached cores, clean/invalidate D-cache around DMA buffers.'],
    },
    usb: {
      title: 'USB 2.0 High-Speed microframes (125 µs)',
      mark: (st) => `µSOF ${st.n & 0x7ff}`,
      frame: () => {
        const has = !S.i2cStuck && Math.random() < Math.min(1, (S.params.packetRateKHz * 1000) / 8000);
        return [['SOF', C.violet, 3], ['IN EP1', C.cyan, 3], has ? ['DATA1 · 8 B report', C.green, 7] : ['NAK', C.gray, 3], has ? ['ACK', C.green, 2] : null, ['idle', null, has ? 3 : 9]];
      },
      info: () => ['HS microframe = 125 µs → ≤ 8000 interrupt transfers/s at bInterval = 1.', 'A device only answers IN tokens: NAK when no report is queued.', 'Report descriptor: Digitizer page (0x0D), X/Y absolute, Tip Switch.', S.os === 'windows' ? 'Host: usbxhci → usbhub3 → hidusb.sys → hidclass.sys' : 'Host: xhci-hcd → usbcore → usbhid → hid-multitouch → evdev'],
    },
    ddr: {
      title: 'DDR5 command bus (host DRAM)',
      frame: (st) => [['ACT row ' + ((st.n * 37) % 512), C.amber, 5], ['RD BL16', C.green, 4], ['RD BL16', C.green, 4], ['WR BL16', C.blue, 4], ['PRE', C.violet, 3], st.n % 7 === 6 ? ['REF', C.gray, 4] : null],
      info: () => ['ACT opens a row, RD/WR bursts, PRE closes it; row hits skip tRCD + tRP.', 'Holds NVMe SQ/CQ rings and the PRP/SGL-described data buffers.', 'The SSD DMA engine writes data + CQEs straight into this memory.'],
    },
    l2p: {
      title: 'Controller DRAM cache (FTL)',
      frame: (st) => [['L2P lookup', C.violet, 4], ['NAND read', C.green, 6], ['write-buffer coalesce', C.blue, 8], st.n % 4 === 3 ? ['flush 16 KiB page', C.amber, 6] : null, ['idle', null, 2]],
      info: () => ['FTL keeps the logical→physical map in DRAM (≈ 1 GB per 1 TB at 4 KiB mapping).', 'Write buffer coalesces 4 KiB host writes into full NAND pages.', 'Power-loss-protection capacitors let the buffer flush on power fail.', 'DRAM-less SSDs borrow host RAM via HMB (Host Memory Buffer).'],
    },
    cxl: {
      title: 'PCIe Gen5 / CXL transactions',
      frame: () => [['CXL.io MRd', C.blue, 4], ['M2S Req', C.violet, 4], ['S2M DRS 64 B', C.green, 5], ['CXL.cache H2D', C.amber, 5], ['TLP MWr', C.cyan, 4]],
      info: () => ['CXL runs on the PCIe 5 PHY: CXL.io (PCIe semantics), CXL.cache, CXL.mem.', 'CXL.mem: host load/store to device memory (M2S Req → S2M DRS).', S.os === 'windows' ? 'Windows: CXL memory appears via ACPI (SRAT/HMAT/CEDT).' : 'Linux: cxl_pci / cxl_mem expose device memory as a NUMA node.'],
    },
    nvlink: {
      title: 'NVLink flits (GPU ⇄ GPU)',
      frame: () => [['flit hdr', C.violet, 2], ['data 256 B', C.green, 8], ['CRC', C.amber, 2], ['ack', C.cyan, 2]],
      info: () => ['GPU-to-GPU links switched by NVSwitch inside an 8-GPU node.', 'Carries all-reduce / all-gather collectives (tensor & data parallel).', 'Much higher bandwidth than PCIe; topology managed by fabric manager.'],
    },
  };

  Object.assign(BUS_PROFILES, CATALOG.BUS_PROFILES);   // tier-specific timelines from js/products.js

  class BusViz {
    constructor(bus) {
      this.kind = 'bus'; this.p = BUS_PROFILES[bus];
      this.tokens = []; this.marks = []; this.endX = 0; this.pos = 0; this.st = { n: 0 };
    }
    update(dt, W) {
      this.pos += dt * 75;
      const laneW = W * 0.62;
      while (this.endX < this.pos + laneW + 60) {
        const fr = this.p.frame(this.st).filter(Boolean);
        this.marks.push({ x: this.endX, label: this.p.mark ? this.p.mark(this.st) : null });
        this.st.n++;
        for (const [label, color, w] of fr) {
          const px = w * 12;
          if (color) this.tokens.push({ x: this.endX, w: px, label, color });
          this.endX += px;
        }
      }
      this.tokens = this.tokens.filter((t) => t.x + t.w > this.pos - 40);
      this.marks = this.marks.filter((m) => m.x > this.pos - 40);
    }
    draw(g, W, H) {
      const laneW = W * 0.62, left = 12;
      txt(g, this.p.title, left, 16, C.text, 12, 'left', SANS, '600');
      const ly = H * 0.42, lh = 34;
      g.save(); g.beginPath(); g.rect(left, 0, laneW - left, H); g.clip();
      g.strokeStyle = C.grid;
      g.beginPath(); g.moveTo(left, ly + lh / 2); g.lineTo(laneW, ly + lh / 2); g.stroke();
      for (const m of this.marks) {
        const x = left + m.x - this.pos;
        g.strokeStyle = '#26324f';
        g.beginPath(); g.moveTo(x, ly - 30); g.lineTo(x, ly + lh + 30); g.stroke();
        if (m.label) txt(g, m.label, x + 3, ly - 22, C.dim, 9.5);
      }
      for (const t of this.tokens) {
        const x = left + t.x - this.pos;
        g.fillStyle = t.color + '33'; g.strokeStyle = t.color;
        roundRect(g, x + 1, ly, t.w - 2, lh, 4); g.fill(); g.stroke();
        g.save(); g.beginPath(); g.rect(x + 2, ly, t.w - 4, lh); g.clip();
        txt(g, t.label, x + t.w / 2, ly + lh / 2, t.color, 10, 'center');
        g.restore();
      }
      g.restore();
      txt(g, 'time ▸', laneW - 8, ly + lh + 44, C.dim, 9.5, 'right');
      const ix = laneW + 16, iw = W - ix - 12;
      txt(g, 'What to say in the interview', ix, 16, C.text, 11.5, 'left', SANS, '600');
      let y = 38;
      g.font = `11px ${SANS}`;
      for (const line of this.p.info()) {
        const lines = wrapLines(g, line, iw - 12);
        lines.forEach((l, i) => { txt(g, (i ? '  ' : '• ') + l, ix, y, C.muted, 11, 'left', SANS); y += 15; });
        y += 5;
      }
    }
  }

  /** NVMe command flow sequence diagram + NAND heatmap / HDD platter. */
  class PcieViz {
    constructor() {
      Object.assign(this, { kind: 'pcie', events: [], queue: [], timer: 0, t: 0, cmd: 0, sqT: 0, sqH: 0, cqT: 0, cqH: 0, phase: 1, vec: 0 });
    }
    interval() {
      if (faultActive('ssdIrqStorm')) return 0.06;
      return clamp(0.34 - 0.05 * Math.log10(1 + S.params.packetRateKHz), 0.12, 0.34);
    }
    qsize() { return Math.max(2, Math.min(32, S.params.queueDepth)); }
    script() {
      const D = 0, M = 1, X = 2;
      const ssd = S.media === 'ssd';
      const q = this.qsize();
      const ev = [];
      const cqe = () => ({ f: X, t: M, l: `MWr  CQE (phase ${this.phase})`, c: C.green, fx: () => { this.cqT++; if (this.cqT % q === 0) this.phase ^= 1; } });
      const headDb = () => ({ f: D, t: X, l: 'MWr  CQ0 Head Doorbell', c: C.amber, fx: () => { this.cqH = this.cqT; } });
      if (faultActive('ssdIrqStorm')) {
        for (let k = 0; k < 3; k++) {
          ev.push(cqe());
          ev.push({ f: X, t: D, l: `MSI-X vec ${this.vec++ % 8} → ${S.os === 'windows' ? 'ISR+DPC' : 'hardirq'} (STORM)`, c: C.red });
        }
        ev.push(headDb());
        ev.push({ f: D, t: X, l: 'MWr  SQ0 Tail Doorbell', c: C.amber, fx: () => { this.sqT += 3; this.sqH += 3; } });
        return ev;
      }
      const n = this.cmd++;
      const t0 = this.sqT;
      const mode = S.completionMode;
      ev.push({ f: D, t: M, l: `SQE #${n} (READ) → SQ[${t0 % q}]`, c: C.muted, fx: () => { this.sqT++; } });
      ev.push({ f: D, t: X, l: `MWr  SQ0 Tail Doorbell = ${(t0 + 1) % q}`, c: C.amber });
      if (mode === 'hybrid') ev.push({ f: D, t: D, l: 'sleep ≈ ½ mean latency', c: C.dim });
      ev.push({ f: X, t: M, l: 'MRd  64 B (fetch SQE)', c: C.blue });
      ev.push({ f: M, t: X, l: 'CplD  SQE', c: C.blue, dash: true, fx: () => { this.sqH++; } });
      ev.push({ f: X, t: X, l: ssd ? 'FTL L2P → NAND tR' : 'NCQ tag → seek + rotate', c: C.violet });
      if (mode === 'poll') {
        ev.push({ f: D, t: M, l: 'poll CQ phase ✗', c: C.dim, dash: true });
        ev.push({ f: D, t: M, l: 'poll CQ phase ✗', c: C.dim, dash: true });
      }
      ev.push({ f: X, t: M, l: 'MWr  4 KiB data → PRP1 (DMA)', c: C.green });
      ev.push(cqe());
      if (mode === 'msix') ev.push({ f: X, t: D, l: `MWr  MSI-X vec ${this.vec++ % 8} → ${S.os === 'windows' ? 'ISR → DPC' : 'top-half'}`, c: C.red });
      else ev.push({ f: D, t: M, l: mode === 'poll' ? 'poll CQ phase ✓' : 'poll CQ phase ✓ (1 try)', c: C.violet });
      ev.push(headDb());
      return ev;
    }
    update(dt) {
      this.t += dt;
      this.timer -= dt;
      if (this.timer <= 0) {
        if (!this.queue.length) this.queue = this.script();
        const e = this.queue.shift();
        e.born = this.t;
        this.events.push(e);
        if (e.fx) e.fx();
        this.timer = this.interval();
        if (this.events.length > 40) this.events.shift();
      }
    }
    onStateChange() { this.queue = []; }
    draw(g, W, H) {
      const L = Math.max(320, W * 0.54);
      this.drawRings(g, L);
      const xs = [L * 0.13, L * 0.5, L * 0.87];
      const names = ['Host CPU · driver', 'Host DRAM (SQ/CQ)', S.media === 'ssd' ? 'NVMe controller' : 'HDD controller'];
      const ly = 84;
      xs.forEach((x, i) => {
        g.fillStyle = C.box; g.strokeStyle = C.boxLine;
        const w = Math.min(130, L * 0.3);
        roundRect(g, x - w / 2, ly - 11, w, 22, 5); g.fill(); g.stroke();
        txt(g, names[i], x, ly, C.text, 10.5, 'center', SANS, '600');
        g.strokeStyle = '#223152'; g.setLineDash([3, 4]);
        g.beginPath(); g.moveTo(x, ly + 11); g.lineTo(x, H - 6); g.stroke();
        g.setLineDash([]);
      });
      const rowH = 17;
      const top = ly + 22;
      const rows = Math.max(3, Math.floor((H - top - 6) / rowH));
      const vis = this.events.slice(-rows);
      vis.forEach((e, i) => {
        const y = top + i * rowH + rowH / 2;
        const p = clamp((this.t - e.born) / 0.2, 0, 1);
        const x1 = xs[e.f], x2 = xs[e.t];
        if (e.f === e.t) {
          g.font = `10px ${MONO}`;
          const tw = g.measureText(e.l).width + 10;
          const bx = e.f === 2 ? x1 - tw - 6 : x1 + 6;
          g.fillStyle = '#151d36'; g.strokeStyle = e.c;
          roundRect(g, bx, y - 7, tw, 14, 3); g.fill(); g.stroke();
          txt(g, e.l, bx + 5, y, e.c, 10);
          return;
        }
        const xe = x1 + (x2 - x1) * p;
        g.strokeStyle = e.c; g.lineWidth = 1.4;
        if (e.dash) g.setLineDash([4, 3]);
        g.beginPath(); g.moveTo(x1, y + 3); g.lineTo(xe, y + 3); g.stroke();
        g.setLineDash([]);
        if (p >= 1) {
          const dir = Math.sign(x2 - x1);
          g.fillStyle = e.c;
          g.beginPath(); g.moveTo(x2, y + 3); g.lineTo(x2 - dir * 6, y); g.lineTo(x2 - dir * 6, y + 6); g.closePath(); g.fill();
        }
        txt(g, e.l, (x1 + x2) / 2, y - 4, e.c, 9.5, 'center');
      });
      const right = { x: L + 14, y: 6, w: W - L - 22, h: H - 12 };
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L + 4.5, 6); g.lineTo(L + 4.5, H - 6); g.stroke();
      if (S.media === 'ssd') drawNand(g, right); else drawHdd(g, right);
    }
    drawRings(g, L) {
      const q = this.qsize();
      const x0 = 70, cw = Math.max(4, (L - x0 - 12) / q);
      const rings = [
        ['SQ', this.sqH, this.sqT, C.amber, 'H', 'T'],
        ['CQ', this.cqH, this.cqT, C.green, 'H', 'T'],
      ];
      rings.forEach(([name, h, t, col], r) => {
        const y = 8 + r * 26;
        txt(g, `${name} ring`, 8, y + 7, col, 10.5, 'left', MONO, '600');
        for (let i = 0; i < q; i++) {
          const occupied = ((i - (h % q)) + q) % q < (t - h);
          g.fillStyle = occupied ? col + 'aa' : '#0f182c';
          g.strokeStyle = '#22304f';
          g.fillRect(x0 + i * cw, y, cw - 1.5, 14);
          g.strokeRect(x0 + i * cw, y, cw - 1.5, 14);
        }
        const hx = x0 + (h % q) * cw + cw / 2, tx = x0 + (t % q) * cw + cw / 2;
        txt(g, 'H', hx, y + 20, C.text, 8.5, 'center');
        txt(g, 'T', tx, y + 20, col, 8.5, 'center');
      });
      const mode = faultActive('ssdIrqStorm') ? 'MSI-X STORM' : { msix: 'MSI-X', poll: 'Polling', hybrid: 'Hybrid polling' }[S.completionMode];
      txt(g, `completion: ${mode}`, 8, 60, faultActive('ssdIrqStorm') ? C.red : C.violet, 10, 'left', MONO, '600');
    }
  }

  function drawNand(g, r) {
    const { B, P } = NAND;
    txt(g, `NAND block map · ${B} blocks × ${P} pages`, r.x, r.y + 8, C.text, 11, 'left', SANS, '600');
    const statsH = 60, wearH = 26;
    const cell = Math.max(3, Math.min((r.w - 2) / B, (r.h - 22 - wearH - statsH) / P));
    const gx = r.x, gy = r.y + 20;
    for (let b = 0; b < B; b++) {
      for (let p = 0; p < P; p++) {
        const s = NAND.state[b * P + p];
        g.fillStyle = s === 1 ? '#22a06b' : s === 2 ? '#4b5563' : '#16203a';
        g.fillRect(gx + b * cell, gy + p * cell, cell - 1, cell - 1);
      }
      if (NAND.flash[b] > 0) {
        g.fillStyle = `rgba(251,191,36,${NAND.flash[b] * 0.85})`;
        g.fillRect(gx + b * cell, gy, cell - 1, P * cell - 1);
      }
    }
    if (NAND.active >= 0) {
      g.strokeStyle = C.cyan; g.lineWidth = 1.5;
      g.strokeRect(gx + NAND.active * cell - 0.5, gy - 0.5, cell, P * cell);
    }
    const es = NAND.eraseStats();
    const wy = gy + P * cell + 4;
    for (let b = 0; b < B; b++) {
      const f = es.max ? NAND.erase[b] / es.max : 0;
      const hot = es.max - es.min > 12 && NAND.erase[b] === es.max;
      g.fillStyle = hot ? C.red : `rgba(167,139,250,${0.35 + 0.6 * f})`;
      g.fillRect(gx + b * cell, wy + wearH - 4 - f * (wearH - 6), cell - 1, f * (wearH - 6) + 1);
    }
    txt(g, 'erase count / block', gx + B * cell, wy + wearH + 2, C.dim, 9, 'right');
    let ly = wy + wearH + 14;
    const vf = NAND.validFrac();
    let inv = 0;
    for (let i = 0; i < NAND.N; i++) if (NAND.state[i] === 2) inv++;
    txt(g, `valid ${(vf * 100).toFixed(0)}%  invalid ${(inv / NAND.N * 100).toFixed(0)}%  free blocks ${NAND.free.length}`, r.x, ly, C.text, 10); ly += 14;
    txt(g, `WAF ${NAND.wafEma.toFixed(2)}  GC runs ${NAND.gcRuns}  erase ${es.min}–${es.max}`, r.x, ly, NAND.wafEma > 3 ? C.red : C.text, 10); ly += 14;
    txt(g, `wear-level ${S.wearLeveling ? 'ON' : 'OFF'} · BG GC ${S.bgGc ? 'ON' : 'OFF'} · stall ×${NAND.latFactor.toFixed(1)}`, r.x, ly, S.wearLeveling ? C.muted : C.amber, 10); ly += 14;
    const lg = [['#22a06b', 'valid'], ['#4b5563', 'invalid'], ['#16203a', 'free'], [C.amber, 'GC erase'], [C.cyan, 'open block']];
    let lx = r.x;
    lg.forEach(([c, l]) => {
      g.fillStyle = c; g.fillRect(lx, ly - 4, 8, 8);
      txt(g, l, lx + 11, ly, C.dim, 9);
      g.font = `9px ${MONO}`;
      lx += g.measureText(l).width + 22;
    });
  }

  function drawHdd(g, r) {
    txt(g, `HDD platter · NCQ ${S.ncq ? 'ON (RPO reorder)' : 'OFF (FIFO)'}`, r.x, r.y + 8, S.ncq ? C.text : C.red, 11, 'left', SANS, '600');
    const R = Math.min(r.w * 0.36, (r.h - 70) / 2);
    const cx = r.x + R + 10, cy = r.y + 24 + R;
    g.fillStyle = '#0f182c'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    g.strokeStyle = '#1c2846';
    for (let k = 1; k <= 6; k++) { g.beginPath(); g.arc(cx, cy, R * (0.15 + k * 0.135), 0, TAU); g.stroke(); }
    g.fillStyle = '#26324f'; g.beginPath(); g.arc(cx, cy, R * 0.12, 0, TAU); g.fill();
    // index mark rotates with the platter
    const ia = HDD.rot;
    g.strokeStyle = C.dim; g.beginPath(); g.moveTo(cx + Math.cos(ia) * R * 0.14, cy + Math.sin(ia) * R * 0.14); g.lineTo(cx + Math.cos(ia) * R, cy + Math.sin(ia) * R); g.stroke();
    for (const q of HDD.reqs) {
      const a = (q.angle + HDD.rot) % TAU;
      const rr = R * q.track;
      const isT = q === HDD.target;
      g.fillStyle = isT ? C.amber : C.cyan;
      g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, isT ? 4.5 : 3, 0, TAU); g.fill();
    }
    // actuator arm: pivot right-bottom, head at angle 0 on track radius
    const hx = cx + R * HDD.head, hy = cy;
    const px = cx + R + 22, py = cy + R * 0.85;
    g.strokeStyle = '#94a3b8'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(px, py); g.lineTo(hx, hy); g.stroke();
    g.lineWidth = 1;
    g.fillStyle = HDD.flash > 0 ? C.green : '#cbd5e1';
    g.beginPath(); g.arc(hx, hy, 4, 0, TAU); g.fill();
    g.fillStyle = '#334155'; g.beginPath(); g.arc(px, py, 6, 0, TAU); g.fill();
    let ly = cy + R + 18;
    const tx = r.x;
    txt(g, `queued tags ${HDD.reqs.length} · served ${HDD.done}`, tx, ly, C.text, 10); ly += 14;
    txt(g, `avg access ≈ ${HDD.avgAccessMs.toFixed(1)} ms (sim, 7200 rpm)`, tx, ly, HDD.avgAccessMs > 9 ? C.red : C.green, 10); ly += 14;
    txt(g, S.ncq ? 'shortest positioning time first' : 'arrival order → long seeks + full-rev waits', tx, ly, C.muted, 10);
  }

  /** GPUDirect RDMA data path + CPO PAM4 modulation and eye diagram. */
  class RdmaViz {
    constructor() {
      this.kind = 'rdma'; this.t = 0; this.dots = []; this.acc = 0;
      this.syms = []; this.symOff = 0;
      this.eye = document.createElement('canvas');
      this.ectx = this.eye.getContext('2d');
      this.lay = null;
    }
    layout(W, H) {
      const L = W * 0.5;
      const bw = Math.min(112, L * 0.28), bh = 32;
      const top = 40, mid = Math.max(top + 74, H * 0.44), bot = H - 86;
      const box = (fx, y, label, sub) => ({ x: L * fx, y, w: bw, h: bh, label, sub, cx: L * fx + bw / 2, cy: y + bh / 2 });
      const B = {
        gpu: box(0.03, top, 'GPU HBM', 'source buffer'),
        sw: box(0.36, top, 'PCIe switch', 'P2P / ACS'),
        nic: box(0.69, top, 'RDMA NIC', 'RoCEv2 QP'),
        cpu: box(0.03, mid, 'Host CPU', 'memcpy'),
        mem: box(0.36, mid, 'Host DRAM', 'bounce buffer'),
        cpo: box(0.69, mid, 'CPO engine', 'E→O PAM4'),
        remote: box(0.69, Math.max(mid + 50, bot), 'Remote GPU', 'HBM dest'),
      };
      const pts = (...ids) => ids.map((i) => [B[i].cx, B[i].cy]);
      const mk = (p) => {
        const cum = [0];
        for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        return { p, cum, len: cum[cum.length - 1] };
      };
      this.lay = { L, B, W, H, direct: mk(pts('gpu', 'sw', 'nic', 'cpo', 'remote')), bounce: mk(pts('gpu', 'sw', 'mem', 'sw', 'nic', 'cpo', 'remote')) };
    }
    update(dt, W, H) {
      this.t += dt;
      if (!this.lay || this.lay.W !== W || this.lay.H !== H) this.layout(W, H);
      // data path dots
      this.acc += dt * 3;
      while (this.acc >= 1) { this.acc -= 1; this.dots.push({ s: 0, path: S.gpuDirect ? 'direct' : 'bounce', wait: 0, dwelled: false }); }
      for (const d of this.dots) {
        const path = this.lay[d.path];
        if (d.wait > 0) { d.wait -= dt; continue; }
        d.s += dt * (d.path === 'direct' ? 170 : 115);
        if (d.path === 'bounce' && !d.dwelled && d.s >= path.cum[2]) { d.s = path.cum[2]; d.wait = 0.45; d.dwelled = true; }
      }
      this.dots = this.dots.filter((d) => d.s < this.lay[d.path].len);
      // PAM4 symbol stream
      const symW = 16, wR = W - this.lay.L - 30;
      this.symOff += dt * 50;
      while (this.symOff >= symW) { this.syms.shift(); this.symOff -= symW; }
      while (this.syms.length < wR / symW + 3) this.syms.push(randInt(0, 3));
      // eye diagram persistence
      const ew = Math.max(80, Math.min(wR * 0.5, 220)), eh = Math.max(60, (H - 20) * 0.5 - 30);
      if (this.eye.width !== Math.round(ew) || this.eye.height !== Math.round(eh)) {
        this.eye.width = Math.round(ew); this.eye.height = Math.round(eh);
      }
      this.drawEyeTraces();
    }
    drawEyeTraces() {
      const g = this.ectx, w = this.eye.width, h = this.eye.height;
      g.fillStyle = 'rgba(8,12,24,0.10)'; g.fillRect(0, 0, w, h);
      const { sigma, comp } = linkEye();
      const lv = (l) => 0.5 + (l / 3 - 0.5) * comp;
      g.strokeStyle = 'rgba(34,211,238,0.33)'; g.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        const a = randInt(0, 3), b = randInt(0, 3), c = randInt(0, 3);
        const off = gauss() * sigma, jit = gauss() * 0.035;
        g.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = (i / 40) * 2;
          const v = u < 1 ? lv(a) + (lv(b) - lv(a)) * smooth(u + jit) : lv(b) + (lv(c) - lv(b)) * smooth(u - 1 + jit);
          const x = (i / 40) * w;
          const y = h - (clamp(v + off + gauss() * sigma * 0.25, -0.1, 1.1) * 0.86 + 0.07) * h;
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.stroke();
      }
    }
    draw(g, W, H) {
      if (!this.lay) this.layout(W, H);
      const { L, B } = this.lay;
      const direct = S.gpuDirect;
      txt(g, direct ? 'GPUDirect RDMA: zero-copy, CPU bypassed' : 'Host bounce: GPU → DRAM → NIC (2 extra copies)', 10, 16, direct ? C.green : C.red, 11.5, 'left', SANS, '600');
      const drawPath = (path, col, on) => {
        g.strokeStyle = on ? col : '#1c2846'; g.lineWidth = on ? 2 : 1.2;
        g.setLineDash(on ? [] : [4, 4]);
        g.beginPath(); path.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        g.setLineDash([]);
      };
      drawPath(this.lay.bounce, C.amber, !direct);
      drawPath(this.lay.direct, C.green, direct);
      g.strokeStyle = direct ? '#1c2846' : C.amber; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(B.cpu.x + B.cpu.w, B.cpu.cy); g.lineTo(B.mem.x, B.mem.cy); g.stroke(); g.setLineDash([]);
      for (const [id, b] of Object.entries(B)) {
        const busy = !direct && (id === 'cpu' || id === 'mem');
        const bypass = direct && id === 'cpu';
        g.fillStyle = busy ? '#2a1118' : C.box;
        g.strokeStyle = busy ? C.red : bypass ? '#1c2846' : C.boxLine;
        roundRect(g, b.x, b.y, b.w, b.h, 5); g.fill(); g.stroke();
        txt(g, b.label, b.cx, b.y + 11, bypass ? C.dim : C.text, 10.5, 'center', SANS, '600');
        txt(g, bypass ? 'bypassed' : b.sub, b.cx, b.y + 23, busy ? C.red : C.muted, 9, 'center');
      }
      for (const d of this.dots) {
        const path = this.lay[d.path];
        let i = 1;
        while (i < path.cum.length - 1 && path.cum[i] < d.s) i++;
        const seg = path.cum[i] - path.cum[i - 1] || 1;
        const f = clamp((d.s - path.cum[i - 1]) / seg, 0, 1);
        const x = path.p[i - 1][0] + (path.p[i][0] - path.p[i - 1][0]) * f;
        const y = path.p[i - 1][1] + (path.p[i][1] - path.p[i - 1][1]) * f;
        g.fillStyle = d.path === 'direct' ? C.green : C.amber;
        g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
      }
      const steps = direct
        ? ['① ibv_post_send: doorbell from user space', '② NIC DMA-reads the GPU BAR (PCIe P2P)', '③ RoCEv2 → SerDes → CPO optics → remote HBM']
        : ['① cudaMemcpy D2H into pinned host buffer', '② CPU/DRAM bandwidth + 2 extra copies', '③ NIC DMA-reads host DRAM, then optics'];
      let sy = H - 44;
      steps.forEach((s) => { txt(g, s, 10, sy, direct ? C.muted : C.amber, 10); sy += 14; });

      // ---- right side: PAM4 + optical + eye ----
      const x0 = L + 16, wR = W - x0 - 10;
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L + 6.5, 6); g.lineTo(L + 6.5, H - 6); g.stroke();
      const { sigma, comp } = linkEye();
      const lv = (l) => 0.5 + (l / 3 - 0.5) * comp;
      txt(g, 'Electrical PAM4 · 112 GBd → 224 Gb/s/lane', x0, 14, C.text, 11, 'left', SANS, '600');
      const wy = 26, wh = Math.max(50, H * 0.24);
      const lx = x0 + 34;
      const levelsTxt = ['00', '01', '11', '10'];
      for (let l = 0; l < 4; l++) {
        const y = wy + (1 - lv(l)) * wh;
        g.strokeStyle = '#18223a'; g.beginPath(); g.moveTo(lx, y); g.lineTo(x0 + wR, y); g.stroke();
        txt(g, `${l} ${levelsTxt[l]}`, x0, y, C.dim, 9);
      }
      const symW = 16;
      g.save(); g.beginPath(); g.rect(lx, 0, wR - 34, H); g.clip();
      g.strokeStyle = C.cyan; g.lineWidth = 1.6; g.beginPath();
      this.syms.forEach((s, i) => {
        const prev = i ? this.syms[i - 1] : s;
        for (let k = 0; k <= 8; k++) {
          const u = k / 8;
          const v = lv(prev) + (lv(s) - lv(prev)) * smooth(u / 0.35);
          const x = lx + i * symW - this.symOff + u * symW;
          const y = wy + (1 - v) * wh + gauss() * sigma * wh * 0.12;
          if (i === 0 && k === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
      });
      g.stroke();
      const oy = wy + wh + 12;
      this.syms.forEach((s, i) => {
        const a = S.laserDegraded && !S.serdesRetrained ? 0.42 + 0.33 * (s / 3) : 0.1 + 0.9 * (s / 3);
        g.fillStyle = `rgba(244,114,182,${a.toFixed(3)})`;
        g.fillRect(lx + i * symW - this.symOff, oy, symW - 1, 14);
      });
      g.restore();
      txt(g, 'light', x0, oy + 7, C.pink, 9);
      txt(g, 'E→O: ring/MZM modulator maps 4 voltage levels to 4 optical intensities', x0, oy + 26, C.dim, 9.5);

      const ey = oy + 42;
      txt(g, 'PAM4 eye (3 eyes)', x0, ey, C.text, 11, 'left', SANS, '600');
      const ew = this.eye.width, eh = this.eye.height;
      g.fillStyle = '#080c18'; g.fillRect(x0, ey + 10, ew, eh);
      g.drawImage(this.eye, x0, ey + 10);
      g.strokeStyle = C.grid; g.strokeRect(x0, ey + 10, ew, eh);
      const ber = linkBer();
      const sx = x0 + ew + 12;
      let ly = ey + 18;
      const rows = [
        ['σ noise', sigma.toFixed(3), sigma > 0.06 ? C.red : C.green],
        ['level spacing', (comp / 3).toFixed(3), comp < 0.9 ? C.amber : C.green],
        ['Q factor', ber.q.toFixed(2), ber.q < 3.5 ? C.red : C.green],
        ['pre-FEC BER', ber.pre.toExponential(1), ber.pre > ber.limit ? C.red : C.green],
        ['KP4 limit', ber.limit.toExponential(1), C.muted],
        ['FEC RS(544,514)', S.fec ? 'ON' : 'OFF', S.fec ? C.green : C.amber],
        ['post-FEC', ber.post <= 1e-15 ? '< 1e-15' : ber.post.toExponential(1), ber.post > 1e-12 ? C.red : C.green],
      ];
      if (sx + 120 < x0 + wR) {
        rows.forEach(([k, v, c]) => { txt(g, k, sx, ly, C.muted, 10); txt(g, v, x0 + wR, ly, c, 10, 'right'); ly += 15; });
      }
    }
  }

  /** Visualizers contributed by plug-ins: kind -> { title, create(link, cfg), caption(win), controls(box, ui) } */
  const VIZ_REGISTRY = {};
  function registerViz(kind, def) { VIZ_REGISTRY[kind] = def; }
  const vizCfg = (link) => val(link.viz);

  function makeViz(link) {
    const cfg = vizCfg(link);
    if (VIZ_REGISTRY[cfg.kind]) {
      const v = VIZ_REGISTRY[cfg.kind].create(link, cfg);
      v.kind = v.kind || cfg.kind;
      return v;
    }
    switch (cfg.kind) {
      case 'i2c': return new WaveViz(i2cConfig(cfg.mode));
      case 'spi': return new WaveViz(spiConfig(S.productId === 'touch' ? 'hid' : 'adc'));
      case 'clock': return new WaveViz(clockConfig());
      case 'bus': return new BusViz(cfg.bus);
      case 'pcie': return new PcieViz();
      case 'rdma': return new RdmaViz();
      default: return new BusViz('ahb');
    }
  }

  const VIZ_TITLES = {
    i2c: 'I2C / SMBus Timing', spi: 'SPI Timing', clock: 'Clock Tree', bus: 'Bus Transactions',
    pcie: 'PCIe DMA · NVMe Queues', rdma: 'RDMA · CPO Optical',
  };
  const vizTitle = (kind) => I18N.vizTitle(kind) || (VIZ_REGISTRY[kind] && VIZ_REGISTRY[kind].title) || VIZ_TITLES[kind] || kind;

  function vizCaption() {
    const v = S.viz;
    if (!v) return '';
    const win = S.os === 'windows';
    const zhCap = I18N.caption(v.kind, v.mode, win);
    if (zhCap) return zhCap;
    if (VIZ_REGISTRY[v.kind] && VIZ_REGISTRY[v.kind].caption) return VIZ_REGISTRY[v.kind].caption(win);
    switch (v.kind) {
      case 'i2c':
        if (v.mode === 'smbus') {
          return `SMBus "Read Byte" from the GPU thermal sensor (0x4C). ALERT# (red) asserts above 85 °C. ${win ? 'Host sees it through IPMI (ipmidrv.sys) / Redfish events from the BMC.' : 'OpenBMC describes these buses in its Device Tree; the host reads sensors via ipmi_si or Redfish.'}`;
        }
        if (v.mode === 'sensor') {
          return `Two I2C devices on one bus: TMP117 temperature read (S · 0x48 W · ptr 0x00 · Sr · 0x48 R · MSB · LSB · NACK · P, 7.8125 m°C/LSB) and a 24LC256 EEPROM write (S · 0xA0 · addr hi/lo · data… · P, then ACK polling while the internal write cycle t_WR runs). ${S.eepromPageAware ? 'Writes are split at 64-byte page boundaries.' : 'One write crosses a page boundary → the address counter wraps (red).'} ${win ? 'Windows: SpbCx client driver (KMDF) on the I2C controller.' : 'Linux: hwmon tmp117 + at24/nvmem drivers.'}`;
        }
        return `Logic-analyzer view: newest bits enter on the right. Touch controller pulls INT# low → host does S · addr W · register · Sr · addr R · report bytes · P. ${win ? 'Windows host: hidi2c.sys (ACPI PNP0C50) with a PASSIVE_LEVEL GPIO interrupt.' : 'Linux host: i2c-hid with a threaded IRQ (IRQF_ONESHOT) → hid-multitouch → evdev.'}`;
      case 'spi':
        if (v.mode === 'hid') return `HID-over-SPI: INT# asserts, host clocks out a read command and the controller returns an input-report header + 64-byte multi-touch report at 10 MHz. ${win ? 'Windows 11: hidspicx.sys.' : 'Linux: vendor spi-hid driver.'}`;
        return `SPI mode 0 with two chip selects: the 8-channel 16-bit SAR ADC gets a configuration word on MOSI (next channel) while MISO returns the result of the conversion started TWO frames earlier (pipelined sequencer); every 8th frame a 24-bit DAC write goes to CS_DAC#. ${S.spiDma ? 'GPDMA moves samples to SRAM without the CPU.' : 'Without DMA each sample costs an interrupt → overrun (red).'} ${win ? 'Windows (if on a SoC): SpbCx client driver.' : 'Linux: spi-core + IIO triggered buffer.'}`;
      case 'clock':
        return 'Derived clocks from the PLL. Every interface timing (I2C SCL, SPI SCK, ISR cost) scales from these dividers: change the Clock Frequency field to see it.';
      case 'bus':
        return 'Transaction-level timeline (not bit-accurate). Use it to narrate who owns the bus and when.';
      case 'pcie':
        return `NVMe command lifecycle as PCIe TLPs: SQE in host RAM → Tail Doorbell (MWr) → controller MRd/CplD → DMA data → CQE → ${S.completionMode === 'msix' ? 'MSI-X' : 'polling'} → Head Doorbell. ${win ? 'Windows: Storport ISR → DPC; no hybrid-poll knob, so use NVMe interrupt coalescing.' : 'Linux: blk-mq hw queue ↔ NVMe SQ/CQ pair; io_uring IOPOLL / HYBRID_IOPOLL skips MSI-X.'}`;
      case 'rdma':
        return `Left: RDMA data path. ${S.gpuDirect ? 'GPUDirect lets the NIC DMA straight from GPU memory.' : 'Bounce path burns CPU and host-DRAM bandwidth.'} Right: electrical PAM4 (4 levels, Gray-coded) converted to optical intensity in the co-packaged optics, plus the receiver eye. ${win ? 'Windows: NetworkDirect / NDKPI.' : 'Linux: libibverbs kernel bypass + nvidia-peermem.'}`;
      default: return '';
    }
  }

  /* =====================================================================
   * 9. Block diagram + packet flow animator
   * ===================================================================== */
  let linkEls = {};
  let nodeEls = {};

  class FlowAnimator {
    constructor() { this.packets = []; this.layer = null; }
    reset(layer) {
      this.packets.forEach((p) => p.el.remove());
      this.packets = []; this.layer = layer;
    }
    spawn(L) {
      if (L.faulted && L.stalledCount >= 8) return;
      const d = L.def.dir;
      const dir = d === 'both' ? (Math.random() < 0.5 ? 1 : -1) : d === 'rev' ? -1 : 1;
      const el = svgEl('circle', { r: 3.4, class: 'pkt', fill: L.def.color }, this.layer);
      const p = { L, el, t: 0, dir, stalled: false, stopAt: 2 };
      if (L.faulted) { p.stopAt = 0.5 - 0.04 * L.stalledCount; L.stalledCount++; }
      this.packets.push(p);
    }
    tick(dt) {
      const prod = PRODUCTS[S.productId];
      const rate = S.params.packetRateKHz;
      const perf = clamp(S.perfScale, 0.05, 1);
      const base = clamp(0.8 + 2.4 * Math.log10(1 + rate * prod.visRateScale), 0.5, 12) * perf;
      const speed = clamp(70 + 45 * Math.log10(S.params.clockMHz), 80, 260) * (0.35 + 0.65 * perf);
      for (const id in linkEls) {
        const L = linkEls[id];
        if (!L.active) continue;
        L.acc += dt * base * (L.def.weight ?? 1);
        while (L.acc >= 1) { L.acc -= 1; this.spawn(L); }
      }
      const keep = [];
      for (const p of this.packets) {
        const L = p.L;
        if (p.stalled) {
          if (L.faulted && L.active) { keep.push(p); continue; }
          p.stalled = false; p.el.classList.remove('stalled');
        }
        if (!L.active && !p.stalled && p.t < 0.05) { p.el.remove(); continue; }
        p.t += (dt * speed) / L.len;
        if (L.faulted && p.t >= p.stopAt) { p.t = p.stopAt; p.stalled = true; p.el.classList.add('stalled'); }
        if (p.t >= 1) { p.el.remove(); continue; }
        const pos = p.dir > 0 ? p.t : 1 - p.t;
        const pt = L.wire.getPointAtLength(pos * L.len);
        p.el.setAttribute('cx', pt.x.toFixed(1));
        p.el.setAttribute('cy', pt.y.toFixed(1));
        keep.push(p);
      }
      this.packets = keep;
    }
  }
  const FLOW = new FlowAnimator();

  function renderDiagram() {
    const svg = $('#diagram');
    const prod = PRODUCTS[S.productId];
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${prod.view[0]} ${prod.view[1]}`);
    const defs = svgEl('defs', null, svg);
    // userSpaceOnUse: an objectBoundingBox filter on a perfectly horizontal line has a
    // zero-height bbox and would make the selected wire disappear.
    const filt = svgEl('filter', { id: 'glow', filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: prod.view[0], height: prod.view[1] }, defs);
    svgEl('feGaussianBlur', { stdDeviation: '2.5', result: 'b' }, filt);
    const merge = svgEl('feMerge', null, filt);
    svgEl('feMergeNode', { in: 'b' }, merge);
    svgEl('feMergeNode', { in: 'SourceGraphic' }, merge);
    const grid = svgEl('g', null, svg);
    for (let x = 40; x < prod.view[0]; x += 40) svgEl('line', { x1: x, y1: 0, x2: x, y2: prod.view[1], class: 'gridline' }, grid);
    for (let y = 40; y < prod.view[1]; y += 40) svgEl('line', { x1: 0, y1: y, x2: prod.view[0], y2: y, class: 'gridline' }, grid);

    const gLinks = svgEl('g', null, svg);
    const gNodes = svgEl('g', null, svg);
    const gPackets = svgEl('g', null, svg);
    const gTags = svgEl('g', null, svg);
    linkEls = {}; nodeEls = {};

    for (const n of prod.nodes) {
      const w = n.w || 170, h = n.h || 58;
      const g = svgEl('g', { class: 'node', 'data-tip': `node.${prod.id}.${n.id}` }, gNodes);
      svgEl('rect', { class: 'box', x: n.x, y: n.y, width: w, height: h, rx: 8 }, g);
      const title = svgEl('text', { class: 'title', x: n.x + 10, y: n.y + 20 }, g);
      const sub = svgEl('text', { class: 'sub', x: n.x + 10, y: n.y + 37 }, g);
      const entry = { def: n, g, title, sub, minis: [] };
      if (n.grid) {
        // Sub-units drawn inside a node: 8 GPUs (NVLink mesh) or 4 cameras.
        const G = n.grid;
        const cw = G.w, ch = G.h, gx = n.x + G.x0, gy = n.y + G.y0;
        const cols = G.cols, rows = Math.ceil(G.n / cols);
        const gapX = cols > 1 ? (w - 2 * G.x0 - cols * cw) / (cols - 1) : 0, gapY = G.gapY;
        const centers = [];
        for (let i = 0; i < G.n; i++) {
          const col = i % cols, row = Math.floor(i / cols);
          centers.push([gx + col * (cw + gapX) + cw / 2, gy + row * (ch + gapY) + ch / 2]);
        }
        if (G.mesh) {
          for (let i = 0; i < G.n; i++) {
            for (let j = i + 1; j < G.n; j++) {
              svgEl('line', { class: 'mesh', x1: centers[i][0], y1: centers[i][1], x2: centers[j][0], y2: centers[j][1] }, g);
            }
          }
        }
        void rows;
        centers.forEach(([cx, cy], i) => {
          const r = svgEl('rect', { class: 'mini', x: cx - cw / 2, y: cy - ch / 2, width: cw, height: ch, rx: 5, fill: '#12352b', stroke: C.green }, g);
          const t = svgEl('text', { class: 'mini-label', x: cx, y: cy + 4, 'text-anchor': 'middle' }, g);
          t.textContent = G.label(i);
          entry.minis.push(r);
        });
      }
      nodeEls[n.id] = entry;
    }

    for (const L of prod.links) {
      const d = 'M' + L.pts.map((p) => p.join(',')).join(' L');
      const g = svgEl('g', { class: 'link', tabindex: '0', role: 'button', 'data-tip': `link.${prod.id}.${L.id}` }, gLinks);
      const wire = svgEl('path', { d, class: 'wire', stroke: L.color }, g);
      svgEl('path', { d, class: 'hit' }, g);
      const entry = { def: L, g, wire, len: 1, acc: Math.random(), stalledCount: 0, active: true, faulted: false };
      const choose = () => selectIface(L.id);
      g.addEventListener('click', choose);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
      linkEls[L.id] = entry;
    }
    // Lengths + tags need the elements in the DOM.
    for (const id in linkEls) {
      const e = linkEls[id];
      e.len = e.wire.getTotalLength() || 1;
      const mid = e.wire.getPointAtLength(e.len * (e.def.tagAt ?? 0.5));
      const tag = svgEl('g', { class: 'tag', 'data-tip': `link.${prod.id}.${id}` }, gTags);
      tag.style.color = e.def.color;
      const rect = svgEl('rect', { rx: 4, height: 17 }, tag);
      const text = svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', x: mid.x, y: mid.y }, tag);
      e.tag = tag; e.tagRect = rect; e.tagText = text; e.mid = mid;
      tag.addEventListener('click', () => selectIface(id));
    }
    FLOW.reset(gPackets);
    updateDiagramState(true);
  }

  function faultedSets() {
    const links = new Set(), nodes = new Set();
    for (const id in S.faultStatus) {
      if (S.faultStatus[id] !== 'active') continue;
      FAULTS[id].links.forEach((l) => links.add(l));
      FAULTS[id].nodes.forEach((n) => nodes.add(n));
    }
    return { links, nodes };
  }

  function updateDiagramState(relabel = false) {
    const { links, nodes } = faultedSets();
    for (const id in linkEls) {
      const e = linkEls[id];
      const active = e.def.active ? e.def.active(S) : true;
      const faulted = links.has(id);
      if (e.faulted && !faulted) e.stalledCount = 0;
      e.active = active; e.faulted = faulted;
      e.g.classList.toggle('inactive', !active);
      e.g.classList.toggle('faulted', faulted);
      e.g.classList.toggle('selected', S.ifaceId === id);
      e.tag.classList.toggle('inactive', !active);
      e.tag.classList.toggle('faulted', faulted);
      e.tag.classList.toggle('selected', S.ifaceId === id);
      const label = val(e.def.label);
      e.g.setAttribute('aria-label', `${label} interface${faulted ? ' (faulted)' : ''}`);
      if (relabel || e.tagText.textContent !== label) {
        e.tagText.textContent = label;
        const bb = e.tagText.getBBox();
        e.tagRect.setAttribute('x', (bb.x - 6).toFixed(1));
        e.tagRect.setAttribute('y', (e.mid.y - 8.5).toFixed(1));
        e.tagRect.setAttribute('width', (bb.width + 12).toFixed(1));
      }
    }
    for (const id in nodeEls) {
      const n = nodeEls[id];
      n.g.classList.toggle('faulted', nodes.has(id));
      const t = val(n.def.title), s = val(n.def.sub);
      if (n.title.textContent !== t) n.title.textContent = t;
      if (n.sub.textContent !== s) n.sub.textContent = s;
      if (n.minis.length && n.def.id === 'cams') {
        // camera 2 is the one behind the long FPC (CSI-2 lane-skew fault)
        n.minis.forEach((r, i) => {
          const bad = i === 2 && S.csiSiFault && !S.csiDeskew;
          r.setAttribute('fill', bad ? '#3b1418' : '#12352b');
          r.setAttribute('stroke', bad ? C.red : C.green);
        });
      } else if (n.minis.length) {
        const temp = S.gpuTemp;
        const [fill, stroke] = temp >= 88 ? ['#3b1418', C.red] : temp >= 80 ? ['#3a2e0f', C.amber] : ['#12352b', C.green];
        n.minis.forEach((r, i) => {
          const hot = S.fanFail && !S.fanBoost && (i === 2 || i === 3 || i === 6);
          r.setAttribute('fill', hot && temp > 75 ? '#3b1418' : fill);
          r.setAttribute('stroke', hot && temp > 75 ? C.red : stroke);
        });
      }
    }
  }

  /* =====================================================================
   * 10. UI rendering
   * ===================================================================== */
  function log(msg, level = 'info') {
    const ol = $('#eventLog');
    const li = htmlEl('li', { class: 'log-' + level });
    li.append(htmlEl('time', null, new Date().toTimeString().slice(0, 8)), document.createTextNode(' ' + msg));
    ol.prepend(li);
    while (ol.children.length > 150) ol.lastChild.remove();
  }

  function renderTierSelector() {
    const nav = $('#tierSelector');
    nav.replaceChildren();
    for (const p of Object.values(PRODUCTS)) {
      const b = htmlEl('button', { type: 'button', class: 'tier-btn', title: `${p.tier} ${p.name} · ${p.chip}`, 'aria-pressed': String(S.productId === p.id), onclick: () => { if (S.productId !== p.id) selectProduct(p.id); } });
      b.append(htmlEl('span', { class: 'lv' }, p.tier));
      const t = htmlEl('span');
      t.append(document.createTextNode(pText(p, 'short') || pText(p, 'name')), htmlEl('small', null, pText(p, 'chip')));
      b.dataset.tip = `tier.${p.id}`;
      b.append(t);
      nav.append(b);
    }
  }

  const FIELDS = [
    { key: 'clockMHz', label: tr('Clock Frequency', '時脈頻率'), unit: 'MHz' },
    { key: 'packetRateKHz', label: tr('Packet Rate', '封包速率'), unit: 'kHz' },
    { key: 'queueDepth', label: tr('Queue Depth', '佇列深度'), unit: tr('entries', '筆') },
  ];

  function renderParamForm() {
    const form = $('#paramForm');
    form.replaceChildren();
    const prod = PRODUCTS[S.productId];
    for (const f of FIELDS) {
      const [lo, hi] = prod.limits[f.key];
      const wrap = htmlEl('div', { class: 'field', id: 'field-' + f.key });
      const lab = htmlEl('label', { for: 'in-' + f.key, 'data-tip': `param.${f.key}` });
      lab.append(document.createTextNode(f.label + ' '), htmlEl('span', { class: 'unit' }, `(${f.unit})`));
      const iw = htmlEl('div', { class: 'input-wrap' });
      const input = htmlEl('input', {
        type: 'number', id: 'in-' + f.key, min: lo, max: hi, step: prod.steps[f.key] < 1 ? 'any' : prod.steps[f.key],
        inputmode: f.key === 'queueDepth' ? 'numeric' : 'decimal', 'data-key': f.key, 'aria-describedby': 'hint-' + f.key,
      });
      input.value = S.params[f.key];
      input.addEventListener('change', onParamInput);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); onParamInput(e); } });
      iw.append(input, htmlEl('span', { class: 'suffix' }, `${lo}–${hi}`));
      wrap.append(lab, iw, htmlEl('small', { id: 'hint-' + f.key }));
      form.append(wrap);
    }
    const actions = htmlEl('div', { class: 'form-actions' });
    actions.append(htmlEl('button', { type: 'button', class: 'btn', onclick: () => { setParams(PRODUCTS[S.productId].defaults(S)); log(tr('Parameters restored to product defaults', '參數已恢復為此層級的預設值'), 'dim'); } }, tr('Restore defaults', '恢復預設值')));
    form.append(actions);
    form.onsubmit = (e) => e.preventDefault();
    renderHints();
  }

  function renderHints() {
    const z = I18N.product(S.productId);
    const h = z && z.hints ? z.hints(S.params, S, calc, { fmtSI, fmtRate }) : PRODUCTS[S.productId].hints(S.params, S);
    for (const f of FIELDS) {
      const el = $('#hint-' + f.key);
      if (el) el.textContent = h[f.key];
    }
  }

  function syncParamInputs() {
    for (const f of FIELDS) {
      const el = $('#in-' + f.key);
      if (el && document.activeElement !== el) el.value = S.params[f.key];
    }
    renderHints();
  }

  function flashField(key) {
    const w = $('#field-' + key);
    if (!w) return;
    w.classList.add('flash');
    setTimeout(() => w.classList.remove('flash'), 900);
  }

  function onParamInput(e) {
    const key = e.target.dataset.key;
    const prod = PRODUCTS[S.productId];
    const [lo, hi] = prod.limits[key];
    const label = FIELDS.find((f) => f.key === key).label;
    let v = parseFloat(e.target.value);
    if (!isFinite(v)) {
      e.target.value = S.params[key];
      flashField(key);
      log(tr(`${label}: not a number, kept ${S.params[key]}`, `${label}：不是數字，維持 ${S.params[key]}`), 'warn');
      return;
    }
    if (key === 'queueDepth' || key === 'clockMHz') v = Math.round(v);
    const c = clamp(v, lo, hi);
    if (c !== v) { flashField(key); log(tr(`${label} clamped to ${c} (allowed ${lo}–${hi})`, `${label} 已限制為 ${c}（允許 ${lo}–${hi}）`), 'warn'); }
    e.target.value = c;
    if (c !== S.params[key]) {
      setParams({ [key]: c });
      log(`${label} = ${c} ${FIELDS.find((f) => f.key === key).unit}`, 'dim');
    }
  }

  function setParams(patch, announce = false) {
    const prod = PRODUCTS[S.productId];
    for (const k in patch) {
      const [lo, hi] = prod.limits[k];
      S.params[k] = clamp(patch[k], lo, hi);
      if (announce) flashField(k);
    }
    syncParamInputs();
    if (announce) log(`${tr('Parameters', '參數')} → clock ${S.params.clockMHz} MHz · rate ${S.params.packetRateKHz} kHz · QD ${S.params.queueDepth}`, 'dim');
    updateDiagramState();
  }

  const TILE_KEYS = ['thr', 'lat', 'irq', 'cpu', 'queue', 'drops'];
  function renderMetricsSkeleton() {
    const box = $('#metrics');
    box.replaceChildren();
    const names = {
      thr: tr('Throughput', '吞吐量'), lat: tr('Latency avg / p99', '延遲 平均 / p99'), irq: tr('Interrupt rate', '中斷率'),
      cpu: tr('CPU load', 'CPU 負載'), queue: tr('Queue occupancy', '佇列佔用'), drops: tr('Backpressure', '背壓 / 丟棄'),
    };
    for (const k of TILE_KEYS) {
      const t = htmlEl('div', { class: 'tile', id: 'tile-' + k, 'data-tip': `metric.${k}` });
      t.append(htmlEl('div', { class: 'k' }, names[k]), htmlEl('div', { class: 'v' }, '—'), htmlEl('div', { class: 's' }, ''));
      if (k === 'cpu' || k === 'queue') { const bar = htmlEl('div', { class: 'bar' }); bar.append(htmlEl('i')); t.append(bar); }
      box.append(t);
    }
  }

  function setTile(k, v, s, state = '', barPct = null, barColor = null) {
    const t = $('#tile-' + k);
    if (!t) return;
    t.className = 'tile' + (state ? ' ' + state : '');
    t.querySelector('.v').textContent = v;
    t.querySelector('.s').textContent = s;
    if (barPct != null) {
      const i = t.querySelector('.bar i');
      i.style.width = clamp(barPct, 0, 100).toFixed(1) + '%';
      i.style.background = barColor || C.green;
    }
  }

  function renderMetrics() {
    const m = S.metrics;
    if (!m) return;
    const pid = S.productId;
    if (pid === 'ai') setTile('thr', fmtRate(m.served * m.bytesPerOp), `${fmtSI(m.served)} msgs/s ${tr('of', '/ 需求')} ${fmtSI(m.offered)}`, m.served < m.offered * 0.98 ? 'warn' : '');
    else setTile('thr', `${fmtSI(m.served)} ${m.unit}`, fmtRate(m.served * m.bytesPerOp) + ` · ${tr('offered', '需求')} ${fmtSI(m.offered)}`, m.served < m.offered * 0.98 ? 'warn' : '');
    setTile('lat', `${fmtUs(m.lat)}`, `p99 ≈ ${fmtUs(m.p99)} · ${tr('base', '基礎')} ${fmtUs(m.baseLatUs)}`, !isFinite(m.lat) ? 'bad' : m.lat > m.baseLatUs * 5 ? 'warn' : '');
    setTile('irq', `${fmtSI(m.irq)}/s`, pid === 'ai' ? tr('RDMA CQs are polled', 'RDMA CQ 以輪詢處理') : S.completionMode === 'poll' && pid === 'ssd' ? tr('completions polled', '完成以輪詢處理') : tr('IRQs per second', '每秒中斷數'), m.irq > 1.5e6 || ((pid === 'mcu' || pid === 'touch') && m.irq > 2e5) ? 'bad' : '');
    const cpuCol = m.cpu > 90 ? C.red : m.cpu > 70 ? C.amber : C.green;
    setTile('cpu', `${m.cpu.toFixed(0)}%${m.livelock ? ' LIVELOCK' : ''}`, PRODUCTS[pid].ioCores || '', m.cpu > 90 ? 'bad' : m.cpu > 70 ? 'warn' : '', m.cpu, cpuCol);
    const qd = S.params.queueDepth;
    const qp = (m.qOcc / qd) * 100;
    setTile('queue', `${m.qOcc.toFixed(1)} / ${qd}`, `ρ = ${isFinite(m.rho) ? m.rho.toFixed(2) : '∞'} ${tr('(offered / capacity)', '（需求 / 容量）')}`, qp > 95 ? 'bad' : qp > 70 ? 'warn' : '', qp, qp > 95 ? C.red : qp > 70 ? C.amber : C.cyan);
    setTile('drops', m.drops > 0 ? `${fmtSI(m.drops)} ${m.unit === 'msgs/s' ? 'msgs' : 'ops'}/s` : tr('none', '無'), `${tr('capacity', '容量')} ${fmtSI(m.cap)} ${m.unit}`, m.drops > 0 ? 'bad' : '');

    const dl = $('#extras');
    dl.replaceChildren();
    for (const [k, v, c] of m.extras) dl.append(htmlEl('dt', null, I18N.extra(k)), htmlEl('dd', { class: c || '' }, v));

    const chip = $('#healthChip');
    const active = Object.keys(S.faultStatus).filter((id) => S.faultStatus[id] === 'active');
    if (active.length) { chip.className = 'chip bad'; chip.textContent = tr('FAULT: ', '故障：') + active.map((id) => fText(id).name).join(' + '); }
    else if (m.livelock || m.rho > 1 || m.cpu > 90) { chip.className = 'chip warn'; chip.textContent = tr('SATURATED', '飽和'); }
    else { chip.className = 'chip ok'; chip.textContent = tr('NOMINAL', '正常'); }
  }

  function renderOsStack() {
    const win = S.os === 'windows';
    $('#osName').textContent = win ? 'Windows (WDM / WDF)' : 'Linux';
    $('#osLabelWin').classList.toggle('on', win);
    $('#osLabelLinux').classList.toggle('on', !win);
    $('#osSwitch').setAttribute('aria-checked', String(!win));

    const ol = $('#osStack');
    ol.replaceChildren();
    const stack = OS_STACKS[S.productId][S.os];
    const stormFault = Object.keys(S.faultStatus).find((id) => faultActive(id) && FAULTS[id].storm);
    const stormish = !!stormFault;
    for (const l of stack) {
      const hot = l.ifaces.includes('*') || l.ifaces.includes(S.ifaceId);
      const li = htmlEl('li', { class: (hot ? 'hot' : '') + (stormish && l.ring === 'irq' ? ' storm' : ''), 'data-tip': `ring.${l.ring}` });
      const right = htmlEl('div');
      right.append(htmlEl('b', null, l.name), htmlEl('small', null, l.detail));
      li.append(htmlEl('span', { class: 'ring ' + l.ring }, l.ring === 'irq' ? 'IRQ' : l.ring), right);
      ol.append(li);
    }

    const ip = $('#irqPath');
    ip.replaceChildren();
    const polled = (S.productId === 'ssd' && S.completionMode !== 'msix') || (S.productId === 'ai' && ['p2p', 'swnic', 'serdes', 'optical', 'bounce', 'cpucopy', 'swgpu'].includes(S.ifaceId));
    const steps = win
      ? [['Device MSI / GPIO INT', 'irq.dev'], ['ISR @ DIRQL (ack, queue DPC)', 'irq.isr'], ['DPC @ DISPATCH_LEVEL', 'irq.dpc'], ['work item @ PASSIVE', 'irq.passive']]
      : [['Device MSI / GPIO INT', 'irq.dev'], ['top-half (hardirq)', 'irq.top'], ['bottom-half: softirq / NAPI / threaded IRQ', 'irq.bottom'], ['process ctx / workqueue', 'irq.process']];
    steps.forEach(([s, tip], i) => {
      if (i) ip.append(htmlEl('span', { class: 'arrow' }, '→'));
      ip.append(htmlEl('span', { class: 'step', 'data-tip': tip }, s));
    });
    ip.className = 'irq-path' + (stormish ? ' storm' : polled ? ' polled' : '');

    let note = '';
    const stormNote = stormFault ? fText(stormFault).osNote : null;
    if (stormNote) note = stormNote[S.os];
    else if (S.productId === 'ssd' && S.completionMode === 'poll') note = win ? tr('Polling mode: Storport has no app-level CQ busy-poll; shown for comparison (one core spins).', '輪詢模式：Storport 沒有應用層的 CQ busy-poll，這裡僅作比較（一顆核心空轉）。') : tr('Polling: io_uring IOPOLL spins on the CQ phase bit (blk_mq_poll), zero MSI-X, one core at 100%.', '輪詢：io_uring IOPOLL 在 CQ phase bit 上空轉（blk_mq_poll），零 MSI-X，一顆核心 100%。');
    else if (S.productId === 'ssd' && S.completionMode === 'hybrid') note = win ? tr('Hybrid polling has no direct Storport knob; the Windows equivalent is NVMe interrupt coalescing (Set Features 08h).', 'Storport 沒有 hybrid polling 選項；Windows 的對應做法是 NVMe interrupt coalescing（Set Features 08h）。') : tr('Hybrid polling: IORING_SETUP_HYBRID_IOPOLL sleeps ≈ ½ the mean latency, then polls.', 'Hybrid polling：IORING_SETUP_HYBRID_IOPOLL 先睡約平均延遲的一半再輪詢。');
    else if (polled) note = win ? tr('RDMA data path: CQ polled through NetworkDirect, no per-packet interrupt.', 'RDMA 資料路徑：透過 NetworkDirect 輪詢 CQ，不會每個封包都中斷。') : tr('RDMA data path: ibv_poll_cq from user space: kernel bypass, zero IRQ.', 'RDMA 資料路徑：使用者空間 ibv_poll_cq，繞過核心、零中斷。');
    $('#modeNote').textContent = note;

    const sn = SNIPPETS[S.productId][S.os];
    $('#snippetTitle').textContent = sn.title;
    $('#osSnippet').textContent = sn.code;
  }

  function renderVizControls() {
    const box = $('#vizControls');
    box.replaceChildren();
    const v = S.viz;
    if (!v) return;
    const check = (label, key, onChange) => {
      const l = htmlEl('label', { class: 'check' });
      const i = htmlEl('input', { type: 'checkbox' });
      i.checked = !!S[key];
      i.addEventListener('change', () => { S[key] = i.checked; onChange?.(); log(`${label}: ${i.checked ? 'ON' : 'OFF'}`, 'dim'); afterToggle(); });
      l.append(i, document.createTextNode(label));
      box.append(l);
    };
    if (v.kind === 'pcie') {
      const seg = htmlEl('div', { class: 'seg', role: 'group', 'aria-label': 'Completion mode' });
      [['msix', 'MSI-X'], ['poll', tr('Polling', '輪詢')], ['hybrid', tr('Hybrid Polling', '混合輪詢')]].forEach(([m, l]) => {
        seg.append(htmlEl('button', {
          type: 'button', 'aria-pressed': String(S.completionMode === m),
          onclick: () => { if (S.completionMode !== m) { S.completionMode = m; log(`Completion mode → ${l}`, 'info'); afterToggle(); } },
        }, l));
      });
      box.append(seg);
      if (S.productId === 'ssd') {
        check('Wear leveling', 'wearLeveling');
        check('Background GC', 'bgGc');
        const l = htmlEl('label', { class: 'check' }, 'OP %');
        const i = htmlEl('input', { type: 'number', min: 7, max: 50, step: 1, class: 'mini-num', 'aria-label': 'Over-provisioning percent' });
        i.value = S.nandOpPct;
        i.addEventListener('change', () => {
          const v2 = clamp(Math.round(parseFloat(i.value) || 7), 7, 50);
          i.value = v2;
          NAND.setOverProvisioning(v2);
          log(`Over-provisioning → ${v2}% (user capacity ${(100 - v2)}%, stale LBAs deallocated)`, 'info');
          afterToggle();
        });
        l.append(i);
        box.append(l);
        box.append(htmlEl('button', { type: 'button', class: 'btn', onclick: () => { const r = NAND.gcBurst(); log(`Background GC burst: ${r} victim blocks reclaimed (free blocks ${NAND.free.length})`, 'info'); emit('gcBurst', r); } }, 'Run BG GC'));
      } else check('NCQ', 'ncq');
    } else if (v.kind === 'rdma') {
      check('GPUDirect', 'gpuDirect');
      check('RS-FEC', 'fec');
      check('CXL pool', 'cxlPool');
    } else if (v.kind === 'bus' && S.ifaceId === 'pcie5') {
      check('CXL memory pooling', 'cxlPool');
    } else if (v.kind === 'spi' && S.productId === 'mcu') {
      check('GPDMA circular ping-pong', 'spiDma');
    } else if (v.kind === 'i2c' && v.mode === 'sensor') {
      check('Page-aware EEPROM writes', 'eepromPageAware');
    } else if (v.kind === 'i2c' && v.mode === 'smbus') {
      check('Fan boost', 'fanBoost');
      check('Power cap', 'powerCap');
    }
    // Visualizers registered by plug-ins (js/vizEmbedded.js) add their own controls.
    const reg = VIZ_REGISTRY[v.kind];
    if (reg && reg.controls) reg.controls(box, vizUi(box));
  }

  /** Small widget kit handed to plug-in visualizers for their control bar. */
  function vizUi(box) {
    const done = (msg) => { if (msg) log(msg, 'dim'); afterToggle(); };
    return {
      check(label, get, set) {
        const l = htmlEl('label', { class: 'check' });
        const i = htmlEl('input', { type: 'checkbox' });
        i.checked = !!get();
        i.addEventListener('change', () => { set(i.checked); done(`${label}: ${i.checked ? 'ON' : 'OFF'}`); });
        l.append(i, document.createTextNode(label));
        box.append(l);
      },
      num(label, get, set, min, max, step = 1) {
        const l = htmlEl('label', { class: 'check' }, label + ' ');
        const i = htmlEl('input', { type: 'number', min, max, step, class: 'mini-num', 'aria-label': label });
        i.value = get();
        i.addEventListener('change', () => {
          let x = parseFloat(i.value);
          if (!isFinite(x)) x = get();
          x = clamp(x, min, max);
          i.value = x;
          set(x);
          done(`${label} = ${x}`);
        });
        l.append(i);
        box.append(l);
      },
      select(label, get, set, options) {
        const l = htmlEl('label', { class: 'check' }, label + ' ');
        const sel = htmlEl('select', { class: 'mini-sel', 'aria-label': label });
        options.forEach(([v, t]) => { const o = htmlEl('option', { value: v }, t); if (String(get()) === String(v)) o.selected = true; sel.append(o); });
        sel.addEventListener('change', () => { set(sel.value); done(`${label} → ${sel.options[sel.selectedIndex].text}`); });
        l.append(sel);
        box.append(l);
      },
      button(label, fn) {
        box.append(htmlEl('button', { type: 'button', class: 'btn', onclick: () => { fn(); done(); } }, label));
      },
    };
  }

  function afterToggle() {
    renderVizControls();
    checkFaults();
    updateDiagramState();
    renderOsStack();
    $('#vizCaption').textContent = vizCaption();
    if (S.viz && S.viz.onStateChange) S.viz.onStateChange();
  }

  function renderFaults() {
    const box = $('#faultCards');
    box.replaceChildren();
    for (const id of PRODUCTS[S.productId].faults) {
      const f = FAULTS[id];
      const ft = fText(id);
      const available = !f.media || f.media === S.media;
      const status = S.faultStatus[id] || 'idle';
      const card = htmlEl('article', { class: `fault-card status-${available ? status : 'na'}` });
      const head = htmlEl('header');
      const badge = !available ? 'N/A' : status === 'active' ? tr('ACTIVE', '發生中') : status === 'resolved' ? tr('RESOLVED', '已修復') : tr('READY', '待命');
      head.append(htmlEl('h3', null, ft.name), htmlEl('span', { class: 'badge' }, badge));
      card.append(head, htmlEl('p', null, ft.symptom));
      card.append(htmlEl('button', { type: 'button', class: 'btn btn-inject', disabled: !available || status === 'active', onclick: () => injectFault(id) }, '⚡ ' + ft.title));
      const fixes = htmlEl('div', { class: 'fixes' });
      fixes.append(htmlEl('span', { class: 'fixes-label' }, tr('Candidate fixes', '候選修法')));
      f.fixes.forEach((fx, i) => fixes.append(htmlEl('button', { type: 'button', class: 'btn', disabled: status !== 'active', onclick: () => applyFix(id, i) }, ft.fixes[i].label)));
      card.append(fixes);
      if (status === 'resolved') {
        const gi = f.fixes.findIndex((x) => x.correct);
        card.append(htmlEl('p', { class: 'resolution' }, '✔ ' + ft.fixes[gi].explain));
      }
      const spec = window.CoreFlow.specRefs && window.CoreFlow.specRefs.faultEl(id);   // js/specRefs.js
      if (spec) card.append(spec);
      box.append(card);
    }
  }

  function injectFault(id) {
    const f = FAULTS[id];
    const ft = fText(id);
    f.inject(S);
    S.faultStatus[id] = 'active';
    log(`⚡ ${ft.name}: ${ft.symptom}`, 'bad');
    if (f.focus && S.ifaceId !== f.focus) selectIface(f.focus);
    else if (S.viz && S.viz.onStateChange) S.viz.onStateChange();
    renderFaults();
    renderVizControls();
    renderOsStack();
    updateDiagramState();
    S.metrics = computeMetrics();
    renderMetrics();
  }

  function applyFix(id, idx) {
    if (S.faultStatus[id] !== 'active') return;
    const fx = FAULTS[id].fixes[idx];
    const ftx = fText(id).fixes[idx];
    if (fx.apply) fx.apply(S);
    log(`${fx.correct ? '🛠' : '✗'} ${ftx.label}: ${ftx.explain}`, fx.correct ? 'fix' : 'warn');
    renderVizControls();
    checkFaults();
    updateDiagramState();
    renderOsStack();
    $('#vizCaption').textContent = vizCaption();
  }

  function checkFaults() {
    let changed = false;
    for (const id in S.faultStatus) {
      if (S.faultStatus[id] !== 'active') continue;
      if (FAULTS[id].resolved(S)) {
        S.faultStatus[id] = 'resolved';
        changed = true;
        log(`✔ ${fText(id).name} ${tr('resolved: system recovered', '已修復：系統恢復正常')}`, 'ok');
      }
    }
    if (changed) {
      renderFaults();
      updateDiagramState();
      renderOsStack();
      if (S.viz && S.viz.onStateChange) S.viz.onStateChange();
    }
  }

  function startI2cRecovery() {
    const v = S.viz;
    if (v && v.kind === 'i2c' && v.mode !== 'smbus') {
      if (v.st.recovering || S.i2cRecoveryRequested) return;
      S.i2cRecoveryRequested = true;
      v.onStateChange();
    } else {
      S.i2cStuck = false;
    }
  }
  function finishI2cRecovery() {
    S.i2cStuck = false;
    S.i2cRecoveryRequested = false;
    checkFaults();
  }

  function selectIface(id, quiet = false) {
    const prod = PRODUCTS[S.productId];
    const link = prod.links.find((l) => l.id === id);
    if (!link) return;
    if (S.viz && S.viz.dispose) S.viz.dispose();
    S.ifaceId = id;
    S.viz = makeViz(link);
    $('#vizTitle').textContent = `${val(link.label)} · ${vizTitle(vizCfg(link).kind)}`;
    $('#vizCaption').textContent = vizCaption();
    $('#vizCanvas').setAttribute('aria-label', `${val(link.label)} visualizer. ${vizCaption()}`);
    renderVizControls();
    updateDiagramState();
    renderOsStack();
    if (!quiet) log(`${tr('Zoom', '放大')} → ${val(link.label)} (${vizTitle(vizCfg(link).kind)})`, 'dim');
    emit('iface', id);
  }

  function selectProduct(id) {
    S.productId = id;
    resetDeviceState();
    S.params = PRODUCTS[id].defaults(S);
    renderTierSelector();
    $('#productName').textContent = `${PRODUCTS[id].tier} ${pText(PRODUCTS[id], 'name')}`;
    renderParamForm();
    renderMetricsSkeleton();
    renderDiagram();
    renderFaults();
    selectIface(PRODUCTS[id].defaultIface, true);
    S.metrics = computeMetrics();
    renderMetrics();
    log(`${tr('Product', '產品層級')} → ${PRODUCTS[id].tier} ${pText(PRODUCTS[id], 'name')} (${pText(PRODUCTS[id], 'chip')})`, 'info');
    emit('product', id);
  }

  /* ---------- module bridge (js/*.js plug-ins) ---------- */
  const listeners = {};
  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt, arg) {
    for (const fn of listeners[evt] || []) {
      try { fn(arg); } catch (err) { console.error(`[CoreFlow] ${evt} listener failed`, err); }
    }
  }
  function setOs(os) {
    if (S.os === os) return;
    S.os = os;
    renderOsStack();
    updateDiagramState();
    $('#vizCaption').textContent = vizCaption();
    log(`OS → ${S.os === 'windows' ? 'Windows (WDF/KMDF, ACPI/PnP, ISR + DPC)' : 'Linux (LKM, Device Tree, top/bottom half)'}`, 'info');
    emit('os', os);
  }
  /** Re-render every piece of UI that mirrors state (after a module mutates S). */
  function refreshAll() {
    syncParamInputs();
    renderVizControls();
    renderFaults();
    renderOsStack();
    checkFaults();
    updateDiagramState();
    $('#vizCaption').textContent = vizCaption();
    if (S.viz && S.viz.onStateChange) S.viz.onStateChange();
    S.metrics = computeMetrics();
    renderMetrics();
  }

  /** Plug-in modules call CoreFlow.ready(fn): runs after the core has booted. */
  let booted = false;
  const readyQueue = [];
  function ready(fn) { if (booted) fn(); else readyQueue.push(fn); }

  window.CoreFlow = {
    version: '2.10.0',
    S, PRODUCTS, FAULTS, NAND, HDD, C, calc, CATALOG,
    util: { clamp, rand, randInt, fmtSI, fmtRate, fmtUs, hex, txt, roundRect, wrapLines, htmlEl, svgEl, gauss, smooth, erfc, MONO, SANS, TAU },
    viz: { WaveViz, BusViz, i2cOps, drawHdd, drawNand },
    on, emit, log, ready, registerViz,
    setParams, selectProduct, selectIface, setOs, injectFault, refreshAll,
    computeMetrics, mcuStreamDropRate, faultActive,
    nodeEl: (id) => (nodeEls[id] ? nodeEls[id].g : null),
  };

  /* =====================================================================
   * 11. Main loop & bootstrap
   * ===================================================================== */
  const canvas = $('#vizCanvas');
  const ctx = canvas.getContext('2d');
  let cw = 800, ch = 330;

  function resizeCanvas() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(280, r.width); ch = Math.max(200, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Resizing clears the bitmap: repaint now instead of waiting for the next frame.
    if (S.viz) {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, cw, ch);
      try { S.viz.draw(ctx, cw, ch); } catch (err) { console.error(err); }
    }
  }

  function simulate(dt) {
    const pid = S.productId;
    if (pid === 'ssd') {
      NAND.step(clamp(Math.round(Math.log10(1 + S.params.packetRateKHz) * 1.3), 1, 5));
      NAND.decay(dt);
    } else if (pid === 'hdd') {
      HDD.update(dt);
    } else if (pid === 'ai') {
      updateThermal(dt);
    } else if (pid === 'edge') {
      // CAN error counters: +8 per error frame (missing termination), −1 per good frame.
      if (!S.canTerm) S.canTec = Math.min(300, S.canTec + dt * 48);
      else if (S.canTec < 256) S.canTec = Math.max(0, S.canTec - dt * 20);
      S.canTec = Math.round(S.canTec * 10) / 10;
    } else if (pid === 'touch') {
      // a palm rests on the glass now and then
      S.palmPresent = faultActive('palmOff') || Math.sin(performance.now() / 4000) > 0.6;
    }
  }

  let last = performance.now();
  let metricsTimer = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    simulate(dt);
    emit('frame', dt);
    FLOW.tick(dt);
    if (S.viz) {
      if (!S.vizPaused) S.viz.update(dt, cw, ch);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, cw, ch);
      S.viz.draw(ctx, cw, ch);
      if (S.vizPaused) txt(ctx, '❚❚ paused', cw - 10, ch - 10, C.amber, 10.5, 'right');
    }
    metricsTimer += dt;
    if (metricsTimer >= 0.25) {
      metricsTimer = 0;
      S.metrics = computeMetrics();
      renderMetrics();
      checkFaults();
      updateDiagramState();
      emit('metrics', S.metrics);
    }
    requestAnimationFrame(frame);
  }

  function bindGlobalControls() {
    $('#osSwitch').addEventListener('click', () => setOs(S.os === 'windows' ? 'linux' : 'windows'));
    $('#vizPause').addEventListener('click', (e) => {
      S.vizPaused = !S.vizPaused;
      e.currentTarget.textContent = S.vizPaused ? tr('Resume', '繼續') : tr('Pause', '暫停');
      e.currentTarget.setAttribute('aria-pressed', String(S.vizPaused));
    });
    $('#resetLab').addEventListener('click', () => { log('Lab reset', 'dim'); selectProduct(S.productId); });
    $('#clearLog').addEventListener('click', () => $('#eventLog').replaceChildren());
  }

  function boot() {
    new ResizeObserver(resizeCanvas).observe(canvas);
    resizeCanvas();
    bindGlobalControls();
    // Deep links, e.g. ?tier=ssd&iface=flash&os=linux&fault=nandGcFull
    const q = new URLSearchParams(location.search);
    const alias = { storage: q.get('media') === 'hdd' ? 'hdd' : 'ssd' };   // v1.1 links
    const req = alias[q.get('tier')] || q.get('tier');
    const tier = PRODUCTS[req] ? req : 'mcu';
    selectProduct(tier);
    if (q.get('os') === 'linux') setOs('linux');
    if (q.get('iface')) selectIface(q.get('iface'), true);
    (q.get('fault') || '').split(',').filter((f) => FAULTS[f] && FAULTS[f].product === tier).forEach((f) => injectFault(f));
    renderOsStack();
    // ?settle=1 fast-forwards the device simulations (headless screenshots don't tick rAF)
    if (q.get('settle')) {
      for (let i = 0; i < 600; i++) {
        simulate(0.05);
        if (S.viz) S.viz.update(0.05, cw, ch);
      }
      S.metrics = computeMetrics();
      renderMetrics();
    }
    // ?only=coherencyPanel,dvfsPanel shows just those panels (handy for demos / screenshots)
    if (q.get('only')) {
      const keep = q.get('only').split(',');
      document.querySelectorAll('.dashboard > section').forEach((sec) => { if (!keep.includes(sec.id)) sec.hidden = true; });
    }
    if (q.get('focus')) {
      setTimeout(() => {
        const el = document.getElementById(q.get('focus'));
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 76);
      }, 400);
    }
    log(tr('CoreFlow Lab ready: pick a tier, click an interface, then break something in the Fault Lab.', 'CoreFlow Lab 就緒：選一個層級、點一條介面，然後到故障實驗室把東西弄壞。'), 'ok');
    booted = true;
    readyQueue.splice(0).forEach((fn) => { try { fn(); } catch (err) { console.error('[CoreFlow] module init failed', err); } });
    requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
  }

  // Boot after every deferred script (catalog, visualizer plug-ins, modules) has executed.
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
