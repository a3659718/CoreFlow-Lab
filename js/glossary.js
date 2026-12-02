/*
 * CoreFlow glossary + hover tooltips.
 * -----------------------------------
 * Any element with data-tip="<key>" shows a small explanation box on hover /
 * keyboard focus. Keys: node.<tier>.<id>, link.<tier>.<id>, metric.*, param.*,
 * ring.*, irq.*, tier.*, ui.*  (text in English and Traditional Chinese).
 * Modules may also set data-tip-text="..." for an ad-hoc tooltip.
 */
'use strict';

(() => {
  const I18N = window.CoreFlowI18n || { zh: false };
  const G = {};
  /** def(key, [enTitle, enText], [zhTitle, zhText]) */
  const def = (key, en, zh) => { G[key] = { en, zh }; };

  /* ---------------- Lv.1 industrial MCU ---------------- */
  def('node.mcu.afe', ['Analog Front-End', 'Signal conditioning before the ADC: 4–20 mA shunt, RTD/thermocouple amplifier, anti-alias filter and the precision voltage reference. Its output impedance decides how long the ADC must sample.'],
    ['類比前端（AFE）', 'ADC 之前的訊號調理：4–20 mA 分流電阻、RTD/熱電偶放大器、抗混疊濾波與精密參考電壓。它的輸出阻抗決定 ADC 需要取樣多久。']);
  def('node.mcu.pwr', ['Power / Clock', 'LDO/SMPS rails, reset supervisor and the RCC: crystal (HSE) → PLL → SYSCLK, then dividers for AHB/APB buses. Every peripheral timing is derived from here.'],
    ['電源 / 時脈', 'LDO/SMPS 電源軌、重置監控與 RCC：晶振（HSE）→ PLL → SYSCLK，再分頻給 AHB/APB 匯流排。所有周邊時序都由這裡衍生。']);
  def('node.mcu.adc', ['SPI ADC + DAC', 'External 8-channel 16-bit successive-approximation ADC and a 2-channel DAC sharing one SPI bus with separate chip selects. The ADC result is pipelined: you read conversion n−2.'],
    ['SPI ADC + DAC', '外接 8 通道 16-bit 逐次逼近式 ADC 與 2 通道 DAC，共用一條 SPI、各自的 CS。ADC 結果是管線化的：讀到的是 n−2 次的轉換。']);
  def('node.mcu.i2cdev', ['I2C Temp + EEPROM', 'TMP117 digital temperature sensor (0x48, 7.8125 m°C/LSB) and a 24LC256 32 KB EEPROM (0x50, 64-byte pages, ~5 ms write cycle) for calibration data.'],
    ['I2C 溫度 + EEPROM', 'TMP117 數位溫度感測器（0x48，7.8125 m°C/LSB）與 24LC256 32 KB EEPROM（0x50，64-byte 分頁，寫入週期約 5 ms），用來存校正資料。']);
  def('node.mcu.mcu', ['STM32 Cortex-M33', 'The microcontroller: CPU + NVIC (nested vectored interrupt controller) + on-chip SRAM/flash + peripherals. Firmware is bare-metal or an RTOS (FreeRTOS/Zephyr); no MMU, so no virtual memory.'],
    ['STM32 Cortex-M33', '微控制器本體：CPU + NVIC（巢狀向量中斷控制器）+ 內建 SRAM/Flash + 周邊。韌體是 bare-metal 或 RTOS（FreeRTOS/Zephyr）；沒有 MMU，所以沒有虛擬記憶體。']);
  def('node.mcu.dma', ['GPDMA', 'General-purpose DMA controller: moves data between peripherals and SRAM without the CPU. Circular mode + Half/Complete interrupts implement a ping-pong buffer.'],
    ['GPDMA', '通用 DMA 控制器：在周邊與 SRAM 間搬資料，不需要 CPU。環形模式 + 半滿/全滿中斷即可做出 ping-pong 雙緩衝。']);
  def('node.mcu.usb', ['USB HS (CDC-ACM)', 'USB 2.0 High-Speed device using the Communications Device Class: the PC sees a virtual COM port, data moves in 512-byte bulk packets every 125 µs microframe.'],
    ['USB HS（CDC-ACM）', 'USB 2.0 高速裝置，使用 CDC 類別：PC 看到虛擬 COM 埠，資料以 512-byte bulk 封包在每個 125 µs microframe 傳輸。']);
  def('node.mcu.host', ['Host PC', 'Receives the stream. Windows binds the inbox usbser.sys (COMx); Linux binds cdc_acm (/dev/ttyACM0).'],
    ['主機 PC', '接收串流。Windows 會載入內建的 usbser.sys（COMx）；Linux 載入 cdc_acm（/dev/ttyACM0）。']);
  def('link.mcu.ain', ['Analog inputs CH0–7', 'The 8 analog channels multiplexed into one SAR ADC. Click to see the binary-search conversion, sample-cap settling and aliasing.'],
    ['類比輸入 CH0–7', '8 個類比通道經多工器進入同一顆 SAR ADC。點擊可看逐次逼近轉換、取樣電容建立時間與混疊。']);
  def('link.mcu.clk', ['Clock tree', 'PLL output divided into bus clocks. Changing SYSCLK changes ISR cost, I2C/SPI timing and power (P ∝ f·V²).'],
    ['時脈樹', 'PLL 輸出再分頻成各匯流排時脈。改 SYSCLK 會改變 ISR 成本、I2C/SPI 時序與功耗（P ∝ f·V²）。']);
  def('link.mcu.spi', ['SPI bus', 'Serial Peripheral Interface: full-duplex, master clocks SCLK, data on MOSI/MISO, one CS# per device. CPOL/CPHA define the clock idle level and sampling edge (modes 0–3).'],
    ['SPI 匯流排', '序列周邊介面：全雙工，主端打 SCLK，資料走 MOSI/MISO，每個裝置一條 CS#。CPOL/CPHA 決定時脈閒置電位與取樣邊緣（mode 0–3）。']);
  def('link.mcu.drdy', ['BUSY / DRDY#', 'Data-ready strobe from the ADC: goes low when a conversion finishes. Usually an EXTI interrupt or a DMA trigger.'],
    ['BUSY / DRDY#', 'ADC 的資料就緒訊號：轉換完成時拉低。通常接 EXTI 中斷或當作 DMA 觸發。']);
  def('link.mcu.i2c', ['I2C bus', 'Two-wire open-drain bus (SCL/SDA) with pull-ups; START, 7-bit address + R/W, ACK per byte, STOP. Speed is limited by bus capacitance and pull-up strength (rise time).'],
    ['I2C 匯流排', '雙線開汲極匯流排（SCL/SDA）+ 上拉電阻；START、7-bit 位址 + R/W、每個 byte 一個 ACK、STOP。速度受匯流排電容與上拉強度（上升時間）限制。']);
  def('link.mcu.dmabus', ['AHB → SRAM', 'On-chip bus matrix where the CPU and DMA masters arbitrate for SRAM. On cached cores you must clean/invalidate around DMA buffers.'],
    ['AHB → SRAM', '晶片內匯流排矩陣，CPU 與 DMA 兩個 master 搶 SRAM。有 cache 的核心要在 DMA 緩衝區前後做 clean/invalidate。']);
  def('link.mcu.usbcdc', ['USB HS bulk', 'Bulk transfers use leftover bus bandwidth; a short packet (or zero-length packet) ends a transfer.'],
    ['USB HS bulk 傳輸', 'Bulk 傳輸使用剩餘頻寬；短封包（或零長度封包 ZLP）代表一次傳輸結束。']);
  def('link.mcu.usbhost', ['CDC-ACM to host', 'Same USB link seen from the host side: enumeration descriptors, then bulk IN data into the tty layer.'],
    ['CDC-ACM 到主機', '從主機端看同一條 USB：先列舉描述符，再把 bulk IN 資料送進 tty 層。']);

  /* ---------------- Lv.2 touch ---------------- */
  def('node.touch.matrix', ['Mutual-capacitance matrix', 'ITO electrodes in rows (Tx) and columns (Rx). Each Tx/Rx crossing is a tiny capacitor; a finger steals field lines, so the measured coupling drops (ΔC).'],
    ['互電容觸控矩陣', 'ITO 電極排成行（Tx）與列（Rx），每個交點都是一顆小電容；手指會帶走電場，量到的耦合下降（ΔC）。']);
  def('node.touch.tcon', ['Display / TCON', 'Timing controller of the panel. Its line updates inject noise into the touch sensor, so touch scans are synchronized to VSYNC/HSYNC quiet windows.'],
    ['顯示器 / TCON', '面板的時序控制器。它更新畫面時會把雜訊耦合進觸控感測器，所以觸控掃描要對齊 VSYNC/HSYNC 的安靜時段。']);
  def('node.touch.dsp', ['Touch controller DSP', 'ASIC that drives Tx, integrates Rx charge, then runs baseline tracking, filtering, blob detection, palm/ghost classification and finger ID tracking.'],
    ['觸控控制器 DSP', '驅動 Tx、積分 Rx 電荷的 ASIC，接著做 baseline 追蹤、濾波、blob 偵測、手掌/鬼點分類與手指 ID 追蹤。']);
  def('node.touch.pm', ['Power / wake', 'Doze mode scans a few channels slowly (µA); a touch switches to full-rate scanning and asserts INT# to wake the host (tap-to-wake).'],
    ['電源 / 喚醒', '休眠模式只慢速掃少數通道（µA 等級）；偵測到觸控就切到全速掃描並拉 INT# 喚醒主機（輕觸喚醒）。']);
  def('node.touch.host', ['Host SoC', 'Application processor running the HID transport driver (I2C-HID / SPI-HID) and the input stack.'],
    ['主機 SoC', '應用處理器，執行 HID 傳輸驅動（I2C-HID / SPI-HID）與輸入堆疊。']);
  def('link.touch.scan', ['Tx/Rx scan', 'Raw ΔC frame acquisition. Click to see the heatmap and the DSP pipeline.'], ['Tx/Rx 掃描', '原始 ΔC frame 擷取。點擊看熱圖與 DSP 管線。']);
  def('link.touch.vsync', ['VSYNC / noise', 'Display timing shared with the touch controller to avoid noisy periods.'], ['VSYNC / 雜訊', '把顯示時序給觸控控制器，避開雜訊時段。']);
  def('link.touch.wake', ['Wake / doze', 'Power-state handshake between the touch IC and the PMIC / host.'], ['喚醒 / 休眠', '觸控 IC 與 PMIC / 主機之間的電源狀態交握。']);
  def('link.touch.int', ['INT# line', 'Active-low interrupt: "a new report is ready". Must be cleared by reading the report; level-triggered + no read = interrupt storm.'],
    ['INT# 中斷線', '低電位有效的中斷：「新報告好了」。必須讀報告才會清除；level 觸發又不讀 = 中斷風暴。']);
  def('link.touch.hid', ['HID report bus', 'I2C or SPI carrying HID input reports (contacts with X/Y, Tip Switch, Confidence, Contact ID).'], ['HID 報告匯流排', '用 I2C 或 SPI 傳 HID 輸入報告（每個觸點的 X/Y、Tip Switch、Confidence、Contact ID）。']);

  /* ---------------- Lv.3 HDD ---------------- */
  def('node.hdd.host', ['Host / HBA', 'Server with a SATA AHCI controller or a SAS HBA; queues commands with tags.'], ['主機 / HBA', '有 SATA AHCI 控制器或 SAS HBA 的伺服器；以 tag 排入指令。']);
  def('node.hdd.soc', ['Drive SoC (Cortex-R)', 'Real-time cores running the host interface, NCQ scheduler, cache manager and the servo loop.'], ['硬碟 SoC（Cortex-R）', '即時核心，跑主機介面、NCQ 排程、快取管理與伺服迴路。']);
  def('node.hdd.cache', ['DRAM cache', 'Read-ahead and write-back cache inside the drive (FUA / FLUSH CACHE make writes durable).'], ['DRAM 快取', '硬碟內的預讀與回寫快取（FUA / FLUSH CACHE 確保寫入持久化）。']);
  def('node.hdd.servo', ['Servo / VCM', 'Voice-coil motor moves the arm; a PID/state-space controller reads servo wedges on the platter to keep the head on track.'], ['伺服 / VCM', '音圈馬達推動讀寫臂；PID/狀態空間控制器讀取盤面上的伺服區段讓磁頭保持在軌道上。']);
  def('node.hdd.rw', ['Read/write channel', 'Analog front end + PRML detector + LDPC decoder that turn magnetic flux into bits.'], ['讀寫通道', '類比前端 + PRML 偵測器 + LDPC 解碼器，把磁通變成位元。']);
  def('node.hdd.media', ['Platters', 'Spinning magnetic disks (7200 rpm ≈ 8.33 ms per revolution). Rotational latency averages half a turn.'], ['盤片', '旋轉的磁碟（7200 rpm ≈ 每圈 8.33 ms），平均旋轉延遲是半圈。']);
  def('link.hdd.sata', ['SATA / SAS link', 'Serial link carrying FIS (SATA) or SSP frames (SAS). NCQ uses READ/WRITE FPDMA QUEUED with 32 tags.'], ['SATA / SAS 連結', '序列連結，傳 FIS（SATA）或 SSP frame（SAS）。NCQ 使用 READ/WRITE FPDMA QUEUED，32 個 tag。']);
  def('link.hdd.ncq', ['NCQ → seek', 'Command queue reordered by rotational position (RPO). Click to see the platter.'], ['NCQ → 尋軌', '依旋轉位置（RPO）重排的指令佇列。點擊看盤面。']);
  def('link.hdd.cachebus', ['Cache DRAM bus', 'SoC ↔ DRAM cache traffic.'], ['快取 DRAM 匯流排', 'SoC ↔ DRAM 快取的流量。']);
  def('link.hdd.vcm', ['VCM PID loop', 'Servo control loop driving the actuator. Click to tune Kp/Ki/Kd.'], ['VCM PID 迴路', '驅動致動器的伺服控制迴路。點擊可調 Kp/Ki/Kd。']);
  def('link.hdd.rwch', ['Read-back signal', 'Head signal into the read channel. Click to see LLRs and LDPC iterations.'], ['讀回訊號', '磁頭訊號進入讀取通道。點擊看 LLR 與 LDPC 迭代。']);
  def('link.hdd.rwsoc', ['Decoded sectors', 'Corrected sectors (or read-retry requests) returned to the SoC.'], ['解碼後的 sector', '修正後的 sector（或 read-retry 請求）回到 SoC。']);

  /* ---------------- Lv.4 SSD / FPGA ---------------- */
  def('node.ssd.cpu', ['Host CPU', 'Runs the NVMe driver: builds submission-queue entries and rings doorbells; completions arrive by MSI-X or polling.'], ['主機 CPU', '執行 NVMe 驅動：建立 SQ 項目並敲 doorbell；完成以 MSI-X 或輪詢收到。']);
  def('node.ssd.hostmem', ['Host DRAM', 'Holds the SQ/CQ rings, PRP/SGL data buffers and the FPGA capture buffers. The device reads/writes it by DMA.'], ['主機 DRAM', '放 SQ/CQ 環、PRP/SGL 資料緩衝與 FPGA 擷取緩衝；裝置用 DMA 讀寫。']);
  def('node.ssd.fpga', ['FPGA capture card', 'Streams sensor/ADC data card-to-host (C2H) through a DMA engine that walks a descriptor ring.'], ['FPGA 擷取卡', '透過 DMA 引擎走描述符環，把感測器/ADC 資料從卡串流到主機（C2H）。']);
  def('node.ssd.ctrl', ['NVMe SSD controller', 'Multi-core controller: PCIe endpoint, DMA engine, FTL (logical→physical mapping), garbage collection, wear leveling, LDPC ECC.'], ['NVMe SSD 控制器', '多核心控制器：PCIe 端點、DMA 引擎、FTL（邏輯→實體對應）、垃圾回收、磨損平均、LDPC ECC。']);
  def('node.ssd.cache', ['DDR4 mapping table', 'DRAM holding the L2P table (~1 GB per 1 TB at 4 KiB granularity) and the write buffer.'], ['DDR4 對應表', '存放 L2P 表（4 KiB 粒度約每 1 TB 需 1 GB）與寫入緩衝的 DRAM。']);
  def('node.ssd.media', ['NAND flash', 'Pages (~16 KiB) are programmed, blocks (hundreds of pages) are erased. No overwrite in place → out-of-place writes → GC.'], ['NAND Flash', '以頁（約 16 KiB）寫入、以區塊（數百頁）抹除。不能原地覆寫 → 異地寫入 → 需要 GC。']);
  def('link.ssd.pcie', ['PCIe link', 'Packet-based serial link: TLPs (MWr/MRd/CplD) over x4 lanes. Gen4 ≈ 2 GB/s per lane. Click to see the NVMe command flow.'], ['PCIe 連結', '封包式序列連結：TLP（MWr/MRd/CplD）走 x4 lane；Gen4 每 lane 約 2 GB/s。點擊看 NVMe 指令流程。']);
  def('link.ssd.dma', ['DMA ring (SQ/CQ)', 'Device-initiated reads of SQEs and writes of data/CQEs into host memory.'], ['DMA 環（SQ/CQ）', '由裝置發起：讀取 SQE、把資料與 CQE 寫進主機記憶體。']);
  def('link.ssd.c2h', ['C2H descriptor ring', 'FPGA → host DMA stream. Click to size the ring and interrupt coalescing.'], ['C2H 描述符環', 'FPGA → 主機的 DMA 串流。點擊調整環大小與中斷合併。']);
  def('link.ssd.cachebus', ['DDR4', 'Controller ↔ mapping-table DRAM.'], ['DDR4', '控制器 ↔ 對應表 DRAM。']);
  def('link.ssd.flash', ['FTL / GC', 'Logical writes land on NAND pages; GC relocates valid pages. Click for the block/page heatmap.'], ['FTL / GC', '邏輯寫入落在 NAND 頁上；GC 搬移有效頁。點擊看區塊/頁熱圖。']);
  def('link.ssd.onfi', ['ONFI bus', 'Open NAND Flash Interface: command/address/data cycles with CLE, ALE, WE#, RE#, DQ, R/B#. Click for waveforms.'], ['ONFI 匯流排', '開放 NAND 快閃介面：以 CLE、ALE、WE#、RE#、DQ、R/B# 進行指令/位址/資料週期。點擊看波形。']);

  /* ---------------- Lv.5 edge AI ---------------- */
  def('node.edge.cams', ['4× cameras', 'Automotive image sensors with serializers; each sends RAW12 frames over a coax link.'], ['4 台鏡頭', '車用影像感測器 + 序列器；各自以同軸線傳 RAW12 frame。']);
  def('node.edge.deser', ['Deserializer', 'Merges 4 GMSL/FPD-Link inputs into one CSI-2 port, tagging each camera with a virtual channel (VC0–VC3).'], ['解串器', '把 4 路 GMSL/FPD-Link 合成一個 CSI-2 埠，並以虛擬通道（VC0–VC3）標記每台鏡頭。']);
  def('node.edge.isp', ['ISP', 'Image signal processor: debayer, HDR merge, noise reduction, 3A (auto exposure/white balance/focus) statistics.'], ['ISP', '影像訊號處理器：去馬賽克、HDR 合成、降噪、3A（自動曝光/白平衡/對焦）統計。']);
  def('node.edge.noc', ['NoC / AXI', 'Network-on-chip connecting masters (ISP, NPU, GPU, CPU) to DRAM, with QoS priorities and bandwidth regulators.'], ['NoC / AXI', '晶片內網路，把 ISP、NPU、GPU、CPU 等 master 連到 DRAM，具 QoS 優先權與頻寬調節。']);
  def('node.edge.ddr', ['LPDDR5X', 'Shared system memory; camera buffers live in a dma-buf heap so devices can share them without copies.'], ['LPDDR5X', '共用系統記憶體；鏡頭緩衝放在 dma-buf heap，裝置之間可不經複製共享。']);
  def('node.edge.npu', ['GPU / NPU', 'Neural-network accelerator running the perception model (object detection, segmentation) in INT8/FP16.'], ['GPU / NPU', '神經網路加速器，以 INT8/FP16 執行感知模型（物件偵測、分割）。']);
  def('node.edge.can', ['CAN-FD controller', 'Vehicle bus interface: sends object lists / commands to other ECUs; differential, multi-master, arbitration by ID.'], ['CAN-FD 控制器', '車輛匯流排介面：把物件清單/指令送給其他 ECU；差動訊號、多主控、以 ID 仲裁。']);
  def('link.edge.gmsl', ['GMSL2 links', 'Serializer/deserializer coax links (video forward, I2C/GPIO back-channel).'], ['GMSL2 連結', '序列器/解串器同軸連結（影像往前、I2C/GPIO 走回傳通道）。']);
  def('link.edge.csi', ['MIPI CSI-2', 'Camera Serial Interface over D-PHY lanes: short packets (FS/FE/LS/LE) and long packets (header + payload + CRC). Click to see VCs.'], ['MIPI CSI-2', '在 D-PHY lane 上的鏡頭序列介面：短封包（FS/FE/LS/LE）與長封包（標頭 + payload + CRC）。點擊看虛擬通道。']);
  def('link.edge.ispnoc', ['AXI', 'ISP write traffic into the NoC (real-time, must not be starved).'], ['AXI', 'ISP 寫入 NoC 的流量（即時性，不能被餓死）。']);
  def('link.edge.ddrlink', ['dma-buf', 'Kernel buffer-sharing framework: one physical buffer, many devices, fd-passing + fences.'], ['dma-buf', '核心的緩衝共享框架：一份實體緩衝、多個裝置使用，以 fd 傳遞 + fence 同步。']);
  def('link.edge.npulink', ['import fd', 'NPU driver imports the exported dma-buf fd (DRM PRIME) instead of copying pixels.'], ['import fd', 'NPU 驅動 import 匯出的 dma-buf fd（DRM PRIME），不複製像素。']);
  def('link.edge.canlink', ['CAN FD bus', 'Arbitration at 500 kbit/s, data phase at 2 Mbit/s after BRS. Needs 120 Ω at both ends. Click for bit-level view.'], ['CAN FD 匯流排', '仲裁段 500 kbit/s，BRS 後資料段 2 Mbit/s。兩端都要 120 Ω 終端。點擊看位元級波形。']);

  /* ---------------- Lv.6 AI cluster ---------------- */
  def('node.ai.cpu', ['Host CPU', 'Orchestrates training: launches kernels, posts RDMA work requests, runs the collective library control path.'], ['主機 CPU', '負責調度訓練：啟動 kernel、送出 RDMA work request、跑集合通訊函式庫的控制路徑。']);
  def('node.ai.hostmem', ['Host DRAM', 'Pinned (page-locked) buffers; only used for bounce copies when GPUDirect is unavailable.'], ['主機 DRAM', '鎖頁（pinned）緩衝區；只有 GPUDirect 不可用時才拿來繞道複製。']);
  def('node.ai.bmc', ['BMC', 'Baseboard Management Controller: independent SoC that monitors sensors over SMBus/I2C, controls fans/power, exposes IPMI and Redfish.'], ['BMC', '基板管理控制器：獨立 SoC，透過 SMBus/I2C 監控感測器、控制風扇/電源，提供 IPMI 與 Redfish。']);
  def('node.ai.sw', ['PCIe Gen5 / CXL switch', 'Fans out PCIe lanes to GPUs and NICs; enables peer-to-peer and CXL.mem memory expansion/pooling.'], ['PCIe Gen5 / CXL 交換器', '把 PCIe lane 分給 GPU 與 NIC；支援 P2P 與 CXL.mem 記憶體擴充/池化。']);
  def('node.ai.gpus', ['8× GPU / TPU', 'Accelerators connected all-to-all by NVLink/NVSwitch; each has HBM stacks. Hover a GPU later in the GPU visualizer for SM details.'], ['8× GPU / TPU', '以 NVLink/NVSwitch 全互連的加速器，各自有 HBM。SM 細節請點 HBM / SM 連線看 GPU 視覺化。']);
  def('node.ai.nic', ['RDMA NIC', 'Network adapter implementing RoCEv2/InfiniBand transport in hardware; DMA-reads GPU memory directly with GPUDirect.'], ['RDMA 網卡', '以硬體實作 RoCEv2/InfiniBand 傳輸的網卡；搭配 GPUDirect 直接 DMA 讀 GPU 記憶體。']);
  def('node.ai.cpo', ['CPO optical engine', 'Co-packaged optics: lasers/modulators next to the switch ASIC, converting PAM4 electrical lanes to light with shorter, lower-power electrical traces.'], ['CPO 光引擎', '共封裝光學：雷射/調變器緊貼交換晶片，把 PAM4 電訊號轉成光，電走線更短、功耗更低。']);
  def('node.ai.fabric', ['Optical fabric', 'Spine/leaf network connecting racks for data-parallel / pipeline-parallel training.'], ['光纖網路', '連接各機櫃的 spine/leaf 網路，用於資料平行 / 管線平行訓練。']);
  def('node.ai.hbm', ['HBM3e stacks', 'High-Bandwidth Memory: DRAM dies stacked on the GPU package with a 1024-bit interface per stack; several TB/s total.'], ['HBM3e 記憶體堆疊', '高頻寬記憶體：DRAM 晶粒堆疊在 GPU 封裝上，每疊 1024-bit 介面，總頻寬數 TB/s。']);
  def('link.ai.pcie5', ['PCIe Gen5 / CXL', 'Host ↔ switch link; CXL adds cache-coherent (CXL.cache) and memory (CXL.mem) protocols on the same PHY.'], ['PCIe Gen5 / CXL', '主機 ↔ 交換器連結；CXL 在同一個 PHY 上加入快取一致（CXL.cache）與記憶體（CXL.mem）協定。']);
  def('link.ai.swgpu', ['PCIe P2P', 'Peer-to-peer path from GPUs through the switch (needs ACS/ATS configured correctly).'], ['PCIe P2P', 'GPU 經交換器的點對點路徑（需正確設定 ACS/ATS）。']);
  def('link.ai.swnic', ['PCIe → NIC', 'NIC DMA traffic through the switch.'], ['PCIe → 網卡', '網卡經交換器的 DMA 流量。']);
  def('link.ai.p2p', ['GPUDirect RDMA', 'Zero-copy path: NIC reads/writes GPU memory directly; the CPU only posts work requests.'], ['GPUDirect RDMA', '零拷貝路徑：網卡直接讀寫 GPU 記憶體；CPU 只送出 work request。']);
  def('link.ai.bounce', ['Bounce copy', 'Fallback path: GPU → host DRAM → NIC, two extra copies.'], ['繞道複製', '退回路徑：GPU → 主機 DRAM → 網卡，多兩次複製。']);
  def('link.ai.cpucopy', ['memcpy', 'CPU copying between buffers: burns cores and DRAM bandwidth.'], ['memcpy', 'CPU 在緩衝區之間複製：耗核心與 DRAM 頻寬。']);
  def('link.ai.nvlink', ['NVLink', 'GPU-to-GPU links (via NVSwitch) for all-reduce / all-gather collectives, far faster than PCIe.'], ['NVLink', 'GPU 之間（經 NVSwitch）的連結，用於 all-reduce / all-gather，比 PCIe 快很多。']);
  def('link.ai.serdes', ['224G SerDes', 'Serializer/deserializer lanes with equalization (FFE/CTLE/DFE) driving PAM4 signals.'], ['224G SerDes', '帶等化（FFE/CTLE/DFE）的序列/解串 lane，驅動 PAM4 訊號。']);
  def('link.ai.optical', ['Optical PAM4', '4-level pulse-amplitude modulation on light: 2 bits/symbol; needs KP4 RS-FEC.'], ['光學 PAM4', '光上的 4 位準脈幅調變：每符號 2 位元；需要 KP4 RS-FEC。']);
  def('link.ai.smbus', ['SMBus', 'I2C-derived management bus (timeouts, PEC, ALERT#) used by the BMC to read temperatures/voltages.'], ['SMBus', '源自 I2C 的管理匯流排（逾時、PEC、ALERT#），BMC 用來讀溫度/電壓。']);
  def('link.ai.hbm', ['HBM / SM', 'GPU internals: streaming multiprocessors, warps, memory hierarchy, occupancy. Click to open the GPU visualizer.'], ['HBM / SM', 'GPU 內部：SM、warp、記憶體階層、佔用率。點擊打開 GPU 視覺化。']);

  /* ---------------- generic ---------------- */
  def('metric.thr', ['Throughput', 'Operations actually served per second (min of offered load and capacity) and the matching bandwidth.'], ['吞吐量', '每秒實際完成的操作數（需求與容量取小者）及對應頻寬。']);
  def('metric.lat', ['Latency', 'Average time per operation from an M/M/1-style queue, capped by Little\'s law (QD / throughput); p99 approximates the tail.'], ['延遲', '以 M/M/1 排隊估計每個操作的平均時間，上限為 Little\'s law（QD / 吞吐）；p99 近似尾端延遲。']);
  def('metric.irq', ['Interrupt rate', 'Hardware interrupts per second the host has to service. Too many = interrupt storm; polling trades interrupts for CPU spin.'], ['中斷率', '主機每秒要處理的硬體中斷數。太多 = 中斷風暴；輪詢用 CPU 空轉換取較少中斷。']);
  def('metric.cpu', ['CPU load', 'Share of the CPU budget used by ISR/DPC/softirq work, copies and polling. 100% + LIVELOCK means only interrupts run.'], ['CPU 負載', 'ISR/DPC/softirq、複製與輪詢佔用的 CPU 比例。100% + LIVELOCK 代表只剩中斷在跑。']);
  def('metric.queue', ['Queue occupancy', 'Average outstanding requests (Little\'s law L = λ·W) vs queue depth; ρ = offered / capacity.'], ['佇列佔用', '平均未完成請求數（Little\'s law L = λ·W）對比佇列深度；ρ = 需求 / 容量。']);
  def('metric.drops', ['Backpressure', 'Offered load the system cannot absorb (requests rejected, delayed or dropped).'], ['背壓 / 丟棄', '系統吃不下的需求（被拒絕、延後或丟掉的請求）。']);
  def('param.clockMHz', ['Clock frequency', 'Main clock of the tier\'s key engine (MCU core, touch DSP, drive SoC, SSD controller, ISP, NIC). Also the DVFS target.'], ['時脈頻率', '該層級關鍵引擎的主時脈（MCU、觸控 DSP、硬碟 SoC、SSD 控制器、ISP、網卡），也是 DVFS 的目標時脈。']);
  def('param.packetRateKHz', ['Packet rate', 'Offered load in thousands of operations per second; the meaning per tier is shown under the field.'], ['封包速率', '需求負載，單位為每秒千次操作；各層級的意義寫在欄位下方。']);
  def('param.queueDepth', ['Queue depth', 'Maximum outstanding requests (SQ depth, NCQ tags, FIFO slots, buffers in flight). Deeper queues raise throughput until latency explodes.'], ['佇列深度', '最大未完成請求數（SQ 深度、NCQ tag、FIFO 格數、在途緩衝）。加深可提高吞吐，直到延遲爆炸。']);
  def('ring.user', ['User space', 'Applications and user-mode drivers/libraries (Ring 3 / EL0).'], ['使用者空間', '應用程式與使用者態驅動/函式庫（Ring 3 / EL0）。']);
  def('ring.kernel', ['Kernel space', 'OS kernel and drivers (Ring 0 / EL1).'], ['核心空間', '作業系統核心與驅動（Ring 0 / EL1）。']);
  def('ring.irq', ['Interrupt path', 'Where the hardware interrupt is handled and deferred.'], ['中斷路徑', '硬體中斷在哪裡被處理、在哪裡延後處理。']);
  def('ring.firmware', ['Firmware / platform', 'ACPI tables, Device Tree or PCI enumeration that tell the OS what hardware exists.'], ['韌體 / 平台描述', 'ACPI 表、Device Tree 或 PCI 列舉，告訴 OS 有哪些硬體。']);
  def('ring.device', ['Device firmware', 'Code running on the device itself (MCU, SSD controller, NIC, touch IC).'], ['裝置韌體', '跑在裝置本身的程式（MCU、SSD 控制器、網卡、觸控 IC）。']);
  def('ring.bmc', ['BMC', 'Out-of-band management controller.'], ['BMC', '頻外管理控制器。']);
  def('irq.dev', ['Device interrupt', 'MSI/MSI-X is a memory write from the device; legacy INTx/GPIO is a wire.'], ['裝置中斷', 'MSI/MSI-X 是裝置發出的記憶體寫入；傳統 INTx/GPIO 是一條實體線。']);
  def('irq.isr', ['ISR @ DIRQL', 'Windows interrupt service routine at device IRQL: acknowledge the device, queue a DPC, return quickly.'], ['ISR @ DIRQL', 'Windows 中斷服務常式，執行在裝置 IRQL：確認裝置、排入 DPC、盡快返回。']);
  def('irq.dpc', ['DPC @ DISPATCH_LEVEL', 'Deferred procedure call: completes I/O; cannot block or touch pageable memory.'], ['DPC @ DISPATCH_LEVEL', '延遲程序呼叫：完成 I/O；不能阻塞、不能碰可分頁記憶體。']);
  def('irq.passive', ['PASSIVE_LEVEL', 'Work items / threads that may block (e.g. SPB/I2C I/O).'], ['PASSIVE_LEVEL', '可以阻塞的 work item / 執行緒（例如 SPB/I2C I/O）。']);
  def('irq.top', ['Top half (hardirq)', 'Linux interrupt handler: runs with the line masked, must be short, cannot sleep.'], ['Top half（hardirq）', 'Linux 中斷處理函式：執行時該線被遮蔽，必須很短、不能睡眠。']);
  def('irq.bottom', ['Bottom half', 'softirq / tasklet / NAPI / threaded IRQ: deferred work after the top half. Threaded IRQs can sleep.'], ['Bottom half', 'softirq / tasklet / NAPI / threaded IRQ：top half 之後延後的工作。threaded IRQ 可以睡眠。']);
  def('irq.process', ['Process context', 'workqueues and kernel threads: full sleeping context.'], ['行程上下文', 'workqueue 與核心執行緒：可以完整睡眠的上下文。']);
  def('ui.slice', ['v0.1 vertical slice', 'Standalone single-file NVMe / PCIe DMA simulator with a register inspector and debugger-style controls.'], ['v0.1 垂直切片', '獨立的單檔 NVMe / PCIe DMA 模擬器，含暫存器檢視器與除錯器式控制。']);
  ['mcu', 'touch', 'hdd', 'ssd', 'edge', 'ai'].forEach((id) => {
    const en = { mcu: 'Microwatt–milliwatt embedded control and data acquisition.', touch: 'Consumer touch panel: analog sensing + DSP + HID.', hdd: 'Mechanical storage: servo control, NCQ and read-channel ECC.', ssd: 'Flash storage and PCIe DMA: queues, FTL and GC.', edge: 'Camera pipelines, zero-copy buffers and vehicle buses.', ai: 'Megawatt-scale accelerators, RDMA and optics.' }[id];
    const z = { mcu: '微瓦～毫瓦級的嵌入式控制與資料擷取。', touch: '消費性觸控面板：類比感測 + DSP + HID。', hdd: '機械式儲存：伺服控制、NCQ 與讀取通道 ECC。', ssd: '快閃儲存與 PCIe DMA：佇列、FTL 與 GC。', edge: '鏡頭管線、零拷貝緩衝與車用匯流排。', ai: '百萬瓦級加速器、RDMA 與光通訊。' }[id];
    def(`tier.${id}`, ['', en], ['', z]);
  });

  /* ---------------- tooltip engine ---------------- */
  // Plain tips follow the mouse. Rich cards (diagram blocks / buses, enriched by
  // js/hoverCards.js) stay put so the mouse can move into them and use the buttons;
  // clicking a block pins its card until the next click elsewhere.
  let tip, current = null, pinned = false, rich = false, hideTimer = 0;
  function lookup(el) {
    if (el.dataset.tipText) return ['', el.dataset.tipText];
    const g = G[el.dataset.tip];
    if (!g) return null;
    return I18N.zh ? g.zh : g.en;
  }
  function place(x, y) {
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y + 16;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > window.innerHeight - 8) top = Math.max(8, window.innerHeight - r.height - 8);
    tip.style.left = `${Math.max(8, left)}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  }
  function show(el, x, y) {
    const v = lookup(el);
    if (!v) return;
    clearTimeout(hideTimer);
    current = el;
    pinned = false;
    tip.replaceChildren();
    if (v[0]) { const b = document.createElement('b'); b.textContent = v[0]; tip.append(b); }
    const p = document.createElement('span'); p.textContent = v[1]; tip.append(p);
    const api = window.CoreFlowGlossary;
    rich = !!(api && api.enrich && api.enrich(el, el.dataset.tip, tip));
    tip.classList.toggle('rich', rich);
    tip.classList.remove('pinned');
    tip.hidden = false;
    place(x, y);
  }
  function hide() { clearTimeout(hideTimer); current = null; pinned = false; if (tip) { tip.hidden = true; tip.classList.remove('pinned'); } }
  const hideSoon = () => { clearTimeout(hideTimer); hideTimer = setTimeout(() => { if (!pinned) hide(); }, rich ? 260 : 0); };

  function init() {
    tip = document.getElementById('tooltip');
    if (!tip) return;
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;          // touch is handled on pointerdown below
      if (tip.contains(e.target)) { clearTimeout(hideTimer); return; }
      const el = e.target.closest && e.target.closest('[data-tip],[data-tip-text]');
      if (pinned) return;
      if (el && el !== current) show(el, e.clientX, e.clientY);
      else if (el) clearTimeout(hideTimer);
      else if (current) hideSoon();
    });
    // touch: a tap shows the explanation and keeps it until the next tap elsewhere or a scroll
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (tip.contains(e.target)) return;             // let buttons inside the card work
      const el = e.target.closest && e.target.closest('[data-tip],[data-tip-text]');
      if (el && el !== current) show(el, e.clientX, e.clientY);
      else if (current) hide();
    });
    // click on a diagram block pins its card; a click anywhere else unpins
    document.addEventListener('click', (e) => {
      if (tip.contains(e.target)) return;
      const el = e.target.closest && e.target.closest('[data-tip^="node."]');
      if (el) {
        if (current !== el) show(el, e.clientX, e.clientY);
        pinned = true;
        tip.classList.add('pinned');
        return;
      }
      if (pinned) hide();
    });
    document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' && current && !tip.hidden && !rich && !pinned) place(e.clientX, e.clientY); });
    document.addEventListener('pointerout', (e) => {
      if (e.pointerType === 'touch' || !current || pinned) return;
      if (current.contains(e.relatedTarget) || tip.contains(e.relatedTarget)) return;
      hideSoon();
    });
    tip.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && !pinned) hideSoon(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) hide(); });
    document.addEventListener('focusin', (e) => {
      if (tip.contains(e.target)) return;
      const el = e.target.closest && e.target.closest('[data-tip]');
      if (el) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.bottom); }
    });
    document.addEventListener('focusout', (e) => { if (!pinned && !tip.contains(e.relatedTarget)) hideSoon(); });
    window.addEventListener('scroll', () => { if (!pinned) hide(); }, { passive: true });
    // ?tip=<key> pins a tooltip on that element (demos / screenshots)
    const pin = new URLSearchParams(location.search).get('tip');
    if (pin) {
      setTimeout(() => {
        const el = document.querySelector(`[data-tip="${CSS.escape(pin)}"]`);
        if (el) { const r = el.getBoundingClientRect(); show(el, r.left + r.width * 0.6, r.top + r.height * 0.6); pinned = true; tip.classList.add('pinned'); }
      }, 300);
    }
  }

  window.CoreFlowGlossary = { G, def, show, hide };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
