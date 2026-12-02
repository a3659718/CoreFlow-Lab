/* =====================================================================
 * CoreFlow Lab: component catalogue for the product explorer
 * ---------------------------------------------------------------------
 * One entry per component in the liquid-cooled AI server rack scenes:
 * what it does, typical numbers, how it fails / how to debug it, and
 * examples of companies publicly reported in that part of the supply
 * chain. Numbers are typical / illustrative; supplier lists are
 * examples from public reporting, not complete and not endorsements.
 * ===================================================================== */
(() => {
  'use strict';

  const L = (en, zh) => [en, zh];
  /** c(id, cat, name, what, numbers, fails, suppliers, extra) */
  const C = {};
  const c = (id, cat, name, what, num, fail, sup, extra = {}) => { C[id] = { id, cat, name, what, num, fail, sup, ...extra }; };

  const CATS = {
    compute: [L('Compute', '運算'), 'cyan'], memory: [L('Memory', '記憶體'), 'violet'], package: [L('Packaging', '封裝'), 'pink'], cooling: [L('Cooling', '散熱'), 'blue'],
    power: [L('Power', '電源'), 'amber'], network: [L('Network', '網路'), 'green'], storage: [L('Storage', '儲存'), 'violet'], mech: [L('Mechanical', '機構'), 'gray'],
    mgmt: [L('Management', '管理'), 'gray'], facility: [L('Facility', '機房設施'), 'gray'],
  };

  /* ---------------- rack level ---------------- */
  c('rack', 'mech', L('Liquid-cooled AI rack', '液冷 AI 機櫃'),
    L('A rack-scale system (NVL72-class): compute trays, NVLink switch trays and power shelves share one liquid loop, one power busbar and one NVLink copper spine.', '機櫃級系統（類 NVL72）：運算托盤、NVLink 交換托盤與電源架共用一套液冷迴路、一條供電匯流排與一組 NVLink 銅纜背板。'),
    L('~120–140 kW per rack · 72 GPUs · ≈1.3–1.4 t · 48U (ORv3 / MGX style)', '每櫃約 120–140 kW · 72 張 GPU · 約 1.3–1.4 公噸 · 48U（ORv3 / MGX 規格）'),
    L('Floor loading and rack weight, coolant leaks at quick disconnects, busbar contact heating; commissioning needs flow, pressure and leak tests before power-on.', '樓板承重與機櫃重量、快接頭漏液、匯流排接點發熱；上電前要先做流量、壓力與漏液測試。'),
    ['Foxconn (Hon Hai)', 'Quanta (QCT)', 'Wistron / Wiwynn', 'Inventec', 'Supermicro', 'Dell', 'HPE'], { zoom: 'tray' });
  c('tray', 'compute', L('Compute tray', '運算托盤'),
    L('A 1U liquid-cooled sled with two "superchip" boards: each pairs one CPU with two GPUs; NICs and SSDs at the front, liquid and power connectors at the rear.', '1U 液冷托盤，內含兩片「超級晶片」板：每片 1 顆 CPU 配 2 張 GPU；前面是網卡與 SSD，後面是液冷與電源接頭。'),
    L('2 CPUs + 4 GPUs · ~5–7 kW · blind-mate liquid + power + NVLink at the rear', '2 顆 CPU + 4 張 GPU · 約 5–7 kW · 後端液冷、電源、NVLink 盲插'),
    L('A single GPU fault takes the tray out of the NVLink domain; check BMC SEL, GPU XID errors, cold-plate ΔT and per-tray flow.', '單一 GPU 故障會讓整個托盤離開 NVLink 網域；檢查 BMC SEL、GPU XID 錯誤、水冷板溫差與每托盤流量。'),
    ['Foxconn (Hon Hai)', 'Quanta', 'Wiwynn', 'Inventec'], { zoom: 'tray' });
  c('nvswitch', 'network', L('NVLink switch tray', 'NVLink 交換托盤'),
    L('Trays of NVLink switch chips that connect every GPU in the rack to every other GPU as one scale-up domain.', '裝著 NVLink 交換晶片的托盤，把機櫃內所有 GPU 互相連成一個 scale-up 網域。'),
    L('2 switch chips per tray · 9 trays · ~1.8 TB/s per GPU (NVLink 5)', '每托盤 2 顆交換晶片 · 共 9 個托盤 · 每張 GPU 約 1.8 TB/s（NVLink 5）'),
    L('Link training failures show as degraded NVLink bandwidth; check cable seating and nvidia-smi nvlink -s counters.', '連結訓練失敗會變成 NVLink 頻寬下降；檢查銅纜插接與 nvidia-smi nvlink -s 計數。'),
    ['NVIDIA (switch ASIC)', 'Foxconn', 'Quanta']);
  c('nvlinkspine', 'network', L('NVLink copper spine', 'NVLink 銅纜背板'),
    L('A cartridge of short copper cables at the back of the rack linking compute trays to switch trays; copper avoids optics power and cost at this distance.', '機櫃背面的一組短銅纜卡匣，連接運算托盤與交換托盤；在這個距離用銅纜可省下光模組的功耗與成本。'),
    L('Thousands of twinax cables (~5,000 reported) · 200 Gb/s-class lanes', '數千條 twinax 銅纜（報導約 5,000 條）· 每 lane 約 200 Gb/s 等級'),
    L('Bent or poorly seated cables cause CRC errors and link down; signal integrity margins are tight at 200G per lane.', '彎折或沒插好的銅纜會造成 CRC 錯誤與斷線；每 lane 200G 的訊號完整性餘裕很小。'),
    ['Amphenol', 'Molex', 'TE Connectivity', 'Luxshare']);
  c('powershelf', 'power', L('Power shelf', '電源架'),
    L('Hot-swappable PSUs that turn AC (or HVDC) into ~54 V DC for the rack busbar, with N+1 / N+N redundancy.', '可熱插拔的電源供應器，把交流（或高壓直流）轉成約 54 V 直流送上機櫃匯流排，具 N+1 / N+N 冗餘。'),
    L('PSUs ~3–5.5 kW each · ~97% efficient (Titanium) · output 48–54 V', '每顆 PSU 約 3–5.5 kW · 效率約 97%（鈦金級）· 輸出 48–54 V'),
    L('Watch PSU current sharing, fan failures and AC-input phase balance; read PMBus STATUS_WORD for faults.', '注意 PSU 均流、風扇故障與交流輸入三相平衡；讀 PMBus STATUS_WORD 查故障。'),
    ['Delta', 'Lite-On', 'Flex', 'Murata'], { calc: 'power' });
  c('busbar', 'power', L('Rack busbar', '機櫃匯流排（busbar）'),
    L('A vertical copper bar at the rear carrying DC power to every tray through blind-mate clips.', '機櫃背面的垂直銅排，透過盲插夾把直流電送到每個托盤。'),
    L('54 V DC · >2,000 A for a 120 kW rack (I = P / V)', '54 V 直流 · 120 kW 機櫃要 2,000 A 以上（I = P / V）'),
    L('High current means contact resistance turns into heat: thermal imaging and torque checks at commissioning.', '電流大，接觸電阻就會變成熱：建置時要做熱影像與鎖固扭力檢查。'),
    ['TE Connectivity', 'Amphenol', 'Rittal (rack)']);
  c('manifold', 'cooling', L('Coolant manifold', '冷卻液分配歧管'),
    L('Vertical supply (cold) and return (hot) headers at the rear of the rack, with one pair of quick disconnects per tray.', '機櫃背面垂直的供液（冷）與回液（熱）主管，每個托盤一對快接頭。'),
    L('Balanced flow per tray · stainless steel or copper · pressure-tested', '每托盤流量平衡 · 不鏽鋼或銅 · 需做壓力測試'),
    L('Unbalanced flow starves the top or bottom trays; air trapped at high points must be bled.', '流量不平衡會讓上方或下方托盤缺水；高點積存的空氣要排除。'),
    ['Auras', 'AVC (Asia Vital Components)', 'Cooler Master', 'Boyd']);
  c('qd', 'cooling', L('Quick disconnect (QD)', '快接頭（QD）'),
    L('Dripless couplings that let a tray be pulled without draining the loop.', '無滴漏快接頭，抽出托盤時不需要排空迴路。'),
    L('Rated flow and pressure drop · dry-break / dripless · thousands of mating cycles', '額定流量與壓降 · 乾式斷開 / 無滴漏 · 可插拔數千次'),
    L('Worn seals drip on reconnection; a half-mated QD silently blocks flow → GPU overheats.', '密封圈磨損時重新接上會滴漏；沒插到底的快接頭會悄悄擋住流量 → GPU 過熱。'),
    ['Stäubli', 'Parker', 'CPC (Colder Products)', 'Danfoss']);
  c('cdu', 'cooling', L('CDU (coolant distribution unit)', 'CDU（冷卻液分配單元）'),
    L('Pumps the rack coolant loop and transfers its heat to facility water through a heat exchanger, while controlling supply temperature and flow.', '驅動機櫃冷卻液迴路，經熱交換器把熱轉給機房冷卻水，同時控制供液溫度與流量。'),
    L('In-row ~100 kW–2 MW · N+1 pumps · supply temp held within ±0.5–1 °C', '列間型約 100 kW–2 MW · 泵浦 N+1 · 供液溫度控制在 ±0.5–1 °C'),
    L('Pump failure or a clogged filter shows as rising ΔT and falling flow: trend flow, ΔP and supply / return temperature.', '泵浦故障或濾網阻塞會表現為溫差上升、流量下降：持續記錄流量、壓差與供 / 回液溫度。'),
    ['Vertiv', 'CoolIT', 'Motivair (Schneider Electric)', 'Delta', 'nVent', 'Boyd'], { zoom: 'cooling', calc: 'flow' });
  c('spine', 'network', L('Scale-out switch', 'Scale-out 交換器'),
    L('InfiniBand or Ethernet switches that connect racks into a cluster (scale-out), separate from the NVLink scale-up domain.', 'InfiniBand 或乙太網路交換器，把多個機櫃連成叢集（scale-out），與 NVLink 的 scale-up 網域分開。'),
    L('800 Gb/s ports · 51.2–102.4 Tb/s switch ASICs · fat-tree / rail-optimized topology', '800 Gb/s 埠 · 51.2–102.4 Tb/s 交換晶片 · fat-tree / rail-optimized 拓樸'),
    L('Congestion and PFC storms collapse all-reduce throughput: watch ECN / CNP counters and per-port errors.', '壅塞與 PFC 風暴會讓 all-reduce 吞吐崩潰：監看 ECN / CNP 計數與每埠錯誤。'),
    ['NVIDIA (Quantum / Spectrum)', 'Broadcom (Tomahawk)', 'Arista', 'Cisco', 'Accton', 'Celestica']);
  c('optics', 'network', L('Optical transceivers / AOC', '光收發模組 / AOC'),
    L('Pluggable optics (OSFP) convert electrical lanes to light for the links between racks.', '可插拔光模組（OSFP）把電訊號轉成光，用於機櫃之間的連線。'),
    L('800G per module · ~13–16 W each · PAM4 · DR8 / 2×FR4', '每模組 800G · 每顆約 13–16 W · PAM4 · DR8 / 2×FR4'),
    L('Dirty connectors and laser aging raise pre-FEC BER; read DOM (temperature, Tx / Rx power) via CMIS.', '接頭髒污與雷射老化會提高 FEC 前 BER；經 CMIS 讀 DOM（溫度、Tx / Rx 光功率）。'),
    ['InnoLight', 'Eoptolink', 'Coherent', 'Fabrinet (manufacturing)', 'Lumentum (lasers)']);
  c('mgmt', 'mgmt', L('Management switch', '管理交換器'),
    L('Out-of-band 1 GbE network for BMCs and power shelves, separate from the data network.', '頻外 1 GbE 管理網路，連接 BMC 與電源架，和資料網路分開。'),
    L('1 GbE · Redfish / IPMI / SNMP', '1 GbE · Redfish / IPMI / SNMP'),
    L('If OOB is down you lose remote power control and sensor data exactly when you need it.', 'OOB 網路斷掉時，你會在最需要的時候失去遠端開關機與感測資料。'),
    ['Accton (Edgecore)', 'Arista', 'Cisco']);
  c('pdu', 'power', L('Facility power feed (PDU / busway)', '機房供電（PDU / 母線槽）'),
    L('Brings power from the room switchgear to the rack: power whips or overhead busway to the power shelves.', '把電從機房配電盤送到機櫃：電源線或上方母線槽接到電源架。'),
    L('415 V 3-phase AC (HVDC ~800 V emerging) · 100+ kW per rack', '415 V 三相交流（約 800 V 高壓直流發展中）· 每櫃 100 kW 以上'),
    L('Phase imbalance and breaker trips on inrush; plan A / B feeds for redundancy.', '三相不平衡、湧浪電流跳脫斷路器；規劃 A / B 雙路供電做冗餘。'),
    ['Schneider Electric', 'Vertiv', 'Eaton', 'ABB', 'Delta'], { zoom: 'power' });
  c('leak', 'cooling', L('Leak detection', '漏液偵測'),
    L('Sensing cables and spot sensors in the rack and under the floor raise alarms, and can isolate valves or shut down trays.', '機櫃內與地板下的感應線與點式感測器會觸發警報，並可關閉閥門或讓托盤關機。'),
    L('Rope sensors · per-tray drip trays · integrated with BMC / CDU', '感應繩 · 每托盤集水盤 · 與 BMC / CDU 連動'),
    L('False alarms from condensation: keep supply temperature above dew point.', '凝結水造成誤報：供液溫度要高於露點。'),
    ['nVent (RAYCHEM)', 'Vertiv']);

  /* ---------------- tray level ---------------- */
  c('gpu', 'compute', L('GPU', 'GPU'),
    L('The accelerator: thousands of SMs with tensor cores, fed by HBM. Two compute dies act as one GPU.', '加速器：數千個帶 Tensor Core 的 SM，由 HBM 供應資料。兩顆運算晶粒合起來當一張 GPU。'),
    L('Blackwell-class: 2 dies · 208 B transistors · 192 GB HBM3e · ~8 TB/s · ~1–1.2 kW', 'Blackwell 等級：2 顆晶粒 · 2,080 億電晶體 · 192 GB HBM3e · 約 8 TB/s · 約 1–1.2 kW'),
    L('XID errors, ECC / row-remap events, thermal throttling: nvidia-smi -q, DCGM diagnostics, check cold-plate ΔT.', 'XID 錯誤、ECC / row remap 事件、熱降頻：用 nvidia-smi -q、DCGM 診斷，檢查水冷板溫差。'),
    ['NVIDIA (design)', 'TSMC (foundry + CoWoS)', 'AMD (alternative: Instinct)'], { zoom: 'gpu', link: { tier: 'ai', iface: 'hbm' } });
  c('cpu', 'compute', L('CPU', 'CPU'),
    L('Host processor that runs the OS, feeds data and drives the GPUs; coherently linked to the GPUs (NVLink-C2C).', '主機處理器，執行作業系統、準備資料並驅動 GPU；與 GPU 以一致性連結相接（NVLink-C2C）。'),
    L('Arm-based 72 cores (Grace) or x86 · ~900 GB/s chip-to-chip link to the GPUs', 'Arm 架構 72 核（Grace）或 x86 · 與 GPU 之間約 900 GB/s 的晶片間連結'),
    L('A starved input pipeline shows as idle GPUs and busy CPU cores: profile data loading first.', '輸入管線不足會表現為 GPU 閒置、CPU 很忙：先分析資料載入。'),
    ['NVIDIA (Grace, Arm)', 'Intel (Xeon)', 'AMD (EPYC)', 'TSMC (foundry)']);
  c('mem', 'memory', L('CPU memory (LPDDR5X / DDR5)', 'CPU 記憶體（LPDDR5X / DDR5）'),
    L('Host memory next to the CPU; LPDDR5X is soldered for bandwidth and power, DDR5 RDIMMs are socketed.', 'CPU 旁的主記憶體；LPDDR5X 直接焊在板上以取得頻寬與省電，DDR5 RDIMM 則是插槽式。'),
    L('Up to ~480 GB LPDDR5X per Grace CPU · ~500 GB/s', '每顆 Grace CPU 最多約 480 GB LPDDR5X · 約 500 GB/s'),
    L('Correctable ECC trends predict failures; soldered memory means replacing the whole board.', '可修正 ECC 的趨勢可以預測故障；焊死的記憶體壞了要換整片板子。'),
    ['Samsung', 'SK hynix', 'Micron']);
  c('coldplate', 'cooling', L('Cold plate', '水冷板（cold plate）'),
    L('A copper block with micro-channels mounted on the GPU / CPU: coolant flows through and carries the heat away.', '裝在 GPU / CPU 上的銅塊，內有微流道：冷卻液流過把熱帶走。'),
    L('~1–1.2 kW per GPU · copper micro-channels · thermal resistance a few hundredths of °C/W', '每張 GPU 約 1–1.2 kW · 銅微流道 · 熱阻約百分之幾 °C/W'),
    L('Uneven mounting pressure or a dry spot in the TIM gives hot spots; particles clog micro-channels → filter the loop.', '鎖固壓力不均或 TIM 有乾點會造成熱點；顆粒會堵住微流道 → 迴路要過濾。'),
    ['AVC (Asia Vital Components)', 'Auras', 'Cooler Master', 'Boyd', 'CoolIT']);
  c('tubing', 'cooling', L('In-tray tubing', '托盤內管路'),
    L('Hoses or hard tubes that chain the cold plates (often in series) between the tray’s quick disconnects.', '在托盤快接頭之間把各個水冷板串接起來（常為串聯）的軟管或硬管。'),
    L('EPDM / FEP hoses or copper tubes · series vs parallel layout trades ΔT for pressure drop', 'EPDM / FEP 軟管或銅管 · 串聯或並聯是溫差與壓降之間的取捨'),
    L('In series the last cold plate sees the warmest coolant: check per-device temperatures, not just the inlet.', '串聯時最後一個水冷板拿到的是最熱的冷卻液：要看每顆元件的溫度，不能只看入口。'),
    ['Parker', 'Saint-Gobain', 'Cooler Master']);
  c('vrm', 'power', L('VRM (voltage regulator)', 'VRM（電壓調節模組）'),
    L('Multiphase buck converters right next to the chip that turn 12 V (or 48 V) into the sub-1 V core voltage at very high current.', '緊貼晶片的多相降壓轉換器，把 12 V（或 48 V）轉成 1 V 以下的核心電壓，電流非常大。'),
    L('20–40+ phases · DrMOS power stages · >1,000 A at ~0.7–0.9 V · fast load-step response', '20–40 相以上 · DrMOS 功率級 · 約 0.7–0.9 V 下 1,000 A 以上 · 負載瞬變反應要快'),
    L('Voltage droop on load steps causes silent errors or resets; check telemetry over PMBus and the VRM temperature.', '負載瞬變時電壓下陷會造成隱性錯誤或重置；經 PMBus 看遙測與 VRM 溫度。'),
    ['Monolithic Power Systems (MPS)', 'Infineon', 'Renesas', 'Vicor (48 V)', 'Texas Instruments']);
  c('ibc', 'power', L('Intermediate bus converter (54 → 12 V)', '中間匯流排轉換器（54 → 12 V）'),
    L('Steps the rack 54 V down to 12 V (or feeds 48 V-direct VRMs) inside the tray.', '在托盤內把機櫃的 54 V 降到 12 V（或直接供給 48 V 輸入的 VRM）。'),
    L('~97–98% efficient · kilowatt-class bricks', '效率約 97–98% · 千瓦等級電源模組'),
    L('A failing brick shows as tray-level brown-outs; check input current sharing.', '電源模組故障會造成整個托盤電壓不穩；檢查輸入均流。'),
    ['Delta', 'Vicor', 'Flex', 'Murata', 'Infineon']);
  c('nic', 'network', L('NIC (SuperNIC)', '網卡（SuperNIC）'),
    L('Network cards for the scale-out fabric, usually one per GPU, with RDMA and GPUDirect.', 'scale-out 網路的網卡，通常每張 GPU 配一張，支援 RDMA 與 GPUDirect。'),
    L('400–800 Gb/s per GPU · OSFP cages · PCIe Gen5/6', '每張 GPU 400–800 Gb/s · OSFP 插槽 · PCIe Gen5/6'),
    L('Link flaps and RDMA retransmits: ethtool -S counters, check optics DOM, verify PCIe width.', '連結忽上忽下、RDMA 重傳：看 ethtool -S 計數、檢查光模組 DOM、確認 PCIe 寬度。'),
    ['NVIDIA (ConnectX)', 'Broadcom', 'AMD (Pensando)', 'Intel'], { link: { tier: 'ai', iface: 'swnic' } });
  c('dpu', 'network', L('DPU', 'DPU'),
    L('A NIC with its own Arm cores that offloads storage, security and networking from the host CPU.', '自帶 Arm 核心的網卡，替主機 CPU 卸載儲存、資安與網路工作。'),
    L('400 Gb/s · Arm cores + accelerators · runs its own OS', '400 Gb/s · Arm 核心 + 加速器 · 跑自己的作業系統'),
    L('It is a second computer: firmware updates, its own logs and boot issues.', '它本身就是另一台電腦：有自己的韌體更新、log 與開機問題。'),
    ['NVIDIA (BlueField)', 'AMD (Pensando)', 'Intel (IPU)', 'Marvell']);
  c('e1s', 'storage', L('E1.S NVMe SSD', 'E1.S NVMe SSD'),
    L('Hot-swap EDSFF SSDs at the front of the tray for local datasets and checkpoints.', '托盤前面可熱插拔的 EDSFF SSD，存放本地資料集與 checkpoint。'),
    L('~4–15 TB each · PCIe Gen5 x4 · ~14 GB/s', '每顆約 4–15 TB · PCIe Gen5 x4 · 約 14 GB/s'),
    L('Checkpoint stalls: check write bandwidth and SSD thermal throttling (these are still air-cooled).', 'Checkpoint 卡住：檢查寫入頻寬與 SSD 熱降頻（它們仍是風冷）。'),
    ['Samsung', 'SK hynix (Solidigm)', 'Kioxia', 'Micron', 'Sandisk / Western Digital'], { link: { tier: 'ssd', iface: 'pcie' } });
  c('bmc', 'mgmt', L('BMC', 'BMC（基板管理控制器）'),
    L('Small always-on controller that powers the tray on / off, reads every sensor over I²C / SMBus and exposes them via Redfish / IPMI.', '常駐的小型控制器，負責托盤開關機、經 I²C / SMBus 讀所有感測器，並以 Redfish / IPMI 提供。'),
    L('Arm SoC (e.g. AST2600-class) · OpenBMC · own Ethernet port', 'Arm SoC（例如 AST2600 等級）· OpenBMC · 獨立網路埠'),
    L('Stuck SMBus segments hide sensors; the SEL (system event log) is the first place to look after a crash.', 'SMBus 卡住會讓感測器讀不到；當機後第一個要看的是 SEL（系統事件記錄）。'),
    ['ASPEED', 'Nuvoton'], { link: { tier: 'ai', iface: 'smbus' } });
  c('retimer', 'network', L('PCIe retimer', 'PCIe retimer'),
    L('Chips that clean up and re-time PCIe signals so they can travel further on the board and cables.', '重新整理並重新定時 PCIe 訊號的晶片，讓訊號能在板子與線材上走得更遠。'),
    L('PCIe Gen5 / Gen6 · adds ~tens of ns latency', 'PCIe Gen5 / Gen6 · 增加約數十 ns 延遲'),
    L('Link downtraining to lower speed often traces back to a channel that needed a retimer.', '連結降速常追查到某段通道其實需要 retimer。'),
    ['Astera Labs', 'Broadcom', 'Montage', 'Parade']);
  c('fans', 'cooling', L('Fans (residual air cooling)', '風扇（剩餘風冷）'),
    L('Even "fully liquid-cooled" racks air-cool NICs, SSDs, DIMMs and power parts.', '即使是「全液冷」機櫃，網卡、SSD、記憶體與電源元件仍靠風冷。'),
    L('~10–20% of heat still goes to air · front-to-back flow', '約 10–20% 的熱仍由空氣帶走 · 前進後出'),
    L('Fan failures raise optics and SSD temperatures first; watch tach readings over SMBus.', '風扇故障時光模組與 SSD 溫度最先上升；經 SMBus 監看轉速。'),
    ['Delta', 'Sunon', 'AVC', 'Nidec']);
  c('board', 'package', L('Main board (HDI PCB)', '主機板（HDI PCB）'),
    L('High-layer-count PCB that routes power, NVLink, PCIe and memory signals between the chips.', '高層數 PCB，在晶片之間走電源、NVLink、PCIe 與記憶體訊號。'),
    L('20–30+ layers · low-loss materials · heavy copper for power', '20–30 層以上 · 低損耗材料 · 電源用厚銅'),
    L('Warpage during reflow and insertion loss at 200G-class lanes; back-drilling and material choice matter.', '回焊時翹曲、200G 等級 lane 的插入損耗；背鑽與材料選擇很關鍵。'),
    ['Gold Circuit Electronics', 'Tripod', 'Unimicron', 'TTM', 'Victory Giant']);
  c('nvlinkconn', 'network', L('NVLink connectors (rear)', 'NVLink 連接器（後端）'),
    L('High-density blind-mate connectors where the tray plugs into the copper spine.', '高密度盲插連接器，托盤插入時與銅纜背板相接。'),
    L('Hundreds of differential pairs per tray', '每個托盤數百對差動訊號'),
    L('A bent pin or debris gives one bad link: compare per-link error counters.', '一根針腳彎掉或有異物就會有一條連結異常：比對每條連結的錯誤計數。'),
    ['Amphenol', 'Molex', 'TE Connectivity']);
  c('traychassis', 'mech', L('Tray chassis and rails', '托盤機構與滑軌'),
    L('Sheet-metal sled, rails and guides that align the blind-mate liquid, power and NVLink connectors.', '鈑金托盤、滑軌與導引件，讓液冷、電源、NVLink 的盲插接頭能對準。'),
    L('1U · tight alignment tolerances for blind mating', '1U · 盲插需要很緊的對位公差'),
    L('Misalignment damages connectors or leaves QDs half-mated.', '沒對準會損壞連接器，或讓快接頭只插一半。'),
    ['King Slide (rails)', 'Chenbro (chassis)', 'Foxconn']);

  /* ---------------- GPU package level ---------------- */
  c('die', 'compute', L('Compute die', '運算晶粒'),
    L('The silicon with the SMs and caches; two reticle-size dies are joined by a very fast die-to-die link.', '含 SM 與快取的矽晶片；兩顆光罩極限尺寸的晶粒以極快的晶粒間連結相接。'),
    L('TSMC 4NP-class · ~800 mm² each (reticle limit) · ~10 TB/s die-to-die', 'TSMC 4NP 等級 · 每顆約 800 mm²（光罩極限）· 晶粒間約 10 TB/s'),
    L('Yield drops with area, which is why large GPUs are split into chiplets.', '面積越大良率越低，這就是大 GPU 拆成多顆小晶粒的原因。'),
    ['TSMC (foundry)', 'NVIDIA (design)', 'ASML (lithography tools)']);
  c('hbm', 'memory', L('HBM stack', 'HBM 堆疊'),
    L('DRAM dies stacked on a base logic die and connected with through-silicon vias (TSVs), sitting next to the GPU on the interposer.', 'DRAM 晶粒堆疊在底層邏輯晶粒上，以矽穿孔（TSV）相連，放在中介層上緊鄰 GPU。'),
    L('HBM3e 8-high / 12-high · 24–36 GB per stack · ~1 TB/s per stack · 8 stacks per GPU', 'HBM3e 8 層 / 12 層 · 每堆疊 24–36 GB · 每堆疊約 1 TB/s · 每張 GPU 8 個'),
    L('HBM is the hottest memory in the system; row-remap events and thermal limits are watched by the driver.', 'HBM 是系統中最熱的記憶體；驅動會監看 row remap 事件與溫度上限。'),
    ['SK hynix', 'Samsung', 'Micron']);
  c('interposer', 'package', L('Interposer (CoWoS)', '中介層（CoWoS）'),
    L('The layer that wires the dies and HBM together with very fine lines; CoWoS-L uses small silicon bridges inside an organic interposer.', '用極細線路把晶粒與 HBM 連在一起的那一層；CoWoS-L 在有機中介層裡嵌入小塊矽橋。'),
    L('Several reticles in size · thousands of wires per HBM stack', '尺寸是光罩的好幾倍 · 每個 HBM 堆疊數千條連線'),
    L('Advanced-packaging capacity has been a supply bottleneck for AI GPUs.', '先進封裝產能一直是 AI GPU 的供應瓶頸。'),
    ['TSMC (CoWoS)', 'ASE / SPIL', 'Amkor']);
  c('substrate', 'package', L('Package substrate (ABF)', '封裝基板（ABF）'),
    L('Multi-layer build-up substrate that fans the interposer’s connections out to the board’s solder balls and carries power.', '多層增層基板，把中介層的連線扇出到電路板的錫球，同時供電。'),
    L('Large ABF build-up substrate · many layers · tight warpage control', '大尺寸 ABF 增層基板 · 層數多 · 翹曲控制嚴格'),
    L('Warpage and cracks during assembly; substrate supply has been tight.', '組裝時翹曲與裂痕；基板供應一直很緊。'),
    ['Ibiden', 'Unimicron', 'Nan Ya PCB', 'Kinsus', 'AT&S', 'Ajinomoto (ABF film)']);
  c('tim', 'cooling', L('Thermal interface material (TIM)', '導熱介面材料（TIM）'),
    L('The thin layer between the chip and the cold plate that fills microscopic gaps.', '晶片與水冷板之間的薄層，用來填滿微小縫隙。'),
    L('Grease, phase-change pads or liquid metal · thinner bond line → lower temperature', '導熱膏、相變化墊片或液態金屬 · 接合層越薄溫度越低'),
    L('Pump-out and dry-out over thermal cycles raise temperature over months.', '長期熱循環造成的 pump-out 與乾化會讓溫度逐月上升。'),
    ['Honeywell', 'Shin-Etsu', 'Dow', 'Laird']);
  c('bumps', 'package', L('Micro-bumps / hybrid bonding', '微凸塊 / 混合鍵合'),
    L('Tiny solder bumps (or direct copper bonds) that connect dies and HBM to the interposer.', '連接晶粒、HBM 與中介層的微小錫凸塊（或直接銅對銅鍵合）。'),
    L('~40 µm pitch micro-bumps · <10 µm pitch hybrid bonding', '微凸塊間距約 40 µm · 混合鍵合間距 < 10 µm'),
    L('Electromigration and fatigue cracks under thermal cycling.', '熱循環下的電遷移與疲勞裂痕。'),
    ['TSMC', 'ASE', 'Amkor', 'BESI (bonding tools)']);
  c('bga', 'package', L('BGA solder balls', 'BGA 錫球'),
    L('The thousands of solder balls that attach the package to the board.', '把封裝焊到電路板上的數千顆錫球。'),
    L('Thousands of balls · ~1 mm pitch', '數千顆錫球 · 間距約 1 mm'),
    L('Head-in-pillow and cracked joints from warpage: X-ray and dye-and-pry in failure analysis.', '翹曲造成枕頭效應與焊點裂開：失效分析用 X 光與染色撬開法。'),
    ['Senju Metal', 'Indium', 'Alpha (MacDermid)']);
  c('caps', 'power', L('Decoupling capacitors', '去耦電容'),
    L('Capacitors on the substrate and board that supply fast current spikes so the core voltage does not droop.', '基板與電路板上的電容，在電流瞬間暴增時供電，避免核心電壓下陷。'),
    L('Hundreds of MLCCs and silicon capacitors', '數百顆 MLCC 與矽電容'),
    L('Missing or cracked caps show as noise and instability under load steps.', '少裝或裂掉的電容會在負載瞬變時造成雜訊與不穩定。'),
    ['Murata', 'Samsung Electro-Mechanics', 'TDK', 'Yageo']);

  /* ---------------- cooling plant ---------------- */
  c('pump', 'cooling', L('CDU pumps', 'CDU 泵浦'),
    L('Redundant variable-speed pumps that push coolant through all cold plates.', '冗餘的變頻泵浦，推動冷卻液流過所有水冷板。'),
    L('N+1 · flow set by ΔT target · ~1–1.5 L/min per kW', 'N+1 · 依溫差目標設定流量 · 每 kW 約 1–1.5 L/min'),
    L('Cavitation and bearing wear: trend vibration, current and differential pressure.', '空蝕與軸承磨損：記錄振動、電流與壓差趨勢。'),
    ['Grundfos', 'Xylem', 'Vertiv', 'CoolIT']);
  c('hx', 'cooling', L('Liquid-to-liquid heat exchanger', '液對液熱交換器'),
    L('Plate heat exchanger in the CDU that moves heat from the clean rack loop to facility water without mixing them.', 'CDU 裡的板式熱交換器，把乾淨的機櫃迴路的熱傳給機房冷卻水，兩者不混合。'),
    L('Approach temperature ~2–5 °C', '趨近溫差約 2–5 °C'),
    L('Fouling on the facility side lowers capacity: watch approach temperature creep.', '機房端結垢會降低能力：注意趨近溫差慢慢變大。'),
    ['Alfa Laval', 'Danfoss', 'Kelvion', 'SWEP']);
  c('filter', 'cooling', L('Filter', '過濾器'),
    L('Removes particles that would clog cold-plate micro-channels.', '濾掉會堵住水冷板微流道的顆粒。'),
    L('~25–50 µm filtration', '約 25–50 µm 過濾'),
    L('Rising ΔP across the filter = time to change it.', '濾網兩側壓差上升 = 該換了。'),
    ['Parker', 'Pall', 'Donaldson']);
  c('sensors', 'mgmt', L('Loop sensors', '迴路感測器'),
    L('Flow, pressure, temperature, conductivity and leak sensors that feed the CDU controller and the BMS.', '流量、壓力、溫度、導電度與漏液感測器，回報給 CDU 控制器與機房管理系統。'),
    L('Supply / return temperature, ΔP, flow per rack', '供 / 回液溫度、壓差、每櫃流量'),
    L('A drifting sensor can hide a real problem: cross-check with GPU temperatures.', '感測器漂移可能掩蓋真正的問題：要和 GPU 溫度交叉比對。'),
    ['Siemens', 'Honeywell', 'Endress+Hauser']);
  c('facility', 'facility', L('Facility water system (FWS)', '機房冷卻水系統（FWS）'),
    L('The building loop that takes heat from all CDUs to the cooling plant.', '把所有 CDU 的熱帶到冷卻設備的建築迴路。'),
    L('Warm-water cooling: supply ~25–40 °C enables free cooling', '溫水冷卻：供水約 25–40 °C，可以利用自然冷卻'),
    L('Water quality (corrosion, bio-growth) and pressure balance across many racks.', '水質（腐蝕、生物滋生）與多個機櫃之間的壓力平衡。'),
    ['Johnson Controls', 'Trane', 'Carrier', 'Schneider Electric']);
  c('tower', 'facility', L('Cooling tower / dry cooler', '冷卻水塔 / 乾式冷卻器'),
    L('Rejects the heat to outside air; dry coolers use no water, towers use evaporation.', '把熱排到戶外空氣；乾式冷卻器不耗水，冷卻水塔靠蒸發。'),
    L('Free cooling most of the year with warm-water loops · big impact on PUE and water use (WUE)', '溫水迴路一年大部分時間可自然冷卻 · 大幅影響 PUE 與用水（WUE）'),
    L('Hot days reduce capacity: chillers or adiabatic assist take over.', '炎熱天氣能力下降：由冰水主機或絕熱輔助接手。'),
    ['Baltimore Aircoil', 'Evapco', 'SPX', 'Güntner']);
  c('chiller', 'facility', L('Chiller', '冰水主機'),
    L('Mechanical refrigeration used when outside air is too warm for free cooling.', '戶外太熱無法自然冷卻時使用的機械製冷。'),
    L('Largest cooling energy user · COP ~5–7', '冷卻系統中最耗電的設備 · COP 約 5–7'),
    L('Running chillers less is the main lever on PUE.', '減少冰水主機運轉時間是降低 PUE 的主要手段。'),
    ['Trane', 'Carrier', 'Johnson Controls (York)', 'Daikin']);
  c('rdhx', 'cooling', L('Rear-door heat exchanger', '背門熱交換器（RDHx）'),
    L('A water coil in the rack door that cools the air leaving the rack (the air-cooled share of the heat).', '裝在機櫃門上的水冷盤管，冷卻離開機櫃的空氣（也就是風冷那部分的熱）。'),
    L('~20–50 kW per door', '每扇門約 20–50 kW'),
    L('Condensation if the water is below dew point.', '水溫低於露點會結露。'),
    ['Vertiv', 'Motivair', 'nVent', 'Schneider Electric']);
  c('crah', 'facility', L('CRAH (room air handler)', 'CRAH（機房空調箱）'),
    L('Room-level air handlers that cool the remaining air heat in the hall.', '機房層級的空調箱，冷卻大廳中剩餘的空氣熱量。'),
    L('Hot / cold aisle containment', '冷熱通道封閉'),
    L('Hot spots from recirculation when containment leaks.', '通道封閉有漏洞時熱空氣回流造成熱點。'),
    ['Vertiv', 'Schneider Electric', 'Stulz']);

  /* ---------------- power chain ---------------- */
  c('utility', 'facility', L('Utility feed (medium voltage)', '市電（中壓）'),
    L('Grid connection to the site, usually medium voltage.', '園區的電網接入，通常是中壓。'),
    L('~11–33 kV · tens to hundreds of MW per campus', '約 11–33 kV · 每個園區數十到數百 MW'),
    L('Grid capacity is now a main constraint for AI sites.', '電網容量已是 AI 機房的主要限制之一。'),
    ['Utilities', 'Siemens Energy', 'GE Vernova', 'Hitachi Energy']);
  c('xfmr', 'facility', L('Transformer', '變壓器'),
    L('Steps medium voltage down to low voltage for the data hall.', '把中壓降成機房用的低壓。'),
    L('MV → 415 / 480 V · ~98–99% efficient', '中壓 → 415 / 480 V · 效率約 98–99%'),
    L('Long lead times for large transformers.', '大型變壓器交期很長。'),
    ['Hitachi Energy', 'Siemens Energy', 'Schneider Electric', 'Fortune Electric', 'Shihlin Electric']);
  c('ups', 'power', L('UPS + batteries', 'UPS + 電池'),
    L('Rides through outages until generators start, and conditions the power.', '在發電機啟動前撐過停電，並穩定電力品質。'),
    L('~96–99% efficient · minutes of battery · lithium-ion increasingly', '效率約 96–99% · 電池數分鐘 · 越來越多用鋰電'),
    L('AI load steps (whole clusters starting a step) stress UPS and generators.', 'AI 負載瞬變（整個叢集同時開始一個步驟）對 UPS 與發電機是壓力。'),
    ['Vertiv', 'Schneider Electric', 'Eaton', 'Delta', 'ABB'], { calc: 'power' });
  c('bbu', 'power', L('In-rack battery backup (BBU)', '機櫃內電池備援（BBU）'),
    L('Battery shelves in the rack that hold the 54 V bus for short outages.', '機櫃內的電池架，在短暫停電時維持 54 V 匯流排。'),
    L('Seconds to minutes · Li-ion', '數秒到數分鐘 · 鋰電池'),
    L('Battery health and thermal runaway protection need monitoring.', '要監控電池健康度與熱失控保護。'),
    ['Delta', 'Lite-On', 'Panasonic']);

  /** Calculators shown with some components */
  const CALCS = {
    flow: { title: L('Coolant flow for a rack', '機櫃需要多少冷卻液流量'),
      inputs: [{ k: 'kw', label: L('heat to liquid (kW)', '液冷帶走的熱（kW）'), v: 120, min: 1, max: 5000 }, { k: 'dt', label: L('ΔT supply → return (°C)', '供 → 回液溫差（°C）'), v: 10, min: 1, max: 40 }],
      out: (v, tr) => { const lpm = v.kw * 1000 / (4180 * v.dt) * 60 * 1.0; return [[tr('flow (water)', '流量（水）'), `${lpm.toFixed(0)} L/min`], [tr('flow per kW', '每 kW 流量'), `${(lpm / v.kw).toFixed(2)} L/min/kW`], [tr('with PG25 (~10% more)', 'PG25 冷卻液（約多 10%）'), `${(lpm * 1.1).toFixed(0)} L/min`]]; } },
    power: { title: L('Power chain efficiency', '供電路徑效率'),
      inputs: [{ k: 'it', label: L('GPU / IT load (kW)', 'GPU / IT 負載（kW）'), v: 120, min: 1, max: 100000 }, { k: 'ups', label: L('UPS (%)', 'UPS（%）'), v: 97, min: 50, max: 100 }, { k: 'psu', label: L('power shelf (%)', '電源架（%）'), v: 97, min: 50, max: 100 }, { k: 'ibc', label: L('54→12 V (%)', '54→12 V（%）'), v: 97.5, min: 50, max: 100 }, { k: 'vrm', label: L('VRM (%)', 'VRM（%）'), v: 91, min: 50, max: 100 }],
      out: (v, tr) => { const eff = (v.ups / 100) * (v.psu / 100) * (v.ibc / 100) * (v.vrm / 100); const input = v.it / eff; return [[tr('end-to-end efficiency', '端到端效率'), `${(eff * 100).toFixed(1)} %`], [tr('power drawn from the grid', '從電網取用的功率'), `${input.toFixed(1)} kW`], [tr('lost as heat in conversion', '轉換損失（變成熱）'), `${(input - v.it).toFixed(1)} kW`], [tr('busbar current at 54 V', '54 V 匯流排電流'), `${(v.it / (v.ibc / 100) / (v.vrm / 100) * 1000 / 54).toFixed(0)} A`]]; } },
  };

  window.CoreFlowProducts = { C, CATS, CALCS };
})();
