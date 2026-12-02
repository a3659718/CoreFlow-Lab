/* =====================================================================
 * CoreFlow Lab: architecture diagrams for the knowledge base
 * ---------------------------------------------------------------------
 * Hand-placed inline SVG (no libraries): MCU, GPU, SoC, memory hierarchy,
 * storage I/O stack, NVMe command flow, boot chains, interrupt path.
 * Each builder returns a fresh <svg>; labels follow the UI language.
 * Numbers are typical / illustrative and vary by product generation.
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  if (!CF) return;
  const tr = (window.CoreFlowI18n || { tr: (e) => e }).tr;
  const L = (en, zh) => Object.assign([en, zh], { isL: true });   // tagged so a bilingual line is not read as two lines
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
  const NS = 'http://www.w3.org/2000/svg';
  const TONE = { cyan: '#22d3ee', violet: '#a78bfa', green: '#34d399', amber: '#fbbf24', pink: '#f472b6', blue: '#60a5fa', red: '#f87171', gray: '#5b6782' };
  const FILL = { cyan: '#0c2230', violet: '#1a1733', green: '#0c2620', amber: '#2a2109', pink: '#2a1022', blue: '#0f1d36', red: '#2a0f14', gray: '#111a30' };

  function el(parent, tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.append(e);
    return e;
  }
  function root(w, h, label) {
    const s = el(null, 'svg', { viewBox: `0 0 ${w} ${h}`, class: 'kbd-svg', role: 'img', 'aria-label': label });
    el(s, 'rect', { x: 0, y: 0, width: w, height: h, rx: 10, fill: '#0a0f1d' });
    return s;
  }
  /** Box with a title and optional sub-lines. */
  function box(s, x, y, w, h, title, sub, tone = 'cyan', opt = {}) {
    el(s, 'rect', { x, y, width: w, height: h, rx: opt.r ?? 7, fill: opt.fill || FILL[tone], stroke: TONE[tone], 'stroke-width': opt.sw || 1.4 });
    const fs = opt.fs || 12.5;
    if (title) el(s, 'text', { x: opt.center ? x + w / 2 : x + 8, y: y + fs + 5, 'font-size': fs, 'font-weight': 700, fill: '#e6edf8', 'text-anchor': opt.center ? 'middle' : 'start' }, T(title));
    const lines = !sub ? [] : typeof sub === 'string' || sub.isL ? [sub] : sub;
    lines.forEach((line, i) => {
      el(s, 'text', { x: opt.center ? x + w / 2 : x + 8, y: y + fs + 21 + i * 14, 'font-size': opt.sfs || 10.5, fill: '#9fb0cc', 'text-anchor': opt.center ? 'middle' : 'start' }, T(line));
    });
  }
  /** Straight arrow with a drawn head; optional label at the midpoint. */
  function arrow(s, x1, y1, x2, y2, tone = 'gray', opt = {}) {
    const col = TONE[tone];
    el(s, 'line', { x1, y1, x2, y2, stroke: col, 'stroke-width': opt.sw || 1.6, 'stroke-dasharray': opt.dash ? '5 4' : 'none' });
    const a = Math.atan2(y2 - y1, x2 - x1), hl = 8;
    el(s, 'path', { d: `M${x2} ${y2} L${x2 - hl * Math.cos(a - 0.4)} ${y2 - hl * Math.sin(a - 0.4)} L${x2 - hl * Math.cos(a + 0.4)} ${y2 - hl * Math.sin(a + 0.4)} Z`, fill: col });
    if (opt.both) el(s, 'path', { d: `M${x1} ${y1} L${x1 + hl * Math.cos(a - 0.4)} ${y1 + hl * Math.sin(a - 0.4)} L${x1 + hl * Math.cos(a + 0.4)} ${y1 + hl * Math.sin(a + 0.4)} Z`, fill: col });
    if (opt.label) {
      const mx = (x1 + x2) / 2 + (opt.dx || 0), my = (y1 + y2) / 2 + (opt.dy ?? -6);
      el(s, 'text', { x: mx, y: my, 'font-size': opt.fs || 10.5, fill: opt.lc || col, 'text-anchor': opt.anchor || 'middle', 'font-weight': 600 }, T(opt.label));
    }
  }
  function text(s, x, y, t, opt = {}) {
    return el(s, 'text', { x, y, 'font-size': opt.fs || 11, fill: opt.fill || '#9fb0cc', 'text-anchor': opt.anchor || 'start', 'font-weight': opt.fw || 400, ...(opt.rot ? { transform: `rotate(${opt.rot} ${x} ${y})` } : {}) }, T(t));
  }
  /** Split a label into at most two lines that fit width w (CJK glyphs count double). */
  function wrap2(label, w) {
    const units = (str) => [...str].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e80 ? 2 : 1), 0);
    if (units(label) <= Math.floor(w / 5.8)) return [label];
    const chars = [...label];
    let best = null;
    chars.forEach((ch, k) => {
      if (k === 0 || k === chars.length - 1 || !/[ ：:、/]/.test(ch)) return;
      const left = chars.slice(0, ch === ' ' ? k : k + 1).join('').trim(), right = chars.slice(k + 1).join('').trim();
      const cost = Math.abs(units(left) - units(right));
      if (!best || cost < best.cost) best = { cost, lines: [left, right] };
    });
    if (best) return best.lines;
    const half = units(label) / 2;
    let acc = 0, cut = chars.length;
    for (let k = 0; k < chars.length; k++) { acc += units(chars[k]); if (acc >= half) { cut = k + 1; break; } }
    return [chars.slice(0, cut).join(''), chars.slice(cut).join('')];
  }
  const note = (s, w, h, t) => text(s, w - 10, h - 8, t, { anchor: 'end', fs: 9.5, fill: '#5b6782' });

  /* ---------------- MCU (Cortex-M SoC) ---------------- */
  function mcu() {
    const W = 780, H = 360, s = root(W, H, 'MCU block diagram');
    box(s, 16, 16, 226, 196, L('Arm Cortex-M33 core', 'Arm Cortex-M33 核心'), null, 'cyan');
    const inner = [[L('CPU', 'CPU'), L('Thumb-2 · 3-stage', 'Thumb-2 · 3 級管線')], [L('FPU / DSP', 'FPU / DSP'), L('SP float · SIMD', '單精度 · SIMD')],
      [L('NVIC', 'NVIC'), L('IRQ priorities', '中斷優先權')], [L('MPU / TrustZone', 'MPU / TrustZone'), L('regions · S / NS', '區域 · S / NS')],
      [L('SysTick', 'SysTick'), L('RTOS tick', 'RTOS tick')], [L('Debug', '除錯'), 'SWD · ETM · ITM']];
    inner.forEach(([t, sub], i) => box(s, 26 + (i % 2) * 106, 44 + Math.floor(i / 2) * 52, 98, 44, t, sub, i === 2 ? 'red' : 'gray', { fs: 11, sfs: 9.5 }));
    text(s, 26, 204, L('I-bus · D-bus · S-bus to the bus matrix', 'I-bus · D-bus · S-bus 接到匯流排矩陣'), { fs: 9.5 });
    box(s, 16, 226, 226, 62, L('GPDMA (8–16 channels)', 'GPDMA（8–16 通道）'), [L('memory ↔ peripheral, linked lists', '記憶體 ↔ 周邊、linked list'), L('frees the CPU from copying', '讓 CPU 不用自己搬資料')], 'green');
    // bus matrix
    el(s, 'rect', { x: 270, y: 16, width: 44, height: 272, rx: 7, fill: FILL.amber, stroke: TONE.amber, 'stroke-width': 1.4 });
    text(s, 297, 152, L('AHB multi-layer bus matrix', 'AHB 多層匯流排矩陣'), { rot: -90, anchor: 'middle', fs: 12, fill: '#fde68a', fw: 700 });
    [70, 120, 170].forEach((y) => arrow(s, 242, y, 270, y, 'cyan'));
    arrow(s, 242, 257, 270, 257, 'green');
    // slaves
    const slaves = [[16, L('Flash 512 KB – 2 MB', 'Flash 512 KB – 2 MB'), L('ART / I-cache hides wait states', 'ART / I-cache 隱藏等待週期'), 'violet'],
      [80, L('SRAM 256 – 640 KB', 'SRAM 256 – 640 KB'), L('SRAM2 kept in low-power modes', 'SRAM2 在低功耗模式可保留'), 'violet'],
      [144, L('AHB peripherals', 'AHB 周邊'), 'GPIO · USB OTG · crypto · CRC', 'blue']];
    slaves.forEach(([y, t, sub, tone]) => { box(s, 340, y, 206, 54, t, sub, tone); arrow(s, 314, y + 27, 340, y + 27, tone); });
    box(s, 340, 208, 100, 80, 'APB1', [L('I²C · UART', 'I²C · UART'), 'SPI2/3', 'TIM2–7'], 'blue', { fs: 11.5 });
    box(s, 446, 208, 100, 80, 'APB2', ['ADC · SPI1', 'TIM1 · USART1', 'SAI'], 'blue', { fs: 11.5 });
    arrow(s, 314, 248, 340, 248, 'blue', { label: L('bridge', '橋接'), dy: -6, dx: 0, fs: 9 });
    // clocks / power / pins
    box(s, 572, 16, 192, 78, L('Clocks & reset (RCC)', '時脈與重置（RCC）'), [L('HSE crystal · PLL → SYSCLK', 'HSE 晶振 · PLL → SYSCLK'), L('AHB / APB prescalers', 'AHB / APB 除頻'), L('per-peripheral clock gates', '每個周邊的時脈閘')], 'pink');
    box(s, 572, 104, 192, 78, L('Power (PWR)', '電源（PWR）'), [L('LDO / SMPS, voltage scaling', 'LDO / SMPS、電壓調整'), L('Run · Sleep · Stop · Standby', 'Run · Sleep · Stop · Standby'), L('wake-up: RTC, EXTI, LPUART', '喚醒：RTC、EXTI、LPUART')], 'pink');
    box(s, 572, 192, 192, 96, L('Pins (alternate functions)', '腳位（複用功能）'), [L('ADC inputs · SPI · I²C', 'ADC 輸入 · SPI · I²C'), 'USB D+ / D− · SWD', L('one pin = one function', '一個腳位同時只能一種功能'), L('set via GPIO AF registers', '用 GPIO AF 暫存器設定')], 'gray');
    arrow(s, 546, 248, 572, 248, 'gray');
    // IRQ lines back to NVIC
    el(s, 'path', { d: 'M 390 288 L 390 312 L 8 312 L 8 118 L 26 118', fill: 'none', stroke: TONE.red, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
    el(s, 'path', { d: 'M 26 118 l -8 -4 l 0 8 z', fill: TONE.red });
    text(s, 200, 326, L('peripheral IRQ lines → NVIC → vector table → ISR', '周邊中斷線 → NVIC → 向量表 → ISR'), { anchor: 'middle', fill: TONE.red, fs: 10.5, fw: 600 });
    note(s, W, H, L('typical STM32-class MCU · numbers vary by part', '典型 STM32 等級 MCU · 數值依型號而異'));
    return s;
  }

  /* ---------------- GPU (chip + one SM) ---------------- */
  function gpu() {
    const W = 780, H = 420, s = root(W, H, 'GPU architecture diagram');
    box(s, 14, 14, 380, 40, L('Host interface: PCIe Gen5 / NVLink · copy engines', '主機介面：PCIe Gen5 / NVLink · 複製引擎（DMA）'), null, 'blue', { fs: 11.5 });
    box(s, 14, 64, 380, 36, L('GigaThread engine: assigns thread blocks to SMs', 'GigaThread 引擎：把 thread block 分派到 SM'), null, 'amber', { fs: 11.5 });
    arrow(s, 204, 54, 204, 64, 'blue');
    for (let g = 0; g < 4; g++) {
      const x = 14 + (g % 2) * 194, y = 110 + Math.floor(g / 2) * 92;
      box(s, x, y, 186, 84, `GPC ${g}`, null, 'cyan', { fs: 11 });
      for (let k = 0; k < 4; k++) {
        el(s, 'rect', { x: x + 10 + k * 43, y: y + 28, width: 37, height: 46, rx: 5, fill: '#0f2a22', stroke: TONE.green, 'stroke-width': g === 1 && k === 3 ? 2.4 : 1.1 });
        text(s, x + 28.5 + k * 43, y + 56, 'SM', { anchor: 'middle', fs: 10.5, fill: '#bbf7d0', fw: 700 });
      }
    }
    arrow(s, 204, 100, 204, 110, 'amber');
    box(s, 14, 302, 380, 40, L('L2 cache (tens of MB) + crossbar + memory controllers', 'L2 快取（數十 MB）+ crossbar + 記憶體控制器'), null, 'violet', { fs: 11.5 });
    arrow(s, 204, 294, 204, 302, 'violet', { both: true });
    for (let k = 0; k < 5; k++) {
      box(s, 14 + k * 77, 354, 70, 50, 'HBM3', L('stack', '堆疊'), 'pink', { fs: 11, sfs: 9.5, center: true });
      arrow(s, 49 + k * 77, 342, 49 + k * 77, 354, 'pink', { both: true });
    }
    text(s, 204, 416, L('≈ 3 TB/s total · all SMs share L2 and HBM bandwidth', '總計約 3 TB/s · 所有 SM 共用 L2 與 HBM 頻寬'), { anchor: 'middle', fs: 9.5 });
    // zoom into SM
    el(s, 'path', { d: 'M 388 161 L 418 161', stroke: TONE.green, 'stroke-dasharray': '4 4', fill: 'none', 'stroke-width': 1.6 });
    box(s, 418, 14, 348, 392, L('Streaming Multiprocessor (SM)', 'Streaming Multiprocessor（SM）'), null, 'green');
    for (let p = 0; p < 4; p++) {
      const x = 428 + (p % 2) * 166, y = 44 + Math.floor(p / 2) * 128;
      box(s, x, y, 158, 120, L(`Partition ${p}`, `分區 ${p}`), [L('warp scheduler + dispatch', 'warp 排程器 + 分派'), L('register file 64 KB', '暫存器檔 64 KB'), '32× FP32 · 16× INT32', 'Tensor Core', 'LD/ST · SFU'], 'gray', { fs: 11, sfs: 10 });
    }
    box(s, 428, 304, 328, 42, L('L1 data cache / shared memory (up to ~256 KB)', 'L1 資料快取 / shared memory（最多約 256 KB）'), null, 'violet', { fs: 11 });
    box(s, 428, 354, 328, 42, L('Texture units · TMA (async bulk copies)', 'Texture 單元 · TMA（非同步大量複製）'), null, 'gray', { fs: 11 });
    return s;
  }

  /* ---------------- Edge AI SoC ---------------- */
  function soc() {
    const W = 780, H = 330, s = root(W, H, 'SoC block diagram');
    const top = [[L('CPU cluster', 'CPU 叢集'), ['4× big + 4× LITTLE', L('L3 / DSU', 'L3 / DSU')], 'cyan'], ['GPU', [L('graphics + compute', '繪圖 + 運算')], 'green'], ['NPU', [L('INT8 / FP16 MACs', 'INT8 / FP16 乘加'), L('~10–50 TOPS', '約 10–50 TOPS')], 'amber'], ['ISP', [L('demosaic · HDR · 3A', '去馬賽克 · HDR · 3A')], 'pink']];
    top.forEach(([t, sub, tone], i) => { box(s, 120 + i * 162, 16, 150, 74, t, sub, tone); arrow(s, 195 + i * 162, 90, 195 + i * 162, 132, tone, { both: true }); });
    el(s, 'rect', { x: 110, y: 132, width: 660, height: 40, rx: 8, fill: FILL.violet, stroke: TONE.violet, 'stroke-width': 1.4 });
    text(s, 440, 157, L('Network-on-Chip (NoC) / AXI interconnect · QoS · IOMMU (SMMU)', '晶片內網路（NoC）/ AXI 互連 · QoS · IOMMU（SMMU）'), { anchor: 'middle', fill: '#ddd6fe', fs: 12, fw: 700 });
    const bot = [[L('DDR controller', 'DDR 控制器'), ['LPDDR5 · ~50–100 GB/s'], 'violet'], [L('Video codec', '影像編解碼'), ['H.264 / H.265 / AV1'], 'blue'], [L('High-speed I/O', '高速 I/O'), ['PCIe · USB · Ethernet'], 'blue'], [L('Security', '安全'), [L('TEE · crypto · secure boot', 'TEE · 加密 · 安全開機')], 'red']];
    bot.forEach(([t, sub, tone], i) => { box(s, 120 + i * 162, 214, 150, 64, t, sub, tone); arrow(s, 195 + i * 162, 172, 195 + i * 162, 214, tone, { both: true }); });
    box(s, 10, 16, 92, 74, L('Cameras', '鏡頭'), ['MIPI CSI-2', 'D-PHY ×4'], 'pink', { fs: 11.5 });
    arrow(s, 102, 53, 120, 53, 'pink');
    box(s, 10, 214, 92, 64, 'LPDDR5', L('external DRAM', '外部 DRAM'), 'violet', { fs: 11.5 });
    arrow(s, 102, 246, 120, 246, 'violet', { both: true });
    text(s, 440, 300, L('Every block DMAs through the NoC into DRAM: bandwidth and QoS are the shared bottleneck', '每個區塊都經過 NoC 用 DMA 存取 DRAM：頻寬與 QoS 是共同的瓶頸'), { anchor: 'middle', fs: 10.5, fill: '#fde68a' });
    note(s, W, H, L('typical automotive / edge-AI SoC', '典型車用 / 邊緣 AI SoC'));
    return s;
  }

  /* ---------------- memory hierarchy pyramid ---------------- */
  function hier() {
    const W = 780, H = 330, s = root(W, H, 'Memory hierarchy');
    const rows = [['Registers', '< 1 ns', '~1 KB', 'cyan'], ['L1 cache', '~1 ns', '32–64 KB', 'cyan'], ['L2 cache', '~4 ns', '1–2 MB', 'blue'], ['L3 / LLC', '~15 ns', '10s of MB', 'blue'],
      ['DRAM', '~80–100 ns', '10s–100s GB', 'violet'], ['NVMe SSD', '~80 µs', 'TBs', 'amber'], [L('HDD / network storage', 'HDD / 網路儲存'), '~ms', 'TBs – PBs', 'pink']];
    const cx = 400;
    rows.forEach(([name, lat, size, tone], i) => {
      const w = 170 + i * 82, y = 14 + i * 42;
      box(s, cx - w / 2, y, w, 36, null, null, tone, { r: 6 });
      text(s, cx, y + 23, `${T(name)}  ·  ${lat}  ·  ${size}`, { anchor: 'middle', fs: 12, fill: '#e6edf8', fw: 700 });
    });
    arrow(s, 40, 300, 40, 20, 'cyan', { label: L('faster · smaller · costlier per bit', '更快 · 更小 · 每 bit 更貴'), dx: 14, anchor: 'start', dy: 0, fs: 10 });
    note(s, W, H, L('each level down is slower and larger: ~3–10× inside the chip, ~1000× from DRAM to NVMe, ~100× from NVMe to HDD', '每往下一層都更慢更大：晶片內約 3–10 倍，DRAM 到 NVMe 約 1000 倍，NVMe 到 HDD 約 100 倍'));
    return s;
  }

  /* ---------------- storage I/O stack: Linux vs Windows ---------------- */
  function iostack() {
    const W = 780, H = 440, s = root(W, H, 'Storage I/O stack');
    const rows = [
      ['green', L('Application: read() / write()', '應用程式：read() / write()'), L('Application: ReadFile / WriteFile', '應用程式：ReadFile / WriteFile')],
      ['cyan', L('System call → VFS', '系統呼叫 → VFS'), L('I/O Manager (IRP)', 'I/O Manager（IRP）')],
      ['cyan', L('Page cache', 'Page cache'), L('Cache Manager', 'Cache Manager')],
      ['cyan', L('File system: ext4 / XFS / Btrfs', '檔案系統：ext4 / XFS / Btrfs'), L('File system: NTFS / ReFS', '檔案系統：NTFS / ReFS')],
      ['cyan', L('Block layer: blk-mq, I/O scheduler', '區塊層：blk-mq、I/O 排程器'), L('disk.sys + partmgr (class driver)', 'disk.sys + partmgr（class driver）')],
      ['cyan', L('nvme.ko: SQ / CQ, MSI-X', 'nvme.ko：SQ / CQ、MSI-X'), L('Storport + stornvme.sys (miniport)', 'Storport + stornvme.sys（miniport）')],
      ['amber', L('PCIe: TLPs, DMA', 'PCIe：TLP、DMA'), L('PCIe: TLPs, DMA', 'PCIe：TLP、DMA')],
      ['amber', L('SSD controller: FTL, GC, ECC → NAND', 'SSD 控制器：FTL、GC、ECC → NAND'), L('SSD controller: FTL, GC, ECC → NAND', 'SSD 控制器：FTL、GC、ECC → NAND')]];
    text(s, 215, 22, 'Linux', { anchor: 'middle', fs: 13, fill: '#e6edf8', fw: 700 });
    text(s, 575, 22, 'Windows', { anchor: 'middle', fs: 13, fill: '#e6edf8', fw: 700 });
    rows.forEach(([tone, a, b], i) => {
      const y = 32 + i * 50;
      box(s, 60, y, 310, 38, a, null, tone, { fs: 11.5 });
      box(s, 420, y, 310, 38, b, null, tone, { fs: 11.5 });
      if (i) { arrow(s, 215, y - 12, 215, y, tone); arrow(s, 575, y - 12, 575, y, tone); }
    });
    [[32, 1, L('user', '使用者'), 'green'], [82, 5, L('kernel', '核心'), 'cyan'], [332, 2, L('hardware', '硬體'), 'amber']].forEach(([y, n, lab, tone]) => {
      el(s, 'rect', { x: 14, y, width: 32, height: n * 50 - 12, rx: 5, fill: FILL[tone], stroke: TONE[tone] });
      text(s, 30, y + (n * 50 - 12) / 2, lab, { rot: -90, anchor: 'middle', fs: 10.5, fill: TONE[tone], fw: 700 });
    });
    note(s, W, H, L('O_DIRECT / FILE_FLAG_NO_BUFFERING skip the cache layer', 'O_DIRECT / FILE_FLAG_NO_BUFFERING 會跳過快取層'));
    return s;
  }

  /* ---------------- NVMe command flow ---------------- */
  function nvme() {
    const W = 780, H = 330, s = root(W, H, 'NVMe command flow');
    box(s, 16, 16, 200, 126, L('Host CPU · nvme driver', '主機 CPU · nvme 驅動'), [L('builds commands', '建立命令'), L('handles completions', '處理完成項')], 'cyan');
    box(s, 16, 186, 200, 128, L('Host DRAM', '主機 DRAM'), null, 'violet');
    ['SQ', 'CQ'].forEach((q, i) => {
      text(s, 26, 228 + i * 44, q, { fs: 11, fill: '#ddd6fe', fw: 700 });
      for (let k = 0; k < 8; k++) el(s, 'rect', { x: 52 + k * 19, y: 214 + i * 44, width: 16, height: 20, rx: 2, fill: k < 3 ? (i ? '#14532d' : '#164e63') : '#0f1930', stroke: '#2a3a5e' });
    });
    text(s, 26, 304, L('+ data buffers (PRP / SGL)', '+ 資料緩衝（PRP / SGL）'), { fs: 10 });
    box(s, 564, 16, 200, 298, L('NVMe controller', 'NVMe 控制器'), [L('doorbell registers (BAR0)', '門鈴暫存器（BAR0）'), L('command fetch & arbitration', '命令擷取與仲裁'), L('DMA engine', 'DMA 引擎'), 'FTL → NAND'], 'amber');
    el(s, 'rect', { x: 372, y: 16, width: 36, height: 298, rx: 6, fill: '#0f1d36', stroke: TONE.blue });
    text(s, 390, 165, L('PCIe link', 'PCIe 連結'), { rot: -90, anchor: 'middle', fs: 11, fill: TONE.blue, fw: 700 });
    arrow(s, 110, 142, 110, 186, 'cyan', { label: L('① write SQE', '① 寫入 SQE'), dx: 10, anchor: 'start', dy: 4 });
    arrow(s, 216, 42, 564, 42, 'cyan', { label: L('② SQ tail doorbell (MWr)', '② SQ tail 門鈴（MWr）'), dx: -92, anchor: 'middle' });
    arrow(s, 564, 82, 216, 82, 'red', { label: L('⑥ MSI-X interrupt', '⑥ MSI-X 中斷'), dx: -92, anchor: 'middle' });
    arrow(s, 216, 122, 564, 122, 'cyan', { label: L('⑦ CQ head doorbell', '⑦ CQ head 門鈴'), dx: -92, anchor: 'middle' });
    arrow(s, 216, 210, 564, 210, 'amber', { label: L('③ fetch SQE (MRd → CplD)', '③ 擷取 SQE（MRd → CplD）'), dx: -92, anchor: 'middle' });
    arrow(s, 216, 252, 564, 252, 'amber', { both: true, label: L('④ data DMA (PRP / SGL)', '④ 資料 DMA（PRP / SGL）'), dx: -92, anchor: 'middle' });
    arrow(s, 564, 294, 216, 294, 'green', { label: L('⑤ write CQE + phase tag', '⑤ 寫入 CQE + phase tag'), dx: -92, anchor: 'middle' });
    return s;
  }

  /* ---------------- boot chains ---------------- */
  function boot() {
    const W = 780, H = 300, s = root(W, H, 'Boot chains');
    const rows = [
      ['x86 / UEFI', 'cyan', [L('Power seq.', '電源時序'), 'Boot Guard', 'SEC', L('PEI: DRAM train', 'PEI：DRAM 訓練'), L('DXE: PCIe, ACPI', 'DXE：PCIe、ACPI'), L('BDS: Secure Boot', 'BDS：安全開機'), 'GRUB / BootMgr', 'Kernel', 'systemd']],
      [L('ARM embedded', 'ARM 嵌入式'), 'green', ['BootROM', 'SPL / TF-A BL2', 'TF-A BL31', 'U-Boot', L('Linux + DT', 'Linux + DT'), 'init']],
      ['Cortex-M', 'amber', [L('Reset vector', 'Reset 向量'), L('SystemInit: clocks', 'SystemInit：時脈'), L('C runtime: .data / .bss', 'C runtime：.data / .bss'), 'main()', L('RTOS scheduler', 'RTOS 排程器')]]];
    rows.forEach(([name, tone, steps], r) => {
      const y = 26 + r * 90;
      text(s, 14, y - 6, name, { fs: 12, fill: TONE[tone], fw: 700 });
      const n = steps.length, gap = 10, w = (W - 28 - gap * (n - 1)) / n;
      steps.forEach((st, i) => {
        const x = 14 + i * (w + gap);
        box(s, x, y, w, 50, null, null, tone, { r: 6 });
        const words = wrap2(T(st), w);
        words.forEach((wd, k) => text(s, x + w / 2, y + 29 + k * 14 - (words.length - 1) * 7, wd, { anchor: 'middle', fs: 10.5, fill: '#e6edf8', fw: 600 }));
        if (i < n - 1) arrow(s, x + w, y + 25, x + w + gap, y + 25, tone, { sw: 1.4 });
      });
    });
    note(s, W, H, L('each stage verifies the next one when secure boot is on', '開啟安全開機時，每一階段都會驗證下一階段'));
    return s;
  }

  /* ---------------- interrupt path ---------------- */
  function irq() {
    const W = 780, H = 250, s = root(W, H, 'Interrupt path');
    const st = [[L('Device', '裝置'), L('asserts IRQ / sends MSI', '觸發 IRQ / 送 MSI'), 'amber', '~ns'],
      [L('Interrupt controller', '中斷控制器'), 'NVIC · GIC · APIC', 'red', L('priority, mask, route', '優先權、遮罩、路由')],
      [L('CPU exception entry', 'CPU 例外進入'), L('save context, vector', '保存上下文、查向量'), 'cyan', L('12 cycles (M) / ~µs (Linux)', '12 週期（M）/ 約 µs（Linux）')],
      [L('Top half (ISR)', 'Top half（ISR）'), L('ack, read status', '確認、讀狀態'), 'cyan', L('keep it short, no sleep', '越短越好、不能睡')],
      [L('Bottom half', 'Bottom half'), L('softirq · threaded · wq', 'softirq · threaded · wq'), 'green', L('threaded / wq may sleep', 'threaded / wq 可以睡')],
      [L('Task wakes up', '行程被喚醒'), L('complete I/O', '完成 I/O'), 'violet', L('+ scheduler latency', '+ 排程延遲')]];
    const n = st.length, gap = 14, w = (W - 28 - gap * (n - 1)) / n;
    st.forEach(([t, sub, tone, lat], i) => {
      const x = 14 + i * (w + gap);
      box(s, x, 30, w, 84, t, sub, tone, { fs: 11, sfs: 9.5 });
      text(s, x + w / 2, 136, lat, { anchor: 'middle', fs: 9.5, fill: TONE[tone] });
      if (i < n - 1) arrow(s, x + w, 72, x + w + gap, 72, tone);
    });
    box(s, 14, 160, W - 28, 76, L('What interviewers probe', '面試官會追問的點'), [L('Why must the top half not sleep? What runs with interrupts masked?', '為什麼 top half 不能睡？哪些程式碼在遮蔽中斷下執行？'), L('What is the worst-case latency and how did you measure it (GPIO toggle + scope, ftrace irqsoff)?', '最差延遲多少、怎麼量的（GPIO 切換 + 示波器、ftrace irqsoff）？'), L('Cortex-M: tail-chaining and late arrival shorten back-to-back IRQs; BASEPRI masks by priority.', 'Cortex-M：tail-chaining 與 late arrival 縮短連續中斷；BASEPRI 依優先權遮蔽。')], 'gray', { fs: 11.5, sfs: 10 });
    return s;
  }

  /* ---------------- PCIe: topology + layers + TLP ---------------- */
  function pcie() {
    const W = 780, H = 380, s = root(W, H, 'PCIe topology and layers');
    box(s, 14, 16, 340, 64, L('CPU + Root Complex', 'CPU + Root Complex'), [L('config space access (ECAM) · IOMMU · memory controller', '設定空間存取（ECAM）· IOMMU · 記憶體控制器')], 'cyan');
    box(s, 94, 118, 180, 54, L('PCIe switch', 'PCIe 交換器'), [L('1 upstream ↑ · N downstream ↓', '1 個上游埠 ↑ · N 個下游埠 ↓')], 'violet', { fs: 12 });
    arrow(s, 184, 80, 184, 118, 'violet', { both: true, label: 'x16', dx: 18, dy: 4, anchor: 'start' });
    const eps = [['NVMe SSD', '01:00.0 · x4'], ['GPU', '02:00.0 · x16'], ['NIC', '03:00.0 · x8']];
    eps.forEach(([t, sub], i) => {
      const x = 14 + i * 114;
      box(s, x, 214, 104, 58, t, sub, 'amber', { fs: 12, sfs: 10 });
      arrow(s, 184, 172, x + 52, 214, 'amber', { both: true });
    });
    text(s, 14, 294, L('Each function = Bus:Device.Function (BDF) with its own', '每個 function 以 Bus:Device.Function（BDF）定址，各有'), { fs: 10.5 });
    text(s, 14, 310, L('config space (4 KB): BARs, Command/Status, MSI-X, AER …', '設定空間（4 KB）：BAR、Command/Status、MSI-X、AER…'), { fs: 10.5 });
    text(s, 14, 334, L('lspci -tv · lspci -vvv (LnkCap / LnkSta) · setpci', 'lspci -tv · lspci -vvv（LnkCap / LnkSta）· setpci'), { fs: 10.5, fill: '#a5f3fc' });
    const layers = [['cyan', L('Transaction layer', '交易層（Transaction）'), L('TLPs: MRd / MWr / Cpl / Msg · ordering · credits', 'TLP：MRd / MWr / Cpl / Msg · 順序規則 · credit')],
      ['blue', L('Data link layer', '資料鏈結層（Data Link）'), L('sequence no. + LCRC · ACK / NAK replay · flow-control DLLPs', '序號 + LCRC · ACK / NAK 重送 · 流量控制 DLLP')],
      ['gray', L('Physical layer', '實體層（Physical）'), L('128b/130b · lanes · LTSSM link training · equalization', '128b/130b 編碼 · lane · LTSSM 連結訓練 · 等化')]];
    layers.forEach(([tone, t, sub], i) => {
      const y = 16 + i * 74;
      box(s, 398, y, 368, 62, t, sub, tone, { fs: 12.5 });
      if (i) arrow(s, 582, y - 12, 582, y, tone, { both: true });
    });
    text(s, 386, 120, 'TX ↓  RX ↑', { rot: -90, anchor: 'middle', fs: 10.5, fill: '#9fb0cc', fw: 700 });
    const segs = [['STP', 40, 'gray'], ['Seq', 38, 'blue'], ['Header 12–16 B', 104, 'cyan'], ['Data 0–4096 B', 98, 'cyan'], ['ECRC', 44, 'cyan'], ['LCRC', 44, 'blue']];
    const tot = 368;
    let x = 398;
    text(s, 398, 254, L('One TLP on the wire (Gen3+)', '線上的一個 TLP（Gen3 以上）'), { fs: 11, fill: '#e6edf8', fw: 700 });
    segs.forEach(([t, w, tone]) => {
      const ww = (w / tot) * 368;
      el(s, 'rect', { x, y: 262, width: ww - 2, height: 30, rx: 3, fill: FILL[tone], stroke: TONE[tone] });
      text(s, x + ww / 2 - 1, 281, t, { anchor: 'middle', fs: 9.5, fill: '#e6edf8', fw: 600 });
      x += ww;
    });
    text(s, 398, 312, L('cyan = transaction layer · blue = data link · gray = physical', '青 = 交易層 · 藍 = 資料鏈結層 · 灰 = 實體層'), { fs: 10 });
    text(s, 398, 334, L('Posted MWr needs no reply; MRd waits for CplD (completion timeout!)', 'Posted MWr 不需回覆；MRd 要等 CplD（會有 completion timeout！）'), { fs: 10.5, fill: '#fde68a' });
    note(s, W, H, L('BDF / widths are examples', 'BDF / 寬度為範例'));
    return s;
  }

  /* ---------------- streaming DMA with a descriptor ring ---------------- */
  function dma() {
    const W = 780, H = 390, s = root(W, H, 'DMA descriptor ring');
    box(s, 14, 50, 196, 120, L('CPU · driver', 'CPU · 驅動'), [L('① dma_map / sync_for_device', '① dma_map / sync_for_device'), L('   (clean cache for TX)', '   （TX 先 clean 快取）'), L('⑦ sync_for_cpu (invalidate)', '⑦ sync_for_cpu（invalidate）'), L('   then read the data', '   再讀資料')], 'cyan', { sfs: 10 });
    box(s, 236, 50, 270, 230, L('Host DRAM', '主機 DRAM'), null, 'violet');
    text(s, 248, 92, L('descriptor ring (② driver fills)', '描述符環（② 驅動填寫）'), { fs: 10.5, fill: '#ddd6fe', fw: 700 });
    for (let k = 0; k < 8; k++) {
      const own = k >= 2 && k < 6;
      el(s, 'rect', { x: 248 + k * 31, y: 100, width: 27, height: 40, rx: 3, fill: own ? '#2a2109' : '#0f1930', stroke: own ? TONE.amber : '#2a3a5e' });
      text(s, 261.5 + k * 31, 118, `d${k}`, { anchor: 'middle', fs: 9.5, fill: '#e6edf8' });
      text(s, 261.5 + k * 31, 132, own ? 'DEV' : 'CPU', { anchor: 'middle', fs: 8.5, fill: own ? TONE.amber : '#9fb0cc' });
    }
    text(s, 248, 158, L('each: addr · len · flags · OWN bit', '每格：位址 · 長度 · 旗標 · OWN 位元'), { fs: 10 });
    text(s, 248, 196, L('data buffers', '資料緩衝'), { fs: 10.5, fill: '#ddd6fe', fw: 700 });
    for (let k = 0; k < 4; k++) {
      el(s, 'rect', { x: 248 + k * 62, y: 204, width: 56, height: 30, rx: 3, fill: '#0c2620', stroke: TONE.green });
      text(s, 276 + k * 62, 223, `buf ${k}`, { anchor: 'middle', fs: 10, fill: '#bbf7d0' });
    }
    text(s, 248, 262, L('cache-line aligned, not shared with other data', '對齊 cache line，不和其他資料共用'), { fs: 10 });
    el(s, 'rect', { x: 534, y: 50, width: 44, height: 230, rx: 6, fill: FILL.red, stroke: TONE.red });
    text(s, 556, 165, L('IOMMU: IOVA → PA', 'IOMMU：IOVA → PA'), { rot: -90, anchor: 'middle', fs: 11, fill: '#fecaca', fw: 700 });
    box(s, 662, 50, 104, 230, L('Device', '裝置'), [L('DMA engine', 'DMA 引擎'), L('reads descriptors', '讀描述符'), L('moves data', '搬資料'), L('writes status', '寫回狀態')], 'amber', { sfs: 10 });
    arrow(s, 210, 32, 662, 32, 'cyan', { label: L('③ wmb() + doorbell (MMIO write)', '③ wmb() + 門鈴（MMIO 寫入）'), dy: -5 });
    el(s, 'line', { x1: 112, y1: 32, x2: 112, y2: 50, stroke: TONE.cyan, 'stroke-width': 1.6 });
    el(s, 'line', { x1: 112, y1: 32, x2: 210, y2: 32, stroke: TONE.cyan, 'stroke-width': 1.6 });
    arrow(s, 210, 110, 236, 110, 'cyan', { label: '②', dy: -6 });
    arrow(s, 662, 120, 506, 120, 'amber', { label: L('④ fetch', '④ 擷取'), dx: 36, dy: -6 });
    arrow(s, 662, 219, 506, 219, 'green', { both: true, label: L('⑤ data', '⑤ 資料'), dx: 36, dy: -6 });
    el(s, 'path', { d: 'M 714 280 L 714 306 L 112 306 L 112 178', fill: 'none', stroke: TONE.red, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    el(s, 'path', { d: 'M 112 172 l -4 8 l 8 0 z', fill: TONE.red });
    text(s, 410, 300, L('⑥ clear OWN / write status, then MSI-X interrupt (or polling)', '⑥ 清 OWN / 寫狀態，再送 MSI-X 中斷（或輪詢）'), { anchor: 'middle', fs: 10.5, fill: TONE.red, fw: 600 });
    box(s, 14, 324, 370, 54, L('Streaming DMA', 'Streaming DMA'), L('dma_map_single + dma_sync_*: cached buffers, bulk data', 'dma_map_single + dma_sync_*：可快取緩衝、大量資料'), 'green', { fs: 11.5 });
    box(s, 396, 324, 370, 54, L('Coherent DMA', 'Coherent DMA'), L('dma_alloc_coherent: uncached / snooped, rings & descriptors', 'dma_alloc_coherent：不快取 / 硬體 snoop，放環與描述符'), 'violet', { fs: 11.5 });
    return s;
  }

  /* ---------------- Linux device model ---------------- */
  function linuxdrv() {
    const W = 780, H = 400, s = root(W, H, 'Linux driver model');
    el(s, 'rect', { x: 14, y: 14, width: 752, height: 70, rx: 8, fill: FILL.green, stroke: TONE.green });
    text(s, 24, 32, L('User space', '使用者空間'), { fs: 11, fill: TONE.green, fw: 700 });
    [['/dev/xyz', L('open · read · ioctl · mmap', 'open · read · ioctl · mmap')], ['/sys/bus · /sys/class', L('attributes, driver binding', '屬性、驅動綁定')], ['udev / modprobe', L('uevent → load module (modalias)', 'uevent → 載入模組（modalias）')]]
      .forEach(([t, sub], i) => box(s, 24 + i * 248, 38, 236, 40, t, sub, 'gray', { fs: 11, sfs: 9.5 }));
    box(s, 14, 98, 752, 46, L('Subsystems / classes', '子系統 / 類別'), L('input · net · block · tty · misc · IIO · V4L2 · ALSA · hwmon … (the driver registers here; user space sees it here)', 'input · net · block · tty · misc · IIO · V4L2 · ALSA · hwmon…（驅動在這裡註冊，使用者空間從這裡看到它）'), 'blue', { fs: 11.5, sfs: 10 });
    box(s, 14, 162, 230, 110, 'struct device', [L('created by the bus from:', '由匯流排依來源建立：'), L('Device Tree (compatible)', 'Device Tree（compatible）'), L('ACPI (_HID) · PCI scan', 'ACPI（_HID）· PCI 掃描'), L('USB / I²C enumeration', 'USB / I²C 列舉')], 'cyan', { sfs: 10 });
    box(s, 536, 162, 230, 110, 'struct device_driver', [L('module_init →', 'module_init →'), 'platform/pci/i2c_register_driver', L('ID tables: of_match_table,', 'ID 表：of_match_table、'), L('pci_device_id, i2c_device_id', 'pci_device_id、i2c_device_id')], 'amber', { sfs: 10 });
    box(s, 280, 178, 220, 78, 'bus_type → match()', ['platform · pci · i2c · usb · spi', L('compares device IDs with', '比對裝置 ID 與'), L('each driver’s ID table', '每個驅動的 ID 表')], 'violet', { fs: 12, sfs: 10 });
    arrow(s, 244, 217, 280, 217, 'cyan');
    arrow(s, 536, 217, 500, 217, 'amber');
    arrow(s, 390, 256, 390, 290, 'green', { label: L('match → probe(dev)', '匹配 → probe(dev)'), dx: 70, dy: 4 });
    box(s, 160, 290, 460, 92, 'probe(dev)', [L('devm_ioremap_resource · devm_request_irq · clocks / regulators / resets', 'devm_ioremap_resource · devm_request_irq · 時脈 / 電源 / 重置'), L('allocate private data (dev_set_drvdata), init the hardware', '配置私有資料（dev_set_drvdata）、初始化硬體'), L('register with a subsystem → a node appears in /dev or /sys/class', '向子系統註冊 → /dev 或 /sys/class 出現節點'), L('return -EPROBE_DEFER if a dependency is not ready yet', '依賴還沒就緒就回傳 -EPROBE_DEFER')], 'green', { fs: 12, sfs: 10 });
    text(s, 640, 312, L('remove() undoes probe', 'remove() 還原 probe'), { fs: 10 });
    text(s, 640, 328, L('dev_pm_ops: suspend /', 'dev_pm_ops：suspend /'), { fs: 10 });
    text(s, 640, 342, L('resume / runtime PM', 'resume / runtime PM'), { fs: 10 });
    return s;
  }

  /* ---------------- Windows driver stack (WDM / KMDF) ---------------- */
  function wdm() {
    const W = 780, H = 400, s = root(W, H, 'Windows driver stack');
    const stack = [['green', L('Application', '應用程式'), 'CreateFile · ReadFile · DeviceIoControl'], ['cyan', 'I/O Manager', L('builds an IRP (IRP_MJ_READ, IOCTL …)', '建立 IRP（IRP_MJ_READ、IOCTL…）')],
      ['gray', L('Upper filter (optional)', '上層 filter（可選）'), L('e.g. encryption, logging', '例如加密、記錄')], ['amber', L('Function driver = FDO (KMDF)', 'Function driver = FDO（KMDF）'), L('EvtIoRead / EvtIoDeviceControl, DMA, ISR + DPC', 'EvtIoRead / EvtIoDeviceControl、DMA、ISR + DPC')],
      ['gray', L('Lower filter (optional)', '下層 filter（可選）'), null], ['violet', L('Bus driver = PDO (pci.sys, usbhub3 …)', 'Bus driver = PDO（pci.sys、usbhub3…）'), L('enumerates children, owns config space', '列舉子裝置、掌管設定空間')], ['pink', 'HAL / hardware', L('interrupts, DMA adapters, MMIO', '中斷、DMA adapter、MMIO')]];
    stack.forEach(([tone, t, sub], i) => {
      const y = 14 + i * 53;
      box(s, 220, y, 340, 44, t, sub, tone, { fs: 11.5, sfs: 9.5 });
      if (i) arrow(s, 390, y - 9, 390, y, tone);
    });
    arrow(s, 584, 360, 584, 30, 'green');
    text(s, 594, 120, L('IRP completes', 'IRP 完成後'), { fs: 10, fill: TONE.green });
    text(s, 594, 134, L('upward', '往上回傳'), { fs: 10, fill: TONE.green });
    text(s, 594, 148, '(IoCompleteRequest)', { fs: 9.5, fill: TONE.green });
    box(s, 14, 120, 190, 104, 'PnP Manager', [L('enumerate (bus driver)', '列舉（bus driver）'), L('INF match: hardware ID', 'INF 比對：hardware ID'), 'EvtDriverDeviceAdd', 'EvtDevicePrepareHardware'], 'blue', { sfs: 10 });
    box(s, 14, 236, 190, 90, 'Power Manager', [L('S-states (system)', 'S-state（系統）'), L('D0 / D3 (device)', 'D0 / D3（裝置）'), 'EvtDeviceD0Entry / D0Exit'], 'blue', { sfs: 10 });
    box(s, 630, 220, 136, 150, 'IRQL', ['DIRQL: ISR', 'DISPATCH: DPC,', L('  spinlocks, no paging', '  spinlock、不能 paging'), L('PASSIVE: threads,', 'PASSIVE：執行緒、'), L('  can wait / page', '  可等待 / 分頁')], 'red', { fs: 12, sfs: 10 });
    box(s, 14, 14, 190, 92, L('Debugging', '除錯'), ['WinDbg !devstack · !irp', '!analyze -v · !wdfkd', 'Driver Verifier'], 'gray', { sfs: 10 });
    return s;
  }

  /* ---------------- RTOS task states ---------------- */
  function rtos() {
    const W = 780, H = 340, s = root(W, H, 'RTOS task states');
    const st = [[320, 24, L('Running', '執行中（Running）'), 'green'], [60, 150, L('Ready', '就緒（Ready）'), 'cyan'], [580, 150, L('Blocked', '阻塞（Blocked）'), 'amber'], [320, 262, L('Suspended', '暫停（Suspended）'), 'gray']];
    st.forEach(([x, y, lab, tone]) => box(s, x, y, 140, 52, lab, null, tone, { fs: 13, center: true }));
    arrow(s, 200, 160, 320, 70, 'cyan', { label: L('dispatch: highest priority', '分派：最高優先權'), dx: -40, dy: -6, fs: 10 });
    arrow(s, 320, 60, 200, 176, 'green', { label: L('preempted / yield', '被搶占 / yield'), dx: 44, dy: 22, fs: 10 });
    arrow(s, 460, 60, 580, 162, 'amber', { label: L('wait: queue / semaphore / delay', '等待：queue / semaphore / delay'), dx: 74, dy: -6, fs: 10 });
    arrow(s, 580, 190, 200, 190, 'amber', { label: L('event arrives / timeout', '事件到達 / 逾時'), dx: 60, dy: 16, fs: 10 });
    arrow(s, 390, 76, 390, 262, 'gray', { label: 'vTaskSuspend()', dx: -56, dy: 44, fs: 10 });
    arrow(s, 320, 282, 160, 202, 'gray', { label: 'vTaskResume()', dx: -50, dy: 24, fs: 10 });
    arrow(s, 600, 202, 460, 280, 'gray', { label: L('suspend', '暫停'), dx: 30, dy: 16, fs: 10 });
    text(s, 14, 26, L('Scheduler rules', '排程規則'), { fs: 11.5, fill: '#e6edf8', fw: 700 });
    [L('· highest-priority ready task runs', '· 最高優先權的就緒任務執行'), L('· same priority: round-robin per tick', '· 同優先權：每個 tick 輪流'), L('· ISR gives a semaphore → FromISR', '· ISR 給 semaphore → 用 FromISR'), '  + portYIELD_FROM_ISR()']
      .forEach((t, i) => text(s, 14, 44 + i * 15, t, { fs: 10 }));
    text(s, 560, 26, L('Watch for', '注意'), { fs: 11.5, fill: '#e6edf8', fw: 700 });
    [L('· priority inversion → mutex + PI', '· 優先權反轉 → 有 PI 的 mutex'), L('· stack overflow → high-water mark', '· 堆疊溢位 → 看 high-water mark'), L('· low priorities starving', '· 低優先權任務被餓死')]
      .forEach((t, i) => text(s, 560, 44 + i * 15, t, { fs: 10 }));
    note(s, W, H, L('FreeRTOS naming; Zephyr / ThreadX use the same ideas', 'FreeRTOS 命名；Zephyr / ThreadX 概念相同'));
    return s;
  }

  /* ---------------- process memory layout ---------------- */
  function memlayout() {
    const W = 780, H = 432, s = root(W, H, 'Process memory layout');
    const segs = [['gray', L('Kernel space', '核心空間'), L('not accessible from user mode', '使用者模式不能存取'), 40],
      ['cyan', 'Stack ↓', L('locals, return addresses, saved registers', '區域變數、返回位址、保存的暫存器'), 52],
      ['gray', L('(free gap: stack and heap grow toward each other)', '（空白區：stack 與 heap 互相靠近）'), null, 30],
      ['blue', L('mmap: shared libraries, file mappings', 'mmap：共享函式庫、檔案映射'), null, 30],
      ['green', 'Heap ↑', 'malloc / new · brk / mmap', 46],
      ['amber', '.bss', L('globals that are 0 / uninitialised (no space in the file)', '值為 0 或未初始化的全域變數（檔案中不佔空間）'), 42],
      ['amber', '.data', L('initialised globals and statics', '有初始值的全域與 static 變數'), 42],
      ['violet', '.rodata', L('string literals, const tables', '字串常數、const 表'), 42],
      ['violet', '.text', L('machine code (read-only, executable)', '機器碼（唯讀、可執行）'), 42]];
    let y = 14;
    text(s, 236, y + 4, L('high address', '高位址'), { fs: 10, anchor: 'end' });
    segs.forEach(([tone, t, sub, h]) => {
      box(s, 244, y, 290, h, null, null, tone, { r: 4 });
      text(s, 254, y + (sub ? 17 : h / 2 + 4), t, { fs: 12, fill: '#e6edf8', fw: 700 });
      if (sub) text(s, 254, y + 32, sub, { fs: 10 });
      y += h + 4;
    });
    text(s, 236, y - 4, L('low address', '低位址'), { fs: 10, anchor: 'end' });
    // example placements
    text(s, 552, 30, L('Where does it go?', '放在哪一段？'), { fs: 12, fill: '#e6edf8', fw: 700 });
    [['int counter = 5;', '.data'], ['int buf[1024];', '.bss'], ['static int n;', '.bss'], ['const int T[4] = {…};', '.rodata'], ['char *p = "hi";', L('"hi" → .rodata, p → .data', '"hi" → .rodata、p → .data')],
      ['p = malloc(64);', 'heap'], ['int local;  (in a function)', 'stack'], ['main() code', '.text']]
      .forEach(([c, where], i) => { text(s, 552, 54 + i * 20, c, { fs: 10.5, fill: '#a5f3fc' }); text(s, 766, 54 + i * 20, where, { fs: 10.5, fill: '#fde68a', anchor: 'end' }); });
    box(s, 548, 240, 218, 170, L('On an MCU (no MMU)', 'MCU 上（沒有 MMU）'), [L('Flash: .text · .rodata ·', 'Flash：.text · .rodata ·'), L('       initial image of .data', '       .data 的初始值'), L('SRAM: .data · .bss · heap · stack', 'SRAM：.data · .bss · heap · stack'), L('Reset handler copies .data', 'Reset handler 把 .data'), L('from flash and zeroes .bss', '從 flash 複製過來並把 .bss 清零'), L('Linker script decides addresses', '位址由 linker script 決定')], 'pink', { sfs: 10 });
    text(s, 14, 60, L('Each process sees', '每個行程看到的'), { fs: 10.5 });
    text(s, 14, 76, L('the same virtual', '都是同一套虛擬'), { fs: 10.5 });
    text(s, 14, 92, L('layout; the MMU maps', '位址配置；MMU 把它'), { fs: 10.5 });
    text(s, 14, 108, L('it to different', '映射到不同的'), { fs: 10.5 });
    text(s, 14, 124, L('physical frames.', '實體頁框。'), { fs: 10.5 });
    text(s, 14, 160, L('Stack overflow:', 'Stack overflow：'), { fs: 10.5, fill: '#fecaca', fw: 700 });
    text(s, 14, 176, L('deep recursion, big', '遞迴太深、區域陣列'), { fs: 10.5 });
    text(s, 14, 192, L('local arrays → guard', '太大 → guard page'), { fs: 10.5 });
    text(s, 14, 208, L('page / MPU fault', '或 MPU fault'), { fs: 10.5 });
    return s;
  }

  /* ---------------- von Neumann vs Harvard ---------------- */
  function harvard() {
    const W = 780, H = 330, s = root(W, H, 'Von Neumann vs Harvard');
    text(s, 190, 26, L('Von Neumann', '馮紐曼架構'), { anchor: 'middle', fs: 13, fill: '#e6edf8', fw: 700 });
    box(s, 110, 40, 160, 50, 'CPU', L('fetch OR load / store', '取指令 或 讀寫資料'), 'cyan', { center: true });
    arrow(s, 190, 90, 190, 140, 'amber', { both: true, label: L('one shared bus', '共用一條匯流排'), dx: 50, dy: 4 });
    box(s, 80, 140, 220, 60, L('Unified memory', '統一記憶體'), L('instructions + data together', '指令與資料放在一起'), 'violet', { center: true });
    text(s, 190, 222, L('Bottleneck: instruction fetch and data access', '瓶頸：取指令與存取資料'), { anchor: 'middle', fs: 10.5, fill: '#fecaca' });
    text(s, 190, 238, L('take turns on the same bus', '要輪流使用同一條匯流排'), { anchor: 'middle', fs: 10.5, fill: '#fecaca' });
    text(s, 590, 26, L('Harvard', '哈佛架構'), { anchor: 'middle', fs: 13, fill: '#e6edf8', fw: 700 });
    box(s, 510, 40, 160, 50, 'CPU', L('fetch AND load / store', '同時取指令 與 讀寫資料'), 'cyan', { center: true });
    arrow(s, 550, 90, 480, 140, 'green', { both: true, label: 'I-bus', dx: -20, dy: 0 });
    arrow(s, 630, 90, 700, 140, 'amber', { both: true, label: 'D-bus', dx: 22, dy: 0 });
    box(s, 400, 140, 160, 60, L('Instruction memory', '指令記憶體'), 'Flash', 'green', { center: true });
    box(s, 620, 140, 146, 60, L('Data memory', '資料記憶體'), 'SRAM', 'amber', { center: true });
    text(s, 590, 222, L('Used by MCUs and DSPs; costs two buses', '用於 MCU 與 DSP；代價是兩組匯流排'), { anchor: 'middle', fs: 10.5, fill: '#bbf7d0' });
    box(s, 14, 256, 752, 62, L('Modified Harvard: what real CPUs do', '修改型哈佛：實際 CPU 的做法'), [L('Split L1 I-cache / D-cache (Harvard inside the core) over a unified L2 / DRAM (von Neumann outside).', '核心內是分開的 L1 I-cache / D-cache（哈佛），外面是統一的 L2 / DRAM（馮紐曼）。'), L('Cortex-M: I-Code, D-Code and System buses on one 4 GB address map; self-modifying code needs cache / barrier maintenance.', 'Cortex-M：I-Code、D-Code、System 三組匯流排共用一個 4 GB 位址空間；會自我修改的程式需要快取與屏障維護。')], 'blue', { sfs: 10 });
    return s;
  }

  /* ---------------- five-stage pipeline datapath ---------------- */
  function pipeline() {
    const W = 780, H = 400, s = root(W, H, 'Five-stage pipeline');
    const st = [['IF', L('fetch', '取指'), 'cyan'], ['ID', L('decode + read regs', '解碼 + 讀暫存器'), 'blue'], ['EX', 'ALU', 'amber'], ['MEM', L('load / store', '讀寫記憶體'), 'violet'], ['WB', L('write back', '寫回'), 'green']];
    st.forEach(([n, sub, tone], i) => {
      const x = 24 + i * 150;
      box(s, x, 40, 112, 60, n, sub, tone, { fs: 14, center: true, sfs: 10 });
      if (i < 4) {
        el(s, 'rect', { x: x + 120, y: 34, width: 10, height: 72, rx: 2, fill: '#1c2a46', stroke: '#2a3a5e' });
        arrow(s, x + 112, 70, x + 120, 70, tone);
        arrow(s, x + 130, 70, x + 150, 70, tone);
      }
    });
    text(s, 24, 24, L('pipeline registers (IF/ID, ID/EX, EX/MEM, MEM/WB) hold each instruction’s state between stages', '管線暫存器（IF/ID、ID/EX、EX/MEM、MEM/WB）在各階段之間保存每條指令的狀態'), { fs: 10.5 });
    el(s, 'path', { d: 'M 449 106 C 449 150, 336 150, 336 106', fill: 'none', stroke: TONE.red, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    el(s, 'path', { d: 'M 336 104 l -4 8 l 8 0 z', fill: TONE.red });
    text(s, 392, 162, L('forwarding: EX/MEM → ALU input', 'forwarding：EX/MEM → ALU 輸入'), { anchor: 'middle', fs: 10.5, fill: TONE.red, fw: 600 });
    // timing grid
    const rows = [['lw  x1, 0(x2)', ['IF', 'ID', 'EX', 'MEM', 'WB']], ['add x3, x1, x4', ['', 'IF', 'ID', '·', 'EX', 'MEM', 'WB']], ['sub x5, x6, x7', ['', '', 'IF', '·', 'ID', 'EX', 'MEM', 'WB']], ['beq x5, x0, L', ['', '', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB']]];
    const gx = 170, gy = 186, cw = 64, rh = 30;
    for (let c = 0; c < 9; c++) text(s, gx + c * cw + cw / 2, gy - 8, `c${c + 1}`, { anchor: 'middle', fs: 10, fill: '#5b6782' });
    rows.forEach(([ins, cells], r) => {
      text(s, 24, gy + r * rh + 20, ins, { fs: 11, fill: '#a5f3fc' });
      cells.forEach((v, c) => {
        if (!v) return;
        const bubble = v === '·';
        const tone = { IF: 'cyan', ID: 'blue', EX: 'amber', MEM: 'violet', WB: 'green' }[v] || 'red';
        el(s, 'rect', { x: gx + c * cw + 2, y: gy + r * rh, width: cw - 4, height: rh - 4, rx: 4, fill: bubble ? '#2a0f14' : FILL[tone], stroke: bubble ? TONE.red : TONE[tone] });
        text(s, gx + c * cw + cw / 2, gy + r * rh + 18, bubble ? L('stall', '停頓') : v, { anchor: 'middle', fs: 10.5, fill: bubble ? '#fecaca' : '#e6edf8', fw: 600 });
      });
    });
    text(s, 24, 330, L('Load-use hazard: add needs x1 from lw → one bubble even with forwarding (data arrives after MEM).', 'Load-use hazard：add 需要 lw 的 x1 → 即使有 forwarding 仍要停一拍（資料在 MEM 之後才出來）。'), { fs: 10.5, fill: '#fde68a' });
    text(s, 24, 348, L('Control hazard: beq resolves in EX; a mispredict flushes the instructions fetched after it.', '控制 hazard：beq 在 EX 才知道結果；預測錯誤要清掉之後取進來的指令。'), { fs: 10.5, fill: '#fde68a' });
    text(s, 24, 366, L('Single-cycle CPU: every instruction takes one long cycle set by the slowest (lw) → CPI 1 but a slow clock.', '單週期 CPU：每條指令一個長週期，長度由最慢的 lw 決定 → CPI 為 1 但時脈很慢。'), { fs: 10.5 });
    return s;
  }

  /* ---------------- zero copy: read()+send() and friends ---------------- */
  function zerocopy() {
    const W = 780, H = 400, s = root(W, H, 'Zero-copy comparison');
    const rows = [
      [L('read() + send()', 'read() + send()'), [['Disk', 'gray'], 'DMA', [L('page cache', 'page cache'), 'violet'], 'CPU', [L('user buffer', '使用者緩衝'), 'green'], 'CPU', [L('socket buffer', 'socket 緩衝'), 'violet'], 'DMA', ['NIC', 'amber']], L('2 DMA · 2 CPU · 4 switches', '2 DMA · 2 CPU · 4 次切換'), 'red'],
      [L('mmap() + send()', 'mmap() + send()'), [['Disk', 'gray'], 'DMA', [L('page cache (mapped)', 'page cache（已映射）'), 'violet'], 'CPU', [L('socket buffer', 'socket 緩衝'), 'violet'], 'DMA', ['NIC', 'amber']], L('2 DMA · 1 CPU · 4 switches', '2 DMA · 1 CPU · 4 次切換'), 'amber'],
      ['sendfile()', [['Disk', 'gray'], 'DMA', [L('page cache', 'page cache'), 'violet'], 'CPU', [L('socket buffer', 'socket 緩衝'), 'violet'], 'DMA', ['NIC', 'amber']], L('2 DMA · 1 CPU · 2 switches', '2 DMA · 1 CPU · 2 次切換'), 'amber'],
      [L('sendfile() + SG-DMA', 'sendfile() + SG-DMA'), [['Disk', 'gray'], 'DMA', [L('page cache', 'page cache'), 'violet'], 'desc', ['NIC', 'amber']], L('2 DMA · 0 CPU · 2 switches', '2 DMA · 0 CPU · 2 次切換'), 'green'],
      [L('RDMA / GPUDirect', 'RDMA / GPUDirect'), [[L('remote memory', '遠端記憶體'), 'gray'], 'DMA', ['NIC', 'amber'], 'DMA', [L('GPU / app memory', 'GPU / App 記憶體'), 'green']], L('DMA only · no syscalls', '只有 DMA · 無系統呼叫'), 'green']];
    rows.forEach(([name, chain, sum, tone], r) => {
      const y = 22 + r * 66;
      text(s, 14, y + 18, name, { fs: 11.5, fill: '#e6edf8', fw: 700 });
      let x = 150;
      chain.forEach((c) => {
        if (typeof c === 'string') {
          const col = c === 'CPU' ? 'red' : c === 'DMA' ? 'green' : 'gray';
          arrow(s, x, y + 20, x + 40, y + 20, col, { label: c === 'desc' ? L('desc.', '描述符') : c, dy: -6, fs: 9.5, dash: c === 'desc' });
          x += 44;
        } else {
          const w = 84;
          box(s, x, y, w, 40, null, null, c[1], { r: 5 });
          const words = wrap2(T(c[0]), w);
          words.forEach((wd, k) => text(s, x + w / 2, y + 24 + k * 13 - (words.length - 1) * 6.5, wd, { anchor: 'middle', fs: 10, fill: '#e6edf8', fw: 600 }));
          x += w + 4;
        }
      });
      text(s, 14, y + 38, sum, { fs: 9.5, fill: TONE[tone], fw: 700 });
    });
    text(s, 14, 356, L('red = CPU copy (reads + writes DRAM) · green = DMA · dashed = only descriptors move', '紅 = CPU 複製（讀 + 寫 DRAM）· 綠 = DMA · 虛線 = 只傳描述符'), { fs: 10.5 });
    text(s, 14, 376, L('Same idea everywhere: dma-buf for cameras, io_uring fixed buffers for storage, AF_XDP for packets.', '同樣的想法到處都有：鏡頭用 dma-buf、儲存用 io_uring 固定緩衝、封包用 AF_XDP。'), { fs: 10.5, fill: '#a5f3fc' });
    return s;
  }

  const BUILDERS = { mcu, gpu, soc, hier, iostack, nvme, boot, irq, pcie, dma, linuxdrv, wdm, rtos, memlayout, harvard, pipeline, zerocopy };

  /** Knowledge-base cards that are mainly a diagram ("Architecture diagrams" category). */
  const cards = [
    { cat: 'visual', diagram: 'mcu', title: L('MCU (Cortex-M) block diagram', 'MCU（Cortex-M）方塊圖'),
      points: [L('Masters (CPU buses, DMA) reach slaves (Flash, SRAM, peripherals) through the bus matrix; DMA and CPU only contend when they hit the same slave.', 'Master（CPU 匯流排、DMA）經由匯流排矩陣存取 slave（Flash、SRAM、周邊）；只有存取同一個 slave 時 DMA 與 CPU 才會互相競爭。'),
        L('APB peripherals sit behind bridges with their own prescalers: their clock, not SYSCLK, sets the timing of UART / SPI / timers.', 'APB 周邊位於橋接後面且有自己的除頻：決定 UART / SPI / 計時器時序的是它們的時脈，不是 SYSCLK。'),
        L('Every peripheral interrupt goes through the NVIC; priorities and grouping decide who preempts whom.', '每個周邊中斷都經過 NVIC；優先權與分組決定誰能搶占誰。')],
      followups: [L('Why can DMA and the CPU run in parallel without slowing each other down, and when do they collide?', '為什麼 DMA 和 CPU 可以平行跑而不互相拖慢？什麼時候會衝突？')], tryIt: { tier: 'mcu', iface: 'dmabus' } },
    { cat: 'visual', diagram: 'gpu', title: L('GPU architecture: chip and SM', 'GPU 架構：整顆晶片與 SM'),
      points: [L('The GigaThread engine hands thread blocks to SMs; a block never migrates, so blocks per SM (occupancy) is fixed by registers and shared memory.', 'GigaThread 引擎把 thread block 分給 SM；block 不會遷移，所以每個 SM 能放幾個 block（佔用率）由暫存器與 shared memory 決定。'),
        L('Each SM partition issues one warp instruction per cycle; latency is hidden by switching between ready warps.', '每個 SM 分區每週期發出一條 warp 指令；延遲靠在就緒的 warp 之間切換來隱藏。'),
        L('All SMs share L2 and HBM, so memory-bound kernels scale with bandwidth, not with SM count.', '所有 SM 共用 L2 與 HBM，所以記憶體受限的 kernel 隨頻寬擴展，不隨 SM 數量擴展。')],
      followups: [L('Where does a warp wait when it misses in L1, and what does the scheduler do meanwhile?', 'warp 在 L1 miss 時在哪裡等？這段時間排程器在做什麼？')], tryIt: { tier: 'ai', iface: 'hbm', fault: 'gpuOccupancy' } },
    { cat: 'visual', diagram: 'soc', title: L('Edge-AI / automotive SoC', '邊緣 AI / 車用 SoC'),
      points: [L('Camera → ISP → NPU is a chain of DMA engines writing to and reading from DRAM through the NoC.', '鏡頭 → ISP → NPU 是一串 DMA 引擎，透過 NoC 對 DRAM 寫入再讀出。'),
        L('Zero-copy (dma-buf) avoids extra DRAM round trips; QoS keeps real-time masters (ISP, display) from starving.', '零拷貝（dma-buf）省掉多餘的 DRAM 往返；QoS 防止即時 master（ISP、顯示）被餓死。'),
        L('The SMMU (IOMMU) isolates each master\'s DMA, which matters for safety and security.', 'SMMU（IOMMU）隔離每個 master 的 DMA，這對功能安全與資安都很重要。')],
      followups: [L('Estimate the DRAM bandwidth of four 4K30 cameras going through ISP and NPU.', '估算四路 4K30 鏡頭經過 ISP 與 NPU 需要的 DRAM 頻寬。')], tryIt: { tier: 'edge', iface: 'ispnoc', fault: 'nocStarve' } },
    { cat: 'visual', diagram: 'hier', title: L('Memory hierarchy at a glance', '一張圖看懂記憶體階層'),
      points: [L('Memorise the orders of magnitude, then estimate: a cache miss to DRAM costs ~300 cycles at 3 GHz.', '記住數量級再估算：3 GHz 下一次 cache miss 到 DRAM 約 300 個週期。'),
        L('Every layer exists to hide the latency of the one below it: locality decides how well that works.', '每一層存在的目的都是隱藏下一層的延遲：效果好不好取決於區域性。')],
      followups: [L('How many NVMe reads can you issue in the time of one HDD seek?', '一次 HDD 尋軌的時間內可以發出多少次 NVMe 讀取？')] },
    { cat: 'visual', diagram: 'iostack', title: L('Storage I/O stack: Linux vs Windows', '儲存 I/O 堆疊：Linux vs Windows'),
      points: [L('Same layering on both OSes: syscall → cache → filesystem → block / class layer → NVMe driver → PCIe → device.', '兩個 OS 分層相同：系統呼叫 → 快取 → 檔案系統 → 區塊 / class 層 → NVMe 驅動 → PCIe → 裝置。'),
        L('Know where each layer can add latency: page-cache misses, I/O scheduler merging, queue-depth limits, interrupt handling.', '要知道每一層可能增加延遲的地方：page cache miss、I/O 排程合併、佇列深度上限、中斷處理。')],
      followups: [L('Trace a 4 KB read from read() down to the NAND and back. Where would you put tracepoints?', '從 read() 追一個 4 KB 讀取到 NAND 再回來，你會在哪裡放 tracepoint？')], tryIt: { tier: 'ssd', iface: 'pcie' } },
    { cat: 'visual', diagram: 'nvme', title: L('NVMe command flow in 7 steps', 'NVMe 命令流程 7 步驟'),
      points: [L('Only the doorbells are MMIO writes; everything else is the device doing DMA into host memory.', '只有門鈴是 MMIO 寫入；其餘全部是裝置對主機記憶體做 DMA。'),
        L('The phase tag tells the driver which CQ entries are new without reading a register.', 'Phase tag 讓驅動不必讀暫存器就知道哪些 CQ 項目是新的。')],
      followups: [L('Which steps need a memory barrier on a weakly ordered CPU, and why?', '在弱序 CPU 上哪幾步需要記憶體屏障？為什麼？')], tryIt: { tier: 'ssd', iface: 'pcie' } },
    { cat: 'visual', diagram: 'boot', title: L('Boot chains: x86, ARM, Cortex-M', '開機鏈：x86、ARM、Cortex-M'),
      points: [L('All three follow the same idea: the smallest trusted code brings up memory and clocks, then loads something bigger.', '三種都遵循同一個概念：最小的可信程式先把記憶體與時脈帶起來，再載入更大的程式。'),
        L('Know where each failure shows up: no POST code (power / ROM), hang at DRAM training, missing driver at root mount.', '要知道每種失敗出現在哪：沒有 POST code（電源 / ROM）、卡在 DRAM 訓練、掛載根目錄時缺驅動。')],
      followups: [L('What is the minimum a Cortex-M must do before main() runs?', 'Cortex-M 在 main() 執行前最少要做什麼？')], tryIt: { boot: 'x86' } },
    { cat: 'visual', diagram: 'irq', title: L('Interrupt path end to end', '中斷完整路徑'),
      points: [L('Latency adds up across the path: controller, entry, top half, bottom half, scheduler.', '延遲沿路徑累加：控制器、進入例外、top half、bottom half、排程器。'),
        L('Split work: acknowledge and capture in the top half, process in a threaded IRQ or workqueue.', '工作要拆開：在 top half 確認與擷取，在 threaded IRQ 或 workqueue 處理。')],
      followups: [L('Measure interrupt latency on your board. What do you toggle, and what do you trigger the scope on?', '量測你板子上的中斷延遲：你切換什麼訊號、示波器觸發在哪？')], tryIt: { tier: 'touch', iface: 'int', fault: 'touchIntStorm' } },
    { cat: 'visual', diagram: 'pcie', title: L('PCIe: topology, layers and the TLP', 'PCIe：拓樸、分層與 TLP'),
      points: [L('A tree: the root complex owns config space, switches fan out, and every function is addressed by Bus:Device.Function.', '樹狀結構：Root Complex 掌管設定空間，交換器負責分支，每個 function 以 Bus:Device.Function 定址。'),
        L('Each layer adds its own wrapping: transaction (header, ECRC), data link (sequence, LCRC, ACK/NAK), physical (framing, encoding).', '每一層加上自己的封裝：交易層（header、ECRC）、資料鏈結層（序號、LCRC、ACK/NAK）、實體層（framing、編碼）。'),
        L('Debugging maps to layers: width / speed = physical, replays and correctable AER = data link, completion timeouts = transaction.', '除錯也對應分層：寬度 / 速度問題在實體層，重送與可修正 AER 在資料鏈結層，completion 逾時在交易層。')],
      followups: [L('lspci shows LnkSta x1 on an x4 slot. Which layer, and what do you check?', 'lspci 在 x4 插槽顯示 LnkSta x1，是哪一層的問題？你檢查什麼？')], tryIt: { tier: 'ssd', iface: 'pcie', fault: 'pcieDowntrain' } },
    { cat: 'visual', diagram: 'dma', title: L('DMA with a descriptor ring, step by step', 'DMA 描述符環逐步流程'),
      points: [L('Ownership is the whole protocol: the OWN bit says who may touch a descriptor, and a barrier makes sure the device sees the descriptor before the doorbell.', '整個協定的核心是「所有權」：OWN 位元決定誰能動描述符，屏障確保裝置先看到描述符、再看到門鈴。'),
        L('Streaming mappings need explicit cache maintenance on non-coherent SoCs; coherent memory is for small, long-lived control structures.', '不具一致性的 SoC 上，streaming 映射要明確做快取維護；coherent 記憶體用於小而常駐的控制結構。'),
        L('With an IOMMU the device only sees IOVAs, so a buggy or malicious device cannot write arbitrary memory.', '有 IOMMU 時裝置只看得到 IOVA，有 bug 或惡意的裝置就不能任意寫記憶體。')],
      followups: [L('Which of the seven steps breaks if you remove the wmb() before the doorbell?', '如果拿掉門鈴前的 wmb()，七個步驟裡哪一步會壞？')], tryIt: { coh: 'rx' } },
    { cat: 'visual', diagram: 'linuxdrv', title: L('Linux driver model: bus, device, driver, probe', 'Linux 驅動模型：bus、device、driver、probe'),
      points: [L('Devices come from firmware (Device Tree, ACPI) or enumeration (PCI, USB); drivers register ID tables; the bus matches them and calls probe().', '裝置來自韌體描述（Device Tree、ACPI）或列舉（PCI、USB）；驅動註冊 ID 表；匯流排做比對並呼叫 probe()。'),
        L('probe() acquires resources with devm_* (released automatically on failure or unbind) and registers with a subsystem so user space can reach it.', 'probe() 用 devm_* 取得資源（失敗或解除綁定時自動釋放），再向子系統註冊讓使用者空間存取。'),
        L('"Driver never probes" is almost always a match problem: compatible string, missing ID, or a dependency returning -EPROBE_DEFER.', '「驅動從不 probe」幾乎都是比對問題：compatible 字串、缺少 ID，或依賴回傳 -EPROBE_DEFER。')],
      followups: [L('How do you find out why a platform driver did not bind? Name the files you look at.', '平台驅動沒有綁定，你怎麼查原因？說出你會看哪些檔案。')], tryIt: { boot: 'arm' } },
    { cat: 'visual', diagram: 'wdm', title: L('Windows driver stack: IRPs, PnP and IRQL', 'Windows 驅動堆疊：IRP、PnP 與 IRQL'),
      points: [L('An I/O request becomes an IRP that travels down the device stack (filters → FDO → PDO) and completes back up.', 'I/O 請求變成 IRP，沿著裝置堆疊往下（filter → FDO → PDO），完成後再往上回傳。'),
        L('KMDF hides most IRP plumbing behind callbacks; the PnP and power managers drive start, stop and D0 / D3 transitions.', 'KMDF 用 callback 隱藏大部分 IRP 細節；PnP 與電源管理員負責啟動、停止與 D0 / D3 切換。'),
        L('IRQL decides what code may do: no paging or waiting at DISPATCH_LEVEL and above.', 'IRQL 決定程式能做什麼：DISPATCH_LEVEL 以上不能 paging，也不能等待。')],
      followups: [L('Your DPC touches pageable memory. What happens and how does WinDbg tell you?', '你的 DPC 存取了可分頁記憶體，會發生什麼事？WinDbg 會怎麼告訴你？')] },
    { cat: 'visual', diagram: 'rtos', title: L('RTOS task states and the scheduler', 'RTOS 任務狀態與排程器'),
      points: [L('A task is always in exactly one state; on a single core only the highest-priority Ready task runs.', '任務永遠處於某一個狀態；單核上只有最高優先權的就緒任務在執行。'),
        L('Blocking (queue, semaphore, delay) is what lets lower priorities run, so a task that never blocks starves everything below it.', '阻塞（queue、semaphore、delay）是讓低優先權得以執行的關鍵，從不阻塞的任務會餓死它以下的所有任務。'),
        L('ISRs never block: they use FromISR APIs and request a context switch on exit.', 'ISR 不能阻塞：要用 FromISR API，並在離開時請求切換。')],
      followups: [L('Draw what happens when an ISR gives a semaphore that a higher-priority task is waiting on.', '畫出 ISR 給出某個高優先權任務正在等的 semaphore 時，會發生什麼事。')], tryIt: { staff: 'pi' } },
    { cat: 'visual', diagram: 'memlayout', title: L('Process memory layout (and the MCU version)', '行程記憶體配置（以及 MCU 版本）'),
      points: [L('Code and constants at the bottom, globals above them, heap growing up, stack growing down, kernel on top.', '程式碼與常數在最下面，全域變數在上面，heap 往上長、stack 往下長，最上面是核心。'),
        L('On an MCU the same sections are split between flash and SRAM by the linker script.', 'MCU 上同樣的區段由 linker script 分配到 flash 與 SRAM。')],
      followups: [L('Point to where each variable in the example lands and explain why.', '指出範例中每個變數放在哪一段並說明原因。')] },
    { cat: 'visual', diagram: 'harvard', title: L('Von Neumann vs Harvard', '馮紐曼 vs 哈佛'),
      points: [L('One shared memory and bus vs separate instruction and data paths; real CPUs mix both (modified Harvard).', '一套共用的記憶體與匯流排 vs 分開的指令與資料路徑；實際 CPU 兩者混用（修改型哈佛）。')],
      followups: [L('Why do MCUs and DSPs favour Harvard?', '為什麼 MCU 與 DSP 偏好哈佛架構？')] },
    { cat: 'visual', diagram: 'pipeline', title: L('Five-stage pipeline, forwarding and hazards', '五級管線、forwarding 與 hazard'),
      points: [L('The timing grid shows a load-use stall that forwarding cannot remove.', '時序圖展示 forwarding 也無法消除的 load-use 停頓。')],
      followups: [L('Where would a branch misprediction show up in this grid?', '分支預測錯誤會出現在這張圖的哪裡？')] },
    { cat: 'visual', diagram: 'zerocopy', title: L('Zero copy: how many copies does read() + send() make?', '零拷貝：read() + send() 會複製幾次？'),
      points: [L('Count both copies and context switches: read() + send() = 2 DMA + 2 CPU copies + 4 user / kernel switches.', '要同時算複製與上下文切換：read() + send() = 2 次 DMA + 2 次 CPU 複製 + 4 次使用者 / 核心切換。'),
        L('Every CPU copy costs CPU time and twice the bytes in DRAM bandwidth (read + write), and pollutes the caches.', '每次 CPU 複製都要花 CPU 時間，並吃掉兩倍的 DRAM 頻寬（讀 + 寫），還會污染快取。')],
      followups: [L('Which of these still works if you must encrypt (TLS) the data on the way?', '如果途中要加密（TLS），哪一種還能用？')] },
  ];

  /** Existing cards (by English title) that also get a diagram (one key or a list). */
  const ATTACH = {
    'SIMT, warps and the SM': 'gpu', 'Memory hierarchy & coalescing': 'gpu', 'RTOS: priorities, ISRs, stacks': ['rtos', 'mcu'], 'Peripheral buses in one minute': 'mcu',
    'Interrupt context vs process context': 'irq', 'Interrupts, exceptions and traps': 'irq', 'Memory hierarchy & AMAT': 'hier', 'Numbers every systems engineer should know': 'hier',
    '"NVMe throughput is half of spec"': 'nvme', 'Secure boot and the chain of trust': 'boot', 'System call path': 'iostack',
    'PCIe: TLPs, flow control, ordering and efficiency': 'pcie', 'Interrupt controllers, MSI-X and affinity': ['irq', 'pcie'], 'Memory allocation & the DMA API': 'dma',
    '"Random data corruption on DMA buffers"': 'dma', 'Lock-free SPSC ring buffer': 'dma', 'Linux device model & probe()': 'linuxdrv', 'Character devices, ioctl, mmap, poll': 'linuxdrv',
    'Scheduler, preemption and real-time': 'rtos', 'Kernel launch path & driver': 'wdm',
    'sk_buff, offloads and zero copy': 'zerocopy', 'Memory allocation & the DMA API': 'dma',
  };

  CF.kbDiagrams = { build: (k) => (BUILDERS[k] ? BUILDERS[k]() : null), keys: Object.keys(BUILDERS), cards, ATTACH };
})();
