/* =====================================================================
 * CoreFlow Lab: product explorer, "take the AI server rack apart"
 * ---------------------------------------------------------------------
 * Five animated SVG scenes: rack → compute tray → GPU package, plus the
 * liquid-cooling loop and the power chain. Flow layers (coolant, air,
 * power, data) animate with CSS and can be toggled. Click any part to
 * see what it is, typical numbers, failures / debugging and supply-chain
 * examples (js/productData.js); a quiz mode asks you to find parts.
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  const P = window.CoreFlowProducts;
  if (!CF || !P) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e, zh: false };
  const tr = I18N.tr;
  const L = (en, zh) => [en, zh];
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
  const { htmlEl } = CF.util;
  const NS = 'http://www.w3.org/2000/svg';
  const TONE = { cyan: '#22d3ee', violet: '#a78bfa', green: '#34d399', amber: '#fbbf24', pink: '#f472b6', blue: '#60a5fa', red: '#f87171', gray: '#5b6782', steel: '#8a97b0' };
  const FILL = { cyan: '#0c2230', violet: '#1a1733', green: '#0c2620', amber: '#2a2109', pink: '#2a1022', blue: '#0f1d36', red: '#2a0f14', gray: '#111a30', steel: '#161f33' };

  /* ---------------- tiny SVG helpers ---------------- */
  let svg, cur;   // current svg and the group new shapes go into
  function el(tag, attrs, parent, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    (parent || cur).append(e);
    return e;
  }
  /** Start a clickable component group. */
  function comp(id) {
    const d = P.C[id];
    const g = el('g', { class: 'px-comp', 'data-comp': id, tabindex: '0', role: 'button', 'aria-label': d ? T(d.name) : id }, svg);
    cur = g;
    return g;
  }
  function endComp() { cur = svg; }
  function rect(x, y, w, h, tone = 'gray', o = {}) { return el('rect', { x, y, width: w, height: h, rx: o.r ?? 5, fill: o.fill || FILL[tone], stroke: TONE[tone], 'stroke-width': o.sw || 1.3, class: o.cls || 'px-shape' }); }
  function label(x, y, t, o = {}) { return el('text', { x, y, 'font-size': o.fs || 11, fill: o.fill || '#dbe4f3', 'text-anchor': o.anchor || 'middle', 'font-weight': o.fw || 600, 'pointer-events': 'none', ...(o.rot ? { transform: `rotate(${o.rot} ${x} ${y})` } : {}) }, null, T(t)); }
  function circle(x, y, r, tone, o = {}) { return el('circle', { cx: x, cy: y, r, fill: o.fill || FILL[tone], stroke: TONE[tone], 'stroke-width': o.sw || 1.3, class: 'px-shape' }); }
  /** A flow line in an animation layer: kind = cold | hot | air | power | data */
  function flow(kind, d, o = {}) {
    const layer = { cold: 'water', hot: 'water', air: 'air', power: 'power', data: 'data' }[kind];
    const g = el('g', { class: `px-layer layer-${layer}` }, svg);
    el('path', { d, class: `px-flow px-${kind}`, fill: 'none', 'stroke-width': o.w || 3 }, g);
    if (o.arrow) {
      const [x, y, a] = o.arrow;
      el('path', { d: `M${x} ${y} l${-9 * Math.cos(a - 0.45)} ${-9 * Math.sin(a - 0.45)} l${9 * Math.cos(a - 0.45) - 9 * Math.cos(a + 0.45)} ${9 * Math.sin(a - 0.45) - 9 * Math.sin(a + 0.45)} z`, class: `px-head px-${kind}` }, g);
    }
    if (o.label) el('text', { x: o.label[0], y: o.label[1], class: `px-flow-label px-${kind}`, 'text-anchor': o.label[2] || 'middle' }, g, T(o.label[3]));
    return g;
  }
  function title(t) { el('text', { x: 16, y: 22, 'font-size': 13, fill: '#e6edf8', 'font-weight': 700 }, svg, T(t)); }
  function start(w, h, aria) {
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('class', 'px-svg');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', aria);
    cur = svg;
    el('rect', { x: 0, y: 0, width: w, height: h, rx: 10, fill: '#0a0f1d' });
    return svg;
  }

  /* ---------------- scene: rack ---------------- */
  function sceneRack() {
    start(900, 560, 'AI rack');
    title(L('Liquid-cooled AI rack (front view, rear parts drawn at the sides)', '液冷 AI 機櫃（前視圖，背面元件畫在兩側）'));
    // facility + CDU (left)
    comp('facility'); rect(20, 430, 160, 56, 'gray'); label(100, 454, L('Facility water (FWS)', '機房冷卻水（FWS）'), { fs: 11 }); label(100, 472, L('→ cooling plant', '→ 冷卻設備'), { fs: 9.5, fill: '#9fb0cc', fw: 400 }); endComp();
    comp('cdu'); rect(20, 250, 160, 140, 'blue'); label(100, 276, 'CDU', { fs: 14 }); label(100, 296, L('coolant distribution', '冷卻液分配'), { fs: 10, fw: 400 }); endComp();
    comp('pump'); circle(60, 335, 18, 'cyan'); label(60, 339, L('pump', '泵'), { fs: 9.5 }); endComp();
    comp('hx'); rect(96, 318, 68, 34, 'violet', { r: 3 }); label(130, 339, 'HX', { fs: 11 }); endComp();
    flow('hot', 'M 50 390 V 430', { arrow: [50, 430, Math.PI / 2] });
    flow('cold', 'M 150 430 V 390', { arrow: [150, 390, -Math.PI / 2] });
    // rack frame
    comp('rack'); rect(318, 34, 264, 506, 'steel', { fill: '#0d1424', sw: 2, r: 6 }); endComp();
    // manifolds (rear, drawn at the sides)
    comp('manifold'); rect(296, 60, 16, 450, 'blue', { r: 4 }); rect(588, 60, 16, 450, 'red', { r: 4 }); endComp();
    flow('cold', 'M 304 500 V 70', { w: 4 });
    flow('hot', 'M 596 70 V 500', { w: 4 });
    flow('cold', 'M 180 300 H 296', { arrow: [296, 300, 0], label: [238, 292, 'middle', L('supply', '供液')] });
    flow('hot', 'M 596 510 V 552 H 220 V 370 H 180', { arrow: [182, 370, Math.PI], label: [270, 547, 'middle', L('return (hot)', '回液（熱）')] });
    // rows
    const rows = [['mgmt', 1, 'gray'], ['powershelf', 3, 'amber'], ['tray', 10, 'cyan'], ['nvswitch', 9, 'violet'], ['tray', 8, 'cyan'], ['powershelf', 3, 'amber']];
    let y = 42;
    const pitch = 13.6;
    const groups = [];
    rows.forEach(([id, n, tone]) => {
      const y0 = y;
      comp(id);
      for (let i = 0; i < n; i++) {
        rect(330, y, 240, pitch - 2.6, tone, { r: 2, sw: 1 });
        if (id === 'tray') for (let k = 0; k < 4; k++) el('rect', { x: 420 + k * 26, y: y + 2.5, width: 20, height: pitch - 7.6, rx: 1.5, fill: '#14324a', stroke: 'none', class: 'px-shape' });
        if (id === 'nvswitch') for (let k = 0; k < 2; k++) el('rect', { x: 430 + k * 50, y: y + 2.5, width: 34, height: pitch - 7.6, rx: 1.5, fill: '#2c2557', stroke: 'none', class: 'px-shape' });
        y += pitch;
      }
      endComp();
      groups.push([id, y0, y, n]);
    });
    // quick disconnects on the tray rows
    comp('qd');
    groups.filter((g) => g[0] === 'tray').forEach(([, y0, , n]) => { for (let i = 0; i < n; i++) { circle(316, y0 + i * pitch + 5.5, 3, 'blue', { sw: 1 }); circle(584, y0 + i * pitch + 5.5, 3, 'red', { sw: 1 }); } });
    endComp();
    // busbar + NVLink spine (rear)
    comp('busbar'); rect(574, 40, 6, 474, 'amber', { r: 2, fill: '#5a4510' }); endComp();
    comp('nvlinkspine'); rect(321, 150, 6, 260, 'violet', { r: 2, fill: '#3a2f7a' }); endComp();
    comp('leak'); rect(340, 520, 220, 10, 'red', { r: 3, fill: '#2a0f14' }); label(450, 528.5, L('leak detection', '漏液偵測'), { fs: 8.5, fw: 400 }); endComp();
    // group labels
    const names = { mgmt: L('mgmt switch', '管理交換器'), powershelf: L('power shelves', '電源架'), tray: L('compute trays', '運算托盤'), nvswitch: L('NVLink switch trays', 'NVLink 交換托盤') };
    groups.forEach(([id, y0, y1, n]) => {
      el('path', { d: `M 612 ${y0 + 1} h 6 V ${y1 - 3} h -6`, fill: 'none', stroke: '#2a3a5e', 'pointer-events': 'none' }, svg);
      el('text', { x: 622, y: (y0 + y1) / 2 + 4, 'font-size': 10, fill: '#9fb0cc', 'pointer-events': 'none' }, svg, `${T(names[id])} ×${n}`);
    });
    // network + power on the right
    comp('spine'); rect(720, 44, 166, 64, 'green'); label(803, 70, L('Scale-out switch', 'Scale-out 交換器'), { fs: 11 }); label(803, 88, 'InfiniBand / Ethernet', { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    comp('optics'); rect(720, 116, 166, 40, 'green', { fill: '#0b1c17' }); label(803, 140, L('800G optics / AOC', '800G 光模組 / AOC'), { fs: 10.5 }); endComp();
    flow('data', 'M 570 200 C 660 200, 660 136, 720 136', { w: 2 });
    flow('data', 'M 570 400 C 680 400, 680 136, 720 136', { w: 2 });
    flow('data', 'M 570 150 C 650 150, 660 76, 720 76', { w: 2, label: [670, 186, 'middle', L('scale-out', 'scale-out')] });
    comp('pdu'); rect(720, 440, 166, 56, 'amber'); label(803, 464, L('Facility power', '機房供電'), { fs: 11 }); label(803, 482, L('415 V AC / HVDC', '415 V 交流 / 高壓直流'), { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    flow('power', 'M 720 468 H 712 V 56 H 580', { w: 2.5, arrow: [582, 56, Math.PI] });
    flow('power', 'M 712 468 V 506 H 580', { w: 2.5, arrow: [582, 506, Math.PI] });
    flow('power', 'M 577 70 V 500', { w: 2 });
    flow('data', 'M 324 160 V 400', { w: 2 });
    return svg;
  }

  /* ---------------- scene: compute tray ---------------- */
  function sceneTray() {
    start(900, 520, 'Compute tray');
    title(L('Compute tray (top view): front ← → rear', '運算托盤（俯視）：前面 ← → 後面'));
    comp('traychassis'); rect(30, 40, 840, 450, 'steel', { fill: '#0d1424', sw: 2, r: 8 }); label(60, 482, L('front', '前'), { fs: 10, fill: '#9fb0cc' }); label(840, 482, L('rear', '後'), { fs: 10, fill: '#9fb0cc' }); endComp();
    comp('nic'); for (let i = 0; i < 4; i++) { rect(44, 58 + i * 34, 96, 26, 'green', { r: 3 }); label(92, 75 + i * 34, 'NIC 800G', { fs: 9.5 }); } endComp();
    comp('e1s'); for (let i = 0; i < 4; i++) { rect(44, 202 + i * 26, 96, 20, 'violet', { r: 3 }); label(92, 216 + i * 26, 'E1.S SSD', { fs: 9.5 }); } endComp();
    comp('dpu'); rect(44, 318, 96, 40, 'green', { r: 3 }); label(92, 342, 'DPU', { fs: 11 }); endComp();
    comp('bmc'); rect(44, 370, 96, 32, 'gray', { r: 3 }); label(92, 390, 'BMC', { fs: 11 }); endComp();
    comp('fans'); for (let i = 0; i < 4; i++) { circle(172, 90 + i * 104, 16, 'gray'); el('path', { d: `M ${172 - 10} ${90 + i * 104} h 20 M 172 ${80 + i * 104} v 20`, stroke: '#5b6782', 'stroke-width': 2 }); } endComp();
    // two superchip boards
    [[60, 'A'], [270, 'B']].forEach(([by]) => {
      comp('board'); rect(212, by, 500, 196, 'pink', { fill: '#140d1c', r: 6 }); endComp();
      comp('cpu'); rect(232, by + 52, 86, 86, 'cyan'); label(275, by + 92, 'CPU', { fs: 13 }); label(275, by + 108, 'Grace', { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
      comp('mem'); for (let k = 0; k < 4; k++) rect(232 + k * 22, by + 18, 18, 26, 'violet', { r: 2 }); for (let k = 0; k < 4; k++) rect(232 + k * 22, by + 146, 18, 26, 'violet', { r: 2 }); endComp();
      comp('retimer'); rect(330, by + 150, 34, 22, 'green', { r: 2 }); endComp();
      [380, 540].forEach((gx) => {
        comp('gpu'); rect(gx, by + 30, 130, 120, 'amber'); label(gx + 65, by + 84, 'GPU', { fs: 14 }); label(gx + 65, by + 102, '2 dies + 8 HBM', { fs: 9.5, fw: 400, fill: '#d6c48a' }); endComp();
        comp('vrm'); rect(gx + 6, by + 158, 118, 24, 'red', { r: 2, fill: '#2a1414' }); label(gx + 65, by + 174, 'VRM', { fs: 10 }); endComp();
      });
      comp('coldplate');
      [232, 380, 540].forEach((gx, k) => el('rect', { x: gx - 5, y: k ? by + 25 : by + 47, width: k ? 140 : 96, height: k ? 130 : 96, rx: 8, fill: 'none', stroke: TONE.blue, 'stroke-width': 4, 'stroke-dasharray': '2 3', class: 'px-shape px-ring' }));
      endComp();
      comp('tubing');
      el('path', { d: `M 760 ${by + 40} H 685`, stroke: '#1e3a5f', 'stroke-width': 7, fill: 'none', class: 'px-shape' });
      el('path', { d: `M 535 ${by + 90} H 515`, stroke: '#1e3a5f', 'stroke-width': 7, fill: 'none', class: 'px-shape' });
      el('path', { d: `M 375 ${by + 90} H 323`, stroke: '#1e3a5f', 'stroke-width': 7, fill: 'none', class: 'px-shape' });
      el('path', { d: `M 275 ${by + 143} V ${by + 190} H 760`, stroke: '#3a1e1e', 'stroke-width': 7, fill: 'none', class: 'px-shape' });
      endComp();
      flow('cold', `M 760 ${by + 40} H 685`, { arrow: [685, by + 40, Math.PI] });
      flow('cold', `M 535 ${by + 90} H 515`);
      flow('hot', `M 375 ${by + 90} H 323`);
      flow('hot', `M 275 ${by + 143} V ${by + 190} H 760`, { arrow: [760, by + 190, 0] });
            flow('power', `M 445 ${by + 182} V ${by + 150} M 605 ${by + 182} V ${by + 150}`, { w: 2 });
      flow('data', `M 510 ${by + 70} H 540 M 670 ${by + 60} H 770 V ${by === 60 ? 152 : 282} H 790`, { w: 2 });
      flow('data', `M 140 ${by === 60 ? 100 : 300} C 190 ${by === 60 ? 100 : 300}, 200 ${by + 120}, 380 ${by + 120}`, { w: 1.6 });
    });
    comp('ibc'); rect(720, 216, 60, 46, 'amber', { r: 3 }); label(750, 236, '54→12V', { fs: 9.5 }); label(750, 252, 'IBC', { fs: 9, fw: 400, fill: '#d6c48a' }); endComp();
    flow('power', 'M 842 214 H 806 V 239 H 780', { w: 3, arrow: [782, 239, Math.PI] });
    flow('power', 'M 750 216 V 165 H 712 M 750 262 V 375 H 712', { w: 2.5 });
    comp('busbar'); rect(842, 196, 18, 36, 'amber', { r: 3, fill: '#5a4510' }); label(851, 190, '54V', { fs: 9 }); endComp();
    comp('qd'); [[100], [310]].forEach(([qy]) => { circle(842, qy, 10, 'blue'); circle(842, qy + 150, 10, 'red'); }); endComp();
    comp('nvlinkconn'); rect(790, 270, 46, 24, 'violet', { r: 3 }); rect(790, 140, 46, 24, 'violet', { r: 3 }); label(813, 134, 'NVLink', { fs: 9 }); endComp();
    flow('cold', 'M 832 100 H 760 M 832 310 H 760', { w: 3 });
    flow('hot', 'M 760 250 H 832 M 760 460 H 832', { w: 3 });
    flow('air', 'M 36 50 H 860', { w: 2, arrow: [860, 50, 0], label: [450, 36, 'middle', L('air: front → rear (residual ~15%)', '氣流：前 → 後（剩餘約 15%）')] });
    flow('air', 'M 36 478 H 860', { w: 2, arrow: [860, 478, 0] });
    return svg;
  }

  /* ---------------- scene: GPU package ---------------- */
  function sceneGpu() {
    start(900, 520, 'GPU package');
    title(L('GPU package: top view (left) and cross-section (right)', 'GPU 封裝：俯視圖（左）與剖面圖（右）'));
    comp('substrate'); rect(40, 60, 380, 400, 'green', { fill: '#0e2018', r: 8 }); label(230, 450, L('ABF substrate', 'ABF 封裝基板'), { fs: 10, fill: '#9fb0cc' }); endComp();
    comp('caps'); [[56, 76], [392, 76], [56, 420], [392, 420], [56, 250], [392, 250]].forEach(([x, y]) => { for (let k = 0; k < 3; k++) rect(x, y + k * 9, 14, 6, 'gray', { r: 1, sw: 0.8 }); }); endComp();
    comp('interposer'); rect(84, 100, 292, 316, 'steel', { fill: '#1b2436', r: 4 }); label(230, 410, L('CoWoS interposer', 'CoWoS 中介層'), { fs: 10, fill: '#9fb0cc' }); endComp();
    comp('die'); rect(150, 130, 76, 250, 'amber'); rect(234, 130, 76, 250, 'amber'); label(188, 260, 'Die 0', { fs: 11 }); label(272, 260, 'Die 1', { fs: 11 }); endComp();
    flow('data', 'M 226 200 H 234 M 226 310 H 234', { w: 3, label: [230, 124, 'middle', L('10 TB/s die-to-die', '晶粒間 10 TB/s')] });
    comp('hbm'); for (let k = 0; k < 4; k++) { rect(100, 132 + k * 62, 40, 54, 'violet', { r: 3 }); rect(320, 132 + k * 62, 40, 54, 'violet', { r: 3 }); } label(120, 128, 'HBM', { fs: 9.5 }); label(340, 128, 'HBM', { fs: 9.5 }); endComp();
    flow('data', 'M 140 160 H 150 M 140 222 H 150 M 140 284 H 150 M 140 346 H 150 M 310 160 H 320 M 310 222 H 320 M 310 284 H 320 M 310 346 H 320', { w: 3 });
    // cross-section
    const X = 470, Wd = 400;
    comp('coldplate'); rect(X, 60, Wd, 56, 'blue', { r: 4 }); for (let k = 0; k < 18; k++) el('rect', { x: X + 14 + k * 21, y: 70, width: 8, height: 36, fill: '#1e3a5f', class: 'px-shape' }); label(X + Wd / 2, 56, L('cold plate (micro-channels)', '水冷板（微流道）'), { fs: 10 }); endComp();
    flow('cold', `M ${X - 20} 76 H ${X + Wd}`, { w: 3, arrow: [X + Wd, 76, 0] });
    flow('hot', `M ${X + Wd} 100 H ${X - 20}`, { w: 3, arrow: [X - 20, 100, Math.PI] });
    comp('tim'); rect(X + 80, 120, 240, 8, 'pink', { r: 1 }); label(X + 340, 128, 'TIM', { fs: 9.5, anchor: 'start' }); endComp();
    comp('die'); rect(X + 80, 132, 240, 44, 'amber', { r: 2 }); label(X + 200, 159, L('compute dies', '運算晶粒'), { fs: 11 }); endComp();
    comp('hbm'); [X + 10, X + 330].forEach((hx) => { rect(hx, 132, 60, 44, 'violet', { r: 2 }); for (let k = 1; k < 8; k++) el('line', { x1: hx + 4, x2: hx + 56, y1: 132 + k * 5.5, y2: 132 + k * 5.5, stroke: '#6d5fb8', 'stroke-width': 0.8 }); }); endComp();
    comp('bumps'); for (let k = 0; k < 38; k++) circle(X + 14 + k * 10, 181, 2.6, 'gray', { sw: 0.6 }); endComp();
    comp('interposer'); rect(X, 186, Wd, 20, 'steel', { fill: '#1b2436', r: 2 }); label(X + Wd / 2, 200, L('interposer (CoWoS)', '中介層（CoWoS）'), { fs: 9.5 }); endComp();
    comp('substrate'); rect(X - 20, 214, Wd + 40, 40, 'green', { fill: '#0e2018', r: 3 }); label(X + Wd / 2, 238, L('package substrate (ABF)', '封裝基板（ABF）'), { fs: 10 }); endComp();
    comp('caps'); rect(X - 14, 220, 16, 10, 'gray', { r: 1 }); rect(X + Wd + 2, 220, 16, 10, 'gray', { r: 1 }); endComp();
    comp('bga'); for (let k = 0; k < 22; k++) circle(X - 10 + k * 20, 264, 6, 'steel', { sw: 0.8 }); endComp();
    comp('board'); rect(X - 30, 274, Wd + 60, 30, 'pink', { fill: '#140d1c', r: 3 }); label(X + Wd / 2, 294, L('board (HDI PCB)', '電路板（HDI PCB）'), { fs: 10 }); endComp();
    comp('vrm'); rect(X - 26, 308, 90, 30, 'red', { r: 3, fill: '#2a1414' }); label(X + 19, 328, 'VRM', { fs: 10 }); endComp();
    flow('power', `M ${X + 19} 308 V 290 M ${X + 120} 300 V 180`, { w: 2.5, arrow: [X + 120, 182, -Math.PI / 2], label: [X + 128, 330, 'start', L('~0.8 V, >1 kA up through balls & bumps', '約 0.8 V、1 kA 以上經錫球與凸塊往上')] });
    flow('hot', `M ${X + 290} 150 V 118`, { w: 3, arrow: [X + 290, 118, -Math.PI / 2] });
    flow('data', `M ${X + 70} 196 H ${X + 80}`, { w: 3 });
    el('text', { x: 16, y: 490, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('Stack (top → bottom): cold plate · TIM · dies + HBM · micro-bumps · interposer ·', '由上到下：水冷板 · TIM · 晶粒 + HBM · 微凸塊 · 中介層 ·')));
    el('text', { x: 16, y: 506, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('substrate · BGA · board · VRM. Heat goes up, power comes up from below.', '基板 · BGA · 電路板 · VRM。熱往上走，電從下面送上來。')));
    return svg;
  }

  /* ---------------- scene: cooling loop ---------------- */
  function sceneCooling() {
    start(900, 520, 'Cooling loop');
    title(L('Liquid cooling: from the chip to the outside air', '液冷：從晶片一路到戶外空氣'));
    comp('rack'); rect(30, 70, 190, 300, 'steel', { fill: '#0d1424', sw: 2 }); label(125, 64, L('rack (TCS loop)', '機櫃（TCS 迴路）'), { fs: 10.5 }); endComp();
    comp('coldplate'); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) rect(70 + k * 70, 100 + r * 64, 56, 40, 'blue', { r: 4 }); endComp();
    comp('manifold'); rect(44, 90, 12, 270, 'red', { r: 3 }); rect(196, 90, 12, 270, 'blue', { r: 3 }); endComp();
    for (let r = 0; r < 4; r++) { flow('hot', `M 140 ${120 + r * 64} H 126`, { w: 2.5 }); flow('hot', `M 70 ${120 + r * 64} H 56`, { w: 2.5 }); }
    comp('cdu'); rect(300, 80, 250, 290, 'blue', { fill: '#0b1a2e' }); label(425, 74, 'CDU', { fs: 13 }); endComp();
    comp('pump'); circle(352, 160, 30, 'cyan'); label(352, 164, L('pumps N+1', '泵浦 N+1'), { fs: 9.5 }); endComp();
    comp('hx'); rect(410, 110, 120, 110, 'violet', { r: 4 }); for (let k = 0; k < 8; k++) el('line', { x1: 420, x2: 520, y1: 122 + k * 12, y2: 122 + k * 12, stroke: '#6d5fb8', 'stroke-width': 1 }); label(470, 236, L('heat exchanger', '熱交換器'), { fs: 10 }); endComp();
    comp('filter'); rect(326, 250, 56, 40, 'gray', { r: 3 }); label(354, 274, L('filter', '過濾'), { fs: 9.5 }); endComp();
    comp('sensors'); rect(410, 260, 120, 60, 'gray', { r: 3 }); label(470, 284, L('flow · ΔP · T', '流量 · 壓差 · 溫度'), { fs: 9.5 }); label(470, 302, L('leak · conductivity', '漏液 · 導電度'), { fs: 9.5 }); endComp();
    flow('cold', 'M 322 160 C 260 160, 260 110, 208 110', { arrow: [210, 110, Math.PI], label: [262, 104, 'middle', L('supply 30 °C', '供液 30 °C')] });
    flow('hot', 'M 50 360 V 388 H 280 V 270 H 326', { arrow: [326, 270, 0], label: [170, 382, 'middle', L('return 40 °C', '回液 40 °C')] });
    flow('hot', 'M 382 270 H 440 V 220', { w: 2.5, arrow: [440, 222, -Math.PI / 2] });
    flow('cold', 'M 410 160 H 382', { w: 2.5, arrow: [382, 160, Math.PI] });
    comp('facility'); rect(600, 110, 110, 220, 'gray', { fill: '#0e1626' }); label(655, 104, L('facility water', '機房冷卻水'), { fs: 10.5 }); label(655, 226, 'FWS', { fs: 12 }); endComp();
    flow('hot', 'M 530 140 H 600', { arrow: [600, 140, 0], label: [565, 132, 'middle', '45 °C'] });
    flow('cold', 'M 600 300 H 530', { arrow: [530, 300, Math.PI], label: [565, 318, 'middle', '28 °C'] });
    comp('tower'); el('path', { d: 'M 760 60 L 870 60 L 856 190 L 774 190 Z', fill: FILL.gray, stroke: TONE.steel, 'stroke-width': 1.5, class: 'px-shape' }); label(815, 120, L('cooling tower', '冷卻水塔'), { fs: 10.5 }); label(815, 138, L('/ dry cooler', '/ 乾式冷卻器'), { fs: 10 }); endComp();
    comp('chiller'); rect(760, 230, 110, 70, 'cyan', { fill: '#0b1f2b' }); label(815, 262, L('chiller', '冰水主機'), { fs: 11 }); label(815, 280, L('(hot days)', '（炎熱時）'), { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    flow('hot', 'M 710 140 H 760', { arrow: [760, 140, 0] });
    flow('cold', 'M 774 190 C 740 190, 740 300, 710 300', { arrow: [712, 300, Math.PI] });
    flow('cold', 'M 760 265 H 735', { w: 2 });
    flow('air', 'M 815 56 V 20', { arrow: [815, 22, -Math.PI / 2], label: [826, 34, 'start', L('heat to outside air', '熱排到戶外')] });
    comp('rdhx'); rect(30, 400, 190, 60, 'blue', { fill: '#0b1a2e' }); label(125, 426, L('rear-door HX', '背門熱交換器'), { fs: 10.5 }); label(125, 444, L('air-cooled share', '風冷部分'), { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    comp('crah'); rect(300, 400, 250, 60, 'gray'); label(425, 426, 'CRAH', { fs: 11 }); label(425, 444, L('room air, hot / cold aisles', '機房空氣、冷熱通道'), { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    flow('air', 'M 220 430 H 300', { arrow: [300, 430, 0] });
    flow('air', 'M 125 370 V 400', { arrow: [125, 400, Math.PI / 2] });
    comp('leak'); rect(600, 400, 270, 60, 'red', { fill: '#2a0f14' }); label(735, 426, L('leak detection everywhere', '各處都有漏液偵測'), { fs: 10.5 }); label(735, 444, L('keep supply above dew point', '供液溫度要高於露點'), { fs: 9.5, fw: 400, fill: '#fecaca' }); endComp();
    el('text', { x: 16, y: 500, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('Rule of thumb: flow (L/min) ≈ 14.3 × kW / ΔT(°C) for water. Click the CDU for the calculator.', '經驗公式：水的流量（L/min）≈ 14.3 × kW / ΔT（°C）。點 CDU 可用試算機。')));
    return svg;
  }

  /* ---------------- scene: power chain ---------------- */
  function scenePower() {
    start(900, 470, 'Power chain');
    title(L('Power: from the grid to the GPU core (~0.8 V)', '電力：從電網一路到 GPU 核心（約 0.8 V）'));
    const row1 = [['utility', L('Utility', '市電'), '11–33 kV', 'gray'], ['xfmr', L('Transformer', '變壓器'), '→ 415 V', 'gray'], ['ups', 'UPS', L('+ batteries', '+ 電池'), 'amber'], ['pdu', L('PDU / busway', 'PDU / 母線槽'), '415 V AC', 'amber']];
    const row2 = [['powershelf', L('Power shelf', '電源架'), 'AC → 54 V DC', 'amber'], ['busbar', L('Rack busbar', '機櫃匯流排'), '54 V · >2 kA', 'amber'], ['ibc', 'IBC', '54 → 12 V', 'amber'], ['vrm', 'VRM', '12 → 0.8 V', 'red'], ['gpu', 'GPU', '~1 kW', 'cyan']];
    row1.forEach(([id, n, sub, tone], i) => { const x = 30 + i * 220; comp(id); rect(x, 70, 170, 80, tone); label(x + 85, 104, n, { fs: 13 }); label(x + 85, 124, sub, { fs: 10, fw: 400, fill: '#d6c48a' }); endComp(); if (i < 3) flow('power', `M ${x + 170} 110 H ${x + 220}`, { arrow: [x + 220, 110, 0] }); });
    flow('power', 'M 775 150 V 200 H 115 V 250', { arrow: [115, 250, Math.PI / 2], label: [450, 194, 'middle', L('to the rack', '送到機櫃')] });
    row2.forEach(([id, n, sub, tone], i) => { const x = 30 + i * 176; comp(id); rect(x, 250, 140, 80, tone); label(x + 70, 284, n, { fs: 13 }); label(x + 70, 304, sub, { fs: 10, fw: 400, fill: '#d6c48a' }); endComp(); if (i < 4) flow('power', `M ${x + 140} 290 H ${x + 176}`, { arrow: [x + 176, 290, 0] }); });
    comp('bbu'); rect(30, 360, 140, 50, 'green'); label(100, 382, 'BBU', { fs: 12 }); label(100, 400, L('in-rack battery', '機櫃內電池'), { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    flow('power', 'M 100 360 V 330', { w: 2, arrow: [100, 332, -Math.PI / 2] });
    comp('caps'); rect(734, 360, 140, 50, 'gray'); label(804, 382, L('decoupling caps', '去耦電容'), { fs: 11 }); label(804, 400, L('fast current', '瞬間電流'), { fs: 9.5, fw: 400, fill: '#9fb0cc' }); endComp();
    flow('power', 'M 804 360 V 330', { w: 2 });
    el('text', { x: 16, y: 450, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('Each conversion loses a few % as heat. Click the power shelf or UPS for the efficiency calculator.', '每一次轉換都會損失幾 % 變成熱。點電源架或 UPS 可用效率試算機。')));
    return svg;
  }

  const VIEWS = [
    ['rack', L('🗄 Rack', '🗄 機櫃'), sceneRack], ['tray', L('🧩 Compute tray', '🧩 運算托盤'), sceneTray], ['gpu', L('🔬 GPU package', '🔬 GPU 封裝'), sceneGpu],
    ['cooling', L('💧 Cooling loop', '💧 液冷迴路'), sceneCooling], ['power', L('⚡ Power chain', '⚡ 供電路徑'), scenePower]];
  const LAYERS = [['water', L('💧 coolant', '💧 液冷')], ['air', L('🌬 air', '🌬 氣流')], ['power', L('⚡ power', '⚡ 電力')], ['data', L('🔗 data', '🔗 資料')]];

  /* ---------------- UI ---------------- */
  let root, stage, listEl, detailEl, searchIn, viewBtns = {}, layerOn = { water: true, air: true, power: true, data: true };
  let view = 'rack', selected = null, quiz = null, paused = false;

  function setView(v) {
    view = v;
    Object.entries(viewBtns).forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === v)));
    const fn = VIEWS.find((x) => x[0] === v)[2];
    stage.replaceChildren(fn());
    applyLayers();
    bindSvg();
    renderList();
    if (selected && !stage.querySelector(`[data-comp="${selected}"]`)) selected = null;
    markSelected();
    if (quiz) nextQuiz();
  }
  function applyLayers() {
    const s = stage.querySelector('svg');
    if (!s) return;
    LAYERS.forEach(([k]) => s.classList.toggle(`hide-${k}`, !layerOn[k]));
    s.classList.toggle('px-paused', paused);
  }
  function compsInView() { return [...new Set([...stage.querySelectorAll('[data-comp]')].map((e) => e.dataset.comp))]; }
  function bindSvg() {
    stage.querySelectorAll('.px-comp').forEach((g) => {
      const id = g.dataset.comp;
      const d = P.C[id];
      if (d) g.setAttribute('data-tip-text', `${T(d.name)} · ${tr('click for details', '點擊看詳細')}`);
      g.addEventListener('click', (e) => { e.stopPropagation(); pick(id); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); } });
      g.addEventListener('dblclick', () => { if (d && d.zoom && d.zoom !== view) setView(d.zoom); });
    });
  }
  function markSelected() {
    stage.querySelectorAll('.px-comp').forEach((g) => g.classList.toggle('sel', g.dataset.comp === selected));
    listEl.querySelectorAll('.px-item').forEach((b) => b.setAttribute('aria-current', String(b.dataset.comp === selected)));
  }
  function pick(id) {
    if (quiz) { answer(id); return; }
    selected = id;
    markSelected();
    renderDetail();
  }

  function renderList() {
    const q = (searchIn.value || '').trim().toLowerCase();
    listEl.replaceChildren();
    const ids = compsInView();
    const byCat = {};
    ids.forEach((id) => { const d = P.C[id]; if (!d) return; if (q && !JSON.stringify([d.name, d.sup]).toLowerCase().includes(q)) return; (byCat[d.cat] = byCat[d.cat] || []).push(d); });
    Object.keys(P.CATS).forEach((cat) => {
      if (!byCat[cat]) return;
      const [lab, tone] = P.CATS[cat];
      listEl.append(htmlEl('p', { class: `px-cat tone-${tone}` }, T(lab)));
      byCat[cat].forEach((d) => {
        const b = htmlEl('button', { type: 'button', class: 'px-item', 'data-comp': d.id, 'aria-current': String(d.id === selected) }, T(d.name));
        b.addEventListener('click', () => { if (quiz) return; pick(d.id); const g = stage.querySelector(`[data-comp="${d.id}"]`); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'nearest', inline: 'center' }); });
        b.addEventListener('mouseenter', () => stage.querySelectorAll(`[data-comp="${d.id}"]`).forEach((g) => g.classList.add('hov')));
        b.addEventListener('mouseleave', () => stage.querySelectorAll('.px-comp.hov').forEach((g) => g.classList.remove('hov')));
        listEl.append(b);
      });
    });
    if (!listEl.children.length) listEl.append(htmlEl('p', { class: 'hint' }, tr('No part matches in this view.', '這個視圖沒有符合的元件。')));
  }

  function renderDetail() {
    detailEl.replaceChildren();
    const d = selected && P.C[selected];
    if (!d) {
      detailEl.append(htmlEl('p', { class: 'hint' }, tr('Click any part in the picture (or in the list) to see what it does, its key numbers, how it fails and who makes it.', '點圖中任何元件（或清單）看它的用途、關鍵數字、怎麼壞、誰在做。')));
      return;
    }
    const [catLab, tone] = P.CATS[d.cat];
    detailEl.append(htmlEl('span', { class: `px-chip tone-${tone}` }, T(catLab)), htmlEl('h3', null, T(d.name)), htmlEl('p', null, T(d.what)));
    const sec = (icon, lab, body) => { const s = htmlEl('div', { class: 'px-sec' }); s.append(htmlEl('b', null, `${icon} ${lab}`), htmlEl('p', null, body)); detailEl.append(s); };
    sec('📏', tr('Key numbers (typical)', '關鍵數字（典型值）'), T(d.num));
    sec('🔧', tr('How it fails · how to debug', '怎麼壞 · 怎麼查'), T(d.fail));
    const sup = htmlEl('div', { class: 'px-sec' });
    sup.append(htmlEl('b', null, `🏭 ${tr('Supply chain (examples from public reporting)', '供應鏈（公開報導常見的例子）')}`));
    const chips = htmlEl('div', { class: 'px-sup' });
    d.sup.forEach((s) => chips.append(htmlEl('span', null, s)));
    sup.append(chips);
    detailEl.append(sup);
    if (d.calc && P.CALCS[d.calc]) renderCalc(P.CALCS[d.calc]);
    const act = htmlEl('div', { class: 'px-actions' });
    if (d.zoom && d.zoom !== view) { const b = htmlEl('button', { type: 'button', class: 'btn' }, tr('🔍 Look inside', '🔍 放大看內部')); b.addEventListener('click', () => setView(d.zoom)); act.append(b); }
    if (d.link) { const b = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('▶ Open in the simulator', '▶ 在模擬器中打開')); b.addEventListener('click', () => { CF.selectProduct(d.link.tier); if (d.link.iface) CF.selectIface(d.link.iface); const v = document.getElementById('vizPanel'); if (v) v.scrollIntoView({ behavior: 'smooth' }); }); act.append(b); }
    if (act.children.length) detailEl.append(act);
    detailEl.append(htmlEl('p', { class: 'hint px-disclaimer' }, tr('Numbers are typical teaching values. Supplier names are examples from public reports, not a complete list or an endorsement.', '數字為教學用典型值。供應商名稱是公開報導中的例子，不是完整名單，也不代表推薦。')));
  }

  function renderCalc(C) {
    const box = htmlEl('div', { class: 'kb-calc' });
    box.append(htmlEl('span', { class: 'fixes-label' }, `🧮 ${T(C.title)}`));
    const form = htmlEl('div', { class: 'kb-calc-in' });
    const out = htmlEl('dl', { class: 'extras kb-calc-out' });
    const vals = {};
    const compute = () => { out.replaceChildren(); C.out(vals, tr).forEach(([k, v]) => out.append(htmlEl('dt', null, k), htmlEl('dd', null, v))); };
    C.inputs.forEach((f) => {
      vals[f.k] = f.v;
      const l = htmlEl('label', { class: 'la-field' });
      l.append(htmlEl('span', null, T(f.label)));
      const i = htmlEl('input', { type: 'number', min: f.min, max: f.max, step: 'any' });
      i.value = f.v;
      i.addEventListener('input', () => { const x = parseFloat(i.value); if (isFinite(x)) { vals[f.k] = Math.min(f.max, Math.max(f.min, x)); compute(); } });
      l.append(i);
      form.append(l);
    });
    box.append(form, out);
    compute();
    detailEl.append(box);
  }

  /* ---------------- quiz: find the part ---------------- */
  let quizBar;
  function startQuiz() {
    quiz = { score: 0, total: 0, target: null };
    selected = null; markSelected();
    nextQuiz();
  }
  function stopQuiz() { quiz = null; quizBar.hidden = true; stage.querySelectorAll('.px-comp').forEach((g) => g.classList.remove('ok', 'bad', 'hint-me')); renderDetail(); }
  function nextQuiz() {
    const pool = compsInView().filter((id) => P.C[id] && !['rack', 'traychassis', 'board'].includes(id) && id !== (quiz && quiz.target));
    quiz.target = pool[Math.floor(Math.random() * pool.length)];
    quizBar.hidden = false;
    quizBar.replaceChildren();
    quizBar.append(htmlEl('b', null, `🎯 ${tr('Find:', '請點出：')} ${T(P.C[quiz.target].name)}`), htmlEl('span', { class: 'hint' }, `${tr('score', '得分')} ${quiz.score} / ${quiz.total}`));
    const skip = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Show me', '告訴我'));
    skip.addEventListener('click', () => { stage.querySelectorAll(`[data-comp="${quiz.target}"]`).forEach((g) => g.classList.add('hint-me')); quiz.total++; setTimeout(() => { stage.querySelectorAll('.hint-me').forEach((g) => g.classList.remove('hint-me')); nextQuiz(); }, 1500); });
    const stop = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Stop', '結束'));
    stop.addEventListener('click', stopQuiz);
    quizBar.append(skip, stop);
  }
  function answer(id) {
    quiz.total++;
    const ok = id === quiz.target;
    if (ok) quiz.score++;
    stage.querySelectorAll(`[data-comp="${id}"]`).forEach((g) => g.classList.add(ok ? 'ok' : 'bad'));
    if (!ok) stage.querySelectorAll(`[data-comp="${quiz.target}"]`).forEach((g) => g.classList.add('hint-me'));
    selected = quiz.target;
    renderDetail();
    setTimeout(() => { stage.querySelectorAll('.px-comp').forEach((g) => g.classList.remove('ok', 'bad', 'hint-me')); if (quiz) nextQuiz(); }, ok ? 700 : 1600);
  }

  function build() {
    root = document.getElementById('explorerPanel');
    if (!root) return;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Product teardown: liquid-cooled AI server rack', '產品拆解：液冷 AI 伺服器機櫃')), htmlEl('span', { class: 'hint' }, tr('click a part for details · double-click to zoom in · 🎯 practise finding parts', '點元件看說明 · 雙擊放大 · 🎯 練習找出元件')));
    root.append(head);
    const bar = htmlEl('div', { class: 'px-bar' });
    const views = htmlEl('div', { class: 'seg px-views', role: 'group', 'aria-label': tr('View', '視圖') });
    VIEWS.forEach(([k, lab]) => { const b = htmlEl('button', { type: 'button', 'aria-pressed': String(k === view) }, T(lab)); b.addEventListener('click', () => setView(k)); viewBtns[k] = b; views.append(b); });
    const layers = htmlEl('div', { class: 'px-layers' });
    LAYERS.forEach(([k, lab]) => {
      const l = htmlEl('label', { class: 'check' });
      const cb = htmlEl('input', { type: 'checkbox' });
      cb.checked = true;
      cb.addEventListener('change', () => { layerOn[k] = cb.checked; applyLayers(); });
      l.append(cb, document.createTextNode(T(lab)));
      layers.append(l);
    });
    const pause = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('⏸ Pause flow', '⏸ 暫停流動'));
    pause.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? tr('▶ Play flow', '▶ 播放流動') : tr('⏸ Pause flow', '⏸ 暫停流動'); applyLayers(); });
    const qb = htmlEl('button', { type: 'button', class: 'btn challenge-btn' }, tr('🎯 Find-the-part quiz', '🎯 辨識練習'));
    qb.addEventListener('click', () => (quiz ? stopQuiz() : startQuiz()));
    bar.append(views, layers, pause, qb);
    root.append(bar);
    quizBar = htmlEl('div', { class: 'px-quiz', hidden: true });
    root.append(quizBar);
    const wrap = htmlEl('div', { class: 'px-wrap' });
    stage = htmlEl('div', { class: 'px-stage' });
    const side = htmlEl('div', { class: 'px-side' });
    searchIn = htmlEl('input', { type: 'search', class: 'kb-search', placeholder: tr('Find a part or supplier…', '搜尋元件或供應商…'), 'aria-label': tr('Find a part', '搜尋元件') });
    searchIn.addEventListener('input', renderList);
    listEl = htmlEl('div', { class: 'px-list' });
    detailEl = htmlEl('div', { class: 'px-detail', 'aria-live': 'polite' });
    side.append(searchIn, listEl);
    wrap.append(stage, side, detailEl);
    root.append(wrap);
    stage.addEventListener('click', () => { if (!quiz) { selected = null; markSelected(); renderDetail(); } });
  }

  function init() {
    build();
    if (!root) return;
    const q = new URLSearchParams(location.search);
    const v = q.get('px');
    setView(VIEWS.some((x) => x[0] === v) ? v : 'rack');
    const pc = q.get('part');
    if (pc && P.C[pc]) find(pc); else renderDetail();
  }

  /** Open the first view that contains a part and select it (command palette, deep links). */
  function find(id) {
    if (!stage) return;
    if (!stage.querySelector(`[data-comp="${id}"]`)) {
      const hit = VIEWS.find(([, , fn]) => fn().querySelector(`[data-comp="${id}"]`));
      if (hit) setView(hit[0]);
    }
    if (quiz) stopQuiz();
    pick(id);
  }

  CF.productExplorer = { setView, pick, find, VIEWS };
  CF.ready(init);
})();
