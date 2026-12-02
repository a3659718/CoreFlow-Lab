/* =====================================================================
 * CoreFlow Lab: sticky toolbar, dropdown menus, focus mode and the
 * Ctrl+K command palette.
 * ---------------------------------------------------------------------
 * - Section links with scroll-spy (which panel you are looking at)
 * - Menus: tier, interface, labs, faults, view
 * - Focus mode shows only the current section
 * - Command palette searches sections, tiers, interfaces, faults,
 *   knowledge-base questions, specs and actions (Ctrl+K, ⌘K or "/")
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  if (!CF) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e, zh: false, product: () => null, fault: () => null };
  const tr = I18N.tr;
  const L = (en, zh) => [en, zh];
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
  const { htmlEl } = CF.util;
  const $ = (s) => document.querySelector(s);

  const SECTIONS = [
    ['diagramPanel', '🧩', L('Diagram', '方塊圖')], ['controlPanel', '🎛', L('Metrics', '參數指標')], ['vizPanel', '📈', L('Visualizer', '視覺化')],
    ['osPanel', '🪟', L('OS stack', 'OS 堆疊')], ['faultPanel', '⚡', L('Fault lab', '故障實驗')], ['logPanel', '📜', L('Log', '事件')],
    ['explorerPanel', '🏭', L('Teardown', '產品拆解')], ['bootPanel', '🔌', L('Boot', '開機')], ['kbPanel', '📚', L('Interview KB', '面試題庫')], ['coherencyPanel', '🧠', L('Coherency', '一致性')],
    ['dvfsPanel', '🌡', 'DVFS'], ['sandboxPanel', '🏗', L('Sandbox', '沙盒')]];

  const tierName = (id) => { const z = I18N.product && I18N.product(id); return (z && z.name) || CF.PRODUCTS[id].name; };
  const faultName = (id) => { const z = I18N.fault && I18N.fault(id); return (z && z.name) || CF.FAULTS[id].name; };
  const linkLabel = (l) => l.label;
  const goTo = (id) => { const el = document.getElementById(id); if (!el) return; if (document.body.classList.contains('focus-mode')) setFocus(id); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  /* ---------------- dropdown menu ---------------- */
  let openMenu = null;
  function closeMenus() { if (!openMenu) return; openMenu.pop.hidden = true; openMenu.btn.setAttribute('aria-expanded', 'false'); openMenu = null; }
  function menu(label, build, opt = {}) {
    const wrap = htmlEl('div', { class: 'tb-menu' });
    const btn = htmlEl('button', { type: 'button', class: 'tb-btn' + (opt.cls ? ' ' + opt.cls : ''), 'aria-haspopup': 'menu', 'aria-expanded': 'false' });
    const pop = htmlEl('div', { class: 'tb-pop', role: 'menu', hidden: true });
    const setLabel = () => { btn.textContent = (typeof label === 'function' ? label() : T(label)) + ' ▾'; };
    setLabel();
    const show = () => {
      closeMenus();
      pop.replaceChildren();
      build().forEach((it) => {
        if (it.sep) { pop.append(htmlEl('p', { class: 'tb-sep' }, it.sep)); return; }
        const b = htmlEl('button', { type: 'button', role: it.checked != null ? 'menuitemcheckbox' : 'menuitem', class: 'tb-item', disabled: !!it.disabled });
        if (it.checked != null) b.setAttribute('aria-checked', String(!!it.checked));
        b.append(htmlEl('span', null, it.label));
        if (it.hint) b.append(htmlEl('small', null, it.hint));
        b.addEventListener('click', () => { closeMenus(); it.action(); });
        pop.append(b);
      });
      pop.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      openMenu = { pop, btn };
      // keep the popup on screen
      pop.style.left = '0px';
      const r = pop.getBoundingClientRect();
      if (r.right > window.innerWidth - 8) pop.style.left = `${window.innerWidth - 8 - r.right}px`;
      const first = pop.querySelector('.tb-item:not([disabled])');
      if (first) first.focus();
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); if (openMenu && openMenu.pop === pop) closeMenus(); else show(); });
    pop.addEventListener('keydown', (e) => {
      const items = [...pop.querySelectorAll('.tb-item:not([disabled])')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { items[(i + 1) % items.length].focus(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length].focus(); e.preventDefault(); }
      if (e.key === 'Escape') { closeMenus(); btn.focus(); }
    });
    wrap.append(btn, pop);
    wrap.refresh = setLabel;
    return wrap;
  }

  /* ---------------- menu contents ---------------- */
  const tierItems = () => Object.keys(CF.PRODUCTS).map((id, n) => ({ label: `Lv.${n + 1} ${tierName(id)}`, checked: CF.S.productId === id, action: () => { CF.selectProduct(id); goTo('diagramPanel'); } }));
  const ifaceItems = () => CF.PRODUCTS[CF.S.productId].links.map((l) => ({ label: linkLabel(l), checked: CF.S.ifaceId === l.id, action: () => { CF.selectIface(l.id); goTo('vizPanel'); } }));
  const sectionItems = () => SECTIONS.filter(([id]) => { const el = document.getElementById(id); return el && !el.hidden; })
    .map(([id, ic, lab]) => ({ label: `${ic} ${T(lab)}`, checked: activeId === id, action: () => goTo(id) }));
  /** Which architecture diagram matches each tier (knowledge-base "visual" cards). */
  const TIER_DIAGRAM = { mcu: 'mcu', touch: 'irq', hdd: 'iostack', ssd: 'nvme', edge: 'soc', ai: 'gpu' };
  function openDiagram(key) {
    const KB = CF.interviewBank;
    if (!KB) return;
    const i = KB.CARDS.findIndex((c) => c.cat === 'visual' && c.diagram === (key || TIER_DIAGRAM[CF.S.productId]));
    if (i >= 0) KB.openCard(i);
  }
  const labItems = () => [
    { label: tr('📐 Architecture diagram for this tier', '📐 這個層級的架構圖解'), action: () => openDiagram() },
    { label: tr('📚 All architecture diagrams', '📚 全部架構圖解'), action: () => { if (CF.interviewBank) { CF.interviewBank.setFilter('visual'); goTo('kbPanel'); } } },
    { label: tr('🔬 Logic analyzer', '🔬 邏輯分析儀'), action: () => CF.logicAnalyzer && CF.logicAnalyzer.toggle(true) },
    { label: tr('🏁 Whiteboard challenge', '🏁 白板挑戰模式'), action: () => { const b = $('#challengeBtn'); if (b) b.click(); } },
    { label: tr('🧪 Staff-level lab', '🧪 Staff 級實驗室'), action: () => { if (CF.staffLab) CF.staffLab.setMode('staff'); goTo('faultPanel'); } },
    { label: tr('🏭 Product teardown: AI rack', '🏭 產品拆解：AI 機櫃'), action: () => goTo('explorerPanel') },
    { label: tr('🔌 Boot flow', '🔌 開機流程'), action: () => goTo('bootPanel') },
    { label: tr('🧠 Cache coherency lab', '🧠 快取一致性實驗'), action: () => goTo('coherencyPanel') },
    { label: tr('🌡 Thermal / DVFS', '🌡 溫度 / DVFS'), action: () => goTo('dvfsPanel') },
    { label: tr('🏗 Architecture sandbox', '🏗 架構沙盒'), action: () => goTo('sandboxPanel') },
    { label: tr('💾 v0.1 NVMe slice (new page)', '💾 v0.1 NVMe 切片（新頁面）'), action: () => { location.href = 'slice/index.html'; } }];
  const faultItems = () => {
    const ids = CF.PRODUCTS[CF.S.productId].faults;
    const st = (id) => CF.S.faultStatus[id] || 'idle';
    const tag = { active: tr('active', '發生中'), resolved: tr('resolved', '已修復'), idle: '' };
    return [{ sep: tr(`Faults for ${tierName(CF.S.productId)}`, `${tierName(CF.S.productId)} 的故障題`) },
      ...ids.map((id) => ({ label: '⚡ ' + faultName(id), hint: tag[st(id)], disabled: st(id) === 'active', action: () => { CF.injectFault(id); goTo('faultPanel'); } })),
      { label: tr('↺ Reset lab', '↺ 重置實驗室'), action: () => { const b = $('#resetLab'); if (b) b.click(); } }];
  };
  const viewItems = () => [
    { label: tr('🎯 Focus mode: show only this section', '🎯 專注模式：只顯示目前區塊'), checked: document.body.classList.contains('focus-mode'), action: () => toggleFocus() },
    { label: tr('⏯ Pause / resume animation', '⏯ 暫停 / 繼續動畫'), action: () => { const b = $('#vizPause'); if (b) b.click(); } },
    { label: tr('🪟 Switch Windows / Linux', '🪟 切換 Windows / Linux'), hint: CF.S.os === 'linux' ? 'Linux' : 'Windows', action: () => { const b = $('#osSwitch'); if (b) b.click(); } },
    { label: tr('🌐 中文', '🌐 English'), action: () => { const b = $('#langBtn'); if (b) b.click(); } },
    { label: tr('🔗 Copy link to this view', '🔗 複製目前畫面的連結'), action: copyView },
    { label: tr('⌨ Keyboard shortcuts', '⌨ 鍵盤快捷鍵'), action: () => openPalette('?') },
    { label: tr('⬆ Back to top', '⬆ 回到頂端'), action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }];

  function copyView() {
    const u = new URL(location.href);
    u.search = '';
    u.searchParams.set('lang', I18N.zh ? 'zh' : 'en');
    u.searchParams.set('tier', CF.S.productId);
    if (CF.S.ifaceId) u.searchParams.set('iface', CF.S.ifaceId);
    if (CF.S.os === 'linux') u.searchParams.set('os', 'linux');
    u.searchParams.set('focus', activeId || 'diagramPanel');
    const s = u.toString();
    try { navigator.clipboard.writeText(s).then(() => CF.log(tr('🔗 Link copied: ', '🔗 已複製連結：') + s, 'ok'), () => window.prompt(tr('Copy this link:', '複製這個連結：'), s)); } catch (e) { window.prompt(tr('Copy this link:', '複製這個連結：'), s); }
  }

  /* ---------------- focus mode ---------------- */
  function setFocus(id) {
    document.querySelectorAll('.dashboard > section').forEach((sec) => sec.classList.toggle('focus-target', sec.id === id));
  }
  function toggleFocus(force) {
    const on = force ?? !document.body.classList.contains('focus-mode');
    document.body.classList.toggle('focus-mode', on);
    if (on) setFocus(activeId || 'diagramPanel');
    exitBtn.hidden = !on;
    window.dispatchEvent(new Event('resize'));   // canvases re-measure
    const el = document.getElementById(activeId || 'diagramPanel');
    if (el) el.scrollIntoView({ block: 'start' });
  }

  /* ---------------- command palette ---------------- */
  let pal, palIn, palList, palItems = [], palSel = 0;
  function paletteEntries() {
    const out = [];
    const add = (group, label, action, extra = '') => out.push({ group, label, action, hay: `${label} ${extra} ${group}`.toLowerCase() });
    SECTIONS.forEach(([id, ic, lab]) => add(tr('Go to', '前往'), `${ic} ${T(lab)}`, () => goTo(id), id));
    Object.keys(CF.PRODUCTS).forEach((id, n) => add(tr('Tier', '層級'), `Lv.${n + 1} ${tierName(id)}`, () => { CF.selectProduct(id); goTo('diagramPanel'); }, `${id} ${CF.PRODUCTS[id].name}`));
    CF.PRODUCTS[CF.S.productId].links.forEach((l) => add(tr('Interface', '介面'), linkLabel(l), () => { CF.selectIface(l.id); goTo('vizPanel'); }, l.id));
    Object.keys(CF.FAULTS).forEach((id) => {
      const f = CF.FAULTS[id];
      add(tr('Fault', '故障'), `⚡ ${faultName(id)}`, () => { if (CF.S.productId !== f.product) CF.selectProduct(f.product); setTimeout(() => { CF.injectFault(id); goTo('faultPanel'); }, 0); }, `${id} ${f.name} ${f.product}`);
    });
    labItems().forEach((it) => add(tr('Lab', '實驗室'), it.label, it.action));
    viewItems().forEach((it) => add(tr('Action', '動作'), it.label, it.action));
    add(tr('Action', '動作'), tr('🎲 Random mock interview question', '🎲 隨機模擬面試題'), () => { goTo('kbPanel'); if (CF.interviewBank) CF.interviewBank.mock(); });
    if (window.CoreFlowProducts && CF.productExplorer) {
      const PC = window.CoreFlowProducts.C;
      Object.values(PC).forEach((d) => add(tr('Teardown part', '拆解元件'), `🏭 ${T(d.name)}`, () => { goTo('explorerPanel'); CF.productExplorer.find(d.id); }, (d.sup || []).join(' ')));
    }
    if (CF.interviewBank) {
      const { CARDS, CATS } = CF.interviewBank;
      CARDS.forEach((c, i) => add(T(CATS[c.cat]), T(c.title), () => CF.interviewBank.openCard(i), JSON.stringify(c.title) + ' ' + c.cat));
    }
    return out;
  }
  const SHORTCUTS = [['Ctrl / ⌘ + K', L('open this palette', '開啟命令面板')], ['/', L('open this palette (when not typing)', '開啟命令面板（非輸入狀態）')], ['↑ ↓ · Enter', L('pick a result', '選擇結果')], ['Esc', L('close palette / menu', '關閉面板 / 選單')],
    ['j / k', L('next / previous question (inside the knowledge base)', '下一題 / 上一題（在知識庫內）')], ['Space · . · R · O', L('debugger keys in the v0.1 slice', 'v0.1 切片的除錯器按鍵')]];
  function renderPalette() {
    const q = palIn.value.trim().toLowerCase();
    palList.replaceChildren();
    if (q === '?') {
      SHORTCUTS.forEach(([k, d]) => { const li = htmlEl('li', { class: 'pal-help' }); li.append(htmlEl('kbd', null, k), htmlEl('span', null, T(d))); palList.append(li); });
      palItems = [];
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const all = paletteEntries();
    palItems = (terms.length ? all.filter((e) => terms.every((t) => e.hay.includes(t))) : all.filter((e) => e.group === tr('Go to', '前往') || e.group === tr('Tier', '層級') || e.group === tr('Action', '動作'))).slice(0, 60);
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    palItems.forEach((e, i) => {
      const li = htmlEl('li', { role: 'option', class: 'pal-item', 'aria-selected': String(i === palSel) });
      li.append(htmlEl('span', null, e.label), htmlEl('small', null, e.group));
      li.addEventListener('mousemove', () => { if (palSel !== i) { palSel = i; mark(); } });
      li.addEventListener('click', () => run(i));
      palList.append(li);
    });
    if (!palItems.length) palList.append(htmlEl('li', { class: 'pal-empty' }, tr('Nothing found. Try "spi", "nvme", "deadlock", "PID"…', '找不到。試試「spi」、「nvme」、「deadlock」、「PID」…')));
  }
  function mark() { [...palList.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === palSel)); if (i === palSel) li.scrollIntoView({ block: 'nearest' }); }); }
  function run(i) { const e = palItems[i]; if (!e) return; closePalette(); e.action(); }
  function openPalette(prefill = '') {
    closeMenus();
    pal.hidden = false;
    palIn.value = prefill;
    palSel = 0;
    renderPalette();
    palIn.focus();
  }
  function closePalette() { pal.hidden = true; }
  function buildPalette() {
    pal = htmlEl('div', { class: 'pal-backdrop', hidden: true });
    const box = htmlEl('div', { class: 'palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('Command palette', '命令面板') });
    palIn = htmlEl('input', { type: 'search', class: 'pal-input', placeholder: tr('Search sections, tiers, interfaces, faults, questions… ("?" for shortcuts)', '搜尋區塊、層級、介面、故障、面試題…（輸入「?」看快捷鍵）'), 'aria-label': tr('Command', '命令') });
    palList = htmlEl('ul', { class: 'pal-list', role: 'listbox' });
    box.append(palIn, palList, htmlEl('p', { class: 'pal-foot hint' }, tr('↑ ↓ to move · Enter to open · Esc to close', '↑ ↓ 移動 · Enter 開啟 · Esc 關閉')));
    pal.append(box);
    document.body.append(pal);
    pal.addEventListener('click', (e) => { if (e.target === pal) closePalette(); });
    palIn.addEventListener('input', () => { palSel = 0; renderPalette(); });
    palIn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { palSel = Math.min(palItems.length - 1, palSel + 1); mark(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { palSel = Math.max(0, palSel - 1); mark(); e.preventDefault(); }
      if (e.key === 'Enter') { run(palSel); e.preventDefault(); }
      if (e.key === 'Escape') closePalette();
    });
  }

  /* ---------------- toolbar ---------------- */
  let bar, links = {}, activeId = null, exitBtn, health, menus = [];
  function build() {
    const header = $('header.topbar');
    if (!header) return;
    bar = htmlEl('nav', { class: 'toolbar', id: 'toolbar', 'aria-label': tr('Sections and tools', '區塊與工具') });
    const secs = htmlEl('div', { class: 'tb-sections' });
    SECTIONS.forEach(([id, ic, lab]) => {
      if (!document.getElementById(id)) return;
      const a = htmlEl('a', { href: '#' + id, class: 'tb-link', 'aria-current': 'false' });
      a.append(htmlEl('span', { 'aria-hidden': 'true' }, ic), htmlEl('span', { class: 'tb-link-label' }, T(lab)));
      a.addEventListener('click', (e) => { e.preventDefault(); goTo(id); });
      links[id] = a;
      secs.append(a);
    });
    const tools = htmlEl('div', { class: 'tb-tools' });
    health = htmlEl('span', { class: 'tb-health', title: tr('System health', '系統狀態') });
    const secMenu = menu(L('☰ Sections', '☰ 區塊'), sectionItems, { cls: 'tb-sec-menu' });
    menus = [
      menu(() => `Lv.${Object.keys(CF.PRODUCTS).indexOf(CF.S.productId) + 1} ${tierName(CF.S.productId)}`, tierItems, { cls: 'tb-tier' }),
      menu(L('Interface', '介面'), ifaceItems),
      menu(L('Labs', '實驗室'), labItems),
      menu(L('Faults', '故障'), faultItems),
      menu(L('View', '檢視'), viewItems)];
    const search = htmlEl('button', { type: 'button', class: 'tb-btn tb-search', 'aria-label': tr('Search (Ctrl+K)', '搜尋（Ctrl+K）') });
    search.append(htmlEl('span', null, '🔍'), htmlEl('span', { class: 'tb-search-label' }, tr('Search', '搜尋')), htmlEl('kbd', null, 'Ctrl K'));
    search.addEventListener('click', () => openPalette());
    exitBtn = htmlEl('button', { type: 'button', class: 'tb-btn tb-exit', hidden: true }, tr('✕ Exit focus', '✕ 離開專注'));
    exitBtn.addEventListener('click', () => toggleFocus(false));
    tools.append(secMenu, search, health, ...menus, exitBtn);
    bar.append(secs, tools);
    header.after(bar);
    buildPalette();
    buildExtras();
  }

  /* ---------------- back-to-top, first-use tips, diagram shortcut ---------------- */
  const TIPS_KEY = 'coreflow.tips.dismissed';
  let topBtn;
  function buildExtras() {
    topBtn = htmlEl('button', { type: 'button', class: 'fab-top', hidden: true, 'aria-label': tr('Back to top', '回到頂端') }, '↑');
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.append(topBtn);

    const head = document.querySelector('#diagramPanel .panel-head');
    if (head) {
      const b = htmlEl('button', { type: 'button', class: 'btn ghost diagram-btn' }, tr('📐 Architecture diagram', '📐 架構圖解'));
      b.addEventListener('click', () => openDiagram());
      head.append(b);
    }

    const q = new URLSearchParams(location.search);
    let dismissed = false;
    try { dismissed = localStorage.getItem(TIPS_KEY) === '1'; } catch (e) { dismissed = false; }
    if (dismissed || q.get('only') || q.get('settle') || q.get('kb') || q.get('tip')) return;
    const tips = htmlEl('section', { class: 'panel tips span-all', id: 'tipsPanel', 'aria-label': tr('Getting started', '新手導覽') });
    const steps = [
      [tr('① Pick a product tier', '① 選一個產品層級'), () => { const m = bar.querySelector('.tb-tier'); if (m) m.click(); }],
      [tr('② Click a bus in the diagram', '② 點方塊圖上的匯流排'), () => goTo('diagramPanel')],
      [tr('③ Inject a fault, find the fix', '③ 注入故障，找出正確修法'), () => goTo('faultPanel')],
      [tr('📚 Interview questions', '📚 面試題庫'), () => goTo('kbPanel')],
      [tr('📐 Architecture diagrams', '📐 架構圖解'), () => openDiagram()],
      [tr('🔍 Search everything (Ctrl+K)', '🔍 搜尋全部（Ctrl+K）'), () => openPalette()]];
    tips.append(htmlEl('b', { class: 'tips-title' }, tr('👋 New here? Start with three steps:', '👋 第一次使用？三個步驟開始：')));
    const row = htmlEl('div', { class: 'tips-row' });
    steps.forEach(([lab, fn], i) => { const b = htmlEl('button', { type: 'button', class: 'btn' + (i < 3 ? ' tips-step' : ' ghost') }, lab); b.addEventListener('click', fn); row.append(b); });
    const x = htmlEl('button', { type: 'button', class: 'tips-close', 'aria-label': tr('Hide these tips', '隱藏導覽') }, '✕');
    x.addEventListener('click', () => { tips.remove(); try { localStorage.setItem(TIPS_KEY, '1'); } catch (e) { /* ignore */ } });
    tips.append(row, x);
    const dash = document.querySelector('.dashboard');
    if (dash) dash.prepend(tips);
  }

  function syncHealth() {
    const chip = $('#healthChip');
    if (!chip || !health) return;
    health.textContent = chip.textContent;
    health.className = 'tb-health ' + ([...chip.classList].find((c) => ['ok', 'warn', 'bad'].includes(c)) || 'ok');
  }

  function measure() {
    const h = bar ? bar.offsetHeight : 0;
    document.documentElement.style.setProperty('--sticky-top', `${h}px`);
  }

  function spy() {
    const top = (bar ? bar.offsetHeight : 0) + 90;
    let best = null;
    for (const [id] of SECTIONS) {
      const el = document.getElementById(id);
      if (!el || el.hidden || el.offsetParent === null) continue;
      if (el.getBoundingClientRect().top <= top) best = id;
    }
    best = best || SECTIONS.map((s) => s[0]).find((id) => { const el = document.getElementById(id); return el && !el.hidden; });
    if (best === activeId) return;
    activeId = best;
    Object.entries(links).forEach(([id, a]) => a.setAttribute('aria-current', String(id === best)));
    const a = links[best];
    const secs = bar && bar.querySelector('.tb-sections');
    if (a && secs) {   // keep the active link visible in the horizontally scrolling strip (no page scroll)
      const l = a.offsetLeft, r = l + a.offsetWidth;
      if (l < secs.scrollLeft || r > secs.scrollLeft + secs.clientWidth) secs.scrollLeft = l - 12;
    }
  }

  function init() {
    build();
    if (!bar) return;
    measure();
    syncHealth();
    spy();
    let ticking = false;
    window.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; spy(); if (topBtn) topBtn.hidden = window.scrollY < 900; }); }, { passive: true });
    window.addEventListener('resize', () => { measure(); spy(); });
    if (window.ResizeObserver) new ResizeObserver(measure).observe(bar);
    const chip = $('#healthChip');
    if (chip && window.MutationObserver) new MutationObserver(syncHealth).observe(chip, { childList: true, characterData: true, subtree: true, attributes: true });
    CF.on('product', () => menus.forEach((m) => m.refresh()));
    document.addEventListener('click', (e) => { if (openMenu && !e.target.closest('.tb-menu')) closeMenus(); });
    document.addEventListener('keydown', (e) => {
      const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (pal.hidden) openPalette(); else closePalette(); return; }
      if (e.key === '/' && !typing && pal.hidden) { e.preventDefault(); openPalette(); return; }
      if (e.key === 'Escape') { if (!pal.hidden) closePalette(); closeMenus(); }
    });
    if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(() => goTo(location.hash.slice(1)), 300);
  }

  CF.toolbar = { openPalette, closePalette, toggleFocus, goTo, openDiagram };
  CF.ready(init);
})();
