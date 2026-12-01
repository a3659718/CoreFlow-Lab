/*
 * CoreFlow i18n: English / Traditional Chinese (zh-TW).
 * ---------------------------------------------------
 * Loaded first. Exposes window.CoreFlowI18n:
 *   lang            'en' | 'zh'
 *   tr(en, zh)      inline pair helper used by all modules
 *   t(key)          static-HTML dictionary ([data-i18n] attributes)
 *   fault(id)       translated fault texts (falls back to English)
 *   product(id)     translated tier name / short / chip / hints
 *   caption(kind, mode, win), vizTitle(kind), extra(key)
 *   setLang(lang)   persists choice and reloads, keeping tier / OS / interface
 * Code identifiers, protocol mnemonics and code samples stay in English.
 */
'use strict';

window.CoreFlowI18n = (() => {
  const q = new URLSearchParams(location.search);
  let stored = null;
  try { stored = localStorage.getItem('coreflow.lang'); } catch (e) { stored = null; }
  const browserZh = (navigator.language || '').toLowerCase().startsWith('zh');
  const lang = ['en', 'zh'].includes(q.get('lang')) ? q.get('lang') : stored || (browserZh ? 'zh' : 'en');
  const zh = lang === 'zh';
  const tr = (en, zhText) => (zh && zhText != null ? zhText : en);

  /* ---------------- static HTML ---------------- */
  const STATIC_ZH = {
    'brand.sub': 'SoC、介面與作業系統架構實驗室',
    'top.slice': 'v0.1 NVMe 切片',
    'top.la': '邏輯分析儀',
    'top.challenge': '挑戰模式',
    'panel.diagram': '系統方塊圖',
    'hint.diagram': '點任一條匯流排放大檢視 · 滑鼠停在方塊上（手機：點一下）看說明',
    'hint.swipe': '← 左右滑動看完整畫面 →',
    'legend.packet': '資料封包',
    'legend.selected': '目前選取的介面',
    'legend.fault': '故障 / 停滯',
    'legend.inactive': '未使用的路徑',
    'panel.params': '參數',
    'panel.metrics': '即時指標',
    'hint.metrics': '一階排隊模型',
    'btn.pause': '暫停',
    'panel.os': 'OS 驅動堆疊',
    'hint.os': '亮起 = 目前介面會經過的層',
    'panel.faults': '面試故障注入實驗室',
    'hint.faults': '注入故障 → 觀察壞掉 → 選對修法（不是每個修法都對）',
    'btn.resetLab': '重置實驗室',
    'panel.log': '事件紀錄',
    'btn.clear': '清除',
    footer: 'CoreFlow Lab · 數值為教學用一階模型，非規格書數據 · 靜態網站、零外部相依',
  };
  const t = (key, fallback) => (zh && STATIC_ZH[key]) || fallback || key;

  function applyStatic(root = document) {
    document.documentElement.lang = zh ? 'zh-Hant' : 'en';
    if (!zh) return;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = STATIC_ZH[el.dataset.i18n];
      if (v) el.textContent = v;
    });
  }

  function setLang(next) {
    try { localStorage.setItem('coreflow.lang', next); } catch (e) { /* private mode */ }
    const u = new URL(location.href);
    u.searchParams.set('lang', next);
    const CF = window.CoreFlow;
    if (CF && CF.S) {
      u.searchParams.set('tier', CF.S.productId);
      u.searchParams.set('os', CF.S.os);
      if (CF.S.ifaceId) u.searchParams.set('iface', CF.S.ifaceId);
      u.searchParams.delete('fault');
    }
    location.href = u.toString();
  }

  /* ---------------- tiers ---------------- */
  const PRODUCTS_ZH = {
    mcu: {
      name: '工業級 MCU', short: '工業 MCU', chip: 'STM32 · µW–mW',
      hints: (p, s, c, f) => ({
        clockMHz: `系統時脈 · ISR 成本與時脈成反比 · I2C 可跑 ${p.clockMHz >= 64 ? 'Fm+ 1 MHz' : 'Fm 400 kHz'}`,
        packetRateKHz: `經 USB CDC 串流的 ADC frame（全部 ${s.adc.channels} 通道）：${f.fmtSI(p.packetRateKHz * 1000)}/s，上限 ${f.fmtSI(c.adc().fsOut)}/s`,
        queueDepth: 'DMA 半緩衝回呼與 USB bulk IN 之間的 frame FIFO',
      }),
    },
    touch: {
      name: '電容觸控終端', short: '觸控終端', chip: '互電容 · 120/240 Hz',
      hints: (p) => ({
        clockMHz: '觸控控制器 DSP 時脈（濾波、blob 偵測、追蹤）',
        packetRateKHz: `HID 回報率：${(p.packetRateKHz * 1000).toFixed(0)} Hz（0.12 = 120 Hz、0.24 = 240 Hz）`,
        queueDepth: '觸控控制器內的回報 FIFO（主機太慢 → 丟最舊的 frame）',
      }),
    },
    hdd: {
      name: '企業冷儲存 HDD', short: '冷儲存 HDD', chip: 'SATA/SAS · 伺服 · LDPC',
      hints: (p, s, c, f) => ({
        clockMHz: '硬碟 SoC（Cortex-R）時脈：機械硬碟的瓶頸不在這',
        packetRateKHz: `隨機 4 KiB IOPS 需求：${f.fmtSI(p.packetRateKHz * 1000)}`,
        queueDepth: '主機佇列深度（SATA NCQ 最多 32 個 tag，SAS 更多）',
      }),
    },
    ssd: {
      name: 'NVMe SSD / FPGA 擷取卡', short: 'NVMe SSD / FPGA', chip: 'PCIe Gen4/5 · ONFI',
      hints: (p, s, c, f) => ({
        clockMHz: '控制器核心時脈（FTL / DMA 引擎吞吐）',
        packetRateKHz: `需求負載：${f.fmtSI(p.packetRateKHz * 1000)} IOPS × 4 KiB = ${f.fmtRate(p.packetRateKHz * 1000 * 4096)}`,
        queueDepth: '每個 NVMe SQ 的未完成指令數',
      }),
    },
    edge: {
      name: '多鏡頭 Edge AI', short: 'Edge AI / 自駕', chip: '4× CSI-2 · NPU · CAN-FD',
      hints: (p, s, c, f) => {
        const e = c.edge(s, p);
        return {
          clockMHz: 'ISP 像素時脈（每時脈 2 像素）',
          packetRateKHz: `每台鏡頭的 CSI-2 行封包：${f.fmtSI(e.lineRate)}/s ≈ ${e.fps.toFixed(1)} fps（1920×1536 RAW12）`,
          queueDepth: '每台鏡頭的 dma-buf 緩衝池深度（同時在途的 V4L2 buffer）',
        };
      },
    },
    ai: {
      name: '雲端 AI 伺服器叢集', short: 'AI 叢集', chip: '8× GPU · RDMA · CPO · MW',
      hints: (p, s, c, f) => ({
        clockMHz: 'NIC / DPU 封包引擎時脈',
        packetRateKHz: `${f.fmtSI(p.packetRateKHz * 1000)} 則 RDMA 訊息/s × 64 KiB = ${f.fmtRate(p.packetRateKHz * 1000 * 65536)}`,
        queueDepth: '每個 QP 的未完成 work request（send queue 深度）',
      }),
    },
  };
  const product = (id) => (zh ? PRODUCTS_ZH[id] : null);

  /* ---------------- faults (fixes listed in the same order as js/products.js) ---------------- */
  const F = (name, title, symptom, fixes, osNote) => ({ name, title, symptom, fixes, osNote });
  const FAULTS_ZH = {
    adcSettling: F('ADC 建立時間不足', '高阻抗感測器 → ADC 建立誤差',
      '10 kΩ 的熱電偶放大器直接推 SAR 輸入。取樣時間 400 ns，但 40 pF 取樣電容的 τ ≈ 416 ns，電容來不及充好：每個通道都讀到上一個通道的殘值（串擾），ENOB 大幅下降。',
      [['開 16× 過取樣', '過取樣只能平均「隨機」雜訊（每 4× 加 6 dB），建立誤差是跟訊號相關的「確定性」誤差：同一個錯值平均 16 次還是錯。'],
        ['加運放緩衝 + RC kickback 濾波', '低輸出阻抗的驅動器（加一個小 RC 提供 kickback 電荷）把 τ 降到約 18 ns，t_ACQ 內就能收斂到 ½ LSB 以內。另一種做法是把 t_ACQ 拉長到 ≥ (N+1)·ln2·τ，代價是吞吐下降。']]),
    spiOverrun: F('SPI Overrun（沒用 DMA）', '關掉 GPDMA → SPI Overrun',
      'ADC 樣本由 CPU 在每筆 RXNE 中斷裡搬；數百 kSPS 時 ISR 跟不上 → OVR 旗標、樣本遺失、CPU 接近 100%。',
      [['提高 SPI 時脈', 'SCK 更快只會讓樣本來得更快。瓶頸是「每個樣本一次中斷」的開銷，不是線速。'],
        ['開啟 GPDMA 環形雙緩衝', 'GPDMA 把樣本搬進 ping-pong 緩衝區；CPU 只處理 Half-Transfer / Transfer-Complete 中斷（每 512 個樣本 2 次）。']]),
    eepromPage: F('EEPROM 頁回捲', '80 B 跨頁寫入 EEPROM',
      '校正資料（80 bytes）用「一次」I2C 交易寫到 24LC256 的 0x0030。這顆是 64-byte 分頁：內部位址計數器會回捲到頁首，默默覆蓋 0x0000–0x002F。',
      [['I2C 提高到 1 MHz Fm+', '匯流排速度改變不了頁緩衝架構（而且 24LC256 只標 400 kHz），資料照樣回捲。'],
        ['依頁邊界分段 + ACK polling', '每段寫入都不要跨 64-byte 邊界；每次 STOP 後持續送 START + 0xA0 探詢，直到它再回 ACK（內部寫入週期 t_WR ≤ 5 ms）才送下一段。']]),
    i2cLockup: F('I2C 匯流排鎖死', '注入 I2C 匯流排鎖死',
      'MCU 在讀取到一半時重置，而 TMP117 正把 SDA 拉低：SDA 一直卡在低電位，Master 看到 BUS BUSY，每一筆傳輸都逾時。',
      [['軟重置 I2C 周邊（PE 0→1）', '重置 MCU 這端的控制器沒用：是「Slave」把 SDA 拉住，它的移位暫存器還在等更多 SCL 邊緣。'],
        ['送出 9 個時脈恢復脈衝', '把 SCL 切成 GPIO，最多打 9 個脈衝讓 Slave 把那個 byte 移完並放開 SDA，再產生 STOP（I2C 規格 UM10204 §3.1.16）。']]),
    chargerNoise: F('充電器共模雜訊', '插上有雜訊的充電器',
      '便宜的 USB 充電器在約 150 kHz 注入共模雜訊，剛好落在固定的 Tx 驅動頻率。ΔC frame 沿 Rx 線出現條紋，追蹤器回報鬼點。',
      [['觸控門檻提高 3 倍', '鬼點消失了，但輕觸、戴手套、觸控筆懸停也一起消失：用靈敏度換雜訊，根因還在。'],
        ['開啟 Tx 頻率跳頻', '控制器定期做 Tx 關閉的「聆聽」frame，評分每個候選頻段的雜訊並跳到最安靜的頻段；搭配窄頻解調器即可排除充電器雜訊。']]),
    palmOff: F('防掌誤觸被關閉', '關閉防掌誤觸',
      '放在螢幕上的手掌形成一大塊 blob；沒有分類時追蹤器把它切成好幾個觸點，OS 看到亂點與亂縮放。',
      [['回報率降到 60 Hz', '回報少一點，只是把同樣的假觸點比較少送出去（延遲還變大）。'],
        ['開啟防掌誤觸（面積 + 形狀）', '節點數 / 長軸超過手指模型的 blob 判定為手掌，以 Confidence = 0（HID Digitizer usage）回報，OS 就會忽略。']]),
    touchIntStorm: F('INT# 中斷風暴', '觸發 INT# 中斷風暴',
      '主機 GPIO 設成 level 觸發，驅動在 ISR 裡沒讀報告就返回，INT# 永遠不會放開：主機一直重入 ISR（livelock）。',
      [['提高 GPIO 中斷優先權', '優先權更高只會讓風暴搶占更多工作；INT# 仍然沒被清掉。'],
        ['在 threaded IRQ 讀報告（IRQF_ONESHOT）', 'top half 先遮蔽這條線，在 threaded handler 透過 I2C/SPI 讀 HID 報告（讀取會清掉 INT#），再解除遮蔽：這正是 IRQF_ONESHOT / KMDF passive-level 中斷在做的事。']],
      { windows: '⚠ level 觸發的 GPIO 沒被清除：ISR 在 DIRQL 一直重入，DPC 餓死（有 DPC_WATCHDOG_VIOLATION 風險）。', linux: '⚠ level IRQ 沒被清除：核心可能直接停用它（"irq N: nobody cared"）；請用 IRQF_ONESHOT + threaded handler。' }),
    touchBusSlow: F('I2C 卡在 100 kHz', '上拉太弱 → I2C 100 kHz',
      '100 pF 匯流排配 10 kΩ 上拉，t_r ≈ 850 ns，韌體只好退回 Standard-mode 100 kHz。一個 64-byte HID 報告要約 6 ms：240 Hz 塞不下，延遲與掉 frame 暴增。',
      [['回報率提高到 360 Hz', '匯流排已經滿了，報告越多積壓越大。'],
        ['加強上拉 → Fm+ 1 MHz（或改 HID-over-SPI）', 'Fm+ 要求 t_r ≤ 120 ns：R_p ≈ t_r / (0.8473·C_b) ≈ 1.4 kΩ（100 pF）。若要 240 Hz 以上還有觸控筆資料，改用 HID-over-SPI 直接解除瓶頸。']]),
    hddNcqOff: F('NCQ 被關閉', '關閉 NCQ（FIFO 尋軌）',
      '硬碟嚴格依到達順序處理隨機請求：磁頭在盤面上來回跑，每個 I/O 平均還要等半圈。',
      [['提高硬碟 SoC 時脈', 'HDD 受機械限制（尋軌 + 旋轉延遲），SoC 再快也沒差。'],
        ['開啟 NCQ（RPO 重排）', 'Native Command Queuing（READ/WRITE FPDMA QUEUED，32 個 tag）讓韌體依旋轉位置重排：存取時間最短的先做。']]),
    servoPid: F('伺服 PID 參數錯誤', '把伺服 PID 調壞',
      '韌體更新把 Kp 調高、Kd 調低：VCM 尋軌超調約 50% 並振盪。位置誤差一直超出寫入禁止視窗，寫入被延到下一圈重試。',
      [['提高主軸轉速', '主軸轉速不改變致動器迴路動態：磁頭振盪時間一樣長，只是下面經過更多 sector。'],
        ['重調 PID：Kp 40 · Ki 4 · Kd 11（ζ ≈ 0.85）', '對 x″ = u 的 PD 控制，ω_n = √Kp、ζ = Kd / (2√Kp)。把阻尼調回 0.7–0.9，超調 < 5%、在寫入視窗內穩定；實際硬碟還會加 notch filter 抑制機械臂共振，並在接近目標時切換到 track-follow 控制器。']]),
    rotVib: F('旋轉振動', '鄰近硬碟震動機殼',
      'JBOD 裡 60 顆硬碟同時尋軌：旋轉振動讓機殼晃動，位置誤差訊號（PES）超出 off-track 門檻，吞吐掉 50% 以上。',
      [['關閉硬碟寫入快取', '寫入快取只改變資料何時寫到媒體，不影響磁頭能不能待在軌上。'],
        ['開啟 RV 加速度計前饋', '企業級硬碟有 RV 感測器；伺服韌體把量到的角加速度前饋到 VCM 電流，在變成 PES 之前就抵消擾動。']]),
    ldpcFail: F('LDPC 解碼失敗', '弱磁頭 → LDPC 失敗',
      '劣化的磁頭讓讀回 SNR 降 4 dB。硬判決 LDPC 在很多 sector 上達到迭代上限；每次失敗多花一圈，最後變成 pending / 重新配置的 sector。',
      [['NCQ 深度加到 256', '排更多指令只是在等同樣失敗的讀取。'],
        ['軟判決 LDPC + read-retry 門檻', '把 LLR（多個讀取門檻得到的軟資訊）送進 min-sum 解碼器，可修正的原始 BER 提高好幾倍；read-retry 在放棄並重新配置 sector 前會移動偵測門檻再讀。']]),
    ssdIrqStorm: F('NVMe 中斷風暴', '觸發中斷風暴',
      'QD256、2M IOPS，而且每個完成都發一次 MSI-X：每秒數百萬次 ISR + DPC / bottom half，CPU 全耗在中斷上下文。',
      [['佇列深度加到 1024', '未完成指令越多，每秒完成數越多，中斷也越多；延遲也變大（Little\'s law）。'],
        ['切換到 Hybrid Polling', '先睡約平均完成時間的一半，再輪詢 CQ phase bit：中斷少約 90%，延遲比純中斷低，CPU 消耗遠低於純輪詢。']],
      { windows: '⚠ 中斷風暴：每個完成都跑 ISR + DPC。用 NVMe interrupt coalescing / 每核心 MSI-X 緩解。', linux: '⚠ 中斷風暴：每個完成都進 hardirq。用 poll_queues + io_uring (HYBRID_)IOPOLL 緩解。' }),
    nandGcFull: F('NAND 90% 滿 · GC 抖動', '模擬 NAND 90% 滿的 GC',
      '沒有 TRIM 就把碟寫到 90%：每個 GC victim 仍有約 90% 有效頁，每次主機寫入都拖著好幾頁搬移（WAF ↑），前景 GC 卡住主機 I/O。',
      [['加大佇列深度', '佇列更深只是讓更多寫入排在 GC 後面；尾端延遲更糟。'],
        ['開啟磨損平均 + 背景 GC + TRIM', '主機 TRIM/Deallocate 釋放失效 LBA，victim 大多是無效頁；背景 GC 在閒置時回收區塊；動態 + 靜態磨損平均讓抹除次數平均。']]),
    pcieDowntrain: F('PCIe 連結降速', '通道不良 → Gen3 x1',
      '不良的 riser 讓 Gen4 equalization 失敗：LTSSM 退回 Gen3，而且只有 lane 0 訓練成功。碟還能用，但上限約 1 GB/s（~240k IOPS）。lspci：「LnkSta: Speed 8GT/s (downgraded), Width x1 (downgraded)」。',
      [['增加 NVMe 佇列數', '佇列是主機端軟體結構；實體連結仍然只有 1 lane、8 GT/s。'],
        ['重插 / 更換 riser + 重新訓練連結', '先修通道（插入損耗 / 串音），再重新訓練：LTSSM 走 Recovery.Equalization phase 0–3 調整 TX preset 與 RX CTLE/DFE，回到 Gen4 x4（Linux：setpci 設 Link Control 的 Retrain Link，或 remove/rescan）。']]),
    fpgaRingOverflow: F('C2H 描述符環溢位', 'FPGA 擷取環溢位',
      'FPGA 以 2 GB/s 串流到只有 32 個描述符的 C2H 環，且每個描述符一次 MSI。只要排程抖動 > 1 ms，硬體 head 就會追過驅動的 tail：描述符被覆蓋、frame 遺失。',
      [['改用 4 KiB 描述符（原本 64 KiB）', '每秒描述符多 16 倍反而更糟：中斷更多、環能涵蓋的時間更短。'],
        ['環加到 1024 + 每 32 筆合併中斷', '環的大小要能涵蓋最差消費延遲（格數 ≥ 速率 × 抖動），並合併中斷（每 N 個描述符或用計時器發一次 MSI）。硬即時擷取可改用綁核的輪詢執行緒（isolcpus）消除抖動。']]),
    csiCrc: F('CSI-2 CRC 錯誤（lane skew）', '長 FPC 排線 → lane skew',
      '較長的 FPC 在 2.0 Gbps/lane 下造成 lane 之間的時間偏移。VC2 的長封包 payload CRC 錯誤；ISP 丟掉整個 frame，鏡頭 2 實際只剩幾 fps。',
      [['ISP 時脈提高到 1.2 GHz', '資料在線上就壞了，ISP 處理再快也修不了 CRC。'],
        ['執行 D-PHY deskew 校正', 'D-PHY v1.2+ 在連結啟動時送 deskew burst（已知的 0101 圖樣），接收端對齊每條 lane 的取樣時脈相位。若餘裕仍不足，降低 lane 速率或縮短通道。']]),
    zeroCopyOff: F('ISP 與 NPU 之間 memcpy', '破壞零拷貝（memcpy frame）',
      '感知程式把每個 ISP 輸出 frame 複製到另一個 NPU 緩衝區：LPDDR5X 流量加倍、Cortex-A 核心忙著 memcpy，端到端延遲多一個 frame。',
      [['多開幾個 memcpy 執行緒', '平行複製撞到同一面 DRAM 頻寬牆，還搶走 ISP 和 NPU 的頻寬。'],
        ['用 dma-buf 共享（EXPBUF → import fd）', 'V4L2 把每個擷取緩衝區匯出成 dma-buf fd（VIDIOC_EXPBUF / V4L2_MEMORY_DMABUF），NPU/GPU 驅動 import 同一批實體頁面，以 dma-fence 同步而不是複製。']]),
    nocStarve: F('NoC 餓死 ISP', 'NPU 突發流量餓死 ISP',
      '大型 DNN 層發出很長的讀取 burst；在 best-effort 仲裁下 ISP 的寫入 FIFO 溢位（即時流量排在大量流量後面），frame 被丟棄。',
      [['加深 ISP line buffer', '緩衝大一點只是晚幾行才溢位；持續競爭下照樣溢位。'],
        ['設定 NoC QoS：ISP 即時等級 + NPU 頻寬限制', '給 ISP master 較高的 QoS 優先權 / urgency 訊號，並用頻寬調節器限制 NPU，讓等時性的鏡頭流量永遠趕得上 deadline。']]),
    canBusOff: F('CAN-FD Bus-Off', '拔掉 CAN 終端電阻',
      '少了一顆 120 Ω 終端：反射破壞 2 Mbit/s 的快速資料段，每個 frame 都以錯誤訊框結束，TEC 每次 +8 直到 > 255，控制器進入 BUS-OFF：物件清單送不到車輛。',
      [['資料段提高到 5 Mbit/s', '位元更短，更受不了反射與振鈴。'],
        ['補 120 Ω 終端 + bus-off 恢復', '兩端都要終端（2 × 120 Ω ≈ CAN_H/CAN_L 間 60 Ω）。Bus-off 恢復需要觀察到 128 次 11 個隱性位元；Linux：ip link set can0 type can restart-ms 100。']]),
    gpuDirectOff: F('GPUDirect 失效', '破壞 GPUDirect（主機繞道）',
      '沒載 peer-memory 模組 / ACS 強迫 P2P 往上繞：每次 RDMA 傳送都要經主機 DRAM 中轉，多 2 次複製、受 CPU memcpy 限制，延遲約 6 倍。',
      [['增加 CPU memcpy 執行緒', '更多執行緒撞到同一面主機 DRAM 頻寬牆，還燒掉更多核心；多出來的複製讓延遲仍然很高。'],
        ['啟用 GPUDirect RDMA（peer memory）', '把 GPU 記憶體註冊給 NIC（nvidia-peermem / dma-buf），NIC 經 PCIe P2P 直接 DMA 讀 GPU BAR：零拷貝、繞過 CPU。']]),
    cpoEye: F('PAM4 眼圖閉合', 'CPO 雷射劣化（眼圖閉合）',
      '雷射老化 + 溫漂壓縮了 PAM4 的四個位準；眼圖閉合，pre-FEC BER 超過 KP4 門檻（2.4e-4），連結因 CRC 錯誤反覆斷線。',
      [['把雷射偏壓電流開到最大', '偏壓加大提升平均功率，但消光比與 RIN 變差，還加速雷射老化。眼圖更吵，沒有更開。'],
        ['SerDes 重新訓練 + RS(544,514) FEC', '重新訓練會重調 CTLE/DFE/FFE tap 與 PAM4 判定門檻；KP4 RS-FEC 把殘餘的 pre-FEC 錯誤修到 < 1e-15。']]),
    bmcThermal: F('BMC 過熱警報', 'BMC SMBus 過熱警報',
      '一顆風扇故障：BMC 透過 SMBus 讀到的 GPU 溫度超過 85 °C，ALERT# 拉起，GPU 在 88 °C 硬體降頻（吞吐 −45%）。',
      [['在 BMC 遮蔽 SMBALERT#', '遮蔽警報只是把症狀藏起來；GPU 繼續升溫直到硬體降頻或過熱關機。'],
        ['風扇曲線拉高 + GPU 功耗上限', 'BMC 提高其他風扇的 PWM，並設定功耗上限（例如透過 Redfish / NVML），在換風扇前讓接面溫度低於降頻點。']]),
    gpuUncoalesced: F('GPU 記憶體存取未合併', 'stride 存取 → 未合併記憶體存取',
      'kernel 以 AoS 結構、stride = 32 個元素讀取：一個 warp 的 32 個執行緒散落在 32 個不同的 32-byte sector，每個 warp 要 32 次記憶體交易，HBM 有效頻寬只剩約 1/8。',
      [['每個 block 加到 1024 個執行緒', '執行緒變多只會發出更多未合併的請求；每次交易搬的有用資料比例不變。'],
        ['改成 SoA / 連續存取（coalesced）', '讓相鄰執行緒讀相鄰位址（Structure of Arrays、或先搬進 shared memory 再轉置），一個 warp 4 個 sector 就搬完 128 bytes，有效頻寬回到接近峰值。']]),
    gpuOccupancy: F('GPU 佔用率過低', '每執行緒 255 個暫存器 → 低佔用率',
      '編譯器替 kernel 配了 255 個暫存器/執行緒：一個 SM 的 64K 暫存器只放得下 8 個 warp（佔用率 12.5%），沒有足夠的 warp 隱藏 HBM 延遲，SM 大多時間在等記憶體。',
      [['每個 block 多配 shared memory', 'shared memory 用更多只會讓每個 SM 放得下的 block 更少，佔用率更低。'],
        ['__launch_bounds__ / -maxrregcount 限制暫存器', '把暫存器壓到 64 個/執行緒，同一個 SM 能放 32 個 warp（50%）；配合 ILP，足以隱藏記憶體延遲。要用 Nsight Compute 確認沒有大量 register spill 到 local memory。']]),
  };
  const fault = (id) => (zh ? FAULTS_ZH[id] : null);

  /* ---------------- visualizer titles & captions ---------------- */
  const VIZ_ZH = {
    i2c: 'I2C / SMBus 時序', spi: 'SPI 時序', clock: '時脈樹', bus: '匯流排交易', pcie: 'PCIe DMA · NVMe 佇列', rdma: 'RDMA · CPO 光學',
    adc: 'SAR ADC · 取樣 · Nyquist', touch: '互電容矩陣 · DSP', servo: 'HDD 伺服 · PID 尋軌', ldpc: '讀取通道 · LDPC',
    ncq: 'NCQ · 旋轉位置排序', onfi: 'ONFI NAND 匯流排', dmaring: 'FPGA C2H DMA 描述符環', csi2: 'MIPI CSI-2 · 虛擬通道',
    dmabuf: 'dma-buf 零拷貝 · LPDDR5X', canfd: 'CAN FD · 位元率切換', gpu: 'GPU SM · 記憶體階層 · 佔用率',
  };
  const vizTitle = (kind) => (zh ? VIZ_ZH[kind] : null);

  const CAP_ZH = {
    'i2c.smbus': (w) => `BMC 對 GPU 溫度感測器（0x4C）做 SMBus「Read Byte」。超過 85 °C 時 ALERT#（紅線）拉起。${w ? '主機透過 BMC 的 IPMI（ipmidrv.sys）/ Redfish 事件得知。' : 'OpenBMC 在 Device Tree 描述這些匯流排；主機透過 ipmi_si 或 Redfish 讀感測器。'}`,
    'i2c.sensor': (w) => `同一條 I2C 上兩個裝置：TMP117 讀溫度（S · 0x48 W · 指標 0x00 · Sr · 0x48 R · MSB · LSB · NACK · P，7.8125 m°C/LSB），以及 24LC256 EEPROM 寫入（S · 0xA0 · 位址高/低 · 資料… · P，接著在內部寫入週期 t_WR 期間做 ACK polling）。${w ? 'Windows：I2C 控制器上的 SpbCx client 驅動（KMDF）。' : 'Linux：hwmon tmp117 + at24/nvmem 驅動。'}`,
    'i2c.touch': (w) => `邏輯分析儀視圖：最新位元從右邊進來。觸控控制器拉低 INT# → 主機做 S · 位址 W · 暫存器 · Sr · 位址 R · 報告位元組 · P。${w ? 'Windows：hidi2c.sys（ACPI PNP0C50）+ PASSIVE_LEVEL 的 GPIO 中斷。' : 'Linux：i2c-hid + threaded IRQ（IRQF_ONESHOT）→ hid-multitouch → evdev。'}`,
    'spi.hid': (w) => `HID-over-SPI：INT# 拉起，主機送出讀取指令，控制器以 10 MHz 回傳輸入報告標頭 + 64-byte 多點觸控報告。${w ? 'Windows 11：hidspicx.sys。' : 'Linux：廠商的 spi-hid 驅動。'}`,
    'spi.adc': (w) => `SPI mode 0、兩顆 CS：8 通道 16-bit SAR ADC 在 MOSI 收到下一個通道的設定字，MISO 回傳的是「兩個 frame 之前」啟動的轉換結果（管線化）；每第 8 個 frame 對 CS_DAC# 做一次 24-bit DAC 寫入。${w ? 'Windows（若在 SoC 上）：SpbCx client 驅動。' : 'Linux：spi-core + IIO triggered buffer。'}`,
    clock: () => 'PLL 推導出的各級時脈。所有介面時序（I2C SCL、SPI SCK、ISR 成本）都由這些分頻決定：改「時脈頻率」欄位就能看到變化。',
    bus: () => '交易層級的時間軸（非位元精確），用來說明「誰在用匯流排、什麼時候」。',
    pcie: (w) => `NVMe 指令在 PCIe 上的 TLP 生命週期：SQE 寫到主機記憶體 → Tail Doorbell（MWr）→ 控制器 MRd/CplD → DMA 資料 → CQE → MSI-X 或輪詢 → Head Doorbell。${w ? 'Windows：Storport ISR → DPC；沒有 hybrid-poll 選項，改用 NVMe interrupt coalescing。' : 'Linux：blk-mq 硬體佇列 ↔ NVMe SQ/CQ；io_uring IOPOLL / HYBRID_IOPOLL 可跳過 MSI-X。'}`,
    rdma: (w) => `左：RDMA 資料路徑（GPUDirect 讓 NIC 直接 DMA GPU 記憶體；繞道則吃 CPU 與主機 DRAM 頻寬）。右：電訊號 PAM4（4 個位準、Gray code）在共封裝光學裡轉成光強度，以及接收端眼圖。${w ? 'Windows：NetworkDirect / NDKPI。' : 'Linux：libibverbs kernel bypass + nvidia-peermem。'}`,
    adc: (w) => `SAR ADC 內部：逐次逼近轉換（左）、取樣保持電容建立時間 vs 來源阻抗（中）、每通道取樣與 Nyquist/混疊與 ENOB（右）。建立誤差是來自上一通道的確定性串擾，過取樣消不掉。${w ? 'Windows：ADC 資料經 usbser.sys（CDC-ACM）到 PC。' : 'Linux：同一顆 ADC 若接在 SoC 上會是 IIO 裝置 + triggered buffer。'}`,
    touch: (w) => `依序驅動每條 Tx 線，每條 Rx 線積分耦合電荷；手指會帶走互電容，所以 ΔC 在手指下方出現峰值。DSP 做 baseline 扣除、濾波、門檻、blob 分類（手指/手掌/鬼點）與 ID 追蹤後送出 HID 報告。${w ? 'Windows Precision Touch 要求用 Confidence usage 標記手掌。' : 'Linux：hid-multitouch 把 Confidence 對應到 MT_TOOL_PALM，libinput 就會忽略。'}`,
    servo: (w) => `VCM 近似雙積分器（電流 → 加速度）。PID 增益決定自然頻率（√Kp）與阻尼（Kd / 2√Kp）：阻尼不足會超調與振盪，磁頭停在寫入視窗外，寫入要等下一圈重試。${w ? '主機端：storahci / SAS miniport 只會看到完成變慢。' : '主機端：libata / sd 只會看到完成變慢，SMART seek error 計數上升。'}`,
    ldpc: (w) => `磁頭讀回的類比訊號經等化成 partial-response 目標後取樣；偵測器輸出每個位元的 LLR，迭代 LDPC 解碼器把 syndrome 驅到 0。原始 BER 超過解碼門檻時 sector 失敗，韌體在下一圈移動門檻重讀。${w ? '主機可見症狀：事件記錄「disk … has a bad block」/ SMART pending sector。' : '主機可見症狀：dmesg「Unrecovered read error」與 SMART Current_Pending_Sector。'}`,
    ncq: (w) => `NCQ 讓硬碟依旋轉位置挑下一個 tag。${w ? 'Windows：storahci 每個 port 有 32 個 command slot，Storport 會盡量塞滿。' : 'Linux：/sys/block/sdX/device/queue_depth 決定 libata 同時送幾個 tag。'}`,
    onfi: () => 'ONFI 指令協定（單一通道）：指令週期以 CLE + WE# 鎖存、位址週期以 ALE + WE#、資料輸出由 RE# 打出（DDR 模式用 DQS），die 忙碌時 R/B# 為低（tR / tPROG / tBERS）。Status Read 70h 確認成功與否。這些都在 SSD 韌體內，OS 只看到 NVMe。',
    dmaring: (w) => `卡到主機的串流：FPGA 的 DMA 引擎填入描述符環所指的緩衝區並推進 head；驅動消費後推進 tail。消費端只要延遲超過（環大小 ÷ 描述符速率），硬體就會追過 tail、資料遺失。${w ? 'Windows：KMDF common buffer 放描述符環 + WdfInterrupt 與 DPC，或高優先權輪詢執行緒。' : 'Linux：dma_alloc_coherent() 描述符環、MSI-X + NAPI 式中斷調節，或綁核輪詢執行緒（isolcpus）。'}`,
    csi2: (w) => `四台鏡頭共用一條 4-lane CSI-2：deserializer 替每台鏡頭的封包標上虛擬通道（VC0–VC3）。frame 以 FS/FE 短封包包住；每一行是一個長封包（標頭 + RAW12 payload + CRC），逐 byte 分散到各 data lane。${w ? 'Windows：每個虛擬通道對應 camera driver 的一個 KS/AVStream pin。' : 'Linux：media-ctl 把每個 VC 路由到自己的 video node（V4L2 streams / routing API）。'}`,
    dmabuf: (w) => `鏡頭緩衝區在 dma-buf heap 裡；ISP 寫完發 fence 訊號，NPU 讀的是「同一批」實體頁面。memcpy 路徑讓 DRAM 流量加倍又吃 CPU。${w ? 'Windows 對應：Frame Server 給出 D3D 共享 texture，DirectML 可直接綁定。' : 'Linux：V4L2_MEMORY_DMABUF / VIDIOC_EXPBUF + DRM PRIME import，以 dma_fence 同步。'}`,
    canfd: (w) => `CAN FD frame：仲裁段（ID、控制位元）以 500 kbit/s 傳送讓所有節點能仲裁；BRS 之後資料段（16-byte payload、CRC-17）切到 2 Mbit/s，ACK/EOF 再回到標稱速率。粉紅色 = 填充位元。少了終端電阻會讓快速段振鈴 → 錯誤訊框 → TEC 上升 → bus-off。${w ? 'Windows 沒有內建 CAN 堆疊，轉接器附廠商驅動/API。' : 'Linux：SocketCAN（ip link … fd on dbitrate 2000000 restart-ms 100）。'}`,
    gpu: (w) => `GPU 內部：每個 SM 有 4 個處理分區（warp scheduler、暫存器檔、FP32/INT32 單元、Tensor Core），共用 L1/shared memory；warp = 32 個執行緒以 SIMT 方式執行。左邊看 warp 排程與停頓、中間看記憶體階層與合併存取、右邊看佔用率與 roofline。${w ? 'Windows：CUDA 驅動在 TCC/WDDM 模式下提交 push buffer。' : 'Linux：nvidia.ko + CUDA driver API；Nsight Compute 量 occupancy、sector/request、stall reason。'}`,
  };
  const caption = (kind, mode, win) => {
    if (!zh) return null;
    const f = CAP_ZH[mode ? `${kind}.${mode}` : kind] || CAP_ZH[kind];
    return f ? f(win) : null;
  };

  /* ---------------- metric extras keys ---------------- */
  const EXTRAS_ZH = {
    'ADC throughput': 'ADC 吞吐', 'ADC settling error': 'ADC 建立誤差', 'ENOB / SINAD': 'ENOB / SINAD', Nyquist: 'Nyquist',
    'I2C (TMP117 + EEPROM)': 'I2C（TMP117 + EEPROM）', 'ADC→USB stream drops': 'ADC→USB 串流掉包',
    'Host bus': '主機匯流排', 'Report transfer': '報告傳輸', 'Scan + DSP': '掃描 + DSP', 'Ghost touches': '鬼點', 'Palm rejection': '防掌誤觸', 'Tx frequency': 'Tx 頻率',
    NCQ: 'NCQ', 'Servo ζ / overshoot': '伺服 ζ / 超調', 'Off-track write inhibit': '偏軌寫入禁止', 'RV disturbance': '旋轉振動', 'Raw BER / LDPC': '原始 BER / LDPC', 'Avg access (sim)': '平均存取（模擬）',
    'PCIe link': 'PCIe 連結', Completion: '完成方式', 'Write amplification': '寫入放大', 'NAND valid / free blk': 'NAND 有效 / 空閒區塊', 'Erase min/max · WL': '抹除次數 min/max · 磨損平均', 'FPGA C2H ring': 'FPGA C2H 環',
    'CSI-2 4-lane D-PHY': 'CSI-2 4-lane D-PHY', 'Packet CRC errors': '封包 CRC 錯誤', 'Frame drops': '掉 frame', 'LPDDR5X traffic': 'LPDDR5X 流量', 'NoC QoS (ISP real-time)': 'NoC QoS（ISP 即時）', 'CAN-FD': 'CAN-FD',
    'Data path': '資料路徑', 'Pre-FEC BER': 'Pre-FEC BER', 'Post-FEC BER': 'Post-FEC BER', 'GPU temp (SMBus)': 'GPU 溫度（SMBus）', 'CXL memory pooling': 'CXL 記憶體池化',
    'GPU occupancy': 'GPU 佔用率', 'Memory coalescing': '記憶體合併存取',
  };
  const extra = (key) => (zh && EXTRAS_ZH[key]) || key;

  // Apply static strings and wire the language button as early as possible.
  document.addEventListener('DOMContentLoaded', () => {
    applyStatic();
    const b = document.getElementById('langBtn');
    if (b) {
      b.textContent = zh ? 'EN' : '中文';
      b.title = zh ? 'Switch to English' : '切換成中文';
      b.addEventListener('click', () => setLang(zh ? 'en' : 'zh'));
    }
  });

  return { lang, zh, tr, t, applyStatic, setLang, product, fault, vizTitle, caption, extra };
})();
