/*
 * CoreFlow module: Staff-Level Systems Interview Lab
 * --------------------------------------------------
 * A second mode of the Fault-Injection Lab with three classic OS / firmware
 * interview problems, each animated on a canvas:
 *   1. Priority inversion on a single core (mutex vs priority inheritance vs spinlock)
 *   2. Lock-free SPSC ring buffer and memory barriers (smp_wmb / smp_rmb, ARMv8 vs x86 TSO)
 *   3. Scatter-gather DMA with and without an IOMMU (rogue DMA write)
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const { clamp, txt, roundRect, wrapLines, htmlEl, hex, MONO, SANS, TAU } = CF.util;
  const C = CF.C;
  const S = CF.S;
  const tr = (window.CoreFlowI18n || { tr: (e) => e }).tr;

  const LAB = { mode: 'faults', scenario: 'pi', canvas: null, ctx: null, controls: null, telemetry: null, narr: null };

  const para = (g, s, x, y, w, color = C.dim, size = 10.5) => {
    g.font = `${size}px ${SANS}`;
    for (const l of wrapLines(g, s, w)) { txt(g, l, x, y, color, size, 'left', SANS); y += size + 4; }
    return y;
  };
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

  /* =================================================================
   * 1. Priority inversion
   * ================================================================= */
  const PI = { inherit: false, lock: 'mutex', sched: null, play: 0, missLogged: false };
  const TASKS = [
    { id: 'H', prio: 3, release: 3, deadline: 12, prog: [['cpu', 1], ['lock'], ['cpu', 2], ['unlock'], ['cpu', 1]], color: C.red },
    { id: 'M', prio: 2, release: 5, prog: [['cpu', 9]], color: C.amber },
    { id: 'L', prio: 1, release: 0, prog: [['cpu', 1], ['lock'], ['cpu', 4], ['unlock'], ['cpu', 1]], color: C.green },
  ];
  const T_END = 22;

  /** Deterministic single-core fixed-priority scheduler, one tick per time unit. */
  function schedule() {
    const tk = TASKS.map((t) => ({ ...t, pc: 0, left: t.prog[0][1] || 0, eff: t.prio, blocked: false, done: false, finish: null }));
    let holder = null;
    const ticks = [];
    const step = (task) => {
      // consume zero-time instructions, then one CPU unit
      for (let guard = 0; guard < 6; guard++) {
        const ins = task.prog[task.pc];
        if (!ins) { task.done = true; return 'done'; }
        if (ins[0] === 'lock') {
          if (holder && holder !== task) {
            task.blocked = true;
            if (PI.inherit && PI.lock === 'mutex') holder.eff = Math.max(holder.eff, task.eff);
            return 'blocked';
          }
          holder = task; task.pc++; task.left = (task.prog[task.pc] || [])[1] || 0; continue;
        }
        if (ins[0] === 'unlock') {
          holder = null; task.eff = task.prio;
          tk.forEach((o) => { if (o.blocked) o.blocked = false; });
          task.pc++; task.left = (task.prog[task.pc] || [])[1] || 0; continue;
        }
        task.left--;
        if (task.left <= 0) { task.pc++; task.left = (task.prog[task.pc] || [])[1] || 0; }
        if (!task.prog[task.pc]) task.done = true;
        return 'ran';
      }
      return 'ran';
    };
    for (let t = 0; t < T_END; t++) {
      const snap = { t, run: null, state: {}, holder: null, eff: {} };
      let picked = null;
      for (let attempt = 0; attempt < 3 && !picked; attempt++) {
        const ready = tk.filter((x) => x.release <= t && !x.done && !x.blocked);
        let cand = null;
        if (PI.lock === 'spin' && holder && ready.includes(holder)) cand = holder;      // preemption disabled while held
        else cand = ready.sort((a, b) => b.eff - a.eff)[0] || null;
        if (!cand) break;
        const r = step(cand);
        if (r === 'blocked') continue;
        picked = cand;
        if (cand.done && cand.finish == null) cand.finish = t + 1;
      }
      snap.run = picked ? picked.id : null;
      tk.forEach((x) => {
        snap.state[x.id] = x.release > t ? 'idle' : x.done && x.finish != null && x.finish <= t ? 'done' : x.blocked ? 'blocked' : picked === x ? 'run' : 'ready';
        snap.eff[x.id] = x.eff;
      });
      snap.holder = holder ? holder.id : null;
      ticks.push(snap);
    }
    const h = tk.find((x) => x.id === 'H');
    return { ticks, hFinish: h.finish, miss: h.finish == null || h.finish > TASKS[0].deadline };
  }

  function piRebuild() {
    PI.sched = schedule();
    PI.play = 0;
    PI.missLogged = false;
    const s = PI.sched;
    const mode = PI.lock === 'spin' ? 'spinlock (preemption off)' : PI.inherit ? 'mutex + priority inheritance' : 'plain mutex';
    CF.log(s.miss ? `⏱ Priority inversion (${mode}): H finished at t=${s.hFinish}, deadline t=12 → DEADLINE MISS` : `✔ ${mode}: H finished at t=${s.hFinish} (deadline 12)`, s.miss ? 'bad' : 'ok');
    renderControls(); renderTelemetry();
  }

  function piUpdate(dt) { PI.play = (PI.play + dt * 2.2) % (T_END + 4); }

  function piDraw(g, W, H) {
    const s = PI.sched;
    const L = W * 0.68;
    txt(g, 'Single-core fixed-priority scheduler · H > M > L', 12, 14, C.text, 11.5, 'left', SANS, '600');
    const gx = 44, gy = 34, gw = L - 60, rowH = 44;
    const cw = gw / T_END;
    const shown = Math.min(T_END, Math.floor(PI.play));
    for (let t = 0; t <= T_END; t++) {
      const x = gx + t * cw;
      g.strokeStyle = '#141e36'; g.beginPath(); g.moveTo(x, gy - 4); g.lineTo(x, gy + 3 * rowH); g.stroke();
      if (t % 2 === 0) txt(g, String(t), x, gy + 3 * rowH + 10, C.dim, 9, 'center');
    }
    TASKS.forEach((task, r) => {
      const y = gy + r * rowH;
      txt(g, task.id, 14, y + rowH / 2, task.color, 13, 'left', MONO, '700');
      txt(g, `p${task.prio}`, 28, y + rowH / 2 + 12, C.dim, 8.5);
      for (let t = 0; t < shown; t++) {
        const tick = s.ticks[t];
        const st = tick.state[task.id];
        const x = gx + t * cw + 1, w = cw - 2, yy = y + 8, h = rowH - 16;
        if (st === 'run') {
          g.fillStyle = task.color; g.fillRect(x, yy, w, h);
          if (tick.holder === task.id) { g.fillStyle = '#0a0f1d'; g.fillRect(x + w / 2 - 4, yy + h / 2 - 3, 8, 7); g.strokeStyle = '#0a0f1d'; g.beginPath(); g.arc(x + w / 2, yy + h / 2 - 4, 3, Math.PI, 0); g.stroke(); }
          if (tick.eff[task.id] > task.prio) txt(g, `p${tick.eff[task.id]}`, x + w / 2, yy - 4, C.violet, 9, 'center', MONO, '700');
        } else if (st === 'ready') {
          g.strokeStyle = task.color + '88'; g.setLineDash([3, 3]); g.strokeRect(x, yy, w, h); g.setLineDash([]);
        } else if (st === 'blocked') {
          g.fillStyle = C.red + '22'; g.fillRect(x, yy, w, h);
          g.strokeStyle = C.red; g.strokeRect(x, yy, w, h);
          txt(g, 'B', x + w / 2, yy + h / 2, C.red, 10, 'center', MONO, '700');
        }
      }
      if (task.release != null) {
        const ax = gx + task.release * cw;
        g.fillStyle = task.color; g.beginPath(); g.moveTo(ax, y + 2); g.lineTo(ax - 4, y - 5); g.lineTo(ax + 4, y - 5); g.fill();
      }
    });
    // deadline + playhead
    const dx = gx + 12 * cw;
    g.strokeStyle = C.red; g.lineWidth = 2; g.beginPath(); g.moveTo(dx, gy - 6); g.lineTo(dx, gy + rowH); g.stroke(); g.lineWidth = 1;
    txt(g, 'H deadline', dx + 3, gy - 8, C.red, 9.5);
    const px = gx + Math.min(PI.play, T_END) * cw;
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(px, gy - 6); g.lineTo(px, gy + 3 * rowH); g.stroke();
    // legend
    const ly = gy + 3 * rowH + 26;
    [['run', C.cyan, 'fill'], ['ready (preempted)', C.dim, 'dash'], ['blocked on mutex', C.red, 'B'], ['holds lock', C.text, 'lock'], ['inherited priority', C.violet, 'p3']].forEach(([l, col, k], i) => {
      const x = 44 + i * ((L - 60) / 5);
      if (k === 'fill') { g.fillStyle = col; g.fillRect(x, ly - 5, 10, 10); }
      else if (k === 'dash') { g.strokeStyle = col; g.setLineDash([2, 2]); g.strokeRect(x, ly - 5, 10, 10); g.setLineDash([]); }
      else txt(g, k === 'lock' ? '🔒' : k, x + 5, ly, col, 9, 'center', MONO, '700');
      txt(g, l, x + 14, ly, C.muted, 9.5);
    });
    if (PI.play >= 12 && s.miss) {
      g.fillStyle = '#2a0f14'; g.strokeStyle = C.red;
      roundRect(g, L - 210, H - 46, 190, 30, 6); g.fill(); g.stroke();
      txt(g, '⚠ DEADLINE MISS (H)', L - 115, H - 31, C.red, 12, 'center', MONO, '700');
    } else if (PI.play >= (s.hFinish || 99)) {
      g.fillStyle = '#0b231c'; g.strokeStyle = C.green;
      roundRect(g, L - 210, H - 46, 190, 30, 6); g.fill(); g.stroke();
      txt(g, `✔ H done at t=${s.hFinish}`, L - 115, H - 31, C.green, 12, 'center', MONO, '700');
    }
    // explanation
    g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L + 0.5, 8); g.lineTo(L + 0.5, H - 8); g.stroke();
    const rx = L + 12, rw = W - L - 22;
    txt(g, tr('What happens', '發生了什麼'), rx, 14, C.text, 11.5, 'left', SANS, '600');
    const story = PI.lock === 'spin'
      ? tr('L takes a spinlock, which disables preemption on this core. H (t=3) and M (t=5) must wait until L leaves the short critical section: inversion is bounded by the critical-section length. On SMP, H would spin and burn another core instead. Never hold spinlocks across sleeping calls.', 'L 拿了 spinlock，這顆核心的搶占被關閉。H（t=3）與 M（t=5）都要等 L 離開很短的臨界區：反轉時間被限制在臨界區長度。在 SMP 上，H 會改成在另一顆核心空轉。持有 spinlock 時絕不能呼叫會睡眠的函式。')
      : PI.inherit
        ? tr('H blocks on the mutex at t=4; L INHERITS H\'s priority (p3). When M arrives at t=5 it can no longer preempt L, L releases the mutex, drops back to p1 and H runs immediately: deadline met.', 'H 在 t=4 被 mutex 擋住；L「繼承」H 的優先權（p3）。M 在 t=5 到達時無法再搶占 L，L 釋放 mutex 後降回 p1，H 立即執行：趕上 deadline。')
        : tr('L holds the mutex. H blocks on it at t=4. M (medium priority, unrelated to the mutex) preempts L at t=5 and runs for 9 ticks, so H waits on M indirectly: unbounded priority inversion (Mars Pathfinder, 1997).', 'L 持有 mutex，H 在 t=4 等這把鎖而阻塞。M（中優先權、跟 mutex 無關）在 t=5 搶占 L 並跑 9 個 tick，所以 H 間接在等 M：無上限的優先權反轉（1997 年火星探路者號）。');
    let y = para(g, story, rx, 34, rw, C.muted, 10.5);
    y += 6;
    const apis = S.os === 'windows'
      ? ['Windows: kernel AutoBoost raises lock owners for many kernel locks; user-mode mutexes rely on the balance-set manager\'s random boosts of starved threads.', 'KeAcquireSpinLock raises IRQL to DISPATCH_LEVEL: no preemption while held.']
      : ['Linux: rt_mutex / PTHREAD_PRIO_INHERIT (pthread_mutexattr_setprotocol), PREEMPT_RT turns spinlock_t into PI-aware sleeping locks.', 'FreeRTOS: xSemaphoreCreateMutex() has priority inheritance; a binary semaphore does not.'];
    for (const a of apis) y = para(g, '• ' + a, rx, y, rw, C.dim, 10) + 2;
  }

  /* =================================================================
   * 2. Lock-free SPSC ring + memory barriers
   * ================================================================= */
  const RB = { arch: 'arm', wmb: false, rmb: true, steps: [], cur: null, t: 0, slots: new Array(8).fill('old'), widx: 0, ridx: 0, sb: [], msgs: 0, bad: 0, seq: 0x1000, reg: null, regIdx: null, verdict: null, narr: '' };

  function rbReorderP() {
    if (RB.arch === 'x86') return 0;            // TSO: no store-store / load-load reordering
    if (!RB.wmb) return 0.5;
    if (!RB.rmb) return 0.15;                    // reader-side speculation
    return 0;
  }

  function rbPlan() {
    const slot = RB.widx % 8;
    const val = RB.seq++;
    const reorderStore = RB.arch === 'arm' && !RB.wmb && Math.random() < 0.5;
    const reorderLoad = RB.arch === 'arm' && RB.wmb && !RB.rmb && Math.random() < 0.3;
    const st = [];
    const S2 = (text, from, to, label, color, apply, dur = 0.7) => st.push({ text, from, to, label, color, apply, dur });
    S2(`CPU0: STR buf[${slot}] = ${hex(val, 4)} → enters the store buffer`, 'p', 'sb', `buf[${slot}]`, C.green, () => { RB.sb.push({ k: 'payload', slot, val }); });
    if (RB.wmb) S2(RB.arch === 'arm' ? 'smp_wmb() = DMB ISHST: later stores may not become visible before earlier ones' : 'smp_wmb() = compiler barrier only (x86 TSO already orders stores)', 'p', 'sb', 'DMB ISHST', C.violet, () => { RB.sb.push({ k: 'fence' }); }, 0.5);
    S2(`CPU0: STR w_idx = ${RB.widx + 1} → enters the store buffer`, 'p', 'sb', 'w_idx', C.amber, () => { RB.sb.push({ k: 'idx', val: RB.widx + 1 }); });
    const drainPayload = () => S2(`store buffer drains buf[${slot}] to the coherent cache`, 'sb', 'mem', hex(val, 4), C.green, () => { RB.slots[slot] = val; RB.sb = RB.sb.filter((e) => e.k !== 'payload'); });
    const drainIdx = (early) => S2(early ? 'OUT OF ORDER: w_idx becomes visible FIRST (weakly-ordered ARM store buffer)' : 'store buffer drains w_idx', 'sb', 'mem', 'w_idx', early ? C.red : C.amber, () => { RB.widx += 1; RB.sb = RB.sb.filter((e) => e.k !== 'idx' && e.k !== 'fence'); });
    const consume = () => {
      S2('CPU1: i = READ_ONCE(w_idx) → sees a new entry', 'mem', 'c', 'w_idx', C.cyan, () => { RB.regIdx = RB.widx; });
      S2(reorderLoad ? 'CPU1: no smp_rmb(): the payload load was satisfied EARLY (speculated before the index load)' : 'CPU1: smp_rmb() then v = buf[r_idx]', 'mem', 'c', `buf[${slot}]`, reorderLoad ? C.red : C.cyan, () => { RB.reg = reorderLoad ? 'old' : RB.slots[slot]; });
      st.push({ final: () => { RB.msgs++; const ok = RB.reg === val; if (!ok) RB.bad++; RB.ridx++; return [ok, ok ? `read ${hex(val, 4)} ✓` : `read STALE "${RB.reg === 'old' ? 'old' : hex(RB.reg, 4)}" instead of ${hex(val, 4)}`]; } });
    };
    if (reorderStore) { drainIdx(true); consume(); drainPayload(); }
    else { drainPayload(); drainIdx(false); consume(); }
    return st;
  }

  function rbUpdate(dt) {
    if (!RB.cur) {
      if (!RB.steps.length) { RB.steps = rbPlan(); RB.slots[(RB.widx) % 8] = 'old'; }
      const nx = RB.steps.shift();
      if (nx.final) {
        const [ok, text] = nx.final();
        RB.verdict = ok ? 'ok' : 'bad';
        RB.narr = text;
        renderTelemetry();
        return;
      }
      RB.cur = nx; RB.t = 0; RB.narr = nx.text;
    }
    RB.t += dt;
    if (RB.t >= RB.cur.dur) { if (RB.cur.apply) RB.cur.apply(); RB.cur = null; }
  }

  function rbDraw(g, W, H) {
    const cols = { p: [W * 0.12, 90], sb: [W * 0.12, 200], mem: [W * 0.47, 150], c: [W * 0.8, 150] };
    // producer
    const box = (x, y, w, h, t1, col) => { g.fillStyle = C.box; g.strokeStyle = col || C.boxLine; roundRect(g, x, y, w, h, 6); g.fill(); g.stroke(); txt(g, t1, x + 8, y + 12, C.text, 10.5, 'left', SANS, '600'); };
    const pw = W * 0.26;
    box(12, 26, pw, 104, 'CPU0 · producer', C.green);
    const prodCode = [`buf[w] = payload;`, RB.wmb ? 'smp_wmb();          // DMB ISHST' : '/* no barrier */', `WRITE_ONCE(w_idx, w + 1);`];
    prodCode.forEach((l, i) => txt(g, l, 22, 50 + i * 16, i === 1 ? (RB.wmb ? C.violet : C.red) : C.text, 10));
    txt(g, RB.arch === 'arm' ? 'ARMv8: weakly ordered' : 'x86-64: TSO', 22, 100, C.dim, 9.5);
    // store buffer
    box(12, 146, pw, 70, 'store buffer (per CPU)', C.boxLine);
    RB.sb.forEach((e, i) => {
      const x = 22 + i * 62;
      if (e.k === 'fence') { g.fillStyle = C.violet; g.fillRect(x + 20, 168, 6, 38); txt(g, 'DMB', x + 23, 210, C.violet, 8.5, 'center'); return; }
      g.fillStyle = (e.k === 'payload' ? C.green : C.amber) + '33'; g.strokeStyle = e.k === 'payload' ? C.green : C.amber;
      roundRect(g, x, 170, 56, 34, 4); g.fill(); g.stroke();
      txt(g, e.k === 'payload' ? `buf[${e.slot}]` : 'w_idx', x + 28, 181, C.text, 9.5, 'center');
      txt(g, e.k === 'payload' ? hex(e.val, 4) : String(e.val), x + 28, 195, C.muted, 9, 'center');
    });
    // shared memory
    const mx = W * 0.34, mw = W * 0.3;
    box(mx, 26, mw, 190, 'coherent memory (ring)', C.blue);
    for (let i = 0; i < 8; i++) {
      const x = mx + 10 + (i % 4) * ((mw - 20) / 4), y = 48 + Math.floor(i / 4) * 40;
      const cw = (mw - 20) / 4 - 6;
      const isW = i === RB.widx % 8;
      g.fillStyle = '#0d1528'; g.strokeStyle = isW ? C.amber : '#22304f';
      g.fillRect(x, y, cw, 32); g.strokeRect(x, y, cw, 32);
      txt(g, `[${i}]`, x + 4, y + 9, C.dim, 8.5);
      const v = RB.slots[i];
      txt(g, v === 'old' ? 'old' : hex(v, 4), x + cw / 2, y + 22, v === 'old' ? C.dim : C.green, 10, 'center');
    }
    txt(g, `w_idx = ${RB.widx}`, mx + 12, 150, C.amber, 11, 'left', MONO, '700');
    txt(g, `r_idx = ${RB.ridx}`, mx + 12, 168, C.cyan, 11, 'left', MONO, '700');
    // consumer
    const cx = W * 0.68, cw2 = W * 0.3;
    box(cx, 26, cw2, 120, 'CPU1 · consumer', C.cyan);
    ['i = READ_ONCE(w_idx);', RB.rmb ? 'smp_rmb();          // DMB ISHLD' : '/* no barrier */', 'v = buf[r_idx];', 'r_idx++;'].forEach((l, i) => txt(g, l, cx + 10, 50 + i * 16, i === 1 ? (RB.rmb ? C.violet : C.red) : C.text, 10));
    txt(g, `v = ${RB.reg == null ? '—' : RB.reg === 'old' ? 'old (STALE)' : hex(RB.reg, 4)}`, cx + 10, 124, RB.reg === 'old' ? C.red : C.green, 11, 'left', MONO, '700');
    if (RB.verdict) {
      const ok = RB.verdict === 'ok';
      g.fillStyle = ok ? '#0b231c' : '#2a0f14'; g.strokeStyle = ok ? C.green : C.red;
      roundRect(g, cx, 156, cw2, 30, 6); g.fill(); g.stroke();
      txt(g, ok ? '✔ ordered, data valid' : '⚠ CORRUPTED READ', cx + cw2 / 2, 171, ok ? C.green : C.red, 11.5, 'center', MONO, '700');
    }
    // token
    if (RB.cur) {
      const pos = { p: [12 + pw / 2, 120], sb: [12 + pw / 2, 180], mem: [mx + mw / 2, 120], c: [cx + cw2 / 2, 90] };
      const a = pos[RB.cur.from], b = pos[RB.cur.to];
      const p = ease(clamp(RB.t / RB.cur.dur, 0, 1));
      const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p - Math.sin(Math.PI * p) * 30;
      g.font = `600 10px ${MONO}`;
      const tw = g.measureText(RB.cur.label).width + 14;
      g.fillStyle = RB.cur.color + '44'; g.strokeStyle = RB.cur.color;
      roundRect(g, x - tw / 2, y - 10, tw, 20, 10); g.fill(); g.stroke();
      txt(g, RB.cur.label, x, y, RB.cur.color, 10, 'center', MONO, '600');
    }
    para(g, RB.narr, 12, H - 60, W - 24, RB.cur && RB.cur.color === C.red ? C.red : C.muted, 11);
    const p = rbReorderP();
    txt(g, `reorder probability in this config: ${(p * 100).toFixed(0)}%`, 12, H - 14, p ? C.amber : C.green, 10);
  }

  /* =================================================================
   * 3. Scatter-gather DMA + IOMMU
   * ================================================================= */
  const PAGES = 48;
  const KERNEL = [0, 1, 2, 9, 17, 30];
  const FRAME = [5, 12, 14, 21, 27, 33, 40, 46];
  const SG = { iommu: true, steps: [], cur: null, t: 0, filled: [], panic: false, faults: 0, corrupted: [], narr: 'Press "Run SG-DMA frame" to stream one camera frame.', rogue: false, blocked: false };
  const PA = (i) => 0x80000000 + i * 0x1000;
  const IOVA = (k) => 0x10000000 + k * 0x1000;

  function sgRun() {
    SG.steps = []; SG.filled = []; SG.blocked = false; SG.rogue = false;
    FRAME.forEach((page, k) => {
      SG.steps.push({ k, page, text: SG.iommu ? `desc[${k}]: IOVA ${hex(IOVA(k), 8)} → IOMMU page walk → PA ${hex(PA(page), 8)} (4 KiB)` : `desc[${k}]: PA ${hex(PA(page), 8)} (4 KiB) written directly`, dur: 0.55, apply: () => SG.filled.push(k) });
    });
    SG.steps.push({ final: true, text: 'EOP: frame assembled; the driver presents it as one contiguous buffer (IOVA / user mapping).' });
  }
  function sgRogue() {
    SG.steps = []; SG.rogue = true; SG.blocked = false;
    const target = KERNEL[2];
    SG.steps.push({
      rogue: true, page: target, dur: 0.9,
      text: SG.iommu ? `Rogue device writes to ${hex(PA(target), 8)}: no IOMMU mapping for that address → transaction blocked` : `Rogue device writes to ${hex(PA(target), 8)}: no translation, the write lands in KERNEL memory`,
      apply: () => {
        if (SG.iommu) {
          SG.blocked = true; SG.faults++;
          CF.log(S.os === 'windows'
            ? `IOMMU: Kernel DMA Protection blocked a DMA write to ${hex(PA(target), 8)} from device 03:00.0 (DMA remapping fault logged)`
            : `DMAR: [DMA Write NO_PASID] Request device [03:00.0] fault addr ${hex(PA(target), 8)} [fault reason 0x05] PTE Write access is not set`, 'warn');
        } else {
          SG.corrupted.push(target); SG.panic = true;
          CF.log(S.os === 'windows'
            ? 'BUGCHECK 0x139 KERNEL_SECURITY_CHECK_FAILURE: corrupted kernel list entry (stray DMA)'
            : 'Kernel panic - not syncing: Fatal exception: BUG: unable to handle page fault (page tables overwritten by stray DMA)', 'bad');
        }
        renderTelemetry();
      },
    });
  }
  function sgUpdate(dt) {
    if (!SG.cur) {
      if (!SG.steps.length) return;
      const nx = SG.steps.shift();
      if (nx.final) { SG.narr = nx.text; renderTelemetry(); return; }
      SG.cur = nx; SG.t = 0; SG.narr = nx.text;
    }
    SG.t += dt;
    if (SG.t >= SG.cur.dur) { if (SG.cur.apply) SG.cur.apply(); SG.cur = null; }
  }
  function sgDraw(g, W, H) {
    const engX = 16, engY = 40, engW = W * 0.16;
    const box = (x, y, w, h, t1, t2, col) => { g.fillStyle = C.box; g.strokeStyle = col || C.boxLine; roundRect(g, x, y, w, h, 6); g.fill(); g.stroke(); txt(g, t1, x + 8, y + 12, C.text, 10.5, 'left', SANS, '600'); if (t2) txt(g, t2, x + 8, y + 27, C.muted, 9); };
    box(engX, engY, engW, 44, 'Camera / PCIe DMA', 'bus master 03:00.0', C.cyan);
    // descriptor list
    txt(g, 'SG descriptor list', engX, engY + 62, C.muted, 10);
    FRAME.forEach((page, k) => {
      const y = engY + 72 + k * 15;
      const active = SG.cur && !SG.cur.rogue && SG.cur.k === k;
      txt(g, `${k}: ${hex(SG.iommu ? IOVA(k) : PA(page), 8)} 4K →${k < 7 ? k + 1 : 'EOP'}`, engX, y, active ? C.amber : SG.filled.includes(k) ? C.green : C.text, 9.5);
    });
    // IOMMU
    const ioX = W * 0.22, ioW = W * 0.12;
    box(ioX, 40, ioW, 92, 'IOMMU', SG.iommu ? 'VT-d / SMMU ON' : 'disabled (passthrough)', SG.iommu ? C.violet : C.dim);
    if (SG.iommu) {
      txt(g, 'IOVA→PA', ioX + 8, 76, C.violet, 9);
      txt(g, `${FRAME.length} pages mapped`, ioX + 8, 90, C.dim, 9);
      if (SG.blocked) { txt(g, '🛡 FAULT', ioX + ioW / 2, 116, C.red, 11, 'center', MONO, '700'); }
    }
    // physical RAM
    const rx = W * 0.37, rw = W * 0.36, cols = 8, rows = PAGES / cols;
    const cw = rw / cols, chh = Math.min(30, (H - 90) / rows);
    txt(g, 'Physical RAM (4 KiB pages, fragmented)', rx, 18, C.text, 11, 'left', SANS, '600');
    for (let i = 0; i < PAGES; i++) {
      const x = rx + (i % cols) * cw, y = 30 + Math.floor(i / cols) * chh;
      const isK = KERNEL.includes(i), fk = FRAME.indexOf(i);
      let fill = '#121a2f', stroke = '#22304f', label = '';
      if (isK) { fill = '#2a1a22'; stroke = '#7a3550'; label = 'K'; }
      else if (fk >= 0) { label = `F${fk}`; if (SG.filled.includes(fk)) { fill = `hsl(${180 + fk * 18},60%,30%)`; stroke = C.cyan; } }
      else if (i % 3 === 0) { label = 'U'; fill = '#151c2c'; }
      if (SG.corrupted.includes(i)) { fill = C.red; stroke = '#fff'; label = '☠'; }
      g.fillStyle = fill; g.strokeStyle = stroke;
      g.fillRect(x + 1, y + 1, cw - 2, chh - 2); g.strokeRect(x + 1, y + 1, cw - 2, chh - 2);
      txt(g, label, x + cw / 2, y + chh / 2, isK ? '#f9a8d4' : C.text, 9, 'center', MONO, '600');
    }
    txt(g, 'K = kernel text/data/page tables · U = other processes · F = frame pages', rx, 30 + rows * chh + 12, C.dim, 9);
    // virtual frame
    const vx = W * 0.77, vw = W * 0.21;
    txt(g, 'Contiguous frame (IOVA / VA)', vx, 18, C.text, 11, 'left', SANS, '600');
    for (let k = 0; k < 8; k++) {
      const y = 30 + k * 22;
      const done = SG.filled.includes(k);
      g.fillStyle = done ? `hsl(${180 + k * 18},60%,30%)` : '#121a2f'; g.strokeStyle = done ? C.cyan : '#22304f';
      g.fillRect(vx, y, vw, 20); g.strokeRect(vx, y, vw, 20);
      txt(g, `rows ${k * 135}–${k * 135 + 134} · ${SG.iommu ? hex(IOVA(k), 8) : 'PA page ' + FRAME[k]}`, vx + 6, y + 10, done ? C.text : C.dim, 9);
    }
    // moving token
    if (SG.cur) {
      const page = SG.cur.page;
      const tx = rx + (page % cols) * cw + cw / 2, ty = 30 + Math.floor(page / cols) * chh + chh / 2;
      const sx = engX + engW, sy = engY + 22;
      const p = ease(clamp(SG.t / SG.cur.dur, 0, 1));
      let x, y;
      const viaIo = SG.iommu;
      const mx = ioX + ioW / 2, my = 86;
      if (viaIo && p < 0.5) { x = sx + (mx - sx) * (p * 2); y = sy + (my - sy) * (p * 2); }
      else if (viaIo) {
        if (SG.cur.rogue) { x = mx; y = my; }
        else { const q = (p - 0.5) * 2; x = mx + (tx - mx) * q; y = my + (ty - my) * q; }
      } else { x = sx + (tx - sx) * p; y = sy + (ty - sy) * p; }
      g.fillStyle = SG.cur.rogue ? C.red : C.amber;
      g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
    }
    if (SG.panic) {
      g.fillStyle = 'rgba(42,15,20,0.92)'; g.strokeStyle = C.red;
      roundRect(g, W * 0.3, H * 0.32, W * 0.4, 70, 8); g.fill(); g.stroke();
      txt(g, S.os === 'windows' ? 'BUGCHECK 0x139' : 'KERNEL PANIC', W * 0.5, H * 0.32 + 24, C.red, 18, 'center', MONO, '800');
      txt(g, 'stray DMA overwrote kernel memory · enable the IOMMU', W * 0.5, H * 0.32 + 48, '#fecaca', 11, 'center');
    }
    para(g, SG.narr, 16, H - 34, W - 32, SG.cur && SG.cur.rogue ? C.red : C.muted, 11);
  }

  /* =================================================================
   * DOM: mode switch inside the Fault-Injection Lab
   * ================================================================= */
  const SCN = {
    pi: { label: tr('Priority Inversion', '優先權反轉'), update: piUpdate, draw: piDraw },
    rb: { label: tr('Lock-Free Ring + Memory Barrier', '無鎖環形緩衝 + 記憶體屏障'), update: rbUpdate, draw: rbDraw },
    sg: { label: tr('Scatter-Gather DMA + IOMMU', 'Scatter-Gather DMA + IOMMU'), update: sgUpdate, draw: sgDraw },
  };

  function build() {
    const panel = document.getElementById('faultPanel');
    const cards = document.getElementById('faultCards');
    if (!panel || !cards) return false;
    const tools = panel.querySelector('.fault-head-tools');
    const seg = htmlEl('div', { class: 'seg lab-mode', role: 'group', 'aria-label': 'Lab mode' });
    const mk = (m, l) => htmlEl('button', { type: 'button', 'data-m': m, 'aria-pressed': String(LAB.mode === m), onclick: () => setMode(m) }, l);
    seg.append(mk('faults', tr('Fault Cards', '故障題卡')), mk('staff', tr('Staff-Level Lab', 'Staff 級實驗室')));
    tools.prepend(seg);
    const wrap = htmlEl('div', { id: 'staffLab', class: 'staff-lab', hidden: true });
    const scn = htmlEl('div', { class: 'seg staff-scn', role: 'group', 'aria-label': 'Staff lab scenario' });
    Object.entries(SCN).forEach(([k, s]) => scn.append(htmlEl('button', { type: 'button', 'data-s': k, 'aria-pressed': String(LAB.scenario === k), onclick: () => setScenario(k) }, s.label)));
    LAB.controls = htmlEl('div', { class: 'staff-controls' });
    const head = htmlEl('div', { class: 'staff-head' });
    head.append(scn, LAB.controls);
    const cv = htmlEl('div', { class: 'staff-canvas-wrap' });
    LAB.canvas = htmlEl('canvas', { 'aria-label': 'Staff-level lab animation' });
    cv.append(LAB.canvas);
    LAB.telemetry = htmlEl('div', { class: 'la-status staff-tele' });
    wrap.append(head, cv, LAB.telemetry);
    cards.after(wrap);
    LAB.ctx = LAB.canvas.getContext('2d');
    return true;
  }

  function setMode(m) {
    LAB.mode = m;
    document.querySelectorAll('.lab-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    document.getElementById('faultCards').hidden = m !== 'faults';
    document.getElementById('staffLab').hidden = m !== 'staff';
    if (m === 'staff') { renderControls(); renderTelemetry(); }
  }
  function setScenario(k) {
    LAB.scenario = k;
    document.querySelectorAll('.staff-scn button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === k)));
    if (k === 'sg' && !SG.steps.length && !SG.filled.length) sgRun();
    renderControls(); renderTelemetry();
  }

  function renderControls() {
    const box = LAB.controls;
    if (!box) return;
    box.replaceChildren();
    const check = (label, get, set) => {
      const l = htmlEl('label', { class: 'check' });
      const i = htmlEl('input', { type: 'checkbox' });
      i.checked = get();
      i.addEventListener('change', () => set(i.checked));
      l.append(i, document.createTextNode(label));
      box.append(l);
    };
    const btn = (label, fn, cls = 'btn') => box.append(htmlEl('button', { type: 'button', class: cls, onclick: fn }, label));
    if (LAB.scenario === 'pi') {
      check(tr('Enable Priority Inheritance', '啟用優先權繼承'), () => PI.inherit, (v) => { PI.inherit = v; if (v && PI.lock === 'spin') PI.lock = 'mutex'; piRebuild(); });
      const l = htmlEl('label', { class: 'check' }, tr('Lock ', '鎖類型 '));
      const sel = htmlEl('select', { class: 'mini-sel' });
      [['mutex', tr('Mutex (sleeping)', 'Mutex（會睡眠）')], ['spin', tr('Spinlock (preempt off)', 'Spinlock（關閉搶占）')]].forEach(([v, t]) => { const o = htmlEl('option', { value: v }, t); if (PI.lock === v) o.selected = true; sel.append(o); });
      sel.addEventListener('change', () => { PI.lock = sel.value; piRebuild(); });
      l.append(sel); box.append(l);
      btn(tr('Replay', '重播'), () => { PI.play = 0; });
    } else if (LAB.scenario === 'rb') {
      btn(RB.wmb ? tr('Remove Memory Barrier', '移除記憶體屏障') : tr('Insert Memory Barrier (smp_wmb)', '插入記憶體屏障（smp_wmb）'), () => { RB.wmb = !RB.wmb; RB.msgs = 0; RB.bad = 0; CF.log(RB.wmb ? 'Lock-free ring: smp_wmb() inserted between payload store and index publish' : 'Lock-free ring: producer barrier removed', RB.wmb ? 'fix' : 'warn'); renderControls(); renderTelemetry(); }, RB.wmb ? 'btn' : 'btn btn-inject');
      check(tr('Consumer smp_rmb()', '消費端 smp_rmb()'), () => RB.rmb, (v) => { RB.rmb = v; RB.msgs = 0; RB.bad = 0; renderTelemetry(); });
      const l = htmlEl('label', { class: 'check' }, tr('Arch ', '架構 '));
      const sel = htmlEl('select', { class: 'mini-sel' });
      [['arm', 'ARMv8 (weak)'], ['x86', 'x86-64 (TSO)']].forEach(([v, t]) => { const o = htmlEl('option', { value: v }, t); if (RB.arch === v) o.selected = true; sel.append(o); });
      sel.addEventListener('change', () => { RB.arch = sel.value; RB.msgs = 0; RB.bad = 0; renderTelemetry(); });
      l.append(sel); box.append(l);
    } else {
      check(tr('IOMMU enabled', '啟用 IOMMU'), () => SG.iommu, (v) => { SG.iommu = v; SG.panic = false; SG.corrupted = []; SG.filled = []; SG.steps = []; SG.cur = null; sgRun(); CF.log(v ? 'IOMMU on: device sees only IOVAs mapped for this frame' : 'IOMMU off: device DMA uses raw physical addresses', v ? 'fix' : 'warn'); renderTelemetry(); });
      btn(tr('Run SG-DMA frame', '執行 SG-DMA 傳一張 frame'), () => { SG.panic = false; sgRun(); });
      btn(tr('Inject Rogue DMA Write', '注入惡意 DMA 寫入'), () => { sgRogue(); }, 'btn btn-inject');
      btn(tr('Reset', '重置'), () => { SG.panic = false; SG.corrupted = []; SG.filled = []; SG.steps = []; SG.cur = null; SG.faults = 0; SG.narr = tr('Reset.', '已重置。'); renderTelemetry(); }, 'btn ghost');
    }
  }

  function renderTelemetry() {
    const t = LAB.telemetry;
    if (!t) return;
    t.replaceChildren();
    const pill = (text, cls) => t.append(htmlEl('span', { class: 'la-pill ' + (cls || '') }, text));
    if (LAB.scenario === 'pi') {
      const s = PI.sched;
      if (!s) return;
      pill(s.miss ? `${tr('DEADLINE MISS', '錯過 DEADLINE')} · H t=${s.hFinish}` : `${tr('H meets deadline', 'H 趕上 deadline')} · t=${s.hFinish}`, s.miss ? 'bad' : 'ok');
      pill(PI.lock === 'spin' ? tr('spinlock: preemption disabled while held', 'spinlock：持鎖期間關閉搶占') : PI.inherit ? tr('priority inheritance ON', '優先權繼承：開') : tr('no inheritance', '沒有優先權繼承'), PI.inherit || PI.lock === 'spin' ? 'ok' : 'warn');
      pill(tr('H: deadline t=12 · M: CPU-bound 9 ticks · L: 4-tick critical section', 'H：deadline t=12 · M：吃 CPU 9 tick · L：4 tick 臨界區'));
    } else if (LAB.scenario === 'rb') {
      const pct = RB.msgs ? (RB.bad / RB.msgs) * 100 : 0;
      pill(`${tr('messages', '訊息')} ${RB.msgs} · ${tr('corrupted', '損壞')} ${RB.bad} (${pct.toFixed(0)}%)`, RB.bad ? 'bad' : 'ok');
      pill(RB.arch === 'arm' ? (RB.wmb ? tr('producer: DMB ISHST', '生產者：DMB ISHST') : tr('producer: NO barrier', '生產者：沒有屏障')) : tr('x86 TSO: stores already ordered', 'x86 TSO：寫入本來就有序'), RB.arch === 'x86' || RB.wmb ? 'ok' : 'bad');
      pill(RB.rmb ? tr('consumer: smp_rmb()', '消費者：smp_rmb()') : tr('consumer: NO barrier', '消費者：沒有屏障'), RB.rmb || RB.arch === 'x86' ? 'ok' : 'warn');
      pill(tr('Alternative: smp_store_release() / smp_load_acquire()', '替代做法：smp_store_release() / smp_load_acquire()'));
    } else {
      pill(SG.iommu ? tr('IOMMU: ON (DMA remapping)', 'IOMMU：開（DMA 重新映射）') : tr('IOMMU: OFF', 'IOMMU：關'), SG.iommu ? 'ok' : 'bad');
      pill(`${tr('frame pages', 'frame 分頁')} ${SG.filled.length}/8`, SG.filled.length === 8 ? 'ok' : '');
      pill(SG.panic ? tr('kernel memory CORRUPTED', '核心記憶體已損壞') : tr('kernel memory intact', '核心記憶體完好'), SG.panic ? 'bad' : 'ok');
      pill(`${tr('IOMMU faults', 'IOMMU 錯誤')} ${SG.faults}`, SG.faults ? 'warn' : '');
    }
  }

  function fit() {
    const cv = LAB.canvas;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(300, r.width), H = Math.max(200, r.height);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    LAB.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [W, H];
  }

  function init() {
    if (!build()) return;
    piRebuild();
    sgRun();
    CF.on('frame', (dt) => {
      if (LAB.mode !== 'staff') return;
      const s = SCN[LAB.scenario];
      s.update(dt);
      const [W, H] = fit();
      const g = LAB.ctx;
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      s.draw(g, W, H);
    });
    CF.on('os', () => { if (LAB.mode === 'staff') renderTelemetry(); });
    const q = new URLSearchParams(location.search);
    const sl = q.get('staff');
    if (sl) {
      setMode('staff');
      if (SCN[sl]) setScenario(sl);
      if (q.get('fix') === '1') { if (sl === 'pi') { PI.inherit = true; piRebuild(); } if (sl === 'rb') RB.wmb = true; }
      if (sl === 'sg' && q.get('rogue')) { SG.iommu = q.get('rogue') !== 'off'; SG.filled = []; }
      renderControls(); renderTelemetry();
      if (q.get('settle')) {
        for (let i = 0; i < 400; i++) SCN[LAB.scenario].update(0.05);
        if (sl === 'sg' && q.get('rogue')) { sgRun(); for (let i = 0; i < 120; i++) sgUpdate(0.05); sgRogue(); for (let i = 0; i < 40; i++) sgUpdate(0.05); }
        if (sl === 'pi') PI.play = 21;
        const [W, H] = fit();
        LAB.ctx.fillStyle = C.bg; LAB.ctx.fillRect(0, 0, W, H);
        SCN[LAB.scenario].draw(LAB.ctx, W, H);
      }
    }
  }

  CF.staffLab = { PI, RB, SG, setMode, setScenario };
  CF.ready(init);
})();
