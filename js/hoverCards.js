/* =====================================================================
 * CoreFlow Lab: richer hover cards for the block diagram
 * ---------------------------------------------------------------------
 * glossary.js shows the title + explanation; this module adds, for every
 * block (node.*) and bus (link.*):
 *   📏 key numbers · 🔧 common problems / how to debug
 *   ⚡ faults in the lab that involve it (with live status)
 *   📖 spec chapter to open (buses) · 📐 matching architecture diagram
 * Numbers are typical values for teaching, not datasheet limits.
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  const GL = window.CoreFlowGlossary;
  if (!CF || !GL) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e, zh: false, fault: () => null };
  const tr = I18N.tr;
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
  const MORE = {};
  /** M(key, [numbers en, zh], [debug en, zh]) */
  const M = (key, n, d) => { MORE[key] = { n, d }; };

  /* ---------------- Lv.1 industrial MCU ---------------- */
  M('node.mcu.afe', ['Source impedance 1–10 kΩ; anti-alias corner ≈ fs/2.5; Vref drift ~3 ppm/°C', '訊號源阻抗 1–10 kΩ；抗混疊轉折約 fs/2.5；Vref 漂移約 3 ppm/°C'], ['Crosstalk between channels = the ADC samples before the cap settles: buffer with an op-amp or lengthen t_ACQ', '通道串擾 = 取樣電容還沒建立完成就轉換：加運放緩衝或拉長 t_ACQ']);
  M('node.mcu.pwr', ['HSE 8–25 MHz · PLL to 160–250 MHz · LDO noise matters for ADC ENOB', 'HSE 8–25 MHz · PLL 倍頻到 160–250 MHz · LDO 雜訊會影響 ADC ENOB'], ['Wrong PLL or prescaler config shifts every baud rate and timer: check RCC registers and MCO output on a scope', 'PLL 或除頻設錯，所有鮑率與計時器都會偏：檢查 RCC 暫存器，並用示波器量 MCO 輸出']);
  M('node.mcu.adc', ['16-bit, 1 MSPS, 8 ch · SPI frame 32 bits · result latency 2 frames', '16-bit、1 MSPS、8 通道 · SPI 訊框 32 bits · 結果延遲 2 個訊框'], ['Data off by one channel = forgot the pipeline delay; shifted bits = wrong SPI mode', '資料錯一個通道 = 忘了管線延遲；位元錯位 = SPI 模式不對']);
  M('node.mcu.i2cdev', ['TMP117 ±0.1 °C · EEPROM 64-B page, t_WR ≈ 5 ms, 1 M cycles', 'TMP117 ±0.1 °C · EEPROM 64 bytes 分頁、t_WR 約 5 ms、壽命 100 萬次'], ['Writes crossing a page wrap around; NAK right after a write = still busy, use ACK polling', '跨頁寫入會回捲覆蓋；寫完馬上 NAK = 還在忙，用 ACK polling']);
  M('node.mcu.mcu', ['Cortex-M33 @160 MHz · IRQ latency 12 cycles · SRAM 640 KB · no MMU', 'Cortex-M33 @160 MHz · 中斷延遲 12 週期 · SRAM 640 KB · 沒有 MMU'], ['HardFault: read CFSR / HFSR / MMFAR / BFAR and the stacked PC; check stack high-water marks', 'HardFault：讀 CFSR / HFSR / MMFAR / BFAR 與堆疊中的 PC；檢查堆疊 high-water mark']);
  M('node.mcu.dma', ['8–16 channels · circular + half / full IRQ · AHB burst 4–16 beats', '8–16 通道 · 環形 + 半滿 / 全滿中斷 · AHB burst 4–16 beats'], ['Overrun when the CPU processes the half-buffer too slowly; D-cache MCUs need clean / invalidate', 'CPU 處理半緩衝太慢就會 overrun；有 D-cache 的 MCU 要做 clean / invalidate']);
  M('node.mcu.usb', ['HS 480 Mbit/s · bulk 512 B per packet · up to 13 packets per 125 µs microframe', 'HS 480 Mbit/s · bulk 每包 512 B · 每個 125 µs microframe 最多 13 包'], ['Throughput far below spec = short packets or the host not reading; enumeration fails = check the 48 MHz clock and descriptors', '吞吐遠低於規格 = 封包太短或主機沒在讀；列舉失敗 = 檢查 48 MHz 時脈與描述符']);
  M('node.mcu.host', ['Linux cdc_acm → /dev/ttyACM0 · Windows usbser.sys → COMx', 'Linux cdc_acm → /dev/ttyACM0 · Windows usbser.sys → COMx'], ['Data stalls when the app stops reading: the device NAKs bulk IN and its FIFO fills', '應用程式停止讀取時資料會卡住：裝置對 bulk IN 回 NAK，FIFO 被塞滿']);
  M('link.mcu.ain', ['8 channels muxed · t_ACQ ≥ 9 τ for 16-bit · Nyquist = fs / 2 per channel', '8 通道多工 · 16-bit 需要 t_ACQ ≥ 9 τ · 每通道 Nyquist = fs / 2'], ['Aliasing shows as a slow beat: add an anti-alias filter, do not just raise the sample rate', '混疊會出現慢速拍頻：要加抗混疊濾波，不是只把取樣率拉高']);
  M('link.mcu.clk', ['SYSCLK 160 MHz · AHB /1 · APB /2 · USB needs exactly 48 MHz', 'SYSCLK 160 MHz · AHB /1 · APB /2 · USB 需要精準 48 MHz'], ['UART garbage after a clock change = baud divisor computed from the old PCLK', '改時脈後 UART 亂碼 = 鮑率除數還用舊的 PCLK 算']);
  M('link.mcu.spi', ['20 MHz · mode 0 · ~2.5 MB/s raw · CS setup ~10 ns', '20 MHz · mode 0 · 原始約 2.5 MB/s · CS setup 約 10 ns'], ['Overrun without DMA above a few MHz; read failures on long wires = round-trip timing', '沒用 DMA 時幾 MHz 以上就會 overrun；長線讀取失敗 = 來回時序不夠']);
  M('link.mcu.drdy', ['Falling edge per conversion · 1 µs period at 1 MSPS', '每次轉換一個下降緣 · 1 MSPS 時週期 1 µs'], ['Missed edges = IRQ latency above the period: trigger DMA from DRDY instead of an ISR', '漏掉邊緣 = 中斷延遲大於週期：改用 DRDY 直接觸發 DMA，不要靠 ISR']);
  M('link.mcu.i2c', ['400 kHz Fm (1 MHz Fm+) · ~40 KB/s · t_r ≤ 300 ns · Cb ≤ 400 pF', '400 kHz Fm（Fm+ 1 MHz）· 約 40 KB/s · t_r ≤ 300 ns · Cb ≤ 400 pF'], ['SDA stuck low after reset: 9 SCL pulses + STOP; rounded edges = pull-up too weak', 'reset 後 SDA 卡低：送 9 個 SCL + STOP；邊緣圓鈍 = 上拉太弱']);
  M('link.mcu.dmabus', ['AHB 32-bit @160 MHz ≈ 640 MB/s peak, shared by CPU and DMA', 'AHB 32-bit @160 MHz 峰值約 640 MB/s，CPU 與 DMA 共用'], ['DMA starves only when CPU and DMA hit the same SRAM bank: split buffers across banks', '只有 CPU 與 DMA 打同一個 SRAM bank 才會互搶：把緩衝分到不同 bank']);
  M('link.mcu.usbcdc', ['Bulk IN endpoint 0x81 · 512-B max packet · ZLP ends a multiple-of-512 transfer', 'Bulk IN 端點 0x81 · 最大封包 512 B · 512 倍數的傳輸要用 ZLP 結尾'], ['Host read hangs on exact 512-B multiples = missing zero-length packet', '剛好 512 倍數時主機讀取卡住 = 少送了零長度封包']);
  M('link.mcu.usbhost', ['CDC-ACM class · line coding ignored over USB (no real baud rate)', 'CDC-ACM 類別 · 經 USB 時 line coding 不影響實際速度'], ['Windows caches the driver by VID/PID: bump bcdDevice when descriptors change', 'Windows 以 VID/PID 快取驅動：描述符改了要遞增 bcdDevice']);

  /* ---------------- Lv.2 touch terminal ---------------- */
  M('node.touch.matrix', ['32 Tx × 18 Rx · mutual C ~1–2 pF · finger ΔC ~0.1–0.3 pF', '32 Tx × 18 Rx · 互電容約 1–2 pF · 手指 ΔC 約 0.1–0.3 pF'], ['Ghost touches in stripes along Rx = common-mode noise (charger): frequency-hop Tx', '沿 Rx 方向的條狀鬼點 = 共模雜訊（充電器）：Tx 跳頻']);
  M('node.touch.tcon', ['60–120 Hz refresh · line time ~7–15 µs · quiet window during blanking', '60–120 Hz 刷新 · 每行約 7–15 µs · blanking 期間是安靜窗口'], ['Noise that follows the image content = scan not synchronized to VSYNC / HSYNC', '雜訊跟著畫面內容變 = 掃描沒有同步 VSYNC / HSYNC']);
  M('node.touch.dsp', ['Scan 120–240 Hz · latency budget < 10 ms · baseline tracking every frame', '掃描 120–240 Hz · 延遲預算 < 10 ms · 每個 frame 追蹤 baseline'], ['Stuck touch after a hot object = baseline adapted wrongly: check the drift limits', '放過熱物體後一直誤觸 = baseline 錯誤適應：檢查漂移限制']);
  M('node.touch.pm', ['Doze scan ~10 Hz at ~10–50 µA · active scan at mA level', '休眠掃描約 10 Hz、約 10–50 µA · 運作掃描在 mA 等級'], ['Tap-to-wake misses = doze rate too low or wake threshold too high', '輕觸喚醒失靈 = 休眠掃描率太低或喚醒門檻太高']);
  M('node.touch.host', ['i2c-hid / spi-hid driver · input events through evdev / Windows HID stack', 'i2c-hid / spi-hid 驅動 · 經 evdev / Windows HID 堆疊送出輸入事件'], ['Input lag with low CPU = interrupt handled late: check IRQ threading and priority', 'CPU 不忙卻輸入延遲 = 中斷處理太晚：檢查 IRQ threading 與優先權']);
  M('link.touch.scan', ['Tx 100–500 kHz excitation · Rx integrate per crossing', 'Tx 激勵 100–500 kHz · Rx 對每個交點積分'], ['Pick Tx frequencies away from charger / LCD noise bands (frequency hopping)', 'Tx 頻率要避開充電器 / LCD 雜訊頻帶（跳頻）']);
  M('link.touch.vsync', ['VSYNC every 8–16 ms · HSYNC every ~10 µs', 'VSYNC 每 8–16 ms · HSYNC 約每 10 µs'], ['If touch noise changes with brightness or content, sync scans to blanking', '觸控雜訊隨亮度或畫面變化時，把掃描同步到 blanking']);
  M('link.touch.wake', ['Doze → active in < 20 ms', '休眠 → 運作 < 20 ms'], ['Wake storms: debounce the wake gesture and keep the IRQ disabled while dozing', '喚醒風暴：喚醒手勢要去彈跳，休眠時把 IRQ 關閉']);
  M('link.touch.int', ['Level-triggered, active low · asserted until the report is read', '準位觸發、低電位有效 · 讀走報告前持續拉低'], ['Interrupt storm = handler returns before reading the report: threaded IRQ + IRQF_ONESHOT', '中斷風暴 = 沒讀報告就返回：用 threaded IRQ + IRQF_ONESHOT']);
  M('link.touch.hid', ['I²C 400 kHz – 1 MHz or SPI 10–20 MHz · 120–240 reports/s', 'I²C 400 kHz – 1 MHz 或 SPI 10–20 MHz · 每秒 120–240 份報告'], ['Report rate capped by bus time: 64-byte report at 100 kHz ≈ 6 ms', '回報率被匯流排時間限制：100 kHz 下 64 bytes 報告約 6 ms']);

  /* ---------------- Lv.3 HDD ---------------- */
  M('node.hdd.host', ['SATA 6 Gbit/s · NCQ depth 32 · AHCI one port per drive', 'SATA 6 Gbit/s · NCQ 深度 32 · AHCI 每顆碟一個 port'], ['Random IOPS stuck at ~80 = NCQ off or queue depth 1 (check /sys/block/*/device/queue_depth)', '隨機 IOPS 卡在約 80 = NCQ 關閉或佇列深度 1（查 /sys/block/*/device/queue_depth）']);
  M('node.hdd.soc', ['Cortex-R5 cores · servo interrupt ~ every 30–50 µs (servo wedges)', 'Cortex-R5 核心 · 伺服中斷約每 30–50 µs（伺服區段）'], ['Command timeouts under vibration = retries in firmware; read SMART and the error log', '振動下命令逾時 = 韌體在重試；讀 SMART 與錯誤 log']);
  M('node.hdd.cache', ['256–512 MB DRAM · write-back unless FUA / FLUSH', '256–512 MB DRAM · 除非 FUA / FLUSH，否則回寫'], ['Data loss after power cut = write cache on without flush barriers in the filesystem', '斷電後資料遺失 = 開了寫入快取但檔案系統沒做 flush']);
  M('node.hdd.servo', ['Track pitch ~50 nm · settle < 1 ms · write-inhibit at ~15% of track pitch', '軌距約 50 nm · 安定 < 1 ms · 偏移約軌距 15% 就禁止寫入'], ['Overshoot and ringing = low damping (ζ); rack vibration = use the RV feed-forward sensor', '過衝與振盪 = 阻尼（ζ）太低；機櫃振動 = 啟用 RV 前饋感測器']);
  M('node.hdd.rw', ['~3 Gbit/s channel · raw BER 1e-3 to 1e-4 before LDPC', '通道約 3 Gbit/s · LDPC 前原始 BER 1e-3 到 1e-4'], ['Rising read retries = weak head: soft-decision LDPC + retry with shifted read thresholds', '讀取重試變多 = 磁頭變弱：軟判決 LDPC + 調整讀取門檻重試']);
  M('node.hdd.media', ['7200 rpm → 8.33 ms / rev · avg seek ~8 ms · 150–250 MB/s outer zone', '7200 rpm → 每圈 8.33 ms · 平均尋軌約 8 ms · 外圈 150–250 MB/s'], ['Random IOPS ≈ 1 / (seek + half rotation) ≈ 80–120 per drive without reordering', '不重排時隨機 IOPS ≈ 1 / (尋軌 + 半圈) ≈ 每顆 80–120']);
  M('link.hdd.sata', ['6 Gbit/s (8b/10b → 600 MB/s) · SAS 12 Gbit/s dual port', '6 Gbit/s（8b/10b → 600 MB/s）· SAS 12 Gbit/s 雙埠'], ['Link at 1.5 / 3 Gbit/s or CRC errors = cable or backplane: check SMART 199 (UDMA CRC)', '連結只有 1.5 / 3 Gbit/s 或 CRC 錯誤 = 線材或背板：看 SMART 199（UDMA CRC）']);
  M('link.hdd.ncq', ['Up to 32 tags · RPO reorders by seek + rotation time', '最多 32 個 tag · RPO 依尋軌 + 旋轉時間重排'], ['Latency spikes for some commands = starvation in RPO: firmware ages old tags', '部分命令延遲暴增 = RPO 造成飢餓：韌體會替舊 tag 加權']);
  M('link.hdd.cachebus', ['DDR3/4 x16 · a few GB/s · far faster than the media', 'DDR3/4 x16 · 數 GB/s · 遠快於碟片'], ['Not a bottleneck in practice; watch write-cache policy instead', '實務上不是瓶頸；要注意的是寫入快取策略']);
  M('link.hdd.vcm', ['Servo loop 20–50 kHz sample rate · bandwidth ~1–2 kHz', '伺服迴路取樣 20–50 kHz · 頻寬約 1–2 kHz'], ['Tune Kp / Ki / Kd for ζ ≈ 0.7–0.9; measure PES during seeks', '調 Kp / Ki / Kd 讓 ζ ≈ 0.7–0.9；尋軌時量 PES']);
  M('link.hdd.rwch', ['Analog read-back → PRML detector → LLRs', '類比讀回 → PRML 偵測 → LLR'], ['Look at the LLR histogram: overlap = SNR too low for hard decisions', '看 LLR 分布圖：重疊 = SNR 太低，硬判決不夠']);
  M('link.hdd.rwsoc', ['4 KB sectors after LDPC + CRC', 'LDPC + CRC 後的 4 KB 磁區'], ['Uncorrectable sector → read retries → reallocate (SMART 5 / 197)', '無法修正的磁區 → 重試 → 重新配置（SMART 5 / 197）']);

  /* ---------------- Lv.4 NVMe SSD / FPGA ---------------- */
  M('node.ssd.cpu', ['NVMe: 1 SQ / CQ pair per core · MSI-X vector per queue', 'NVMe：每顆核心一組 SQ / CQ · 每個佇列一個 MSI-X 向量'], ['High CPU at high IOPS = interrupt per completion: coalescing or polling', '高 IOPS 時 CPU 很高 = 每個完成都中斷：合併中斷或輪詢']);
  M('node.ssd.hostmem', ['SQ entry 64 B · CQ entry 16 B · data via PRP lists / SGL', 'SQ 項目 64 B · CQ 項目 16 B · 資料用 PRP list / SGL'], ['Corrupted buffers only under load = buffer reused before its completion', '只有高負載才資料錯 = 完成前就重用緩衝']);
  M('node.ssd.fpga', ['PCIe Gen3 x8 / Gen4 x4 ≈ 7–8 GB/s · C2H stream 2 GB/s', 'PCIe Gen3 x8 / Gen4 x4 約 7–8 GB/s · C2H 串流 2 GB/s'], ['Ring overflow = ring size < rate × worst consumer latency', '環溢位 = 環大小 < 速率 × 消費端最差延遲']);
  M('node.ssd.ctrl', ['Multi-core ARM · 8–16 NAND channels · DRAM L2P table ≈ 1 GB per TB', '多核 ARM · 8–16 個 NAND 通道 · DRAM L2P 表約每 TB 1 GB'], ['Write cliff after the drive fills = GC; check WAF and keep over-provisioning', '寫滿後效能斷崖 = GC；檢查 WAF 並保留 OP']);
  M('node.ssd.cache', ['DDR4 for the mapping table + write buffer (with power-loss caps)', 'DDR4 放對應表 + 寫入緩衝（搭配斷電電容）'], ['DRAM-less drives use HMB (host memory buffer) and are slower on random reads', '無 DRAM 的碟用 HMB（主機記憶體緩衝），隨機讀較慢']);
  M('node.ssd.media', ['TLC: tR ~50 µs · tPROG ~600 µs · tBERS ~3 ms · 3k P/E cycles', 'TLC：tR 約 50 µs · tPROG 約 600 µs · tBERS 約 3 ms · 3000 次 P/E'], ['Latency spikes during sustained writes = GC; read-disturb and retention need refresh', '持續寫入時延遲暴增 = GC；read-disturb 與資料保存需要刷新']);
  M('link.ssd.pcie', ['Gen4 x4 ≈ 7.9 GB/s · Gen5 x4 ≈ 15.8 GB/s per direction', 'Gen4 x4 約 7.9 GB/s · Gen5 x4 約 15.8 GB/s（單向）'], ['Half the expected bandwidth = link trained at lower speed / width: lspci -vvv LnkSta', '頻寬只有一半 = 連結訓練成較低速度 / 寬度：看 lspci -vvv 的 LnkSta']);
  M('link.ssd.dma', ['Doorbell = 4-byte MMIO write · SQE fetch 64 B · CQE 16 B', '門鈴 = 4 bytes MMIO 寫入 · 擷取 SQE 64 B · CQE 16 B'], ['Lost completions = phase-tag bug or missing barrier before the doorbell', '完成項遺失 = phase tag bug 或門鈴前少了屏障']);
  M('link.ssd.c2h', ['Descriptor ring 32–1024 entries · 64 KB–1 MB per descriptor', '描述符環 32–1024 格 · 每格 64 KB–1 MB'], ['Coalesce interrupts (every N descriptors) or poll on a pinned core', '合併中斷（每 N 個描述符一次）或在綁定的核心上輪詢']);
  M('link.ssd.cachebus', ['DDR4-3200 x32 ≈ 12.8 GB/s', 'DDR4-3200 x32 約 12.8 GB/s'], ['Mapping-table misses add a NAND read to every random read', '對應表 miss 會讓每次隨機讀多一次 NAND 讀取']);
  M('link.ssd.flash', ['FTL: page map, GC, wear leveling · WAF 1.1–4', 'FTL：頁映射、GC、磨損平均 · WAF 1.1–4'], ['WAF climbs as free blocks run out: TRIM, more OP, separate hot / cold data', '空閒區塊越少 WAF 越高：TRIM、加大 OP、冷熱資料分開']);
  M('link.ssd.onfi', ['NV-DDR3 up to 1.6–2.4 GT/s per channel', 'NV-DDR3 每通道最高 1.6–2.4 GT/s'], ['Read failures at high speed = training / ZQ calibration; check Read Status FAIL bits', '高速才讀取失敗 = 訓練 / ZQ 校正問題；檢查 Read Status 的 FAIL 位元']);

  /* ---------------- Lv.5 edge AI ---------------- */
  M('node.edge.cams', ['4K30 RAW12 ≈ 3 Gbit/s per camera', '4K30 RAW12 每路約 3 Gbit/s'], ['Black or rolling frames = sensor timing / exposure config; check sensor registers over I²C', '黑畫面或畫面捲動 = 感測器時序 / 曝光設定；經 I²C 讀感測器暫存器']);
  M('node.edge.deser', ['GMSL2 6 Gbit/s link · back-channel I²C to the camera', 'GMSL2 6 Gbit/s 連結 · 反向 I²C 控制鏡頭'], ['Link-lock bit low = cable / PoC power; frames fine but I²C fails = back-channel config', 'link lock 為 0 = 線材 / PoC 供電問題；畫面正常但 I²C 失敗 = 反向通道設定']);
  M('node.edge.isp', ['Demosaic, HDR merge, 3A · ~1–2 Gpixel/s', '去馬賽克、HDR 合成、3A · 約 1–2 Gpixel/s'], ['Dropped frames when the NPU is busy = DRAM bandwidth / QoS, not ISP compute', 'NPU 忙時掉 frame = DRAM 頻寬 / QoS 問題，不是 ISP 算力']);
  M('node.edge.noc', ['AXI interconnect · per-master QoS priority and bandwidth limits', 'AXI 互連 · 每個 master 的 QoS 優先權與頻寬上限'], ['Real-time masters (ISP, display) starving = raise their QoS, cap bursty NPU traffic', '即時 master（ISP、顯示）被餓死 = 提高其 QoS，限制 NPU 突發流量']);
  M('node.edge.ddr', ['LPDDR5X ≈ 50–100 GB/s shared by every block', 'LPDDR5X 約 50–100 GB/s，所有區塊共用'], ['Add up all DMA streams: 4 cameras × (write + read) can eat 20%+ of DRAM', '把所有 DMA 串流加總：4 路鏡頭 ×（寫 + 讀）可吃掉 20% 以上 DRAM']);
  M('node.edge.npu', ['INT8 10–50 TOPS · weights streamed from DRAM', 'INT8 10–50 TOPS · 權重從 DRAM 串流讀取'], ['Low utilisation = memory-bound layers: check the roofline, fuse layers, quantise', '利用率低 = 記憶體受限的層：看 roofline、合併層、量化']);
  M('node.edge.can', ['CAN FD 500 kbit/s arbitration · 2–5 Mbit/s data · 64-B payload', 'CAN FD 仲裁 500 kbit/s · 資料段 2–5 Mbit/s · 最多 64 B'], ['Bus-off: measure 60 Ω between CAN_H / CAN_L, read TEC / REC', 'Bus-off：量 CAN_H / CAN_L 之間是否 60 Ω，讀 TEC / REC']);
  M('link.edge.gmsl', ['6 Gbit/s forward · ~187 Mbit/s reverse · up to 15 m coax', '正向 6 Gbit/s · 反向約 187 Mbit/s · 同軸最長約 15 m'], ['Intermittent drops = connector / cable: check link-lock and error counters in the deserializer', '偶發中斷 = 接頭 / 線材：檢查解串器的 link lock 與錯誤計數']);
  M('link.edge.csi', ['D-PHY 2.5 Gbit/s per lane × 4 · VC0–VC3 · ECC + CRC per packet', 'D-PHY 每 lane 2.5 Gbit/s × 4 · VC0–VC3 · 每個封包 ECC + CRC'], ['CRC errors only at full rate = lane skew: run deskew calibration', '只有全速時 CRC 錯誤 = lane skew：執行 deskew 校正']);
  M('link.edge.ispnoc', ['AXI 128–256 bit · several GB/s per master', 'AXI 128–256 bit · 每個 master 數 GB/s'], ['Line-buffer underflow in the ISP = memory latency spikes from other masters', 'ISP line buffer 欠載 = 其他 master 造成記憶體延遲暴增']);
  M('link.edge.ddrlink', ['dma-buf: export once, import by fd · zero copies', 'dma-buf：匯出一次、以 fd 匯入 · 零拷貝'], ['memcpy between ISP and NPU doubles DRAM traffic: share the buffer instead', 'ISP 與 NPU 之間 memcpy 會讓 DRAM 流量加倍：改共享緩衝']);
  M('link.edge.npulink', ['Import fd + dma_fence for synchronisation', '匯入 fd + 用 dma_fence 同步'], ['Tearing / stale frames = consumer not waiting on the producer fence', '畫面撕裂 / 舊 frame = 消費端沒等生產端的 fence']);
  M('link.edge.canlink', ['120 Ω at both ends · sample point 75–87.5%', '兩端各 120 Ω · 取樣點 75–87.5%'], ['Errors with a scope showing reflections = missing termination or long stubs', '示波器看到反射又有錯誤 = 少了終端電阻或支線太長']);

  /* ---------------- Lv.6 AI cluster ---------------- */
  M('node.ai.cpu', ['2 sockets · PCIe Gen5 lanes 80–128 per socket', '2 插槽 · 每插槽 80–128 條 PCIe Gen5 lane'], ['GPUs waiting on data = CPU-side input pipeline or bounce copies', 'GPU 在等資料 = CPU 端輸入管線或繞道複製']);
  M('node.ai.hostmem', ['DDR5 ~300–600 GB/s per node · CXL memory expansion', '每節點 DDR5 約 300–600 GB/s · CXL 記憶體擴充'], ['Bounce buffers through host memory cut NIC ↔ GPU throughput: enable GPUDirect', '經主機記憶體繞道會降低 NIC ↔ GPU 吞吐：啟用 GPUDirect']);
  M('node.ai.bmc', ['Out-of-band: SMBus / I²C sensors, Redfish / IPMI', '頻外管理：SMBus / I²C 感測器、Redfish / IPMI'], ['Thermal throttling: read GPU / VR temps and fan tach over SMBus / PMBus', '熱降頻：經 SMBus / PMBus 讀 GPU / VR 溫度與風扇轉速']);
  M('node.ai.sw', ['PCIe Gen5 switch · 64–144 lanes · P2P between ports', 'PCIe Gen5 交換器 · 64–144 lanes · 埠之間 P2P'], ['P2P disabled by ACS or IOMMU settings → traffic goes up to the root complex', 'ACS 或 IOMMU 設定讓 P2P 失效 → 流量繞到 Root Complex']);
  M('node.ai.gpus', ['8 GPUs · ~1–2 PFLOPS dense FP8 each · 700–1000 W each', '8 張 GPU · 每張 FP8 密集運算約 1–2 PFLOPS · 每張 700–1000 W'], ['Low utilisation = data loading, all-reduce or memory-bound kernels: profile with Nsight', '利用率低 = 資料載入、all-reduce 或記憶體受限 kernel：用 Nsight 分析']);
  M('node.ai.nic', ['400–800 Gbit/s RDMA (RoCEv2 / InfiniBand)', '400–800 Gbit/s RDMA（RoCEv2 / InfiniBand）'], ['Throughput collapse = PFC pause storms or congestion control: check ECN / CNP counters', '吞吐崩潰 = PFC 暫停風暴或壅塞控制：看 ECN / CNP 計數']);
  M('node.ai.cpo', ['Co-packaged optics · 200 Gbit/s per lane PAM4 · ~5 pJ/bit', '共同封裝光學 · 每 lane 200 Gbit/s PAM4 · 約 5 pJ/bit'], ['Pre-FEC BER rising toward the FEC limit = laser aging or temperature', 'FEC 前 BER 逼近 FEC 上限 = 雷射老化或溫度問題']);
  M('node.ai.fabric', ['Rail-optimized fat tree · thousands of GPUs', '軌道最佳化 fat tree · 數千張 GPU'], ['Tail latency from one slow link slows the whole collective', '一條慢連結造成的尾端延遲會拖慢整個 collective']);
  M('node.ai.hbm', ['HBM3 / 3e: ~3–8 TB/s per GPU · 80–192 GB', 'HBM3 / 3e：每張 GPU 約 3–8 TB/s · 80–192 GB'], ['Memory-bound kernels: coalesce accesses, use shared memory, raise arithmetic intensity', '記憶體受限 kernel：合併存取、善用 shared memory、提高運算強度']);
  M('link.ai.pcie5', ['Gen5 x16 ≈ 63 GB/s per direction · CXL.mem on the same PHY', 'Gen5 x16 單向約 63 GB/s · CXL.mem 共用同一個 PHY'], ['Check LnkSta speed / width and correctable AER counts per slot', '檢查每個插槽的 LnkSta 速度 / 寬度與可修正 AER 次數']);
  M('link.ai.swgpu', ['PCIe P2P through the switch, no host memory hop', '經交換器的 PCIe P2P，不經主機記憶體'], ['nvidia-smi topo -m shows PIX / PXB / SYS: SYS means it crosses the CPU', 'nvidia-smi topo -m 會顯示 PIX / PXB / SYS：SYS 代表要經過 CPU']);
  M('link.ai.swnic', ['NIC and GPU under the same switch for GPUDirect', 'GPUDirect 需要 NIC 與 GPU 在同一個交換器下'], ['Place NIC and GPU on the same PCIe switch / NUMA node', '把 NIC 與 GPU 放在同一個 PCIe 交換器 / NUMA 節點']);
  M('link.ai.p2p', ['GPUDirect RDMA: NIC DMAs straight into GPU memory', 'GPUDirect RDMA：NIC 直接 DMA 到 GPU 記憶體'], ['Needs nvidia-peermem (or dma-buf) and ACS / IOMMU configured for P2P', '需要 nvidia-peermem（或 dma-buf），且 ACS / IOMMU 要允許 P2P']);
  M('link.ai.bounce', ['Extra copy NIC → host DRAM → GPU: halves usable bandwidth', '多一次複製 NIC → 主機 DRAM → GPU：可用頻寬減半'], ['If you see this path, GPUDirect is off or blocked', '看到這條路徑代表 GPUDirect 沒開或被擋']);
  M('link.ai.cpucopy', ['memcpy ~10–20 GB/s per core', 'memcpy 每核心約 10–20 GB/s'], ['CPU copies in the data path do not scale to 400 Gbit/s+', '資料路徑裡有 CPU 複製，就撐不到 400 Gbit/s 以上']);
  M('link.ai.nvlink', ['NVLink ~900 GB/s – 1.8 TB/s per GPU (bidirectional)', 'NVLink 每張 GPU 約 900 GB/s – 1.8 TB/s（雙向）'], ['All-reduce time ≈ 2(N−1)/N × size / link BW: compare with the measured NCCL time', 'All-reduce 時間 ≈ 2(N−1)/N × 大小 / 連結頻寬：和實測 NCCL 時間比較']);
  M('link.ai.serdes', ['112–224 Gbit/s PAM4 per lane · equalization (CTLE / DFE)', '每 lane 112–224 Gbit/s PAM4 · 等化（CTLE / DFE）'], ['Link flaps after warm-up = equalization margin: retrain, check eye height', '升溫後連結上下 = 等化餘裕不足：重新訓練，檢查眼高']);
  M('link.ai.optical', ['PAM4 · RS(544,514) FEC · pre-FEC BER limit ~2.4e-4', 'PAM4 · RS(544,514) FEC · FEC 前 BER 上限約 2.4e-4'], ['Watch pre-FEC BER and uncorrectable codewords before the link drops', '連結中斷前先看 FEC 前 BER 與無法修正的碼字']);
  M('link.ai.smbus', ['100 kHz – 1 MHz · PEC CRC-8 · 25–35 ms timeout', '100 kHz – 1 MHz · PEC CRC-8 · 逾時 25–35 ms'], ['Masking SMBALERT# hides real thermal events: fix the cooling, not the alarm', '遮蔽 SMBALERT# 會藏住真正的過熱事件：要修散熱，不是關警報']);
  M('link.ai.hbm', ['Coalesced warp access = 4 × 32-B sectors · stride kills efficiency', '合併的 warp 存取 = 4 個 32-B sector · stride 會毀掉效率'], ['Nsight Compute: sectors / request and achieved occupancy', 'Nsight Compute：看 sectors / request 與實際佔用率']);

  /** Architecture diagram that matches a block (knowledge-base "visual" cards). */
  const NODE_DIAGRAM = { 'mcu.mcu': 'mcu', 'mcu.dma': 'dma', 'mcu.pwr': 'mcu', 'touch.host': 'irq', 'touch.dsp': 'irq', 'hdd.host': 'iostack', 'ssd.cpu': 'nvme', 'ssd.ctrl': 'nvme', 'ssd.hostmem': 'dma', 'ssd.fpga': 'dma',
    'edge.isp': 'soc', 'edge.noc': 'soc', 'edge.ddr': 'soc', 'edge.npu': 'soc', 'ai.gpus': 'gpu', 'ai.hbm': 'gpu', 'ai.sw': 'pcie', 'ai.cpu': 'pcie' };
  const LINK_DIAGRAM = { 'ssd.pcie': 'pcie', 'ssd.dma': 'nvme', 'ssd.c2h': 'dma', 'ai.pcie5': 'pcie', 'ai.swgpu': 'pcie', 'ai.hbm': 'gpu', 'mcu.dmabus': 'dma', 'touch.int': 'irq' };

  const faultName = (id) => { const z = I18N.fault && I18N.fault(id); return (z && z.name) || CF.FAULTS[id].name; };
  const sec = (icon, label, body, cls) => {
    const d = document.createElement('div');
    d.className = 'tip-sec' + (cls ? ' ' + cls : '');
    const h = document.createElement('i');
    h.textContent = `${icon} ${label}`;
    d.append(h);
    if (typeof body === 'string') { const p = document.createElement('span'); p.textContent = body; d.append(p); } else d.append(body);
    return d;
  };
  function openDiagram(key) {
    const KB = CF.interviewBank;
    if (!KB) return;
    const i = KB.CARDS.findIndex((c) => c.cat === 'visual' && c.diagram === key);
    if (i >= 0) { GL.hide(); KB.openCard(i); }
  }

  /** Called by glossary.js after it renders the title + text. */
  function enrich(el, key, tip) {
    const m = /^(node|link)\.(\w+)\.(\w+)$/.exec(key || '');
    if (!m) return false;
    const [, kind, tier, id] = m;
    const more = MORE[key];
    if (more) {
      tip.append(sec('📏', tr('Key numbers', '關鍵數字'), T(more.n)));
      tip.append(sec('🔧', tr('Common problems · debugging', '常見問題 · 除錯'), T(more.d)));
    }
    // faults in this tier that touch this block / bus
    const faults = Object.keys(CF.FAULTS).filter((f) => { const F = CF.FAULTS[f]; return F.product === tier && ((kind === 'node' && (F.nodes || []).includes(id)) || (kind === 'link' && ((F.links || []).includes(id) || F.focus === id))); });
    if (faults.length) {
      const ul = document.createElement('span');
      ul.className = 'tip-faults';
      faults.forEach((f) => {
        const st = CF.S.faultStatus[f];
        const b = document.createElement('b');
        b.className = 'tip-fault ' + (st || 'idle');
        b.textContent = (st === 'active' ? '● ' : st === 'resolved' ? '✓ ' : '') + faultName(f);
        ul.append(b);
      });
      tip.append(sec('⚡', tr('Faults in the lab', '實驗室相關故障'), ul));
    }
    // spec chapter for buses
    if (kind === 'link' && CF.specRefs) {
      const keys = CF.specRefs.LINK_SPECS[id] || [];
      if (keys.length) {
        const sp = CF.specRefs.SPECS[keys[0]];
        tip.append(sec('📖', tr('Spec to open', '要查的規格'), `${T(sp.name)} → ${T(sp.refs[0][0])}`, 'tip-spec'));
      } else if (id in CF.specRefs.LINK_SPECS) {
        tip.append(sec('📖', tr('Spec to open', '要查的規格'), tr('vendor-specific: use the datasheet', '廠商專有：請查資料手冊'), 'tip-spec'));
      }
    }
    // actions (clickable when the card is pinned or hovered)
    const dg = (kind === 'node' ? NODE_DIAGRAM : LINK_DIAGRAM)[`${tier}.${id}`];
    const act = document.createElement('div');
    act.className = 'tip-actions';
    if (kind === 'link') {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn';
      b.textContent = tr('📈 Zoom into this bus', '📈 放大看這條匯流排');
      b.addEventListener('click', () => { GL.hide(); CF.selectIface(id); const v = document.getElementById('vizPanel'); if (v) v.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      act.append(b);
    }
    if (dg) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ghost';
      b.textContent = tr('📐 Architecture diagram', '📐 架構圖解');
      b.addEventListener('click', () => openDiagram(dg));
      act.append(b);
    }
    if (act.children.length) tip.append(act);
    const hint = document.createElement('p');
    hint.className = 'tip-hint';
    hint.textContent = kind === 'link' ? tr('Click the bus to zoom in · move into this card to use the buttons', '點匯流排可放大 · 滑鼠移進卡片可按按鈕')
      : tr('Click the block to pin this card · click elsewhere or Esc to close', '點方塊可釘住這張卡片 · 點其他地方或按 Esc 關閉');
    tip.append(hint);
    return true;
  }

  GL.enrich = enrich;
  CF.hoverCards = { MORE, enrich };
})();
