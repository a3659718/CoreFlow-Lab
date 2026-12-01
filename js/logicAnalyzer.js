/*
 * CoreFlow module: Virtual Logic Analyzer (collapsible bottom drawer)
 * -------------------------------------------------------------------
 * - Generates a time-accurate capture (ns resolution) of an SPI or I2C bus,
 *   then re-samples it at the analyzer's Sample Rate so under-sampling really
 *   corrupts edges and decoding.
 * - 4..8 synchronized channels, wheel zoom, drag pan, A/B measurement cursors
 *   with Δt and 1/Δt, protocol decoder bubbles drawn above the traces.
 * - CPOL/CPHA mismatch bug: the slave device switches to a different SPI mode;
 *   MISO decodes turn red until the master/decoder mode is fixed.
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const { clamp, txt, roundRect, htmlEl, hex, MONO, SANS } = CF.util;
  const C = CF.C;
  const tr = (window.CoreFlowI18n || { tr: (e) => e }).tr;

  const SPI_HALF_NS = 62.5;      // 8 MHz SCLK
  const SPI_TCO_NS = 9;          // slave clock-to-output delay
  const I2C_PERIOD_NS = 2500;    // 400 kHz SCL
  const DIVS = 10;

  const DEFAULTS = {
    spi: { sampleMHz: 100, delayUs: 0, tbUs: 0.8 },
    i2c: { sampleMHz: 10, delayUs: 0, tbUs: 20 },
  };

  const LA = {
    open: false,
    protocol: 'spi',
    sampleMHz: DEFAULTS.spi.sampleMHz,
    delayUs: DEFAULTS.spi.delayUs,
    tbUs: DEFAULTS.spi.tbUs,
    channels: 6,
    masterMode: 0,     // SPI mode of the MCU master (and of the decoder)
    deviceMode: 0,     // SPI mode the slave device actually uses
    mismatch: false,
    cursors: [],       // times in ns, max 2
    raw: null,         // ideal capture
    cap: null,         // re-sampled capture
    decode: null,
    dirty: true,
    drag: null,
    lastStatus: null,
  };

  /* ------------------------------------------------------------------
   * Signal helpers: a signal is a sorted list of {t (ns), v (0|1)}.
   * ------------------------------------------------------------------ */
  const sig = (init) => ({ e: [{ t: -1e15, v: init }] });
  function set(s, t, v) {
    const last = s.e[s.e.length - 1];
    if (last.v === v) return;
    s.e.push({ t: Math.max(t, last.t), v });
  }
  function idxAt(s, t) {
    let lo = 0, hi = s.e.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (s.e[mid].t <= t) lo = mid; else hi = mid - 1;
    }
    return lo;
  }
  const levelAt = (s, t) => s.e[idxAt(s, t)].v;
  const levelBefore = (s, t) => levelAt(s, t - 0.001);
  const bitsOf = (bytes) => bytes.flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (b >> i) & 1));
  const bytesOf = (bits) => {
    const out = [];
    for (let i = 0; i + 7 < bits.length; i += 8) out.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    return out;
  };

  /* ------------------------------------------------------------------
   * Capture generators
   * ------------------------------------------------------------------ */
  const SPI_TXNS = [
    { name: 'READ JEDEC ID', mosi: [0x9f, 0x00, 0x00, 0x00], miso: [0xff, 0xef, 0x40, 0x18] },
    { name: 'WRITE', mosi: [0x02, 0x00, 0x10, 0xa5], miso: [0xff, 0xff, 0xff, 0xff] },
  ];

  function buildSpi(mMode, dMode) {
    const cpolM = mMode >> 1, cphaM = mMode & 1;
    const cpolD = dMode >> 1, cphaD = dMode & 1;
    const ch = {
      'CS#': sig(1), SCLK: sig(cpolM), MOSI: sig(1), MISO: sig(1),
      DRDY: sig(1), IRQ: sig(0), GPIO0: sig(0), TRIG: sig(0),
    };
    const expected = [];
    const deviceRx = [];
    const h = SPI_HALF_NS;
    let t0 = 0;
    SPI_TXNS.forEach((tx, k) => {
      set(ch.DRDY, t0 - 900, 0); set(ch.DRDY, t0 - 400, 1);
      set(ch['CS#'], t0, 0);
      if (k === 0) { set(ch.TRIG, t0, 1); set(ch.TRIG, t0 + 60, 0); }
      const mBits = bitsOf(tx.mosi), sBits = bitsOf(tx.miso);
      const n = mBits.length * 2;
      const edges = [];
      if (cphaM === 0) set(ch.MOSI, t0, mBits[0]);
      for (let i = 0; i < n; i++) {
        const te = t0 + h * (i + 1);
        const level = i % 2 === 0 ? 1 - cpolM : cpolM;
        set(ch.SCLK, te, level);
        edges.push({ t: te, rising: level === 1 });
        if (cphaM === 0 && i % 2 === 1 && (i + 1) / 2 < mBits.length) set(ch.MOSI, te + 2, mBits[(i + 1) / 2]);
        if (cphaM === 1 && i % 2 === 0) set(ch.MOSI, te + 2, mBits[i / 2]);
      }
      // Slave drives MISO on ITS shift edge and samples MOSI on ITS sample edge.
      const shiftRising = cphaD === 0 ? cpolD === 1 : cpolD === 0;
      let bi = 0;
      if (cphaD === 0) set(ch.MISO, t0 + SPI_TCO_NS, sBits[bi++]);
      const rx = [];
      for (const e of edges) {
        if (e.rising === shiftRising) { if (bi < sBits.length) set(ch.MISO, e.t + SPI_TCO_NS, sBits[bi++]); }
        else rx.push(levelBefore(ch.MOSI, e.t));
      }
      deviceRx.push(bytesOf(rx));
      const tEnd = t0 + h * n;
      set(ch['CS#'], tEnd + h, 1);
      set(ch.MISO, tEnd + h + SPI_TCO_NS, 1);
      set(ch.MOSI, tEnd + h, 1);
      set(ch.GPIO0, tEnd + h, k % 2 === 0 ? 1 : 0);
      if (k === SPI_TXNS.length - 1) { set(ch.IRQ, tEnd + 700, 1); set(ch.IRQ, tEnd + 1300, 0); }
      expected.push({ mosi: tx.mosi, miso: tx.miso, name: tx.name });
      t0 = tEnd + h + 1600;
    });
    const names = ['CS#', 'SCLK', 'MOSI', 'MISO', 'DRDY', 'IRQ', 'GPIO0', 'TRIG'];
    return { names, ch, expected, deviceRx, span: [-2000, t0 + 1000] };
  }

  function buildI2c() {
    const ch = { SCL: sig(1), SDA: sig(1), 'INT#': sig(1), 'RST#': sig(1), 'ALERT#': sig(1), GPIO0: sig(0), TRIG: sig(0), CLKREF: sig(0) };
    const q = I2C_PERIOD_NS / 4;
    let t = 0;
    const start = () => { set(ch.SDA, t, 0); t += q; set(ch.SCL, t, 0); t += q; };
    const rstart = () => { set(ch.SDA, t, 1); t += q; set(ch.SCL, t, 1); t += q; set(ch.SDA, t, 0); t += q; set(ch.SCL, t, 0); t += q; };
    const bit = (b) => { set(ch.SDA, t, b); t += q; set(ch.SCL, t, 1); t += 2 * q; set(ch.SCL, t, 0); t += q; };
    const byte = (v, ack) => { for (let i = 7; i >= 0; i--) bit((v >> i) & 1); bit(ack); };
    const stop = () => { set(ch.SDA, t, 0); t += q; set(ch.SCL, t, 1); t += q; set(ch.SDA, t, 1); t += q; };
    set(ch['INT#'], -15000, 0);
    set(ch.TRIG, 0, 1); set(ch.TRIG, 400, 0);
    // Write register 0x01 = 0xA5 on a TMP102-style sensor at 0x48
    start(); byte(0x90, 0); byte(0x01, 0); byte(0xa5, 0); stop();
    set(ch.GPIO0, t, 1);
    t += 12000;
    // Read register 0x00 (2 bytes) with a repeated START
    start(); byte(0x90, 0); byte(0x00, 0); rstart(); byte(0x91, 0); byte(0x19, 0); byte(0x60, 1); stop();
    set(ch['INT#'], t + 2000, 1);
    set(ch.GPIO0, t + 2000, 0);
    for (let c = -20000, lv = 0; c < t + 20000; c += 5000) { set(ch.CLKREF, c, lv); lv ^= 1; } // 100 kHz reference
    const expected = ['START', '0x48 [W]', 'ACK', 'DATA: 0x01', 'ACK', 'DATA: 0xA5', 'ACK', 'STOP',
      'START', '0x48 [W]', 'ACK', 'DATA: 0x00', 'ACK', 'Sr', '0x48 [R]', 'ACK', 'DATA: 0x19', 'ACK', 'DATA: 0x60', 'NACK', 'STOP'];
    const names = ['SCL', 'SDA', 'INT#', 'RST#', 'ALERT#', 'GPIO0', 'TRIG', 'CLKREF'];
    return { names, ch, expected, span: [-20000, t + 20000] };
  }

  /** Re-sample an ideal signal at the analyzer sample period (edges snap to the next sample). */
  function resample(s, t0, ts) {
    const out = sig(s.e[0].v);
    for (let i = 1; i < s.e.length; i++) {
      const tq = t0 + Math.ceil((s.e[i].t - t0) / ts) * ts;
      const last = out.e[out.e.length - 1];
      if (Math.abs(last.t - tq) < 1e-6 && out.e.length > 1) {
        last.v = s.e[i].v;
        const prev = out.e[out.e.length - 2];
        if (prev.v === last.v) out.e.pop();             // pulse narrower than one sample vanished
      } else if (last.v !== s.e[i].v) {
        out.e.push({ t: tq, v: s.e[i].v });
      }
    }
    return out;
  }

  /* ------------------------------------------------------------------
   * Decoders (operate on the re-sampled capture)
   * ------------------------------------------------------------------ */
  function decodeSpi(cap, mode, expected) {
    const cs = cap.ch['CS#'], sclk = cap.ch.SCLK;
    const cpol = mode >> 1, cpha = mode & 1;
    const sampleRising = cpha === 0 ? cpol === 0 : cpol === 1;
    const out = { MOSI: [], MISO: [], ok: true, errors: 0 };
    let txn = 0;
    for (let i = 1; i < cs.e.length; i++) {
      if (cs.e[i].v !== 0) continue;
      const a = cs.e[i].t;
      const b = i + 1 < cs.e.length ? cs.e[i + 1].t : Infinity;
      const samples = [];
      for (let j = idxAt(sclk, a) + 1; j < sclk.e.length && sclk.e[j].t < b; j++) {
        if ((sclk.e[j].v === 1) === sampleRising) samples.push(sclk.e[j].t);
      }
      const exp = expected[txn] || { mosi: [], miso: [] };
      // Lost clock edges (under-sampling) => missing bytes also count as errors.
      const missing = Math.max(0, exp.mosi.length - Math.floor(samples.length / 8));
      if (missing || samples.length % 8) { out.ok = false; out.errors += missing * 2 + (samples.length % 8 ? 1 : 0); }
      for (const name of ['MOSI', 'MISO']) {
        const s = cap.ch[name];
        for (let k = 0; k + 7 < samples.length; k += 8) {
          const val = samples.slice(k, k + 8).reduce((acc, t) => (acc << 1) | levelBefore(s, t), 0);
          const want = exp[name.toLowerCase()][k / 8];
          const ok = want === undefined || val === want;
          if (!ok) { out.ok = false; out.errors++; }
          out[name].push({ t0: samples[k], t1: samples[k + 7], text: hex(val), ok, want });
        }
      }
      txn++;
    }
    if (txn < expected.length) { out.ok = false; out.errors += (expected.length - txn) * 8; }
    return out;
  }

  function decodeI2c(cap, expected) {
    const scl = cap.ch.SCL, sda = cap.ch.SDA;
    const events = [];
    scl.e.slice(1).forEach((e) => events.push({ t: e.t, kind: 'scl', v: e.v }));
    sda.e.slice(1).forEach((e) => events.push({ t: e.t, kind: 'sda', v: e.v }));
    events.sort((x, y) => x.t - y.t || (x.kind === 'sda' ? -1 : 1));
    const tokens = [];
    let inTxn = false, bits = [], bitT = [], first = true;
    for (const ev of events) {
      if (ev.kind === 'sda') {
        if (levelAt(scl, ev.t) !== 1) continue;
        if (ev.v === 0) {
          tokens.push({ t0: ev.t, t1: ev.t + I2C_PERIOD_NS * 0.5, text: inTxn ? 'Sr' : 'START', cls: 'ctl' });
          inTxn = true; bits = []; bitT = []; first = true;
        } else if (inTxn) {
          tokens.push({ t0: ev.t - I2C_PERIOD_NS * 0.25, t1: ev.t + I2C_PERIOD_NS * 0.3, text: 'STOP', cls: 'ctl' });
          inTxn = false;
        }
      } else if (ev.v === 1 && inTxn) {
        bits.push(levelAt(sda, ev.t + 0.001));
        bitT.push(ev.t);
        if (bits.length === 9) {
          const v = bits.slice(0, 8).reduce((a, b) => (a << 1) | b, 0);
          const text = first ? `${hex(v >> 1)} [${v & 1 ? 'R' : 'W'}]` : `DATA: ${hex(v)}`;
          tokens.push({ t0: bitT[0] - I2C_PERIOD_NS * 0.4, t1: bitT[7] + I2C_PERIOD_NS * 0.4, text, cls: first ? 'addr' : 'data' });
          tokens.push({ t0: bitT[8] - I2C_PERIOD_NS * 0.4, t1: bitT[8] + I2C_PERIOD_NS * 0.4, text: bits[8] ? 'NACK' : 'ACK', cls: bits[8] ? 'nack' : 'ack' });
          bits = []; bitT = []; first = false;
        }
      }
    }
    let errors = 0;
    tokens.forEach((tk, i) => { tk.ok = expected[i] === tk.text; if (!tk.ok) errors++; });
    errors += Math.max(0, expected.length - tokens.length);
    return { SDA: tokens, ok: errors === 0, errors };
  }

  /* ------------------------------------------------------------------
   * Capture pipeline
   * ------------------------------------------------------------------ */
  function capture() {
    LA.raw = LA.protocol === 'spi' ? buildSpi(LA.masterMode, LA.deviceMode) : buildI2c();
    const ts = 1000 / LA.sampleMHz;
    const t0 = LA.raw.span[0];
    const ch = {};
    for (const n of LA.raw.names) ch[n] = resample(LA.raw.ch[n], t0, ts);
    LA.cap = { ch, names: LA.raw.names };
    LA.decode = LA.protocol === 'spi' ? decodeSpi(LA.cap, LA.masterMode, LA.raw.expected) : decodeI2c(LA.cap, LA.raw.expected);
    LA.dirty = true;
    renderStatus();
  }

  /* ------------------------------------------------------------------
   * DOM
   * ------------------------------------------------------------------ */
  let drawer, body, canvas, ctx, statusEl, summaryEl, inputs = {};

  function numField(key, label, unit, min, max, step) {
    const wrap = htmlEl('label', { class: 'la-field' });
    wrap.append(htmlEl('span', null, `${label} (${unit})`));
    const i = htmlEl('input', { type: 'number', min, max, step, 'data-key': key, inputmode: 'decimal' });
    i.value = LA[key];
    i.addEventListener('change', () => {
      let v = parseFloat(i.value);
      if (!isFinite(v)) v = LA[key];
      if (key === 'channels') v = Math.round(v);
      v = clamp(v, min, max);
      i.value = v;
      LA[key] = v;
      if (key === 'sampleMHz') capture();
      LA.dirty = true;
      renderStatus();
    });
    inputs[key] = i;
    wrap.append(i);
    return wrap;
  }

  function syncInputs() {
    for (const k in inputs) if (document.activeElement !== inputs[k]) inputs[k].value = +(+LA[k]).toPrecision(6);
    if (inputs.proto) inputs.proto.value = LA.protocol;
    if (inputs.mode) inputs.mode.value = String(LA.masterMode);
    if (inputs.mismatch) inputs.mismatch.checked = LA.mismatch;
    const spi = LA.protocol === 'spi';
    body.querySelectorAll('.spi-only').forEach((el) => { el.hidden = !spi; });
  }

  function build() {
    drawer = document.getElementById('laDrawer');
    if (!drawer) return;
    const head = htmlEl('div', { class: 'la-head' });
    const title = htmlEl('button', { type: 'button', class: 'la-handle', 'aria-expanded': 'false' });
    title.append(htmlEl('span', { class: 'la-title' }, tr('Virtual Logic Analyzer', '虛擬邏輯分析儀')));
    summaryEl = htmlEl('span', { class: 'la-summary' }, '');
    title.append(summaryEl, htmlEl('span', { class: 'la-caret' }, '▲'));
    title.addEventListener('click', () => toggle());
    head.append(title);
    drawer.append(head);

    body = htmlEl('div', { class: 'la-body' });
    const ctl = htmlEl('div', { class: 'la-controls' });
    const proto = htmlEl('label', { class: 'la-field' });
    proto.append(htmlEl('span', null, tr('Probe', '探測匯流排')));
    const ps = htmlEl('select');
    [['spi', 'SPI (flash / ADC bus)'], ['i2c', 'I2C (sensor @ 0x48)']].forEach(([v, l]) => ps.append(htmlEl('option', { value: v }, l)));
    ps.addEventListener('change', () => setProtocol(ps.value));
    inputs.proto = ps;
    proto.append(ps);
    ctl.append(proto,
      numField('sampleMHz', tr('Sample Rate', '取樣率'), 'MHz', 0.5, 1000, 'any'),
      numField('delayUs', tr('Trigger Delay', '觸發延遲'), 'µs', -1000, 1000, 'any'),
      numField('tbUs', tr('Timebase', '時基'), 'µs/div', 0.005, 500, 'any'),
      numField('channels', tr('Channels', '通道數'), '4–8', 4, 8, 1));
    const mode = htmlEl('label', { class: 'la-field spi-only' });
    mode.append(htmlEl('span', null, tr('SPI Mode (master)', 'SPI 模式（主端）')));
    const ms = htmlEl('select');
    ['0 · CPOL0 CPHA0', '1 · CPOL0 CPHA1', '2 · CPOL1 CPHA0', '3 · CPOL1 CPHA1'].forEach((l, i) => ms.append(htmlEl('option', { value: i }, l)));
    ms.addEventListener('change', () => {
      LA.masterMode = +ms.value;
      if (!LA.mismatch) LA.deviceMode = LA.masterMode;
      CF.log(`Logic analyzer: SPI master/decoder mode → ${LA.masterMode}`, 'dim');
      capture();
      if (LA.mismatch && LA.decode.ok) CF.log('✔ SPI decode clean again: master now samples on the slave\'s sampling edge', 'ok');
    });
    inputs.mode = ms;
    mode.append(ms);
    const mm = htmlEl('label', { class: 'check spi-only' });
    const mmi = htmlEl('input', { type: 'checkbox' });
    mmi.addEventListener('change', () => setMismatch(mmi.checked));
    inputs.mismatch = mmi;
    mm.append(mmi, document.createTextNode(tr('CPOL/CPHA mismatch bug', 'CPOL/CPHA 不匹配 bug')));
    const btns = htmlEl('div', { class: 'la-btns' });
    btns.append(
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => { resetView(); } }, tr('Reset view', '重設視圖')),
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => { LA.cursors = []; LA.dirty = true; } }, tr('Clear cursors', '清除游標')),
      htmlEl('button', { type: 'button', class: 'btn', onclick: () => { capture(); CF.log('Logic analyzer re-armed: new capture', 'dim'); } }, tr('Re-arm', '重新觸發')));
    ctl.append(mode, mm, btns);
    body.append(ctl);

    const cw = htmlEl('div', { class: 'la-canvas-wrap' });
    canvas = htmlEl('canvas', { class: 'la-canvas', 'aria-label': 'Logic analyzer waveforms' });
    cw.append(canvas);
    body.append(cw);
    statusEl = htmlEl('div', { class: 'la-status' });
    body.append(statusEl);
    body.append(htmlEl('p', { class: 'la-help' }, tr(tr('Wheel = zoom · drag = pan · click = place cursor A/B (snaps to edges) · double-click = clear cursors', '滾輪 = 縮放 · 拖曳 = 平移 · 點擊 = 放置游標 A/B（會吸附到邊緣）· 雙擊 = 清除游標'), '滾輪 = 縮放 · 拖曳 = 平移 · 點擊 = 放置游標 A/B（會吸附到邊緣）· 雙擊 = 清除游標')));
    drawer.append(body);
    ctx = canvas.getContext('2d');
    bindCanvas();
    new ResizeObserver(() => { LA.dirty = true; }).observe(canvas);

    const topBtn = document.getElementById('laToggleTop');
    if (topBtn) topBtn.addEventListener('click', () => toggle());
    syncInputs();
  }

  function toggle(force) {
    LA.open = force ?? !LA.open;
    drawer.classList.toggle('open', LA.open);
    document.body.classList.toggle('la-open', LA.open);
    drawer.querySelector('.la-handle').setAttribute('aria-expanded', String(LA.open));
    const topBtn = document.getElementById('laToggleTop');
    if (topBtn) topBtn.setAttribute('aria-pressed', String(LA.open));
    LA.dirty = true;
  }

  function setProtocol(p) {
    if (LA.protocol === p) return;
    LA.protocol = p;
    Object.assign(LA, DEFAULTS[p]);
    LA.cursors = [];
    syncInputs();
    capture();
  }

  function setMismatch(on) {
    LA.mismatch = on;
    LA.deviceMode = on ? LA.masterMode ^ 1 : LA.masterMode;   // flip CPHA => opposite sampling edge
    if (on) CF.log(`⚡ SPI slave now uses mode ${LA.deviceMode} (CPOL${LA.deviceMode >> 1} CPHA${LA.deviceMode & 1}) while the master stays in mode ${LA.masterMode}: MISO is sampled on the edge where it changes.`, 'bad');
    else CF.log('SPI mismatch bug removed (slave follows master mode)', 'dim');
    syncInputs();
    capture();
  }

  function resetView() {
    Object.assign(LA, { delayUs: DEFAULTS[LA.protocol].delayUs, tbUs: DEFAULTS[LA.protocol].tbUs });
    syncInputs();
    LA.dirty = true;
  }

  function renderStatus() {
    if (!statusEl || !LA.decode) return;
    statusEl.replaceChildren();
    const ok = LA.decode.ok;
    const add = (text, cls) => statusEl.append(htmlEl('span', { class: 'la-pill ' + (cls || '') }, text));
    add(ok ? tr('DECODE OK', '解碼正確') : `${tr('DECODE ERRORS: ', '解碼錯誤：')}${LA.decode.errors}`, ok ? 'ok' : 'bad');
    const busHz = LA.protocol === 'spi' ? 1e9 / (2 * SPI_HALF_NS) : 1e9 / I2C_PERIOD_NS;
    const ratio = (LA.sampleMHz * 1e6) / busHz;
    add(`fs / f_bus = ${ratio.toFixed(1)}×`, ratio < 2 ? 'bad' : ratio < 4 ? 'warn' : 'ok');
    if (ratio < 4) add(ratio < 2 ? tr('Below Nyquist: edges alias, decode unreliable', '低於 Nyquist：邊緣混疊，解碼不可靠') : tr('Under 4× oversampling: edge jitter of one sample', '不到 4 倍過取樣：邊緣有一個樣本的抖動'), ratio < 2 ? 'bad' : 'warn');
    if (LA.protocol === 'spi') {
      add(`${tr('Master/decoder mode', 'Master/解碼器模式')} ${LA.masterMode}`, '');
      add(tr('Slave datasheet: ', 'Slave 資料手冊：') + (LA.mismatch ? (((LA.deviceMode & 1) === 0) === ((LA.deviceMode >> 1) === 0) ? tr('latches MOSI on rising edge', '在上升緣鎖存 MOSI') : tr('latches MOSI on falling edge', '在下降緣鎖存 MOSI')) + ', ' + (LA.deviceMode >> 1 ? tr('SCLK idle high', 'SCLK 閒置為高') : tr('SCLK idle low', 'SCLK 閒置為低')) : tr('matches master', '與 master 相同')), LA.mismatch && !ok ? 'warn' : '');
      if (LA.mismatch) {
        const rx = LA.raw.deviceRx[0] || [];
        add(`slave latched cmd ${rx.length ? hex(rx[0]) : '—'} (sent 0x9F)`, rx[0] === 0x9f ? 'ok' : 'bad');
      }
    }
    const was = LA.lastStatus;
    LA.lastStatus = ok;
    summaryEl.textContent = `${LA.protocol.toUpperCase()} · ${LA.sampleMHz} MHz · ${ok ? 'decode OK' : 'DECODE ERRORS'}`;
    summaryEl.className = 'la-summary ' + (ok ? 'ok' : 'bad');
    if (was === true && ok === false && LA.protocol === 'spi' && !LA.mismatch) CF.log('Logic analyzer: decode errors from under-sampling', 'warn');
  }

  /* ------------------------------------------------------------------
   * View math + interaction
   * ------------------------------------------------------------------ */
  const GUTTER = 70;
  function view(W) {
    const plotW = W - GUTTER - 8;
    const startUs = LA.delayUs - LA.tbUs;                  // trigger sits one division from the left
    const widthUs = LA.tbUs * DIVS;
    return { plotW, startNs: startUs * 1000, widthNs: widthUs * 1000, pxPerNs: plotW / (widthUs * 1000) };
  }
  const xOf = (v, t) => GUTTER + (t - v.startNs) * v.pxPerNs;
  const tOf = (v, x) => v.startNs + (x - GUTTER) / v.pxPerNs;

  function snapTime(v, x) {
    let best = tOf(v, x), bestDx = 7;
    for (const n of LA.cap.names.slice(0, LA.channels)) {
      const s = LA.cap.ch[n];
      const i = idxAt(s, tOf(v, x));
      for (const j of [i, i + 1]) {
        if (j <= 0 || j >= s.e.length) continue;
        const dx = Math.abs(xOf(v, s.e[j].t) - x);
        if (dx < bestDx) { bestDx = dx; best = s.e[j].t; }
      }
    }
    return best;
  }

  function bindCanvas() {
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const v = view(r.width);
      const mx = clamp(e.clientX - r.left, GUTTER, r.width);
      const tMouse = tOf(v, mx);
      const factor = e.deltaY > 0 ? 1.25 : 0.8;
      LA.tbUs = clamp(LA.tbUs * factor, 0.005, 500);
      const nv = view(r.width);
      const startNs = tMouse - (mx - GUTTER) / nv.pxPerNs;
      LA.delayUs = clamp(startNs / 1000 + LA.tbUs, -1000, 1000);
      syncInputs();
      LA.dirty = true;
    }, { passive: false });
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      LA.drag = { x: e.clientX, delay: LA.delayUs, moved: false };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!LA.drag) return;
      const dx = e.clientX - LA.drag.x;
      if (Math.abs(dx) > 3) LA.drag.moved = true;
      if (!LA.drag.moved) return;
      const v = view(canvas.getBoundingClientRect().width);
      LA.delayUs = clamp(LA.drag.delay - dx / v.pxPerNs / 1000, -1000, 1000);
      syncInputs();
      LA.dirty = true;
    });
    canvas.addEventListener('pointerup', (e) => {
      const d = LA.drag;
      LA.drag = null;
      if (!d || d.moved || !LA.cap) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      if (x < GUTTER) return;
      const t = snapTime(view(r.width), x);
      if (LA.cursors.length < 2) LA.cursors.push(t);
      else {
        const v = view(r.width);
        const i = Math.abs(xOf(v, LA.cursors[0]) - x) < Math.abs(xOf(v, LA.cursors[1]) - x) ? 0 : 1;
        LA.cursors[i] = t;
      }
      LA.dirty = true;
    });
    // touch: if the browser takes over the gesture, drop the drag (otherwise it stays stuck and redraws every frame)
    canvas.addEventListener('pointercancel', () => { LA.drag = null; LA.dirty = true; });
    canvas.addEventListener('dblclick', () => { LA.cursors = []; LA.dirty = true; });
  }

  /* ------------------------------------------------------------------
   * Rendering
   * ------------------------------------------------------------------ */
  const COLORS = [C.pink, C.cyan, C.amber, C.green, C.violet, C.red, C.blue, '#94a3b8'];

  function fmtT(ns) {
    const a = Math.abs(ns);
    if (a >= 1e6) return (ns / 1e6).toFixed(3) + ' ms';
    if (a >= 1e3) return (ns / 1e3).toFixed(3) + ' µs';
    return ns.toFixed(1) + ' ns';
  }
  function fmtF(hz) {
    if (!isFinite(hz)) return '∞';
    if (hz >= 1e6) return (hz / 1e6).toFixed(3) + ' MHz';
    if (hz >= 1e3) return (hz / 1e3).toFixed(3) + ' kHz';
    return hz.toFixed(1) + ' Hz';
  }

  function draw() {
    if (!LA.open || !LA.cap) return;
    const r = canvas.getBoundingClientRect();
    if (r.width < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    }
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = r.width, H = r.height;
    g.fillStyle = '#070b16'; g.fillRect(0, 0, W, H);
    const v = view(W);
    const top = 20;
    const n = LA.channels;
    const rowH = (H - top - 4) / n;

    // grid + time axis
    g.strokeStyle = '#141e36'; g.lineWidth = 1;
    const labelEvery = Math.max(1, Math.ceil(58 / (v.plotW / DIVS)));   // keep axis labels apart on narrow screens
    for (let d = 0; d <= DIVS; d++) {
      const x = GUTTER + (d / DIVS) * v.plotW;
      g.beginPath(); g.moveTo(x, top); g.lineTo(x, H); g.stroke();
      if (d % labelEvery === 0) txt(g, fmtT(v.startNs + (d / DIVS) * v.widthNs), x, 9, C.dim, 9, d === 0 ? 'left' : d === DIVS ? 'right' : 'center');
    }
    const trigX = xOf(v, 0);
    if (trigX >= GUTTER && trigX <= W) {
      g.strokeStyle = C.amber; g.setLineDash([2, 3]);
      g.beginPath(); g.moveTo(trigX, top); g.lineTo(trigX, H); g.stroke(); g.setLineDash([]);
      txt(g, 'T', trigX + 3, top + 6, C.amber, 9.5, 'left', MONO, '600');
    }

    const decodeRows = LA.protocol === 'spi' ? { MOSI: LA.decode.MOSI, MISO: LA.decode.MISO } : { SDA: LA.decode.SDA };
    const t0 = v.startNs, t1 = v.startNs + v.widthNs;

    LA.cap.names.slice(0, n).forEach((name, c) => {
      const y0 = top + c * rowH;
      const bub = decodeRows[name] ? Math.min(18, rowH * 0.42) : 0;
      const yHi = y0 + bub + 4, yLo = y0 + rowH - 5;
      g.strokeStyle = '#111a30';
      g.beginPath(); g.moveTo(0, y0 + rowH); g.lineTo(W, y0 + rowH); g.stroke();
      txt(g, name, 8, y0 + rowH / 2, COLORS[c], 11, 'left', MONO, '600');
      g.save(); g.beginPath(); g.rect(GUTTER, y0, v.plotW, rowH); g.clip();
      const s = LA.cap.ch[name];
      let i = idxAt(s, t0);
      let lv = s.e[i].v;
      g.strokeStyle = COLORS[c]; g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(GUTTER, lv ? yHi : yLo);
      for (i = i + 1; i < s.e.length && s.e[i].t <= t1; i++) {
        const x = xOf(v, s.e[i].t);
        g.lineTo(x, lv ? yHi : yLo);
        lv = s.e[i].v;
        g.lineTo(x, lv ? yHi : yLo);
      }
      g.lineTo(GUTTER + v.plotW, lv ? yHi : yLo);
      g.stroke();
      // decoder bubbles above the trace
      if (bub) {
        for (const tk of decodeRows[name]) {
          if (tk.t1 < t0 || tk.t0 > t1) continue;
          const pad = LA.protocol === 'spi' ? SPI_HALF_NS : 0;
          const xa = xOf(v, tk.t0 - pad), xb = xOf(v, tk.t1 + pad);
          const w = Math.max(4, xb - xa);
          const col = tk.ok ? (tk.cls === 'ctl' ? C.violet : tk.cls === 'nack' ? C.amber : C.green) : C.red;
          const by = y0 + 2, bh = bub - 2;
          g.fillStyle = col + '30'; g.strokeStyle = col;
          g.beginPath();
          const k = Math.min(5, w / 3);
          g.moveTo(xa, by + bh / 2); g.lineTo(xa + k, by); g.lineTo(xb - k, by); g.lineTo(xb, by + bh / 2);
          g.lineTo(xb - k, by + bh); g.lineTo(xa + k, by + bh); g.closePath();
          g.fill(); g.stroke();
          let label = tk.text;
          if (!tk.ok && tk.want !== undefined) label += ` ≠ ${hex(tk.want)}`;
          g.save(); g.beginPath(); g.rect(xa, by, w, bh); g.clip();
          txt(g, label, (xa + xb) / 2, by + bh / 2 + 0.5, col, 9.5, 'center', MONO, '600');
          g.restore();
        }
      }
      g.restore();
    });

    // cursors
    const cc = [C.cyan, C.pink];
    LA.cursors.forEach((t, i) => {
      const x = xOf(v, t);
      if (x < GUTTER || x > W) return;
      g.strokeStyle = cc[i]; g.setLineDash([4, 3]);
      g.beginPath(); g.moveTo(x, top); g.lineTo(x, H); g.stroke(); g.setLineDash([]);
      txt(g, i ? 'B' : 'A', x + 3, H - 8, cc[i], 10, 'left', MONO, '600');
    });
    if (LA.cursors.length) {
      const lines = LA.cursors.map((t, i) => `${i ? 'B' : 'A'} = ${fmtT(t)}`);
      if (LA.cursors.length === 2) {
        const dt = Math.abs(LA.cursors[1] - LA.cursors[0]);
        lines.push(`Δt = ${fmtT(dt)}`, `1/Δt = ${fmtF(dt > 0 ? 1e9 / dt : Infinity)}`);
      }
      g.font = `11px ${MONO}`;
      const bw = Math.max(...lines.map((l) => g.measureText(l).width)) + 16;
      const bx = W - bw - 10, by = top + 6, bh = lines.length * 15 + 8;
      g.fillStyle = 'rgba(10,17,32,0.92)'; g.strokeStyle = '#2a3a5e';
      roundRect(g, bx, by, bw, bh, 6); g.fill(); g.stroke();
      lines.forEach((l, i) => txt(g, l, bx + 8, by + 12 + i * 15, i < 2 && i < LA.cursors.length ? cc[i] : C.text, 11));
    }
    LA.dirty = false;
  }

  /* ------------------------------------------------------------------
   * Wiring
   * ------------------------------------------------------------------ */
  function init() {
    build();
    if (!drawer) return;
    capture();
    CF.on('frame', () => { if (LA.open && (LA.dirty || LA.drag)) draw(); });
    CF.on('iface', (id) => {
      if (id === 'spi' && LA.protocol !== 'spi') setProtocol('spi');
      else if (['i2c', 'int', 'smbus'].includes(id) && LA.protocol !== 'i2c') setProtocol('i2c');
    });
    const q = new URLSearchParams(location.search);
    if (q.get('la')) {
      if (q.get('la') === 'i2c') setProtocol('i2c');
      if (q.get('la') === 'mismatch') setMismatch(true);
      toggle(true);
      if (q.get('cursors') === '1') { LA.cursors = LA.protocol === 'spi' ? [SPI_HALF_NS, SPI_HALF_NS * 3] : [0, I2C_PERIOD_NS * 9]; }
    }
  }

  CF.logicAnalyzer = { state: LA, toggle, setProtocol, setMismatch, capture };
  CF.ready(init);   // after the core has booted (all deferred scripts loaded)
})();
