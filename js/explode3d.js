/* =====================================================================
 * CoreFlow Lab: 3D exploded views for the product teardown.
 * Pure CSS 3D (no libraries): every part is a box built from five faces
 * inside a preserve-3d "world". Drag to rotate, slider to pull the layers
 * apart. Click a box to select the same part as in the 2D picture.
 *
 * Box: { id, x, y, w, h, t, z0, lvl, tone, dir?, label?, deco? }
 *   x, y   centre on the floor plane (y grows toward the viewer)
 *   w, h   footprint; t = height
 *   z0     resting height when assembled
 *   lvl    how far it moves when exploded (× gap); dir = unit direction
 * Pipe:   B('_', x, y, w, h, t, z0, lvl, tone, { pipe: true, slab? }) draws a non-clickable pipe / cable (slab: a dark plate)
 * Model: { gap, fit (layout width), max (scale cap), mob? (phone fit factor, default 1.3), note, boxes() }
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  const P = window.CoreFlowProducts;
  if (!CF || !P) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e };
  const tr = I18N.tr;
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
  const TONE = { cyan: '#22d3ee', violet: '#a78bfa', green: '#34d399', amber: '#fbbf24', pink: '#f472b6', blue: '#60a5fa', red: '#f87171', gray: '#8a97b0', steel: '#8a97b0' };
  const FILL = { cyan: '#0e3242', violet: '#262150', green: '#0f3a2c', amber: '#3d300c', pink: '#3d1631', blue: '#14284a', red: '#3d151b', gray: '#1d2740', steel: '#232d45' };
  const SIDE = { cyan: '#0a2230', violet: '#1a1638', green: '#0a281e', amber: '#2a2108', pink: '#2a0f22', blue: '#0e1c34', red: '#2a0e12', gray: '#141b2e', steel: '#181f31' };
  const L = (en, zh) => [en, zh];
  const B = (id, x, y, w, h, t, z0, lvl, tone, o = {}) => ({ id, x, y, w, h, t, z0, lvl, tone, ...o });

  /* ---------------- models ---------------- */
  const MODELS = {
    touch: { gap: 64, fit: 800, note: L('Bottom → top: backlight · display · polarizer · touch sensor · OCA · cover glass. The FPC with the touch IC and TDDI hangs off the side.', '由下到上：背光 · 顯示面板 · 偏光片 · 觸控感測層 · 光學膠 · 保護玻璃。側邊是載有觸控 IC 與 TDDI 的軟板。'),
      boxes: () => [
        B('t_backlight', 0, 0, 320, 200, 8, 0, 0, 'amber', { label: L('backlight', '背光') }),
        B('t_display', 0, 0, 320, 200, 6, 8, 1, 'blue', { label: L('display', '顯示面板'), deco: 'lines' }),
        B('t_polarizer', 0, 0, 320, 200, 3, 14, 2, 'violet', { label: L('polarizer', '偏光片') }),
        B('t_sensor', 0, 0, 320, 200, 3, 17, 3, 'pink', { label: L('touch sensor', '觸控感測層'), deco: 'grid' }),
        B('t_oca', 0, 0, 320, 200, 2, 20, 4, 'gray', { label: 'OCA' }),
        B('t_cover', 0, 0, 320, 200, 6, 22, 5, 'cyan', { label: L('cover glass', '保護玻璃'), glass: true }),
        B('t_fpc', 230, 40, 140, 90, 2, 17, 3, 'amber', { label: 'FPC' }),
        B('t_ic', 200, 18, 44, 34, 5, 19, 3.6, 'cyan', { label: 'IC' }),
        B('t_ddic', 256, 18, 44, 34, 5, 19, 3.6, 'cyan', { label: 'TDDI' }),
        B('t_conn', 240, 66, 70, 18, 6, 19, 3.6, 'gray')] },
    gpu: { gap: 56, fit: 760, note: L('Bottom → top: board + VRM · BGA balls · ABF substrate · interposer + micro-bumps · 2 dies + 8 HBM · TIM · cold plate.', '由下到上：電路板 + VRM · BGA 錫球 · ABF 基板 · 中介層 + 微凸塊 · 2 顆晶粒 + 8 顆 HBM · TIM · 水冷板。'),
      boxes: () => {
        const b = [
          B('board', 0, 0, 400, 280, 8, 0, 0, 'pink', { label: L('board', '電路板') }),
          B('vrm', 0, 118, 260, 26, 10, 8, 0.4, 'red', { label: 'VRM' }),
          B('bga', 0, -10, 240, 200, 3, 8, 1, 'steel', { label: 'BGA', deco: 'dots' }),
          B('substrate', 0, -10, 240, 200, 6, 11, 2, 'green', { label: L('ABF substrate', 'ABF 基板') }),
          B('bumps', 0, -10, 190, 150, 1.5, 17, 2.8, 'gray', { deco: 'dots' }),
          B('interposer', 0, -10, 190, 150, 3, 18.5, 3.4, 'steel', { label: L('interposer', '中介層') }),
          B('die', -30, -10, 54, 120, 5, 21.5, 4.4, 'amber', { label: 'die' }),
          B('die', 30, -10, 54, 120, 5, 21.5, 4.4, 'amber', { label: 'die' }),
          B('tim', 0, -10, 140, 130, 1.5, 26.5, 5.4, 'pink'),
          B('coldplate', 0, -10, 260, 200, 16, 28, 6.4, 'blue', { label: L('cold plate', '水冷板'), deco: 'fins' })];
        [-1, 1].forEach((s) => [-48, -16, 16, 48].forEach((y) => b.push(B('hbm', s * 78, y - 10, 34, 28, 7, 21.5, 4.4, 'violet'))));
        [[-108, -95], [108, -95], [-108, 75], [108, 75]].forEach(([x, y]) => b.push(B('caps', x, y, 16, 10, 3, 17, 2.4, 'gray')));
        return b; } },
    ssd: { gap: 60, fit: 700, note: L('Back: the M.2 board with parts lifting off and the heatsink on top. Front left: 3D NAND word-line layers inside one die. Front right: 8 dies stacked inside one package.', '後方：M.2 電路板，元件浮起、散熱片在最上面。左前：一顆晶粒內的 3D NAND 字元線層。右前：一個封裝內堆疊的 8 顆晶粒。'),
      boxes: () => {
        const b = [
          B('s_pcb', 0, -60, 430, 110, 4, 0, 0, 'green', { label: 'M.2 2280' }),
          B('s_conn', -232, -60, 28, 90, 2, 0, 0, 'amber'),
          B('s_ctrl', -165, -60, 60, 60, 6, 4, 1, 'cyan', { label: L('ctrl', '控制器') }),
          B('s_dram', -100, -80, 36, 34, 4, 4, 1, 'violet', { label: 'DRAM' }),
          B('s_pmic', -100, -34, 36, 22, 4, 4, 1, 'amber'),
          B('s_plp', -55, -60, 30, 80, 10, 4, 1, 'amber', { label: 'PLP' }),
          B('s_heatsink', 10, -60, 410, 100, 10, 16, 2.2, 'blue', { label: L('heatsink', '散熱片'), deco: 'fins' })];
        [0, 55, 110, 165].forEach((x) => b.push(B('s_nand', x, -60, 48, 72, 5, 4, 1, 'violet', { label: 'NAND' })));
        for (let k = 0; k < 10; k++) b.push(B('s_3d', -120, 110, 150, 80, 2, k * 2.5, k * 0.3, k % 2 ? 'violet' : 'blue', k === 9 ? { label: L('3D NAND layers', '3D NAND 層') } : {}));
        b.push(B('s_stack', 120, 110, 170, 90, 4, -6, -0.3, 'green'));
        for (let k = 0; k < 8; k++) b.push(B('s_stack', 120 + k * 3, 110 - k * 2, 130, 70, 3, k * 4, k * 0.35, 'violet', k === 7 ? { label: L('8 dies', '8 顆晶粒') } : {}));
        return b; } },
    rack: { gap: 28, fit: 900, max: 0.8, note: L('The rack with its trays pulled apart (bottom → top): power shelf · 3 compute trays · 2 NVLink switch trays · 3 compute trays · power shelf · mgmt switch. CDU on the left.', '機櫃內的托盤拉開（由下到上）：電源架 · 3 個運算托盤 · 2 個 NVLink 交換托盤 · 3 個運算托盤 · 電源架 · 管理交換器。左邊是 CDU。'),
      boxes: () => {
        const rows = ['powershelf', 'tray', 'tray', 'tray', 'nvswitch', 'nvswitch', 'tray', 'tray', 'tray', 'powershelf', 'mgmt'];
        const tone = { powershelf: 'amber', tray: 'cyan', nvswitch: 'violet', mgmt: 'gray' };
        const lab = { powershelf: L('power shelf', '電源架'), tray: L('compute tray', '運算托盤'), nvswitch: L('NVLink switch', 'NVLink 交換'), mgmt: L('mgmt', '管理') };
        const b = rows.map((id, i) => B(id, 0, 0, 300, 200, 10, i * 12, i, tone[id], { label: lab[id], deco: id === 'tray' ? 'gpus' : null }));
        b.push(B('cdu', -250, 20, 80, 130, 110, 0, 0, 'blue', { label: 'CDU' }));
        b.push(B('manifold', -168, -40, 12, 12, 132, 0, 0, 'blue'));
        b.push(B('manifold', -168, 40, 12, 12, 132, 0, 0, 'red'));
        b.push(B('busbar', 0, -108, 200, 6, 132, 0, 0, 'amber'));
        return b; } },
    glasses: { gap: 56, fit: 760, max: 0.72, note: L('Front frame with camera, LED, mics and wear sensor; the parts lift out of the temples (battery and speaker left, SoC, memory, radio, PMIC, IMU right). Charging case below.', '鏡框前端有相機、隱私燈、麥克風與配戴偵測；元件從鏡腳浮出（左：電池、揚聲器；右：SoC、記憶體、無線、PMIC、IMU）。下方是充電盒。'),
      boxes: () => [
        B('g_frame', 0, -150, 460, 18, 120, 0, 0, 'cyan', { label: null, deco: 'lenses' }),
        B('g_frame', -215, 30, 30, 340, 34, 46, 0, 'gray'),
        B('g_frame', 215, 30, 30, 340, 34, 46, 0, 'gray'),
        B('g_hinge', -215, -125, 34, 26, 30, 48, 0.5, 'gray'),
        B('g_hinge', 215, -125, 34, 26, 30, 48, 0.5, 'gray'),
        B('g_camera', -200, -137, 24, 12, 24, 84, 0.9, 'pink', { dir: [0, 1, 0] }),
        B('g_led', 200, -137, 14, 10, 14, 90, 0.9, 'pink', { dir: [0, 1, 0] }),
        B('g_mics', 0, -150, 12, 12, 6, 120, 0.8, 'pink'),
        B('g_wear', 0, -163, 30, 10, 16, 40, 0.9, 'pink', { dir: [0, -1, 0] }),
        B('g_battery', -215, 20, 24, 150, 12, 80, 1.2, 'amber', { label: L('battery', '電池') }),
        B('g_speaker', -215, 150, 24, 50, 10, 80, 1.2, 'pink'),
        B('g_speaker', 215, 165, 24, 40, 10, 80, 1.2, 'pink'),
        B('g_soc', 215, -50, 24, 66, 10, 80, 1.2, 'cyan', { label: 'SoC' }),
        B('g_mem', 215, 16, 24, 36, 8, 80, 1.2, 'violet'),
        B('g_wifi', 215, 62, 24, 36, 8, 80, 1.2, 'green'),
        B('g_pmic', 215, 104, 24, 28, 8, 80, 1.2, 'amber'),
        B('g_imu', 215, 136, 24, 18, 8, 80, 1.2, 'pink'),
        B('g_touch', 232, 40, 6, 170, 22, 52, 0.9, 'pink', { dir: [1, 0, 0] }),
        B('g_button', 215, -90, 20, 14, 6, 80, 1.9, 'pink'),
        B('g_case', 0, 270, 220, 90, 40, -20, -0.5, 'amber', { label: L('charging case', '充電盒') })] },
    hdd: { gap: 50, fit: 760, max: 0.66, mob: 1.65, note: L('Bottom → top: logic board (SoC, DRAM, flash, motor controller, RV sensors, SATA) · base casting · spindle, VCM, ramp, filter · 4 platters, each with its own arm and head · helium-sealed cover. The platters spin.', '由下到上：邏輯板（SoC、DRAM、快閃、馬達控制、RV 感測器、SATA）· 底座鑄件 · 主軸、VCM、坡道、過濾器 · 4 片碟片，每片都有自己的手臂與磁頭 · 氦氣密封上蓋。碟片會轉。'),
      boxes: () => {
        const b = [
          B('h_pcb', 0, 0, 280, 400, 3, 0, 0, 'pink', { label: 'PCBA' }),
          B('h_soc', -60, 30, 60, 60, 5, 3, 0.5, 'cyan', { label: 'SoC' }),
          B('h_dram', 20, 20, 44, 30, 4, 3, 0.5, 'violet', { label: 'DRAM' }),
          B('h_flash', 20, 64, 44, 16, 3, 3, 0.5, 'violet'),
          B('h_motordrv', -60, 110, 60, 40, 5, 3, 0.5, 'amber', { label: L('motor', '馬達') }),
          B('h_rv', 40, 120, 30, 24, 4, 3, 0.5, 'pink'),
          B('h_sata', 0, 188, 160, 20, 12, 3, 0.5, 'gray', { label: 'SATA' }),
          B('h_seal', 0, 0, 300, 420, 20, 12, 1.4, 'steel', { label: L('base casting', '底座鑄件') }),
          B('h_spindle', 0, -60, 40, 40, 34, 32, 2.1, 'steel'),
          B('h_vcm', 120, 170, 70, 50, 16, 32, 2.1, 'red', { label: 'VCM' }),
          B('h_ramp', 112, -118, 28, 16, 26, 32, 2.1, 'gray'),
          B('h_filter', -118, 168, 30, 40, 26, 32, 2.1, 'gray'),
          B('h_hsa', 110, 130, 30, 30, 36, 32, 2.6, 'steel'),
          B('h_preamp', 84, 150, 22, 14, 4, 70, 5.6, 'pink'),
          B('h_seal', 0, 0, 300, 420, 4, 82, 10, 'steel', { label: L('helium-sealed cover', '氦氣密封上蓋'), glass: true, dir: [0, -0.85, 0.55] })];
        // arm from the pivot (110, 130) to the head over the platter (10, -60)
        const ang = Math.atan2(-60 - 130, 10 - 110) * 180 / Math.PI;
        for (let k = 0; k < 4; k++) {
          b.push(B('h_platter', 0, -60, 270, 270, 3, 38 + k * 9, 2.6 + k * 0.8, 'blue', { round: true, deco: 'platter', label: k === 3 ? L('platters', '碟片') : null }));
          b.push(B('h_hsa', 60, 35, 214, 14, 3, 43 + k * 9, 2.95 + k * 0.8, 'steel', { rot: ang }));
          b.push(B('h_head', 12, -56, 14, 12, 4, 42 + k * 9, 2.95 + k * 0.8, 'amber'));
        }
        return b; } },
    edge: { gap: 64, fit: 700, max: 0.8, mob: 1.45, note: L('Bottom → top: sealed housing · SoC + 4 LPDDR5, UFS, safety MCU, CAN-FD, PMIC, deserializers, Ethernet switch · thermal pad · heatsink lid with fins. Camera connectors pull out to the left, the vehicle connector to the right.', '由下到上：密封外殼 · SoC + 4 顆 LPDDR5、UFS、安全 MCU、CAN-FD、PMIC、解串器、乙太交換器 · 導熱墊 · 帶鰭片的散熱上蓋。鏡頭接頭往左拉出，車輛連接器往右拉出。'),
      boxes: () => {
        const b = [
          B('e_case', 0, 0, 440, 320, 22, 0, 0, 'steel', { label: L('sealed housing', '密封外殼') }),
          B('e_soc', 0, -10, 90, 90, 7, 22, 1, 'cyan', { label: 'AI SoC' }),
          B('e_ufs', 125, -95, 44, 32, 4, 22, 1, 'violet', { label: 'UFS' }),
          B('e_safety', 125, -20, 66, 44, 5, 22, 1, 'cyan', { label: 'MCU' }),
          B('e_can', 125, 38, 66, 24, 4, 22, 1, 'green'),
          B('e_powerin', 125, 100, 70, 30, 8, 22, 1, 'amber'),
          B('e_pmic', 0, 92, 90, 30, 5, 22, 1, 'amber', { label: 'PMIC' }),
          B('e_deser', -140, -80, 56, 40, 5, 22, 1, 'blue'),
          B('e_deser', -140, -25, 56, 40, 5, 22, 1, 'blue'),
          B('e_eth', -140, 40, 56, 40, 5, 22, 1, 'green'),
          B('e_cooling', 0, -10, 110, 110, 2, 29, 2.2, 'pink'),
          B('e_cooling', 0, 0, 440, 320, 10, 31, 6.5, 'blue', { label: null, dir: [0, -0.85, 0.55] }),
          B('e_cooling', 0, 0, 400, 280, 26, 41, 6.5, 'blue', { label: L('heatsink lid', '散熱上蓋'), deco: 'fins', dir: [0, -0.85, 0.55] }),
          B('e_conn', 214, 50, 16, 150, 18, 4, 0.7, 'gray', { dir: [1, 0, 0] })];
        [[-48, -38], [-48, 18], [48, -38], [48, 18]].forEach(([x, y]) => b.push(B('e_ddr', x + (x < 0 ? -15 : 15), y, 26, 44, 4, 22, 1, 'violet')));
        for (let k = 0; k < 4; k++) b.push(B('e_camconn', -214, -110 + k * 36, 16, 22, 16, 4, 0.7, 'gray', { dir: [-1, 0, 0] }));
        return b; } },
    tray: { gap: 40, fit: 620, max: 0.9, note: L('Bottom → top: tray chassis with front NICs, E1.S SSDs, DPU, BMC and fans · 2 superchip boards · CPU, GPUs, memory, VRMs · cold plates · coolant tubing. Rear connectors (quick disconnects, NVLink, 54 V busbar) pull out to the right.', '由下到上：托盤底盤，前端是網卡、E1.S SSD、DPU、BMC 與風扇 · 2 片超級晶片板 · CPU、GPU、記憶體、VRM · 水冷板 · 冷卻液管路。後端的快接頭、NVLink 與 54 V 匯流排往右拉出。'),
      boxes: () => {
        const b = [B('traychassis', 0, 0, 460, 290, 10, 0, 0, 'steel', { label: null })];
        for (let k = 0; k < 4; k++) b.push(B('nic', -205, -118 + k * 26, 34, 20, 10, 10, 0.6, 'green'));
        for (let k = 0; k < 3; k++) b.push(B('e1s', -205, -6 + k * 22, 34, 16, 8, 10, 0.6, 'violet'));
        b.push(B('dpu', -205, 76, 34, 30, 8, 10, 0.6, 'green'), B('bmc', -205, 115, 34, 22, 6, 10, 0.6, 'gray'));
        for (let k = 0; k < 4; k++) b.push(B('fans', -164, -105 + k * 70, 18, 44, 30, 10, 0.6, 'gray'));
        b.push(B('ibc', 160, 0, 40, 30, 10, 10, 1.2, 'amber', { label: 'IBC' }));
        [-68, 68].forEach((by) => {
          b.push(B('board', 30, by, 270, 112, 4, 10, 1, 'pink'));
          b.push(B('cpu', -70, by, 40, 40, 6, 14, 1.7, 'cyan', { label: 'CPU' }));
          b.push(B('mem', -70, by - 38, 52, 10, 4, 14, 1.7, 'violet'), B('mem', -70, by + 38, 52, 10, 4, 14, 1.7, 'violet'));
          b.push(B('retimer', -30, by + 40, 16, 12, 3, 14, 1.7, 'green'));
          [10, 85].forEach((gx) => {
            b.push(B('gpu', gx, by - 6, 60, 60, 8, 14, 1.7, 'amber', { label: 'GPU' }));
            b.push(B('vrm', gx, by + 38, 60, 12, 6, 14, 1.7, 'red'));
            b.push(B('coldplate', gx, by - 6, 66, 66, 10, 24, 2.7, 'blue', { deco: 'fins' }));
          });
          b.push(B('coldplate', -70, by, 46, 46, 10, 22, 2.7, 'blue', { deco: 'fins' }));
          b.push(B('tubing', 70, by - 16, 300, 6, 6, 36, 3.5, 'blue'));
          b.push(B('tubing', 70, by + 4, 300, 6, 6, 36, 3.5, 'red'));
          b.push(B('qd', 224, by - 16, 12, 12, 12, 10, 0.7, 'blue', { dir: [1, 0, 0] }), B('qd', 224, by + 4, 12, 12, 12, 10, 0.7, 'red', { dir: [1, 0, 0] }));
          b.push(B('nvlinkconn', 224, by + (by < 0 ? -38 : 38), 12, 30, 16, 10, 0.7, 'violet', { dir: [1, 0, 0] }));
        });
        b.push(B('busbar', 226, 0, 10, 50, 30, 10, 0.7, 'amber', { dir: [1, 0, 0] }));
        return b; } },
    cpo: { gap: 40, fit: 760, max: 0.85, note: L('Bottom → top: package substrate · switch ASIC with its SerDes ring · 8 optical engines (carrier → PIC → EIC) with fibre attach units pulling outward · cold plate. Left: front-panel external laser source; front: fibre shuffle to MPO.', '由下到上：封裝基板 · 交換 ASIC 與 SerDes 環 · 8 顆光學引擎（載板 → PIC → EIC），光纖接合單元往外拉出 · 水冷板。左邊是前面板外部雷射光源，前方是光纖重排到 MPO。'),
      boxes: () => {
        const b = [
          B('o_substrate', 0, 0, 380, 380, 6, 0, 0, 'green', { label: L('substrate', '基板') }),
          B('o_switch', 0, 0, 140, 140, 8, 6, 1, 'amber', { label: 'ASIC' }),
          B('o_serdes', 0, -64, 128, 8, 2, 14, 1.6, 'cyan'), B('o_serdes', 0, 64, 128, 8, 2, 14, 1.6, 'cyan'),
          B('o_serdes', -64, 0, 8, 112, 2, 14, 1.6, 'cyan'), B('o_serdes', 64, 0, 8, 112, 2, 14, 1.6, 'cyan'),
          B('coldplate', 0, 0, 180, 180, 16, 20, 4.5, 'blue', { label: L('cold plate', '水冷板'), deco: 'fins' }),
          B('o_els', -300, 0, 70, 180, 34, 0, 0, 'red', { label: 'ELS' }),
          B('o_shuffle', 0, 270, 380, 44, 20, 0, 0, 'green', { label: L('fibre shuffle', '光纖重排') })];
        const oes = [[-40, -125, 64, 60, [0, -1, 0]], [40, -125, 64, 60, [0, -1, 0]], [-40, 125, 64, 60, [0, 1, 0]], [40, 125, 64, 60, [0, 1, 0]],
          [-125, -40, 60, 64, [-1, 0, 0]], [-125, 40, 60, 64, [-1, 0, 0]], [125, -40, 60, 64, [1, 0, 0]], [125, 40, 60, 64, [1, 0, 0]]];
        oes.forEach(([x, y, w, h, d], i) => {
          b.push(B('o_oe', x, y, w, h, 2, 6, 1, 'gray'));
          b.push(B('o_pic', x, y, w - 6, h - 6, 4, 8, 1.8, 'violet', i === 0 ? { label: 'PIC' } : {}));
          b.push(B('o_eic', x, y, w - 22, h - 22, 3, 12, 2.6, 'cyan'));
          const fx = x + d[0] * (w / 2 + 10), fy = y + d[1] * (h / 2 + 10);
          b.push(B('o_fau', fx, fy, d[0] ? 14 : 40, d[0] ? 40 : 14, 8, 8, 1.2, 'gray', { dir: d }));
        });
        return b; } },
    lidar: { gap: 40, fit: 640, max: 0.78, mob: 1.4, note: L('Bottom → top: base (motor + encoder, T1 PHY + PTP, power) · rotary coupler · spinning head with lasers, GaN driver, TX / RX lenses, SPAD + TDC and the FPGA · heated window lifting away. Right: an FMCW silicon-photonics chip for comparison. The head spins.', '由下到上：底座（馬達 + 編碼器、T1 PHY + PTP、電源）· 旋轉耦合器 · 旋轉光學頭：雷射、GaN 驅動、TX / RX 透鏡、SPAD + TDC 與 FPGA · 加熱窗口往外拉開。右邊是對照用的 FMCW 矽光子晶片。光學頭會轉。'),
      boxes: () => [
        B('l_base', 0, 0, 260, 260, 40, 0, 0, 'steel', { label: L('base', '底座') }),
        B('l_motor', 0, 0, 120, 120, 14, 40, 0.8, 'amber', { round: true }),
        B('l_phy', 180, 40, 40, 70, 24, 8, 1, 'green', { dir: [1, 0, 0] }),
        B('l_pwr', -180, 40, 40, 70, 24, 8, 1, 'amber', { dir: [-1, 0, 0] }),
        B('l_coupler', 0, 0, 150, 150, 8, 54, 1.6, 'green', { round: true }),
        B('l_scan', 0, 0, 230, 230, 8, 62, 2.4, 'steel', { round: true, deco: 'platter' }),
        B('l_laser', -50, -40, 60, 36, 30, 70, 3.2, 'red', { label: L('lasers', '雷射') }),
        B('l_driver', -50, 4, 60, 30, 8, 70, 3.2, 'amber', { label: 'GaN' }),
        B('l_txopt', -50, -78, 48, 12, 36, 70, 3.2, 'cyan'),
        B('l_rxopt', 40, -78, 70, 12, 46, 70, 3.2, 'cyan'),
        B('l_det', 40, -40, 60, 36, 30, 70, 3.2, 'pink', { label: 'SPAD' }),
        B('l_tdc', 40, 4, 60, 30, 8, 70, 3.2, 'violet', { label: 'TDC' }),
        B('l_fpga', 0, 60, 130, 40, 8, 70, 3.2, 'cyan', { label: 'FPGA' }),
        B('l_window', 0, 0, 250, 250, 8, 120, 7, 'cyan', { glass: true, label: L('window', '窗口'), dir: [0, -0.2, 1] }),
        B('l_fmcw', 320, 0, 90, 70, 6, 0, 0, 'violet', { label: 'FMCW' })] },
    av: { gap: 40, fit: 700, max: 0.9, note: L('Front of the car points right. Floor pan with wheels · trunk electronics (compute, backup compute, TSN switch, logger, 2× LV power) and by-wire unit up front · glass body shell lifting off · roof dome with cameras and the spinning lidar on top. Perimeter lidar, radar, EARs and cleaning nozzles pull outward.', '車頭朝右。底盤與輪胎 · 後車廂電子（主運算、備援運算、TSN 交換器、記錄器、雙低壓電源），車頭是線控單元 · 玻璃車殼往上拉開 · 車頂感測罩與相機，最上面是會轉的光達。周邊光達、雷達、EARs 與清潔噴嘴往外拉。'),
      boxes: () => {
        const UP = [0.5, -0.45, 0.74]; // the shell and roof sensors lift up and toward the front, so the trunk electronics stay visible
        const b = [
          B('a_vehicle', 0, 0, 470, 220, 10, 0, 0, 'steel', { label: L('floor pan', '底盤') }),
          B('a_compute', -165, -30, 74, 92, 22, 10, 1, 'cyan', { label: L('compute', '主運算') }),
          B('a_storage', -165, 62, 74, 30, 10, 10, 1, 'violet', { label: 'SSD' }),
          B('a_switch', -90, -55, 56, 34, 12, 10, 1, 'green', { label: 'TSN' }),
          B('a_fallback', -90, -4, 56, 40, 16, 10, 1, 'violet', { label: L('backup', '備援') }),
          B('a_power', -90, 55, 56, 44, 16, 10, 1, 'amber', { label: '2× LV' }),
          B('a_gnss', 20, -62, 50, 28, 8, 10, 1, 'green', { label: 'GNSS' }),
          B('a_modem', 20, 62, 50, 28, 8, 10, 1, 'green', { label: '5G' }),
          B('a_dbw', 140, 0, 64, 120, 18, 10, 1, 'amber', { label: L('by-wire', '線控') }),
          B('a_vehicle', 0, 0, 380, 206, 44, 10, 4.6, 'cyan', { glass: true, label: L('body shell', '車殼'), dir: UP }),
          B('a_dome', 0, 0, 110, 110, 16, 54, 5.4, 'steel', { round: true, dir: UP }),
          B('a_clean', 46, 0, 10, 26, 8, 70, 5.4, 'blue', { dir: UP }),
          B('a_lidar_top', 0, 0, 62, 62, 26, 70, 6.6, 'pink', { round: true, deco: 'platter', dir: UP }),
          B('a_lidar_peri', 245, 0, 22, 44, 22, 20, 1.6, 'pink', { dir: [1, 0, 0] }),
          B('a_lidar_peri', -245, -70, 22, 40, 22, 20, 1.6, 'pink', { dir: [-1, 0, 0] }),
          B('a_lidar_peri', -245, 70, 22, 40, 22, 20, 1.6, 'pink', { dir: [-1, 0, 0] }),
          B('a_clean', 258, 34, 8, 20, 10, 24, 1.6, 'blue', { dir: [1, 0, 0] })];
        [[-150, -118], [150, -118], [-150, 118], [150, 118]].forEach(([x, y]) => b.push(B('a_vehicle', x, y, 74, 16, 34, -10, 0, 'gray')));
        // roof cameras around the dome (lift with it), plus front / rear / side body cameras
        [[0, -64, 0, -1], [0, 64, 0, 1], [-64, 0, -1, 0], [64, 0, 1, 0]].forEach(([x, y, dx, dy]) => b.push(B('a_cam', x, y, 14, 14, 12, 58, 5.4, 'pink', { dir: UP })));
        [[200, -60, 1, 0], [200, 60, 1, 0], [-200, 0, -1, 0], [60, -108, 0, -1], [60, 108, 0, 1]].forEach(([x, y, dx, dy]) => b.push(B('a_cam', x, y, 12, 12, 10, 40, 1.4, 'pink', { dir: [dx, dy, 0] })));
        // radar on the four corners and the mirrors
        [[226, -100, 0.7, -0.7], [226, 100, 0.7, 0.7], [-226, -100, -0.7, -0.7], [-226, 100, -0.7, 0.7], [100, -116, 0, -1], [100, 116, 0, 1]].forEach(([x, y, dx, dy]) => b.push(B('a_radar', x, y, 22, 14, 12, 26, 1.6, 'blue', { dir: [dx, dy, 0] })));
        // external audio receivers
        [[-60, -108, -1], [-60, 108, 1], [160, -108, -1], [160, 108, 1]].forEach(([x, y, d]) => b.push(B('a_ear', x, y, 12, 12, 8, 48, 1.2, 'pink', { round: true, dir: [0, d, 0] })));
        return b; } },
    cooling: { gap: 40, fit: 860, max: 0.85, note: L('Left: the rack (glass shell lifting off) with cold plates on every tray, the supply / return manifolds and the rear-door heat exchanger pulling back. Middle: the CDU (glass shell lifting) with N+1 pumps, plate heat exchanger, filter and sensors; CRAH in front. Right: facility water header, cooling tower with its fan lifting, chiller. Blue = cold, red = hot; a leak-detection cable runs along the floor.', '左邊：機櫃（玻璃外殼往上拉開），每層托盤都有水冷板，回液 / 供液分歧管與背門熱交換器往後拉。中間：CDU（玻璃外殼往上拉開），裡面有 N+1 泵浦、板式熱交換器、過濾器與感測器；前方是 CRAH。右邊：機房冷卻水集管、冷卻水塔（風扇往上拉開）、冰水主機。藍色是冷、紅色是熱；地上沿著一條漏液偵測線。'),
      boxes: () => {
        const P_ = (x, y, w, h, tone) => B('_', x, y, w, h, 6, 2, 0, tone, { pipe: true });
        const b = [B('rack', -300, 0, 104, 120, 200, 0, 3.6, 'steel', { glass: true, label: L('rack', '機櫃') })];
        // cold plates on 6 trays spread apart; manifolds and the rear door pull back
        for (let k = 0; k < 6; k++) b.push(B('coldplate', -300, 6, 84, 92, 8, 14 + k * 30, 0.35 * k, 'blue', k === 5 ? { deco: 'fins', label: L('cold plates', '水冷板') } : { deco: 'fins' }));
        b.push(
          B('manifold', -340, -54, 12, 12, 190, 2, 1, 'red', { dir: [0, -1, 0] }),
          B('manifold', -260, -54, 12, 12, 190, 2, 1, 'blue', { dir: [0, -1, 0] }),
          B('rdhx', -300, -72, 112, 14, 190, 0, 2.2, 'blue', { dir: [0, -1, 0], deco: 'fins' }),
          // CDU: glass shell lifts, internals rise a little
          B('cdu', -80, 0, 170, 130, 130, 0, 3.6, 'blue', { glass: true, label: 'CDU' }),
          B('pump', -130, -30, 50, 50, 40, 0, 0.8, 'cyan', { round: true, deco: 'platter' }),
          B('hx', -50, -26, 70, 60, 80, 0, 0.8, 'violet', { label: 'HX', deco: 'lines' }),
          B('filter', -130, 40, 44, 30, 30, 0, 0.8, 'gray'),
          B('sensors', -50, 42, 60, 28, 14, 0, 0.8, 'gray', { label: L('sensors', '感測') }),
          B('crah', -80, 170, 170, 50, 80, 0, 0, 'gray', { label: 'CRAH', deco: 'fins' }),
          // facility side
          B('facility', 130, 0, 60, 170, 60, 0, 0, 'gray', { label: 'FWS' }),
          B('tower', 330, -70, 130, 120, 150, 0, 0, 'steel', { label: L('cooling tower', '冷卻水塔'), deco: 'fins' }),
          B('tower', 330, -70, 86, 86, 10, 150, 1.8, 'gray', { round: true, deco: 'platter' }),
          B('chiller', 330, 95, 120, 74, 56, 0, 0, 'cyan', { label: L('chiller', '冰水主機') }),
          B('leak', -190, 96, 330, 6, 3, 0, 0, 'red'),
          B('leak', -362, 0, 6, 190, 3, 0, 0, 'red'),
          // pipes: rack <-> CDU (secondary loop), CDU <-> facility, facility <-> tower / chiller
          P_(-205, -34, 110, 8, 'red'), P_(-205, 34, 110, 8, 'blue'),
          P_(52, -40, 104, 8, 'red'), P_(52, 40, 104, 8, 'blue'),
          P_(215, -70, 100, 8, 'red'), P_(215, 50, 100, 8, 'blue'), P_(262, 76, 8, 60, 'blue'));
        return b; } },
    power: { gap: 40, fit: 900, max: 0.85, note: L('Left → right: utility feed and transformer, UPS with its battery cabinet, overhead busway (PDU) feeding the rack. The rack: BBU at the bottom, compute trays, power shelf on top lifting off, 54 V busbar at the back pulling away. Right: one compute tray zoomed in: IBC (54 → 12 V), VRM phases around the GPU (12 → 0.8 V) and decoupling caps, each layer lifting.', '由左到右：市電引入與變壓器、UPS 與電池櫃、上方的母線槽（PDU）送電到機櫃。機櫃：最下面是 BBU，中間是運算托盤，最上面的電源架往上拉開，背面的 54 V 匯流排往後拉。右邊：放大一個運算托盤：IBC（54 → 12 V）、圍在 GPU 旁的 VRM 相位（12 → 0.8 V）與去耦電容，各層往上拉開。'),
      boxes: () => {
        const W = (x, y, w, h, z0 = 2, t = 6) => B('_', x, y, w, h, t, z0, 0, 'amber', { pipe: true });
        const b = [
          B('utility', -400, -60, 44, 44, 150, 0, 0, 'gray'),
          B('xfmr', -400, 70, 90, 80, 70, 0, 0.8, 'gray', { label: L('transformer', '變壓器'), deco: 'fins' }),
          B('ups', -250, 70, 90, 76, 90, 0, 0.8, 'amber', { label: 'UPS' }),
          B('ups', -250, -50, 90, 60, 60, 0, 0.8, 'amber', { label: L('batteries', '電池'), deco: 'grid' }),
          B('pdu', -85, -70, 344, 28, 14, 200, 1, 'amber', { label: L('busway', '母線槽') }),
          // rack column
          B('bbu', 80, 0, 110, 100, 30, 0, 0, 'green', { label: 'BBU' }),
          B('powershelf', 80, 0, 110, 100, 30, 176, 2.6, 'amber', { label: L('power shelf', '電源架') }),
          B('busbar', 80, -58, 100, 10, 200, 0, 1.4, 'amber', { dir: [0, -1, 0] }),
          // one compute tray, zoomed in
          B('ibc', 270, -60, 70, 44, 14, 8, 1, 'amber', { label: 'IBC' }),
          B('gpu', 310, 30, 90, 90, 12, 8, 2.4, 'green', { label: 'GPU' }),
          ];
        // decoupling caps in a ring between the GPU and its VRM phases
        for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; b.push(B('caps', 310 + 60 * Math.cos(a), 30 + 60 * Math.sin(a), 12, 12, 8, 8, 1.2, 'gray')); }
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; b.push(B('vrm', 310 + 78 * Math.cos(a), 30 + 78 * Math.sin(a), 22, 22, 10, 8, 1.6, 'red')); }
        for (let k = 0; k < 4; k++) b.push(B('_', 80, 0, 104, 94, 6, 40 + k * 32, 0, 'gray', { pipe: true, slab: true }));
        b.push(B('_', 300, 0, 230, 230, 8, 0, 0, 'green', { pipe: true, slab: true }),
          W(-400, 0, 8, 90), W(-325, 70, 60, 8), W(-250, 0, 8, 60), W(-250, -70, 8, 8, 2, 200), W(80, -70, 8, 8, 2, 200),
          W(180, -60, 120, 8, 40), W(270, -10, 8, 60, 8));
        return b; } },
    mcu: { gap: 36, fit: 760, max: 0.85, note: L('The DAQ board seen from above, parts lifting off the PCB. Left of the dashed isolation barrier (field side): terminals, protection, AFE, Vref, ADC. Across it: digital isolator and isolated DC/DC. Right (logic side): Cortex-M33 MCU, temperature sensor, EEPROM, crystals, SWD, USB PHY + USB-C, 24 V power input.', '從上方看擷取板，元件從 PCB 往上浮起。虛線隔離帶左邊（現場端）：端子、保護、AFE、Vref、ADC；跨過隔離帶是數位隔離器與隔離 DC/DC；右邊（邏輯端）：Cortex-M33 MCU、溫度感測器、EEPROM、石英振盪器、SWD、USB PHY + USB-C、24 V 電源輸入。'),
      boxes: () => {
        const k = 0.8;
        // R(): place a part using the 2D picture's coordinates (900 × 520 viewBox, centre 450, 260)
        const R = (id, x, y, w, h, t, lvl, tone, o) => B(id, (x + w / 2 - 450) * k, (y + h / 2 - 260) * k, w * k, h * k, t, 6, lvl, tone, o);
        const b = [B('m_pcb', 0, 0, 860 * k, 440 * k, 6, 0, 0, 'green', { label: null }),
          B('_', (406 - 450) * k, 0, 3, 384 * k, 1, 6, 0, 'amber', { pipe: true })];
        for (let i = 0; i < 8; i++) b.push(R('m_term', 34, 80 + i * 36, 40, 28, 18, 1.4, 'gray', { dir: [-0.6, 0, 0.8] }));
        b.push(
          R('m_prot', 92, 80, 60, 280, 8, 1, 'red'),
          R('m_afe', 172, 90, 92, 110, 6, 1.6, 'pink', { label: 'AFE' }),
          R('m_ref', 172, 226, 92, 54, 6, 1.6, 'amber', { label: 'Vref' }),
          R('m_adc', 282, 90, 86, 190, 6, 1.6, 'violet', { label: 'ADC' }),
          R('m_iso', 380, 130, 52, 70, 8, 2, 'blue', { label: 'ISO' }),
          R('m_iso', 380, 300, 52, 56, 12, 2, 'blue'),
          R('m_mcu', 480, 120, 150, 150, 8, 2.4, 'cyan', { label: 'MCU' }),
          R('m_temp', 476, 54, 72, 40, 4, 1.4, 'pink'),
          R('m_eeprom', 564, 54, 72, 40, 4, 1.4, 'violet'),
          R('m_xtal', 490, 292, 54, 24, 6, 1.4, 'gray'), R('m_xtal', 560, 292, 54, 24, 6, 1.4, 'gray'),
          R('m_swd', 660, 292, 70, 30, 10, 1.4, 'gray'),
          R('m_usb', 676, 168, 84, 54, 4, 1.6, 'gray', { label: 'PHY' }),
          R('m_usb', 790, 166, 80, 58, 14, 1.6, 'gray', { label: 'USB-C', dir: [0.6, 0, 0.8] }),
          R('m_pwr', 660, 380, 210, 70, 14, 1.6, 'amber', { label: L('24 V power', '24 V 電源') }));
        return b; } },
  };
  /** Which 2D view gets which 3D model. */
  const FOR_VIEW = { touch: 'touch', gpu: 'gpu', ssd: 'ssd', rack: 'rack', tray: 'tray', hdd: 'hdd', edge: 'edge', glasses: 'glasses', glassesflow: 'glasses', cpo: 'cpo', lidar: 'lidar', av: 'av', avflow: 'av', cooling: 'cooling', power: 'power', mcu: 'mcu' };

  /* ---------------- rendering ---------------- */
  const state = { rx: 58, rz: -32, explode: 0.65, cur: 0, model: null, world: null, view: null, onPick: null, boxes: [] };

  function face(cls, style, parent) {
    const f = document.createElement('div');
    f.className = `s3-face ${cls}`;
    Object.assign(f.style, style);
    parent.append(f);
    return f;
  }

  function boxEl(b) {
    const el = document.createElement('div');
    el.className = 's3-box';
    if (b.pipe) {
      // decorative pipe / cable: not a part, not clickable, not in the quiz
      el.classList.add('s3-pipe');
      el.setAttribute('aria-hidden', 'true');
      Object.assign(el.style, { left: `${b.x - b.w / 2}px`, top: `${b.y - b.h / 2}px`, width: `${b.w}px`, height: `${b.h}px`, pointerEvents: 'none' });
      // slab: a dark board-like plate; otherwise a bright glowing pipe / cable
      const c = TONE[b.tone], bg = b.slab ? FILL[b.tone] : c, sd = b.slab ? SIDE[b.tone] : c, bd = `1px solid ${c}`, op = b.slab ? '1' : '.8';
      face('s3-bottom', { inset: '0', background: sd, opacity: op }, el);
      face('s3-side', { left: '0', top: `${b.h}px`, width: `${b.w}px`, height: `${b.t}px`, transformOrigin: 'top', transform: 'rotateX(90deg)', background: sd, opacity: op }, el);
      face('s3-side', { left: '0', top: `${-b.t}px`, width: `${b.w}px`, height: `${b.t}px`, transformOrigin: 'bottom', transform: 'rotateX(-90deg)', background: sd, opacity: op }, el);
      face('s3-side', { left: `${b.w}px`, top: '0', width: `${b.t}px`, height: `${b.h}px`, transformOrigin: 'left', transform: 'rotateY(-90deg)', background: sd, opacity: op }, el);
      face('s3-side', { left: `${-b.t}px`, top: '0', width: `${b.t}px`, height: `${b.h}px`, transformOrigin: 'right', transform: 'rotateY(90deg)', background: sd, opacity: op }, el);
      face('s3-top', { inset: '0', transform: `translateZ(${b.t}px)`, background: bg, border: b.slab ? bd : 'none', opacity: op, boxShadow: b.slab ? 'none' : `0 0 6px ${c}` }, el);
      return el;
    }
    el.dataset.comp = b.id;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    const d = P.C[b.id];
    const name = d ? T(d.name) : b.id;
    el.setAttribute('aria-label', name);
    el.setAttribute('data-tip-text', `${name} · ${tr('click for details', '點擊看詳細')}`);
    Object.assign(el.style, { left: `${b.x - b.w / 2}px`, top: `${b.y - b.h / 2}px`, width: `${b.w}px`, height: `${b.h}px` });
    // glass parts are see-through on every face, so what sits under them stays visible from above
    const top = TONE[b.tone], fill = FILL[b.tone], side = b.glass ? 'rgba(34, 211, 238, .05)' : SIDE[b.tone];
    const bd = `1px solid ${top}`;
    const round = b.round ? { borderRadius: '50%' } : {};
    // glass: the big top / bottom faces let clicks through to the parts underneath; the rim (sides) still selects it
    const thru = b.glass ? { pointerEvents: 'none' } : {};
    face('s3-bottom', { inset: '0', background: side, border: bd, ...round, ...thru }, el);
    if (!b.round) {
    face('s3-side', { left: '0', top: `${b.h}px`, width: `${b.w}px`, height: `${b.t}px`, transformOrigin: 'top', transform: 'rotateX(90deg)', background: side, border: bd }, el);
    face('s3-side', { left: '0', top: `${-b.t}px`, width: `${b.w}px`, height: `${b.t}px`, transformOrigin: 'bottom', transform: 'rotateX(-90deg)', background: side, border: bd }, el);
    face('s3-side', { left: `${b.w}px`, top: '0', width: `${b.t}px`, height: `${b.h}px`, transformOrigin: 'left', transform: 'rotateY(-90deg)', background: side, border: bd }, el);
    face('s3-side', { left: `${-b.t}px`, top: '0', width: `${b.t}px`, height: `${b.h}px`, transformOrigin: 'right', transform: 'rotateY(90deg)', background: side, border: bd }, el);
    }
    const tf = face(`s3-top${b.glass ? ' s3-glass' : ''}`, { inset: '0', transform: `translateZ(${b.t}px)`, background: fill, border: bd, ...round, ...thru }, el);
    if (b.deco === 'platter') { const sp = document.createElement('i'); sp.className = 's3-spin'; tf.append(sp); }
    if (b.deco === 'grid') tf.classList.add('s3-grid');
    if (b.deco === 'lines') tf.classList.add('s3-lines');
    if (b.deco === 'dots') tf.classList.add('s3-dots');
    if (b.deco === 'fins') tf.classList.add('s3-fins');
    if (b.deco === 'gpus') for (let k = 0; k < 4; k++) { const g = document.createElement('i'); g.className = 's3-chip'; g.style.left = `${120 + k * 40}px`; tf.append(g); }
    if (b.deco === 'lenses') {
      // the lenses live on the front face (the one facing +y)
      const front = el.querySelector('.s3-side');
      ['8%', '54%'].forEach((l) => { const g = document.createElement('i'); g.className = 's3-lens'; g.style.left = l; front.append(g); });
    }
    if (b.label && b.w >= 40 && b.h >= 26) { const s = document.createElement('span'); s.className = 's3-label'; s.textContent = T(b.label); tf.append(s); }
    el.addEventListener('click', (e) => { e.stopPropagation(); if (state.onPick) state.onPick(b.id); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (state.onPick) state.onPick(b.id); } });
    return el;
  }

  function place() {
    const g = state.model ? state.model.gap : 30;
    state.boxes.forEach(([b, el]) => {
      const [dx, dy, dz] = b.dir || [0, 0, 1];
      const k = b.lvl * g * state.cur;
      el.style.transform = `translate3d(${dx * k}px, ${dy * k}px, ${b.z0 + dz * k}px)${b.rot ? ` rotateZ(${b.rot}deg)` : ''}`;
    });
    orient();
  }
  function orient() {
    if (!state.world) return;
    const w = state.view.clientWidth || 600;
    const s = Math.min(state.model.max || 1, Math.max(0.2, (w - 20) / (state.model.fit * (w < 560 ? (state.model.mob || 1.3) : 1.2))));
    // keep the exploded stack vertically centred: shift by the middle height
    const g = state.model.gap;
    let lo = Infinity, hi = -Infinity;
    state.boxes.forEach(([b]) => { const z = b.z0 + (b.dir ? b.dir[2] * b.lvl * g * state.cur : b.lvl * g * state.cur); lo = Math.min(lo, z); hi = Math.max(hi, z + b.t); });
    const mid = isFinite(lo) ? (lo + hi) / 2 : 0;
    state.world.style.marginTop = `${mid * Math.sin(state.rx * Math.PI / 180) * s * 0.9}px`;
    state.world.style.transform = `scale(${s}) rotateX(${state.rx}deg) rotateZ(${state.rz}deg)`;
  }

  /** Build the 3D view for a 2D view id. Returns the element or null. */
  function render(viewId, onPick) {
    const key = FOR_VIEW[viewId];
    const M = key && MODELS[key];
    if (!M) return null;
    state.model = M;
    state.onPick = onPick;
    const wrap = document.createElement('div');
    wrap.className = 's3-wrap';
    const view = document.createElement('div');
    view.className = 's3-view';
    view.setAttribute('role', 'group');
    view.setAttribute('aria-label', tr('3D exploded view: drag to rotate', '3D 爆炸圖：拖曳旋轉'));
    const world = document.createElement('div');
    world.className = 's3-world';
    view.append(world);
    state.view = view;
    state.world = world;
    state.boxes = M.boxes().map((b) => { const el = boxEl(b); world.append(el); return [b, el]; });
    // controls
    const ctl = document.createElement('div');
    ctl.className = 's3-ctl';
    const slider = (lab, min, max, val, fn) => {
      const l = document.createElement('label');
      l.className = 's3-slider';
      const sp = document.createElement('span');
      sp.textContent = lab;
      const i = document.createElement('input');
      Object.assign(i, { type: 'range', min, max, step: 'any', value: val });
      i.addEventListener('input', () => fn(parseFloat(i.value)));
      l.append(sp, i);
      ctl.append(l);
      return i;
    };
    const ex = slider(tr('💥 Explode', '💥 拆開程度'), 0, 1, state.explode, (v) => { state.explode = v; state.cur = v; place(); });
    const tilt = slider(tr('↕ Tilt', '↕ 傾斜'), 0, 85, state.rx, (v) => { state.rx = v; orient(); });
    const btn = (lab, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.textContent = lab; b.addEventListener('click', fn); ctl.append(b); return b; };
    btn(tr('⟲ Reset', '⟲ 重設'), () => { state.rx = 58; state.rz = -32; state.explode = 0.65; state.cur = 0.65; ex.value = 0.65; tilt.value = 58; orient(); place(); });
    let spin = null;
    const sb = btn(tr('▶ Auto-rotate', '▶ 自動旋轉'), () => {
      if (spin) { clearInterval(spin); spin = null; sb.textContent = tr('▶ Auto-rotate', '▶ 自動旋轉'); return; }
      sb.textContent = tr('⏸ Stop', '⏸ 停止');
      spin = setInterval(() => { if (!view.isConnected) { clearInterval(spin); spin = null; return; } state.rz += 0.6; orient(); }, 30);
    });
    // drag to rotate (mouse: both axes; touch: horizontal, vertical drags still scroll the page)
    let drag = null;
    // one set of window listeners at a time: drop the previous render's before adding these
    if (state.off) state.off.abort();
    state.off = new AbortController();
    const sig = { signal: state.off.signal };
    view.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, rx: state.rx, rz: state.rz, moved: false }; });
    window.addEventListener('pointermove', (e) => {
      if (!drag || !view.isConnected) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; view.classList.add('dragging'); }
      state.rz = drag.rz + dx * 0.45;
      if (e.pointerType === 'mouse') { state.rx = Math.max(0, Math.min(85, drag.rx - dy * 0.35)); tilt.value = state.rx; }
      orient();
    }, sig);
    const end = () => { if (drag && drag.moved) { view.addEventListener('click', (ev) => ev.stopPropagation(), { capture: true, once: true }); } drag = null; view.classList.remove('dragging'); };
    window.addEventListener('pointerup', end, sig);
    window.addEventListener('pointercancel', end, sig);
    const note = document.createElement('p');
    note.className = 'hint s3-note';
    note.textContent = `${tr('Drag to rotate · click a part for details · ', '拖曳旋轉 · 點元件看說明 · ')}${T(M.note)}`;
    wrap.append(view, ctl, note);
    // assemble → explode animation on open
    state.cur = 0;
    place();
    setTimeout(() => { orient(); setTimeout(() => { if (!wrap.isConnected) return; state.cur = state.explode; place(); }, 60); }, 0);
    return wrap;
  }

  window.addEventListener('resize', () => { if (state.view && state.view.isConnected) orient(); });

  CF.explode3d = { render, has: (viewId) => !!(FOR_VIEW[viewId] && MODELS[FOR_VIEW[viewId]]), MODELS, FOR_VIEW };
})();
