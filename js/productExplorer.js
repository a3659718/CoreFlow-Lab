/* =====================================================================
 * CoreFlow Lab: product explorer, "take the products apart"
 * (one product per simulator tier, plus smart glasses and a robotaxi)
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
    flow('air', 'M 815 56 V 20', { arrow: [815, 22, -Math.PI / 2], label: [806, 34, 'end', L('heat to outside air', '熱排到戶外')] });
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

  /* ---------------- Lv.1: industrial MCU DAQ board ---------------- */
  function sceneMcu() {
    start(900, 520, 'MCU board');
    title(L('Industrial MCU DAQ module (board top view)', '工業 MCU 擷取模組（電路板俯視）'));
    comp('m_pcb'); rect(20, 40, 860, 440, 'green', { fill: '#0b1a14', sw: 2, r: 8 }); endComp();
    el('path', { d: 'M 406 64 V 448', stroke: '#fbbf24', 'stroke-width': 2, 'stroke-dasharray': '6 5', fill: 'none', 'pointer-events': 'none' }, svg);
    label(406, 58, L('isolation barrier', '隔離帶'), { fs: 9.5, fill: '#fbbf24' });
    comp('m_term'); for (let i = 0; i < 8; i++) { rect(34, 80 + i * 36, 40, 28, 'gray', { r: 3 }); label(54, 98 + i * 36, `CH${i}`, { fs: 9 }); } endComp();
    comp('m_prot'); rect(92, 80, 60, 280, 'red', { r: 4 }); label(122, 220, L('TVS · PTC · RC', 'TVS · PTC · RC'), { fs: 10, rot: -90 }); endComp();
    comp('m_afe'); rect(172, 90, 92, 110, 'pink'); label(218, 138, 'AFE', { fs: 13 }); label(218, 156, 'PGA ×1–128', { fs: 9.5, fw: 400, fill: '#f5c2dc' }); endComp();
    comp('m_ref'); rect(172, 226, 92, 54, 'amber'); label(218, 250, 'Vref', { fs: 11 }); label(218, 266, '4.096 V', { fs: 9.5, fw: 400, fill: '#d6c48a' }); endComp();
    comp('m_adc'); rect(282, 90, 86, 190, 'violet'); label(325, 176, 'ADC', { fs: 13 }); label(325, 194, '16-bit', { fs: 9.5, fw: 400, fill: '#c9bdf5' }); label(325, 208, '8 ch', { fs: 9.5, fw: 400, fill: '#c9bdf5' }); endComp();
    comp('m_iso'); rect(380, 130, 52, 70, 'blue'); label(406, 170, 'ISO', { fs: 10.5 }); rect(380, 300, 52, 56, 'blue'); label(406, 324, 'iso', { fs: 9.5 }); label(406, 338, 'DC/DC', { fs: 9 }); endComp();
    comp('m_mcu'); rect(480, 120, 150, 150, 'cyan'); label(555, 190, 'MCU', { fs: 15 }); label(555, 208, 'Cortex-M33', { fs: 10, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('m_temp'); rect(476, 54, 72, 40, 'pink', { r: 4 }); label(512, 78, 'TMP117', { fs: 10 }); endComp();
    comp('m_eeprom'); rect(564, 54, 72, 40, 'violet', { r: 4 }); label(600, 78, 'EEPROM', { fs: 10 }); endComp();
    comp('m_xtal'); rect(490, 292, 54, 24, 'gray', { r: 3 }); label(517, 308, '25 MHz', { fs: 9 }); rect(560, 292, 54, 24, 'gray', { r: 3 }); label(587, 308, '32 kHz', { fs: 9 }); endComp();
    comp('m_swd'); rect(660, 292, 70, 30, 'gray', { r: 3 }); label(695, 311, 'SWD', { fs: 10 }); endComp();
    comp('m_usb'); rect(676, 168, 84, 54, 'gray', { r: 4 }); label(718, 192, 'HS PHY', { fs: 10 }); label(718, 207, '+ ESD', { fs: 9, fw: 400, fill: '#9fb0cc' }); rect(790, 166, 80, 58, 'gray', { r: 10 }); label(830, 199, 'USB-C', { fs: 11 }); endComp();
    comp('m_pwr'); rect(660, 380, 210, 70, 'amber'); label(765, 406, L('24 V in', '24 V 輸入'), { fs: 11.5 }); label(765, 426, L('reverse protect → buck → LDO', '反接保護 → buck → LDO'), { fs: 9.5, fw: 400, fill: '#d6c48a' }); endComp();
    for (let i = 0; i < 8; i += 2) flow('data', `M 74 ${94 + i * 36} H 92`, { w: 2 });
    flow('data', 'M 152 145 H 172', { w: 2.5, arrow: [172, 145, 0] });
    flow('data', 'M 264 145 H 282', { w: 2.5, arrow: [282, 145, 0] });
    flow('power', 'M 264 253 H 282', { w: 2 });
    flow('data', 'M 368 165 H 380', { w: 2.5 });
    flow('data', 'M 432 165 H 480', { w: 2.5, arrow: [480, 165, 0], label: [456, 158, 'middle', 'SPI'] });
    flow('data', 'M 512 94 V 120 M 600 94 V 120', { w: 2, label: [650, 112, 'start', 'I²C'] });
    flow('data', 'M 630 195 H 676', { w: 2.5, arrow: [676, 195, 0] });
    flow('data', 'M 760 195 H 790', { w: 2.5 });
    flow('data', 'M 870 195 H 892', { w: 2.5, arrow: [892, 195, 0], label: [878, 160, 'end', L('to PC', '到電腦')] });
    flow('data', 'M 695 292 V 250 H 630', { w: 1.6 });
    flow('power', 'M 700 380 V 270 H 630', { w: 2.5, arrow: [632, 270, Math.PI], label: [706, 350, 'start', '3.3 V'] });
    flow('power', 'M 660 420 H 450 V 328 H 432', { w: 2.5, arrow: [434, 328, Math.PI] });
    flow('power', 'M 380 328 H 218 V 280', { w: 2.5, arrow: [218, 282, -Math.PI / 2], label: [300, 322, 'middle', L('isolated 5 V', '隔離 5 V')] });
    label(210, 470, L('field side (isolated)', '現場側（隔離）'), { fs: 10, fill: '#9fb0cc', fw: 400 });
    label(600, 470, L('host side', '主機側'), { fs: 10, fill: '#9fb0cc', fw: 400 });
    el('text', { x: 16, y: 506, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('Signal path: terminals → protection → AFE → ADC → isolator → MCU (DMA) → USB. Click the ADC or MCU to open it in the simulator.', '訊號路徑：端子 → 保護 → AFE → ADC → 隔離器 → MCU（DMA）→ USB。點 ADC 或 MCU 可在模擬器中打開。')));
    return svg;
  }

  /* ---------------- Lv.2: touch panel (exploded) ---------------- */
  function sceneTouch() {
    start(900, 520, 'Touch panel');
    title(L('Touch panel: exploded stack + FPC', '觸控面板：爆炸圖 + 軟板'));
    const layers = [['t_cover', 'cyan', '#0c2230'], ['t_oca', 'gray', '#121a2c'], ['t_sensor', 'pink', '#2a1022'], ['t_polarizer', 'violet', '#1a1733'], ['t_display', 'blue', '#0f1d36'], ['t_backlight', 'amber', '#2a2109']];
    layers.forEach(([id, tone, fill], i) => {
      const y = 60 + i * 52;
      comp(id);
      el('path', { d: `M 240 ${y} H 540 L 500 ${y + 30} H 200 Z`, fill, stroke: TONE[tone], 'stroke-width': 1.4, class: 'px-shape' });
      if (id === 't_sensor') { for (let k = 1; k < 10; k++) el('line', { x1: 200 + k * 30 + 4, y1: y + 29, x2: 240 + k * 30 - 4, y2: y + 1, stroke: '#f472b6', 'stroke-width': 0.8, 'pointer-events': 'none' }); el('line', { x1: 222, y1: y + 15, x2: 518, y2: y + 15, stroke: '#a78bfa', 'stroke-width': 0.8, 'pointer-events': 'none' }); }
      if (id === 't_display') for (let k = 0; k < 4; k++) el('line', { x1: 230, y1: y + 7 + k * 6, x2: 508 - k * 6, y2: y + 7 + k * 6, stroke: '#3b5b9a', 'stroke-width': 1, 'pointer-events': 'none' });
      endComp();
      el('path', { d: `M 194 ${y + 16} H 218`, stroke: '#2a3a5e', fill: 'none', 'pointer-events': 'none' }, svg);
      label(190, y + 20, P.C[id].name, { fs: 10.5, anchor: 'end' });
    });
    comp('t_fpc');
    el('path', { d: 'M 520 179 C 560 179, 560 190, 600 190', stroke: '#b58a1a', 'stroke-width': 10, fill: 'none', class: 'px-shape' });
    el('path', { d: 'M 520 283 C 560 283, 560 270, 600 270', stroke: '#b58a1a', 'stroke-width': 10, fill: 'none', class: 'px-shape' });
    rect(600, 120, 280, 230, 'amber', { fill: '#1c1608' }); label(612, 342, 'FPC', { fs: 10, fill: '#d6c48a', anchor: 'start' });
    endComp();
    comp('t_ic'); rect(620, 150, 110, 70, 'cyan'); label(675, 182, L('Touch IC', '觸控 IC'), { fs: 11 }); label(675, 200, 'AFE + DSP', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('t_ddic'); rect(750, 150, 110, 70, 'cyan'); label(805, 182, 'TDDI / DDIC', { fs: 11 }); label(805, 200, 'MIPI DSI', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('t_conn'); rect(700, 290, 100, 36, 'gray', { r: 3 }); label(750, 313, L('B2B connector', '板對板連接器'), { fs: 9.5 }); endComp();
    comp('t_host'); rect(640, 400, 220, 64, 'cyan'); label(750, 426, L('Host SoC', '主機 SoC'), { fs: 12 }); label(750, 446, 'i2c-hid / spi-hid → UI', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); endComp();
    flow('data', 'M 380 34 V 58', { w: 2.5, arrow: [380, 58, Math.PI / 2], label: [390, 44, 'start', L('finger changes ΔC', '手指改變 ΔC')] });
    flow('data', 'M 560 185 H 620', { w: 2.5, arrow: [620, 185, 0], label: [586, 176, 'middle', 'Rx'] });
    flow('data', 'M 805 220 V 252 H 590 V 270 H 560', { w: 2.5, arrow: [560, 270, Math.PI] });
    flow('data', 'M 675 220 V 308 H 700', { w: 2.5, arrow: [700, 308, 0] });
    flow('data', 'M 750 326 V 400', { w: 2.5, arrow: [750, 400, Math.PI / 2], label: [758, 372, 'start', 'I²C / SPI + INT#'] });
    flow('power', 'M 805 400 V 380 H 830 V 220', { w: 2 });
    el('text', { x: 16, y: 500, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('The display sits just below the sensor and is the biggest noise source; controllers scan in the display\'s quiet time or time-share the chip (TDDI).', '顯示器就在感測層下方，是最大的雜訊來源；控制器會在顯示器安靜時段掃描，或分時共用晶片（TDDI）。')));
    return svg;
  }

  /* ---------------- Lv.3: HDD (cover off) ---------------- */
  function sceneHdd() {
    start(900, 520, 'Hard disk drive');
    title(L('Enterprise HDD: inside the sealed drive (left) and the logic board (right)', '企業級硬碟：密封碟體內部（左）與邏輯板（右）'));
    comp('h_seal'); rect(20, 40, 520, 450, 'steel', { fill: '#10172a', sw: 2, r: 22 }); label(90, 60, L('helium-sealed', '氦氣密封'), { fs: 9.5, fill: '#9fb0cc', fw: 400 }); endComp();
    comp('h_platter');
    const spin = el('g', { class: 'px-spin' });
    el('circle', { cx: 230, cy: 250, r: 170, fill: '#1a2238', stroke: TONE.blue, 'stroke-width': 1.5, class: 'px-shape' }, spin);
    [150, 125, 100, 75].forEach((r) => el('circle', { cx: 230, cy: 250, r, fill: 'none', stroke: '#2b3a60', 'stroke-width': 1, 'pointer-events': 'none' }, spin));
    el('path', { d: 'M 230 216 L 230 82', stroke: '#4b6aa8', 'stroke-width': 3, 'pointer-events': 'none' }, spin);
    label(230, 404, L('platters · 7200 rpm', '碟片 · 7200 rpm'), { fs: 10 });
    endComp();
    comp('h_spindle'); circle(230, 250, 34, 'steel', { fill: '#222c44' }); label(230, 254, L('spindle', '主軸'), { fs: 9.5 }); endComp();
    comp('h_filter'); rect(44, 424, 76, 40, 'gray', { r: 4 }); label(82, 448, L('filter', '過濾器'), { fs: 9.5 }); endComp();
    comp('h_ramp'); rect(366, 120, 50, 20, 'gray', { r: 3 }); label(391, 134, L('ramp', '坡道'), { fs: 9 }); endComp();
    comp('h_vcm'); el('path', { d: 'M 452 424 A 58 58 0 0 0 528 430 L 524 476 A 92 92 0 0 1 444 470 Z', fill: FILL.red, stroke: TONE.red, 'stroke-width': 1.4, class: 'px-shape' }); el('path', { d: 'M 482 428 L 516 452 L 506 466 L 472 442 Z', fill: 'none', stroke: '#fca5a5', 'stroke-width': 2, class: 'px-shape' }); endComp();
    label(436, 482, L('VCM (magnet + coil)', 'VCM（磁鐵 + 線圈）'), { fs: 9.5, anchor: 'end', fill: '#fca5a5', fw: 400 });
    comp('h_hsa'); el('path', { d: 'M 506 450 L 306 172', stroke: '#8a97b0', 'stroke-width': 14, 'stroke-linecap': 'round', fill: 'none', class: 'px-shape' }); circle(470, 400, 20, 'steel', { fill: '#222c44' }); label(470, 404, L('pivot', '軸'), { fs: 8.5 }); endComp();
    comp('h_preamp'); rect(408, 302, 34, 22, 'pink', { r: 3 }); endComp();
    label(452, 300, L('preamp', '前置放大'), { fs: 9, anchor: 'start', fill: '#f5c2dc', fw: 400 });
    comp('h_head'); rect(294, 158, 22, 16, 'amber', { r: 2 }); endComp();
    label(286, 152, L('head', '磁頭'), { fs: 9.5, anchor: 'end' });
    comp('h_pcb'); rect(570, 40, 310, 450, 'pink', { fill: '#140d1c', r: 8 }); label(725, 62, L('PCBA (underside of the drive)', 'PCBA（碟體底部）'), { fs: 10.5 }); endComp();
    comp('h_soc'); rect(596, 84, 124, 96, 'cyan'); label(658, 124, 'SoC', { fs: 13 }); label(658, 142, 'Cortex-R + RDC', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); label(658, 156, 'LDPC · NCQ', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('h_dram'); rect(744, 84, 112, 52, 'violet'); label(800, 114, 'DRAM', { fs: 11 }); endComp();
    comp('h_flash'); rect(744, 146, 112, 34, 'violet'); label(800, 167, 'SPI flash', { fs: 10 }); endComp();
    comp('h_motordrv'); rect(596, 210, 124, 70, 'amber'); label(658, 240, L('Motor ctrl', '馬達控制'), { fs: 11 }); label(658, 258, 'spindle + VCM', { fs: 9.5, fw: 400, fill: '#d6c48a' }); endComp();
    comp('h_rv'); rect(744, 210, 112, 44, 'pink'); label(800, 237, L('RV / shock', 'RV / 衝擊'), { fs: 10 }); endComp();
    comp('h_sata'); rect(620, 420, 210, 50, 'gray'); label(725, 450, 'SATA / SAS', { fs: 12 }); endComp();
    flow('data', 'M 720 110 H 744', { w: 2.5 });
    flow('data', 'M 720 165 H 730 V 418', { w: 2.5, arrow: [730, 418, Math.PI / 2], label: [736, 390, 'start', L('host I/O', '主機 I/O')] });
    flow('data', 'M 744 232 H 722', { w: 2, arrow: [722, 232, Math.PI] });
    flow('data', 'M 310 178 L 418 312', { w: 2 });
    flow('data', 'M 442 312 H 556 V 130 H 596', { w: 2.5, arrow: [596, 130, 0], label: [546, 100, 'end', L('read / write signal', '讀寫訊號')] });
    flow('power', 'M 596 230 H 560 V 250 H 266', { w: 2.5, arrow: [266, 250, Math.PI] });
    flow('power', 'M 596 262 H 566 V 452 H 530', { w: 2.5, arrow: [530, 452, Math.PI] });
    el('text', { x: 16, y: 508, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('The VCM swings the arm; the servo loop keeps the head on track. Platters spin (pause with ⏸).', 'VCM 讓手臂擺動，伺服迴路讓磁頭保持在磁軌上。碟片會轉（可用 ⏸ 暫停）。')));
    return svg;
  }

  /* ---------------- Lv.4: M.2 SSD ---------------- */
  function sceneSsd() {
    start(900, 520, 'M.2 SSD');
    title(L('M.2 NVMe SSD: board (top), inside a die and inside a package (bottom)', 'M.2 NVMe SSD：電路板（上）、晶粒內部與封裝內部（下）'));
    comp('s_pcb'); rect(40, 56, 830, 156, 'green', { fill: '#0e2018', r: 6 }); circle(856, 134, 8, 'gray', { fill: '#0a0f1d' }); endComp();
    comp('s_conn'); rect(18, 78, 24, 112, 'amber', { r: 2, fill: '#5a4510' }); for (let k = 0; k < 10; k++) el('line', { x1: 20, x2: 40, y1: 84 + k * 10.5, y2: 84 + k * 10.5, stroke: '#fbbf24', 'stroke-width': 1, 'pointer-events': 'none' }); endComp();
    comp('s_ctrl'); rect(80, 84, 120, 104, 'cyan'); label(140, 128, L('Controller', '控制器'), { fs: 12 }); label(140, 146, 'NVMe · FTL', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); label(140, 160, 'LDPC · 8 ch', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('s_dram'); rect(215, 84, 62, 62, 'violet'); label(246, 119, 'DRAM', { fs: 10.5 }); endComp();
    comp('s_pmic'); rect(215, 156, 62, 34, 'amber'); label(246, 177, 'PMIC', { fs: 10 }); endComp();
    comp('s_plp'); rect(290, 84, 72, 106, 'amber', { fill: '#1c1608' }); for (let k = 0; k < 3; k++) circle(326, 102 + k * 27, 10, 'amber'); label(326, 184, 'PLP', { fs: 9 }); endComp();
    comp('s_nand'); for (let k = 0; k < 4; k++) { rect(380 + k * 115, 80, 100, 100, 'violet'); label(430 + k * 115, 128, 'NAND', { fs: 12 }); label(430 + k * 115, 146, '8–16 dies', { fs: 9.5, fw: 400, fill: '#c9bdf5' }); } endComp();
    comp('s_heatsink'); el('rect', { x: 70, y: 70, width: 774, height: 124, rx: 8, fill: 'none', stroke: TONE.blue, 'stroke-width': 3, 'stroke-dasharray': '2 4', class: 'px-shape px-ring' }); endComp();
    flow('data', 'M 4 134 H 80', { w: 3, arrow: [80, 134, 0], label: [12, 206, 'start', 'PCIe x4'] });
    flow('data', 'M 200 115 H 215', { w: 2.5 });
    flow('data', 'M 140 188 V 200 H 805 M 430 200 V 180 M 545 200 V 180 M 660 200 V 180 M 775 200 V 180', { w: 2 });
    label(612, 224, L('ONFI / Toggle NAND channels', 'ONFI / Toggle NAND 通道'), { fs: 9.5, fill: '#c9bdf5', fw: 400 });
    flow('power', 'M 42 96 H 58 V 66 H 208 V 173 H 215', { w: 2, arrow: [215, 173, 0] });
    label(160, 224, '2280 · 22 × 80 mm', { fs: 9.5, fill: '#9fb0cc', fw: 400 });
    // inside one die
    label(240, 254, L('Inside one die: 3D NAND (cross-section)', '晶粒內部：3D NAND（剖面）'), { fs: 11 });
    comp('s_3d');
    rect(40, 262, 400, 210, 'violet', { fill: '#0f0d1f' });
    for (let k = 0; k < 16; k++) el('rect', { x: 60, y: 276 + k * 9, width: 360, height: 5, fill: k % 2 ? '#2c2557' : '#3d3478', class: 'px-shape' });
    for (let j = 0; j < 6; j++) el('rect', { x: 92 + j * 58, y: 272, width: 14, height: 152, rx: 6, fill: '#a78bfa', opacity: 0.75, class: 'px-shape' });
    rect(60, 430, 360, 30, 'gray', { r: 3 }); label(240, 450, L('CMOS logic under the array', '陣列下方的 CMOS 邏輯'), { fs: 9.5 });
    endComp();
    // inside one package
    label(670, 254, L('Inside one package: stacked dies', '封裝內部：堆疊的晶粒'), { fs: 11 });
    comp('s_stack');
    el('rect', { x: 490, y: 262, width: 360, height: 186, rx: 6, fill: '#121a2c', stroke: '#5b6782', 'stroke-dasharray': '4 3', class: 'px-shape' });
    for (let k = 0; k < 8; k++) { const y = 416 - k * 18; rect(510 + k * 10, y, 230, 13, 'violet', { r: 1.5, sw: 1 }); el('path', { d: `M ${740 + k * 10} ${y + 6} C ${790 + k * 6} ${y + 6}, 800 420, 810 434`, stroke: '#fbbf24', 'stroke-width': 0.9, fill: 'none', class: 'px-shape' }); }
    rect(500, 434, 340, 18, 'green', { r: 2, fill: '#0e2018' });
    for (let k = 0; k < 15; k++) circle(514 + k * 22, 460, 5, 'steel', { sw: 0.7 });
    endComp();
    label(846, 282, L('wire bonds', '打線'), { fs: 9, fill: '#fbbf24', fw: 400, anchor: 'end' });
    el('text', { x: 16, y: 500, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('200–300+ word-line layers; each vertical hole is one string of cells.', '200–300 層以上的字元線；每個垂直孔是一串記憶單元。')));
    el('text', { x: 480, y: 500, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('8–16 dies, wire-bonded, in one package.', '一個封裝內 8–16 顆晶粒，以打線連接。')));
    return svg;
  }

  /* ---------------- Lv.5: edge / automotive compute box ---------------- */
  function sceneEdge() {
    start(900, 520, 'Edge AI compute box');
    title(L('Edge / automotive AI compute box (lid off)', '邊緣 / 車用 AI 運算盒（開蓋）'));
    comp('e_case'); rect(130, 40, 560, 450, 'steel', { fill: '#0d1424', sw: 2, r: 10 }); endComp();
    comp('e_cooling'); for (let k = 0; k < 17; k++) rect(150 + k * 31, 48, 14, 38, 'blue', { r: 2 }); endComp();
    label(560, 104, L('heatsink fins / liquid cold plate', '散熱鰭片 / 液冷板'), { fs: 9.5, fill: '#9fb0cc', fw: 400 });
    for (let k = 0; k < 4; k++) { rect(28, 140 + k * 38, 64, 26, 'gray', { r: 4, cls: 'px-deco' }); label(60, 157 + k * 38, `CAM ${k}`, { fs: 9 }); }
    comp('e_camconn'); for (let k = 0; k < 4; k++) circle(146, 153 + k * 38, 10, 'gray'); endComp();
    comp('e_deser'); rect(172, 130, 96, 60, 'blue'); label(220, 156, L('Deser', '解串器'), { fs: 10.5 }); label(220, 172, 'GMSL', { fs: 9, fw: 400, fill: '#9fb0cc' }); rect(172, 210, 96, 60, 'blue'); label(220, 236, L('Deser', '解串器'), { fs: 10.5 }); label(220, 252, 'FPD-Link', { fs: 9, fw: 400, fill: '#9fb0cc' }); endComp();
    comp('e_eth'); rect(172, 296, 96, 52, 'green'); label(220, 318, L('Eth switch', '乙太交換器'), { fs: 10 }); label(220, 334, '1000BASE-T1', { fs: 8.5, fw: 400, fill: '#9fb0cc' }); endComp();
    comp('e_ddr'); [[290, 140], [290, 220], [486, 140], [486, 220]].forEach(([x, y]) => { rect(x, y, 36, 60, 'violet', { r: 3 }); label(x + 18, y + 34, 'LP5', { fs: 9 }); }); endComp();
    comp('e_soc'); rect(336, 140, 140, 140, 'cyan'); label(406, 200, 'AI SoC', { fs: 14 }); label(406, 218, 'CPU · GPU', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); label(406, 232, 'NPU · ISP', { fs: 9.5, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('e_pmic'); rect(336, 320, 140, 50, 'amber'); label(406, 350, 'PMIC', { fs: 11 }); endComp();
    comp('e_ufs'); rect(540, 128, 70, 48, 'violet'); label(575, 157, 'UFS', { fs: 11 }); endComp();
    comp('e_safety'); rect(540, 196, 130, 56, 'cyan'); label(605, 220, L('Safety MCU', '安全 MCU'), { fs: 10.5 }); label(605, 238, 'ASIL-D lockstep', { fs: 9, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('e_can'); rect(540, 272, 130, 40, 'green'); label(605, 297, 'CAN-FD ×4', { fs: 10.5 }); endComp();
    comp('e_powerin'); rect(540, 400, 120, 50, 'amber'); label(600, 422, L('12 / 48 V in', '12 / 48 V 輸入'), { fs: 10 }); label(600, 438, L('load-dump protect', '拋負載保護'), { fs: 8.5, fw: 400, fill: '#d6c48a' }); endComp();
    comp('e_conn'); rect(680, 290, 30, 180, 'gray', { r: 3 }); label(695, 380, L('vehicle connector', '車輛連接器'), { fs: 9.5, rot: -90 }); endComp();
    [[730, 270, L('vehicle CAN', '車輛 CAN')], [730, 330, L('other ECUs · lidar', '其他 ECU · 光達')], [730, 420, L('12 / 48 V battery', '12 / 48 V 電池')]].forEach(([x, y, t]) => { rect(x, y, 150, 40, 'gray', { r: 5, cls: 'px-deco' }); label(x + 75, y + 25, t, { fs: 10 }); });
    for (let k = 0; k < 4; k++) flow('data', `M 92 ${153 + k * 38} H 136`, { w: 2, arrow: [136, 153 + k * 38, 0] });
    flow('data', 'M 156 153 H 172 M 156 191 H 172 M 156 229 H 172 M 156 267 H 172', { w: 2 });
    flow('data', 'M 268 160 H 280 V 210 H 336 M 268 240 H 280 V 210', { w: 2.5, arrow: [336, 210, 0], label: [220, 204, 'middle', 'CSI-2'] });
    flow('data', 'M 476 210 H 530 V 152 H 540 M 530 210 V 224 H 540', { w: 2 });
    flow('data', 'M 605 252 V 272', { w: 2 });
    flow('data', 'M 670 292 H 680 M 710 290 H 730', { w: 2 });
    flow('data', 'M 268 322 H 300 V 290 H 360 V 280', { w: 2 });
    flow('data', 'M 220 348 V 386 H 680 M 710 350 H 730', { w: 1.6, label: [300, 380, 'start', L('Ethernet', '乙太網路')] });
    flow('power', 'M 730 440 H 710 M 680 425 H 660', { w: 2.5, arrow: [660, 425, Math.PI] });
    flow('power', 'M 540 425 H 406 V 370', { w: 2.5, arrow: [406, 372, -Math.PI / 2] });
    flow('power', 'M 452 320 V 280', { w: 2.5, arrow: [452, 282, -Math.PI / 2] });
    flow('hot', 'M 420 138 V 90', { w: 3, arrow: [420, 90, -Math.PI / 2] });
    el('text', { x: 16, y: 508, 'font-size': 10.5, fill: '#9fb0cc' }, svg, T(L('Cameras → deserializers → SoC (CSI-2) → LPDDR; the safety MCU owns the vehicle CAN and the safe state.', '鏡頭 → 解串器 → SoC（CSI-2）→ LPDDR；安全 MCU 負責車輛 CAN 與安全狀態。')));
    return svg;
  }

  /* ---------------- smart glasses: physical layout ---------------- */
  function sceneGlasses() {
    start(900, 520, 'Smart glasses');
    title(L('Camera AI glasses: where the parts sit', '相機 AI 眼鏡：元件放在哪裡'));
    comp('g_frame');
    el('path', { d: 'M 120 70 Q 120 56 140 56 H 760 Q 780 56 780 70 V 150 Q 780 206 730 206 H 520 Q 470 206 462 150 Q 450 128 438 150 Q 430 206 380 206 H 170 Q 120 206 120 150 Z', fill: '#121a2c', stroke: TONE.cyan, 'stroke-width': 1.6, class: 'px-shape' });
    el('rect', { x: 150, y: 76, width: 270, height: 116, rx: 44, fill: '#0c2230', stroke: '#1e5266', 'stroke-width': 1.2, class: 'px-shape' });
    el('rect', { x: 480, y: 76, width: 270, height: 116, rx: 44, fill: '#0c2230', stroke: '#1e5266', 'stroke-width': 1.2, class: 'px-shape' });
    rect(40, 250, 400, 64, 'gray', { fill: '#121a2c', r: 14 });
    rect(460, 250, 400, 64, 'gray', { fill: '#121a2c', r: 14 });
    endComp();
    label(285, 140, L('lens', '鏡片'), { fs: 10, fill: '#5d8fa5', fw: 400 });
    label(615, 140, L('lens', '鏡片'), { fs: 10, fill: '#5d8fa5', fw: 400 });
    label(240, 332, L('left temple (arm)', '左鏡腳'), { fs: 10, fill: '#9fb0cc', fw: 400 });
    label(860, 346, L('right temple (arm)', '右鏡腳'), { fs: 10, fill: '#9fb0cc', fw: 400, anchor: 'end' });
    comp('g_camera'); circle(136, 86, 12, 'pink'); circle(136, 86, 5, 'pink', { fill: '#000' }); endComp();
    label(136, 50, L('camera', '相機'), { fs: 10 });
    comp('g_led'); circle(764, 86, 7, 'pink', { fill: '#fde68a' }); endComp();
    label(764, 50, L('privacy LED', '隱私燈'), { fs: 10 });
    comp('g_mics'); circle(450, 66, 3.5, 'pink'); circle(130, 180, 3.5, 'pink'); circle(770, 180, 3.5, 'pink'); circle(410, 262, 3.5, 'pink'); circle(846, 262, 3.5, 'pink'); endComp();
    label(450, 50, L('mics ×5', '麥克風 ×5'), { fs: 10 });
    comp('g_wear'); rect(436, 160, 28, 14, 'pink', { r: 3 }); endComp();
    label(450, 196, L('wear sensor', '配戴偵測'), { fs: 9, fill: '#f5c2dc', fw: 400 });
    comp('g_hinge'); rect(46, 258, 26, 48, 'gray', { r: 3 }); rect(466, 258, 26, 48, 'gray', { r: 3 }); endComp();
    comp('g_battery'); rect(84, 262, 170, 40, 'amber'); label(169, 287, L('battery ~160 mAh', '電池 約 160 mAh'), { fs: 10 }); endComp();
    comp('g_speaker'); rect(266, 262, 70, 40, 'pink'); label(301, 286, L('speaker', '揚聲器'), { fs: 9.5 }); rect(814, 262, 40, 40, 'pink'); label(834, 286, 'spk', { fs: 9 }); endComp();
    comp('g_soc'); rect(502, 260, 100, 44, 'cyan'); label(552, 286, 'SoC', { fs: 11 }); endComp();
    comp('g_mem'); rect(610, 262, 48, 40, 'violet'); label(634, 286, 'mem', { fs: 9.5 }); endComp();
    comp('g_wifi'); rect(666, 262, 58, 40, 'green'); label(695, 286, 'Wi-Fi/BT', { fs: 8.5 }); endComp();
    comp('g_pmic'); rect(732, 262, 40, 40, 'amber'); label(752, 286, 'PMIC', { fs: 8.5 }); endComp();
    comp('g_imu'); rect(778, 262, 30, 40, 'pink'); label(793, 286, 'IMU', { fs: 8 }); endComp();
    comp('g_touch'); rect(510, 318, 300, 12, 'pink', { r: 6 }); endComp();
    label(686, 346, L('touchpad (outer side of the temple)', '觸控板（鏡腳外側）'), { fs: 9.5, fill: '#f5c2dc', fw: 400, anchor: 'end' });
    comp('g_button'); rect(604, 240, 40, 10, 'pink', { r: 4 }); endComp();
    label(650, 249, L('capture button', '拍攝鍵'), { fs: 9, fill: '#f5c2dc', fw: 400, anchor: 'start' });
    comp('g_case'); rect(40, 390, 260, 96, 'amber', { fill: '#1c1608', r: 30 }); label(170, 430, L('charging case', '充電盒'), { fs: 12 }); label(170, 450, L('battery + USB-C', '內建電池 + USB-C'), { fs: 9.5, fw: 400, fill: '#d6c48a' }); endComp();
    comp('g_phone'); rect(380, 396, 150, 84, 'cyan', { r: 12 }); label(455, 434, L('phone app', '手機 App'), { fs: 11 }); label(455, 452, L('pairing · media · AI relay', '配對 · 媒體 · AI 轉送'), { fs: 9, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('g_cloud'); rect(620, 396, 220, 84, 'cyan', { r: 30 }); label(730, 434, L('cloud AI assistant', '雲端 AI 助理'), { fs: 11 }); label(730, 452, L('voice + image questions', '語音 + 影像提問'), { fs: 9, fw: 400, fill: '#9fd8e6' }); endComp();
    flow('power', 'M 170 390 V 304', { w: 2.5, arrow: [170, 304, -Math.PI / 2], label: [178, 360, 'start', L('charge via contacts', '經接點充電')] });
    flow('power', 'M 120 262 V 226 H 752 V 262', { w: 2, arrow: [752, 262, Math.PI / 2] });
    label(340, 222, L('power + signals through the hinge flex and front frame', '電源與訊號經鉸鏈軟板與鏡框前端'), { fs: 9, fill: '#fbbf24', fw: 400 });
    flow('data', 'M 136 98 V 236 H 540 V 260', { w: 2, arrow: [540, 260, Math.PI / 2] });
    flow('data', 'M 695 302 V 368 H 455 V 396', { w: 2.5, arrow: [455, 396, Math.PI / 2], label: [600, 362, 'middle', 'BLE · Wi-Fi'] });
    flow('data', 'M 530 426 H 620', { w: 2.5, arrow: [620, 426, 0] });
    flow('data', 'M 620 456 H 530', { w: 2.5, arrow: [530, 456, Math.PI] });
    el('text', { x: 16, y: 508, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('Simplified layout based on public teardowns of camera AI glasses (Ray-Ban Meta class). Not an official design.', '依公開拆解資訊簡化的相機 AI 眼鏡配置（類 Ray-Ban Meta），不是官方設計。')));
    return svg;
  }

  /* ---------------- smart glasses: system data flow ---------------- */
  function sceneGlassesFlow() {
    start(900, 520, 'Smart glasses system flow');
    title(L('Camera AI glasses: system data flow', '相機 AI 眼鏡：系統資料流'));
    const ins = [['g_camera', L('Camera', '相機'), 'MIPI CSI-2'], ['g_mics', L('Mic array', '麥克風陣列'), 'PDM / TDM'], ['g_touch', L('Touchpad', '觸控板'), 'I²C'], ['g_button', L('Capture button', '拍攝鍵'), 'GPIO'], ['g_imu', 'IMU', 'SPI / I²C'], ['g_wear', L('Wear sensor', '配戴偵測'), 'I²C · INT']];
    ins.forEach(([id, n, bus], i) => {
      const y = 70 + i * 56;
      comp(id); rect(30, y, 150, 44, 'pink'); label(105, y + 27, n, { fs: 11 }); endComp();
      flow('data', `M 180 ${y + 22} H 300`, { w: 2.2, arrow: [300, y + 22, 0], label: [240, y + 16, 'middle', bus] });
    });
    comp('g_soc');
    rect(300, 60, 220, 324, 'cyan', { fill: '#0b1d29' });
    label(410, 80, L('Wearable SoC', '穿戴式 SoC'), { fs: 12.5 });
    [L('ISP + video encoder', 'ISP + 影像編碼'), L('always-on audio DSP (wake word)', '常開語音 DSP（喚醒詞）'), L('NPU · on-device AI', 'NPU · 裝置端 AI'), L('CPU · apps + connectivity', 'CPU · 應用 + 連線'), L('low-power sensor hub', '低功耗感測中樞')].forEach((t, k) => { el('rect', { x: 314, y: 92 + k * 56, width: 192, height: 44, rx: 6, fill: '#0f2a38', stroke: '#1e5266', class: 'px-shape' }); label(410, 119 + k * 56, t, { fs: 9.5, fw: 500 }); });
    endComp();
    comp('g_mem'); rect(330, 400, 190, 40, 'violet'); label(425, 425, L('LPDDR + flash (~32 GB)', 'LPDDR + 快閃（約 32 GB）'), { fs: 10 }); endComp();
    comp('g_pmic'); rect(300, 456, 100, 44, 'amber'); label(350, 483, 'PMIC', { fs: 10.5 }); endComp();
    comp('g_battery'); rect(420, 456, 100, 44, 'amber'); label(470, 483, L('battery', '電池'), { fs: 10.5 }); endComp();
    comp('g_case'); rect(600, 456, 140, 44, 'amber'); label(670, 483, L('charging case', '充電盒'), { fs: 10.5 }); endComp();
    comp('g_speaker'); rect(600, 70, 140, 44, 'pink'); label(670, 97, L('Open-ear speakers', '開放式揚聲器'), { fs: 10 }); endComp();
    comp('g_led'); rect(600, 140, 140, 44, 'pink'); label(670, 167, L('Privacy LED', '隱私燈'), { fs: 10 }); endComp();
    comp('g_wifi'); rect(600, 270, 140, 56, 'green'); label(670, 294, 'Wi-Fi + BT', { fs: 11 }); label(670, 312, L('radio + antenna', '射頻 + 天線'), { fs: 9, fw: 400, fill: '#9fb0cc' }); endComp();
    comp('g_phone'); rect(770, 270, 110, 56, 'cyan', { r: 10 }); label(825, 302, L('Phone app', '手機 App'), { fs: 10.5 }); endComp();
    comp('g_cloud'); rect(770, 110, 110, 70, 'cyan', { r: 24 }); label(825, 150, L('Cloud AI', '雲端 AI'), { fs: 11 }); endComp();
    flow('data', 'M 520 92 H 600', { w: 2.2, arrow: [600, 92, 0], label: [560, 86, 'middle', 'I²S'] });
    flow('data', 'M 520 162 H 600', { w: 2.2, arrow: [600, 162, 0], label: [560, 156, 'middle', 'GPIO'] });
    flow('data', 'M 520 298 H 600', { w: 2.5, arrow: [600, 298, 0], label: [560, 292, 'middle', 'SDIO / PCIe'] });
    flow('data', 'M 740 298 H 770', { w: 2.5, arrow: [770, 298, 0] });
    flow('data', 'M 812 270 V 180', { w: 2.2, arrow: [812, 180, -Math.PI / 2] });
    flow('data', 'M 840 180 V 270', { w: 2.2, arrow: [840, 270, Math.PI / 2] });
    label(806, 220, L('question', '提問'), { fs: 9, fill: '#c9bdf5', fw: 400, anchor: 'end' });
    label(846, 236, L('answer', '回答'), { fs: 9, fill: '#c9bdf5', fw: 400, anchor: 'start' });
    flow('data', 'M 425 384 V 400', { w: 2.5 });
    flow('power', 'M 600 478 H 520', { w: 2.5, arrow: [520, 478, Math.PI] });
    flow('power', 'M 420 478 H 400', { w: 2.5, arrow: [400, 478, Math.PI] });
    flow('power', 'M 314 456 V 384', { w: 2.5, arrow: [314, 386, -Math.PI / 2] });
    el('text', { x: 16, y: 512, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('Wake word on the low-power DSP · media to the phone over Wi-Fi · AI questions go phone → cloud → answer in the speakers.', '喚醒詞在低功耗 DSP 處理 · 照片影片經 Wi-Fi 送到手機 · AI 提問走手機 → 雲端 → 揚聲器回答。')));
    return svg;
  }

  /* ---------------- AI rack: co-packaged optics (CPO) ---------------- */
  function sceneCpo() {
    start(900, 520, 'Co-packaged optics');
    title(L('Co-packaged optics: light leaves right next to the switch chip', '共同封裝光學（CPO）：光就在交換晶片旁邊出去'));
    comp('o_els'); rect(20, 140, 64, 160, 'red'); label(52, 214, 'ELS', { fs: 11 }); label(52, 232, L('laser', '雷射'), { fs: 9, fw: 400, fill: '#f5b5b5' }); endComp();
    comp('o_substrate'); rect(120, 50, 340, 340, 'green', { fill: '#0b1a14', r: 8 }); label(128, 382, L('substrate', '基板'), { fs: 9, fill: '#8fd3b5', fw: 400, anchor: 'start' }); endComp();
    comp('o_switch'); rect(220, 150, 140, 140, 'amber'); label(290, 212, L('Switch ASIC', '交換 ASIC'), { fs: 11.5 }); label(290, 230, '51.2–102.4 Tb/s', { fs: 9, fw: 400, fill: '#d6c48a' }); endComp();
    comp('o_serdes'); rect(226, 156, 128, 7, 'cyan', { r: 2, sw: 1 }); rect(226, 277, 128, 7, 'cyan', { r: 2, sw: 1 }); rect(226, 166, 7, 108, 'cyan', { r: 2, sw: 1 }); rect(347, 166, 7, 108, 'cyan', { r: 2, sw: 1 }); label(290, 258, 'SerDes', { fs: 8.5, fill: '#9fd8e6', fw: 400 }); endComp();
    const oes = [[222, 72, 60, 58], [298, 72, 60, 58], [222, 312, 60, 58], [298, 312, 60, 58], [142, 152, 58, 56], [142, 232, 58, 56], [380, 152, 58, 56], [380, 232, 58, 56]];
    comp('o_oe'); oes.forEach(([x, y, w, h]) => { rect(x, y, w, h, 'violet', { r: 4 }); label(x + w / 2, y + h / 2 + 4, 'OE', { fs: 9.5 }); }); endComp();
    comp('o_fau');
    [[232, 62, 40, 10], [308, 62, 40, 10], [232, 370, 40, 10], [308, 370, 40, 10], [132, 160, 10, 40], [132, 240, 10, 40], [438, 160, 10, 40], [438, 240, 10, 40]].forEach(([x, y, w, h]) => rect(x, y, w, h, 'gray', { r: 2, sw: 1 }));
    endComp();
    comp('o_shuffle'); rect(60, 432, 470, 40, 'green'); label(295, 456, L('fibre shuffle → MPO front panel', '光纖重排 → MPO 前面板'), { fs: 10.5 }); endComp();
    flow('data', 'M 132 192 H 104 V 432', { w: 1.8 });
    flow('data', 'M 132 272 H 104', { w: 1.8 });
    flow('data', 'M 252 62 V 42 H 104 V 160', { w: 1.8 });
    flow('data', 'M 328 62 V 42 H 494 V 432', { w: 1.8 });
    flow('data', 'M 448 180 H 494', { w: 1.8 });
    flow('data', 'M 448 260 H 494', { w: 1.8 });
    flow('data', 'M 252 380 V 432', { w: 1.8 });
    flow('data', 'M 328 380 V 432', { w: 1.8, label: [334, 420, 'start', L('fibres', '光纖')] });
    flow('power', 'M 84 170 H 132', { w: 2, arrow: [132, 170, 0] });
    flow('power', 'M 84 250 H 132', { w: 2, arrow: [132, 250, 0] });
    label(52, 128, L('CW light', '連續光'), { fs: 9, fill: '#fbbf24', fw: 400 });
    // one optical engine, side view
    label(730, 58, L('One optical engine (side view)', '一顆光學引擎（側視）'), { fs: 11, fill: '#c9bdf5' });
    comp('o_eic'); rect(620, 76, 200, 40, 'cyan'); label(720, 100, L('EIC: drivers + TIAs', 'EIC：驅動器 + TIA'), { fs: 10 }); for (let x = 632; x <= 808; x += 16) circle(x, 122, 2.5, 'cyan', { sw: 1 }); endComp();
    comp('o_pic'); rect(580, 128, 270, 64, 'violet'); label(640, 148, L('PIC (Si photonics)', 'PIC（矽光子）'), { fs: 9.5 }); el('path', { d: 'M 590 176 H 850', stroke: '#c4b5fd', 'stroke-width': 2, fill: 'none', 'pointer-events': 'none' }); endComp();
    flow('data', 'M 592 176 H 848', { w: 1.5 });
    comp('o_mod'); [690, 716, 742].forEach((x) => circle(x, 166, 8, 'pink', { fill: 'none', sw: 2 })); endComp();
    comp('o_pd'); rect(776, 168, 30, 16, 'amber', { r: 2 }); endComp();
    comp('o_fau'); rect(850, 158, 34, 36, 'gray', { r: 3 }); endComp();
    comp('o_substrate'); rect(580, 198, 304, 14, 'green', { r: 3 }); endComp();
    label(716, 230, L('micro-ring modulators', '微環調變器'), { fs: 9, fill: '#f5c2dc', fw: 400 });
    label(791, 246, L('Ge photodiode', '鍺光偵測器'), { fs: 9, fill: '#fde68a', fw: 400 });
    label(888, 262, L('fibre attach', '光纖接合'), { fs: 9, fill: '#c3cbe0', fw: 400, anchor: 'end' });
    // compare: pluggable
    label(730, 298, L('Compare: pluggable OSFP module', '對照：可插拔 OSFP 光模組'), { fs: 11, fill: '#c9bdf5' });
    comp('o_trace'); rect(580, 352, 96, 14, 'amber', { r: 3 }); endComp();
    label(628, 344, L('long PCB trace', '長 PCB 走線'), { fs: 9, fill: '#fde68a', fw: 400 });
    comp('o_osfp'); rect(680, 312, 206, 116, 'gray', { fill: '#121a2c' }); label(783, 330, '800G OSFP', { fs: 10.5 }); label(783, 420, L('CMIS over I²C · DOM', 'CMIS（I²C）· DOM'), { fs: 9, fw: 400, fill: '#9fb0cc' }); endComp();
    comp('o_dsp'); rect(692, 342, 60, 52, 'cyan'); label(722, 372, 'DSP', { fs: 10.5 }); endComp();
    comp('o_pltx'); rect(762, 342, 70, 52, 'pink'); label(797, 366, L('lasers', '雷射'), { fs: 9.5 }); label(797, 380, 'TIA', { fs: 9 }); endComp();
    comp('o_cmis'); rect(842, 342, 36, 52, 'green'); label(860, 372, 'MCU', { fs: 8.5 }); endComp();
    label(580, 452, L('Pluggable: ~15 pJ/bit (DSP + long trace)', '可插拔：約 15 pJ/bit（DSP + 長走線）'), { fs: 10, anchor: 'start', fill: '#c3cbe0', fw: 500 });
    label(580, 470, L('CPO: ~5 pJ/bit (short reach, no DSP)', 'CPO：約 5 pJ/bit（短距、沒有 DSP）'), { fs: 10, anchor: 'start', fill: '#8fd3b5', fw: 500 });
    el('text', { x: 16, y: 508, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('Simplified from public CPO announcements (e.g. TSMC COUPE-based engines, external laser sources). Not any vendor\'s design.', '依公開 CPO 發表資訊簡化（例如 TSMC COUPE 光學引擎、外部雷射光源），不是任何廠商的設計。')));
    return svg;
  }

  /* ---------------- robotaxi: sensor layout (top view) ---------------- */
  function sceneAv() {
    start(900, 520, 'Robotaxi sensor layout');
    title(L('Robotaxi (Waymo-class): sensors and compute, top view', '自駕計程車（Waymo 類）：感測器與運算，俯視'));
    // fields of view (decoration)
    el('circle', { cx: 450, cy: 260, r: 238, fill: 'rgba(34,211,238,0.04)', stroke: '#1e5266', 'stroke-dasharray': '4 5', class: 'px-deco' });
    el('path', { d: 'M 676 260 L 890 150 L 890 370 Z', fill: 'rgba(244,114,182,0.07)', stroke: '#6b2450', class: 'px-deco' });
    el('path', { d: 'M 230 205 L 40 90 L 40 230 Z', fill: 'rgba(244,114,182,0.07)', stroke: '#6b2450', class: 'px-deco' });
    el('path', { d: 'M 230 315 L 40 290 L 40 430 Z', fill: 'rgba(244,114,182,0.07)', stroke: '#6b2450', class: 'px-deco' });
    el('path', { d: 'M 668 175 L 890 60 L 890 100 Z', fill: 'rgba(96,165,250,0.08)', stroke: '#1e3a6b', class: 'px-deco' });
    label(450, 40, L('overlapping 360° coverage · up to ~500 m', '重疊 360° 覆蓋 · 最遠約 500 m'), { fs: 9.5, fill: '#7fb6c8', fw: 400 });
    comp('a_vehicle');
    rect(230, 150, 440, 220, 'steel', { fill: '#10172a', sw: 2, r: 60 });
    [[280, 138], [560, 138], [280, 368], [560, 368]].forEach(([x, y]) => rect(x, y, 60, 14, 'gray', { r: 4, fill: '#1d2740' }));
    endComp();
    label(250, 395, L('rear', '車尾'), { fs: 9, fill: '#7d8aa5', fw: 400 });
    label(650, 395, L('front →', '車頭 →'), { fs: 9, fill: '#7d8aa5', fw: 400 });
    comp('a_dome'); circle(450, 260, 46, 'steel', { fill: '#161f33', sw: 1.6 }); endComp();
    label(450, 322, L('roof sensor dome', '車頂感測罩'), { fs: 9, fill: '#9fb0cc', fw: 400 });
    comp('a_lidar_top');
    const sp = el('g', { class: 'px-spin' });
    el('circle', { cx: 450, cy: 260, r: 20, fill: '#2a1022', stroke: TONE.pink, 'stroke-width': 1.5, class: 'px-shape' }, sp);
    el('path', { d: 'M 450 260 L 450 242', stroke: TONE.pink, 'stroke-width': 2.5, 'pointer-events': 'none' }, sp);
    endComp();
    label(450, 290, 'LiDAR', { fs: 8.5, fill: '#f5c2dc' });
    comp('a_cam');
    [0, 45, 90, 135, 180, 225, 270, 315].forEach((a) => { const r = a * Math.PI / 180; rect(450 + 36 * Math.cos(r) - 4, 260 + 36 * Math.sin(r) - 4, 8, 8, 'pink', { r: 1.5, sw: 1 }); });
    [[656, 226], [656, 286], [446, 154], [446, 358], [236, 256]].forEach(([x, y]) => rect(x, y, 8, 8, 'pink', { r: 1.5, sw: 1 }));
    endComp();
    label(450, 132, L('cameras ×13', '相機 ×13'), { fs: 9.5, fill: '#f5c2dc' });
    comp('a_lidar_peri'); circle(670, 260, 9, 'pink'); circle(240, 205, 8, 'pink'); circle(240, 315, 8, 'pink'); endComp();
    label(700, 266, L('front lidar', '前光達'), { fs: 9, fill: '#f5c2dc', fw: 400, anchor: 'start' });
    label(30, 250, L('rear lidars', '後光達'), { fs: 9, fill: '#f5c2dc', fw: 400, anchor: 'start' });
    comp('a_radar'); [[656, 168], [656, 344], [236, 166], [236, 346], [520, 148], [520, 364]].forEach(([x, y]) => rect(x, y, 14, 8, 'blue', { r: 2, sw: 1 })); endComp();
    label(700, 112, L('front radar', '前雷達'), { fs: 9, fill: '#9cc2f5', fw: 400, anchor: 'start' });
    label(226, 160, L('radar ×6', '雷達 ×6'), { fs: 9, fill: '#9cc2f5', fw: 400, anchor: 'end' });
    comp('a_ear'); [[380, 156], [380, 364], [610, 160], [610, 360]].forEach(([x, y]) => circle(x, y, 3.5, 'pink', { sw: 1 })); endComp();
    label(380, 395, L('EARs (audio)', 'EARs（音訊）'), { fs: 9, fill: '#f5c2dc', fw: 400 });
    comp('a_clean'); rect(498, 250, 8, 20, 'blue', { r: 2, sw: 1 }); rect(680, 246, 6, 28, 'blue', { r: 2, sw: 1 }); endComp();
    comp('a_compute'); rect(262, 214, 74, 92, 'cyan'); label(299, 256, L('compute', '主運算'), { fs: 10 }); label(299, 272, L('(trunk)', '（後車廂）'), { fs: 8.5, fw: 400, fill: '#9fd8e6' }); endComp();
    comp('a_switch'); rect(344, 214, 56, 36, 'green'); label(372, 236, 'TSN', { fs: 9.5 }); endComp();
    comp('a_fallback'); rect(344, 258, 56, 36, 'violet'); label(372, 280, L('backup', '備援'), { fs: 9 }); endComp();
    comp('a_storage'); rect(262, 312, 74, 24, 'violet'); label(299, 328, L('logger', '記錄器'), { fs: 9 }); endComp();
    comp('a_power'); rect(344, 302, 56, 34, 'amber'); label(372, 323, '2× LV', { fs: 9 }); endComp();
    comp('a_gnss'); rect(506, 196, 46, 22, 'green'); label(529, 211, 'GNSS', { fs: 8.5 }); endComp();
    comp('a_modem'); rect(506, 302, 46, 22, 'green'); label(529, 317, '5G', { fs: 9 }); endComp();
    comp('a_dbw'); rect(580, 200, 64, 120, 'amber'); label(612, 252, L('by-wire', '線控'), { fs: 9.5 }); label(612, 268, L('steer', '轉向'), { fs: 8.5, fw: 400, fill: '#d6c48a' }); label(612, 282, L('brake', '煞車'), { fs: 8.5, fw: 400, fill: '#d6c48a' }); endComp();
    flow('data', 'M 450 214 V 190 H 372 V 214', { w: 2 });
    flow('data', 'M 336 232 H 344', { w: 2 });
    flow('data', 'M 299 214 V 176 H 612 V 200', { w: 2, arrow: [612, 200, Math.PI / 2], label: [540, 172, 'middle', L('commands', '指令')] });
    flow('power', 'M 372 336 V 352 H 612 V 320', { w: 2, arrow: [612, 320, -Math.PI / 2] });
    label(16, 470, L('Public 6th-gen Waymo Driver figures: 13 cameras · 4 lidar · 6 radar · external audio receivers (5th gen: 29 cameras, 5 lidar, 6 radar).', '第 6 代 Waymo Driver 公開數字：13 顆相機 · 4 顆光達 · 6 顆雷達 · 外部音訊接收器（第 5 代：29 顆相機、5 顆光達、6 顆雷達）。'), { fs: 10, anchor: 'start', fill: '#c3cbe0', fw: 500 });
    el('text', { x: 16, y: 508, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('Waymo-class, simplified from public information; part positions are illustrative, not an official design.', 'Waymo 類，依公開資訊簡化；元件位置僅為示意，不是官方設計。')));
    return svg;
  }

  /* ---------------- robotaxi: lidar teardown ---------------- */
  function sceneLidar() {
    start(900, 520, 'Lidar teardown');
    title(L('Spinning time-of-flight lidar: inside the head', '旋轉式飛行時間光達：光學頭內部'));
    comp('l_window'); rect(60, 80, 360, 16, 'cyan', { r: 6, fill: '#0c2230' }); rect(60, 96, 16, 276, 'cyan', { r: 3, fill: '#0c2230' }); rect(404, 96, 16, 276, 'cyan', { r: 3, fill: '#0c2230' }); endComp();
    label(240, 72, L('optical window (heated)', '光學窗口（加熱）'), { fs: 9, fill: '#9fd8e6', fw: 400 });
    comp('l_scan'); rect(90, 108, 300, 240, 'steel', { fill: '#111a2e', r: 10 }); label(330, 338, L('spinning head', '旋轉光學頭'), { fs: 9, fill: '#9fb0cc', fw: 400 }); endComp();
    label(240, 124, L('spins 360° at ~10–20 Hz', '約 10–20 Hz 旋轉 360°'), { fs: 9, fill: '#9fb0cc', fw: 400 });
    comp('l_laser'); rect(110, 136, 80, 38, 'red'); label(150, 159, L('lasers', '雷射'), { fs: 10 }); endComp();
    comp('l_driver'); rect(110, 182, 80, 30, 'amber'); label(150, 201, L('GaN driver', 'GaN 驅動'), { fs: 9 }); endComp();
    comp('l_txopt'); rect(200, 130, 24, 50, 'cyan', { r: 12 }); endComp();
    label(212, 194, 'TX', { fs: 9, fill: '#9fd8e6' });
    comp('l_rxopt'); rect(200, 232, 24, 70, 'cyan', { r: 12 }); endComp();
    label(212, 316, 'RX', { fs: 9, fill: '#9fd8e6' });
    comp('l_det'); rect(110, 240, 80, 38, 'pink'); label(150, 263, 'SPAD', { fs: 10 }); endComp();
    comp('l_tdc'); rect(110, 286, 80, 30, 'violet'); label(150, 305, 'TDC', { fs: 9.5 }); endComp();
    comp('l_fpga'); rect(250, 280, 120, 40, 'cyan'); label(310, 304, 'FPGA / SoC', { fs: 10 }); endComp();
    comp('l_coupler'); rect(150, 356, 180, 18, 'green'); label(240, 369, L('rotary coupler', '旋轉耦合器'), { fs: 9 }); endComp();
    comp('l_base'); rect(60, 380, 360, 62, 'steel', { fill: '#141c30', r: 6 }); endComp();
    comp('l_motor'); rect(72, 392, 110, 38, 'amber'); label(127, 415, L('motor + encoder', '馬達 + 編碼器'), { fs: 9 }); endComp();
    comp('l_phy'); rect(190, 392, 104, 38, 'green'); label(242, 409, 'T1 PHY', { fs: 9.5 }); label(242, 423, '+ PTP', { fs: 8.5, fw: 400, fill: '#8fd3b5' }); endComp();
    comp('l_pwr'); rect(302, 392, 106, 38, 'amber'); label(355, 415, L('power + heater', '電源 + 加熱'), { fs: 9 }); endComp();
    el('rect', { x: 470, y: 130, width: 18, height: 180, rx: 3, fill: '#1d2740', stroke: '#5b6782', class: 'px-deco' });
    label(479, 326, L('target', '目標'), { fs: 9, fill: '#9fb0cc', fw: 400 });
    flow('data', 'M 224 156 H 470', { w: 2.2, arrow: [470, 156, 0], label: [330, 150, 'middle', L('905 nm pulse', '905 nm 脈衝')] });
    flow('data', 'M 470 266 H 224', { w: 2.2, arrow: [226, 266, Math.PI], label: [430, 260, 'middle', L('return', '回波')] });
    flow('data', 'M 190 301 H 250', { w: 2 });
    flow('power', 'M 240 380 V 374', { w: 2 });
    label(16, 470, L('One pulse → time of flight → one point: d = c·t / 2 (200 m ≈ 1.33 µs). Millions of points per second.', '一發脈衝 → 飛行時間 → 一個點：d = c·t / 2（200 m ≈ 1.33 µs）。每秒數百萬點。'), { fs: 10, anchor: 'start', fill: '#c3cbe0', fw: 500 });
    // FMCW comparison
    comp('l_fmcw'); rect(580, 70, 300, 168, 'violet', { fill: '#141030' }); label(730, 90, L('FMCW silicon-photonics lidar', 'FMCW 矽光子光達'), { fs: 10.5 });
    [[592, 104, L('chirped 1550 nm laser', 'chirp 1550 nm 雷射')], [736, 104, L('on-chip waveguides', '晶片上的波導')], [592, 170, L('coherent RX', '同調接收')], [736, 170, L('FFT → range + speed', 'FFT → 距離 + 速度')]].forEach(([x, y, t]) => { el('rect', { x, y, width: 134, height: 54, rx: 6, fill: '#1d1840', stroke: '#3d3575', class: 'px-shape' }); label(x + 67, y + 31, t, { fs: 9, fw: 500 }); });
    endComp();
    const rows = [[L('', ''), 'ToF', 'FMCW'], [L('range', '測距'), L('c·t/2 timing', 'c·t/2 計時'), L('beat frequency', '拍頻')], [L('velocity', '速度'), L('frame to frame', '跨幀推算'), L('per point (Doppler)', '每點都有（都卜勒）')], [L('wavelength', '波長'), L('905 nm, Si SPAD', '905 nm，矽 SPAD'), L('1550 nm, Ge/InGaAs', '1550 nm，Ge/InGaAs')], [L('interference', '干擾'), L('needs coding', '需要編碼'), L('coherent, robust', '同調、抗干擾')], [L('cost today', '目前成本'), L('lower', '較低'), L('higher', '較高')]];
    rows.forEach(([a, b, d], i) => { const y = 272 + i * 22; const head = i === 0; label(584, y, a, { fs: 9.5, anchor: 'start', fill: '#9fb0cc', fw: 500 }); label(696, y, b, { fs: 9.5, fill: head ? '#f5c2dc' : '#dbe4f3', fw: head ? 700 : 400 }); label(822, y, d, { fs: 9.5, fill: head ? '#c9bdf5' : '#dbe4f3', fw: head ? 700 : 400 }); });
    el('path', { d: 'M 580 280 H 886', stroke: '#2a3a5e', 'pointer-events': 'none' });
    el('text', { x: 16, y: 508, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('Generic spinning lidar, simplified from public material; not any specific product.', '一般旋轉式光達，依公開資料簡化，不是任何特定產品。')));
    return svg;
  }

  /* ---------------- robotaxi: system data flow ---------------- */
  function sceneAvFlow() {
    start(900, 520, 'Robotaxi system flow');
    title(L('Robotaxi: sensors → time sync → compute → actuators', '自駕計程車：感測器 → 時間同步 → 運算 → 致動器'));
    const ins = [['a_cam', L('Cameras ×13', '相機 ×13'), L('GMSL serial', 'GMSL 串列'), 'pink'], ['a_lidar_top', L('Lidar ×4', '光達 ×4'), 'T1 Eth', 'pink'], ['a_radar', L('Radar ×6', '雷達 ×6'), 'Ethernet', 'blue'], ['a_ear', L('EARs (audio)', 'EARs（音訊）'), 'A2B / Eth', 'pink'], ['a_gnss', 'GNSS + IMU', 'PPS + Eth', 'green']];
    ins.forEach(([id, n, bus, tone], i) => {
      const y = 60 + i * 64;
      comp(id); rect(20, y, 150, 46, tone); label(95, y + 28, n, { fs: 11 }); endComp();
      if (i === 0) flow('data', `M 170 ${y + 23} H 400`, { w: 2.2, arrow: [400, y + 23, 0], label: [285, y + 17, 'middle', bus] });
      else flow('data', `M 170 ${y + 23} H 230`, { w: 2.2, arrow: [230, y + 23, 0], label: [200, y + 16, 'middle', bus] });
    });
    comp('a_switch'); rect(230, 124, 100, 256, 'green', { fill: '#0b1f19' }); label(280, 240, L('TSN switch', 'TSN 交換器'), { fs: 10.5 }); label(280, 258, L('gPTP clock', 'gPTP 時鐘'), { fs: 9, fw: 400, fill: '#8fd3b5' }); endComp();
    flow('data', 'M 330 250 H 400', { w: 2.5, arrow: [400, 250, 0], label: [365, 244, 'middle', '10G'] });
    comp('a_compute');
    rect(400, 60, 200, 330, 'cyan', { fill: '#0b1d29' });
    label(500, 80, L('Main compute', '主運算單元'), { fs: 12 });
    [L('sensor fusion', '感測融合'), L('perception (ML)', '感知（ML）'), L('prediction', '預測'), L('planning', '規劃'), L('control + checks', '控制 + 檢查')].forEach((t, k) => { el('rect', { x: 414, y: 92 + k * 58, width: 172, height: 44, rx: 6, fill: '#0f2a38', stroke: '#1e5266', class: 'px-shape' }); label(500, 119 + k * 58, t, { fs: 10, fw: 500 }); });
    endComp();
    comp('a_fallback'); rect(400, 404, 200, 46, 'violet'); label(500, 425, L('Fallback compute', '備援運算'), { fs: 10.5 }); label(500, 441, L('safe-stop if main fails', '主運算失效時安全停車'), { fs: 8.5, fw: 400, fill: '#c9bdf5' }); endComp();
    flow('data', 'M 280 380 V 427 H 400', { w: 2, arrow: [400, 427, 0] });
    comp('a_dbw'); rect(680, 60, 190, 80, 'amber'); label(775, 92, L('Drive-by-wire', '線控系統'), { fs: 11 }); label(775, 112, L('steer · brake (2×)', '轉向 · 煞車（雙套）'), { fs: 9, fw: 400, fill: '#d6c48a' }); endComp();
    comp('a_modem'); rect(680, 170, 190, 56, 'green'); label(775, 194, L('5G modem', '5G 數據機'), { fs: 11 }); label(775, 212, L('remote assistance', '遠端協助'), { fs: 9, fw: 400, fill: '#8fd3b5' }); endComp();
    comp('a_storage'); rect(680, 250, 190, 56, 'violet'); label(775, 274, L('Data logger SSD', '資料記錄 SSD'), { fs: 11 }); label(775, 292, L('fleet learning', '車隊學習'), { fs: 9, fw: 400, fill: '#c9bdf5' }); endComp();
    comp('a_power'); rect(680, 404, 190, 46, 'amber'); label(775, 432, L('Redundant LV power', '冗餘低壓電源'), { fs: 10.5 }); endComp();
    flow('data', 'M 600 100 H 680', { w: 2.5, arrow: [680, 100, 0], label: [622, 94, 'middle', L('cmds', '指令')] });
    flow('data', 'M 600 198 H 680', { w: 2.2, arrow: [680, 198, 0] });
    flow('data', 'M 600 278 H 680', { w: 2.2, arrow: [680, 278, 0], label: [622, 272, 'middle', L('logs', '記錄')] });
    flow('data', 'M 600 415 H 650 V 128 H 680', { w: 2, arrow: [680, 128, 0] });
    label(656, 350, L('takeover', '接手'), { fs: 9, fill: '#c9bdf5', fw: 400, anchor: 'start' });
    flow('power', 'M 680 440 H 600', { w: 2.5, arrow: [600, 440, Math.PI] });
    flow('data', 'M 500 390 V 404', { w: 2 });
    label(16, 482, L('gPTP (IEEE 802.1AS) gives every sensor one clock, so a lidar point and a camera frame can be matched to ~1 µs.', 'gPTP（IEEE 802.1AS）讓所有感測器共用一個時鐘，光達點和相機影格可以對齊到約 1 µs。'), { fs: 10, anchor: 'start', fill: '#c3cbe0', fw: 500 });
    el('text', { x: 16, y: 508, 'font-size': 10, fill: '#9fb0cc' }, svg, T(L('Waymo-class, simplified from public information; not an official architecture. Remote assistance is never in the safety loop.', 'Waymo 類，依公開資訊簡化，不是官方架構。遠端協助不在安全迴路內。')));
    return svg;
  }

  const AI_VIEWS = [
    ['rack', L('🗄 Rack', '🗄 機櫃'), sceneRack], ['tray', L('🧩 Compute tray', '🧩 運算托盤'), sceneTray], ['gpu', L('🔬 GPU package', '🔬 GPU 封裝'), sceneGpu],
    ['cooling', L('💧 Cooling loop', '💧 液冷迴路'), sceneCooling], ['power', L('⚡ Power chain', '⚡ 供電路徑'), scenePower], ['cpo', L('💡 CPO optics', '💡 CPO 矽光'), sceneCpo]];
  /** Products: each tier of the simulator plus smart glasses. */
  const PRODUCTS = [
    ['mcu', L('Lv.1 MCU module', 'Lv.1 MCU 模組'), L('industrial MCU DAQ module', '工業 MCU 擷取模組'), [['mcu', L('🔌 Board', '🔌 電路板'), sceneMcu]]],
    ['touch', L('Lv.2 Touch panel', 'Lv.2 觸控面板'), L('capacitive touch panel', '電容式觸控面板'), [['touch', L('📱 Exploded stack', '📱 爆炸圖'), sceneTouch]]],
    ['hdd', L('Lv.3 HDD', 'Lv.3 硬碟'), L('enterprise hard disk drive', '企業級硬碟'), [['hdd', L('💽 Inside the drive', '💽 硬碟內部'), sceneHdd]]],
    ['ssd', L('Lv.4 SSD', 'Lv.4 SSD'), L('M.2 NVMe SSD', 'M.2 NVMe SSD'), [['ssd', L('💾 Board + NAND', '💾 電路板 + NAND'), sceneSsd]]],
    ['edge', L('Lv.5 Edge AI box', 'Lv.5 邊緣 AI 盒'), L('edge / automotive AI compute box', '邊緣 / 車用 AI 運算盒'), [['edge', L('🚗 Compute box', '🚗 運算盒'), sceneEdge]]],
    ['ai', L('Lv.6 AI rack', 'Lv.6 AI 機櫃'), L('liquid-cooled AI server rack', '液冷 AI 伺服器機櫃'), AI_VIEWS],
    ['glasses', L('👓 Smart glasses', '👓 智慧眼鏡'), L('camera AI smart glasses', '相機 AI 智慧眼鏡'), [['glasses', L('👓 Layout', '👓 結構配置'), sceneGlasses], ['glassesflow', L('🔀 System flow', '🔀 系統資料流'), sceneGlassesFlow]]],
    ['av', L('🚕 Robotaxi sensors', '🚕 自駕車感測'), L('robotaxi sensor & compute system (Waymo-class)', '自駕車感測系統（Waymo 類）'), [['av', L('🚕 Vehicle layout', '🚕 車輛配置'), sceneAv], ['lidar', L('🔦 Lidar teardown', '🔦 光達拆解'), sceneLidar], ['avflow', L('🔀 System flow', '🔀 系統資料流'), sceneAvFlow]]]];
  const VIEWS = PRODUCTS.flatMap(([pid, , , vs]) => vs.map((v) => [v[0], v[1], v[2], pid]));
  const layerLbl = {};
  let pauseBtn = null;
  const LAYERS = [['water', L('💧 coolant', '💧 液冷')], ['air', L('🌬 air', '🌬 氣流')], ['power', L('⚡ power', '⚡ 電力')], ['data', L('🔗 data', '🔗 資料')]];

  /* ---------------- UI ---------------- */
  let root, stage, listEl, detailEl, searchIn, headTitle, viewsEl, viewBtns = {}, prodBtns = {}, layerOn = { water: true, air: true, power: true, data: true };
  let view = 'rack', product = 'ai', mode3d = false, zoom = 1, modeEl, zoomEl, selected = null, quiz = null, paused = false;

  function renderProduct() {
    const pr = PRODUCTS.find((x) => x[0] === product);
    headTitle.textContent = `${tr('Product teardown: ', '產品拆解：')}${T(pr[2])}`;
    Object.entries(prodBtns).forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === product)));
    viewsEl.replaceChildren();
    viewBtns = {};
    pr[3].forEach(([k, lab]) => { const b = htmlEl('button', { type: 'button', 'aria-pressed': String(k === view) }, T(lab)); b.addEventListener('click', () => setView(k)); viewBtns[k] = b; viewsEl.append(b); });
    viewsEl.hidden = pr[3].length < 2;
  }
  function setProduct(pid) {
    const pr = PRODUCTS.find((x) => x[0] === pid);
    if (!pr) return;
    setView(pr[3][0][0]);
  }
  function setView(v) {
    const hit = VIEWS.find((x) => x[0] === v);
    if (!hit) return;
    view = v;
    if (hit[3] !== product || !Object.keys(viewBtns).length) { product = hit[3]; renderProduct(); }
    Object.entries(viewBtns).forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === v)));
    const fn = hit[2];
    const E3 = CF.explode3d;
    const can3d = !!(E3 && E3.has(v));
    if (modeEl) { modeEl.hidden = !can3d; modeEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.mode === '3d') === (mode3d && can3d)))); }
    if (mode3d && can3d) stage.replaceChildren(E3.render(v, pick));
    else { stage.replaceChildren(fn()); applyZoom(); }
    root.classList.toggle('px-is3d', mode3d && can3d);
    applyLayers();
    bindSvg();
    renderList();
    if (selected && !stage.querySelector(`[data-comp="${selected}"]`)) selected = null;
    markSelected();
    if (quiz) nextQuiz();
  }
  function applyZoom() {
    const s = stage.querySelector('svg');
    if (s) { s.style.width = `${zoom * 100}%`; s.style.minWidth = `${640 * zoom}px`; }
    if (zoomEl) zoomEl.querySelector('output').textContent = `${Math.round(zoom * 100)}%`;
  }
  function setMode(m3) { mode3d = m3; setView(view); }
  function applyLayers() {
    const s = stage.querySelector('svg');
    if (!s) return;
    LAYERS.forEach(([k]) => s.classList.toggle(`hide-${k}`, !layerOn[k]));
    s.classList.toggle('px-paused', paused);
    // only offer the layer toggles (and pause) that this picture actually has
    LAYERS.forEach(([k]) => { if (layerLbl[k]) layerLbl[k].hidden = !s.querySelector(`.layer-${k}`); });
    if (pauseBtn) pauseBtn.hidden = !s.querySelector('.px-flow, .px-spin');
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
    stage.querySelectorAll('.px-comp, .s3-box').forEach((g) => g.classList.toggle('sel', g.dataset.comp === selected));
    if (detailEl) detailEl.classList.toggle('px-sheet-open', !!selected && !quiz && window.matchMedia('(max-width: 900px)').matches);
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
    const close = htmlEl('button', { type: 'button', class: 'px-sheet-close', 'aria-label': tr('Close', '關閉') }, '✕');
    close.addEventListener('click', () => { selected = null; markSelected(); renderDetail(); });
    detailEl.append(close);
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
    (CF.drills || []).filter((x) => x.part === selected && CF.interviewBank).forEach((x) => {
      const b = htmlEl('button', { type: 'button', class: 'btn ghost px-drill' }, `🔥 ${tr('Interview drill', '深挖追問')}：${T(x.title)}`);
      b.addEventListener('click', () => CF.interviewBank.openDrill(x.id));
      act.append(b);
    });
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
    quiz = { score: 0, total: 0, target: null, wait: false, run: 0 };
    selected = null; markSelected();
    nextQuiz();
  }
  function stopQuiz() { quiz = null; quizBar.hidden = true; stage.querySelectorAll('[data-comp]').forEach((g) => g.classList.remove('ok', 'bad', 'hint-me')); renderDetail(); }
  function nextQuiz() {
    if (!quiz) return;
    quiz.wait = false;
    quiz.run++;
    const pool = compsInView().filter((id) => P.C[id] && !['rack', 'traychassis', 'board', 'm_pcb', 's_pcb', 'h_seal', 'h_pcb', 'e_case', 'g_frame', 'a_vehicle', 'l_base', 'l_scan', 'o_osfp'].includes(id) && id !== quiz.target);
    if (!pool.length) { stopQuiz(); return; }
    quiz.target = pool[Math.floor(Math.random() * pool.length)];
    quizBar.hidden = false;
    quizBar.replaceChildren();
    quizBar.append(htmlEl('b', null, `🎯 ${tr('Find:', '請點出：')} ${T(P.C[quiz.target].name)}`), htmlEl('span', { class: 'hint' }, `${tr('score', '得分')} ${quiz.score} / ${quiz.total}`));
    const skip = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Show me', '告訴我'));
    skip.addEventListener('click', () => {
      if (!quiz || quiz.wait) return;
      quiz.wait = true;
      stage.querySelectorAll(`[data-comp="${quiz.target}"]`).forEach((g) => g.classList.add('hint-me'));
      quiz.total++;
      later(1500);
    });
    const stop = htmlEl('button', { type: 'button', class: 'btn ghost' }, tr('Stop', '結束'));
    stop.addEventListener('click', stopQuiz);
    quizBar.append(skip, stop);
  }
  /** After feedback, clear the marks and ask the next part, unless the quiz was stopped or moved on meanwhile. */
  function later(ms) {
    const run = quiz.run;
    setTimeout(() => {
      stage.querySelectorAll('[data-comp]').forEach((g) => g.classList.remove('ok', 'bad', 'hint-me'));
      if (quiz && quiz.run === run) nextQuiz();
    }, ms);
  }
  function answer(id) {
    if (quiz.wait) return; // still showing the last answer: ignore extra clicks
    quiz.wait = true;
    quiz.total++;
    const ok = id === quiz.target;
    if (ok) quiz.score++;
    stage.querySelectorAll(`[data-comp="${id}"]`).forEach((g) => g.classList.add(ok ? 'ok' : 'bad'));
    if (!ok) stage.querySelectorAll(`[data-comp="${quiz.target}"]`).forEach((g) => g.classList.add('hint-me'));
    selected = quiz.target;
    renderDetail();
    later(ok ? 700 : 1600);
  }

  function build() {
    root = document.getElementById('explorerPanel');
    if (!root) return;
    const head = htmlEl('div', { class: 'panel-head' });
    headTitle = htmlEl('h2', null, '');
    head.append(headTitle, htmlEl('span', { class: 'hint' }, tr('click a part for details · double-click to zoom in · 🎯 practise finding parts', '點元件看說明 · 雙擊放大 · 🎯 練習找出元件')));
    root.append(head);
    const prods = htmlEl('div', { class: 'px-products', role: 'group', 'aria-label': tr('Product', '產品') });
    PRODUCTS.forEach(([k, lab]) => { const b = htmlEl('button', { type: 'button', class: `px-prod${k === 'av' ? ' px-prod-new' : ''}`, 'aria-pressed': 'false' }, T(lab)); b.addEventListener('click', () => setProduct(k)); prodBtns[k] = b; prods.append(b); });
    const prodWrap = htmlEl('div', { class: 'px-products-wrap' });
    prodWrap.append(prods);
    const edge = () => prodWrap.classList.toggle('at-end', prods.scrollLeft + prods.clientWidth >= prods.scrollWidth - 4);
    prods.addEventListener('scroll', edge, { passive: true });
    window.addEventListener('resize', edge);
    setTimeout(edge, 0);
    root.append(prodWrap);
    const bar = htmlEl('div', { class: 'px-bar' });
    const views = htmlEl('div', { class: 'seg px-views', role: 'group', 'aria-label': tr('View', '視圖') });
    viewsEl = views;
    const layers = htmlEl('div', { class: 'px-layers' });
    LAYERS.forEach(([k, lab]) => {
      const l = htmlEl('label', { class: 'check' });
      const cb = htmlEl('input', { type: 'checkbox' });
      cb.checked = true;
      cb.addEventListener('change', () => { layerOn[k] = cb.checked; applyLayers(); });
      l.append(cb, document.createTextNode(T(lab)));
      layerLbl[k] = l;
      layers.append(l);
    });
    const pause = htmlEl('button', { type: 'button', class: 'btn ghost px-pause' }, tr('⏸ Pause flow', '⏸ 暫停流動'));
    pauseBtn = pause;
    pause.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? tr('▶ Play flow', '▶ 播放流動') : tr('⏸ Pause flow', '⏸ 暫停流動'); applyLayers(); });
    const qb = htmlEl('button', { type: 'button', class: 'btn challenge-btn' }, tr('🎯 Find-the-part quiz', '🎯 辨識練習'));
    qb.addEventListener('click', () => (quiz ? stopQuiz() : startQuiz()));
    modeEl = htmlEl('div', { class: 'seg px-mode', role: 'group', 'aria-label': tr('2D or 3D', '2D 或 3D') });
    [['2d', tr('🗺 2D', '🗺 2D')], ['3d', tr('🧊 3D exploded', '🧊 3D 爆炸圖')]].forEach(([m, lab]) => { const b = htmlEl('button', { type: 'button', 'data-mode': m, 'aria-pressed': String(m === '2d') }, lab); b.addEventListener('click', () => setMode(m === '3d')); modeEl.append(b); });
    zoomEl = htmlEl('div', { class: 'px-zoom', role: 'group', 'aria-label': tr('Zoom', '縮放') });
    const zb = (lab, dz, aria) => { const b = htmlEl('button', { type: 'button', class: 'btn ghost', 'aria-label': aria }, lab); b.addEventListener('click', () => { zoom = Math.min(2.5, Math.max(1, Math.round((zoom + dz) * 2) / 2)); applyZoom(); }); return b; };
    zoomEl.append(zb('−', -0.5, tr('Zoom out', '縮小')), htmlEl('output', null, '100%'), zb('+', 0.5, tr('Zoom in', '放大')));
    bar.append(views, modeEl, zoomEl, layers, pause, qb);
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
    const pp = q.get('pxp');
    if (q.get('px3d') === '1') mode3d = true;
    const tierNow = CF.S && CF.S.productId;
    if (VIEWS.some((x) => x[0] === v)) setView(v);
    else if (PRODUCTS.some((x) => x[0] === pp)) setProduct(pp);
    else if (q.get('tier') && PRODUCTS.some((x) => x[0] === tierNow)) setProduct(tierNow);
    else setProduct('ai');
    // follow the simulator tier (but stay on the glasses if the user picked them)
    CF.on('product', (id) => { if (!['glasses', 'av'].includes(product) && id !== product && PRODUCTS.some((x) => x[0] === id)) { selected = null; setProduct(id); renderDetail(); } });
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
    if (mode3d && !stage.querySelector(`[data-comp="${id}"]`)) { mode3d = false; setView(view); }
    if (quiz) stopQuiz();
    pick(id);
  }

  CF.productExplorer = { setView, setProduct, setMode, pick, find, VIEWS, PRODUCTS };
  CF.ready(init);
})();
