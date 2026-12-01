/*
 * CoreFlow plug-in: embedded / firmware visualizers
 * -------------------------------------------------
 * Registers extra "Protocol & Timing Visualizer" kinds with the core:
 *   adc      SAR ADC: binary-search conversion, acquisition settling, Nyquist/aliasing, ENOB
 *   touch    mutual-capacitance ΔC heatmap, DSP pipeline, palm rejection, frequency hopping
 *   servo    HDD VCM seek: PID step response, PES, write-inhibit window, RV disturbance
 *   ldpc     read channel: read-back samples, LLR histogram, LDPC iterations per sector
 *   ncq      HDD platter with NCQ rotational-position ordering + tag table
 *   onfi     ONFI NAND bus waveforms (CLE/ALE/WE#/RE#/DQ/R/B#) + die interleaving
 *   dmaring  FPGA C2H descriptor ring: HW head vs SW tail, coalescing, overflow
 *   csi2     MIPI CSI-2 packets with virtual channels VC0-VC3, ECC/CRC errors
 *   dmabuf   zero-copy dma-buf sharing vs memcpy between ISP and NPU
 *   canfd    CAN FD frame with bit-rate switch, bit stuffing, error counters
 * Loaded after assets/app.js and before the modules.
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const { clamp, txt, roundRect, wrapLines, hex, fmtSI, gauss, MONO, SANS, TAU } = CF.util;
  const C = CF.C;
  const S = CF.S;
  const calc = CF.calc;
  const { WaveViz, i2cOps, drawHdd } = CF.viz;
  void i2cOps;

  const bg = (g, W, H) => { g.fillStyle = C.bg; g.fillRect(0, 0, W, H); };
  const sep = (g, x, H) => { g.strokeStyle = C.grid; g.beginPath(); g.moveTo(x + 0.5, 8); g.lineTo(x + 0.5, H - 8); g.stroke(); };
  const title = (g, s, x, y = 14) => txt(g, s, x, y, C.text, 11.5, 'left', SANS, '600');
  function kv(g, rows, x, y, w, step = 15) {
    for (const [k, v, c] of rows) {
      txt(g, k, x, y, C.muted, 10.5);
      txt(g, v, x + w, y, c || C.text, 10.5, 'right');
      y += step;
    }
    return y;
  }
  function para(g, s, x, y, w, color = C.dim, size = 10.5) {
    g.font = `${size}px ${SANS}`;
    for (const l of wrapLines(g, s, w)) { txt(g, l, x, y, color, size, 'left', SANS); y += size + 4; }
    return y;
  }

  /* =================================================================
   * 1. SAR ADC
   * ================================================================= */
  class AdcViz {
    constructor() { this.kind = 'adc'; this.t = 0; this.ch = 0; this.vin = 0; this.prev = 0; this.step = 0; this.code = 0; this.trials = []; this.phase = 0; this.newConversion(); }
    newConversion() {
      const a = S.adc;
      this.prev = this.vin;
      this.ch = (this.ch + 1) % a.channels;
      this.vin = a.vref * (0.5 + 0.42 * Math.sin(this.t * 0.9 + this.ch * 1.7));
      // what the sample cap actually holds after t_ACQ (settling error toward previous channel)
      const ad = calc.adc();
      const frac = Math.exp(-a.tacqNs / ad.tauNs);
      this.held = this.vin + (this.prev - this.vin) * frac;
      this.trials = [];
      this.step = 0;
      this.code = 0;
    }
    update(dt) {
      this.t += dt;
      this.phase += dt;
      if (this.phase > 0.07) {
        this.phase = 0;
        const a = S.adc;
        if (this.step < a.bits) {
          const bit = a.bits - 1 - this.step;
          const trial = this.code | (1 << bit);
          const vTrial = (trial / 2 ** a.bits) * a.vref;
          const keep = this.held >= vTrial;
          if (keep) this.code = trial;
          this.trials.push({ bit, vTrial, keep });
          this.step++;
        } else if (this.step < a.bits + 6) this.step++;
        else this.newConversion();
      }
    }
    draw(g, W, H) {
      bg(g, W, H);
      const a = S.adc, ad = calc.adc();
      const cA = W * 0.34, cB = W * 0.67;
      // --- A: SAR binary search
      title(g, `SAR conversion · IN${this.ch} · ${a.bits}-bit`, 10);
      const px = 12, py = 30, pw = cA - 24, ph = H * 0.5;
      g.strokeStyle = C.grid; g.strokeRect(px, py, pw, ph);
      const yv = (v) => py + ph - (v / a.vref) * ph;
      g.strokeStyle = C.pink; g.setLineDash([4, 3]);
      g.beginPath(); g.moveTo(px, yv(this.held)); g.lineTo(px + pw, yv(this.held)); g.stroke(); g.setLineDash([]);
      txt(g, `V_held ${this.held.toFixed(4)} V`, px + pw - 2, yv(this.held) - 7, C.pink, 9.5, 'right');
      const sw = pw / a.bits;
      g.strokeStyle = C.cyan; g.lineWidth = 1.6; g.beginPath();
      this.trials.forEach((tr, i) => {
        const x = px + i * sw;
        if (i) g.lineTo(x, yv(tr.vTrial)); else g.moveTo(x, yv(tr.vTrial));
        g.lineTo(x + sw, yv(tr.vTrial));
      });
      g.stroke(); g.lineWidth = 1;
      this.trials.forEach((tr, i) => txt(g, tr.keep ? '1' : '0', px + i * sw + sw / 2, py + ph + 10, tr.keep ? C.green : C.dim, 9.5, 'center'));
      let ly = py + ph + 28;
      txt(g, `code ${hex(this.code, 4)} = ${((this.code / 2 ** a.bits) * a.vref).toFixed(5)} V`, px, ly, C.cyan, 10.5); ly += 15;
      if (this.step >= a.bits) {
        const errLsb = ((this.code / 2 ** a.bits) * a.vref - this.vin) / (a.vref / 2 ** a.bits);
        txt(g, `true Vin ${this.vin.toFixed(5)} V · error ${errLsb.toFixed(1)} LSB`, px, ly, Math.abs(errLsb) > 1 ? C.red : C.green, 10);
      } else txt(g, `converting… bit ${a.bits - this.step - 1} (${this.step}/${a.bits} decisions)`, px, ly, C.muted, 10);
      ly += 15;
      para(g, 'Each step: the capacitive DAC tries the next bit, the comparator keeps it if V_held ≥ V_DAC. N bits = N comparator decisions (t_CONV).', px, ly, pw);

      // --- B: acquisition settling
      sep(g, cA, H);
      const bx = cA + 12, bw = cB - cA - 24;
      title(g, 'Acquisition: sample-cap settling', bx);
      const sy = 30, sh = H * 0.42;
      g.strokeStyle = C.grid; g.strokeRect(bx, sy, bw, sh);
      const tMax = Math.max(a.tacqNs * 1.25, ad.tauNs * 6, ad.needNs * 1.1);
      const v0 = 0.15, v1 = 0.85;                                // normalized start (prev ch) and target
      const yS = (v) => sy + sh - v * sh;
      g.fillStyle = 'rgba(52,211,153,0.10)';
      g.fillRect(bx + (ad.needNs / tMax) * bw, sy, bw - (ad.needNs / tMax) * bw, sh);
      g.strokeStyle = C.amber; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 80; i++) {
        const t = (i / 80) * tMax;
        const v = v1 + (v0 - v1) * Math.exp(-t / ad.tauNs);
        const x = bx + (t / tMax) * bw;
        if (i) g.lineTo(x, yS(v)); else g.moveTo(x, yS(v));
      }
      g.stroke(); g.lineWidth = 1;
      const xa = bx + (a.tacqNs / tMax) * bw;
      g.strokeStyle = ad.settleErrLsb > 0.5 ? C.red : C.green; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(xa, sy); g.lineTo(xa, sy + sh); g.stroke(); g.setLineDash([]);
      txt(g, 't_ACQ ends (hold)', xa + 3, sy + 10, ad.settleErrLsb > 0.5 ? C.red : C.green, 9.5);
      txt(g, `needed ≥ ${(ad.needNs).toFixed(0)} ns for ½ LSB`, bx + bw - 3, sy + sh - 8, C.green, 9.5, 'right');
      txt(g, `0 → ${tMax.toFixed(0)} ns`, bx, sy + sh + 10, C.dim, 9);
      ly = sy + sh + 26;
      ly = kv(g, [
        ['R_src + R_sw', `${a.rsrcOhm} Ω + 400 Ω`],
        ['C_sample', '40 pF → τ = ' + ad.tauNs.toFixed(0) + ' ns'],
        ['t_ACQ / t_CONV', `${a.tacqNs} ns / ${a.tconvNs} ns`],
        ['Error at hold', `${ad.settleErrLsb < 0.01 ? '< 0.01' : fmtSI(ad.settleErrLsb)} LSB`, ad.settleErrLsb > 0.5 ? C.red : C.green],
      ], bx, ly, bw);
      // channel sequencer timeline
      const ty = Math.min(H - 22, ly + 4), tw = bw;
      const per = a.tacqNs + a.tconvNs;
      const n = Math.min(a.channels, 8);
      for (let i = 0; i < n; i++) {
        const x0 = bx + (i / n) * tw, wA = (a.tacqNs / per) * (tw / n), wC = (a.tconvNs / per) * (tw / n);
        g.fillStyle = C.pink + '55'; g.fillRect(x0, ty, wA - 1, 12);
        g.fillStyle = C.cyan + '55'; g.fillRect(x0 + wA, ty, wC - 1, 12);
        txt(g, `${i}`, x0 + 3, ty + 6, C.text, 8.5);
      }
      txt(g, 'sequencer: ACQ (pink) · CONV (cyan) per channel', bx, ty + 22, C.dim, 9);

      // --- C: Nyquist / aliasing + ENOB
      sep(g, cB, H);
      const cx = cB + 12, cw2 = W - cB - 22;
      title(g, 'Per-channel sampling & aliasing', cx);
      const ny = 30, nh = H * 0.36;
      g.strokeStyle = C.grid; g.strokeRect(cx, ny, cw2, nh);
      const T = 1 / ad.fsOut;
      // show at least 2 input periods (capped at 160 samples) so slow inputs are visible too
      const periods = Math.round(clamp(2 / (a.finHz * T), 24, 160));
      const span = periods * T;
      const ys = (v) => ny + nh / 2 - v * nh * 0.42;
      g.strokeStyle = C.dim; g.beginPath();
      for (let i = 0; i <= 200; i++) {
        const t = (i / 200) * span;
        const x = cx + (i / 200) * cw2;
        const v = Math.sin(TAU * a.finHz * t + this.t);
        if (i) g.lineTo(x, ys(v)); else g.moveTo(x, ys(v));
      }
      g.stroke();
      g.strokeStyle = ad.aliasHz != null ? C.red : C.green; g.lineWidth = 1.5; g.beginPath();
      for (let k = 0; k <= periods; k++) {
        const t = k * T;
        const x = cx + (k / periods) * cw2;
        const v = Math.sin(TAU * a.finHz * t + this.t);
        if (k) g.lineTo(x, ys(v)); else g.moveTo(x, ys(v));
      }
      g.stroke(); g.lineWidth = 1;
      for (let k = 0; k <= periods; k++) {
        const t = k * T, x = cx + (k / periods) * cw2, v = Math.sin(TAU * a.finHz * t + this.t);
        g.fillStyle = ad.aliasHz != null ? C.red : C.green; g.beginPath(); g.arc(x, ys(v), 2.4, 0, TAU); g.fill();
      }
      ly = ny + nh + 16;
      ly = kv(g, [
        ['f_in', `${fmtSI(a.finHz)}Hz`],
        ['f_s per ch (÷OSR)', `${fmtSI(ad.fsOut)}S/s`],
        ['Nyquist', ad.aliasHz != null ? `ALIAS at ${fmtSI(ad.aliasHz)}Hz` : `${fmtSI(ad.nyquist)}Hz ✓`, ad.aliasHz != null ? C.red : C.green],
        ['LSB', `${ad.lsbUv.toFixed(2)} µV (Vref ${a.vref} V)`],
        ['Ideal SNR', `${ad.idealSnr.toFixed(1)} dB`],
        ['SINAD → ENOB', `${ad.sinad.toFixed(1)} dB → ${ad.enob.toFixed(2)} bit`, ad.enob < 12 ? C.red : C.green],
      ], cx, ly, cw2, 14);
      para(g, 'Anti-alias filter before the ADC; oversampling ×4 buys +6 dB (½ bit) only against random noise.', cx, ly + 2, cw2, C.dim, 9.5);
    }
  }
  CF.registerViz('adc', {
    title: 'SAR ADC · Acquisition · Nyquist',
    create: () => new AdcViz(),
    caption: (win) => `SAR ADC internals: binary-search conversion (left), sample-and-hold settling vs source impedance (middle), and per-channel sampling with Nyquist/aliasing and ENOB (right). Settling error is deterministic crosstalk from the previous channel; oversampling cannot remove it. ${win ? 'Windows: the ADC data reaches the PC through usbser.sys (CDC-ACM).' : 'Linux: the same ADC on a SoC would be an IIO device with a triggered buffer.'}`,
    controls(box, ui) {
      ui.num('f_in Hz', () => S.adc.finHz, (v) => { S.adc.finHz = v; }, 1, 500000, 'any');
      ui.num('R_src Ω', () => S.adc.rsrcOhm, (v) => { S.adc.rsrcOhm = v; }, 10, 100000, 'any');
      ui.num('t_ACQ ns', () => S.adc.tacqNs, (v) => { S.adc.tacqNs = v; }, 100, 20000, 10);
      ui.select('OSR', () => S.adc.osr, (v) => { S.adc.osr = +v; }, [[1, '×1'], [4, '×4'], [16, '×16'], [64, '×64']]);
      ui.num('Channels', () => S.adc.channels, (v) => { S.adc.channels = Math.round(v); }, 1, 8, 1);
    },
  });

  /* =================================================================
   * 2. Mutual-capacitance touch matrix
   * ================================================================= */
  const TX = 32, RX = 18;
  class TouchViz {
    constructor() { this.kind = 'touch'; this.t = 0; this.frame = new Float32Array(TX * RX); this.scanRow = 0; this.stats = {}; this.bin = 0; this.binNoise = [0, 0, 0, 0]; this.hopTimer = 0; }
    update(dt) {
      this.t += dt;
      this.scanRow = (this.scanRow + dt * TX * 2.5) % TX;
      const f = this.frame;
      const fingers = [];
      for (let i = 0; i < S.touchFingers; i++) {
        fingers.push({ x: 16 + 11 * Math.cos(this.t * (0.6 + i * 0.17) + i * 2), y: 9 + 6 * Math.sin(this.t * (0.8 + i * 0.11) + i) });
      }
      const palm = S.palmPresent ? { x: 6, y: 13.5, rx: 4.6, ry: 3.2 } : null;
      // frequency bins: bin 0 = 150 kHz (charger hits it)
      for (let b = 0; b < 4; b++) this.binNoise[b] = 2 + (b === 0 && S.chargerNoise ? 40 : 0) + Math.random() * 2;
      this.hopTimer += dt;
      if (S.freqHop && this.hopTimer > 0.5) {
        this.hopTimer = 0;
        this.bin = this.binNoise.indexOf(Math.min(...this.binNoise));
      } else if (!S.freqHop) this.bin = 0;
      const noiseAmp = this.binNoise[this.bin];
      const stripeRx = S.chargerNoise && this.bin === 0 ? [Math.floor(Math.random() * RX), Math.floor(Math.random() * RX)] : [];
      for (let x = 0; x < TX; x++) {
        for (let y = 0; y < RX; y++) {
          let v = gauss() * 1.5;
          for (const fg of fingers) v += 100 * Math.exp(-((x - fg.x) ** 2 + (y - fg.y) ** 2) / 2.2);
          if (palm) v += 70 * Math.exp(-(((x - palm.x) / palm.rx) ** 2 + ((y - palm.y) / palm.ry) ** 2));
          if (stripeRx.includes(y)) v += noiseAmp * (0.6 + Math.random() * 0.8) * (Math.random() < 0.5 ? 1 : 0.4);
          else v += (noiseAmp - 2) * 0.15 * gauss();
          f[x * RX + y] = v;
        }
      }
      this.detect(fingers.length);
    }
    detect() {
      const f = this.frame, thr = 35;
      const seen = new Uint8Array(TX * RX);
      const blobs = [];
      for (let i = 0; i < TX * RX; i++) {
        if (seen[i] || f[i] < thr) continue;
        const stack = [i]; seen[i] = 1;
        let n = 0, sx = 0, sy = 0, sw = 0, peak = 0;
        while (stack.length) {
          const k = stack.pop();
          const x = Math.floor(k / RX), y = k % RX, w = f[k];
          n++; sx += x * w; sy += y * w; sw += w; peak = Math.max(peak, w);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= TX || ny >= RX) continue;
            const kk = nx * RX + ny;
            if (!seen[kk] && f[kk] >= thr) { seen[kk] = 1; stack.push(kk); }
          }
        }
        blobs.push({ n, x: sx / sw, y: sy / sw, peak });
      }
      for (const b of blobs) {
        b.type = b.n >= 22 ? 'palm' : b.peak < 70 && b.n <= 3 ? 'ghost' : 'finger';
      }
      this.blobs = blobs;
      const fingers = blobs.filter((b) => b.type === 'finger').length;
      const palms = blobs.filter((b) => b.type === 'palm').length;
      const ghosts = blobs.filter((b) => b.type === 'ghost').length;
      const reported = fingers + ghosts + (S.palmReject ? 0 : palms * 3);
      this.stats = { blobs: blobs.length, fingers, palms, ghosts, reported };
    }
    draw(g, W, H) {
      bg(g, W, H);
      const L = W * 0.58;
      title(g, `ΔC frame · ${TX} Tx × ${RX} Rx · ${(S.params.packetRateKHz * 1000).toFixed(0)} Hz`, 10);
      const cs = Math.min((L - 24) / TX, (H - 50) / RX);
      const ox = 12, oy = 26;
      for (let x = 0; x < TX; x++) {
        for (let y = 0; y < RX; y++) {
          const v = clamp(this.frame[x * RX + y] / 110, -0.1, 1);
          const r = Math.round(20 + 230 * Math.max(0, v)), gg = Math.round(30 + 120 * Math.max(0, v - 0.5) * 2), b = Math.round(60 + 80 * (1 - v));
          g.fillStyle = `rgb(${r},${gg},${b})`;
          g.fillRect(ox + x * cs, oy + y * cs, cs - 1, cs - 1);
        }
      }
      // Tx scan bar
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.strokeRect(ox + Math.floor(this.scanRow) * cs, oy, cs, RX * cs);
      txt(g, 'Tx drive →', ox, oy + RX * cs + 10, C.dim, 9);
      for (const b of this.blobs || []) {
        const x = ox + (b.x + 0.5) * cs, y = oy + (b.y + 0.5) * cs;
        if (b.type === 'palm') {
          g.strokeStyle = S.palmReject ? C.dim : C.red; g.setLineDash([4, 3]);
          g.beginPath(); g.ellipse(x, y, cs * 5, cs * 3.6, 0, 0, TAU); g.stroke(); g.setLineDash([]);
          txt(g, S.palmReject ? 'PALM (Confidence=0)' : 'PALM → 3 false contacts', x, y - cs * 4, S.palmReject ? C.muted : C.red, 10, 'center', MONO, '600');
        } else {
          g.strokeStyle = b.type === 'ghost' ? C.red : C.cyan; g.lineWidth = 2;
          g.beginPath(); g.arc(x, y, cs * 1.4, 0, TAU); g.stroke(); g.lineWidth = 1;
          if (b.type === 'ghost') txt(g, 'ghost', x + cs * 1.6, y, C.red, 9);
        }
      }
      sep(g, L, H);
      const rx = L + 12, rw = W - L - 22;
      title(g, 'Touch controller DSP pipeline', rx);
      const st = this.stats;
      let ly = 32;
      const stages = [
        ['1 Raw ADC (charge integration)', `${TX * RX} nodes`],
        ['2 Baseline subtraction', 'slow drift / temperature'],
        ['3 IIR + median filter', 'α = 0.25'],
        ['4 Threshold > 35 counts', `${st.blobs ?? 0} blobs`],
        ['5 Blob classify (area/shape)', `${st.fingers ?? 0} finger · ${st.palms ?? 0} palm`],
        ['6 Ghost/noise check', `${st.ghosts ?? 0} ghost`, st.ghosts ? C.red : C.green],
        ['7 Tracking (ID assignment)', `${st.reported ?? 0} contacts`, (st.reported ?? 0) > S.touchFingers ? C.red : C.green],
        ['8 HID report → host', S.touchBus === 'spi' ? 'HID-over-SPI' : 'HID-over-I2C'],
      ];
      ly = kv(g, stages, rx, ly, rw, 15);
      ly += 6;
      txt(g, 'Tx frequency bins (noise score)', rx, ly, C.muted, 10); ly += 10;
      const bw = (rw - 12) / 4;
      ['150k', '200k', '260k', '330k'].forEach((lab, i) => {
        const h = clamp(this.binNoise[i] / 45, 0.05, 1) * 40;
        g.fillStyle = i === this.bin ? (this.binNoise[i] > 10 ? C.red : C.green) : '#2a3a5e';
        g.fillRect(rx + i * (bw + 4), ly + 40 - h, bw, h);
        txt(g, lab, rx + i * (bw + 4) + bw / 2, ly + 50, i === this.bin ? C.text : C.dim, 9, 'center');
      });
      ly += 64;
      txt(g, S.freqHop ? 'hopping: listen frames pick the quietest bin' : 'fixed 150 kHz: charger noise lands in-band', rx, ly, S.freqHop ? C.green : C.amber, 10);
    }
  }
  CF.registerViz('touch', {
    title: 'Mutual-Cap Matrix · DSP',
    create: () => new TouchViz(),
    caption: (win) => `Each Tx line is driven in turn and every Rx line integrates the coupled charge; a finger steals mutual capacitance, so ΔC peaks under it. The DSP subtracts the baseline, filters, thresholds, classifies blobs (finger / palm / ghost) and tracks IDs before sending the HID report. ${win ? 'Windows expects the Confidence usage to flag palms (Windows Precision Touch).' : 'Linux: hid-multitouch maps Confidence → MT_TOOL_PALM so libinput ignores it.'}`,
    controls(box, ui) {
      ui.num('Fingers', () => S.touchFingers, (v) => { S.touchFingers = Math.round(v); }, 0, 5, 1);
      ui.check('Freq hopping', () => S.freqHop, (v) => { S.freqHop = v; });
      ui.check('Palm rejection', () => S.palmReject, (v) => { S.palmReject = v; });
      ui.check('Charger noise', () => S.chargerNoise, (v) => { S.chargerNoise = v; });
      ui.select('Host bus', () => S.touchBus, (v) => { S.touchBus = v; }, [['i2c100', 'I2C 100k'], ['i2c400', 'I2C 400k'], ['i2c1m', 'I2C Fm+ 1M'], ['spi', 'SPI 10M']]);
    },
  });

  /* =================================================================
   * 3. HDD servo: PID seek
   * ================================================================= */
  class ServoViz {
    constructor() {
      this.kind = 'servo'; this.t = 0; this.x = 0; this.v = 0; this.integ = 0; this.target = 0.8; this.from = 0;
      this.hist = []; this.seekT = 0; this.peak = 0; this.lastOS = 0; this.settled = null; this.inhibit = 0; this.writes = 0;
    }
    update(dt) {
      const sv = S.servo;
      const sub = 20, h = dt / sub;
      for (let i = 0; i < sub; i++) {
        this.t += h; this.seekT += h;
        if (this.seekT > 3) {                                    // new seek
          this.lastOS = Math.abs(this.target - this.from) > 1e-6 ? this.peak / Math.abs(this.target - this.from) : 0;
          this.from = this.target;
          this.target = (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.5);
          this.seekT = 0; this.peak = 0; this.settled = null; this.integ = 0;
        }
        const e = this.target - this.x;
        this.integ = clamp(this.integ + e * h, -2, 2);
        let u = sv.kp * e + sv.ki * this.integ - sv.kd * this.v;  // derivative on measurement
        u = clamp(u, -80, 80);                                     // VCM current limit
        const d = S.rvDisturb ? (S.rvFeedForward ? 0.1 : 1) * 14 * Math.sin(TAU * 1.7 * this.t) : 0;
        this.v += (u + d) * h;
        this.x += this.v * h;
        const dir = Math.sign(this.target - this.from) || 1;
        this.peak = Math.max(this.peak, (this.x - this.target) * dir);
        const inWin = Math.abs(e) < 0.03;
        if (inWin && this.settled == null && this.seekT > 0.05) this.settled = this.seekT;
        if (this.seekT > 1) { this.writes++; if (!inWin) this.inhibit++; }
      }
      this.hist.push({ t: this.t, x: this.x, tg: this.target, e: this.target - this.x });
      while (this.hist.length && this.hist[0].t < this.t - 6) this.hist.shift();
    }
    draw(g, W, H) {
      bg(g, W, H);
      const L = W * 0.64;
      title(g, 'VCM seek: position vs target (PID)', 10);
      const px = 12, py = 26, pw = L - 24, ph = H * 0.5;
      g.strokeStyle = C.grid; g.strokeRect(px, py, pw, ph);
      const t0 = this.t - 6;
      const X = (t) => px + ((t - t0) / 6) * pw;
      const Y = (v) => py + ph / 2 - v * ph * 0.42;
      // write window around target
      g.fillStyle = 'rgba(52,211,153,0.12)';
      for (let i = 1; i < this.hist.length; i++) {
        const a = this.hist[i - 1], b = this.hist[i];
        g.fillRect(X(a.t), Y(b.tg + 0.03), X(b.t) - X(a.t) + 0.5, Y(b.tg - 0.03) - Y(b.tg + 0.03));
      }
      g.strokeStyle = C.dim; g.setLineDash([4, 3]); g.beginPath();
      this.hist.forEach((p, i) => (i ? g.lineTo(X(p.t), Y(p.tg)) : g.moveTo(X(p.t), Y(p.tg)))); g.stroke(); g.setLineDash([]);
      g.strokeStyle = C.green; g.lineWidth = 1.7; g.beginPath();
      this.hist.forEach((p, i) => (i ? g.lineTo(X(p.t), Y(p.x)) : g.moveTo(X(p.t), Y(p.x)))); g.stroke(); g.lineWidth = 1;
      txt(g, 'target (dashed) · head (green) · write window ±3%', px + 4, py + 10, C.dim, 9.5);
      // PES
      const ey = py + ph + 14, eh = H - ey - 30;
      g.strokeStyle = C.grid; g.strokeRect(px, ey, pw, eh);
      const lim = 0.03;
      const YE = (e) => ey + eh / 2 - clamp(e / 0.4, -1, 1) * eh * 0.45;
      g.strokeStyle = C.red; g.setLineDash([2, 3]);
      [lim, -lim].forEach((l) => { g.beginPath(); g.moveTo(px, YE(l)); g.lineTo(px + pw, YE(l)); g.stroke(); });
      g.setLineDash([]);
      g.strokeStyle = C.amber; g.beginPath();
      this.hist.forEach((p, i) => (i ? g.lineTo(X(p.t), YE(p.e)) : g.moveTo(X(p.t), YE(p.e)))); g.stroke();
      txt(g, 'PES (position error) · red = off-track write-inhibit limit', px + 4, ey + 9, C.dim, 9.5);
      txt(g, 'time ▸ (1 s sim ≈ 2 ms real)', px + pw, H - 12, C.dim, 9, 'right');
      sep(g, L, H);
      const rx = L + 12, rw = W - L - 22;
      const sc = calc.servo();
      title(g, 'Servo loop (Cortex-R ISR per wedge)', rx);
      let ly = kv(g, [
        ['Kp / Ki / Kd', `${S.servo.kp} / ${S.servo.ki} / ${S.servo.kd}`],
        ['ω_n = √Kp', sc.wn.toFixed(2)],
        ['ζ = Kd / (2√Kp)', sc.zeta.toFixed(2), sc.zeta < 0.5 ? C.red : C.green],
        ['Overshoot (theory)', `${(sc.overshoot * 100).toFixed(1)}%`, sc.overshoot > 0.1 ? C.red : C.green],
        ['Overshoot (last seek)', `${(this.lastOS * 100).toFixed(1)}%`, this.lastOS > 0.1 ? C.red : C.green],
        ['Settle into window', this.settled != null ? `${(this.settled * 2).toFixed(2)} ms` : '…'],
        ['Write inhibit', `${this.writes ? ((this.inhibit / this.writes) * 100).toFixed(1) : 0}% of samples`, this.inhibit / Math.max(1, this.writes) > 0.02 ? C.red : C.green],
        ['RV disturbance', S.rvDisturb ? (S.rvFeedForward ? 'feed-forward ON' : 'UNCOMPENSATED') : 'none', S.rvDisturb && !S.rvFeedForward ? C.red : C.green],
      ], rx, 34, rw);
      para(g, 'Real drives switch from a velocity-profile seek controller to a track-follow PID near the target, and add notch filters for arm resonances.', rx, ly + 4, rw, C.dim, 10);
    }
  }
  CF.registerViz('servo', {
    title: 'HDD Servo · PID Seek',
    create: () => new ServoViz(),
    caption: (win) => `The VCM is close to a double integrator (current → acceleration). PID gains set natural frequency (√Kp) and damping (Kd / 2√Kp): too little damping overshoots and rings, so the head stays outside the write window and writes are retried a revolution later. ${win ? 'Host side: storahci/SAS miniport just sees slower completions.' : 'Host side: libata/sd just sees slower completions and SMART seek-error counters rise.'}`,
    controls(box, ui) {
      ui.num('Kp', () => S.servo.kp, (v) => { S.servo.kp = v; }, 1, 400, 1);
      ui.num('Ki', () => S.servo.ki, (v) => { S.servo.ki = v; }, 0, 50, 1);
      ui.num('Kd', () => S.servo.kd, (v) => { S.servo.kd = v; }, 0, 60, 0.5);
      ui.check('RV disturbance', () => S.rvDisturb, (v) => { S.rvDisturb = v; });
      ui.check('RV feed-forward', () => S.rvFeedForward, (v) => { S.rvFeedForward = v; });
    },
  });

  /* =================================================================
   * 4. Read channel + LDPC
   * ================================================================= */
  class LdpcViz {
    constructor() { this.kind = 'ldpc'; this.t = 0; this.bits = []; this.off = 0; this.sectors = []; this.secT = 0; this.lba = 0x1a2b00; }
    update(dt) {
      this.t += dt;
      this.off += dt * 30;
      while (this.off >= 1) { this.off -= 1; this.bits.shift(); }
      while (this.bits.length < 70) this.bits.push(Math.random() < 0.5 ? 1 : -1);
      this.secT += dt;
      if (this.secT > 0.45) {
        this.secT = 0;
        const ld = calc.ldpc();
        const iters = ld.ok ? clamp(Math.round(ld.iters + gauss()), 1, 20) : 20;
        const curve = [];
        let w = Math.round(30 + ld.rawBer * 4000);
        for (let i = 0; i < iters; i++) { curve.push(w); w = ld.ok ? Math.round(w * (0.45 + Math.random() * 0.2)) : Math.max(4, Math.round(w * 0.92)); }
        if (ld.ok) curve.push(0);
        this.sectors.push({ lba: this.lba++, curve, ok: ld.ok });
        if (this.sectors.length > 8) this.sectors.shift();
      }
    }
    draw(g, W, H) {
      bg(g, W, H);
      const ld = calc.ldpc();
      const sigma = 1 / (10 ** (ld.snr / 20) / 2.2) * 0.7;
      const cA = W * 0.36, cB = W * 0.62;
      title(g, 'Read-back samples (PRML)', 10);
      const py = 28, ph = H * 0.42, pw = cA - 24, px = 12;
      g.strokeStyle = C.grid; g.strokeRect(px, py, pw, ph);
      const Y = (v) => py + ph / 2 - v * ph * 0.3;
      g.strokeStyle = C.dim; g.beginPath(); g.moveTo(px, Y(0)); g.lineTo(px + pw, Y(0)); g.stroke();
      const n = this.bits.length;
      let errs = 0;
      g.strokeStyle = C.cyan; g.beginPath();
      const samples = this.bits.map((b, i) => {
        const prev = this.bits[i - 1] || b;
        const v = 0.7 * b + 0.3 * prev + gauss() * sigma;           // partial response + noise
        const x = px + ((i - this.off) / n) * pw;
        if (i) g.lineTo(x, Y(v)); else g.moveTo(x, Y(v));
        return { x, v, b };
      });
      g.stroke();
      samples.forEach((s) => {
        const wrong = Math.sign(s.v) !== s.b;
        if (wrong) errs++;
        g.fillStyle = wrong ? C.red : C.green;
        g.beginPath(); g.arc(s.x, Y(s.v), wrong ? 3 : 1.8, 0, TAU); g.fill();
      });
      let ly = py + ph + 16;
      ly = kv(g, [
        ['Channel SNR', `${ld.snr.toFixed(1)} dB${S.rw.weakHead ? ' (weak head −4 dB)' : ''}`, S.rw.weakHead ? C.amber : C.text],
        ['Raw BER (hard slicer)', ld.rawBer.toExponential(2), ld.ok ? C.green : C.red],
        ['Decoder limit', `${ld.limit} (${S.rw.softLdpc ? 'soft LLR' : 'hard'})`],
        ['Red dots in window', String(errs)],
      ], px, ly, pw);
      // LLR histogram
      sep(g, cA, H);
      const hx = cA + 12, hw = cB - cA - 24;
      title(g, 'LLR distribution', hx);
      const hy = 28, hh = H * 0.5;
      g.strokeStyle = C.grid; g.strokeRect(hx, hy, hw, hh);
      const mu = 1, s = Math.max(0.15, sigma);
      const gaussPdf = (x, m) => Math.exp(-((x - m) ** 2) / (2 * s * s));
      [[-mu, C.blue], [mu, C.green]].forEach(([m, col]) => {
        g.strokeStyle = col; g.fillStyle = col + '33'; g.beginPath();
        for (let i = 0; i <= 80; i++) {
          const xv = -3 + (i / 80) * 6;
          const x = hx + (i / 80) * hw, y = hy + hh - gaussPdf(xv, m) * hh * 0.9;
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.lineTo(hx + hw, hy + hh); g.lineTo(hx, hy + hh); g.closePath(); g.fill(); g.stroke();
      });
      g.strokeStyle = C.red; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(hx + hw / 2, hy); g.lineTo(hx + hw / 2, hy + hh); g.stroke(); g.setLineDash([]);
      txt(g, 'bit 0', hx + hw * 0.25, hy + 10, C.blue, 9.5, 'center');
      txt(g, 'bit 1', hx + hw * 0.75, hy + 10, C.green, 9.5, 'center');
      para(g, S.rw.softLdpc ? 'Soft decoding uses HOW CONFIDENT each bit is (distance from 0); overlapping tails can still be corrected.' : 'Hard decoding only keeps the sign: every sample in the overlap is just an error.', hx, hy + hh + 16, hw, C.dim, 10);
      // decoder iterations per sector
      sep(g, cB, H);
      const dx = cB + 12, dw = W - cB - 22;
      title(g, 'LDPC min-sum: syndrome weight / iteration', dx);
      const rowH = Math.min(30, (H - 40) / 8);
      this.sectors.forEach((sec, i) => {
        const y = 30 + i * rowH;
        txt(g, `LBA ${hex(sec.lba, 6)}`, dx, y + rowH / 2, C.muted, 9.5);
        const bx = dx + 92, bw = dw - 150;
        const maxW = Math.max(...sec.curve, 1);
        sec.curve.forEach((wgt, k) => {
          const x = bx + (k / 20) * bw;
          const hgt = (wgt / maxW) * (rowH - 6);
          g.fillStyle = sec.ok ? (wgt === 0 ? C.green : C.cyan) : C.red;
          g.fillRect(x, y + rowH - 3 - hgt, bw / 22, hgt + 1);
        });
        txt(g, sec.ok ? `OK · ${sec.curve.length - 1} it` : 'FAIL → retry', dx + dw, y + rowH / 2, sec.ok ? C.green : C.red, 9.5, 'right');
      });
    }
  }
  CF.registerViz('ldpc', {
    title: 'Read Channel · LDPC',
    create: () => new LdpcViz(),
    caption: (win) => `The head's analog read-back is equalized to a partial-response target and sampled; a detector produces per-bit log-likelihood ratios (LLRs) and an iterative LDPC decoder drives the syndrome to zero. When the raw BER exceeds the decoder limit the sector fails and firmware retries with shifted thresholds on the next revolution. ${win ? 'Host-visible symptom: Windows event log "disk … has a bad block" / SMART pending sectors.' : 'Host-visible symptom: "Unrecovered read error" in dmesg and SMART Current_Pending_Sector.'}`,
    controls(box, ui) {
      ui.num('SNR dB', () => S.rw.snrDb, (v) => { S.rw.snrDb = v; }, 6, 22, 0.5);
      ui.check('Soft-decision LDPC', () => S.rw.softLdpc, (v) => { S.rw.softLdpc = v; });
      ui.check('Weak head', () => S.rw.weakHead, (v) => { S.rw.weakHead = v; });
    },
  });

  /* =================================================================
   * 5. HDD NCQ (platter + tag table)
   * ================================================================= */
  class NcqViz {
    constructor() { this.kind = 'ncq'; }
    update() {}
    draw(g, W, H) {
      bg(g, W, H);
      const L = W * 0.55;
      drawHdd(g, { x: 12, y: 6, w: L - 24, h: H - 12 });
      sep(g, L, H);
      const rx = L + 12, rw = W - L - 22;
      const H0 = CF.HDD;
      title(g, `NCQ tag table (${H0.reqs.length} outstanding)`, rx);
      // predicted service order
      const order = S.ncq ? [...H0.reqs].map((r) => {
        const seekT = Math.abs(r.track - H0.head) / 0.9;
        const arr = (r.angle + H0.rot + H0.omega * seekT) % TAU;
        return { r, cost: seekT + ((TAU - arr) % TAU) / H0.omega };
      }).sort((a, b) => a.cost - b.cost).map((o) => o.r) : [...H0.reqs];
      txt(g, 'tag   track   angle   order', rx, 32, C.dim, 10);
      order.slice(0, Math.floor((H - 90) / 14)).forEach((r, i) => {
        const y = 46 + i * 14;
        const isT = r === H0.target;
        txt(g, `${String(r.tag).padStart(3)}   ${(r.track * 1000).toFixed(0).padStart(5)}   ${((r.angle * 180) / Math.PI).toFixed(0).padStart(5)}°   ${i + 1}`, rx, y, isT ? C.amber : C.text, 10);
      });
      para(g, S.ncq ? 'RPO: cost = seek time + rotational wait; the drive serves the cheapest tag next and reports completions via Set Device Bits FIS.' : 'FIFO: tags are served in arrival order, so most of each revolution is wasted waiting.', rx, H - 40, rw, S.ncq ? C.dim : C.amber, 10);
    }
  }
  CF.registerViz('ncq', {
    title: 'NCQ · Rotational Position Ordering',
    create: () => new NcqViz(),
    caption: (win) => `Native Command Queuing lets the drive pick the next tag by rotational position. ${win ? 'Windows: storahci exposes 32 command slots per port; Storport keeps them full.' : 'Linux: /sys/block/sdX/device/queue_depth sets how many tags libata keeps outstanding.'}`,
    controls(box, ui) { ui.check('NCQ', () => S.ncq, (v) => { S.ncq = v; }); },
  });

  /* =================================================================
   * 6. ONFI NAND bus
   * ================================================================= */
  function onfiConfig() {
    return {
      kind: 'onfi', channels: ['CE#', 'CLE', 'ALE', 'WE#', 'RE#', 'DQ', 'R/B#'],
      colors: [C.pink, C.amber, C.violet, C.cyan, C.green, C.text, C.red],
      slotW: 5, speed: 60, sideFrac: 0.3,
      gen(v) {
        const st = v.st;
        if (!st.init) Object.assign(st, { init: true, n: 0, dq: 0 });
        st.n++;
        // [CE, CLE, ALE, WE, RE, DQ, RB]
        const P = (ce, cle, ale, we, re, rb = 1) => { st.dq ^= 1; v.push([ce, cle, ale, we, re, (we === 0 || re === 0) ? st.dq : 1, rb]); };
        const cycle = (cle, ale, byte, text, col) => {
          const s = v.end;
          P(0, cle, ale, 0, 1); P(0, cle, ale, 1, 1);
          v.label(s, 2, text ?? hex(byte), col);
        };
        const op = st.n % 4 === 3 ? (CF.NAND.gcRuns % 2 ? 'erase' : 'prog') : 'read';
        for (let i = 0; i < 3; i++) P(1, 0, 0, 1, 1);
        const row = (st.n * 37) & 0xffff;
        if (op === 'read') {
          cycle(1, 0, 0x00, '00h', C.amber);
          ['C1', 'C2', 'R1', 'R2', 'R3'].forEach((a) => cycle(0, 1, 0, a, C.violet));
          cycle(1, 0, 0x30, '30h', C.amber);
          const s = v.end; for (let i = 0; i < 14; i++) v.push([0, 0, 0, 1, 1, 1, 0]); v.label(s, 14, 'tR ≈ 50 µs (busy)', C.red);
          const d = v.end; for (let i = 0; i < 12; i++) { P(0, 0, 0, 1, i % 2); } v.label(d, 12, `data out (page ${hex(row, 4)})`, C.green);
        } else if (op === 'prog') {
          cycle(1, 0, 0x80, '80h', C.amber);
          ['C1', 'C2', 'R1', 'R2', 'R3'].forEach((a) => cycle(0, 1, 0, a, C.violet));
          const d = v.end; for (let i = 0; i < 12; i++) { P(0, 0, 0, i % 2, 1); } v.label(d, 12, 'data in 16 KiB', C.cyan);
          cycle(1, 0, 0x10, '10h', C.amber);
          const s = v.end; for (let i = 0; i < 22; i++) v.push([0, 0, 0, 1, 1, 1, 0]); v.label(s, 22, 'tPROG ≈ 600 µs', C.red);
        } else {
          cycle(1, 0, 0x60, '60h', C.amber);
          ['R1', 'R2', 'R3'].forEach((a) => cycle(0, 1, 0, a, C.violet));
          cycle(1, 0, 0xd0, 'D0h', C.amber);
          const s = v.end; for (let i = 0; i < 30; i++) v.push([0, 0, 0, 1, 1, 1, 0]); v.label(s, 30, 'tBERS ≈ 3 ms (GC block erase)', C.red);
        }
        cycle(1, 0, 0x70, '70h', C.amber);
        const ss = v.end; P(0, 0, 0, 1, 0); P(0, 0, 0, 1, 1); v.label(ss, 2, 'SR', C.green);
        for (let i = 0; i < 3; i++) P(1, 0, 0, 1, 1);
      },
      side(g, x, y, w, h) {
        title(g, 'Die interleaving (4 ch × 4 die)', x, y + 6);
        const t = performance.now() / 1000;
        const cs = Math.min((w - 40) / 4, 26);
        const states = [['idle', '#16203a'], ['tR', C.green], ['tPROG', C.cyan], ['tBERS', C.red]];
        for (let c = 0; c < 4; c++) {
          txt(g, `CH${c}`, x, y + 32 + c * (cs + 4), C.muted, 9.5);
          for (let d = 0; d < 4; d++) {
            const ph = (t * (1.3 + c * 0.2) + d * 0.7 + c) % 4;
            const sIdx = ph < 1.6 ? 1 : ph < 2.6 ? 2 : ph < 3.0 && (CF.NAND.gcRuns + d) % 3 === 0 ? 3 : 0;
            g.fillStyle = states[sIdx][1];
            g.fillRect(x + 34 + d * (cs + 4), y + 22 + c * (cs + 4), cs, cs);
          }
        }
        let ly = y + 30 + 4 * (cs + 4);
        states.forEach(([n, col], i) => { g.fillStyle = col; g.fillRect(x + i * 58, ly - 4, 8, 8); txt(g, n, x + i * 58 + 11, ly, C.dim, 9); });
        ly += 16;
        para(g, 'While one die is busy (R/B# low) the controller issues commands to other dies on the same channel; 16 dies in parallel hide tPROG. ONFI 5.x NV-DDR3 runs up to 2400 MT/s per channel.', x, ly, w - 4, C.dim, 10);
      },
    };
  }
  CF.registerViz('onfi', {
    title: 'ONFI NAND Bus',
    create: () => new WaveViz(onfiConfig()),
    caption: (win) => `ONFI command protocol on one channel: command cycles latch with CLE + WE#, address cycles with ALE + WE#, data out is clocked by RE# (DQS in DDR modes), and R/B# goes low while the die is busy (tR / tPROG / tBERS). Status Read 70h checks pass/fail. ${win ? 'All of this is inside the SSD firmware: Windows only sees NVMe.' : 'All of this is inside the SSD firmware: Linux only sees NVMe (or raw NAND via MTD on embedded boards).'}`,
  });

  /* =================================================================
   * 7. FPGA C2H descriptor ring
   * ================================================================= */
  class RingViz {
    constructor() { this.kind = 'dmaring'; this.head = 0; this.tail = 0; this.vt = 0; this.stall = 0; this.drops = 0; this.flash = 0; this.pending = 0; this.irqs = 0; this.acc = 0; }
    update(dt) {
      const r = S.ring, rc = calc.ring();
      const vScale = 0.004;                                     // 1 s real = 4 ms of stream
      const vdt = dt * vScale;
      this.vt += vdt;
      this.flash = Math.max(0, this.flash - dt * 2);
      this.acc += rc.descRate * vdt;
      const produce = Math.floor(this.acc);
      this.acc -= produce;
      for (let i = 0; i < produce; i++) {
        if (this.head - this.tail >= r.size) { this.drops++; this.flash = 1; this.tail++; }  // HW overwrote an unconsumed descriptor
        this.head++;
        this.pending++;
      }
      // consumer: interrupts every `coalesce` descriptors; OS jitter stalls it now and then
      if (this.stall > 0) { this.stall -= vdt; return; }
      if (r.mode === 'irq' && Math.random() < dt * 1.2) this.stall = rc.jitterS;
      if (r.mode === 'poll' || this.pending >= r.coalesce) {
        if (r.mode === 'irq') this.irqs++;
        const take = r.mode === 'poll' ? this.head - this.tail : this.pending;
        this.tail = Math.min(this.head, this.tail + take);
        this.pending = 0;
      }
    }
    draw(g, W, H) {
      bg(g, W, H);
      const r = S.ring, rc = calc.ring();
      const L = W * 0.5;
      title(g, `C2H descriptor ring · ${r.size} entries`, 10);
      const cx = L / 2, cy = H / 2 + 8, R = Math.min(L * 0.36, H * 0.38);
      const segs = Math.min(r.size, 64), per = r.size / segs;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU - Math.PI / 2, a1 = ((i + 1) / segs) * TAU - Math.PI / 2;
        const idx = i * per;
        const used = ((idx - (this.tail % r.size) + r.size) % r.size) < (this.head - this.tail);
        g.strokeStyle = this.flash > 0 && used ? C.red : used ? C.green : '#22304f';
        g.lineWidth = 14;
        g.beginPath(); g.arc(cx, cy, R, a0 + 0.01, a1 - 0.01); g.stroke();
      }
      g.lineWidth = 1;
      const ptr = (p, col, label, rOff) => {
        const a = ((p % r.size) / r.size) * TAU - Math.PI / 2;
        g.strokeStyle = col; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R + rOff), cy + Math.sin(a) * (R + rOff)); g.stroke(); g.lineWidth = 1;
        txt(g, label, cx + Math.cos(a) * (R + rOff + 10), cy + Math.sin(a) * (R + rOff + 10), col, 10, 'center', MONO, '600');
      };
      ptr(this.head, C.amber, 'HW head', 18);
      ptr(this.tail, C.cyan, 'SW tail', 6);
      txt(g, `${this.head - this.tail} / ${r.size}`, cx, cy - 6, C.text, 14, 'center', MONO, '700');
      txt(g, 'filled', cx, cy + 12, C.dim, 10, 'center');
      if (this.stall > 0) txt(g, 'consumer stalled (OS jitter)', cx, cy + R + 30, C.amber, 10, 'center');
      sep(g, L, H);
      const rx = L + 12, rw = W - L - 22;
      title(g, 'Descriptor (64 B, in host DRAM)', rx);
      let ly = kv(g, [['src', 'FPGA stream (AXI-S)'], ['dst', 'IOVA of 64 KiB buffer'], ['len / ctrl', '65536 · EOP · IRQ-on-N'], ['next', 'IOVA of next descriptor']], rx, 32, rw, 14);
      ly += 6;
      ly = kv(g, [
        ['Stream', `${(rc.streamBps / 1e9).toFixed(1)} GB/s → ${fmtSI(rc.descRate)} desc/s`],
        ['Worst consumer delay', `${(rc.jitterS * 1000).toFixed(2)} ms (${r.mode === 'poll' ? 'pinned poll thread' : 'IRQ + scheduling'})`],
        ['Slots needed', `≥ ${rc.needSlots}`, r.size >= rc.needSlots ? C.green : C.red],
        ['Interrupts', r.mode === 'poll' ? '0 (polling)' : `${fmtSI(rc.irqRate)}/s (1 per ${r.coalesce})`],
        ['Overwrites (sim)', String(this.drops), this.drops ? C.red : C.green],
        ['Model drop rate', `${(rc.dropRate * 100).toFixed(1)}%`, rc.dropRate ? C.red : C.green],
      ], rx, ly, rw, 15);
      para(g, 'Ring must cover rate × worst-case latency; coalescing trades a little latency for far fewer interrupts.', rx, ly + 4, rw, C.dim, 10);
    }
  }
  CF.registerViz('dmaring', {
    title: 'FPGA C2H DMA Descriptor Ring',
    create: () => new RingViz(),
    caption: (win) => `Card-to-host streaming: the FPGA's DMA engine fills buffers described by a ring of descriptors and advances its head; the driver consumes them and advances the tail. If the consumer is late by more than (ring size ÷ descriptor rate) the hardware laps the tail and data is lost. ${win ? 'Windows: KMDF common buffer for the ring + WdfInterrupt with a DPC, or a high-priority polling thread.' : 'Linux: dma_alloc_coherent() ring, MSI-X with NAPI-style moderation, or a pinned polling thread (isolcpus).'}`,
    controls(box, ui) {
      ui.num('Ring size', () => S.ring.size, (v) => { S.ring.size = Math.round(v); }, 8, 4096, 8);
      ui.num('IRQ coalesce', () => S.ring.coalesce, (v) => { S.ring.coalesce = Math.round(v); }, 1, 256, 1);
      ui.select('Consumer', () => S.ring.mode, (v) => { S.ring.mode = v; }, [['irq', 'IRQ + DPC/softirq'], ['poll', 'pinned polling thread']]);
    },
  });

  /* =================================================================
   * 8. MIPI CSI-2 virtual channels
   * ================================================================= */
  class Csi2Viz {
    constructor() { this.kind = 'csi2'; this.pk = []; this.endX = 0; this.pos = 0; this.n = 0; this.line = 0; this.frames = [0, 0, 0, 0]; this.crc = [0, 0, 0, 0]; }
    gen() {
      const vc = this.n % 4;
      const push = (label, color, w, kind) => { this.pk.push({ x: this.endX, w: w * 9, label, color, vc, kind }); this.endX += w * 9 + 3; };
      if (this.line % 12 === 0) push(`FS VC${vc}`, C.violet, 4, 'short');
      push(`LS`, C.dim, 2, 'short');
      const e = calc.edge();
      const bad = vc === 2 && Math.random() < e.crcRate * 8;
      push(`PH VC${vc} DT 2Ch WC 2880 ECC`, [C.pink, C.amber, C.green, C.cyan][vc], 10, 'hdr');
      push(bad ? 'payload · CRC ✗' : 'payload RAW12 · CRC ✓', bad ? C.red : [C.pink, C.amber, C.green, C.cyan][vc], 12, 'pay');
      if (bad) this.crc[vc]++;
      push('LE', C.dim, 2, 'short');
      if (this.line % 12 === 11) { push(`FE VC${vc}`, C.violet, 4, 'short'); this.frames[vc]++; }
      this.n++;
      if (vc === 3) this.line++;
    }
    update(dt, W) {
      this.pos += dt * 140;
      while (this.endX < this.pos + W * 0.66 + 100) this.gen();
      this.pk = this.pk.filter((p) => p.x + p.w > this.pos - 50);
    }
    draw(g, W, H) {
      bg(g, W, H);
      const L = W * 0.64;
      const e = calc.edge();
      title(g, 'CSI-2 packet stream (4-lane D-PHY, interleaved VCs)', 10);
      const lanes = 4, ly0 = 40, lh = 22;
      g.save(); g.beginPath(); g.rect(10, 0, L - 20, H); g.clip();
      for (const p of this.pk) {
        const x = 10 + p.x - this.pos;
        const row = p.kind === 'short' ? 0 : 1 + (p.vc % 3);
        const y = ly0 + row * (lh + 6);
        g.fillStyle = p.color + '33'; g.strokeStyle = p.color;
        roundRect(g, x, y, p.w, lh, 4); g.fill(); g.stroke();
        g.save(); g.beginPath(); g.rect(x, y, p.w, lh); g.clip();
        txt(g, p.label, x + p.w / 2, y + lh / 2, p.color, 9, 'center');
        g.restore();
      }
      g.restore();
      txt(g, 'short pkts (FS/FE/LS/LE)', 12, ly0 - 8, C.dim, 9);
      // lane striping illustration
      const sy = ly0 + 4 * (lh + 6) + 16;
      title(g, 'Lane distribution (byte striping)', 10, sy);
      for (let l = 0; l < lanes; l++) {
        txt(g, `D${l}`, 12, sy + 20 + l * 16, C.muted, 9.5);
        for (let b = 0; b < 12; b++) {
          const idx = b * lanes + l;
          const skewBad = l === 3 && S.csiSiFault && !S.csiDeskew;
          g.fillStyle = skewBad ? C.red + '66' : '#16203a';
          g.strokeStyle = skewBad ? C.red : '#2a3a5e';
          const x = 34 + b * 34 + (skewBad ? 9 : 0);
          g.fillRect(x, sy + 13 + l * 16, 30, 13); g.strokeRect(x, sy + 13 + l * 16, 30, 13);
          txt(g, `B${idx}`, x + 15, sy + 20 + l * 16, C.text, 8.5, 'center');
        }
      }
      if (S.csiSiFault && !S.csiDeskew) txt(g, 'lane D3 skewed → wrong bytes → payload CRC fails', 34, sy + 20 + 4 * 16 + 4, C.red, 10);
      sep(g, L, H);
      const rx = L + 12, rw = W - L - 22;
      title(g, 'Per virtual channel', rx);
      let y = 34;
      txt(g, 'VC  cam  frames  CRC err', rx, y, C.dim, 10); y += 14;
      for (let vc = 0; vc < 4; vc++) {
        txt(g, ` ${vc}   CAM${vc}  ${String(this.frames[vc]).padStart(5)}  ${String(this.crc[vc]).padStart(6)}`, rx, y, this.crc[vc] && vc === 2 && e.crcRate ? C.red : C.text, 10); y += 14;
      }
      y += 6;
      y = kv(g, [
        ['Data type', 'RAW12 (0x2C) · 1920 px'],
        ['Line bytes / WC', `${e.lineBytes} B`],
        ['Link load', `${e.csiGbps.toFixed(2)} / ${e.csiCapGbps} Gbps`, e.csiGbps > e.csiCapGbps ? C.red : C.green],
        ['Frame rate', `${e.fps.toFixed(1)} fps per camera`],
        ['Deskew', S.csiDeskew ? 'calibrated' : 'NOT run', S.csiDeskew ? C.green : C.amber],
        ['Frame drops', `${(e.frameDrop * 100).toFixed(0)}%`, e.frameDrop ? C.red : C.green],
      ], rx, y, rw, 15);
      para(g, 'Packet header: Data Identifier (VC + DT), Word Count, ECC (corrects 1 bit). Payload ends with a CRC-16.', rx, y + 4, rw, C.dim, 9.5);
    }
  }
  CF.registerViz('csi2', {
    title: 'MIPI CSI-2 · Virtual Channels',
    create: () => new Csi2Viz(),
    caption: (win) => `Four cameras share one 4-lane CSI-2 link: the deserializer tags each camera's packets with a virtual channel (VC0–VC3). Frames are bracketed by FS/FE short packets; each line is a long packet (header + RAW12 payload + CRC) striped byte-by-byte across the data lanes. ${win ? 'Windows: one KS/AVStream pin per virtual channel through the camera driver.' : 'Linux: media-ctl routes each VC to its own video node (V4L2 streams / routing API).'}`,
    controls(box, ui) {
      ui.check('D-PHY deskew', () => S.csiDeskew, (v) => { S.csiDeskew = v; });
      ui.check('Long FPC (lane skew)', () => S.csiSiFault, (v) => { S.csiSiFault = v; });
    },
  });

  /* =================================================================
   * 9. dma-buf zero-copy
   * ================================================================= */
  class DmaBufViz {
    constructor() { this.kind = 'dmabuf'; this.t = 0; this.frame = 0; }
    update(dt) { this.t += dt; this.frame = Math.floor(this.t * 2); }
    draw(g, W, H) {
      bg(g, W, H);
      const e = calc.edge();
      const L = W * 0.64;
      const zc = S.zeroCopy;
      title(g, zc ? 'Zero-copy: ISP and NPU share the same dma-buf' : 'memcpy path: CPU copies every frame', 10);
      const n = S.params.queueDepth;
      const box = (x, y, w, h, t1, t2, col) => {
        g.fillStyle = C.box; g.strokeStyle = col || C.boxLine;
        roundRect(g, x, y, w, h, 6); g.fill(); g.stroke();
        txt(g, t1, x + w / 2, y + 14, C.text, 10.5, 'center', SANS, '600');
        if (t2) txt(g, t2, x + w / 2, y + 28, C.muted, 9, 'center');
      };
      box(16, 40, 110, 38, 'ISP', 'writes frame N');
      box(L - 126, 40, 110, 38, 'NPU', 'reads frame N-1');
      if (!zc) box(L / 2 - 55, H - 70, 110, 38, 'CPU memcpy', `${(e.lineBytes * 1536 * 4 / 1e6).toFixed(1)} MB per set`, C.red);
      // buffer pool
      const bw = Math.min(70, (L - 60) / n - 8), by = 120;
      const states = ['free', 'ISP writing', 'fence ✓ ready', 'NPU reading'];
      const cols = ['#2a3a5e', C.amber, C.green, C.violet];
      for (let i = 0; i < n; i++) {
        const st = (this.frame + i) % 4;
        const x = 30 + i * (bw + 8);
        g.fillStyle = cols[st] + '44'; g.strokeStyle = cols[st];
        roundRect(g, x, by, bw, 44, 5); g.fill(); g.stroke();
        txt(g, `buf${i}`, x + bw / 2, by + 14, C.text, 10, 'center', MONO, '600');
        txt(g, states[st], x + bw / 2, by + 30, cols[st], 8.5, 'center');
        if (!zc && st === 3) {
          g.fillStyle = C.red + '33'; g.strokeStyle = C.red;
          roundRect(g, x, by + 52, bw, 26, 5); g.fill(); g.stroke();
          txt(g, 'copy', x + bw / 2, by + 65, C.red, 9, 'center');
        }
      }
      txt(g, `LPDDR5X pool: ${n} × ${(e.lineBytes * 1536 / 1e6).toFixed(2)} MB per camera`, 30, by - 10, C.dim, 9.5);
      const p = (this.t % 0.5) / 0.5;
      g.fillStyle = C.amber; g.beginPath(); g.arc(126 + (30 + bw / 2 - 126) * p, 78 + (by - 78) * p, 4, 0, TAU); g.fill();
      g.fillStyle = C.violet; g.beginPath(); g.arc(30 + (n - 1) * (bw + 8) + bw / 2 + (L - 126 - (30 + (n - 1) * (bw + 8) + bw / 2)) * p, by - (by - 78) * p, 4, 0, TAU); g.fill();
      sep(g, L, H);
      const rx = L + 12, rw = W - L - 22;
      title(g, 'Memory traffic', rx);
      const frac = clamp(e.ddrGBs / e.ddrCapGBs, 0, 1);
      g.fillStyle = '#16203a'; g.fillRect(rx, 30, rw, 12);
      g.fillStyle = frac > 0.8 ? C.red : frac > 0.6 ? C.amber : C.green; g.fillRect(rx, 30, rw * frac, 12);
      let y = kv(g, [
        ['LPDDR5X', `${e.ddrGBs.toFixed(1)} / ${e.ddrCapGBs.toFixed(0)} GB/s`],
        ['Bytes per pixel moved', zc ? '2 (ISP write + NPU read)' : '4 (+ CPU read + write)'],
        ['Sync', zc ? 'dma_fence (implicit/explicit)' : 'CPU waits, then copies'],
        ['NoC QoS', S.nocQos ? 'ISP real-time class' : 'best effort', S.nocQos ? C.green : C.amber],
        ['NPU burst load', S.npuBurst ? 'heavy layer running' : 'normal'],
        ['Frame drops', `${(e.frameDrop * 100).toFixed(0)}%`, e.frameDrop ? C.red : C.green],
      ], rx, 58, rw, 15);
      para(g, 'Export: VIDIOC_EXPBUF → fd. Import: the NPU/GPU driver maps the same pages (DRM PRIME). No pixel ever crosses the CPU.', rx, y + 4, rw, C.dim, 10);
    }
  }
  CF.registerViz('dmabuf', {
    title: 'dma-buf Zero-Copy · LPDDR5X',
    create: () => new DmaBufViz(),
    caption: (win) => `Camera buffers live in a dma-buf heap; the ISP writes, signals a fence, and the NPU reads the very same pages. A memcpy path doubles DRAM traffic and burns CPU. ${win ? 'Windows equivalent: Frame Server hands out D3D shared textures that DirectML can bind directly.' : 'Linux: V4L2_MEMORY_DMABUF / VIDIOC_EXPBUF + DRM PRIME import, synchronized with dma_fence.'}`,
    controls(box, ui) {
      ui.check('Zero-copy dma-buf', () => S.zeroCopy, (v) => { S.zeroCopy = v; });
      ui.check('NoC QoS', () => S.nocQos, (v) => { S.nocQos = v; });
      ui.check('NPU burst load', () => S.npuBurst, (v) => { S.npuBurst = v; });
    },
  });

  /* =================================================================
   * 10. CAN FD
   * ================================================================= */
  function canBits() {
    // SOF, 11-bit ID, RRS, IDE, FDF, res, BRS, ESI, DLC(4), 16 data bytes, stuff count(4), CRC17
    const id = 0x18f, dlc = 0b1010;   // DLC 10 = 16 bytes in CAN FD
    const f = [];
    const put = (val, n, field, fast = false) => { for (let i = n - 1; i >= 0; i--) f.push({ b: (val >> i) & 1, field, fast }); };
    put(0, 1, 'SOF'); put(id, 11, 'ID 0x18F'); put(0, 1, 'RRS'); put(0, 1, 'IDE'); put(1, 1, 'FDF'); put(0, 1, 'res'); put(1, 1, 'BRS');
    put(0, 1, 'ESI', true); put(dlc, 4, 'DLC=16 B', true);
    const payload = [3, 0x12, 0x40, 0x07, 0x88, 0x21, 0x10, 0x02, 0x41, 0x7f, 0x05, 0x33, 0x20, 0x01, 0x00, 0x9c];
    payload.forEach((b, i) => put(b, 8, i === 0 ? `DATA: ${payload.length} B object list` : 'DATA', true));
    // dynamic bit stuffing (arbitration + data)
    const out = [];
    let run = 0, last = -1;
    for (const bit of f) {
      out.push(bit);
      if (bit.b === last) run++; else { run = 1; last = bit.b; }
      if (run === 5) { out.push({ b: 1 - bit.b, field: 'stuff', fast: bit.fast, stuff: true }); last = 1 - bit.b; run = 1; }
    }
    put(0b0110, 4, 'stuff cnt', true); out.push(...f.splice(f.length - 4));
    for (let i = 0; i < 17; i++) out.push({ b: Math.random() < 0.5 ? 1 : 0, field: 'CRC-17', fast: true });
    out.push({ b: 1, field: 'CRC delim', fast: true });
    out.push({ b: 0, field: 'ACK' }, { b: 1, field: 'ACK delim' });
    for (let i = 0; i < 7; i++) out.push({ b: 1, field: 'EOF' });
    for (let i = 0; i < 3; i++) out.push({ b: 1, field: 'IFS' });
    return out;
  }
  function canConfig() {
    return {
      kind: 'canfd', channels: ['CAN_H', 'CAN_L', 'RX (logic)'], colors: [C.amber, C.cyan, C.green],
      slotW: 3, speed: 90, sideFrac: 0.3,
      gen(v) {
        const st = v.st;
        if (!st.init) Object.assign(st, { init: true, frames: 0, errors: 0 });
        const D = (dom) => v.push([dom ? 1 : 0, dom ? 0 : 1, dom ? 0 : 1]);    // dominant: H high / L low / RX 0
        if (S.canTec >= 256) {
          const s = v.end; for (let i = 0; i < 60; i++) D(false);
          v.label(s, 60, 'BUS-OFF: transmitter silent · needs 128 × 11 recessive bits', C.red);
          return;
        }
        const bits = canBits();
        let curField = null, fs = v.end, curColor = C.blue;
        const flush = () => { if (curField != null && v.end > fs) v.label(fs, v.end - fs, curField, curColor); };
        let errAt = !S.canTerm ? 30 + Math.floor(Math.random() * 80) : -1;
        for (let i = 0; i < bits.length; i++) {
          const bt = bits[i];
          if (i === errAt) {
            flush();
            const s = v.end; for (let k = 0; k < 6 * 4; k++) D(true); v.label(s, 24, 'ERROR FLAG (6 dom)', C.red);
            const s2 = v.end; for (let k = 0; k < 8 * 4; k++) D(false); v.label(s2, 32, 'err delim · TEC +8', C.red);
            st.errors++;
            for (let k = 0; k < 12; k++) D(false);
            return;
          }
          const field = bt.stuff ? 'S' : bt.field;
          if (field !== curField) {
            flush();
            curField = field; fs = v.end;
            curColor = bt.stuff ? C.pink : bt.field.startsWith('DATA') ? C.green : bt.field.startsWith('CRC') ? C.violet : bt.field === 'BRS' ? C.amber : C.blue;
          }
          const w = bt.fast ? 1 : 4;                                 // 2 Mbit/s data vs 500 kbit/s arbitration
          for (let k = 0; k < w; k++) D(bt.b === 0);
        }
        flush();
        st.frames++;
        for (let k = 0; k < 16; k++) D(false);
      },
      side(g, x, y, w) {
        const tec = S.canTec;
        title(g, 'Fault confinement', x, y + 6);
        const states = [['ERROR-ACTIVE', 'TEC < 128', C.green], ['ERROR-PASSIVE', '128 ≤ TEC < 256', C.amber], ['BUS-OFF', 'TEC ≥ 256', C.red]];
        const cur = tec >= 256 ? 2 : tec >= 128 ? 1 : 0;
        states.forEach(([n, d, col], i) => {
          const yy = y + 22 + i * 30;
          g.fillStyle = i === cur ? col + '33' : C.box; g.strokeStyle = i === cur ? col : C.boxLine;
          roundRect(g, x, yy, w - 4, 24, 5); g.fill(); g.stroke();
          txt(g, n, x + 8, yy + 12, i === cur ? col : C.muted, 10.5, 'left', MONO, '600');
          txt(g, d, x + w - 10, yy + 12, C.dim, 9.5, 'right');
        });
        const by = y + 116;
        g.fillStyle = '#16203a'; g.fillRect(x, by, w - 4, 8);
        g.fillStyle = cur === 2 ? C.red : cur === 1 ? C.amber : C.green; g.fillRect(x, by, (w - 4) * clamp(tec / 300, 0, 1), 8);
        txt(g, `TEC ${tec.toFixed(0)}`, x, by + 18, C.text, 10);
        let ly = kv(g, [
          ['Arbitration', '500 kbit/s · SP 80%'],
          ['Data phase (BRS)', '2 Mbit/s · SP 75%'],
          ['Termination', S.canTerm ? '2 × 120 Ω = 60 Ω' : 'ONE END OPEN', S.canTerm ? C.green : C.red],
          ['Stuff bits', 'after 5 equal bits'],
        ], x, by + 36, w - 4, 14);
        para(g, 'Each TX error: TEC +8, each good frame −1. TEC > 255 → bus-off; recovery after 128 × 11 recessive bits.', x, ly + 2, w - 4, C.dim, 9.5);
      },
    };
  }
  CF.registerViz('canfd', {
    title: 'CAN FD · Bit-Rate Switch',
    create: () => new WaveViz(canConfig()),
    caption: (win) => `A CAN FD frame: the arbitration phase (ID, control bits) runs at 500 kbit/s so every node can arbitrate; after BRS the data phase (16-byte payload, CRC-17) switches to 2 Mbit/s, then ACK/EOF return to the nominal rate. Pink = stuff bits. Missing termination makes the fast phase ring → error frames → TEC climbs → bus-off. ${win ? 'Windows has no inbox CAN stack; adapters ship vendor drivers/APIs.' : 'Linux: SocketCAN (ip link … fd on dbitrate 2000000 restart-ms 100).'}`,
    controls(box, ui) {
      ui.check('120 Ω termination', () => S.canTerm, (v) => { S.canTerm = v; });
      ui.button('Bus-off recovery', () => { if (S.canTerm) { S.canTec = 0; CF.log('CAN: bus-off recovery complete (128 × 11 recessive bits observed)', 'ok'); } else CF.log('CAN: recovery started but errors continue: termination still missing', 'warn'); });
    },
  });
  /* =================================================================
   * 11. GPU internals: SM, warps, memory hierarchy, coalescing, roofline
   * ================================================================= */
  class GpuViz {
    constructor() {
      this.kind = 'gpu'; this.t = 0; this.tick = 0;
      this.slots = Array.from({ length: 64 }, () => ({ st: 'empty', wait: 0 }));   // 4 partitions × 16 warp slots
      this.issued = 0; this.stalls = 0;
    }
    update(dt) {
      this.t += dt;
      const gp = calc.gpu();
      const resident = gp.activeWarps;
      this.slots.forEach((w, i) => {
        if (i >= resident) { w.st = 'empty'; return; }
        if (w.st === 'empty') w.st = 'eligible';
      });
      this.tick += dt;
      if (this.tick < 0.08) return;
      this.tick = 0;
      for (let p = 0; p < 4; p++) {
        // memory replies come back
        for (let k = 0; k < 16; k++) {
          const w = this.slots[p * 16 + k];
          if (w.st === 'stall') { w.wait -= 1; if (w.wait <= 0) w.st = 'eligible'; }
          else if (w.st === 'issue') w.st = 'eligible';
        }
        // each warp scheduler issues one eligible warp per cycle
        const cands = [];
        for (let k = 0; k < 16; k++) if (this.slots[p * 16 + k].st === 'eligible') cands.push(this.slots[p * 16 + k]);
        if (!cands.length) { this.stalls++; continue; }
        const w = cands[Math.floor(Math.random() * cands.length)];
        this.issued++;
        // every few instructions is a global load: stall for HBM latency (longer if uncoalesced)
        if (Math.random() < 0.35) { w.st = 'stall'; w.wait = Math.round(6 + 10 * (1 / gp.coalesceEff) ** 0.5); }
        else w.st = 'issue';
      }
    }
    draw(g, W, H) {
      bg(g, W, H);
      const gp = calc.gpu();
      const s = S.gpu;
      const cA = W * 0.38, cB = W * 0.68;
      // ---- A: one SM
      title(g, 'Streaming Multiprocessor (1 of ~132)', 10);
      const smX = 12, smY = 26, smW = cA - 24, smH = H - 70;
      g.strokeStyle = C.boxLine; g.strokeRect(smX, smY, smW, smH);
      const pw = (smW - 30) / 2, ph = (smH - 70) / 2;
      for (let p = 0; p < 4; p++) {
        const px = smX + 10 + (p % 2) * (pw + 10), py = smY + 10 + Math.floor(p / 2) * (ph + 8);
        g.fillStyle = '#0d1528'; g.strokeStyle = '#22304f';
        roundRect(g, px, py, pw, ph, 5); g.fill(); g.stroke();
        txt(g, `SMSP${p} · warp scheduler`, px + 6, py + 9, C.muted, 9);
        // 16 warp slots
        const cs = Math.min(14, (pw - 14) / 16);
        for (let k = 0; k < 16; k++) {
          const w = this.slots[p * 16 + k];
          g.fillStyle = { empty: '#16203a', eligible: C.cyan + '99', issue: C.green, stall: C.amber }[w.st];
          g.fillRect(px + 6 + k * cs, py + 18, cs - 2, 10);
        }
        const units = [['RF 64K', C.violet], ['FP32×32', C.green], ['INT32×16', C.blue], ['Tensor', C.pink], ['LD/ST', C.amber], ['SFU', C.cyan]];
        units.forEach(([u, col], i) => {
          const ux = px + 6 + (i % 3) * ((pw - 12) / 3), uy = py + 36 + Math.floor(i / 3) * 18;
          g.fillStyle = col + '22'; g.strokeStyle = col;
          g.fillRect(ux, uy, (pw - 12) / 3 - 4, 14); g.strokeRect(ux, uy, (pw - 12) / 3 - 4, 14);
          txt(g, u, ux + 3, uy + 7, col, 8.5);
        });
      }
      const ly = smY + smH - 48;
      g.fillStyle = '#0b2633'; g.strokeStyle = C.cyan;
      roundRect(g, smX + 10, ly, smW - 20, 20, 4); g.fill(); g.stroke();
      txt(g, `L1 / shared memory (256 KB) · this kernel: ${s.smemKB} KB × ${gp.blocks} blocks`, smX + 16, ly + 10, C.cyan, 9.5);
      txt(g, 'warp slots:', smX + 10, smY + smH - 14, C.dim, 9);
      let lgx = smX + 74;
      [['eligible', C.cyan], ['issuing', C.green], ['stalled (mem)', C.amber], ['empty', '#16203a']].forEach(([l, col]) => {
        g.fillStyle = col; g.fillRect(lgx, smY + smH - 19, 9, 9); txt(g, l, lgx + 12, smY + smH - 14, C.dim, 8.5);
        g.font = `8.5px ${MONO}`; lgx += g.measureText(l).width + 26;
      });
      txt(g, `issue rate ${(this.issued / Math.max(1, this.issued + this.stalls) * 100).toFixed(0)}% of scheduler cycles`, 12, H - 12, C.muted, 10);

      // ---- B: memory hierarchy + coalescing
      sep(g, cA, H);
      const bx = cA + 12, bw = cB - cA - 24;
      title(g, 'Memory hierarchy (per GPU, approx.)', bx);
      const levels = [
        ['Registers', '0–1 cyc', '~256 KB/SM', C.violet, 0.55],
        ['L1 / shared', '~30 cyc', '256 KB/SM', C.cyan, 0.7],
        ['L2 cache', '~200 cyc', '~50 MB', C.green, 0.85],
        ['HBM3', '~600 cyc', `${gp.hbmTBs} TB/s`, C.amber, 1],
      ];
      levels.forEach(([n, lat, cap, col, wf], i) => {
        const y = 30 + i * 26, w = bw * wf;
        g.fillStyle = col + '2a'; g.strokeStyle = col;
        g.fillRect(bx + (bw - w) / 2, y, w, 20); g.strokeRect(bx + (bw - w) / 2, y, w, 20);
        txt(g, `${n} · ${lat} · ${cap}`, bx + bw / 2, y + 10, col, 9.5, 'center');
      });
      const cy = 30 + 4 * 26 + 14;
      txt(g, `One warp load: 32 threads × 4 B, stride ${s.strideElems}`, bx, cy, C.text, 10.5, 'left', SANS, '600');
      const laneW = bw / 32;
      for (let l = 0; l < 32; l++) {
        g.fillStyle = C.blue; g.fillRect(bx + l * laneW, cy + 10, laneW - 1, 8);
      }
      txt(g, 'threads 0…31', bx, cy + 26, C.dim, 9);
      // sectors: show up to 32 sector boxes
      const secW = bw / 32;
      for (let k = 0; k < 32; k++) {
        const used = k < gp.sectors;
        g.fillStyle = used ? (gp.coalesceEff < 0.5 ? C.red + '88' : C.green + '88') : '#16203a';
        g.fillRect(bx + k * secW, cy + 34, secW - 1, 14);
      }
      txt(g, `${gp.sectors} × 32-B sectors fetched for 128 useful bytes → ${(gp.coalesceEff * 100).toFixed(0)}% efficiency`, bx, cy + 60, gp.coalesceEff < 0.5 ? C.red : C.green, 9.5);
      para(g, 'Coalesced: neighbouring threads → neighbouring addresses → 4 sectors per warp. Strided / AoS layouts touch one sector per thread.', bx, cy + 78, bw, C.dim, 9.5);

      // ---- C: occupancy + roofline
      sep(g, cB, H);
      const rx = cB + 12, rw = W - cB - 22;
      title(g, 'Occupancy calculator', rx);
      let y = kv(g, [
        ['threads / block', `${s.threadsPerBlock} (${gp.warpsPerBlock} warps)`],
        ['regs / thread', `${s.regsPerThread} → ${gp.regsPerWarp} per warp`],
        ['smem / block', `${s.smemKB} KB`],
        ['blocks / SM (regs·smem·warps)', `${gp.byRegs} · ${gp.bySmem} · ${gp.byWarps} → ${gp.blocks}`],
        ['active warps', `${gp.activeWarps} / 64 (${(gp.occupancy * 100).toFixed(0)}%)`, gp.occupancy < 0.3 ? C.red : C.green],
        ['limited by', gp.limiter, gp.occupancy < 0.3 ? C.amber : C.muted],
        ['effective HBM BW', `${(gp.effBW * 100).toFixed(0)}% of ${gp.hbmTBs} TB/s`, gp.effBW < 0.5 ? C.red : C.green],
      ], rx, 30, rw, 14);
      // roofline
      const fx = rx, fy = y + 6, fw = rw, fh = H - fy - 18;
      if (fh > 40) {
        g.strokeStyle = C.grid; g.strokeRect(fx, fy, fw, fh);
        const lx = (ai) => fx + (Math.log10(ai) + 1) / 4 * fw;              // AI 0.1 … 1000 FLOP/B
        const ly2 = (tf) => fy + fh - (Math.log10(Math.max(tf, 0.1)) + 1) / 5 * fh;  // 0.1 … 10 000 TFLOPS
        const bwEff = gp.hbmTBs * gp.effBW;
        g.strokeStyle = C.amber; g.beginPath();
        for (let i = 0; i <= 40; i++) {
          const ai = 10 ** (-1 + (i / 40) * 4);
          const att = Math.min(gp.peakTflops, ai * bwEff);
          const X = lx(ai), Y = ly2(att);
          if (i) g.lineTo(X, Y); else g.moveTo(X, Y);
        }
        g.stroke();
        const kAI = 60;                                                        // e.g. a GEMM-ish fused kernel
        const att = Math.min(gp.peakTflops, kAI * bwEff);
        g.fillStyle = att < gp.peakTflops ? C.red : C.green;
        g.beginPath(); g.arc(lx(kAI), ly2(att), 4, 0, TAU); g.fill();
        txt(g, `roofline · kernel AI=${kAI} → ${att.toFixed(0)} TFLOPS ${att < gp.peakTflops ? '(memory-bound)' : '(compute-bound)'}`, fx + 4, fy + 9, C.dim, 9);
      }
    }
  }
  CF.registerViz('gpu', {
    title: 'GPU SM · Memory Hierarchy · Occupancy',
    create: () => new GpuViz(),
    caption: (win) => `Inside a GPU: each SM has 4 partitions (warp scheduler, register file, FP32/INT32 units, Tensor Core) sharing L1/shared memory; a warp is 32 threads executing in SIMT lock-step. Left: warp scheduling and memory stalls; middle: memory hierarchy and coalescing; right: occupancy and roofline. ${win ? 'Windows: the CUDA driver submits push buffers in TCC/WDDM mode.' : 'Linux: nvidia.ko + CUDA driver API; Nsight Compute reports occupancy, sectors/request and stall reasons.'}`,
    controls(box, ui) {
      ui.num('threads/blk', () => S.gpu.threadsPerBlock, (v) => { S.gpu.threadsPerBlock = Math.max(32, Math.round(v / 32) * 32); }, 32, 1024, 32);
      ui.num('regs/thr', () => S.gpu.regsPerThread, (v) => { S.gpu.regsPerThread = Math.round(v); }, 16, 255, 1);
      ui.num('smem KB', () => S.gpu.smemKB, (v) => { S.gpu.smemKB = Math.round(v); }, 0, 227, 1);
      ui.num('stride', () => S.gpu.strideElems, (v) => { S.gpu.strideElems = Math.round(v); }, 1, 32, 1);
    },
  });
})();

