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
    note(s, W, H, L('each level down: ~10× slower, ~10–100× larger', '每往下一層：約慢 10 倍、大 10–100 倍'));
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

  const BUILDERS = { mcu, gpu, soc, hier, iostack, nvme, boot, irq };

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
  ];

  /** Existing cards (by English title prefix) that also get a diagram. */
  const ATTACH = {
    'SIMT, warps and the SM': 'gpu', 'Memory hierarchy & coalescing': 'gpu', 'RTOS: priorities, ISRs, stacks': 'mcu', 'Peripheral buses in one minute': 'mcu',
    'Interrupt context vs process context': 'irq', 'Interrupts, exceptions and traps': 'irq', 'Memory hierarchy & AMAT': 'hier', 'Numbers every systems engineer should know': 'hier',
    '"NVMe throughput is half of spec"': 'nvme', 'Secure boot and the chain of trust': 'boot', 'System call path': 'iostack',
  };

  CF.kbDiagrams = { build: (k) => (BUILDERS[k] ? BUILDERS[k]() : null), keys: Object.keys(BUILDERS), cards, ATTACH };
})();
