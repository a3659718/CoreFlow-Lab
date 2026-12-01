/* =====================================================================
 * CoreFlow Lab: spec chapter map
 * ---------------------------------------------------------------------
 * "Which spec, which chapter do I open when this interface misbehaves?"
 * Section titles are the stable anchor; numbers are given only where they
 * are well established for the named revision and can shift between
 * revisions, so search the PDF for the title.
 *
 * Used by: the visualizer panel (selected interface), fault cards and
 * the knowledge base ("Spec chapter map" category).
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  if (!CF) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e };
  const tr = I18N.tr;
  const L = (en, zh) => [en, zh];
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);

  /** spec key → { name, access, refs: [[section, when]] } */
  const SPECS = {
    i2c: { name: 'NXP UM10204: I²C-bus specification and user manual (Rev. 6 / 7)', access: L('free from NXP', '免費，NXP 官網'),
      refs: [
        ['3.1.4 START and STOP conditions', L('missing STOP, glitches seen as START, repeated-START register reads', '少了 STOP、雜訊被當成 START、用 repeated START 讀暫存器')],
        ['3.1.6 Acknowledge (ACK) and Not Acknowledge (NACK)', L('the five reasons a target NAKs: read this first on any NAK', '目標裝置會 NAK 的五種原因：任何 NAK 先看這節')],
        ['3.1.8 Arbitration / 3.1.7 Clock synchronization', L('multi-controller buses, lost arbitration errors', '多控制器匯流排、仲裁失敗錯誤')],
        ['3.1.9 Clock stretching', L('target holds SCL low; controller times out or ignores it', '目標裝置拉住 SCL；控制器逾時或沒處理')],
        ['3.1.10 The slave (target) address and R/W bit', L('7-bit vs 8-bit address confusion (0x50 vs 0xA0)', '7-bit 與 8-bit 位址搞混（0x50 vs 0xA0）')],
        ['3.1.16 Bus clear', L('SDA stuck low after a reset mid-transfer: 9 clocks + STOP', '傳輸中被 reset 後 SDA 卡低：送 9 個 clock + STOP')],
        ['6 Electrical specifications and timing (SDA / SCL characteristics table)', L('t_r, t_SU;DAT, t_HD;DAT, t_LOW / t_HIGH violations on the scope', '示波器上看到 t_r、t_SU;DAT、t_HD;DAT、t_LOW / t_HIGH 違規')],
        ['7.1 Pull-up resistor sizing', L('Rp min / max from rise time and sink current', '依上升時間與灌電流算 Rp 最小 / 最大值')]] },
    smbus: { name: 'System Management Bus (SMBus) Specification 3.x + PMBus Part II', access: L('free (smbus.org / pmbus.org)', '免費（smbus.org / pmbus.org）'),
      refs: [
        [L('Timeouts (T_TIMEOUT, T_LOW:SEXT)', 'Timeouts（T_TIMEOUT、T_LOW:SEXT）'), L('a device resets its interface after ~25–35 ms of SCL low', 'SCL 拉低約 25–35 ms 後裝置會重置介面')],
        ['Packet Error Checking (PEC)', L('CRC-8 mismatches on telemetry reads', '讀取遙測時 CRC-8 不符')],
        [L('Bus protocols (Read Byte / Read Word / Block Read)', 'Bus protocols（Read Byte / Read Word / Block Read）'), L('which transaction format a sensor or VR expects', '感測器或電源 VR 期望哪種交易格式')],
        ['PMBus Part II: command codes (READ_TEMPERATURE_1, STATUS_WORD …)', L('decoding VR / PSU faults and telemetry formats (LINEAR11, VOUT_MODE)', '解碼電源 VR / PSU 錯誤與遙測格式（LINEAR11、VOUT_MODE）')]] },
    spi: { name: L('SPI: no formal standard. Device datasheet + MCU reference manual', 'SPI：沒有正式標準，看裝置資料手冊 + MCU 參考手冊'), access: L('vendor documents', '廠商文件'),
      refs: [
        [L('Device datasheet: SPI timing characteristics / timing diagram', '裝置資料手冊：SPI timing characteristics / 時序圖'), L('t_SU / t_H / t_V (clock-to-out), CS setup and hold, max SCLK for reads', 't_SU / t_H / t_V（clock-to-out）、CS setup/hold、讀取最高 SCLK')],
        [L('Device datasheet: supported SPI modes (CPOL / CPHA)', '裝置資料手冊：支援的 SPI 模式（CPOL / CPHA）'), L('data shifted by one bit, every byte doubled or halved', '資料錯一位元、每個 byte 剛好兩倍或一半')],
        [L('MCU reference manual: SPI chapter, "Clock phase and polarity" and "Data frame format"', 'MCU 參考手冊：SPI 章節的「Clock phase and polarity」與「Data frame format」'), L('controller configuration, bit order, frame size', '控制器設定、位元順序、訊框大小')],
        [L('MCU reference manual: SPI "Communication using DMA" and error flags (OVR, MODF)', 'MCU 參考手冊：SPI「Communication using DMA」與錯誤旗標（OVR、MODF）'), L('overruns at high clock without DMA', '高時脈沒用 DMA 時發生 overrun')],
        ['JEDEC JESD216 (SFDP) for SPI NOR flash', L('auto-detecting flash size, quad mode, erase sizes', '自動偵測 flash 容量、quad 模式、抹除大小')]] },
    uart: { name: L('UART: MCU reference manual (USART chapter); TIA-232-F / TIA-485-A for the line', 'UART：MCU 參考手冊（USART 章節）；線路看 TIA-232-F / TIA-485-A'), access: L('vendor documents / TIA', '廠商文件 / TIA'),
      refs: [
        [L('USART: "Baud rate generation"', 'USART：「Baud rate generation」'), L('divisor, fractional baud, oversampling by 8 or 16', '除數、小數鮑率、8 或 16 倍過取樣')],
        [L('USART: "Tolerance of the USART receiver to clock deviation"', 'USART：「Tolerance of the USART receiver to clock deviation」'), L('framing errors only at high baud rates', '只有高鮑率才出現 framing error')],
        [L('USART: error flags (overrun, framing, noise, parity)', 'USART：錯誤旗標（overrun、framing、noise、parity）'), L('which error you have and how to clear it', '判斷是哪種錯誤以及怎麼清除')],
        [L('USART: "Hardware flow control (RTS / CTS)" and idle-line detection', 'USART：「Hardware flow control（RTS / CTS）」與 idle-line 偵測'), L('lost bytes under load; variable-length DMA reception', '負載高時掉 byte；DMA 接收變長封包')]] },
    can: { name: 'ISO 11898-1:2015 (CAN / CAN FD data link) · ISO 11898-2:2016 (HS transceiver) · Bosch CAN 2.0 / CAN FD 1.0', access: L('ISO paid; Bosch documents free', 'ISO 需付費；Bosch 文件免費'),
      refs: [
        [L('Frame formats / bit stuffing', '訊框格式 / 位元填充'), L('decoding frames on a scope, stuff errors', '在示波器上解碼訊框、填充錯誤')],
        [L('Error detection and signalling (bit, stuff, CRC, form, ACK errors)', '錯誤偵測與通報（bit、stuff、CRC、form、ACK 錯誤）'), L('which error type the controller reports (ESR / ECR registers)', '控制器回報哪種錯誤（ESR / ECR 暫存器）')],
        ['Fault confinement (TEC / REC, error passive, bus-off)', L('a node goes bus-off; recovery after 128 × 11 recessive bits', '節點 bus-off；需 128 × 11 個隱性位元才恢復')],
        [L('Bit timing requirements (sync, prop, phase segments, SJW, sample point)', '位元時序需求（sync、prop、phase 段、SJW、取樣點）'), L('errors only with long cables or mixed oscillators', '只有長線或不同晶振混用時才出錯')],
        [L('ISO 11898-2: termination and bus topology; CiA 601 for CAN FD system design', 'ISO 11898-2：終端與拓樸；CAN FD 系統設計看 CiA 601'), L('reflections, stubs, missing 120 Ω, transceiver loop delay at 5 Mbit/s', '反射、支線、少了 120 Ω、5 Mbit/s 下收發器迴路延遲')]] },
    usb: { name: 'Universal Serial Bus Specification Revision 2.0 (+ USB 3.2 for SuperSpeed)', access: L('free (usb.org)', '免費（usb.org）'),
      refs: [
        ['Ch. 7 Electrical: 7.1.7.3 Connect and Disconnect Signaling, 7.1.7.5 Reset Signaling', L('device not detected, HS chirp fails, falls back to full speed', '偵測不到裝置、HS chirp 失敗、退回 full speed')],
        ['Ch. 7: 7.1.11 Data Signaling Rate', L('crystal tolerance (FS ±0.25 %, HS ±500 ppm); random CRC / PID errors', '晶振容許誤差（FS ±0.25%、HS ±500 ppm）；隨機 CRC / PID 錯誤')],
        ['Ch. 7: 7.2 Power Distribution', L('100 mA before configuration, bMaxPower, suspend current', '設定前 100 mA、bMaxPower、休眠電流')],
        ['Ch. 8 Protocol Layer: packet formats, control transfers', L('reading a bus-analyser trace (SETUP / DATA / handshake, NAK / STALL)', '看懂分析儀擷取（SETUP / DATA / handshake、NAK / STALL）')],
        ['Ch. 9 USB Device Framework: 9.1 Device States, 9.2.6 Request Processing', L('enumeration timeouts (data stage 500 ms, SET_ADDRESS 50 ms)', '列舉逾時（資料階段 500 ms、SET_ADDRESS 50 ms）')],
        ['Ch. 9: 9.4 Standard Device Requests, 9.6 Standard USB Descriptor Definitions', L('descriptor read fails or a driver does not bind', '描述符讀取失敗或驅動沒綁上')],
        ['USB CDC 1.2 + PSTN Subclass (ACM) / Device Class Definition for HID 1.11', L('virtual COM port and HID class requests, report descriptors', '虛擬 COM port 與 HID 類別請求、report descriptor')]] },
    hidi2c: { name: 'Microsoft HID over I²C Protocol Specification (v1.0)', access: L('free (Microsoft)', '免費（Microsoft）'),
      refs: [
        [L('HID Descriptor and Report Descriptor retrieval', 'HID Descriptor 與 Report Descriptor 取得'), L('touch controller not recognised, wrong report length', '觸控控制器沒被辨識、report 長度錯誤')],
        [L('Interrupt line behaviour (level-triggered, de-asserted after the read)', '中斷線行為（準位觸發，讀完才釋放）'), L('interrupt storm: INT stays asserted because input reports are not read', '中斷風暴：沒讀 input report，INT 一直維持觸發')],
        ['Requests: RESET, GET_REPORT, SET_REPORT, SET_POWER', L('device stuck after resume; power-state handling', '恢復後裝置卡住；電源狀態處理')]] },
    pcie: { name: 'PCI Express Base Specification (Rev. 4.0 – 6.x)', access: L('PCI-SIG members; MindShare books are a good substitute', 'PCI-SIG 會員；MindShare 的書是不錯的替代'),
      refs: [
        ['Ch. 2 Transaction Layer: TLP formats, Transaction Ordering, Ordering and Receive Buffer Flow Control', L('posted vs non-posted, completion timeouts, credit starvation, read-after-write flush', 'posted vs non-posted、completion 逾時、credit 不足、寫後讀 flush')],
        ['Ch. 3 Data Link Layer: ACK/NAK protocol, replay', L('correctable errors (Bad TLP, Bad DLLP, Replay Timer Timeout)', '可修正錯誤（Bad TLP、Bad DLLP、Replay Timer Timeout）')],
        ['Ch. 4 Physical Layer Logical Block: LTSSM state descriptions, equalization', L('link trains at lower speed or width, stuck in Polling / Recovery', '連結訓練成較低速度或寬度、卡在 Polling / Recovery')],
        ['Ch. 5 Power Management: ASPM L0s / L1, L1 PM Substates', L('latency spikes or link drops after enabling ASPM', '開啟 ASPM 後延遲突增或連結斷掉')],
        ['Ch. 6 System Architecture: Interrupt support (MSI / MSI-X), Error Signaling and Logging (AER), Reset rules (FLR)', L('no interrupts, AER error decoding, function-level reset recovery', '沒有中斷、解碼 AER 錯誤、FLR 復原')],
        ['Ch. 7 Software Initialization and Configuration: Command / Status registers, PCIe Capability (Link Status, Device Control MPS / MRRS), MSI-X and AER capabilities', L('Bus Master Enable off, LnkSta width / speed, payload sizes', 'Bus Master Enable 沒開、LnkSta 寬度 / 速度、payload 大小')]] },
    nvme: { name: 'NVM Express Base Specification 2.0 (+ NVMe over PCIe Transport Specification)', access: L('free (nvmexpress.org)', '免費（nvmexpress.org）'),
      refs: [
        [L('Controller Registers (CAP, CC, CSTS, AQA / ASQ / ACQ, doorbells)', 'Controller Registers（CAP、CC、CSTS、AQA / ASQ / ACQ、門鈴）'), L('controller never becomes ready (CSTS.RDY), fatal status (CSTS.CFS)', '控制器一直沒 ready（CSTS.RDY）、致命狀態（CSTS.CFS）')],
        ['Controller Initialization / Controller Shutdown / Resets', L('init sequence order, CAP.TO timeout, shutdown on suspend', '初始化順序、CAP.TO 逾時、休眠時的 shutdown')],
        [L('Submission / Completion Queue Entry and the Phase Tag', 'Submission / Completion Queue Entry 與 Phase Tag'), L('lost or duplicated completions, head / tail doorbell bugs', '完成項遺失或重複、head / tail 門鈴 bug')],
        [L('Status Code values (Generic, Command Specific, Media and Data Integrity)', 'Status Code 值（Generic、Command Specific、Media and Data Integrity）'), L('decoding an error completion', '解碼錯誤的完成項')],
        [L('Set Features: Interrupt Coalescing (FID 08h) and Interrupt Vector Configuration', 'Set Features：Interrupt Coalescing（FID 08h）與 Interrupt Vector Configuration'), L('interrupt storms at high IOPS', '高 IOPS 下的中斷風暴')],
        [L('Dataset Management (Deallocate) and Error Reporting and Recovery', 'Dataset Management（Deallocate）與錯誤回報及復原'), L('GC pressure when the host never trims; timeout handling', '主機從不 trim 時的 GC 壓力；逾時處理')]] },
    sata: { name: 'Serial ATA Revision 3.x + Serial ATA AHCI 1.3.1 + ATA/ATAPI Command Set (ACS)', access: L('AHCI free (Intel); SATA-IO / INCITS paid', 'AHCI 免費（Intel）；SATA-IO / INCITS 需付費'),
      refs: [
        [L('SATA: OOB signaling and speed negotiation', 'SATA：OOB 訊號與速度協商'), L('drive not detected or links at 1.5 Gbit/s', '偵測不到硬碟或只連到 1.5 Gbit/s')],
        [L('SATA: Native Command Queuing (FPDMA QUEUED, SDB FIS)', 'SATA：Native Command Queuing（FPDMA QUEUED、SDB FIS）'), L('NCQ disabled, queue depth 1, NCQ error recovery (READ LOG EXT 10h)', 'NCQ 被關掉、佇列深度 1、NCQ 錯誤復原（READ LOG EXT 10h）')],
        [L('AHCI: Port registers (PxIS, PxSERR, PxCI, PxSACT, PxTFD)', 'AHCI：Port 暫存器（PxIS、PxSERR、PxCI、PxSACT、PxTFD）'), L('decoding libata / storahci error messages', '解碼 libata / storahci 錯誤訊息')],
        [L('ACS: SMART / device statistics logs', 'ACS：SMART / 裝置統計 log'), L('reallocated sectors, interface CRC error count (cabling)', '重新配置磁區、介面 CRC 錯誤數（線材問題）')]] },
    onfi: { name: 'Open NAND Flash Interface (ONFI) Specification 4.x / 5.x', access: L('free (onfi.org)', '免費（onfi.org）'),
      refs: [
        [L('Initialization (power-on, RESET FFh) and Read Parameter Page', 'Initialization（上電、RESET FFh）與 Read Parameter Page'), L('device not detected, wrong geometry or timing mode', '偵測不到元件、幾何或時序模式錯誤')],
        [L('Read Status / Read Status Enhanced', 'Read Status / Read Status Enhanced'), L('polling ready / busy, program or erase FAIL bit', '輪詢 ready / busy、program 或 erase 的 FAIL 位元')],
        [L('Timing parameters (tR, tPROG, tBERS, tWB, tWHR …)', '時序參數（tR、tPROG、tBERS、tWB、tWHR…）'), L('latency budget, too-short waits after commands', '延遲預算、命令後等待時間太短')],
        [L('NV-DDR2 / NV-DDR3 interface, ZQ calibration and data training', 'NV-DDR2 / NV-DDR3 介面、ZQ 校正與資料訓練'), L('bit errors only at high interface speed', '只有高速介面時才出現位元錯誤')]] },
    csi2: { name: 'MIPI CSI-2 + MIPI D-PHY / C-PHY (+ SerDes datasheet, e.g. GMSL)', access: L('MIPI members; sensor / SerDes datasheets', 'MIPI 會員；感測器 / SerDes 資料手冊'),
      refs: [
        [L('CSI-2: Low Level Protocol (packet header, ECC, payload CRC)', 'CSI-2：Low Level Protocol（封包 header、ECC、payload CRC）'), L('ECC / CRC errors reported by the receiver', '接收端回報 ECC / CRC 錯誤')],
        [L('CSI-2: Lane Distribution and Merging', 'CSI-2：Lane Distribution and Merging'), L('wrong lane count or lane order, garbled image', 'lane 數或順序錯誤、影像亂掉')],
        [L('CSI-2: Virtual Channel and Data Type', 'CSI-2：Virtual Channel 與 Data Type'), L('frames dropped or routed to the wrong pipeline', 'frame 被丟棄或送到錯的管線')],
        [L('D-PHY: HS transmission timing (T_HS-SETTLE, T_CLK-*) and skew calibration', 'D-PHY：HS 傳輸時序（T_HS-SETTLE、T_CLK-*）與 skew calibration'), L('errors only at high data rates or with long cables', '只有高速率或長線時才出錯')],
        [L('SerDes datasheet: link lock, video timing, back-channel I²C', 'SerDes 資料手冊：link lock、影像時序、反向 I²C'), L('link drops, camera not detected through the serializer', '連結中斷、透過序列器偵測不到鏡頭')]] },
    dma: { name: L('Linux DMA API docs + Arm Architecture Reference Manual (caches) + core TRM', 'Linux DMA API 文件 + Arm 架構參考手冊（快取）+ 核心 TRM'), access: L('free (kernel.org, developer.arm.com)', '免費（kernel.org、developer.arm.com）'),
      refs: [
        ['Documentation/core-api/dma-api.rst, dma-api-howto.rst', L('streaming vs coherent mappings, dma_sync_* rules, CONFIG_DMA_API_DEBUG', 'streaming vs coherent 映射、dma_sync_* 規則、CONFIG_DMA_API_DEBUG')],
        [L('Arm ARM: "Caches and memory hierarchy", cache maintenance instructions (DC CIVAC / IVAC)', 'Arm ARM：「Caches and memory hierarchy」、快取維護指令（DC CIVAC / IVAC）'), L('stale data in whole cache lines', '整條 cache line 是舊資料')],
        [L('Cortex-M7 TRM / CMSIS: cache maintenance (SCB_CleanDCache_by_Addr, InvalidateDCache)', 'Cortex-M7 TRM / CMSIS：快取維護（SCB_CleanDCache_by_Addr、InvalidateDCache）'), L('RX buffer shows old data on MCUs with D-cache', '有 D-cache 的 MCU 上 RX 緩衝是舊資料')],
        ['Documentation/memory-barriers.txt, Documentation/driver-api/dma-buf.rst', L('descriptor / doorbell ordering; zero-copy buffer sharing', '描述符 / 門鈴順序；零拷貝緩衝共享')],
        [L('FPGA DMA IP guide (e.g. AMD Xilinx PG195 DMA/Bridge Subsystem for PCIe)', 'FPGA DMA IP 文件（例如 AMD Xilinx PG195 DMA/Bridge Subsystem for PCIe）'), L('descriptor rings, C2H / H2C channels, writeback status', '描述符環、C2H / H2C 通道、writeback 狀態')]] },
    irq: { name: L('Linux generic IRQ docs + Arm GIC / ARMv7-M / ARMv8-M exception model', 'Linux 通用 IRQ 文件 + Arm GIC / ARMv7-M / ARMv8-M 例外模型'), access: L('free (kernel.org, developer.arm.com)', '免費（kernel.org、developer.arm.com）'),
      refs: [
        ['Documentation/core-api/genericirq.rst', L('flow handlers (level vs edge), threaded IRQs, IRQF_ONESHOT', 'flow handler（準位 vs 邊緣）、threaded IRQ、IRQF_ONESHOT')],
        [L('ARMv7-M / ARMv8-M ARM: Exception model, NVIC priority grouping', 'ARMv7-M / ARMv8-M ARM：例外模型、NVIC 優先權分組'), L('ISR never runs, wrong preemption, priority inversion with BASEPRI', 'ISR 不執行、搶占順序錯誤、BASEPRI 造成的優先權反轉')],
        [L('Arm GIC Architecture Specification (GICv3 / v4): interrupt handling and prioritization', 'Arm GIC 架構規格（GICv3 / v4）：中斷處理與優先權'), L('interrupt affinity, spurious IRQs, SPI vs LPI (MSI)', '中斷 affinity、假中斷、SPI vs LPI（MSI）')],
        ['Documentation/driver-api/pm/devices.rst, Documentation/power/runtime_pm.rst', L('wake IRQs, interrupts during suspend', '喚醒中斷、休眠期間的中斷')]] },
    ddr: { name: 'JEDEC DDR4 (JESD79-4) / DDR5 (JESD79-5) / LPDDR5 (JESD209-5) / HBM3 (JESD238)', access: L('free with JEDEC registration', 'JEDEC 註冊後免費'),
      refs: [
        [L('Initialization sequence and Mode Registers', '初始化流程與 Mode Register'), L('board does not boot after a DRAM change', '更換 DRAM 後開不了機')],
        [L('Training: write leveling, read / write training, DQS gating', '訓練：write leveling、讀寫訓練、DQS gating'), L('memory training failure codes in BIOS / SPL', 'BIOS / SPL 的記憶體訓練失敗碼')],
        [L('Refresh and temperature (tREFI, 2× refresh above 85 °C)', 'Refresh 與溫度（tREFI、85 °C 以上 2 倍 refresh）'), L('errors only when hot', '只有高溫才出錯')],
        [L('ZQ calibration, ODT and ECC (on-die ECC for DDR5)', 'ZQ 校正、ODT 與 ECC（DDR5 的 on-die ECC）'), L('marginal signal integrity, correctable error counts', '訊號完整性邊際、可修正錯誤計數')]] },
    eth: { name: 'IEEE 802.3 Ethernet + IBTA InfiniBand (RoCEv2 annex) + OIF CMIS (optical modules)', access: L('IEEE 802.3 free via IEEE GET; CMIS free (OIF)', 'IEEE 802.3 可經 IEEE GET 免費取得；CMIS 免費（OIF）'),
      refs: [
        ['IEEE 802.3 Clause 22 (MII, MDIO registers) / Clause 45 (MDIO extended)', L('PHY register access, link status, loopback', 'PHY 暫存器存取、連結狀態、loopback')],
        ['IEEE 802.3 Clause 28 / Clause 73: Auto-Negotiation', L('link comes up at the wrong speed or flaps', '連結速度錯誤或一直上下')],
        ['IEEE 802.3 Clause 91: RS-FEC (100GBASE-R)', L('pre-FEC BER, uncorrectable codewords before link drops', 'FEC 前 BER、連結斷前出現無法修正的碼字')],
        ['OIF CMIS: Module State Machine, Data Path State Machine, flags / monitors pages', L('optical module stuck in LowPwr, laser bias / temperature alarms', '光模組卡在 LowPwr、雷射偏壓 / 溫度告警')],
        ['IBTA Vol. 1 + RoCEv2 annex: transport, congestion control (ECN / CNP)', L('RDMA retransmits, PFC storms, throughput collapse', 'RDMA 重傳、PFC 風暴、吞吐崩潰')]] },
    gpu: { name: 'NVIDIA CUDA C++ Programming Guide + CUDA C++ Best Practices Guide + GPUDirect RDMA docs', access: L('free (docs.nvidia.com)', '免費（docs.nvidia.com）'),
      refs: [
        [L('Programming Guide: Hardware Implementation (SIMT architecture)', 'Programming Guide：Hardware Implementation（SIMT 架構）'), L('warp divergence, scheduling basics', 'warp 分歧、排程基礎')],
        [L('Best Practices: Memory Optimizations, Coalesced Access to Global Memory', 'Best Practices：Memory Optimizations、Coalesced Access to Global Memory'), L('low memory throughput from strided access', 'stride 存取造成記憶體吞吐低')],
        [L('Best Practices: Execution Configuration Optimizations, Occupancy', 'Best Practices：Execution Configuration Optimizations、Occupancy'), L('registers / shared memory limit resident warps', '暫存器 / shared memory 限制常駐 warp 數')],
        [L('GPUDirect RDMA documentation', 'GPUDirect RDMA 文件'), L('NIC ↔ GPU transfers bounce through host memory', 'NIC ↔ GPU 傳輸繞經主機記憶體')]] },
    adc: { name: L('ADC: MCU reference manual + datasheet electrical characteristics', 'ADC：MCU 參考手冊 + 資料手冊電氣特性'), access: L('vendor documents', '廠商文件'),
      refs: [
        [L('Datasheet: ADC characteristics table and the R_AIN / sampling-time equation', '資料手冊：ADC 特性表與 R_AIN / 取樣時間公式'), L('crosstalk between channels with high-impedance sources', '高阻抗訊號源造成通道串擾')],
        [L('Reference manual: ADC "Channel-wise programmable sampling time"', '參考手冊：ADC「Channel-wise programmable sampling time」'), L('choosing t_ACQ per channel', '每個通道選擇 t_ACQ')],
        [L('Reference manual: ADC oversampler, calibration and DMA modes', '參考手冊：ADC 過取樣器、校正與 DMA 模式'), L('offset errors, missing samples, noise', '偏移誤差、漏樣本、雜訊')]] },
    boot: { name: 'UEFI Specification + UEFI PI Specification + ACPI Specification + Devicetree Specification', access: L('free (uefi.org, devicetree.org)', '免費（uefi.org、devicetree.org）'),
      refs: [
        [L('UEFI PI: PEI and DXE phases (volumes 1–2)', 'UEFI PI：PEI 與 DXE 階段（第 1–2 卷）'), L('hangs at a POST code before / after memory init', '記憶體初始化前後卡在某個 POST code')],
        [L('UEFI: Boot Manager; Secure Boot and Driver Signing', 'UEFI：Boot Manager；Secure Boot and Driver Signing'), L('no boot device, Secure Boot violation', '找不到開機裝置、Secure Boot 違規')],
        [L('ACPI: Device Power Management objects (_PS0 / _PS3, _PRx) and Waking and Sleeping', 'ACPI：裝置電源管理物件（_PS0 / _PS3、_PRx）與 Waking and Sleeping'), L('device dead after resume, wake source problems', '恢復後裝置失效、喚醒來源問題')],
        [L('Devicetree Specification + kernel Documentation/devicetree/bindings', 'Devicetree 規格 + kernel 的 Documentation/devicetree/bindings'), L('driver never probes (compatible string, deferred probe)', '驅動從沒 probe（compatible 字串、deferred probe）')]] },
    axi: { name: 'Arm AMBA AXI and ACE Protocol Specification', access: L('free (developer.arm.com)', '免費（developer.arm.com）'),
      refs: [
        [L('Transaction ordering, outstanding transactions and IDs', '交易順序、未完成交易與 ID'), L('bandwidth lower than expected, deadlocks in interconnects', '頻寬低於預期、互連死結')],
        [L('QoS signaling (AxQOS) and the interconnect QoS registers', 'QoS 訊號（AxQOS）與互連 QoS 暫存器'), L('a real-time master (ISP, display) starves', '即時 master（ISP、顯示）被餓死')],
        [L('ACE: coherency transactions', 'ACE：一致性交易'), L('hardware-coherent DMA on Arm SoCs', 'Arm SoC 上的硬體一致性 DMA')]] },
  };

  /** diagram link id → spec keys (most relevant first) */
  const LINK_SPECS = {
    ain: ['adc'], clk: ['adc'], spi: ['spi'], drdy: ['irq', 'spi'], i2c: ['i2c'], dmabus: ['dma'],
    usbcdc: ['usb'], usbhost: ['usb'], scan: ['hidi2c'], vsync: ['hidi2c'], wake: ['irq', 'hidi2c'], int: ['hidi2c', 'irq', 'i2c'], hid: ['usb', 'hidi2c'],
    sata: ['sata'], ncq: ['sata'], cachebus: ['dma', 'ddr'], vcm: [], rwch: [], rwsoc: ['axi'],
    pcie: ['pcie', 'nvme'], dma: ['dma', 'pcie'], c2h: ['dma', 'pcie'], flash: ['onfi'], onfi: ['onfi'],
    gmsl: ['csi2'], csi: ['csi2'], ispnoc: ['axi', 'dma'], ddrlink: ['ddr', 'dma'], npulink: ['axi', 'dma'], canlink: ['can'],
    pcie5: ['pcie'], swgpu: ['pcie', 'gpu'], swnic: ['pcie', 'eth'], p2p: ['gpu', 'pcie', 'eth'], bounce: ['dma', 'gpu'], cpucopy: ['dma'],
    nvlink: ['gpu'], serdes: ['eth'], optical: ['eth'], smbus: ['smbus', 'i2c'], hbm: ['ddr', 'gpu'],
  };

  /** fault id → [spec key, index of the most relevant section] */
  const FAULT_SPECS = {
    adcSettling: [['adc', 0]], spiOverrun: [['spi', 3]], i2cLockup: [['i2c', 5]],
    touchIntStorm: [['hidi2c', 1], ['irq', 0]], touchBusSlow: [['hidi2c', 0]], hddNcqOff: [['sata', 1]],
    ssdIrqStorm: [['nvme', 4], ['pcie', 4]], nandGcFull: [['nvme', 5]], pcieDowntrain: [['pcie', 2], ['pcie', 5]],
    fpgaRingOverflow: [['dma', 4]], csiCrc: [['csi2', 0], ['csi2', 3]], zeroCopyOff: [['dma', 3]], nocStarve: [['axi', 1]],
    canBusOff: [['can', 2], ['can', 4]], gpuDirectOff: [['gpu', 3]], cpoEye: [['eth', 2], ['eth', 3]], bmcThermal: [['smbus', 3]],
    gpuUncoalesced: [['gpu', 1]], gpuOccupancy: [['gpu', 2]],
  };

  const specName = (k) => T(SPECS[k].name);

  /** <details> listing the spec chapters for the selected interface (visualizer panel). */
  function renderIface(id) {
    const cap = document.getElementById('vizCaption');
    if (!cap) return;
    let box = document.getElementById('specRefs');
    if (!box) {
      box = document.createElement('details');
      box.id = 'specRefs';
      box.className = 'spec-refs';
      if (new URLSearchParams(location.search).get('spec')) box.open = true;   // ?spec=1 opens it (demos / screenshots)
      cap.after(box);
    }
    const keys = LINK_SPECS[id] || [];
    box.replaceChildren();
    const sum = document.createElement('summary');
    sum.textContent = tr('📖 Which spec chapter to open for this interface', '📖 這個介面除錯時要查的規格章節');
    box.append(sum);
    if (!keys.length) {
      const p = document.createElement('p');
      p.className = 'hint';
      p.textContent = tr('No public standard: this link is vendor-specific. Use the controller / channel datasheet and the vendor application notes.', '沒有公開標準：這條連結是廠商專有的。請查控制器 / 通道的資料手冊與廠商應用筆記。');
      box.append(p);
      return;
    }
    keys.forEach((k) => box.append(specBlock(k)));
    const note = document.createElement('p');
    note.className = 'hint';
    note.textContent = tr('Section numbers can shift between revisions: search the PDF for the title.', '章節編號會隨版本變動：請用標題在 PDF 裡搜尋。');
    box.append(note);
  }

  function specBlock(k) {
    const s = SPECS[k];
    const wrap = document.createElement('div');
    wrap.className = 'spec-block';
    const h = document.createElement('b');
    h.textContent = specName(k);
    const acc = document.createElement('span');
    acc.className = 'spec-access';
    acc.textContent = T(s.access);
    wrap.append(h, acc);
    const ul = document.createElement('ul');
    s.refs.forEach(([sec, when]) => {
      const li = document.createElement('li');
      const c = document.createElement('code');
      c.textContent = T(sec);
      li.append(c, document.createTextNode(' → ' + T(when)));
      ul.append(li);
    });
    wrap.append(ul);
    return wrap;
  }

  /** Small "spec to check" line for a fault card (called from app.js renderFaults). */
  function faultEl(id) {
    const refs = FAULT_SPECS[id];
    if (!refs) return null;
    const p = document.createElement('p');
    p.className = 'spec-fault';
    p.append(document.createTextNode(tr('📖 Spec to check: ', '📖 查規格：')));
    refs.forEach(([k, i], n) => {
      const s = SPECS[k];
      const c = document.createElement('code');
      c.textContent = T(s.refs[i][0]);
      c.title = specName(k);
      if (n) p.append(document.createTextNode(' · '));
      p.append(c);
    });
    return p;
  }

  /** Knowledge-base cards: one per spec family. */
  const TRY = { i2c: { tier: 'mcu', iface: 'i2c', fault: 'i2cLockup' }, spi: { la: 'mismatch' }, can: { tier: 'edge', iface: 'canlink', fault: 'canBusOff' }, usb: { tier: 'mcu', iface: 'usbcdc' },
    hidi2c: { tier: 'touch', iface: 'int', fault: 'touchIntStorm' }, pcie: { tier: 'ssd', iface: 'pcie', fault: 'pcieDowntrain' }, nvme: { tier: 'ssd', iface: 'pcie' }, sata: { tier: 'hdd', iface: 'ncq', fault: 'hddNcqOff' },
    onfi: { tier: 'ssd', iface: 'onfi' }, csi2: { tier: 'edge', iface: 'csi', fault: 'csiCrc' }, dma: { coh: 'rx' }, irq: { staff: 'pi' }, ddr: { boot: 'x86' }, eth: { tier: 'ai', iface: 'optical', fault: 'cpoEye' },
    gpu: { tier: 'ai', iface: 'hbm', fault: 'gpuUncoalesced' }, adc: { tier: 'mcu', iface: 'ain', fault: 'adcSettling' }, boot: { boot: 'x86' }, smbus: { tier: 'ai', iface: 'smbus', fault: 'bmcThermal' }, axi: { tier: 'edge', iface: 'ispnoc', fault: 'nocStarve' } };
  const cards = [{
    cat: 'spec', title: L('How to use a spec while debugging', '除錯時怎麼查規格'),
    points: [
      L('Start from the symptom, not page 1: find the state machine, the error / status register and the timing table for the failing step.', '從症狀出發，不要從第 1 頁讀：找出失敗步驟相關的狀態機、錯誤 / 狀態暫存器與時序表。'),
      L('Check three documents in this order: the interface spec (what is legal), the device datasheet / errata (what this chip actually does), the controller reference manual (what your MCU / SoC implements).', '依序看三份文件：介面規格（什麼是合法的）、元件資料手冊 / 勘誤（這顆晶片實際怎麼做）、控制器參考手冊（你的 MCU / SoC 實作了什麼）。'),
      L('Always read the errata sheet: many "spec violations" are known silicon bugs with documented workarounds.', '一定要看 errata：很多「違反規格」其實是已知的晶片 bug，且有官方 workaround。'),
      L('Quote the section title and revision in bug reports and code comments so others can find it.', '在 bug 報告與程式註解裡寫上章節標題與版本，別人才找得到。')],
    followups: [L('An I2C sensor NAKs. Which three documents do you open, and which sections?', 'I2C 感測器 NAK，你會打開哪三份文件、哪些章節？')] }]
    .concat(Object.entries(SPECS).map(([k, s]) => ({
      cat: 'spec', title: s.name,
      points: [L(`Access: ${T(s.access)}. Section numbers can shift between revisions: search for the title.`, `取得方式：${T(s.access)}。章節編號會隨版本變動，請用標題搜尋。`)],
      table: [[L('Section', '章節'), L('Open it when…', '什麼時候查')], ...s.refs.map(([sec, when]) => [sec, when])],
      followups: [], tryIt: TRY[k] })));

  function init() {
    if (CF.on) {
      CF.on('iface', (id) => renderIface(id));
      CF.on('product', () => { if (CF.S && CF.S.ifaceId) renderIface(CF.S.ifaceId); });
    }
    if (CF.S && CF.S.ifaceId) renderIface(CF.S.ifaceId);
  }

  CF.specRefs = { SPECS, LINK_SPECS, FAULT_SPECS, faultEl, renderIface, cards };
  if (CF.ready) CF.ready(init); else init();
})();
