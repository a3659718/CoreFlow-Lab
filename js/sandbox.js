/*
 * CoreFlow module: Custom Architecture Sandbox
 * --------------------------------------------
 * Assemble a host + interfaces + peripherals, then let the bottleneck engine
 * sum bandwidth demand per shared bus (and on the host memory fabric), compare
 * it with usable bandwidth (theoretical × efficiency) and total the power
 * budget. Overloaded buses pulse red with their exact utilization.
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const { clamp, htmlEl, svgEl } = CF.util;
  const tr = (window.CoreFlowI18n || { tr: (e) => e }).tr;

  /* ------------------------------------------------------------------
   * Catalog (typical figures; edit the numbers in the UI)
   * ------------------------------------------------------------------ */
  const HOSTS = {
    cortexm: { label: 'Cortex-M MCU', fabric: 'AHB/AXI Bus', fabricMBps: 800, powerW: 0.25, supports: ['i2c', 'spi'] },
    arm: { label: 'ARM Linux SoC', fabric: 'AXI Bus', fabricMBps: 12800, powerW: 4.5, supports: ['i2c', 'spi', 'csi2', 'pcie4'] },
    x86: { label: 'x86 Server', fabric: 'Memory Fabric (DDR5)', fabricMBps: 300000, powerW: 280, supports: ['i2c', 'spi', 'csi2', 'pcie4', 'pcie5'] },
  };
  const IFACES = {
    i2c: { label: 'I2C', rate: [1, 'Mbps'], powerW: 0.002 },
    spi: { label: 'SPI', rate: [50, 'Mbps'], powerW: 0.01 },
    csi2: { label: 'MIPI CSI-2 (4-lane)', rate: [10, 'Gbps'], powerW: 0.12 },
    pcie4: { label: 'PCIe Gen4 x4', rate: [63, 'Gbps'], powerW: 1.5 },
    pcie5: { label: 'PCIe Gen5 x4', rate: [126, 'Gbps'], powerW: 2.5 },
  };
  const PERIPHS = {
    cam4k: { label: '4K Camera (RAW12 @30fps)', rate: [3, 'Gbps'], powerW: 1.5, bus: 'csi2' },
    touch: { label: 'Touch IC', rate: [0.1, 'Mbps'], powerW: 0.02, bus: 'i2c' },
    nvme: { label: 'NVMe NAND SSD', rate: [56, 'Gbps'], powerW: 8, bus: 'pcie4' },
    nic100: { label: '100G NIC', rate: [100, 'Gbps'], powerW: 18, bus: 'pcie4' },
  };

  const SB = { host: 'arm', eff: 80, powerLimitW: 25, items: [], seq: 0 };

  const PRESETS = {
    camera: { label: tr('Smart camera (ARM SoC)', '智慧攝影機（ARM SoC）'), host: 'arm', limit: 15, items: [['iface', 'csi2', 1], ['iface', 'i2c', 1], ['iface', 'pcie4', 1], ['periph', 'cam4k', 4], ['periph', 'touch', 1], ['periph', 'nvme', 1]] },
    panel: { label: tr('Touch panel (Cortex-M)', '觸控面板（Cortex-M）'), host: 'cortexm', limit: 1, items: [['iface', 'i2c', 1], ['iface', 'spi', 1], ['periph', 'touch', 2]] },
    storage: { label: tr('Storage server (x86)', '儲存伺服器（x86）'), host: 'x86', limit: 400, items: [['iface', 'pcie4', 4], ['iface', 'pcie5', 1], ['periph', 'nvme', 4], ['periph', 'nic100', 1]] },
  };

  function addItem(kind, type, count = 1) {
    const cat = kind === 'iface' ? IFACES[type] : PERIPHS[type];
    const item = { id: ++SB.seq, kind, type, count, rate: cat.rate[0], unit: cat.rate[1], powerW: cat.powerW };
    if (kind === 'periph') item.bus = cat.bus;
    SB.items.push(item);
    return item;
  }

  function loadPreset(key) {
    const p = PRESETS[key];
    SB.host = p.host; SB.powerLimitW = p.limit; SB.items = [];
    p.items.forEach(([k, t, n]) => addItem(k, t, n));
    // the smart-camera preset ships with its camera bus on the edge of overload
    if (key === 'camera') SB.items.find((i) => i.type === 'cam4k').rate = 3;
    CF.log(`Sandbox preset → ${p.label}`, 'dim');
  }

  const toMBps = (rate, unit) => (rate * (unit === 'Gbps' ? 1000 : 1)) / 8;

  /* ------------------------------------------------------------------
   * Bottleneck + power engine
   * ------------------------------------------------------------------ */
  function compute() {
    const host = HOSTS[SB.host];
    const eff = SB.eff / 100;
    const buses = {};
    for (const it of SB.items.filter((i) => i.kind === 'iface')) {
      const b = buses[it.type] || (buses[it.type] = { type: it.type, label: IFACES[it.type].label, capRawMBps: 0, instances: 0, demand: 0, periphs: [], supported: host.supports.includes(it.type) });
      b.capRawMBps += it.count * toMBps(it.rate, it.unit);
      b.instances += it.count;
    }
    const findings = [];
    let fabricDemand = 0;
    for (const p of SB.items.filter((i) => i.kind === 'periph')) {
      const d = p.count * toMBps(p.rate, p.unit);
      fabricDemand += d;
      const b = buses[p.bus];
      if (!b) { findings.push({ lvl: 'bad', text: tr(`${PERIPHS[p.type].label} needs a ${IFACES[p.bus].label} controller: add one from the palette.`, `${PERIPHS[p.type].label} 需要 ${IFACES[p.bus].label} 控制器：請從元件區加入一個。`) }); continue; }
      b.demand += d;
      b.periphs.push(p);
    }
    const list = Object.values(buses).map((b) => {
      const cap = b.capRawMBps * eff;
      const util = cap > 0 ? b.demand / cap : (b.demand > 0 ? Infinity : 0);
      return { ...b, cap, util };
    });
    list.forEach((b) => {
      if (!b.supported) findings.push({ lvl: 'bad', text: tr(`${host.label} has no ${b.label} controller (unsupported interface).`, `${host.label} 沒有 ${b.label} 控制器（不支援的介面）。`) });
      if (b.util > 1) findings.push({ lvl: 'bad', text: b.cap > 0 ? tr(`${b.label} Bus: ${pct(b.util)} - OVERLOADED (${b.demand.toFixed(1)} of ${b.cap.toFixed(1)} MB/s usable).`, `${b.label} 匯流排：${pct(b.util)}，過載（需求 ${b.demand.toFixed(1)} MB/s，可用 ${b.cap.toFixed(1)} MB/s）。`) : tr(`${b.label} Bus: no usable capacity (count or rate is 0) but ${b.demand.toFixed(1)} MB/s is needed.`, `${b.label} 匯流排：沒有可用頻寬（數量或速率為 0），但需要 ${b.demand.toFixed(1)} MB/s。`) });
      else if (b.util > 0.8) findings.push({ lvl: 'warn', text: tr(`${b.label}: ${pct(b.util)}: little headroom for bursts.`, `${b.label}：${pct(b.util)}，突發流量的餘裕很小。`) });
    });
    const fabricCap = host.fabricMBps * eff;
    const fabric = { label: host.fabric, demand: fabricDemand, cap: fabricCap, util: fabricCap > 0 ? fabricDemand / fabricCap : (fabricDemand > 0 ? Infinity : 0) };
    if (fabric.util > 1) findings.push({ lvl: 'bad', text: tr(`${fabric.label}: ${pct(fabric.util)} - OVERLOADED: every peripheral DMA ends in host memory.`, `${fabric.label}：${pct(fabric.util)}，過載：所有周邊的 DMA 最後都進到主機記憶體。`) });
    let power = host.powerW;
    SB.items.forEach((i) => { power += i.count * i.powerW; });
    if (power > SB.powerLimitW) findings.push({ lvl: 'bad', text: tr(`Power ${fmtW(power)} exceeds the ${fmtW(SB.powerLimitW)} budget by ${fmtW(power - SB.powerLimitW)}.`, `功耗 ${fmtW(power)} 超過預算 ${fmtW(SB.powerLimitW)}，多出 ${fmtW(power - SB.powerLimitW)}。`) });
    if (!findings.length) findings.push({ lvl: 'ok', text: tr('All buses below 80% and inside the power budget.', '所有匯流排都低於 80%，且在功耗預算內。') });
    return { host, buses: list, fabric, power, findings };
  }

  const pct = (u) => (isFinite(u) ? `${(u * 100).toFixed(0)}%` : '∞');
  const fmtW = (w) => (w < 1 ? `${(w * 1000).toFixed(0)} mW` : `${w.toFixed(w < 10 ? 2 : 1)} W`);
  const fmtMB = (mb) => (mb >= 1000 ? `${(mb / 1000).toFixed(2)} GB/s` : `${mb.toFixed(mb < 1 ? 3 : 1)} MB/s`);

  /* ------------------------------------------------------------------
   * DOM
   * ------------------------------------------------------------------ */
  let panel, listEl, svg, summaryEl, hostSel, effIn, limIn;

  function build() {
    panel = document.getElementById('sandboxPanel');
    if (!panel) return;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Custom Architecture Sandbox · bottleneck & power budget', '自訂架構沙盒 · 瓶頸與功耗預算')));
    const pre = htmlEl('div', { class: 'sb-presets' });
    pre.append(htmlEl('span', { class: 'hint' }, tr('Presets:', '範例組態：')));
    Object.entries(PRESETS).forEach(([k, p]) => pre.append(htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { loadPreset(k); renderAll(); } }, p.label)));
    pre.append(htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { SB.items = []; renderAll(); } }, tr('Clear', '清空')));
    head.append(pre);
    panel.append(head);

    const grid = htmlEl('div', { class: 'sb-grid' });
    const left = htmlEl('div', { class: 'sb-left' });

    // global settings
    const glob = htmlEl('div', { class: 'sb-globals' });
    const hl = htmlEl('label', { class: 'la-field' });
    hl.append(htmlEl('span', null, tr('Host', '主機')));
    hostSel = htmlEl('select');
    Object.entries(HOSTS).forEach(([k, h]) => hostSel.append(htmlEl('option', { value: k }, h.label)));
    hostSel.addEventListener('change', () => { SB.host = hostSel.value; renderAll(); });
    hl.append(hostSel);
    const el = htmlEl('label', { class: 'la-field' });
    el.append(htmlEl('span', null, tr('Usable efficiency (%)', '可用效率（%）')));
    effIn = htmlEl('input', { type: 'number', min: 10, max: 100, step: 1 });
    effIn.addEventListener('change', () => { const x = parseFloat(effIn.value); if (isFinite(x)) SB.eff = clamp(Math.round(x), 10, 100); effIn.value = SB.eff; renderAll(); });
    el.append(effIn);
    const pl = htmlEl('label', { class: 'la-field' });
    pl.append(htmlEl('span', null, tr('Power limit (W)', '功耗上限（W）')));
    limIn = htmlEl('input', { type: 'number', min: 0.01, max: 10000, step: 'any' });
    limIn.addEventListener('change', () => { const x = parseFloat(limIn.value); if (isFinite(x)) SB.powerLimitW = clamp(x, 0.01, 10000); limIn.value = SB.powerLimitW; renderAll(); });
    pl.append(limIn);
    glob.append(hl, el, pl);
    left.append(glob);

    // palette
    const pal = htmlEl('div', { class: 'sb-palette' });
    const group = (title, cat, kind) => {
      const g = htmlEl('div', { class: 'sb-pal-group' });
      g.append(htmlEl('span', { class: 'fixes-label' }, title));
      Object.entries(cat).forEach(([k, c]) => g.append(htmlEl('button', { type: 'button', class: 'btn', onclick: () => { addItem(kind, k); renderAll(); } }, '+ ' + c.label)));
      return g;
    };
    pal.append(group(tr('Interfaces', '介面'), IFACES, 'iface'), group(tr('Peripherals', '周邊'), PERIPHS, 'periph'));
    left.append(pal);

    listEl = htmlEl('div', { class: 'sb-list' });
    left.append(listEl);

    const right = htmlEl('div', { class: 'sb-right' });
    svg = svgEl('svg', { class: 'sb-svg', role: 'img', 'aria-label': 'Sandbox topology' });
    right.append(svg);
    summaryEl = htmlEl('div', { class: 'sb-summary' });
    right.append(summaryEl);
    grid.append(left, right);
    panel.append(grid);
  }

  function renderList() {
    listEl.replaceChildren();
    const ifaceTypes = [...new Set(SB.items.filter((i) => i.kind === 'iface').map((i) => i.type))];
    const table = htmlEl('table', { class: 'sb-table' });
    const thead = htmlEl('tr');
    [tr('Component', '元件'), tr('Count', '數量'), tr('Data rate', '資料速率'), tr('Power / unit (W)', '單位功耗（W）'), tr('Attached bus', '連接的匯流排'), ''].forEach((h) => thead.append(htmlEl('th', null, h)));
    table.append(thead);
    if (!SB.items.length) {
      const row = htmlEl('tr');
      const td = htmlEl('td', { colspan: 6, class: 'hint' }, tr('Empty system: add interfaces and peripherals from the palette.', '系統是空的：從上方元件盤加入介面與周邊。'));
      row.append(td);
      table.append(row);
    }
    const num = (it, key, min, max, step) => {
      const i = htmlEl('input', { type: 'number', min, max, step, class: 'mini-num', 'aria-label': key });
      i.value = it[key];
      i.addEventListener('change', () => {
        let v = parseFloat(i.value);
        if (!isFinite(v)) v = it[key];
        v = clamp(key === 'count' ? Math.round(v) : v, min, max);
        i.value = v; it[key] = v;
        renderAll(false);
      });
      return i;
    };
    for (const it of SB.items) {
      const row = htmlEl('tr', { class: it.kind });
      const name = it.kind === 'iface' ? IFACES[it.type].label : PERIPHS[it.type].label;
      row.append(htmlEl('td', null, (it.kind === 'iface' ? '⇄ ' : '◉ ') + name));
      const c = htmlEl('td'); c.append(num(it, 'count', 0, 64, 1)); row.append(c);
      const r = htmlEl('td', { class: 'sb-rate' });
      const us = htmlEl('select', { 'aria-label': 'unit' });
      ['Mbps', 'Gbps'].forEach((u) => { const o = htmlEl('option', { value: u }, u); if (u === it.unit) o.selected = true; us.append(o); });
      us.addEventListener('change', () => { it.unit = us.value; renderAll(false); });
      r.append(num(it, 'rate', 0, 100000, 'any'), us);
      row.append(r);
      const p = htmlEl('td'); p.append(num(it, 'powerW', 0, 5000, 'any')); row.append(p);
      const b = htmlEl('td');
      if (it.kind === 'periph') {
        const bs = htmlEl('select', { 'aria-label': 'bus' });
        const opts = [...new Set([...ifaceTypes, it.bus])];
        opts.forEach((t) => { const o = htmlEl('option', { value: t }, IFACES[t].label + (ifaceTypes.includes(t) ? '' : tr(' (missing)', '（缺少）'))); if (t === it.bus) o.selected = true; bs.append(o); });
        bs.addEventListener('change', () => { it.bus = bs.value; renderAll(false); });
        b.append(bs);
      } else b.append(htmlEl('span', { class: 'hint' }, tr('shared bus', '共享匯流排')));
      row.append(b);
      const x = htmlEl('td');
      x.append(htmlEl('button', { type: 'button', class: 'btn ghost', 'aria-label': 'Remove ' + name, onclick: () => { SB.items = SB.items.filter((i) => i !== it); renderAll(); } }, '✕'));
      row.append(x);
      table.append(row);
    }
    listEl.append(table);
  }

  function renderTopology(res) {
    svg.replaceChildren();
    const buses = res.buses;
    const rowsNeeded = Math.max(3, buses.reduce((a, b) => a + Math.max(1, b.periphs.length), 0));
    const H = Math.max(260, rowsNeeded * 62 + 60);
    const W = 900;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const state = (u) => (u > 1 ? 'overload' : u > 0.8 ? 'warn' : 'ok');

    // host
    const hy = H / 2 - 40;
    const hg = svgEl('g', { class: 'sb-node host' }, svg);
    svgEl('rect', { x: 16, y: hy, width: 160, height: 80, rx: 8 }, hg);
    svgEl('text', { x: 28, y: hy + 26, class: 't' }, hg).textContent = res.host.label;
    svgEl('text', { x: 28, y: hy + 46, class: 's' }, hg).textContent = `${fmtW(res.host.powerW)} · ${res.host.fabric}`;
    svgEl('text', { x: 28, y: hy + 64, class: 's' }, hg).textContent = tr(`fabric ${fmtMB(res.host.fabricMBps)} raw`, `內部互連 ${fmtMB(res.host.fabricMBps)}（原始）`);

    // fabric bar
    const fx = 214, fs = state(res.fabric.util);
    const fg = svgEl('g', { class: `sb-bus ${fs}` }, svg);
    svgEl('line', { x1: 176, y1: H / 2, x2: fx, y2: H / 2, class: 'wire' }, fg);
    svgEl('rect', { x: fx, y: 30, width: 16, height: H - 60, rx: 4, class: 'bar' }, fg);
    const fill = clamp(res.fabric.util, 0, 1);
    svgEl('rect', { x: fx, y: 30 + (H - 60) * (1 - fill), width: 16, height: (H - 60) * fill, rx: 4, class: 'fill' }, fg);
    svgEl('text', { x: fx + 8, y: 20, class: 'lbl', 'text-anchor': 'middle' }, fg).textContent = `${res.fabric.label}: ${pct(res.fabric.util)}${fs === 'overload' ? tr(' - OVERLOADED', '，過載') : ''}`;

    // interfaces + peripherals
    let y = 40;
    buses.forEach((b) => {
      const rows = Math.max(1, b.periphs.length);
      const blockH = rows * 62;
      const cy = y + blockH / 2;
      const st = b.supported ? state(b.util) : 'overload';
      const g = svgEl('g', { class: `sb-bus ${st}` }, svg);
      svgEl('line', { x1: fx + 16, y1: cy, x2: 300, y2: cy, class: 'wire' }, g);
      svgEl('rect', { x: 300, y: cy - 26, width: 250, height: 52, rx: 7, class: 'box' }, g);
      svgEl('text', { x: 312, y: cy - 8, class: 't' }, g).textContent = `${b.label} ×${b.instances}`;
      svgEl('text', { x: 312, y: cy + 8, class: 's' }, g).textContent = `${fmtMB(b.demand)} / ${fmtMB(b.cap)} ${tr('usable', '可用')}`;
      svgEl('rect', { x: 312, y: cy + 14, width: 226, height: 5, rx: 2, class: 'bar' }, g);
      svgEl('rect', { x: 312, y: cy + 14, width: 226 * clamp(b.util, 0, 1), height: 5, rx: 2, class: 'fill' }, g);
      svgEl('text', { x: 556, y: cy - 30, class: 'lbl' }, g).textContent = !b.supported ? tr(`${b.label}: UNSUPPORTED on host`, `${b.label}：主機不支援`) : `${b.label} ${tr('Bus', '匯流排')}: ${pct(b.util)}${st === 'overload' ? tr(' - OVERLOADED', '，過載') : ''}`;
      b.periphs.forEach((p, i) => {
        const py = y + i * 62 + 31;
        const pg = svgEl('g', { class: 'sb-node periph' }, svg);
        svgEl('path', { d: `M550 ${cy} C 600 ${cy}, 590 ${py}, 640 ${py}`, class: 'wire' }, pg);
        svgEl('rect', { x: 640, y: py - 22, width: 244, height: 44, rx: 7 }, pg);
        svgEl('text', { x: 652, y: py - 5, class: 't' }, pg).textContent = `${PERIPHS[p.type].label} ×${p.count}`;
        svgEl('text', { x: 652, y: py + 12, class: 's' }, pg).textContent = `${fmtMB(p.count * toMBps(p.rate, p.unit))} · ${fmtW(p.count * p.powerW)}`;
      });
      y += blockH + 8;
    });
    if (!buses.length) {
      svgEl('text', { x: 300, y: H / 2, class: 's' }, svg).textContent = tr('Add an interface (I2C, SPI, CSI-2, PCIe) to create a bus.', '加入一個介面（I2C、SPI、CSI-2、PCIe）來建立匯流排。');
    }
  }

  function renderSummary(res) {
    summaryEl.replaceChildren();
    const over = res.power > SB.powerLimitW;
    const stats = htmlEl('div', { class: 'sb-stats' });
    const stat = (k, v, cls) => { const d = htmlEl('div', { class: 'tile ' + (cls || '') }); d.append(htmlEl('div', { class: 'k' }, k), htmlEl('div', { class: 'v' }, v)); stats.append(d); };
    stat(tr('Total bandwidth demand', '總頻寬需求'), fmtMB(res.fabric.demand));
    stat(res.fabric.label, `${(res.fabric.util * 100).toFixed(0)}%`, res.fabric.util > 1 ? 'bad' : res.fabric.util > 0.8 ? 'warn' : '');
    stat(tr('System power', '系統功耗'), `${fmtW(res.power)} / ${fmtW(SB.powerLimitW)}`, over ? 'bad' : res.power > 0.85 * SB.powerLimitW ? 'warn' : '');
    summaryEl.append(stats);
    const ul = htmlEl('ul', { class: 'sb-findings' });
    res.findings.forEach((f) => ul.append(htmlEl('li', { class: f.lvl }, f.text)));
    summaryEl.append(ul);
  }

  let lastBad = '';
  function renderAll(rebuildList = true) {
    hostSel.value = SB.host;
    effIn.value = SB.eff;
    limIn.value = SB.powerLimitW;
    if (rebuildList) renderList();
    const res = compute();
    renderTopology(res);
    renderSummary(res);
    const bad = res.findings.filter((f) => f.lvl === 'bad').map((f) => f.text).join(' | ');
    if (bad && bad !== lastBad) CF.log(`Sandbox: ${res.findings.find((f) => f.lvl === 'bad').text}`, 'warn');
    lastBad = bad;
  }

  function init() {
    build();
    if (!panel) return;
    loadPreset('camera');
    renderAll();
  }

  CF.sandbox = { SB, compute, addItem, loadPreset, renderAll: () => renderAll() };
  CF.ready(init);   // after the core has booted (all deferred scripts loaded)
})();
