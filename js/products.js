/*
 * CoreFlow product catalog: 6 hardware tiers, from microwatt touch to megawatt AI.
 * ---------------------------------------------------------------------------
 * Loaded BEFORE assets/app.js. Exposes window.CoreFlowCatalog(K), a factory the
 * core calls with its kernel (state, simulators, helpers). It returns:
 *   PRODUCTS     tier definitions: nodes, links (bus traffic), defaults, model()
 *   FAULTS       fault-injection catalog (decoy + correct fixes per fault)
 *   OS_STACKS    Windows / Linux driver stack per tier
 *   SNIPPETS     code samples per tier and OS
 *   BUS_PROFILES transaction-timeline profiles for generic buses
 *   stateDefaults per-tier device state merged into the global state S
 *   calc         shared engineering calculators (ADC, servo, LDPC, ring, CSI-2…)
 *
 * All numbers are first-order teaching models, not datasheet values.
 */
'use strict';

window.CoreFlowCatalog = function buildCatalog(K) {
  const { C, S, NAND, HDD, clamp, fmtSI, fmtRate, erfc, faultActive } = K;
  const os = () => S.os;

  /* =====================================================================
   * Per-tier device state (deep-cloned into S on every product reset)
   * ===================================================================== */
  const stateDefaults = {
    // Lv.1 industrial MCU
    adc: { finHz: 1000, rsrcOhm: 100, tacqNs: 400, osr: 1, channels: 8, vref: 4.096, bits: 16, tconvNs: 500 },
    eepromPageAware: true,
    // Lv.2 touch terminal
    touchBus: 'i2c400', freqHop: true, palmReject: true, chargerNoise: false, touchFingers: 2, palmPresent: false,
    // Lv.3 HDD
    servo: { kp: 40, ki: 4, kd: 11 }, rvFeedForward: true, rvDisturb: false,
    rw: { snrDb: 14, softLdpc: true, weakHead: false },
    // Lv.4 SSD / FPGA capture
    pcieGen: 4, pcieLanes: 4,
    ring: { size: 256, coalesce: 16, mode: 'irq' },
    // Lv.5 edge AI
    csiSiFault: false, csiDeskew: true, zeroCopy: true, canTerm: true, canTec: 0, nocQos: true, npuBurst: false,
    // Lv.6 GPU kernel launch configuration (occupancy / coalescing)
    gpu: { threadsPerBlock: 256, regsPerThread: 64, smemKB: 32, strideElems: 1 },
  };

  /* =====================================================================
   * Engineering calculators (shared by models, visualizers and modules)
   * ===================================================================== */
  const calc = {
    /** SAR ADC acquisition settling, throughput, Nyquist and ENOB. */
    adc(s = S) {
      const a = s.adc;
      const cSample = 40e-12;                       // sampling capacitor
      const rSwitch = 400;                          // sampling switch on-resistance
      const tauNs = (a.rsrcOhm + rSwitch) * cSample * 1e9;
      const fullScale = 2 ** a.bits;
      // Worst case: previous channel at the opposite rail -> full-scale step.
      const settleErrLsb = fullScale * Math.exp(-a.tacqNs / tauNs);
      const needNs = tauNs * Math.log(2 * fullScale);           // settle to 1/2 LSB
      const spsTotal = Math.min(1e6, 1e9 / (a.tacqNs + a.tconvNs));
      const fsCh = spsTotal / a.channels;
      const fsOut = fsCh / a.osr;
      const nyquist = fsOut / 2;
      const lsbUv = (a.vref / fullScale) * 1e6;
      const noiseLsb = Math.sqrt(1 / 12 + 1.0) / Math.sqrt(a.osr);  // quantization + 1 LSB rms thermal
      const totalErr = Math.sqrt(noiseLsb ** 2 + Math.min(settleErrLsb, fullScale) ** 2);
      const signal = fullScale / (2 * Math.SQRT2);
      const sinad = 20 * Math.log10(signal / totalErr);
      const enob = (sinad - 1.76) / 6.02;
      const aliasHz = a.finHz > nyquist ? Math.abs(a.finHz - Math.round(a.finHz / fsOut) * fsOut) : null;
      return { tauNs, settleErrLsb, needNs, spsTotal, fsCh, fsOut, nyquist, lsbUv, sinad, enob, aliasHz, idealSnr: 6.02 * a.bits + 1.76 };
    },
    /** Second-order servo loop: x'' = u, u = Kp·e + Ki∫e + Kd·ė. */
    servo(s = S) {
      const { kp, kd } = s.servo;
      const wn = Math.sqrt(Math.max(kp, 0.01));
      const zeta = kd / (2 * wn);
      const overshoot = zeta < 1 ? Math.exp((-zeta * Math.PI) / Math.sqrt(1 - zeta * zeta)) : 0;
      const settle = 4 / Math.max(0.05, zeta * wn);
      const rvErr = s.rvDisturb ? (s.rvFeedForward ? 0.03 : 0.22) : 0;
      const offTrackP = clamp((overshoot > 0.12 ? overshoot * 0.9 : 0) + (rvErr > 0.15 ? 0.35 : 0), 0, 0.95);
      return { wn, zeta, overshoot, settle, rvErr, offTrackP };
    },
    /** Read channel raw BER and LDPC decode outcome. */
    ldpc(s = S) {
      const snr = s.rw.snrDb - (s.rw.weakHead ? 4 : 0);
      const rawBer = 0.5 * erfc(10 ** (snr / 20) / 2.2);
      const limit = s.rw.softLdpc ? 0.03 : 0.008;      // decoding threshold (soft vs hard)
      const ok = rawBer < limit;
      const iters = ok ? Math.min(20, 2 + 18 * (rawBer / limit) ** 2) : 20;
      const retryP = ok ? 0 : 0.6;
      return { snr, rawBer, limit, ok, iters, retryP };
    },
    /** FPGA capture C2H descriptor ring sizing. */
    ring(s = S) {
      const r = s.ring;
      const descBytes = 64 * 1024;
      const streamBps = 2e9;
      const descRate = streamBps / descBytes;                  // descriptors / s
      const jitterS = r.mode === 'poll' ? 0.4e-3 : 2.0e-3 + 1e-3 / Math.max(1, r.coalesce);
      const needSlots = Math.ceil(descRate * jitterS) + r.coalesce;
      const dropRate = clamp(1 - r.size / needSlots, 0, 1);
      const irqRate = r.mode === 'poll' ? 0 : descRate / Math.max(1, r.coalesce);
      const cpuUs = r.mode === 'poll' ? 1e6 * 0.35 : irqRate * 6 + descRate * 0.8;
      return { descRate, jitterS, needSlots, dropRate, irqRate, cpuUs, streamBps };
    },
    /** PCIe link bandwidth per lane (GB/s, after 128b/130b encoding). */
    pcieLaneGBs: (gen) => ({ 3: 0.985, 4: 1.969, 5: 3.938 }[gen] || 1.969),
    /** Touch controller timing + quality. */
    touch(s = S) {
      const busHz = { i2c100: 1e5, i2c400: 4e5, i2c1m: 1e6, spi: 1e7 }[s.touchBus];
      const reportBytes = 64;                                 // 10 contacts + header (HID multi-touch)
      const bits = s.touchBus === 'spi' ? reportBytes * 8 + 32 : reportBytes * 9 + 40;
      const xferUs = (bits / busHz) * 1e6;
      const scanUs = 32 * 22;                                 // 32 Tx lines × (burst + settle)
      const ghostsPerS = s.chargerNoise && !s.freqHop ? 14 : 0;
      const palmFalse = s.palmPresent && !s.palmReject ? 6 : 0;
      const pullup = { i2c100: '10 kΩ · tr ≈ 850 ns', i2c400: '4.7 kΩ · tr ≈ 280 ns', i2c1m: '2.2 kΩ · tr ≈ 110 ns', spi: 'push-pull' }[s.touchBus];
      return { busHz, bits, xferUs, scanUs, ghostsPerS, palmFalse, pullup };
    },
    /**
     * GPU SM occupancy + memory coalescing (H100-class limits, illustrative):
     * 64 warps / SM, 64K registers / SM (256-register warp allocation granularity),
     * 228 KB shared memory / SM (+1 KB reserved per block), 32 blocks / SM.
     */
    gpu(s = S) {
      const g = s.gpu;
      const warpsPerBlock = Math.ceil(g.threadsPerBlock / 32);
      const regsPerWarp = Math.ceil((g.regsPerThread * 32) / 256) * 256;
      const byRegs = Math.floor(65536 / Math.max(1, regsPerWarp * warpsPerBlock));
      const bySmem = g.smemKB > 0 ? Math.floor(228 / (g.smemKB + 1)) : 32;
      const byWarps = Math.floor(64 / warpsPerBlock);
      const blocks = Math.max(0, Math.min(32, byRegs, bySmem, byWarps));
      const limiter = blocks === byRegs ? 'registers' : blocks === bySmem ? 'shared memory' : blocks === byWarps ? 'warp slots' : 'block slots';
      const activeWarps = blocks * warpsPerBlock;
      const occupancy = activeWarps / 64;
      const sectors = Math.min(32, Math.max(4, 4 * g.strideElems));       // 32 threads × 4 B, 32-B sectors
      const coalesceEff = 4 / sectors;
      const latencyHide = clamp(occupancy / 0.35, 0.05, 1);                 // enough warps to hide ~600-cycle DRAM latency?
      const effBW = coalesceEff * latencyHide;
      return { warpsPerBlock, regsPerWarp, byRegs, bySmem, byWarps, blocks, limiter, activeWarps, occupancy, sectors, coalesceEff, latencyHide, effBW, peakTflops: 990, hbmTBs: 3.35 };
    },
    /** Edge AI camera pipeline. */
    edge(s = S, p = S.params) {
      const lineBytes = 1920 * 12 / 8;                        // RAW12, 1920 px
      const lineRate = p.packetRateKHz * 1000;                // per camera
      const csiGbps = (4 * lineRate * lineBytes * 8) / 1e9;
      const csiCapGbps = 4 * 2.0;                             // 4 D-PHY lanes × 2.0 Gbps
      const crcRate = s.csiSiFault && !s.csiDeskew ? 0.03 : 0;
      const frameDrop = s.csiSiFault && !s.csiDeskew ? 0.35 : (s.npuBurst && !s.nocQos ? 0.22 : 0);
      const ddrGBs = (4 * lineRate * lineBytes * (s.zeroCopy ? 2 : 4)) / 1e9 + (s.npuBurst ? 22 : 8);
      const ddrCapGBs = 68 * 0.7;
      const canState = s.canTec >= 256 ? 'BUS-OFF' : s.canTec >= 128 ? 'ERROR-PASSIVE' : 'ERROR-ACTIVE';
      return { lineBytes, lineRate, csiGbps, csiCapGbps, crcRate, frameDrop, ddrGBs, ddrCapGBs, canState, fps: lineRate / 1536 };
    },
  };

  /* =====================================================================
   * Performance models (generic queueing applied by the core)
   * ===================================================================== */
  function mcuStreamDropRate(s) {
    if (!s.spiDma) return 0.37;
    if (s.dmaIrqPrio >= s.usbIrqPrio) return 0.045;
    return 0;
  }

  function modelMcu(p, s) {
    const clk = p.clockMHz;
    const ad = calc.adc(s);
    const framesCap = ad.fsOut;                               // one frame = all channels once
    const offered = p.packetRateKHz * 1000;
    const sps = Math.min(offered, framesCap) * s.adc.channels * s.adc.osr;
    const spiIrq = s.spiDma ? sps / 256 : sps;                // HT/TC per 512 samples vs per-sample RXNE
    const spiCost = (s.spiDma ? 2.0 : 0.95) * (160 / clk);
    const storm = s.intTrigger === 'level' && !s.intAckDeferred;
    const frameUs = 3.0 * (160 / clk);                        // pack + CDC queue per frame
    const drop = mcuStreamDropRate(s);
    const i2cHz = clk >= 64 ? 1e6 : 4e5;
    return {
      capOps: s.i2cStuck ? framesCap * 0.5 : framesCap,
      offeredOps: offered, bytesPerOp: s.adc.channels * 2 + 4,
      baseLatUs: s.adc.channels * (s.adc.tacqNs + s.adc.tconvNs) / 1000 + frameUs + 62.5,
      cpuPerOpUs: frameUs, cpuFixedUs: spiIrq * spiCost + (storm ? 6e5 * 1.7 * (160 / clk) : 0) + 30000, cpuBudgetUs: 1e6,
      irqPerOp: 0.02, irqFixed: spiIrq, unit: 'frames/s',
      extras: [
        ['ADC throughput', `${fmtSI(ad.spsTotal)}SPS · ${fmtSI(ad.fsOut)}S/s per ch (OSR ${s.adc.osr})`, 'ok'],
        ['ADC settling error', `${ad.settleErrLsb < 0.01 ? '< 0.01' : fmtSI(ad.settleErrLsb)} LSB (τ ${ad.tauNs.toFixed(0)} ns)`, ad.settleErrLsb > 0.5 ? 'bad' : 'ok'],
        ['ENOB / SINAD', `${ad.enob.toFixed(1)} bit / ${ad.sinad.toFixed(1)} dB`, ad.enob < 12 ? 'bad' : ad.enob < 14.5 ? 'warn' : 'ok'],
        ['Nyquist', ad.aliasHz != null ? `ALIAS → ${fmtSI(ad.aliasHz)}Hz` : `fin ${fmtSI(s.adc.finHz)}Hz < ${fmtSI(ad.nyquist)}Hz`, ad.aliasHz != null ? 'bad' : 'ok'],
        ['I2C (TMP117 + EEPROM)', s.i2cStuck ? 'HUNG · SDA held low' : `${i2cHz >= 1e6 ? 'Fm+' : 'Fm'} · page-aware ${s.eepromPageAware ? 'yes' : 'NO'}`, s.i2cStuck || !s.eepromPageAware ? 'bad' : 'ok'],
        ['ADC→USB stream drops', `${(drop * 100).toFixed(1)}% · NVIC DMA ${s.dmaIrqPrio} / USB ${s.usbIrqPrio}`, drop > 0 ? 'bad' : 'ok'],
      ],
    };
  }

  function modelTouch(p, s) {
    const t = calc.touch(s);
    const dspUs = 400 * (48 / p.clockMHz);
    const scanCap = 1e6 / (t.scanUs + dspUs);
    const busCap = 1e6 / (t.xferUs * 1.15);
    const storm = s.intTrigger === 'level' && !s.intAckDeferred;
    return {
      capOps: Math.min(scanCap, busCap), offeredOps: p.packetRateKHz * 1000, bytesPerOp: 64,
      baseLatUs: t.scanUs + dspUs + t.xferUs + 900,                 // + host input stack ≈ 0.9 ms
      cpuPerOpUs: 6, cpuFixedUs: storm ? 1.02e6 : 15000, cpuBudgetUs: 1e6,
      irqPerOp: 1, irqFixed: storm ? 6e5 : 0, unit: 'reports/s',
      extras: [
        ['Host bus', `${{ i2c100: 'I2C 100 kHz', i2c400: 'I2C 400 kHz', i2c1m: 'I2C Fm+ 1 MHz', spi: 'HID-over-SPI 10 MHz' }[s.touchBus]} · ${t.pullup}`, s.touchBus === 'i2c100' ? 'bad' : 'ok'],
        ['Report transfer', `${(t.xferUs / 1000).toFixed(2)} ms of ${(1000 / Math.max(0.001, p.packetRateKHz * 1000) * 1000).toFixed(2)} ms period`, t.xferUs > 1e6 / (p.packetRateKHz * 1000) ? 'bad' : 'ok'],
        ['Scan + DSP', `${(t.scanUs / 1000).toFixed(2)} ms + ${(dspUs / 1000).toFixed(2)} ms`, 'ok'],
        ['Ghost touches', t.ghostsPerS ? `${t.ghostsPerS}/s (charger noise)` : 'none', t.ghostsPerS ? 'bad' : 'ok'],
        ['Palm rejection', s.palmReject ? 'ON (area + shape)' : `OFF${t.palmFalse ? ` · ${t.palmFalse} false contacts` : ''}`, s.palmReject ? 'ok' : 'bad'],
        ['Tx frequency', s.freqHop ? 'hopping 4 bins (noise-scored)' : 'fixed 150 kHz', s.freqHop ? 'ok' : 'warn'],
      ],
    };
  }

  function modelHdd(p, s) {
    const qd = Math.min(32, Math.max(1, p.queueDepth));
    const mech = 8.5 + 4.17;
    const eff = s.ncq ? mech / (1 + 0.35 * Math.log2(qd)) : mech;
    const sv = calc.servo(s), ld = calc.ldpc(s);
    const revs = sv.offTrackP + ld.retryP;                        // extra revolutions per I/O
    const base = (eff + revs * 8.33 + 0.05) * 1000;
    return {
      capOps: 1e6 / base, offeredOps: p.packetRateKHz * 1000, bytesPerOp: 4096,
      baseLatUs: base, cpuPerOpUs: 4, cpuFixedUs: 0, cpuBudgetUs: 4e6, irqPerOp: 1, irqFixed: 0, unit: 'IOPS',
      extras: [
        ['NCQ', s.ncq ? `ON · RPO over ${qd} tags` : 'OFF · FIFO seeks', s.ncq ? 'ok' : 'bad'],
        ['Servo ζ / overshoot', `${sv.zeta.toFixed(2)} / ${(sv.overshoot * 100).toFixed(0)}%`, sv.overshoot > 0.12 ? 'bad' : 'ok'],
        ['Off-track write inhibit', `${(sv.offTrackP * 100).toFixed(0)}% of I/O`, sv.offTrackP > 0 ? 'bad' : 'ok'],
        ['RV disturbance', s.rvDisturb ? (s.rvFeedForward ? 'present · FF cancels' : 'present · NO feed-forward') : 'none', s.rvDisturb && !s.rvFeedForward ? 'bad' : 'ok'],
        ['Raw BER / LDPC', `${ld.rawBer.toExponential(1)} · ${s.rw.softLdpc ? 'soft' : 'hard'} · ${ld.ok ? ld.iters.toFixed(1) + ' iter' : 'FAIL → retry'}`, ld.ok ? 'ok' : 'bad'],
        ['Avg access (sim)', `${HDD.avgAccessMs.toFixed(1)} ms`, 'ok'],
      ],
    };
  }

  function modelSsd(p, s) {
    const mode = s.completionMode;
    const cost = { msix: 4.0, hybrid: 1.6, poll: 0.9 }[mode];
    const irqPerOp = { msix: 1, hybrid: 0.08, poll: 0 }[mode];
    const spin = mode === 'poll' ? 1e6 : 0;
    const waf = NAND.wafEma;
    const base = (82 - (mode === 'poll' ? 2.5 : mode === 'hybrid' ? 1.2 : 0)) * NAND.latFactor;
    const ctrlCap = (p.clockMHz * 1500) / Math.max(1, waf);
    const qdCap = p.queueDepth / (base * 1e-6);
    const linkGBs = calc.pcieLaneGBs(s.pcieGen) * s.pcieLanes;
    const linkCap = (linkGBs * 1e9) / 4096;
    const rg = calc.ring(s);
    const es = NAND.eraseStats();
    const vf = NAND.validFrac();
    return {
      capOps: Math.min(ctrlCap, qdCap, linkCap), offeredOps: p.packetRateKHz * 1000, bytesPerOp: 4096,
      baseLatUs: base, cpuPerOpUs: cost, cpuFixedUs: spin + rg.cpuUs, cpuBudgetUs: 4e6,
      irqPerOp, irqFixed: rg.irqRate, unit: 'IOPS',
      extras: [
        ['PCIe link', `Gen${s.pcieGen} x${s.pcieLanes} · ${linkGBs.toFixed(1)} GB/s`, s.pcieGen < 4 || s.pcieLanes < 4 ? 'bad' : 'ok'],
        ['Completion', { msix: 'MSI-X per completion', hybrid: 'Hybrid polling', poll: 'Busy polling' }[mode], mode === 'msix' && faultActive('ssdIrqStorm') ? 'bad' : 'ok'],
        ['Write amplification', waf.toFixed(2), waf > 3 ? 'bad' : waf > 1.8 ? 'warn' : 'ok'],
        ['NAND valid / free blk', `${(vf * 100).toFixed(0)}% / ${NAND.free.length} · OP ${s.nandOpPct}%`, vf > 0.85 ? 'bad' : 'ok'],
        ['Erase min/max · WL', `${es.min} / ${es.max} · ${s.wearLeveling ? 'ON' : 'OFF'}`, es.max - es.min > 12 ? 'warn' : 'ok'],
        ['FPGA C2H ring', `${s.ring.size} desc · need ${rg.needSlots} · drops ${(rg.dropRate * 100).toFixed(1)}%`, rg.dropRate > 0 ? 'bad' : 'ok'],
      ],
    };
  }

  function modelEdge(p, s) {
    const e = calc.edge(s, p);
    const lines = 4 * e.lineRate;
    const csiCap = (e.csiCapGbps * 1e9) / (e.lineBytes * 8);
    const ispCap = (p.clockMHz * 2e6) / 1920;
    const ddrCap = (e.ddrCapGBs * 1e9) / (e.lineBytes * (s.zeroCopy ? 2 : 4));
    const copyUs = s.zeroCopy ? 0.02 : (e.lineBytes / 8e9) * 1e6 * 2;   // memcpy at ~8 GB/s per core
    const fixed = s.npuBurst ? 0.4e6 : 0.15e6;
    return {
      capOps: Math.min(csiCap, ispCap, ddrCap) * (1 - e.frameDrop), offeredOps: lines, bytesPerOp: e.lineBytes,
      baseLatUs: 0.5 * (1536 / Math.max(1, e.lineRate)) * 1e6 + (s.zeroCopy ? 300 : 4200),   // half a frame of readout + copy
      cpuPerOpUs: copyUs, cpuFixedUs: fixed, cpuBudgetUs: 8e6,
      irqPerOp: 1 / 1536, irqFixed: s.canTec >= 256 ? 0 : 2000, unit: 'lines/s',
      extras: [
        ['CSI-2 4-lane D-PHY', `${e.csiGbps.toFixed(2)} / ${e.csiCapGbps} Gbps · VC0–VC3`, e.csiGbps > e.csiCapGbps * 0.85 ? 'warn' : 'ok'],
        ['Packet CRC errors', e.crcRate ? `${(e.crcRate * 100).toFixed(1)}% (lane skew)` : 'none', e.crcRate ? 'bad' : 'ok'],
        ['Frame drops', `${(e.frameDrop * 100).toFixed(0)}% @ ${e.fps.toFixed(1)} fps`, e.frameDrop ? 'bad' : 'ok'],
        ['LPDDR5X traffic', `${e.ddrGBs.toFixed(1)} / ${e.ddrCapGBs.toFixed(0)} GB/s · ${s.zeroCopy ? 'zero-copy dma-buf' : 'memcpy path'}`, s.zeroCopy ? 'ok' : 'bad'],
        ['NoC QoS (ISP real-time)', s.nocQos ? 'ISP class guaranteed' : 'best-effort (starvation risk)', s.nocQos ? 'ok' : 'warn'],
        ['CAN-FD', `${e.canState} · TEC ${s.canTec} · ${s.canTerm ? '2×120 Ω' : 'termination MISSING'}`, e.canState === 'ERROR-ACTIVE' ? 'ok' : 'bad'],
      ],
    };
  }

  function modelAi(p, s) {
    const bytes = 65536;
    const ber = K.linkBer();
    const fecFactor = ber.post < 1e-12 ? 1 : ber.post < 1e-6 ? 0.85 : ber.post < 1e-3 ? 0.5 : 0.2;
    const optical = 200e9 * fecFactor;
    const nic = p.clockMHz * 0.1e9;
    const path = s.gpuDirect ? 8 * 55e9 : 48e9;
    const throttled = s.gpuTemp >= 88;
    const gp = calc.gpu(s);
    const gpuFactor = clamp(gp.effBW / 0.6, 0.15, 1);                    // inefficient kernels produce gradients more slowly
    const capB = Math.min(optical, nic, path) * (throttled ? 0.55 : 1) * gpuFactor;
    const base = s.gpuDirect ? 2.4 : 2.4 + (2 * bytes / 12e9) * 1e6 + 1.5;
    return {
      capOps: capB / bytes, offeredOps: p.packetRateKHz * 1000, bytesPerOp: bytes, baseLatUs: base,
      cpuPerOpUs: s.gpuDirect ? (s.os === 'windows' ? 0.35 : 0.12) : (bytes / 10e9) * 1e6 + 0.3,
      cpuFixedUs: s.cxlPool ? 0 : 2.6e6, cpuBudgetUs: 8e6,
      irqPerOp: 0.002, irqFixed: 2000, unit: 'msgs/s',
      extras: [
        ['Data path', s.gpuDirect ? 'GPUDirect zero-copy' : 'Host bounce (2 copies)', s.gpuDirect ? 'ok' : 'bad'],
        ['Pre-FEC BER', ber.pre.toExponential(1), ber.pre > ber.limit ? 'bad' : 'ok'],
        ['Post-FEC BER', ber.post <= 1e-15 ? '< 1e-15' : ber.post.toExponential(1), ber.post > 1e-12 ? 'bad' : 'ok'],
        ['GPU temp (SMBus)', `${S.gpuTemp.toFixed(0)} °C${throttled ? ' · THROTTLING' : ''}`, throttled ? 'bad' : S.gpuTemp > 82 ? 'warn' : 'ok'],
        ['CXL memory pooling', s.cxlPool ? 'ON · CXL.mem tier' : 'OFF · host page migration', s.cxlPool ? 'ok' : 'warn'],
        ['GPU occupancy', `${(gp.occupancy * 100).toFixed(0)}% · ${gp.activeWarps}/64 warps · limit: ${gp.limiter}`, gp.occupancy < 0.3 ? 'bad' : 'ok'],
        ['Memory coalescing', `${gp.sectors} sectors/request · ${(gp.coalesceEff * 100).toFixed(0)}% useful`, gp.coalesceEff < 0.5 ? 'bad' : 'ok'],
      ],
    };
  }

  /* =====================================================================
   * PRODUCTS
   * ===================================================================== */
  const PRODUCTS = {
    mcu: {
      id: 'mcu', tier: 'Lv.1', name: 'Industrial MCU', short: 'Industrial MCU', chip: 'STM32 · µW–mW', view: [960, 400],
      defaults: () => ({ clockMHz: 160, packetRateKHz: 10, queueDepth: 8 }),
      limits: { clockMHz: [4, 480], packetRateKHz: [0.01, 200], queueDepth: [1, 64] },
      steps: { clockMHz: 1, packetRateKHz: 0.01, queueDepth: 1 },
      defaultIface: 'ain', visRateScale: 0.3, ioCores: '1 core (Cortex-M33)',
      faults: ['adcSettling', 'spiOverrun', 'eepromPage', 'i2cLockup'],
      model: modelMcu,
      hints: (p) => {
        const ad = calc.adc();
        return {
          clockMHz: `SYSCLK · ISR cost ∝ 1/f · I2C ${p.clockMHz >= 64 ? 'Fm+ 1 MHz' : 'Fm 400 kHz'} capable`,
          packetRateKHz: `ADC frames (all ${S.adc.channels} ch) streamed over USB CDC: ${fmtSI(p.packetRateKHz * 1000)}/s of ${fmtSI(ad.fsOut)}/s max`,
          queueDepth: 'Frame FIFO between DMA half-buffer callback and USB bulk IN',
        };
      },
      nodes: [
        { id: 'afe', x: 20, y: 24, title: 'Analog Front-End', sub: '4–20 mA · RTD · Vref 4.096 V' },
        { id: 'pwr', x: 350, y: 18, w: 230, h: 52, title: 'Power / Clock', sub: (s) => `LDO · RCC · PLL → ${s.params.clockMHz} MHz` },
        { id: 'adc', x: 20, y: 150, title: 'SPI ADC + DAC', sub: '8-ch 16-bit SAR · 2-ch DAC' },
        { id: 'i2cdev', x: 20, y: 300, title: 'I2C Temp + EEPROM', sub: 'TMP117 @0x48 · 24LC256 @0x50' },
        { id: 'mcu', x: 350, y: 130, w: 230, h: 112, title: 'STM32H5 Cortex-M33', sub: 'NVIC · SPI · I2C · SRAM' },
        { id: 'dma', x: 350, y: 300, w: 230, title: 'GPDMA', sub: 'linked-list · circular · HT/TC' },
        { id: 'usb', x: 740, y: 150, w: 200, title: 'USB HS (CDC-ACM)', sub: 'bulk IN 0x81 · 512 B packets' },
        { id: 'host', x: 740, y: 300, w: 200, title: 'Host PC', sub: (s) => (s.os === 'windows' ? 'usbser.sys → COMx' : 'cdc_acm → /dev/ttyACM0') },
      ],
      links: [
        { id: 'ain', label: 'Analog In CH0–7', pts: [[105, 82], [105, 150]], color: C.pink, viz: { kind: 'adc' }, weight: 1.4 },
        { id: 'clk', label: 'Clock Tree', pts: [[465, 70], [465, 130]], color: C.violet, viz: { kind: 'clock' }, weight: 0.5 },
        { id: 'spi', label: 'SPI 20 MHz', pts: [[190, 172], [350, 172]], color: C.amber, viz: { kind: 'spi' }, dir: 'both', weight: 1.6 },
        { id: 'drdy', label: 'BUSY / DRDY#', pts: [[190, 200], [350, 200]], color: C.red, viz: { kind: 'adc' }, weight: 0.5 },
        { id: 'i2c', label: 'I2C 400k', pts: [[190, 322], [290, 322], [290, 226], [350, 226]], color: C.cyan, viz: { kind: 'i2c', mode: 'sensor' }, dir: 'both', weight: 0.6 },
        { id: 'dmabus', label: 'AHB → SRAM', pts: [[465, 300], [465, 242]], color: C.blue, viz: { kind: 'bus', bus: 'ahb' } },
        { id: 'usbcdc', label: 'USB HS Bulk', pts: [[580, 179], [740, 179]], color: C.green, viz: { kind: 'bus', bus: 'usbcdc' } },
        { id: 'usbhost', label: 'CDC-ACM', pts: [[840, 208], [840, 300]], color: C.green, viz: { kind: 'bus', bus: 'usbcdc' } },
      ],
    },

    touch: {
      id: 'touch', tier: 'Lv.2', name: 'Capacitive Touch Terminal', short: 'Touch Terminal', chip: 'mutual-cap · 120/240 Hz', view: [960, 400],
      defaults: () => ({ clockMHz: 48, packetRateKHz: 0.24, queueDepth: 4 }),
      limits: { clockMHz: [8, 200], packetRateKHz: [0.01, 1], queueDepth: [1, 32] },
      steps: { clockMHz: 1, packetRateKHz: 0.01, queueDepth: 1 },
      defaultIface: 'scan', visRateScale: 20, ioCores: 'host SoC core',
      faults: ['chargerNoise', 'palmOff', 'touchIntStorm', 'touchBusSlow'],
      model: modelTouch,
      hints: (p) => ({
        clockMHz: 'Touch controller DSP clock (filtering, blob detection, tracking)',
        packetRateKHz: `HID report rate: ${(p.packetRateKHz * 1000).toFixed(0)} Hz (0.12 = 120 Hz, 0.24 = 240 Hz)`,
        queueDepth: 'Report FIFO inside the touch controller (host late → oldest frame dropped)',
      }),
      nodes: [
        { id: 'matrix', x: 20, y: 24, w: 210, h: 130, title: 'Mutual-Cap Touch Matrix', sub: '32 Tx × 18 Rx · ITO sensor' },
        { id: 'tcon', x: 20, y: 300, w: 210, title: 'Display / TCON', sub: 'VSYNC · LCD noise source' },
        { id: 'dsp', x: 320, y: 24, w: 240, h: 130, title: 'Touch Controller DSP', sub: 'baseline · IIR · palm rejection · tracking' },
        { id: 'pm', x: 320, y: 300, w: 240, title: 'Power / Wake', sub: 'doze 20 Hz ↔ active 240 Hz' },
        { id: 'host', x: 660, y: 120, w: 280, h: 130, title: 'Host SoC', sub: (s) => (s.os === 'windows' ? 'hidi2c / hidspicx → win32k' : 'i2c-hid / spi-hid → hid-multitouch') },
      ],
      links: [
        { id: 'scan', label: 'Tx/Rx Scan (ΔC)', pts: [[230, 89], [320, 89]], color: C.pink, viz: { kind: 'touch' }, dir: 'both', weight: 1.8 },
        { id: 'vsync', label: 'VSYNC / noise', pts: [[125, 300], [125, 154]], color: C.gray, viz: { kind: 'bus', bus: 'vsync' }, weight: 0.5 },
        { id: 'wake', label: 'Wake / Doze', pts: [[440, 300], [440, 154]], color: C.violet, viz: { kind: 'bus', bus: 'touchpm' }, dir: 'both', weight: 0.4 },
        { id: 'int', label: 'INT# Wake', pts: [[560, 60], [610, 60], [610, 150], [660, 150]], color: C.red, viz: { kind: 'i2c', mode: 'touch' }, weight: 0.6 },
        { id: 'hid', label: (s) => (s.touchBus === 'spi' ? 'HID-over-SPI' : 'HID-over-I2C'), pts: [[560, 120], [590, 120], [590, 215], [660, 215]], color: C.cyan, viz: (s) => (s.touchBus === 'spi' ? { kind: 'spi' } : { kind: 'i2c', mode: 'touch' }), weight: 1.2 },
      ],
    },

    hdd: {
      id: 'hdd', tier: 'Lv.3', name: 'Enterprise Cold Storage HDD', short: 'Cold Storage HDD', chip: 'SATA/SAS · servo · LDPC', view: [980, 400],
      defaults: () => ({ clockMHz: 800, packetRateKHz: 0.15, queueDepth: 32 }),
      limits: { clockMHz: [100, 2000], packetRateKHz: [0.01, 2], queueDepth: [1, 256] },
      steps: { clockMHz: 1, packetRateKHz: 0.01, queueDepth: 1 },
      defaultIface: 'vcm', visRateScale: 8, ioCores: '4 I/O cores',
      faults: ['hddNcqOff', 'servoPid', 'rotVib', 'ldpcFail'],
      model: modelHdd,
      hints: (p) => ({
        clockMHz: 'Drive SoC (Cortex-R) clock: not the bottleneck on a mechanical drive',
        packetRateKHz: `Offered random 4 KiB IOPS: ${fmtSI(p.packetRateKHz * 1000)}`,
        queueDepth: 'Host queue depth (SATA NCQ uses ≤ 32 tags, SAS TCQ more)',
      }),
      nodes: [
        { id: 'host', x: 20, y: 24, w: 190, title: 'Host / HBA', sub: (s) => (s.os === 'windows' ? 'storahci / SAS miniport' : 'libata ahci / mpt3sas') },
        { id: 'soc', x: 290, y: 120, w: 230, h: 120, title: 'Drive SoC (Cortex-R)', sub: 'SATA/SAS link · NCQ scheduler' },
        { id: 'cache', x: 290, y: 300, w: 230, title: 'DRAM Cache', sub: 'read-ahead · write cache' },
        { id: 'servo', x: 610, y: 24, w: 200, title: 'Servo · VCM', sub: 'PID seek · RV sensors' },
        { id: 'rw', x: 610, y: 300, w: 200, title: 'R/W Channel', sub: 'PRML · LDPC soft decode' },
        { id: 'media', x: 850, y: 120, w: 110, h: 120, title: 'Platters', sub: '7200 rpm' },
      ],
      links: [
        { id: 'sata', label: 'SATA 6G / SAS 12G', pts: [[210, 53], [250, 53], [250, 160], [290, 160]], color: C.cyan, viz: { kind: 'bus', bus: 'sata' }, dir: 'both', weight: 1.2 },
        { id: 'ncq', label: 'NCQ → seek', pts: [[520, 150], [565, 150], [565, 53], [610, 53]], color: C.amber, viz: { kind: 'ncq' } },
        { id: 'cachebus', label: 'DRAM', pts: [[405, 240], [405, 300]], color: C.violet, viz: { kind: 'bus', bus: 'hddcache' }, dir: 'both', weight: 0.7 },
        { id: 'vcm', label: 'VCM PID', pts: [[810, 53], [905, 53], [905, 120]], color: C.green, viz: { kind: 'servo' } },
        { id: 'rwch', label: 'Read-back', pts: [[905, 240], [905, 329], [810, 329]], color: C.pink, viz: { kind: 'ldpc' } },
        { id: 'rwsoc', label: 'Decoded sectors', pts: [[610, 329], [560, 329], [560, 215], [520, 215]], color: C.blue, viz: { kind: 'ldpc' } },
      ],
    },

    ssd: {
      id: 'ssd', tier: 'Lv.4', name: 'NVMe SSD / FPGA Capture', short: 'NVMe SSD / FPGA', chip: 'PCIe Gen4/5 · ONFI', view: [960, 400],
      defaults: () => ({ clockMHz: 2000, packetRateKHz: 300, queueDepth: 64 }),
      limits: { clockMHz: [100, 4000], packetRateKHz: [0.01, 5000], queueDepth: [1, 4096] },
      steps: { clockMHz: 1, packetRateKHz: 0.01, queueDepth: 1 },
      defaultIface: 'pcie', visRateScale: 0.05, ioCores: '4 I/O cores',
      faults: ['ssdIrqStorm', 'nandGcFull', 'pcieDowntrain', 'fpgaRingOverflow'],
      model: modelSsd,
      hints: (p) => ({
        clockMHz: 'Controller cores (FTL / DMA engine throughput)',
        packetRateKHz: `Offered load: ${fmtSI(p.packetRateKHz * 1000)} IOPS × 4 KiB = ${fmtRate(p.packetRateKHz * 1000 * 4096)}`,
        queueDepth: 'Outstanding commands per NVMe SQ',
      }),
      nodes: [
        { id: 'cpu', x: 20, y: 24, w: 200, title: 'Host CPU', sub: (s) => (s.os === 'windows' ? 'Storport + stornvme.sys' : 'blk-mq + nvme-pci') },
        { id: 'hostmem', x: 20, y: 170, w: 200, title: 'Host DRAM', sub: 'SQ/CQ rings · C2H buffers' },
        { id: 'fpga', x: 20, y: 310, w: 200, title: 'FPGA Capture Card', sub: 'PCIe C2H DMA · 2 GB/s stream' },
        { id: 'ctrl', x: 390, y: 120, w: 220, h: 120, title: 'NVMe SSD Controller', sub: 'DMA · FTL · LDPC ECC' },
        { id: 'cache', x: 390, y: 310, w: 220, title: 'DDR4 Mapping Table', sub: 'L2P · write buffer' },
        { id: 'media', x: 760, y: 90, w: 180, h: 180, title: 'NAND Flash', sub: '4 ch × 4 die · ONFI 5.0' },
      ],
      links: [
        { id: 'pcie', label: (s) => `PCIe Gen${s.pcieGen} x${s.pcieLanes}`, pts: [[220, 53], [300, 53], [300, 150], [390, 150]], color: C.cyan, viz: { kind: 'pcie' }, dir: 'both', weight: 1.2 },
        { id: 'dma', label: 'DMA Ring (SQ/CQ)', pts: [[390, 210], [320, 210], [320, 199], [220, 199]], color: C.amber, viz: { kind: 'pcie' }, dir: 'both' },
        { id: 'c2h', label: 'C2H Descriptor Ring', pts: [[120, 310], [120, 228]], color: C.pink, viz: { kind: 'dmaring' }, weight: 1.2 },
        { id: 'cachebus', label: 'DDR4', pts: [[500, 240], [500, 310]], color: C.violet, viz: { kind: 'bus', bus: 'l2p' }, dir: 'both', weight: 0.7 },
        { id: 'flash', label: 'FTL / GC', pts: [[610, 150], [760, 150]], color: C.green, viz: { kind: 'pcie' }, dir: 'both' },
        { id: 'onfi', label: 'ONFI bus', pts: [[610, 215], [760, 215]], color: C.blue, viz: { kind: 'onfi' }, dir: 'both' },
      ],
    },

    edge: {
      id: 'edge', tier: 'Lv.5', name: 'Multi-Camera Edge AI', short: 'Edge AI / ADAS', chip: '4× CSI-2 · NPU · CAN-FD', view: [980, 400],
      defaults: () => ({ clockMHz: 600, packetRateKHz: 46, queueDepth: 4 }),
      limits: { clockMHz: [100, 1500], packetRateKHz: [1, 200], queueDepth: [2, 16] },
      steps: { clockMHz: 1, packetRateKHz: 0.1, queueDepth: 1 },
      defaultIface: 'csi', visRateScale: 0.1, ioCores: '8 Cortex-A cores',
      faults: ['csiCrc', 'zeroCopyOff', 'nocStarve', 'canBusOff'],
      model: modelEdge,
      hints: (p) => {
        const e = calc.edge(S, p);
        return {
          clockMHz: 'ISP pixel clock (2 px/clk pipes)',
          packetRateKHz: `CSI-2 line packets per camera: ${fmtSI(e.lineRate)}/s ≈ ${e.fps.toFixed(1)} fps at 1920×1536 RAW12`,
          queueDepth: 'dma-buf pool depth per camera (V4L2 buffers in flight)',
        };
      },
      nodes: [
        { id: 'cams', x: 20, y: 24, w: 150, h: 250, title: '4× Cameras', sub: 'GMSL2 · RAW12', grid: { n: 4, cols: 1, w: 120, h: 36, x0: 15, y0: 48, gapY: 12, label: (i) => `CAM${i} → VC${i}` } },
        { id: 'deser', x: 230, y: 110, w: 170, title: 'Deserializer', sub: 'GMSL2 → CSI-2 · VC mux' },
        { id: 'isp', x: 470, y: 24, w: 190, title: 'ISP', sub: 'debayer · HDR · 3A stats' },
        { id: 'noc', x: 470, y: 170, w: 190, title: 'NoC / AXI', sub: 'QoS · BW regulators' },
        { id: 'ddr', x: 470, y: 310, w: 190, title: 'LPDDR5X', sub: 'dma-buf heap · 8533 MT/s' },
        { id: 'npu', x: 740, y: 24, w: 220, title: 'GPU / NPU', sub: 'perception DNN · INT8' },
        { id: 'can', x: 740, y: 310, w: 220, title: 'CAN-FD Controller', sub: '500 kbit/s · 2 Mbit/s data' },
      ],
      links: [
        { id: 'gmsl', label: 'GMSL2 ×4', pts: [[170, 139], [230, 139]], color: C.gray, viz: { kind: 'bus', bus: 'gmsl' }, weight: 1.2 },
        { id: 'csi', label: 'CSI-2 VC0–VC3', pts: [[400, 139], [435, 139], [435, 53], [470, 53]], color: C.pink, viz: { kind: 'csi2' }, weight: 1.6 },
        { id: 'ispnoc', label: 'AXI', pts: [[565, 82], [565, 170]], color: C.amber, viz: { kind: 'bus', bus: 'noc' }, weight: 1.2 },
        { id: 'ddrlink', label: 'dma-buf', pts: [[565, 228], [565, 310]], color: C.blue, viz: { kind: 'dmabuf' }, dir: 'both', weight: 1.4 },
        { id: 'npulink', label: 'import fd', pts: [[660, 199], [700, 199], [700, 53], [740, 53]], color: C.green, viz: { kind: 'dmabuf' }, weight: 1.2 },
        { id: 'canlink', label: 'CAN-FD', pts: [[850, 82], [850, 310]], color: C.cyan, viz: { kind: 'canfd' }, dir: 'both', weight: 0.6 },
      ],
    },

    ai: {
      id: 'ai', tier: 'Lv.6', name: 'Cloud AI Server Cluster', short: 'AI Cluster', chip: '8× GPU · RDMA · CPO · MW', view: [980, 400],
      defaults: () => ({ clockMHz: 2100, packetRateKHz: 1500, queueDepth: 256 }),
      limits: { clockMHz: [500, 4000], packetRateKHz: [1, 6000], queueDepth: [1, 4096] },
      steps: { clockMHz: 1, packetRateKHz: 1, queueDepth: 1 },
      defaultIface: 'p2p', visRateScale: 0.01, ioCores: '8 host cores',
      faults: ['gpuDirectOff', 'cpoEye', 'bmcThermal', 'gpuUncoalesced', 'gpuOccupancy'],
      model: modelAi,
      hints: (p) => ({
        clockMHz: 'NIC / DPU packet-engine clock',
        packetRateKHz: `${fmtSI(p.packetRateKHz * 1000)} RDMA msgs/s × 64 KiB = ${fmtRate(p.packetRateKHz * 1000 * 65536)} offered`,
        queueDepth: 'Outstanding work requests per QP (send queue depth)',
      }),
      nodes: [
        { id: 'cpu', x: 20, y: 20, w: 170, title: 'Host CPU', sub: 'NCCL ctrl · verbs' },
        { id: 'hostmem', x: 20, y: 130, w: 170, title: 'Host DRAM', sub: 'pinned bounce buffers' },
        { id: 'bmc', x: 20, y: 300, w: 170, title: 'BMC', sub: 'SMBus · Redfish · IPMI' },
        { id: 'sw', x: 260, y: 20, w: 220, title: 'PCIe Gen5 / CXL Switch', sub: 'P2P · ACS · CXL.mem' },
        { id: 'gpus', x: 260, y: 140, w: 300, h: 180, title: '8× GPU / TPU', sub: 'NVLink mesh · HBM', kind: 'gpus', grid: { n: 8, cols: 4, w: 56, h: 38, x0: 18, y0: 48, gapY: 16, mesh: true, label: (i) => `GPU${i}` } },
        { id: 'nic', x: 620, y: 20, w: 170, title: 'RDMA NIC', sub: 'RoCEv2 · GPUDirect' },
        { id: 'cpo', x: 620, y: 170, w: 170, title: 'CPO Optical Engine', sub: 'PAM4 · 1.6 Tb/s' },
        { id: 'fabric', x: 830, y: 170, w: 130, title: 'Optical Fabric', sub: '→ remote rack' },
        { id: 'hbm', x: 620, y: 300, w: 170, title: 'HBM3e Stacks', sub: '~3.35 TB/s per GPU' },
      ],
      links: [
        { id: 'pcie5', label: 'PCIe Gen5 / CXL', pts: [[190, 49], [260, 49]], color: C.blue, viz: { kind: 'bus', bus: 'cxl' }, dir: 'both', weight: 0.6 },
        { id: 'swgpu', label: 'PCIe P2P', pts: [[370, 78], [370, 140]], color: C.cyan, viz: { kind: 'rdma' }, dir: 'both' },
        { id: 'swnic', label: 'PCIe → NIC', pts: [[480, 36], [620, 36]], color: C.cyan, viz: { kind: 'rdma' } },
        { id: 'p2p', label: 'GPUDirect RDMA', pts: [[560, 180], [592, 180], [592, 66], [620, 66]], color: C.green, viz: { kind: 'rdma' }, active: (s) => s.gpuDirect, weight: 1.4 },
        { id: 'bounce', label: 'Bounce copy', pts: [[260, 232], [225, 232], [225, 159], [190, 159]], color: C.amber, viz: { kind: 'rdma' }, active: (s) => !s.gpuDirect, weight: 1.3 },
        { id: 'cpucopy', label: 'memcpy', pts: [[105, 130], [105, 78]], color: C.amber, viz: { kind: 'rdma' }, active: (s) => !s.gpuDirect },
        { id: 'nvlink', label: 'NVLink', pts: [[285, 306], [535, 306]], color: C.violet, viz: { kind: 'bus', bus: 'nvlink' }, dir: 'both' },
        { id: 'serdes', label: '224G SerDes', pts: [[705, 78], [705, 170]], color: C.cyan, viz: { kind: 'rdma' } },
        { id: 'optical', label: 'Optical PAM4', pts: [[790, 199], [830, 199]], color: C.pink, viz: { kind: 'rdma' }, dir: 'both' },
        { id: 'smbus', label: 'SMBus', pts: [[190, 329], [232, 329], [232, 292], [260, 292]], color: C.amber, viz: { kind: 'i2c', mode: 'smbus' }, weight: 0.5 },
        { id: 'hbm', label: 'HBM / SM', pts: [[560, 290], [590, 290], [590, 329], [620, 329]], color: C.violet, viz: { kind: 'gpu' }, dir: 'both', weight: 1.2 },
      ],
    },
  };

  /* =====================================================================
   * FAULTS (each fault: symptom, inject, resolved predicate, decoy + correct fix)
   * ===================================================================== */
  const setParams = (...a) => K.setParams(...a);
  const FAULTS = {
    /* ---------------- Lv.1 industrial MCU ---------------- */
    adcSettling: {
      product: 'mcu', name: 'ADC Settling Error', title: 'High-Z Sensor → ADC Settling Error', focus: 'ain',
      links: ['ain', 'spi'], nodes: ['afe', 'adc'],
      symptom: 'A 10 kΩ thermocouple amplifier drives the SAR input directly. With 400 ns acquisition the 40 pF sample cap (τ ≈ 416 ns) cannot settle: each channel reads part of the PREVIOUS channel (crosstalk) and ENOB collapses.',
      inject: (s) => { s.adc.rsrcOhm = 10000; s.adc.tacqNs = 400; },
      resolved: () => calc.adc().settleErrLsb < 0.5,
      fixes: [
        { label: 'Enable 16× oversampling', correct: false, apply: (s) => { s.adc.osr = 16; }, explain: 'Oversampling averages random noise (+6 dB per 4×) but settling error is a deterministic, signal-dependent error: averaging the same wrong value 16 times is still wrong.' },
        { label: 'Add op-amp buffer + RC kickback filter', correct: true, apply: (s) => { s.adc.rsrcOhm = 50; }, explain: 'A low-output-impedance driver (plus a small RC that supplies the kickback charge) cuts τ to ~18 ns, so the cap settles to < ½ LSB well inside t_ACQ. Alternative: lengthen t_ACQ ≥ (N+1)·ln2·τ at the cost of throughput.' },
      ],
    },
    spiOverrun: {
      product: 'mcu', name: 'SPI Overrun (no DMA)', title: 'Disable GPDMA → SPI Overrun', focus: 'spi',
      links: ['spi', 'dmabus'], nodes: ['adc', 'dma'],
      symptom: 'ADC samples are copied by the CPU in a per-sample RXNE interrupt; at hundreds of kSPS the ISR cannot keep up → OVR flag, lost samples, CPU ~100%.',
      inject: (s) => { s.spiDma = false; setParams({ packetRateKHz: 100 }, true); },
      resolved: (s) => s.spiDma,
      fixes: [
        { label: 'Increase SPI clock', correct: false, explain: 'A faster SCK delivers samples even faster. The bottleneck is per-sample interrupt overhead, not the wire.' },
        { label: 'Enable GPDMA Circular Double-Buffer', correct: true, apply: (s) => { s.spiDma = true; }, explain: 'GPDMA streams samples into a ping-pong buffer; the CPU only services Half-Transfer / Transfer-Complete IRQs (2 per 512 samples).' },
      ],
    },
    eepromPage: {
      product: 'mcu', name: 'EEPROM Page Rollover', title: 'Write 80 B across EEPROM page', focus: 'i2c',
      links: ['i2c'], nodes: ['i2cdev'],
      symptom: 'Calibration data (80 bytes) is written to the 24LC256 at 0x0030 in ONE I2C transaction. The device has 64-byte pages: the internal address counter wraps to the start of the page and silently overwrites 0x0000–0x002F.',
      inject: (s) => { s.eepromPageAware = false; },
      resolved: (s) => s.eepromPageAware,
      fixes: [
        { label: 'Raise I2C to 1 MHz Fm+', correct: false, explain: 'Bus speed does not change the page-buffer architecture (and a 24LC256 is only rated for 400 kHz). The data still wraps.' },
        { label: 'Split at page boundary + ACK polling', correct: true, apply: (s) => { s.eepromPageAware = true; }, explain: 'Chunk writes so none crosses a 64-byte boundary, and after each STOP poll the device (START + 0xA0) until it ACKs again (internal write cycle t_WR ≤ 5 ms) before sending the next chunk.' },
      ],
    },
    i2cLockup: {
      product: 'mcu', name: 'I2C Bus Lockup', title: 'Inject I2C Bus Lockup', focus: 'i2c',
      links: ['i2c'], nodes: ['i2cdev'],
      symptom: 'The MCU reset in the middle of a read while the TMP117 was driving a 0: SDA is held LOW forever, the master sees BUS BUSY and every transfer times out.',
      inject: (s) => { s.i2cStuck = true; },
      resolved: (s) => !s.i2cStuck,
      fixes: [
        { label: 'Soft-reset I2C peripheral (PE 0→1)', correct: false, explain: 'Resetting the MCU-side controller does not help: the SLAVE still holds SDA low because its shift register is waiting for more SCL edges.' },
        { label: 'Send 9-Clock Recovery Pulse', correct: true, apply: () => K.startI2cRecovery(), explain: 'Switch SCL to GPIO, clock up to 9 pulses until the slave shifts out its byte and releases SDA, then generate a STOP (I2C spec UM10204 §3.1.16).' },
      ],
    },

    /* ---------------- Lv.2 touch terminal ---------------- */
    chargerNoise: {
      product: 'touch', name: 'Charger Common-Mode Noise', title: 'Plug in a noisy charger', focus: 'scan',
      links: ['scan'], nodes: ['matrix', 'dsp'],
      symptom: 'A cheap USB charger injects common-mode noise at ~150 kHz, right on the fixed Tx drive frequency. ΔC frames fill with stripes along the Rx lines and the tracker reports ghost touches.',
      inject: (s) => { s.chargerNoise = true; s.freqHop = false; },
      resolved: (s) => s.freqHop,
      fixes: [
        { label: 'Raise the touch threshold ×3', correct: false, explain: 'Ghosts disappear only together with light touches, gloves and stylus hover: sensitivity is traded for noise, the root cause stays.' },
        { label: 'Enable Tx frequency hopping', correct: true, apply: (s) => { s.freqHop = true; }, explain: 'The controller periodically scans with Tx off ("listen" frames), scores the noise in each candidate frequency bin and hops to the quietest one; combined with a narrow-band demodulator the charger noise is rejected.' },
      ],
    },
    palmOff: {
      product: 'touch', name: 'Palm Rejection Disabled', title: 'Disable palm rejection', focus: 'scan',
      links: ['scan', 'hid'], nodes: ['dsp'],
      symptom: 'A resting palm creates a large blob; without classification the tracker splits it into several contacts and the OS sees random taps and zooms.',
      inject: (s) => { s.palmReject = false; s.palmPresent = true; },
      resolved: (s) => s.palmReject,
      fixes: [
        { label: 'Lower the report rate to 60 Hz', correct: false, explain: 'Fewer reports just deliver the same false contacts less often (and add latency).' },
        { label: 'Enable palm rejection (area + shape)', correct: true, apply: (s) => { s.palmReject = true; }, explain: 'Blobs whose node count / major-axis exceed the finger model are classified as palm and reported with Confidence = 0 (HID Digitizer usage) so the OS ignores them.' },
      ],
    },
    touchIntStorm: {
      product: 'touch', name: 'INT# Interrupt Storm', title: 'Trigger INT# Interrupt Storm', focus: 'int', storm: true,
      links: ['int'], nodes: ['host'],
      symptom: 'Host GPIO is LEVEL-triggered and the driver returns from the ISR without reading the report, so INT# never de-asserts: the host re-enters the ISR forever (livelock).',
      inject: (s) => { s.intTrigger = 'level'; s.intAckDeferred = false; },
      resolved: (s) => s.intTrigger === 'edge' && s.intAckDeferred,
      osNote: {
        windows: '⚠ Level-triggered GPIO never cleared: ISR re-enters at DIRQL, DPCs starve (DPC_WATCHDOG_VIOLATION risk).',
        linux: '⚠ Level IRQ never cleared: the kernel may disable it ("irq N: nobody cared"); use IRQF_ONESHOT + threaded handler.',
      },
      fixes: [
        { label: 'Raise the GPIO IRQ priority', correct: false, explain: 'Higher priority makes the storm pre-empt even more work; INT# is still never cleared.' },
        { label: 'Read report in threaded IRQ (IRQF_ONESHOT)', correct: true, apply: (s) => { s.intTrigger = 'edge'; s.intAckDeferred = true; }, explain: 'Mask the line in the top half, read the HID report over I2C/SPI in the threaded handler (reading clears INT#), then unmask: exactly what IRQF_ONESHOT / KMDF passive-level interrupts do.' },
      ],
    },
    touchBusSlow: {
      product: 'touch', name: 'I2C Stuck at 100 kHz', title: 'Weak pull-ups → 100 kHz I2C', focus: 'hid',
      links: ['hid'], nodes: ['host'],
      symptom: '10 kΩ pull-ups on a 100 pF bus give t_r ≈ 850 ns, so firmware falls back to Standard-mode 100 kHz. A 64-byte HID report then takes ~6 ms: 240 Hz reports no longer fit, latency and dropped frames explode.',
      inject: (s) => { s.touchBus = 'i2c100'; setParams({ packetRateKHz: 0.24 }, true); },
      resolved: (s) => s.touchBus === 'i2c1m' || s.touchBus === 'spi',
      fixes: [
        { label: 'Increase report rate to 360 Hz', correct: false, apply: () => setParams({ packetRateKHz: 0.36 }, true), explain: 'The bus is already saturated; more reports only grow the backlog.' },
        { label: 'Stronger pull-ups → Fm+ 1 MHz (or HID-over-SPI)', correct: true, apply: (s) => { s.touchBus = 'i2c1m'; }, explain: 'Fm+ needs t_r ≤ 120 ns: R_p ≈ t_r / (0.8473·C_b) ≈ 1.4 kΩ for 100 pF (use 2.2 kΩ with lower C or a current-source pull-up). For 240 Hz+ with pen data, HID-over-SPI removes the bottleneck entirely.' },
      ],
    },

    /* ---------------- Lv.3 HDD ---------------- */
    hddNcqOff: {
      product: 'hdd', name: 'NCQ Disabled', title: 'Disable NCQ (FIFO seeks)', focus: 'ncq',
      links: ['ncq'], nodes: ['soc'],
      symptom: 'The drive services random requests strictly in arrival order: the head zig-zags across the platter and waits ~½ rotation per I/O.',
      inject: (s) => { s.ncq = false; },
      resolved: (s) => s.ncq,
      fixes: [
        { label: 'Raise drive SoC clock', correct: false, apply: () => setParams({ clockMHz: 1600 }, true), explain: 'The HDD is mechanically bound (seek + rotational latency); a faster SoC changes nothing.' },
        { label: 'Enable NCQ (RPO reordering)', correct: true, apply: (s) => { s.ncq = true; }, explain: 'Native Command Queuing (READ/WRITE FPDMA QUEUED, 32 tags) lets the firmware reorder by rotational position: shortest access time first.' },
      ],
    },
    servoPid: {
      product: 'hdd', name: 'Servo PID Mis-tuned', title: 'Mis-tune servo PID gains', focus: 'vcm',
      links: ['vcm'], nodes: ['servo'],
      symptom: 'A firmware update raised Kp and cut Kd: the VCM seek now overshoots by ~50% and rings. The position error stays outside the write-inhibit window, so writes are retried on the next revolution.',
      inject: (s) => { s.servo = { kp: 160, ki: 4, kd: 5 }; },
      resolved: () => calc.servo().overshoot < 0.1,
      fixes: [
        { label: 'Increase spindle speed', correct: false, explain: 'Spindle speed does not change the actuator loop dynamics: the head still rings for the same time, just with more sectors passing under it.' },
        { label: 'Retune PID: Kp 40 · Ki 4 · Kd 11 (ζ ≈ 0.85)', correct: true, apply: (s) => { s.servo = { kp: 40, ki: 4, kd: 11 }; }, explain: 'For x″ = u with PD control, ω_n = √Kp and ζ = Kd / (2√Kp). Restoring damping (ζ ≈ 0.7–0.9) brings overshoot under 5% and settling inside the write window; real drives add notch filters for arm resonances and switch to a track-follow controller near the target.' },
      ],
    },
    rotVib: {
      product: 'hdd', name: 'Rotational Vibration', title: 'Neighbor drives shake the chassis', focus: 'vcm',
      links: ['vcm', 'rwch'], nodes: ['servo', 'media'],
      symptom: '60 drives in a JBOD seek at once: rotational vibration rocks the enclosure, the position error signal (PES) exceeds the off-track limit and throughput drops by 50%+.',
      inject: (s) => { s.rvDisturb = true; s.rvFeedForward = false; },
      resolved: (s) => !s.rvDisturb || s.rvFeedForward,
      fixes: [
        { label: 'Disable the drive write cache', correct: false, explain: 'Write caching changes when data reaches the media, not whether the head can stay on track.' },
        { label: 'Enable RV feed-forward (accelerometers)', correct: true, apply: (s) => { s.rvFeedForward = true; }, explain: 'Enterprise drives carry RV sensors; the servo firmware feeds the measured angular acceleration forward into the VCM current, cancelling the disturbance before it appears as PES.' },
      ],
    },
    ldpcFail: {
      product: 'hdd', name: 'LDPC Decode Failure', title: 'Weak head → LDPC failures', focus: 'rwch',
      links: ['rwch', 'rwsoc'], nodes: ['rw'],
      symptom: 'A degraded head lowers read-back SNR by 4 dB. Hard-decision LDPC hits the iteration limit on many sectors; each failure costs another revolution and eventually a pending/reallocated sector.',
      inject: (s) => { s.rw = { snrDb: 14, softLdpc: false, weakHead: true }; },
      resolved: () => calc.ldpc().ok,
      fixes: [
        { label: 'Increase NCQ depth to 256', correct: false, apply: () => setParams({ queueDepth: 256 }, true), explain: 'More queued commands just wait on the same failing reads.' },
        { label: 'Soft-decision LDPC + read-retry thresholds', correct: true, apply: (s) => { s.rw.softLdpc = true; }, explain: 'Feeding LLRs (soft information from multiple read thresholds) into the min-sum decoder raises the correctable raw BER several-fold; read-retry shifts the detector thresholds before giving up and remapping the sector.' },
      ],
    },

    /* ---------------- Lv.4 NVMe SSD / FPGA capture ---------------- */
    ssdIrqStorm: {
      product: 'ssd', name: 'NVMe Interrupt Storm', title: 'Trigger Interrupt Storm', focus: 'pcie', storm: true,
      links: ['pcie'], nodes: ['cpu'],
      symptom: '2M IOPS at QD256 with one MSI-X per completion: millions of ISR + DPC / bottom-halves per second; CPUs saturate in interrupt context.',
      inject: (s) => { s.completionMode = 'msix'; setParams({ packetRateKHz: 2000, queueDepth: 256 }, true); },
      resolved: (s) => s.completionMode !== 'msix',
      osNote: {
        windows: '⚠ Interrupt storm: ISR+DPC per completion. Mitigate with NVMe interrupt coalescing / per-core MSI-X.',
        linux: '⚠ Interrupt storm: hardirq per completion. Mitigate with poll_queues + io_uring (HYBRID_)IOPOLL.',
      },
      fixes: [
        { label: 'Increase Queue Depth to 1024', correct: false, apply: () => setParams({ queueDepth: 1024 }, true), explain: 'More outstanding commands means more completions per second, so more interrupts. Latency grows too (Little\'s law).' },
        { label: 'Switch to Hybrid Polling', correct: true, apply: (s) => { s.completionMode = 'hybrid'; }, explain: 'Sleep ≈ ½ the mean completion time, then poll the CQ phase bit: ~90% fewer interrupts, lower latency than pure IRQ, far less CPU burn than pure polling.' },
      ],
    },
    nandGcFull: {
      product: 'ssd', name: 'NAND 90% Full · GC Thrash', title: 'Simulate NAND 90% Full GC', focus: 'flash',
      links: ['flash'], nodes: ['media'],
      symptom: 'Drive filled to 90% without TRIM: every GC victim is still ~90% valid, so each host write drags several page copies (WAF ↑) and foreground GC stalls host I/O.',
      inject: (s) => { s.wearLeveling = false; s.bgGc = false; NAND.fillTo(0.9); },
      resolved: (s) => s.wearLeveling && s.bgGc && NAND.validFrac() < 0.75,
      fixes: [
        { label: 'Increase Queue Depth', correct: false, apply: () => setParams({ queueDepth: Math.min(4096, S.params.queueDepth * 4) }, true), explain: 'Deeper queues only stack more writes behind the GC stall; tail latency gets worse.' },
        { label: 'Enable Wear Leveling + BG GC + TRIM', correct: true, apply: (s) => { s.wearLeveling = true; s.bgGc = true; NAND.trim(0.6); }, explain: 'Host TRIM/Deallocate frees stale LBAs so victims are mostly invalid; background GC reclaims blocks during idle time; dynamic + static wear leveling evens out erase counts.' },
      ],
    },
    pcieDowntrain: {
      product: 'ssd', name: 'PCIe Link Downtrained', title: 'Marginal channel → Gen3 x1', focus: 'pcie',
      links: ['pcie'], nodes: ['ctrl'],
      symptom: 'A marginal riser fails Gen4 equalization: LTSSM falls back to Gen3 and only lane 0 trains. The drive works but caps at ~1 GB/s (~240k IOPS). lspci: "LnkSta: Speed 8GT/s (downgraded), Width x1 (downgraded)".',
      inject: (s) => { s.pcieGen = 3; s.pcieLanes = 1; },
      resolved: (s) => s.pcieGen >= 4 && s.pcieLanes >= 4,
      fixes: [
        { label: 'Increase NVMe queue count', correct: false, explain: 'Queues are a host-side software construct; the physical link is still 1 lane at 8 GT/s.' },
        { label: 'Reseat / replace riser + retrain link', correct: true, apply: (s) => { s.pcieGen = 4; s.pcieLanes = 4; }, explain: 'Fix the channel (insertion loss / crosstalk), then retrain: the LTSSM goes through Recovery.Equalization phases 0–3 to tune TX presets and RX CTLE/DFE, reaching Gen4 x4 again (Linux: setpci Link Control "Retrain Link" or remove/rescan).' },
      ],
    },
    fpgaRingOverflow: {
      product: 'ssd', name: 'C2H Ring Overflow', title: 'FPGA capture ring overflow', focus: 'c2h',
      links: ['c2h'], nodes: ['fpga', 'hostmem'],
      symptom: 'The FPGA streams 2 GB/s into a 32-descriptor C2H ring with one MSI per descriptor. Any scheduling jitter (> 1 ms) lets the hardware head lap the driver\'s tail: descriptors are overwritten and frames are lost.',
      inject: (s) => { s.ring = { size: 32, coalesce: 1, mode: 'irq' }; },
      resolved: () => calc.ring().dropRate === 0,
      fixes: [
        { label: 'Use 4 KiB descriptors instead of 64 KiB', correct: false, apply: () => {}, explain: '16× more descriptors per second makes it worse: more interrupts and the ring covers even less time.' },
        { label: 'Ring 1024 desc + coalesce 32 IRQs', correct: true, apply: (s) => { s.ring = { size: 1024, coalesce: 32, mode: 'irq' }; }, explain: 'Size the ring to cover worst-case consumer latency (slots ≥ rate × jitter) and moderate interrupts (one MSI per N descriptors or a timer). For hard real-time capture, a pinned polling thread (isolcpus) removes the jitter.' },
      ],
    },

    /* ---------------- Lv.5 edge AI ---------------- */
    csiCrc: {
      product: 'edge', name: 'CSI-2 CRC Errors (lane skew)', title: 'Long FPC cable → lane skew', focus: 'csi',
      links: ['csi'], nodes: ['deser', 'isp'],
      symptom: 'A longer FPC introduces inter-lane skew at 2.0 Gbps/lane. Long packets on VC2 arrive with payload CRC errors; the ISP drops the whole frame, so camera 2 effectively runs at a few fps.',
      inject: (s) => { s.csiSiFault = true; s.csiDeskew = false; },
      resolved: (s) => !s.csiSiFault || s.csiDeskew,
      fixes: [
        { label: 'Raise ISP clock to 1.2 GHz', correct: false, apply: () => setParams({ clockMHz: 1200 }, true), explain: 'The corruption happens on the wire before the ISP; processing faster does not fix bad CRCs.' },
        { label: 'Run D-PHY deskew calibration', correct: true, apply: (s) => { s.csiDeskew = true; }, explain: 'D-PHY v1.2+ sends a deskew burst (a known 0101 pattern) at link start; the receiver aligns each lane\'s sampling clock phase. If margin is still low, drop the lane rate or shorten the channel.' },
      ],
    },
    zeroCopyOff: {
      product: 'edge', name: 'memcpy Between ISP and NPU', title: 'Break zero-copy (memcpy frames)', focus: 'ddrlink',
      links: ['ddrlink', 'npulink'], nodes: ['ddr'],
      symptom: 'The perception app copies every ISP output frame into a separate NPU buffer: LPDDR5X traffic doubles, Cortex-A cores burn on memcpy and end-to-end latency grows by a frame.',
      inject: (s) => { s.zeroCopy = false; },
      resolved: (s) => s.zeroCopy,
      fixes: [
        { label: 'Use more memcpy threads', correct: false, explain: 'Parallel copies hit the same DRAM bandwidth wall and steal bandwidth from the ISP and NPU.' },
        { label: 'Share frames via dma-buf (EXPBUF → import fd)', correct: true, apply: (s) => { s.zeroCopy = true; }, explain: 'V4L2 exports each capture buffer as a dma-buf fd (VIDIOC_EXPBUF / V4L2_MEMORY_DMABUF); the NPU/GPU driver imports the same physical pages. Sync with dma-fence instead of copying.' },
      ],
    },
    nocStarve: {
      product: 'edge', name: 'NoC Starvation', title: 'NPU bursts starve the ISP', focus: 'ispnoc',
      links: ['ispnoc', 'ddrlink'], nodes: ['noc', 'isp'],
      symptom: 'A large DNN layer issues long read bursts; with best-effort arbitration the ISP\'s write FIFO overflows (real-time traffic waits behind bulk traffic) and frames are dropped.',
      inject: (s) => { s.npuBurst = true; s.nocQos = false; },
      resolved: (s) => s.nocQos,
      fixes: [
        { label: 'Increase the ISP line-buffer depth', correct: false, apply: () => setParams({ queueDepth: 16 }, true), explain: 'A bigger buffer delays the overflow by a few lines; under sustained contention it still overflows.' },
        { label: 'Configure NoC QoS: ISP real-time class + NPU BW regulator', correct: true, apply: (s) => { s.nocQos = true; }, explain: 'Give the ISP master a higher QoS priority / urgency signal and cap the NPU with a bandwidth regulator so isochronous camera traffic always meets its deadline.' },
      ],
    },
    canBusOff: {
      product: 'edge', name: 'CAN-FD Bus-Off', title: 'Remove CAN termination', focus: 'canlink',
      links: ['canlink'], nodes: ['can'],
      symptom: 'One 120 Ω terminator is missing: reflections corrupt the fast 2 Mbit/s data phase, every frame ends in an error frame, TEC climbs by 8 per error to > 255 and the controller goes BUS-OFF: object lists stop reaching the vehicle.',
      inject: (s) => { s.canTerm = false; },
      resolved: (s) => s.canTerm && s.canTec < 128,
      fixes: [
        { label: 'Raise data-phase bitrate to 5 Mbit/s', correct: false, explain: 'Shorter bits are even less tolerant of reflections and ringing.' },
        { label: 'Add 120 Ω termination + bus-off recovery', correct: true, apply: (s) => { s.canTerm = true; s.canTec = 0; }, explain: 'Terminate both ends (2 × 120 Ω ≈ 60 Ω between CAN_H/CAN_L). Bus-off recovery requires 128 occurrences of 11 recessive bits; Linux: ip link set can0 type can restart-ms 100.' },
      ],
    },

    /* ---------------- Lv.6 AI cluster ---------------- */
    gpuDirectOff: {
      product: 'ai', name: 'GPUDirect Broken', title: 'Break GPUDirect (Host Bounce)', focus: 'p2p',
      links: ['bounce', 'cpucopy'], nodes: ['hostmem'],
      symptom: 'Peer-memory module missing / ACS forcing P2P upstream: every RDMA send is staged through host DRAM: 2 extra copies, CPU memcpy bound, ~6× latency.',
      inject: (s) => { s.gpuDirect = false; },
      resolved: (s) => s.gpuDirect,
      fixes: [
        { label: 'Add more CPU memcpy threads', correct: false, explain: 'More threads hit the same host-DRAM bandwidth wall and burn more cores; latency stays high because of the extra copies.' },
        { label: 'Enable GPUDirect RDMA (peer memory)', correct: true, apply: (s) => { s.gpuDirect = true; }, explain: 'Register GPU memory with the NIC (nvidia-peermem / dma-buf) so the NIC DMA-reads the GPU BAR directly over PCIe P2P: zero-copy, CPU bypassed.' },
      ],
    },
    cpoEye: {
      product: 'ai', name: 'PAM4 Eye Closure', title: 'Degrade CPO Laser (eye closure)', focus: 'optical',
      links: ['optical', 'serdes'], nodes: ['cpo'],
      symptom: 'Laser aging + thermal drift compress the PAM4 levels; the eye closes, pre-FEC BER blows past the KP4 limit (2.4e-4) and links flap with CRC errors.',
      inject: (s) => { s.laserDegraded = true; s.serdesRetrained = false; s.laserOverBias = false; },
      resolved: (s) => s.serdesRetrained && s.fec,
      fixes: [
        { label: 'Max out laser bias current', correct: false, apply: (s) => { s.laserOverBias = true; }, explain: 'More bias raises average power but worsens extinction ratio and RIN, and accelerates laser aging. The eye gets noisier, not more open.' },
        { label: 'Retrain SerDes + RS(544,514) FEC', correct: true, apply: (s) => { s.serdesRetrained = true; s.fec = true; s.laserOverBias = false; }, explain: 'Link retraining re-tunes CTLE/DFE/FFE taps and PAM4 level thresholds; KP4 RS-FEC corrects the residual pre-FEC errors to < 1e-15.' },
      ],
    },
    bmcThermal: {
      product: 'ai', name: 'BMC Thermal Alert', title: 'BMC SMBus Thermal Alert', focus: 'smbus',
      links: ['smbus'], nodes: ['bmc', 'gpus'],
      symptom: 'A fan failed: GPU temperature read over SMBus climbs past 85 °C, ALERT# asserts, and GPUs hardware-throttle at 88 °C (throughput −45%).',
      inject: (s) => { s.fanFail = true; s.fanBoost = false; s.powerCap = false; },
      resolved: (s) => s.fanBoost && s.powerCap,
      fixes: [
        { label: 'Mask SMBALERT# in the BMC', correct: false, explain: 'Masking the alert hides the symptom; GPUs keep heating until hardware throttling or thermal shutdown.' },
        { label: 'Fan curve boost + GPU power cap', correct: true, apply: (s) => { s.fanBoost = true; s.powerCap = true; }, explain: 'BMC raises PWM on the remaining fans and applies a power cap (e.g. via Redfish / NVML) to keep junction temperature below the throttle point until the fan is replaced.' },
      ],
    },
    gpuUncoalesced: {
      product: 'ai', name: 'Uncoalesced GPU Memory Access', title: 'Strided access → uncoalesced loads', focus: 'hbm',
      links: ['hbm'], nodes: ['gpus', 'hbm'],
      symptom: 'A kernel walks an array-of-structs with stride 32 elements: the 32 threads of a warp touch 32 different 32-byte sectors, so each warp request needs 32 memory transactions and useful HBM bandwidth drops to ~1/8.',
      inject: (s) => { s.gpu.strideElems = 32; },
      resolved: () => calc.gpu().coalesceEff >= 0.5,
      fixes: [
        { label: 'Raise threads per block to 1024', correct: false, apply: (s) => { s.gpu.threadsPerBlock = 1024; }, explain: 'More threads issue more uncoalesced requests; the fraction of useful bytes per transaction does not change.' },
        { label: 'Switch to SoA / coalesced access', correct: true, apply: (s) => { s.gpu.strideElems = 1; }, explain: 'Make neighbouring threads read neighbouring addresses (structure of arrays, or stage through shared memory and transpose): a warp then needs 4 sectors for 128 bytes and bandwidth returns to near peak.' },
      ],
    },
    gpuOccupancy: {
      product: 'ai', name: 'Low GPU Occupancy', title: '255 registers/thread → low occupancy', focus: 'hbm',
      links: ['hbm'], nodes: ['gpus'],
      symptom: 'The compiler assigned 255 registers per thread: one SM\'s 64K registers fit only 8 warps (12.5% occupancy), too few to hide ~600-cycle HBM latency, so SMs mostly stall on memory.',
      inject: (s) => { s.gpu.regsPerThread = 255; },
      resolved: () => calc.gpu().occupancy >= 0.4,
      fixes: [
        { label: 'Give each block more shared memory', correct: false, apply: (s) => { s.gpu.smemKB = 96; }, explain: 'More shared memory per block lets even fewer blocks fit on an SM: occupancy goes down, not up.' },
        { label: '__launch_bounds__ / -maxrregcount=64', correct: true, apply: (s) => { s.gpu.regsPerThread = 64; s.gpu.smemKB = Math.min(s.gpu.smemKB, 32); }, explain: 'Capping registers at 64/thread fits 32 warps per SM (50%), plenty to hide memory latency with some ILP. Check Nsight Compute for register spills to local memory.' },
      ],
    },
  };

  /* =====================================================================
   * OS driver stacks (ring: user | kernel | irq | firmware | device | bmc)
   * ifaces: link ids this layer handles ('*' = always on the path)
   * ===================================================================== */
  const L = (ring, name, detail, ifaces) => ({ ring, name, detail, ifaces });
  const OS_STACKS = {
    mcu: {
      windows: [
        L('user', 'DAQ app: CreateFile("\\\\.\\COM5") + ReadFile', 'overlapped I/O · SetCommTimeouts · or WinUSB for raw bulk', ['*']),
        L('kernel', 'usbser.sys (inbox CDC-ACM)', 'loaded for class 02h / subclass 02h since Windows 10', ['usbcdc', 'usbhost']),
        L('kernel', 'usbccgp → usbhub3 → usbxhci.sys', 'composite parent (IAD) · hub · xHCI transfer rings', ['usbcdc', 'usbhost']),
        L('kernel', 'WinUSB (optional, MS OS 2.0 descriptors)', 'driverless bulk endpoint access; higher throughput than COM', ['usbcdc']),
        L('irq', 'xHCI MSI-X ISR → DPC', 'event ring → URB completion → IRP complete', ['usbcdc', 'usbhost']),
        L('firmware', 'USB enumeration (PnP)', 'device / config / IAD / CDC functional descriptors · VID:PID', ['usbcdc', 'usbhost']),
        L('device', 'MCU USB stack (TinyUSB / ST USB lib)', 'bulk IN 512 B (HS) · send ZLP when length % 512 == 0', ['usbcdc', 'usbhost']),
        L('device', 'HAL: SPI + GPDMA + ADC sequencer', 'HAL_SPI_TransmitReceive_DMA · HT/TC callbacks · DRDY# EXTI', ['spi', 'ain', 'drdy', 'dmabus']),
        L('device', 'I2C driver: TMP117 + 24LC256', 'repeated-START reads · page-aligned writes · ACK polling', ['i2c']),
        L('device', 'RCC: HSE → PLL → SYSCLK / HCLK / PCLK', 'flash wait states · voltage scaling', ['clk']),
      ],
      linux: [
        L('user', 'DAQ app: termios raw on /dev/ttyACM0', 'cfmakeraw() · read() in a poll() loop · or libusb bulk', ['*']),
        L('kernel', 'cdc_acm LKM → tty layer', 'URB ring for bulk IN, flip buffers to tty', ['usbcdc', 'usbhost']),
        L('kernel', 'usbcore + xhci-hcd', 'enumeration, URB submission, transfer rings', ['usbcdc', 'usbhost']),
        L('kernel', 'IIO subsystem (if the ADC sits on a Linux SoC)', 'triggered buffer · /dev/iio:device0 · in_voltageX_raw', ['ain', 'spi', 'drdy']),
        L('kernel', 'spi-core + dmaengine', 'spi_sync / spi_async · DMA for transfers > FIFO', ['spi', 'dmabus']),
        L('kernel', 'hwmon tmp117 + at24 (nvmem)', 'at24 splits writes on page boundaries and polls for ACK', ['i2c']),
        L('irq', 'DRDY# hardirq → threaded IRQ', 'iio_trigger_poll() from top half; SPI read in thread', ['drdy', 'ain']),
        L('firmware', 'Device Tree (.dts)', 'adc@0 { spi-max-frequency; vref-supply } · eeprom@50 { pagesize = <64>; }', ['spi', 'i2c', 'ain', 'clk', 'drdy']),
        L('device', 'STM32 firmware (HAL / LL)', 'ADC SPI + GPDMA ping-pong · USB CDC · I2C', ['*']),
      ],
    },
    touch: {
      windows: [
        L('user', 'Windows Ink / WM_POINTER app', 'pointer messages, palm-flagged contacts ignored', ['*']),
        L('kernel', 'win32k input stack + HID touch client', 'precision touchscreen collections', ['hid', 'int', 'scan']),
        L('kernel', 'hidclass.sys', 'report descriptor parsing · Contact Count, Confidence, Tip Switch', ['hid', 'int']),
        L('kernel', 'HID miniport: hidi2c.sys | hidspicx.sys', 'HID-over-I2C (ACPI PNP0C50) or HID-over-SPI (Windows 11)', ['hid', 'int']),
        L('kernel', 'SpbCx + GpioClx', 'SPB I/O on I2C/SPI · GPIO interrupt controller', ['hid', 'int']),
        L('irq', 'GPIO INT# → passive-level ISR', 'KMDF PassiveHandling: SPB reads cannot run at DIRQL', ['int']),
        L('firmware', 'ACPI _HID / _CRS / _DSM', 'I2cSerialBusV2 or SpiSerialBusV2 · GpioInt · HID descriptor address via _DSM', ['hid', 'int']),
        L('device', 'Touch controller firmware', 'Tx drive + Rx AFE · baseline tracking · frequency hopping · palm classifier · ID tracking', ['scan', 'vsync', 'wake']),
        L('device', 'Power states', 'doze (20 Hz, self-cap) ↔ active (240 Hz, mutual) · wake on INT#', ['wake']),
      ],
      linux: [
        L('user', 'libinput / Wayland compositor', 'palm detection on ABS_MT_TOOL_TYPE = MT_TOOL_PALM', ['*']),
        L('kernel', 'evdev + input-mt', 'input_mt_report_slot_state() · ABS_MT_POSITION_X/Y · input_sync()', ['hid', 'int', 'scan']),
        L('kernel', 'hid-multitouch', 'maps HID Digitizer usages (Confidence → palm)', ['hid', 'int']),
        L('kernel', 'i2c-hid-of | spi-hid (vendor)', 'HID-over-I2C / HID-over-SPI transport drivers', ['hid', 'int']),
        L('irq', 'hardirq → threaded IRQ (IRQF_ONESHOT)', 'line stays masked until the report is read', ['int']),
        L('kernel', 'Runtime PM + wakeup source', 'device_init_wakeup() · enable_irq_wake() for tap-to-wake', ['wake', 'int']),
        L('firmware', 'Device Tree', 'touchscreen@5d { compatible = "hid-over-i2c"; hid-descr-addr; interrupts; wakeup-source; }', ['hid', 'int']),
        L('device', 'Touch controller firmware', 'Tx drive + Rx AFE · baseline tracking · frequency hopping · palm classifier · ID tracking', ['scan', 'vsync', 'wake']),
      ],
    },
    hdd: {
      windows: [
        L('user', 'App / backup software (ReadFile, IOCP)', 'large sequential I/O is ideal for cold storage', ['*']),
        L('kernel', 'I/O Manager → NTFS/ReFS → Storage Spaces', 'erasure-coded pools across many HDDs', ['sata']),
        L('kernel', 'disk.sys + classpnp.sys', 'SCSI CDB generation, retries, SMART pass-through', ['sata']),
        L('kernel', 'Storport + storahci.sys | SAS miniport', 'AHCI command list (32 slots = NCQ tags) / SAS HBA', ['sata', 'ncq']),
        L('irq', 'AHCI MSI ISR → DPC', 'Set Device Bits FIS completes multiple NCQ tags at once', ['sata']),
        L('firmware', 'PnP / ACPI (AHCI controller)', 'BAR5 ABAR · port multiplier · hot-plug', ['sata']),
        L('device', 'Drive firmware: host interface + NCQ', 'SATA/SAS link layer · RPO scheduler · write cache', ['sata', 'ncq', 'cachebus']),
        L('device', 'Servo firmware (Cortex-R real-time)', 'servo ISR per wedge (~30 kHz) · seek / settle / track-follow · RV feed-forward', ['vcm', 'ncq']),
        L('device', 'R/W channel + LDPC', 'PRML detector · soft LLRs · min-sum iterations · read retry', ['rwch', 'rwsoc']),
      ],
      linux: [
        L('user', 'App / object store (Ceph, MinIO)', 'io_uring or O_DIRECT for large I/O', ['*']),
        L('kernel', 'VFS → XFS / ext4', 'stripe-aligned allocation for RAID / erasure coding', ['sata']),
        L('kernel', 'blk-mq + mq-deadline / bfq', 'HDD-friendly elevator merges & sorts requests', ['sata', 'ncq']),
        L('kernel', 'SCSI mid-layer (sd) → libata (ahci) | mpt3sas', '/sys/block/sdX/device/queue_depth = NCQ depth', ['sata', 'ncq']),
        L('irq', 'AHCI MSI hardirq → blk_mq_complete_request', 'completion via SDB FIS tag bitmap', ['sata']),
        L('firmware', 'ACPI / DT ahci node', 'ahci_platform on ARM servers', ['sata']),
        L('device', 'Drive firmware: host interface + NCQ', 'SATA/SAS link layer · RPO scheduler · write cache', ['sata', 'ncq', 'cachebus']),
        L('device', 'Servo firmware (Cortex-R real-time)', 'servo ISR per wedge (~30 kHz) · seek / settle / track-follow · RV feed-forward', ['vcm', 'ncq']),
        L('device', 'R/W channel + LDPC', 'PRML detector · soft LLRs · min-sum iterations · read retry', ['rwch', 'rwsoc']),
      ],
    },
    ssd: {
      windows: [
        L('user', 'App: ReadFile/WriteFile + IOCP', 'overlapped I/O · completion ports', ['*']),
        L('user', 'FPGA capture app', 'DeviceIoControl / ReadFile on the vendor DMA device', ['c2h']),
        L('kernel', 'I/O Manager (IRP) → NTFS/ReFS → disk.sys', 'IRP_MJ_READ / WRITE → SRB', ['pcie', 'dma']),
        L('kernel', 'Storport + stornvme.sys', 'HwStartIo builds SQE, rings doorbell', ['pcie', 'dma', 'flash', 'onfi']),
        L('kernel', 'KMDF DMA driver (FPGA)', 'WdfCommonBufferCreate for the descriptor ring · WdfDmaTransaction', ['c2h']),
        L('irq', 'MSI-X ISR (DIRQL) → DPC', 'StorPortIssueDpc / EvtInterruptDpc', ['pcie', 'dma', 'c2h']),
        L('firmware', 'ACPI / PnP · PCI enumeration', 'BAR0 · MSI-X table · link speed/width negotiated by LTSSM', ['pcie']),
        L('device', 'SSD firmware: FTL', 'L2P in DDR4 · GC · wear leveling · LDPC · power-loss protection', ['flash', 'cachebus', 'onfi', 'dma']),
      ],
      linux: [
        L('user', 'io_uring (shared SQ/CQ rings)', 'IORING_SETUP_IOPOLL / HYBRID_IOPOLL · SQPOLL', ['*']),
        L('user', 'FPGA capture app', 'read() on /dev/xdma0_c2h_0 or a UIO/VFIO user-space driver', ['c2h']),
        L('kernel', 'blk-mq', 'per-CPU sw queues → hw queues (1:1 NVMe SQ/CQ)', ['pcie', 'dma', 'flash']),
        L('kernel', 'nvme-pci LKM', 'nvme_queue_rq() → SQ tail doorbell', ['pcie', 'dma', 'onfi']),
        L('kernel', 'FPGA DMA LKM (e.g. XDMA)', 'dma_alloc_coherent() descriptor ring · NAPI-style interrupt moderation', ['c2h']),
        L('irq', 'MSI-X top-half → completion', 'nvme_irq() · or poll_queues: no IRQ at all', ['pcie', 'dma', 'c2h']),
        L('firmware', 'PCI core enumeration', 'lspci -vv LnkCap / LnkSta · AER for link errors', ['pcie']),
        L('device', 'SSD firmware: FTL', 'L2P in DDR4 · GC · wear leveling · LDPC · power-loss protection', ['flash', 'cachebus', 'onfi', 'dma']),
      ],
    },
    edge: {
      windows: [
        L('user', 'Perception app (Windows on Arm)', 'MediaCapture / Media Foundation → DirectML / ONNX Runtime (NPU)', ['*']),
        L('kernel', 'Windows camera stack (Frame Server)', 'shares one sensor stream across apps', ['csi', 'ddrlink']),
        L('kernel', 'AVStream / KS camera driver + MIPI CSI-2 driver', 'vendor driver per SoC; sensor control over I2C (SPB)', ['csi', 'gmsl']),
        L('kernel', 'DXCore / MCDM compute driver (NPU)', 'shared D3D12 resources avoid CPU copies', ['npulink', 'ddrlink']),
        L('kernel', 'CAN-FD: vendor driver (no inbox CAN stack)', 'typically exposed via a vendor API / USB-CAN adapter', ['canlink']),
        L('irq', 'ISR → DPC (frame end, CAN RX)', 'per-frame interrupts, not per line', ['csi', 'canlink']),
        L('firmware', 'ACPI camera _CRS / _DSM', 'sensor I2C address, GPIO reset, CSI lane mapping', ['csi', 'gmsl']),
        L('device', 'ISP firmware + NoC QoS registers', 'debayer · HDR · 3A · QoS priority / BW regulators', ['ispnoc', 'csi']),
      ],
      linux: [
        L('user', 'Perception app (GStreamer / custom)', 'V4L2 capture → dma-buf → NPU runtime · SocketCAN', ['*']),
        L('kernel', 'V4L2 + media controller graph', 'sensor subdev → serdes subdev → CSI-2 RX → ISP video node', ['csi', 'gmsl']),
        L('kernel', 'videobuf2 + dma-buf', 'VIDIOC_REQBUFS(V4L2_MEMORY_DMABUF) · VIDIOC_EXPBUF · dma-heap', ['ddrlink', 'npulink']),
        L('kernel', 'NPU / GPU DRM driver', 'imports the dma-buf fd · dma_fence for sync', ['npulink', 'ddrlink']),
        L('kernel', 'SocketCAN: can-dev + m_can / mcp251xfd', 'CAN FD frames (struct canfd_frame) · error counters · restart-ms', ['canlink']),
        L('irq', 'CSI-2 RX hardirq (FS/FE) → vb2_buffer_done', 'one IRQ per frame end per virtual channel', ['csi']),
        L('firmware', 'Device Tree: ports/endpoints', 'data-lanes = <1 2 3 4> · link-frequencies · vc-id mapping', ['csi', 'gmsl', 'canlink']),
        L('device', 'ISP firmware + NoC QoS registers', 'debayer · HDR · 3A · QoS priority / BW regulators', ['ispnoc', 'csi']),
      ],
    },
    ai: {
      windows: [
        L('user', 'Training job + CUDA runtime', 'PyTorch / collective library', ['*']),
        L('user', 'NetworkDirect SPI (ND2)', 'user-mode RDMA: queue pairs, memory regions', ['p2p', 'swnic', 'serdes', 'optical', 'bounce']),
        L('kernel', 'NDIS + NDKPI (kernel RDMA, SMB Direct)', 'RDMA control path; TCP/IP bypassed on data path', ['swnic', 'p2p']),
        L('kernel', 'NDIS miniport (vendor RDMA NIC)', 'RSS · MiniportInterrupt → MiniportInterruptDPC', ['swnic', 'serdes']),
        L('kernel', 'GPU driver (WDDM / TCC mode)', 'TCC for compute · NVLink management · push-buffer submission', ['nvlink', 'swgpu', 'p2p', 'bounce', 'hbm']),
        L('kernel', 'GPU command submission (channels)', 'cudaLaunchKernel writes methods into a push buffer; doorbell → GPU front end → work distributor → SMs', ['hbm']),
        L('irq', 'ISR → DPC (NDIS)', 'Ethernet path; RDMA CQs are polled', ['swnic']),
        L('firmware', 'ACPI / PnP · PCIe / CXL', 'ACS / ATS for P2P · CXL _OSC handshake', ['pcie5', 'swgpu']),
        L('bmc', 'BMC: IPMI (ipmidrv.sys) / Redfish', 'host interface; SMBus owned by the BMC', ['smbus']),
        L('device', 'NIC / CPO firmware', 'RoCEv2 transport · PAM4 SerDes · KP4 FEC', ['serdes', 'optical']),
      ],
      linux: [
        L('user', 'PyTorch + NCCL', 'collectives over IB verbs net plugin', ['*']),
        L('user', 'libibverbs + rdma-core (mlx5 provider)', 'ibv_post_send / ibv_poll_cq: kernel bypass', ['p2p', 'swnic', 'serdes', 'optical', 'bounce']),
        L('kernel', 'ib_core + mlx5_ib', 'control path only: QP / MR / CQ setup', ['p2p', 'swnic']),
        L('kernel', 'nvidia-peermem (peer-memory client)', 'pins GPU BAR pages so the NIC can DMA them', ['p2p', 'swgpu', 'bounce']),
        L('kernel', 'nvidia.ko + fabric manager', 'NVSwitch / NVLink topology · GPU MMU / UVM page faults', ['nvlink', 'hbm']),
        L('kernel', 'GPU command submission (channels)', 'cudaLaunchKernel writes methods into a push buffer; doorbell → GPU front end → work distributor → SMs', ['hbm']),
        L('irq', 'EQ hardirq → NAPI softirq', 'TCP fallback path; RDMA CQ polled from user space', ['swnic']),
        L('firmware', 'PCI core · ACPI · cxl_pci / cxl_mem', 'CXL memory → NUMA node', ['pcie5', 'swgpu']),
        L('bmc', 'BMC: OpenBMC (Device Tree i2c nodes)', 'host side: ipmi_si · i2c-dev SMBus · Redfish', ['smbus']),
        L('device', 'NIC / CPO firmware', 'RoCEv2 transport · PAM4 SerDes · KP4 FEC', ['serdes', 'optical']),
      ],
    },
  };

  /* =====================================================================
   * Code snippets per tier / OS
   * ===================================================================== */
  const SNIPPETS = {
    mcu: {
      windows: {
        title: 'STM32 firmware: SPI ADC ping-pong DMA → USB CDC (+ Windows COM read)',
        code: `/* --- STM32 (HAL) : 8-ch SAR ADC on SPI, circular DMA, double buffer --- */
#define CH 8
static uint16_t rx[2][256 * CH];              /* ping-pong halves       */

void adc_start(void) {
  HAL_SPI_TransmitReceive_DMA(&hspi1, (uint8_t *)tx_cmds,
                              (uint8_t *)rx, sizeof rx / 2);  /* circular */
}
/* HT/TC run at DMA IRQ priority 1 > USB priority 5: never miss a half */
void HAL_SPI_TxRxHalfCpltCallback(SPI_HandleTypeDef *h) { queue_frame(rx[0]); }
void HAL_SPI_TxRxCpltCallback(SPI_HandleTypeDef *h)     { queue_frame(rx[1]); }

/* --- 24LC256: never cross a 64-byte page in one transaction --- */
int eeprom_write(uint16_t addr, const uint8_t *p, size_t n) {
  while (n) {
    size_t chunk = MIN(n, 64 - (addr % 64));
    HAL_I2C_Mem_Write(&hi2c1, 0xA0, addr, I2C_MEMADD_SIZE_16BIT, (uint8_t *)p, chunk, 10);
    while (HAL_I2C_IsDeviceReady(&hi2c1, 0xA0, 1, 1) != HAL_OK) ;  /* ACK polling, tWR */
    addr += chunk; p += chunk; n -= chunk;
  }
  return 0;
}

/* --- Windows host: usbser.sys exposes the CDC-ACM device as COMx --- */
HANDLE h = CreateFileW(L"\\\\\\\\.\\\\COM5", GENERIC_READ, 0, NULL, OPEN_EXISTING, 0, NULL);
COMMTIMEOUTS to = { MAXDWORD, 0, 0, 0, 0 }; SetCommTimeouts(h, &to);
ReadFile(h, buf, sizeof buf, &got, NULL);`,
      },
      linux: {
        title: 'Device Tree (ADC on SPI, at24, tmp117) + IIO / tty access',
        code: `&spi1 {
    adc@0 {
        compatible = "adi,ad7689";          /* 8-ch 16-bit SAR, SPI */
        reg = <0>;
        spi-max-frequency = <20000000>;
        vref-supply = <&vref_4v096>;
    };
};
&i2c1 {
    clock-frequency = <400000>;
    temperature-sensor@48 { compatible = "ti,tmp117"; reg = <0x48>; };
    eeprom@50 {
        compatible = "atmel,24c256";
        reg = <0x50>;
        pagesize = <64>;                    /* at24 splits writes here */
    };
};

# IIO: raw reads and a triggered buffer
cat /sys/bus/iio/devices/iio:device0/in_voltage0_raw
echo 1 > /sys/bus/iio/devices/iio:device0/scan_elements/in_voltage0_en
echo 1 > /sys/bus/iio/devices/iio:device0/buffer/enable

# MCU streaming over CDC-ACM
stty -F /dev/ttyACM0 raw -echo && cat /dev/ttyACM0 | hexdump -C`,
      },
    },
    touch: {
      windows: {
        title: 'ACPI: HID-over-I2C touch + KMDF passive-level interrupt',
        code: `Device (TCH0) {
  Name (_HID, "VEND0001")
  Name (_CID, "PNP0C50")                    // HID over I2C compatible
  Name (_CRS, ResourceTemplate () {
    I2cSerialBusV2 (0x5D, ControllerInitiated, 1000000,  // Fm+
                    AddressingMode7Bit, "\\\\_SB.I2C2")
    GpioInt (Level, ActiveLow, ExclusiveAndWake, PullUp, 0,
             "\\\\_SB.GPI0") { 21 }           // INT#, can wake system
  })
  Method (_DSM, 4) {                       // returns HID descriptor address
    If (Arg0 == ToUUID ("3cdff6f7-4267-4555-ad05-b30a3d8938de")) { Return (0x0001) }
    Return (Buffer () { 0 })
  }
}

// HID report fields the OS relies on (Digitizer page 0x0D):
//   Tip Switch, Confidence (0 => palm, ignore), Contact Identifier,
//   X/Y (logical 0..4095), Contact Count, Scan Time (100 µs units)`,
      },
      linux: {
        title: 'Device Tree (hid-over-i2c) + multitouch slot reporting',
        code: `&i2c2 {
    clock-frequency = <1000000>;            /* Fm+, needs ~2.2k pull-ups */
    touchscreen@5d {
        compatible = "hid-over-i2c";
        reg = <0x5d>;
        hid-descr-addr = <0x0001>;
        interrupts-extended = <&gpio1 21 IRQ_TYPE_LEVEL_LOW>;
        vdd-supply = <&ts_vdd>;
        wakeup-source;                      /* tap-to-wake */
    };
};

/* custom driver variant: report one frame of contacts */
for (i = 0; i < n; i++) {
    input_mt_slot(in, c[i].id);
    input_mt_report_slot_state(in, c[i].palm ? MT_TOOL_PALM : MT_TOOL_FINGER, true);
    input_report_abs(in, ABS_MT_POSITION_X, c[i].x);
    input_report_abs(in, ABS_MT_POSITION_Y, c[i].y);
}
input_mt_sync_frame(in);
input_sync(in);`,
      },
    },
    hdd: {
      windows: {
        title: 'Servo firmware (PID seek) + Windows ATA pass-through',
        code: `/* --- Cortex-R servo ISR, runs once per servo wedge (~30 kHz) --- */
void servo_isr(void) {
    int32_t pes = read_position_error();          /* from servo burst demod */
    int32_t e   = target_track_q16 - (cur_track_q16 + pes);
    integ += e;                                    /* anti-windup clamp below */
    integ = CLAMP(integ, -IMAX, IMAX);
    int32_t u = (KP * e + KI * integ + KD * (e - e_prev)) >> GAIN_SHIFT;
    u += rv_feedforward(read_rv_accel());          /* rotational vibration */
    vcm_set_current(notch_filter(CLAMP(u, -UMAX, UMAX)));
    write_inhibit = ABS(pes) > OFFTRACK_LIMIT;     /* protect neighbor tracks */
    e_prev = e;
}

/* --- Windows: issue an ATA command through the storage stack --- */
ATA_PASS_THROUGH_EX apt = { sizeof apt };
apt.AtaFlags = ATA_FLAGS_DATA_IN;
apt.CurrentTaskFile[6] = 0xEC;                     /* IDENTIFY DEVICE */
DeviceIoControl(hDisk, IOCTL_ATA_PASS_THROUGH, &apt, sizeof buf,
                &apt, sizeof buf, &ret, NULL);     /* word 75 = NCQ depth-1 */`,
      },
      linux: {
        title: 'libata NCQ, scheduler and SMART from user space',
        code: `# NCQ depth negotiated by libata (1 = NCQ off)
cat /sys/block/sdb/device/queue_depth          # 32
echo 1  > /sys/block/sdb/device/queue_depth    # disable NCQ (A/B test)
echo 32 > /sys/block/sdb/device/queue_depth

# HDD-friendly I/O scheduler
echo mq-deadline > /sys/block/sdb/queue/scheduler

# Media health: reallocated / pending sectors, read error rate
smartctl -A /dev/sdb | egrep 'Realloc|Pending|Raw_Read|Seek_Error'

# Watch NCQ commands on the wire (READ/WRITE FPDMA QUEUED = 0x60/0x61)
echo 1 > /sys/kernel/debug/tracing/events/libata/ata_qc_issue/enable
cat /sys/kernel/debug/tracing/trace_pipe`,
      },
    },
    ssd: {
      windows: {
        title: 'Storport MSI-X ISR → DPC + FPGA common-buffer ring',
        code: `BOOLEAN HwMSInterruptRoutine(PVOID devExt, ULONG msgId) {
    StorPortIssueDpc(devExt, &Ext(devExt)->CqDpc[msgId],
                     (PVOID)(ULONG_PTR)msgId, NULL);
    return TRUE;                              // ack at DIRQL, defer work
}
VOID CqDpc(PSTOR_DPC dpc, PVOID devExt, PVOID a1, PVOID a2) {
    NVME_CQ *cq = &Ext(devExt)->Cq[(ULONG_PTR)a1];
    while (CqePhase(cq) == cq->Phase) {       // phase bit flips on wrap
        CompleteSrb(devExt, CqeCommandId(cq));
        AdvanceCqHead(cq);
    }
    WriteCqHeadDoorbell(devExt, cq);
}

// FPGA capture (KMDF): descriptor ring in a common buffer
WdfCommonBufferCreate(dmaEnabler, RING_SZ * sizeof(DESC), WDF_NO_OBJECT_ATTRIBUTES, &ring);
// program ring base + size into BAR registers, enable MSI every N descriptors`,
      },
      linux: {
        title: 'io_uring polled I/O + link check + C2H capture',
        code: `struct io_uring_params p = {
    .flags = IORING_SETUP_IOPOLL | IORING_SETUP_HYBRID_IOPOLL,  /* 6.13+ */
};
io_uring_queue_init_params(256, &ring, &p);
io_uring_prep_read(io_uring_get_sqe(&ring), fd, buf, 4096, off);
io_uring_submit(&ring);                    /* blk-mq -> SQ tail doorbell */

# Is the link degraded?
lspci -vv -s 01:00.0 | grep -E 'LnkCap|LnkSta'
#   LnkSta: Speed 8GT/s (downgraded), Width x1 (downgraded)

# FPGA C2H stream (Xilinx XDMA driver), 64 KiB per descriptor
dd if=/dev/xdma0_c2h_0 of=/dev/null bs=64K count=100000 iflag=fullblock`,
      },
    },
    edge: {
      windows: {
        title: 'Media Foundation capture → DirectML (Windows on Arm)',
        code: `// Frame Server delivers frames as D3D11/D3D12 shared textures
MediaCapture capture;
co_await capture.InitializeAsync(settings);        // per-camera stream
auto reader = co_await capture.CreateFrameReaderAsync(source);
reader.FrameArrived([&](auto&, auto&) {
    auto f = reader.TryAcquireLatestFrame();
    auto surface = f.VideoMediaFrame().Direct3DSurface();
    // bind the same GPU resource to a DirectML / ONNX Runtime session:
    // no CPU copy between camera pipeline and NPU
});

// CAN-FD on Windows: no inbox stack -> vendor driver/API
// (e.g. a PCIe or USB CAN-FD adapter SDK), 500 kbit/s arb / 2 Mbit/s data.`,
      },
      linux: {
        title: 'V4L2 dma-buf zero-copy + SocketCAN FD',
        code: `/* capture buffers exported as dma-buf fds, imported by the NPU driver */
struct v4l2_requestbuffers rb = { .count = 4, .type = V4L2_BUF_TYPE_VIDEO_CAPTURE_MPLANE,
                                  .memory = V4L2_MEMORY_MMAP };
ioctl(cam, VIDIOC_REQBUFS, &rb);
for (i = 0; i < 4; i++) {
    struct v4l2_exportbuffer eb = { .type = rb.type, .index = i };
    ioctl(cam, VIDIOC_EXPBUF, &eb);
    npu_import_dmabuf(eb.fd);               /* same pages, zero copy */
}

# media graph: sensor -> serdes (VC0..VC3) -> csi2 rx -> isp
media-ctl -p

# CAN FD: 500 kbit/s arbitration, 2 Mbit/s data phase, auto bus-off restart
ip link set can0 type can bitrate 500000 dbitrate 2000000 fd on restart-ms 100
ip -details -statistics link show can0     # berr-counter tx/rx, state
cansend can0 18F##1.0102030405060708090A0B0C0D0E0F10`,
      },
    },
    ai: {
      windows: {
        title: 'NetworkDirect (ND2) RDMA write: sketch',
        code: `// Windows RDMA: NetworkDirect SPI v2 (user mode) / NDKPI (kernel).
IND2Adapter *adapter;  IND2MemoryRegion *mr;  IND2QueuePair *qp;
adapter->CreateMemoryRegion(IID_IND2MemoryRegion, hOvFile, (void**)&mr);
mr->Register(buf, len, ND_MR_FLAG_ALLOW_REMOTE_WRITE, &ov);
ND2_SGE sge = { buf, (ULONG)len, mr->GetLocalToken() };
qp->Write(ctx, &sge, 1, remoteAddr, remoteToken, 0);   // one-sided WRITE
// completions are polled from the CQ: no per-packet interrupt
// GPUDirect RDMA is primarily deployed on Linux; check vendor support.`,
      },
      linux: {
        title: 'GPUDirect RDMA with ibverbs (kernel bypass)',
        code: `// modprobe nvidia-peermem   (peer-memory client for mlx5_ib)
cudaMalloc(&gpu_buf, len);
struct ibv_mr *mr = ibv_reg_mr(pd, gpu_buf, len,
        IBV_ACCESS_LOCAL_WRITE | IBV_ACCESS_REMOTE_WRITE);
struct ibv_sge sge = { .addr = (uintptr_t)gpu_buf, .length = len, .lkey = mr->lkey };
struct ibv_send_wr wr = { .sg_list = &sge, .num_sge = 1,
        .opcode = IBV_WR_RDMA_WRITE, .send_flags = IBV_SEND_SIGNALED };
wr.wr.rdma.remote_addr = raddr; wr.wr.rdma.rkey = rkey;
ibv_post_send(qp, &wr, &bad_wr);         /* user-space doorbell */
while (ibv_poll_cq(cq, 1, &wc) == 0) ;   /* busy-poll, zero IRQ */`,
      },
    },
  };

  /* =====================================================================
   * Extra transaction-timeline profiles for BusViz
   * ===================================================================== */
  const BUS_PROFILES = {
    usbcdc: {
      title: 'USB 2.0 HS bulk (CDC-ACM data interface)',
      mark: (st) => `µSOF ${st.n & 0x7ff}`,
      frame: (st) => {
        const full = st.n % 5 !== 4;
        return [['SOF', C.violet, 3], ['IN EP1', C.cyan, 3], full ? ['DATA0/1 · 512 B', C.green, 10] : ['DATA · 84 B short pkt', C.amber, 5], ['ACK', C.green, 2], full ? ['IN EP1', C.cyan, 3] : null, full ? ['DATA · 512 B', C.green, 10] : null, full ? ['ACK', C.green, 2] : null];
      },
      info: () => ['Bulk transfers use leftover bandwidth: up to 13 × 512 B per microframe on HS.', 'A transfer ends with a short packet; if the length is a multiple of 512 the device must send a zero-length packet (ZLP) or the host waits.', 'CDC-ACM line coding (baud rate) is ignored on USB: throughput is limited by the bulk pipe, not by "115200".', S.os === 'windows' ? 'Host: usbser.sys → COMx · WinUSB with MS OS 2.0 descriptors for raw bulk.' : 'Host: cdc_acm → /dev/ttyACM0 · libusb for raw bulk.'],
    },
    vsync: {
      title: 'Display timing vs touch scan (noise avoidance)',
      mark: (st) => `VSYNC ${st.n}`,
      frame: () => [['VBLANK (quiet)', C.green, 4], ['touch scan burst', C.pink, 6], ['active video (LCD noise)', C.gray, 10], ['touch scan burst', C.pink, 6]],
      info: () => ['LCD/OLED source drivers inject noise into the sensor during active line updates.', 'Touch firmware syncs scans to VSYNC/HSYNC (or hops frequency) so integration windows land in quiet periods.', 'In-cell panels time-multiplex display and touch on the same electrodes.'],
    },
    touchpm: {
      title: 'Touch controller power states',
      frame: (st) => (st.n % 6 < 2 ? [['DOZE: self-cap scan @ 20 Hz', C.violet, 8], ['sleep', null, 10]] : [['ACTIVE: mutual scan', C.pink, 5], ['DSP', C.amber, 2], ['HID report', C.cyan, 3]]),
      info: () => ['Doze mode scans a few self-capacitance channels at ~20 Hz (tens of µA).', 'A detected touch switches to full mutual-cap scanning at 120/240 Hz and asserts INT# to wake the host.', S.os === 'windows' ? 'Windows: GpioInt(…ExclusiveAndWake…) + D3cold support for wake-on-touch.' : 'Linux: wakeup-source in DT + enable_irq_wake() in the driver suspend path.'],
    },
    sata: {
      title: 'SATA NCQ FIS exchange (WRITE FPDMA QUEUED)',
      frame: (st) => {
        const t = st.n % 32;
        return [['H2D Reg FIS · 61h tag ' + t, C.cyan, 8], ['D2H Reg (BSY=0)', C.blue, 5], st.n % 2 ? ['DMA Setup FIS tag ' + ((t + 7) % 32), C.violet, 7] : null, st.n % 2 ? ['Data FIS 8 KiB', C.green, 9] : null, st.n % 3 === 2 ? ['Set Device Bits (SActive ✓)', C.amber, 8] : null];
      },
      info: () => ['NCQ queues up to 32 commands with tags; the drive chooses the order (DMA Setup FIS names the tag it serves next).', 'Completion is a Set Device Bits FIS clearing one or more SActive bits: one interrupt can complete many tags.', 'SAS uses SCSI tagged queuing over SSP frames with deeper queues and dual ports.'],
    },
    hddcache: {
      title: 'Drive DRAM cache traffic',
      frame: (st) => [['read-ahead fill', C.blue, 6], ['host read hit', C.green, 4], ['write-cache merge', C.amber, 6], st.n % 4 === 3 ? ['destage to media', C.violet, 7] : null],
      info: () => ['Read-ahead keeps the rest of the track in DRAM after a read (cheap: the head is already there).', 'Write cache coalesces writes; enterprise drives honor FUA / FLUSH CACHE so data is durable when acknowledged.', 'Cold-storage SMR drives also stage writes in a media cache before band rewrites.'],
    },
    gmsl: {
      title: 'GMSL2 serializer links (forward 6 Gbps / reverse 187.5 Mbps)',
      frame: (st) => [[`CAM${st.n % 4} video packet`, [C.pink, C.amber, C.green, C.cyan][st.n % 4], 7], st.n % 5 === 0 ? ['back-channel I2C', C.violet, 5] : null],
      info: () => ['Each camera serializer sends video forward over coax and tunnels I2C/GPIO on the reverse channel.', 'The deserializer merges 4 links into one CSI-2 port, tagging each stream with a virtual channel (VC0–VC3).', 'Frame sync (FSYNC) is distributed over the reverse channel so all cameras expose together.'],
    },
    noc: {
      title: 'NoC / AXI arbitration',
      frame: () => (S.npuBurst && !S.nocQos
        ? [['NPU burst 4 KiB', C.violet, 9], ['NPU burst 4 KiB', C.violet, 9], ['ISP wr (late!)', C.red, 4]]
        : [['ISP wr 256 B (RT)', C.amber, 4], ['NPU rd 1 KiB', C.violet, 6], ['ISP wr 256 B (RT)', C.amber, 4], ['GPU rd', C.green, 4]]),
      info: () => ['Real-time masters (ISP, display) carry QoS / urgency; bulk masters (NPU, GPU, CPU) are regulated.', 'Without QoS a long NPU burst can starve the ISP write FIFO and drop a frame.', 'Typical knobs: QoS priority registers, bandwidth regulators, outstanding-transaction limits.'],
    },
  };

  return { PRODUCTS, FAULTS, OS_STACKS, SNIPPETS, BUS_PROFILES, stateDefaults, calc, mcuStreamDropRate };
};
