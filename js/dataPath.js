/* =====================================================================
 * CoreFlow Lab: end-to-end data path, "from the sensor to the GUI"
 * ---------------------------------------------------------------------
 * Lives in the OS Driver Stack panel. For the selected tier it walks one
 * piece of data from the physical world (or the device) through firmware,
 * the bus, DMA into host memory, the kernel driver, user space and finally
 * the screen. Every step says WHERE the data is, WHO moves it (DMA, CPU
 * MMIO, CPU copy, zero-copy), the Linux / Windows API that does it, and a
 * typical latency. Playing the path highlights the block in the diagram.
 * ===================================================================== */
(() => {
  'use strict';

  const CF = window.CoreFlow;
  if (!CF) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e, zh: false };
  const tr = I18N.tr;
  const L = (en, zh) => [en, zh];
  const T = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
  const { htmlEl } = CF.util;

  // where the data lives → one of five lanes
  const LANES = [['dev', L('Device', '裝置')], ['bus', L('Bus / DMA', '匯流排 / DMA')], ['kernel', L('Kernel (host RAM)', '核心（主機記憶體）')], ['user', L('User space', '使用者空間')], ['gui', L('GPU / screen', 'GPU / 螢幕')]];
  const HOW = {
    signal: [L('signal', '訊號'), 'gray'], compute: [L('compute', '運算'), 'violet'], dma: ['DMA', 'green'], mmio: [L('CPU MMIO / PIO', 'CPU MMIO / PIO'), 'amber'],
    copy: [L('CPU copy', 'CPU 複製'), 'red'], zero: [L('zero-copy', '零拷貝'), 'cyan'], irq: [L('interrupt', '中斷'), 'pink'],
  };
  /** step(lane, how, title, where, detail, linux, windows, latency, node, link) */
  const S = (lane, how, title, where, detail, linux, win, t, node, link) => ({ lane, how, title, where, detail, linux, win, t, node, link });

  const PATHS = {
    mcu: { title: L('Thermocouple → ADC → MCU → USB → PC app chart', '熱電偶 → ADC → MCU → USB → PC 圖表'), steps: [
      S('dev', 'signal', L('Sensor → analog front-end', '感測器 → 類比前端'), L('analog voltage', '類比電壓'), L('The thermocouple / RTD signal is amplified and anti-alias filtered; a 4–20 mA loop is turned into a voltage across a shunt.', '熱電偶 / RTD 訊號被放大並做抗混疊濾波；4–20 mA 迴路經分流電阻轉成電壓。'), '—', '—', '—', 'afe', 'ain'),
      S('dev', 'compute', L('SAR ADC converts', 'SAR ADC 轉換'), L('ADC output register', 'ADC 輸出暫存器'), L('The sample cap tracks for t_ACQ, then 16 comparator decisions produce the code; DRDY# falls when it is ready.', '取樣電容追蹤 t_ACQ 後，經 16 次比較得到數位碼；完成時 DRDY# 拉低。'), '—', '—', '~1 µs', 'adc', 'drdy'),
      S('dev', 'dma', L('SPI → GPDMA → SRAM ping-pong buffer', 'SPI → GPDMA → SRAM 雙緩衝'), L('MCU SRAM', 'MCU SRAM'), L('DRDY# triggers an SPI read; the DMA controller copies every SPI RX word into a circular SRAM buffer. The CPU does nothing per sample.', 'DRDY# 觸發 SPI 讀取；DMA 控制器把每個 SPI RX 字搬進 SRAM 環形緩衝，CPU 每筆樣本都不用動手。'), 'HAL_SPI_Receive_DMA() · circular', 'HAL_SPI_Receive_DMA() · circular', '~2 µs / sample', 'dma', 'spi'),
      S('dev', 'irq', L('Half / full-transfer interrupt', '半滿 / 全滿中斷'), L('MCU SRAM', 'MCU SRAM'), L('NVIC runs the DMA ISR: clear the flag, note which half is full, notify the processing task. The task works on the half the DMA is not writing.', 'NVIC 執行 DMA ISR：清旗標、記下哪一半滿了、通知處理任務；任務處理 DMA 沒在寫的那一半。'), 'DMA_IRQHandler → xTaskNotifyFromISR()', 'DMA_IRQHandler → xTaskNotifyFromISR()', L('12 cycles + ISR', '12 週期 + ISR'), 'mcu', 'dmabus'),
      S('dev', 'copy', L('Firmware packs USB packets', '韌體打包 USB 封包'), L('USB packet memory', 'USB 封包記憶體'), L('Scale, timestamp and pack samples into 512-byte packets, then arm the bulk IN endpoint.', '換算、加時間戳並打包成 512 bytes 封包，再啟動 bulk IN 端點。'), 'USBD_CDC_TransmitPacket()', 'USBD_CDC_TransmitPacket()', '~10 µs', 'usb', 'usbcdc'),
      S('bus', 'dma', L('USB bulk IN → host controller DMA', 'USB bulk IN → 主機控制器 DMA'), L('host DRAM (xHCI transfer buffers)', '主機 DRAM（xHCI 傳輸緩衝）'), L('The host polls the endpoint every 125 µs microframe; the xHCI controller DMAs the packets into buffers described by TRBs and raises an MSI-X interrupt.', '主機每個 125 µs microframe 輪詢端點；xHCI 控制器依 TRB 描述把封包 DMA 進緩衝，再送出 MSI-X 中斷。'), 'xhci_hcd: TRB ring · MSI-X', 'usbxhci.sys + UCX', L('≤ 125 µs', '≤ 125 µs'), 'host', 'usbcdc'),
      S('kernel', 'copy', L('Class driver receives the bytes', 'Class 驅動收到資料'), L('kernel buffer (tty / serial queue)', '核心緩衝（tty / 序列佇列）'), L('The USB core completes the URB / IRP; the CDC-ACM driver pushes the bytes into the TTY or serial buffer and wakes the reader.', 'USB core 完成 URB / IRP；CDC-ACM 驅動把資料放進 TTY 或序列緩衝，喚醒讀取者。'), 'cdc_acm: acm_read_bulk_callback → tty_flip_buffer_push', 'usbser.sys: IRP completion → serial read queue', '~10 µs', 'host', 'usbhost'),
      S('user', 'copy', L('Application reads', '應用程式讀取'), L('user buffer', '使用者緩衝'), L('read() / ReadFile copies from the kernel buffer into the process (copy_to_user). A reader thread parses frames into a ring buffer for the UI.', 'read() / ReadFile 把資料從核心緩衝複製到行程（copy_to_user）。讀取執行緒解析訊框，放進給 UI 用的環形緩衝。'), 'read(/dev/ttyACM0) · epoll', 'ReadFile(COMx) · overlapped I/O', '~20 µs', 'host', null),
      S('gui', 'compute', L('GUI draws the chart', 'GUI 畫出圖表'), L('GPU framebuffer → display', 'GPU 畫面緩衝 → 螢幕'), L('The UI thread updates the plot about 60 times per second; the compositor composes the window and the display controller scans it out.', 'UI 執行緒每秒約 60 次更新圖表；合成器把視窗合成，顯示控制器掃描輸出到螢幕。'), 'Qt / GTK → Wayland compositor → DRM/KMS', 'WPF / WinUI → DWM → WDDM display driver', L('~16 ms / frame', '每幀約 16 ms'), 'host', null)] },
    touch: { title: L('Finger touch → controller → host driver → app UI', '手指觸控 → 控制器 → 主機驅動 → App 畫面'), steps: [
      S('dev', 'signal', L('Finger changes the mutual capacitance', '手指改變互電容'), L('electrode charge', '電極電荷'), L('Tx electrodes are driven; the Rx charge drops where a finger steals field lines (ΔC ~0.1–0.3 pF).', '驅動 Tx 電極；手指吸走電場的位置 Rx 電荷變少（ΔC 約 0.1–0.3 pF）。'), '—', '—', L('scan 4–8 ms', '掃描 4–8 ms'), 'matrix', 'scan'),
      S('dev', 'compute', L('Touch DSP finds the touches', '觸控 DSP 找出觸控點'), L('controller SRAM', '控制器 SRAM'), L('Baseline subtraction, filtering, blob detection, palm rejection and ID tracking produce a HID input report.', '扣除 baseline、濾波、找 blob、防手掌、追蹤 ID，最後產生 HID input report。'), '—', '—', '~1–2 ms', 'dsp', null),
      S('dev', 'irq', L('Report queued, INT# asserted', '報告排隊，拉低 INT#'), L('controller output FIFO', '控制器輸出 FIFO'), L('INT# is level-low and stays asserted until the host has read the report.', 'INT# 為低電位準位觸發，主機讀走報告前都保持拉低。'), '—', '—', '—', 'dsp', 'int'),
      S('kernel', 'irq', L('GPIO interrupt → threaded handler', 'GPIO 中斷 → threaded handler'), L('host interrupt', '主機中斷'), L('The SoC GPIO controller raises an interrupt; the top half only wakes the handler thread (IRQF_ONESHOT keeps the line masked).', 'SoC GPIO 控制器發出中斷；top half 只喚醒處理執行緒（IRQF_ONESHOT 讓中斷線保持遮蔽）。'), 'GIC → gpio irqchip → i2c-hid threaded IRQ', 'GPIO → HIDI2C.sys ISR → DPC / work item', '~10–50 µs', 'host', 'int'),
      S('bus', 'copy', L('Host reads the report over I²C (PIO)', '主機經 I²C 讀取報告（PIO）'), L('I²C controller FIFO → kernel buffer', 'I²C 控制器 FIFO → 核心緩衝'), L('The I²C controller clocks the bytes in; short transfers are PIO (the CPU reads the RX FIFO register by MMIO), long ones may use DMA.', 'I²C 控制器把資料收進來；短傳輸用 PIO（CPU 以 MMIO 讀 RX FIFO 暫存器），長傳輸可能用 DMA。'), 'i2c_transfer() → i2c-designware / i2c-imx', 'SPB request → I²C controller driver (SpbCx)', L('~0.6 ms for 64 B @ 1 MHz', '1 MHz 下 64 B 約 0.6 ms'), 'host', 'hid'),
      S('kernel', 'copy', L('HID core turns it into input events', 'HID core 轉成輸入事件'), L('kernel input event queue', '核心輸入事件佇列'), L('The report descriptor tells the HID core how to parse it; multitouch slots become input events.', 'HID core 依 report descriptor 解析；多點觸控 slot 轉成輸入事件。'), 'hid-core → hid-multitouch → input_mt_* → evdev', 'hidclass.sys → HID collection → pointer input stack', '~20 µs', 'host', null),
      S('user', 'copy', L('User-space input stack', '使用者空間輸入堆疊'), L('event queue in the compositor / app', '合成器 / App 的事件佇列'), L('Events are read from the device node and turned into gestures and pointer events for the focused window.', '從裝置節點讀出事件，轉成手勢與指標事件送給目前視窗。'), 'libinput reads /dev/input/eventX', 'Win32 input → WM_POINTER messages', '~100 µs', 'host', null),
      S('gui', 'compute', L('App redraws', 'App 重畫'), L('GPU framebuffer → display', 'GPU 畫面緩衝 → 螢幕'), L('The app reacts, renders with the GPU and the compositor flips the frame; total touch-to-photon latency is typically 20–50 ms.', 'App 反應後用 GPU 繪製，合成器翻頁輸出；觸控到畫面的總延遲通常 20–50 ms。'), 'Wayland compositor → GPU → DRM/KMS page flip', 'app → DirectComposition / DWM → display', L('~16 ms / frame', '每幀約 16 ms'), 'host', null)] },
    hdd: { title: L('Magnetic bits → drive → SATA DMA → page cache → app', '磁性位元 → 硬碟 → SATA DMA → page cache → App'), steps: [
      S('dev', 'signal', L('Head reads the magnetic flux', '磁頭讀取磁通'), L('analog read-back signal', '類比讀回訊號'), L('The platter rotates under the head (avg. half a turn ≈ 4.2 ms at 7200 rpm) after the servo settles on the track.', '伺服安定到軌道後，碟片轉到磁頭下（7200 rpm 平均半圈約 4.2 ms）。'), '—', '—', '~8 + 4 ms', 'media', 'rwch'),
      S('dev', 'compute', L('Read channel decodes', '讀寫通道解碼'), L('drive DRAM cache', '硬碟 DRAM 快取'), L('PRML detection + LDPC correction turn the waveform into 4 KB sectors; bad sectors trigger retries.', 'PRML 偵測 + LDPC 校正把波形變成 4 KB 磁區；壞磁區會觸發重試。'), '—', '—', '~µs per sector', 'rw', 'rwsoc'),
      S('bus', 'dma', L('SATA DMA into host memory', 'SATA DMA 寫入主機記憶體'), L('host DRAM pages (PRDT scatter-gather)', '主機 DRAM 頁（PRDT 分散聚集）'), L('The drive sends DATA FISes; the AHCI controller DMAs them into the scatter-gather list (PRDT) the driver built from the request.', '硬碟送出 DATA FIS；AHCI 控制器依驅動建立的分散聚集表（PRDT）把資料 DMA 進主機記憶體。'), 'ahci: PRDT built from bio segments (dma_map_sg)', 'storahci.sys / Storport scatter-gather list', '~7 µs per 4 KB @ 600 MB/s', 'host', 'sata'),
      S('kernel', 'irq', L('Completion interrupt', '完成中斷'), L('host interrupt', '主機中斷'), L('An SDB FIS clears the NCQ tag and the AHCI controller interrupts the CPU.', 'SDB FIS 清掉 NCQ tag，AHCI 控制器中斷 CPU。'), 'ahci_interrupt → ata_qc_complete → blk_mq_complete_request', 'storahci ISR → Storport DPC → IRP completion', '~5 µs', 'host', 'ncq'),
      S('kernel', 'zero', L('Block layer → page cache → filesystem', '區塊層 → page cache → 檔案系統'), L('page cache (kernel)', 'page cache（核心）'), L('The DMA wrote straight into page-cache pages, so there is no extra copy; the filesystem marks them up to date and wakes the reader.', 'DMA 直接寫進 page cache 的頁，所以沒有額外複製；檔案系統標記資料有效並喚醒讀取者。'), 'bio end_io → folio_mark_uptodate → ext4 / xfs', 'Cache Manager → NTFS', '~µs', 'host', null),
      S('user', 'copy', L('read() copies into the app', 'read() 複製到 App'), L('user buffer', '使用者緩衝'), L('Buffered reads copy page cache → user buffer; mmap or O_DIRECT avoid that copy.', '一般讀取會從 page cache 複製到使用者緩衝；mmap 或 O_DIRECT 可省掉這次複製。'), 'read() → copy_to_user · mmap · O_DIRECT', 'ReadFile · FILE_FLAG_NO_BUFFERING · memory-mapped files', '~1 µs per 4 KB', 'host', null),
      S('gui', 'compute', L('App shows the content', 'App 顯示內容'), L('GPU framebuffer → display', 'GPU 畫面緩衝 → 螢幕'), L('A file browser, image viewer or media player decodes and renders the data.', '檔案總管、圖片檢視器或播放器解碼並顯示資料。'), 'GTK / Qt → Wayland → DRM/KMS', 'Win32 / WinUI → DWM', L('~16 ms / frame', '每幀約 16 ms'), 'host', null)] },
    ssd: { title: L('NAND page → NVMe controller → PCIe DMA → app', 'NAND 頁 → NVMe 控制器 → PCIe DMA → App'), steps: [
      S('bus', 'dma', L('Controller fetches the command', '控制器擷取命令'), L('controller SRAM', '控制器 SRAM'), L('After the SQ tail doorbell (an MMIO write), the controller DMA-reads the 64-byte SQE from host memory.', '主機寫 SQ tail 門鈴（MMIO 寫入）後，控制器以 DMA 從主機記憶體讀取 64 bytes 的 SQE。'), 'nvme_submit_cmd → writel(doorbell)', 'stornvme → StorPortWriteRegisterUlong(doorbell)', '~1–2 µs', 'ctrl', 'dma'),
      S('dev', 'compute', L('FTL lookup + NAND read', 'FTL 查表 + NAND 讀取'), L('NAND page register → controller buffer', 'NAND 頁暫存器 → 控制器緩衝'), L('The FTL maps the LBA to a physical page (table in DDR4); the die senses the page (tR) and streams it over the ONFI bus.', 'FTL 把 LBA 對應到實體頁（表在 DDR4）；die 感測該頁（tR），再經 ONFI 匯流排送出。'), '—', '—', L('tR ~50 µs', 'tR 約 50 µs'), 'media', 'onfi'),
      S('dev', 'compute', L('ECC decode', 'ECC 解碼'), L('controller buffer', '控制器緩衝'), L('LDPC corrects bit errors; hard failures trigger read retry with shifted thresholds.', 'LDPC 校正位元錯誤；嚴重錯誤會調整門檻重讀。'), '—', '—', '~5–20 µs', 'ctrl', 'flash'),
      S('bus', 'dma', L('DMA write into host memory (PRP / SGL)', 'DMA 寫入主機記憶體（PRP / SGL）'), L('host DRAM: page cache or the app’s buffer', '主機 DRAM：page cache 或 App 的緩衝'), L('The controller issues PCIe memory-write TLPs to the addresses in the PRP list; the IOMMU translates each IOVA to a physical address.', '控制器依 PRP list 的位址送出 PCIe 記憶體寫入 TLP；IOMMU 把每個 IOVA 轉成實體位址。'), 'dma_map_sg() built the PRP list · IOMMU', 'Storport scatter-gather list → PRP · DMA remapping', L('~0.5 µs per 4 KB @ Gen4 x4', 'Gen4 x4 每 4 KB 約 0.5 µs'), 'hostmem', 'pcie'),
      S('kernel', 'irq', L('CQE + MSI-X interrupt', 'CQE + MSI-X 中斷'), L('host DRAM completion queue', '主機 DRAM 完成佇列'), L('The controller DMA-writes a 16-byte CQE (phase tag flips) and sends an MSI-X message (itself just a memory write) to the CPU.', '控制器以 DMA 寫入 16 bytes 的 CQE（phase tag 翻轉），再送 MSI-X 訊息（本身也是一次記憶體寫入）給 CPU。'), 'nvme_irq → nvme_process_cq → blk_mq_complete_request', 'stornvme ISR → DPC → StorPortNotification', '~2–5 µs', 'cpu', 'dma'),
      S('user', 'zero', L('Completion reaches user space', '完成通知到使用者空間'), L('user buffer', '使用者緩衝'), L('With O_DIRECT / io_uring the data already sits in the user buffer (zero copy); buffered reads copy it out of the page cache.', '用 O_DIRECT / io_uring 時資料已經在使用者緩衝（零拷貝）；一般讀取則從 page cache 複製出來。'), 'io_uring CQE · read() · O_DIRECT', 'IOCP completion · ReadFile (unbuffered)', '~1–5 µs', 'cpu', null),
      S('gui', 'compute', L('App uses the data', 'App 使用資料'), L('GPU framebuffer → display', 'GPU 畫面緩衝 → 螢幕'), L('A database, game asset loader or video editor consumes the data and updates its UI.', '資料庫、遊戲素材載入器或剪輯軟體使用資料並更新畫面。'), '—', '—', L('~16 ms / frame', '每幀約 16 ms'), 'cpu', null)] },
    edge: { title: L('Camera photons → CSI-2 DMA → ISP / NPU (zero-copy) → display', '鏡頭光子 → CSI-2 DMA → ISP / NPU（零拷貝）→ 顯示'), steps: [
      S('dev', 'compute', L('Image sensor exposes and digitizes', '影像感測器曝光並數位化'), L('sensor line buffer', '感測器行緩衝'), L('Pixels integrate light; column ADCs digitize each line into RAW10 / RAW12.', '像素累積光子；每行由列 ADC 數位化成 RAW10 / RAW12。'), '—', '—', L('exposure 1–30 ms', '曝光 1–30 ms'), 'cams', null),
      S('bus', 'signal', L('Serializer link (GMSL2)', '序列化連結（GMSL2）'), L('coax cable', '同軸線'), L('A serializer at the camera and a deserializer on the board carry the CSI-2 stream over up to ~15 m of coax.', '鏡頭端序列器與板端解串器經最長約 15 m 同軸線傳送 CSI-2 串流。'), '—', '—', '~µs', 'deser', 'gmsl'),
      S('bus', 'dma', L('CSI-2 receiver DMA into DRAM', 'CSI-2 接收器 DMA 寫入 DRAM'), L('DRAM buffer queued by user space (dma-buf)', '使用者空間排入的 DRAM 緩衝（dma-buf）'), L('The receiver unpacks CSI-2 packets (VC + data type, ECC, CRC) and its DMA writes each line into a buffer previously queued with QBUF.', '接收器解開 CSI-2 封包（VC + 資料型別、ECC、CRC），由 DMA 把每一行寫進先前用 QBUF 排入的緩衝。'), 'V4L2 vb2 queue · CSI receiver driver', 'AVStream / KS camera driver · Media Foundation', L('~33 ms per frame @30 fps', '30 fps 每幀約 33 ms'), 'isp', 'csi'),
      S('kernel', 'irq', L('Frame-done interrupt', '整幀完成中斷'), L('kernel (buffer state)', '核心（緩衝狀態）'), L('The receiver interrupts at end of frame; the driver marks the buffer done and wakes poll().', '接收器在整幀結束時中斷；驅動標記緩衝完成並喚醒 poll()。'), 'IRQ → vb2_buffer_done(VB2_BUF_STATE_DONE)', 'DPC → stream pointer completion', '~10 µs', 'isp', null),
      S('dev', 'zero', L('ISP processes in DRAM', 'ISP 在 DRAM 中處理'), L('DRAM (shared buffers)', 'DRAM（共享緩衝）'), L('The ISP reads RAW and writes YUV to another dma-buf through the NoC; the CPU never touches the pixels.', 'ISP 經 NoC 讀 RAW、寫 YUV 到另一個 dma-buf；CPU 完全不碰像素。'), 'media controller pipeline · dma-buf', 'Media Foundation transform · shared D3D11 texture', '~5 ms', 'isp', 'ispnoc'),
      S('user', 'zero', L('App passes the buffer fd to the NPU', 'App 把緩衝 fd 交給 NPU'), L('same DRAM buffer', '同一塊 DRAM 緩衝'), L('User space dequeues the buffer, exports it as a file descriptor and imports it into the NPU runtime: no memcpy, only a handle moves.', '使用者空間取出緩衝、匯出成檔案描述符，再匯入 NPU runtime：沒有 memcpy，只傳遞 handle。'), 'VIDIOC_DQBUF → VIDIOC_EXPBUF → NPU import fd', 'IMFSample → shared handle → DirectML', '~100 µs', 'npu', 'ddrlink'),
      S('dev', 'compute', L('NPU inference', 'NPU 推論'), L('NPU SRAM + DRAM', 'NPU SRAM + DRAM'), L('The network runs on the frame; the result is small (boxes, classes) and is written back for the app.', '網路在該幀上執行；結果很小（框、類別），寫回給 App。'), 'dma_fence for synchronisation', 'GPU / NPU fences', '~5–15 ms', 'npu', 'npulink'),
      S('gui', 'zero', L('Overlay + display', '疊圖 + 顯示'), L('display planes', '顯示平面'), L('The display controller scans out the camera buffer on one plane and the overlay on another; no extra copy.', '顯示控制器把鏡頭緩衝放一個平面、疊圖放另一個平面掃描輸出，沒有額外複製。'), 'DRM/KMS atomic commit (multi-plane)', 'DXGI swap chain → DWM / multi-plane overlay', L('~16 ms / frame', '每幀約 16 ms'), 'ddr', null)] },
    ai: { title: L('Network data → GPUDirect RDMA → GPU → metrics dashboard', '網路資料 → GPUDirect RDMA → GPU → 監控儀表板'), steps: [
      S('dev', 'signal', L('Optics → NIC', '光學 → 網卡'), L('NIC SRAM', '網卡 SRAM'), L('PAM4 optics and SerDes recover the bits; RS-FEC corrects errors; the NIC parses the RDMA write.', 'PAM4 光學與 SerDes 還原位元；RS-FEC 校正錯誤；網卡解析 RDMA 寫入。'), '—', '—', '~1 µs', 'nic', 'optical'),
      S('bus', 'dma', L('GPUDirect RDMA into GPU memory', 'GPUDirect RDMA 直接寫入 GPU 記憶體'), L('GPU HBM', 'GPU HBM'), L('The NIC DMAs straight into GPU memory through the PCIe switch (peer-to-peer); host RAM and the CPU are not on the data path.', '網卡經 PCIe 交換器（peer-to-peer）直接 DMA 進 GPU 記憶體；主機記憶體與 CPU 都不在資料路徑上。'), 'ibv_reg_mr on GPU memory (nvidia-peermem / dma-buf)', 'NetworkDirect · GPUDirect RDMA', '~2–5 µs', 'gpus', 'p2p'),
      S('user', 'mmio', L('Completion polled from user space', '使用者空間輪詢完成'), L('completion queue in host memory', '主機記憶體中的完成佇列'), L('RDMA is kernel-bypass: the app polls its completion queue directly, with no system call and no interrupt.', 'RDMA 是 kernel bypass：App 直接輪詢完成佇列，沒有系統呼叫也沒有中斷。'), 'ibv_poll_cq()', 'ND2 completion queue', '< 1 µs', 'cpu', 'swnic'),
      S('dev', 'compute', L('GPU kernels process the data', 'GPU kernel 處理資料'), L('GPU HBM + SM registers', 'GPU HBM + SM 暫存器'), L('Thousands of warps read the data from HBM; NVLink all-reduce shares results between GPUs.', '數千個 warp 從 HBM 讀資料；NVLink all-reduce 在 GPU 之間交換結果。'), 'CUDA kernel launch · NCCL', 'CUDA kernel launch · NCCL', '~ms', 'gpus', 'hbm'),
      S('dev', 'mmio', L('On-die sensors: temperature, power', '晶片感測器：溫度、功耗'), L('GPU registers', 'GPU 暫存器'), L('The driver reads GPU sensors via MMIO; the BMC reads the same values out-of-band over SMBus.', '驅動以 MMIO 讀 GPU 感測器；BMC 則經 SMBus 頻外讀取相同數值。'), 'NVML → nvidia.ko (ioctl)', 'NVML → nvlddmkm.sys', '~ms', 'bmc', 'smbus'),
      S('user', 'compute', L('Metrics exporter', '指標匯出程式'), L('user process', '使用者行程'), L('A daemon samples the metrics every second and exposes them over HTTP.', '常駐程式每秒取樣指標並以 HTTP 提供。'), 'DCGM exporter → Prometheus scrape', 'DCGM / perf counters → exporter', '~1 s', 'cpu', null),
      S('gui', 'compute', L('Dashboard in the browser', '瀏覽器中的儀表板'), L('browser → GPU → display', '瀏覽器 → GPU → 螢幕'), L('Grafana queries the time series and renders the charts in the browser.', 'Grafana 查詢時間序列，在瀏覽器中畫出圖表。'), 'Grafana / web UI', 'Grafana / web UI', L('~seconds', '約數秒'), 'cpu', null)] },
  };

  const ACCESS = [
    [L('MMIO (CPU ↔ device registers)', 'MMIO（CPU ↔ 裝置暫存器）'), L('Device registers or memory appear at physical addresses (PCIe BARs, SoC peripheral regions). The driver maps them and uses non-cached accessors.', '裝置暫存器或記憶體出現在實體位址上（PCIe BAR、SoC 周邊區段）。驅動先映射，再用不快取的存取函式。'),
      'pci_iomap() / devm_ioremap() → readl() / writel()', 'MmMapIoSpaceEx() → READ_REGISTER_ULONG() / WRITE_REGISTER_ULONG()', L('MCU: volatile pointer to the register address', 'MCU：直接用 volatile 指標指向暫存器位址')],
    [L('DMA (device ↔ system RAM)', 'DMA（裝置 ↔ 系統記憶體）'), L('The device itself reads or writes host RAM; the driver hands it bus addresses (through the IOMMU) and keeps caches coherent.', '由裝置自己讀寫主機記憶體；驅動交給它匯流排位址（經 IOMMU），並維持快取一致性。'),
      'dma_alloc_coherent() · dma_map_single() / dma_map_sg() · dma_sync_*()', 'WdfDmaEnablerCreate() · WdfCommonBufferCreate() · GetScatterGatherList()', L('MCU: DMA controller channel + cache clean / invalidate on M7', 'MCU：DMA 控制器通道 + M7 上做 cache clean / invalidate')],
    [L('Kernel → user space', '核心 → 使用者空間'), L('Copy, map or share: copy is simplest, mmap avoids the copy, fd-based buffers share without copying at all.', '複製、映射或共享：複製最簡單，mmap 省掉複製，以 fd 為基礎的緩衝則完全不用複製。'),
      'copy_to_user() · mmap (dma_mmap_coherent) · dma-buf fd · io_uring', 'IRP buffered / direct I/O (MDL) · shared section · D3D shared handle', L('RTOS: queue / message buffer between tasks', 'RTOS：任務間用 queue / message buffer')],
    [L('Notification', '通知方式'), L('Interrupt (MSI-X, GPIO, level / edge) or polling (NAPI, io_uring SQPOLL, RDMA CQ polling) when events are too frequent.', '中斷（MSI-X、GPIO、準位 / 邊緣）；事件太頻繁時改用輪詢（NAPI、io_uring SQPOLL、RDMA CQ 輪詢）。'),
      'request_threaded_irq() · NAPI · poll() / epoll', 'WdfInterruptCreate() (ISR + DPC) · IOCP', L('NVIC priority + DMA half / full callbacks', 'NVIC 優先權 + DMA 半滿 / 全滿 callback')]];

  /* ---------------- copy ledger: how many times is the data moved? ---------------- */
  // cpu = CPU copies (memcpy / copy_to_user / PIO), dma = DMA transfers touching host RAM.
  // DRAM traffic per payload byte ≈ dma + 2 × cpu (a CPU copy reads and writes).
  const LEDGER = {
    mcu: { shown: 'base', rate: 4,
      base: { cpu: 3, dma: 2, ev: [L('MCU: SRAM ring → USB packet buffer (firmware memcpy)', 'MCU：SRAM 環 → USB 封包緩衝（韌體 memcpy）'), L('host: xHCI buffer → tty flip buffer (cdc_acm)', '主機：xHCI 緩衝 → tty flip buffer（cdc_acm）'), L('host: kernel → user (copy_to_user in read())', '主機：核心 → 使用者（read() 的 copy_to_user）')] },
      opt: { cpu: 0, dma: 3, ev: [L('USB OTG DMA reads the SRAM ring directly (pack in place)', 'USB OTG DMA 直接讀 SRAM 環（原地打包）'), L('host: libusb / WinUSB bulk transfers land in mapped user buffers', '主機：libusb / WinUSB 的 bulk 傳輸直接落在映射好的使用者緩衝')] },
      tech: [[L('Let the USB DMA read the sample buffer', '讓 USB DMA 直接讀樣本緩衝'), L('removes the firmware memcpy', '省掉韌體的 memcpy'), 'USB OTG HS internal DMA', 'USB OTG HS internal DMA', L('buffers must be aligned and stay valid until the transfer completes', '緩衝要對齊，且傳輸完成前不能被改')],
        [L('Bypass the tty layer: vendor bulk interface', '繞過 tty 層：用 vendor bulk 介面'), L('removes the cdc_acm + copy_to_user copies', '省掉 cdc_acm 與 copy_to_user 兩次複製'), 'libusb + usbfs mmap (zero-copy)', 'WinUSB · RAW_IO', L('needs your own protocol instead of a COM port', '要自訂協定，不能直接當 COM port 用')],
        [L('Bigger transfers', '加大單次傳輸'), L('fewer URBs / IRPs and interrupts', '減少 URB / IRP 與中斷次數'), '16–64 KB bulk requests, several in flight', '16–64 KB requests, multiple outstanding', L('adds latency per transfer', '每次傳輸的延遲變大')]] },
    touch: { shown: 'base', rate: 0.015,
      base: { cpu: 3, dma: 0, ev: [L('I²C RX FIFO → kernel buffer (PIO: the CPU reads every byte)', 'I²C RX FIFO → 核心緩衝（PIO：CPU 逐 byte 讀）'), L('HID report → input events (hid-multitouch)', 'HID report → 輸入事件（hid-multitouch）'), L('evdev → user space (read)', 'evdev → 使用者空間（read）')] },
      opt: { cpu: 2, dma: 1, ev: [L('SPI-HID with DMA fills the report buffer', 'SPI-HID 用 DMA 填入報告緩衝'), L('report → input events', 'report → 輸入事件'), L('evdev → user space', 'evdev → 使用者空間')] },
      tech: [[L('Copies do not matter here: optimise latency', '這裡複製次數不重要：要優化的是延遲'), L('64 B × 240 Hz is only ~15 KB/s', '64 B × 240 Hz 只有約 15 KB/s'), L('threaded IRQ priority (chrt), avoid polling', 'threaded IRQ 優先權（chrt），不要輪詢'), L('higher HIDI2C priority, fast-path input', '提高 HIDI2C 優先權、輸入快速路徑'), L('measure touch-to-photon, not bytes', '量觸控到畫面的時間，而不是位元組')],
        [L('SPI-HID instead of I²C', '用 SPI-HID 取代 I²C'), L('bus time 0.6 ms → ~30 µs, DMA instead of PIO', '匯流排時間 0.6 ms → 約 30 µs，用 DMA 取代 PIO'), 'spi-hid driver', 'HID over SPI (Windows 11)', L('more pins, more power', '腳位更多、功耗更高')]] },
    hdd: { shown: 'base', rate: 250,
      base: { cpu: 1, dma: 1, ev: [L('page cache → user buffer (copy_to_user)', 'page cache → 使用者緩衝（copy_to_user）')] },
      opt: { cpu: 0, dma: 1, ev: [L('DMA straight into the user buffer (O_DIRECT) or map the page cache (mmap)', 'DMA 直接寫入使用者緩衝（O_DIRECT），或直接映射 page cache（mmap）')] },
      tech: [[L('O_DIRECT / unbuffered I/O', 'O_DIRECT / 無緩衝 I/O'), L('removes the page-cache copy', '省掉 page cache 複製'), 'open(O_DIRECT) · aligned buffers', 'FILE_FLAG_NO_BUFFERING', L('no read-ahead or caching: you must cache yourself', '沒有預讀與快取：要自己做快取')],
        [L('mmap the file', 'mmap 檔案'), L('reads the page cache in place', '直接讀 page cache'), 'mmap() + madvise(MADV_SEQUENTIAL)', 'CreateFileMapping / MapViewOfFile', L('page faults and TLB cost; I/O errors become SIGBUS', '有 page fault 與 TLB 成本；I/O 錯誤會變成 SIGBUS')],
        [L('Serve files without touching user space', '不經使用者空間就送出檔案'), L('read()+send() = 2 CPU copies → 0–1', 'read()+send() 的 2 次 CPU 複製 → 0–1 次'), 'sendfile() · splice()', 'TransmitFile()', L('the data cannot be modified on the way', '途中不能修改資料')]] },
    ssd: { shown: 'opt', rate: 7000,
      base: { cpu: 1, dma: 2, ev: [L('page cache → user buffer (copy_to_user); plus the SQE / CQE DMAs', 'page cache → 使用者緩衝（copy_to_user）；另有 SQE / CQE 的 DMA')] },
      opt: { cpu: 0, dma: 2, ev: [L('the drive DMAs straight into registered user buffers; only SQE / CQE DMAs remain', '碟直接 DMA 到已註冊的使用者緩衝；只剩 SQE / CQE 的 DMA')] },
      tech: [[L('O_DIRECT + io_uring with fixed buffers', 'O_DIRECT + io_uring 固定緩衝'), L('no copy, no per-I/O page pinning', '沒有複製，也不用每次 I/O 都 pin 頁'), 'io_uring_register_buffers · IORING_OP_READ_FIXED', 'IoRing (Windows 11) · unbuffered I/O + IOCP', L('needs aligned buffers and queue depth to keep the drive busy', '需要對齊的緩衝與足夠的佇列深度')],
        [L('Polled completions', '輪詢完成'), L('removes the interrupt and wake-up per I/O', '省掉每次 I/O 的中斷與喚醒'), 'IORING_SETUP_IOPOLL · nvme poll_queues', 'StorNVMe completion handling (driver controlled)', L('burns a CPU core while polling', '輪詢時會佔用一顆 CPU 核心')],
        [L('User-space driver', '使用者空間驅動'), L('no syscalls at all', '完全沒有系統呼叫'), 'SPDK (vfio-pci)', '—', L('you lose the filesystem and must own the device', '沒有檔案系統，裝置要整顆自己管')]] },
    edge: { shown: 'opt', rate: 373,
      base: { cpu: 3, dma: 1, ev: [L('V4L2 buffer → app buffer (memcpy)', 'V4L2 緩衝 → App 緩衝（memcpy）'), L('app buffer → NPU input tensor (memcpy + format convert)', 'App 緩衝 → NPU 輸入 tensor（memcpy + 格式轉換）'), L('annotated frame → display buffer (memcpy)', '加註的影像 → 顯示緩衝（memcpy）')] },
      opt: { cpu: 0, dma: 3, ev: [L('CSI DMA writes a dma-buf; ISP, NPU and display read the same buffer by fd', 'CSI DMA 寫入 dma-buf；ISP、NPU、顯示器用 fd 讀同一塊緩衝'), L('only small results (boxes) are copied', '只有很小的結果（框）會被複製')] },
      tech: [[L('Share buffers with dma-buf', '用 dma-buf 共享緩衝'), L('removes every frame memcpy', '省掉每一幀的 memcpy'), 'VIDIOC_EXPBUF → import fd · dma_fence', 'D3D11 / D3D12 shared handles · Media Foundation', L('all engines must agree on format, stride and alignment', '所有引擎要對格式、stride、對齊達成一致')],
        [L('Let hardware convert formats', '讓硬體做格式轉換'), L('ISP outputs the NPU input format directly', 'ISP 直接輸出 NPU 要的格式'), 'media controller pipeline', 'MFT with hardware acceleration', L('less flexibility in the app', 'App 的彈性變小')],
        [L('Overlay planes', '疊加平面'), L('display scans the camera buffer, no compositing copy', '顯示器直接掃描鏡頭緩衝，合成時不再複製'), 'DRM/KMS atomic multi-plane', 'multi-plane overlay (MPO)', L('limited number of planes and formats', '平面數量與支援格式有限')]] },
    ai: { shown: 'opt', rate: 50000,
      base: { cpu: 2, dma: 3, ev: [L('NIC DMA → kernel socket buffers; copy_to_user into the app', 'NIC DMA → 核心 socket 緩衝；copy_to_user 到 App'), L('app buffer → pinned staging buffer (memcpy)', 'App 緩衝 → pinned 暫存緩衝（memcpy）'), L('cudaMemcpy H2D (copy engine DMA over PCIe)', 'cudaMemcpy H2D（經 PCIe 的 copy engine DMA）')] },
      opt: { cpu: 0, dma: 1, ev: [L('GPUDirect RDMA: the NIC writes into GPU memory, host RAM is not touched', 'GPUDirect RDMA：網卡直接寫入 GPU 記憶體，完全不碰主機記憶體')] },
      tech: [[L('RDMA (kernel bypass)', 'RDMA（繞過核心）'), L('no socket copies, no syscalls per message', '沒有 socket 複製，每則訊息也不用系統呼叫'), 'ibv_post_recv / ibv_poll_cq', 'NetworkDirect', L('needs RDMA NICs and a lossless or congestion-controlled fabric', '需要 RDMA 網卡與無損或有壅塞控制的網路')],
        [L('GPUDirect RDMA', 'GPUDirect RDMA'), L('removes the host staging copy and the H2D copy', '省掉主機暫存複製與 H2D 複製'), 'nvidia-peermem / dma-buf · ibv_reg_mr(GPU ptr)', 'GPUDirect (limited on Windows)', L('NIC and GPU should sit under the same PCIe switch', '網卡與 GPU 最好在同一個 PCIe 交換器下')],
        [L('Pinned memory if you must copy', '一定要複製時用 pinned memory'), L('lets the copy engine DMA without an extra bounce', '讓 copy engine 直接 DMA，不再多一次繞道'), 'cudaHostAlloc / cudaHostRegister', 'cudaHostAlloc', L('pinned memory cannot be swapped out', 'pinned memory 不能被換出')]] },
  };

  let ledgerEl;
  function renderLedger() {
    if (!ledgerEl) return;
    const t = CF.S.productId, G = LEDGER[t], win = CF.S.os === 'windows';
    ledgerEl.replaceChildren();
    if (!G) return;
    ledgerEl.append(htmlEl('p', { class: 'hint' }, G.shown === 'opt' ? tr('The steps above already show the optimised path; left is the typical / naive way.', '上方步驟畫的是優化後的路徑；左邊是常見 / 較差的做法。') : tr('The steps above show the typical path; right is how to optimise it.', '上方步驟畫的是常見做法；右邊是優化後的做法。')));
    const cols = htmlEl('div', { class: 'lg-cols' });
    [['base', tr('Typical', '常見做法'), 'warn'], ['opt', tr('Optimised', '優化後'), 'ok']].forEach(([k, lab, cls]) => {
      const d = G[k];
      const c = htmlEl('div', { class: `lg-col ${cls}` });
      c.append(htmlEl('b', null, lab));
      const nums = htmlEl('div', { class: 'lg-nums' });
      [[tr('CPU copies', 'CPU 複製'), d.cpu, d.cpu ? 'bad' : 'ok'], ['DMA', d.dma, ''], [tr('DRAM traffic / byte', 'DRAM 流量 / byte'), `${d.dma + 2 * d.cpu}×`, '']].forEach(([k2, v, c2]) => {
        const n = htmlEl('span', { class: 'lg-num ' + c2 });
        n.append(htmlEl('strong', null, String(v)), htmlEl('small', null, k2));
        nums.append(n);
      });
      c.append(nums);
      const ul = htmlEl('ul');
      d.ev.forEach((e) => ul.append(htmlEl('li', null, T(e))));
      c.append(ul);
      cols.append(c);
    });
    ledgerEl.append(cols);
    // techniques
    const tl = htmlEl('div', { class: 'lg-tech' });
    G.tech.forEach(([name, gain, lin, w, cost]) => {
      const r = htmlEl('div', { class: 'lg-t' });
      r.append(htmlEl('b', null, T(name)), htmlEl('span', { class: 'lg-gain' }, '✓ ' + T(gain)), htmlEl('code', null, T(win ? w : lin)), htmlEl('span', { class: 'lg-cost' }, '⚠ ' + T(cost)));
      tl.append(r);
    });
    ledgerEl.append(htmlEl('span', { class: 'fixes-label' }, tr('How to optimise', '怎麼優化')), tl);
    // calculator
    const calc = htmlEl('div', { class: 'lg-calc' });
    const rateIn = htmlEl('input', { type: 'number', min: 0.001, max: 1e6, step: 'any', 'aria-label': 'rate' });
    rateIn.value = G.rate;
    const memIn = htmlEl('input', { type: 'number', min: 0.5, max: 200, step: 0.5, 'aria-label': 'memcpy' });
    memIn.value = 10;
    const out = htmlEl('dl', { class: 'extras kb-calc-out' });
    const compute = () => {
      const rate = Math.max(0.001, parseFloat(rateIn.value) || G.rate), mem = Math.max(0.5, parseFloat(memIn.value) || 10);
      out.replaceChildren();
      [['base', tr('typical', '常見')], ['opt', tr('optimised', '優化後')]].forEach(([k, lab]) => {
        const d = G[k];
        const cpu = d.cpu * rate / (mem * 1000) * 100;
        const traffic = rate * (d.dma + 2 * d.cpu);
        const cpuTxt = cpu > 100 ? tr(`${(cpu / 100).toFixed(1)} CPU cores`, `${(cpu / 100).toFixed(1)} 顆 CPU 核心`) : `${cpu.toFixed(cpu < 1 ? 3 : 1)} % ${tr('of a core', '（一顆核心）')}`;
        out.append(htmlEl('dt', null, `${lab}: ${tr('CPU for copies', '複製用掉的 CPU')}`), htmlEl('dd', { class: cpu > 50 ? 'bad' : cpu > 10 ? 'warn' : 'ok' }, cpuTxt),
          htmlEl('dt', null, `${lab}: ${tr('DRAM traffic', 'DRAM 流量')}`), htmlEl('dd', null, traffic >= 1000 ? `${(traffic / 1000).toFixed(2)} GB/s` : `${traffic.toFixed(traffic < 1 ? 3 : 1)} MB/s`));
      });
    };
    rateIn.addEventListener('input', compute); memIn.addEventListener('input', compute);
    const f1 = htmlEl('label', { class: 'la-field' }); f1.append(htmlEl('span', null, tr('data rate (MB/s)', '資料速率（MB/s）')), rateIn);
    const f2 = htmlEl('label', { class: 'la-field' }); f2.append(htmlEl('span', null, tr('memcpy speed per core (GB/s)', '每核心 memcpy 速度（GB/s）')), memIn);
    const inRow = htmlEl('div', { class: 'kb-calc-in' }); inRow.append(f1, f2);
    calc.append(htmlEl('span', { class: 'fixes-label' }, tr('Calculator: what do the copies cost?', '試算機：這些複製要花多少？')), inRow, out);
    ledgerEl.append(calc);
    compute();
  }

  /* ---------------- UI ---------------- */
  let box, listEl, lanesEl, accessEl, playBtn, cur = 0, timer = null, lastHl = [];

  function clearHl() { lastHl.forEach((e) => e.classList.remove('path-hl')); lastHl = []; }
  function highlight(step) {
    clearHl();
    const tier = CF.S.productId;
    if (step.node) { const g = CF.nodeEl && CF.nodeEl(step.node); if (g) { g.classList.add('path-hl'); lastHl.push(g); } }
    if (step.link) document.querySelectorAll(`#diagram [data-tip="link.${tier}.${step.link}"]`).forEach((e) => { e.classList.add('path-hl'); lastHl.push(e); });
  }

  function render() {
    if (!box) return;
    const P = PATHS[CF.S.productId];
    if (!P) { box.hidden = true; return; }
    box.hidden = false;
    box.querySelector('.dp-title').textContent = T(P.title);
    cur = Math.min(cur, P.steps.length - 1);
    const win = CF.S.os === 'windows';
    listEl.replaceChildren();
    P.steps.forEach((st, i) => {
      const li = htmlEl('li', { class: 'dp-step' + (i === cur ? ' on' : '') + (i < cur ? ' done' : '') + (st.how === 'copy' ? ' is-copy' : '') });
      const head = htmlEl('button', { type: 'button', class: 'dp-head', 'aria-expanded': String(i === cur) });
      const [howLabel, tone] = HOW[st.how];
      head.append(htmlEl('span', { class: 'dp-n' }, String(i + 1)), htmlEl('span', { class: 'dp-t' }, T(st.title)), htmlEl('span', { class: `dp-how tone-${tone}` }, T(howLabel)));
      head.addEventListener('click', () => { stop(); cur = i; render(); });
      li.append(head);
      if (i === cur) {
        const body = htmlEl('div', { class: 'dp-body' });
        body.append(htmlEl('p', null, T(st.detail)));
        const dl = htmlEl('dl', { class: 'dp-meta' });
        const api = win ? st.win : st.linux;
        [[tr('Data is in', '資料位置'), T(st.where)], [win ? 'Windows' : 'Linux', api], [tr('Latency', '延遲'), T(st.t)]].forEach(([k, v]) => {
          if (!v || v === '—') return;
          dl.append(htmlEl('dt', null, k), htmlEl('dd', null, v));
        });
        body.append(dl);
        li.append(body);
      }
      listEl.append(li);
    });
    // lanes: where the data is right now
    lanesEl.replaceChildren();
    const laneIdx = LANES.findIndex(([k]) => k === P.steps[cur].lane);
    LANES.forEach(([k, lab], i) => {
      const d = htmlEl('div', { class: 'dp-lane' + (i === laneIdx ? ' on' : '') + (i < laneIdx ? ' past' : '') });
      d.append(htmlEl('span', null, T(lab)));
      lanesEl.append(d);
    });
    highlight(P.steps[cur]);
    box.querySelector('.dp-count').textContent = `${cur + 1} / ${P.steps.length}`;
    const nCopy = P.steps.filter((x) => x.how === 'copy').length, nDma = P.steps.filter((x) => x.how === 'dma').length, nZero = P.steps.filter((x) => x.how === 'zero').length;
    box.querySelector('.dp-sum').textContent = tr(`This path: ${nCopy} CPU copies · ${nDma} DMA transfers · ${nZero} zero-copy hand-offs`, `這條路徑：CPU 複製 ${nCopy} 次 · DMA ${nDma} 次 · 零拷貝交接 ${nZero} 次`);
    renderLedger();
    // CPU ↔ device access cheat sheet for this OS
    accessEl.replaceChildren();
    ACCESS.forEach(([t, d, lin, w, mcu]) => {
      const row = htmlEl('div', { class: 'dp-acc' });
      row.append(htmlEl('b', null, T(t)), htmlEl('p', null, T(d)), htmlEl('code', null, win ? w : lin));
      if (CF.S.productId === 'mcu') row.append(htmlEl('small', null, T(mcu)));
      accessEl.append(row);
    });
  }

  function step(d) {
    const P = PATHS[CF.S.productId];
    if (!P) return;
    cur = (cur + d + P.steps.length) % P.steps.length;
    render();
  }
  function stop() { clearInterval(timer); timer = null; if (playBtn) playBtn.textContent = tr('▶ Play', '▶ 播放'); }
  function play() {
    if (timer) { stop(); return; }
    playBtn.textContent = tr('⏸ Pause', '⏸ 暫停');
    timer = setInterval(() => { if (!box.isConnected || box.closest('details:not([open])')) { stop(); return; } step(1); }, 1800);
  }

  function build() {
    const panel = document.getElementById('osPanel');
    if (!panel) return;
    box = htmlEl('details', { class: 'datapath', open: true });
    const sum = htmlEl('summary');
    sum.append(htmlEl('span', null, tr('🔄 End-to-end data path: from the sensor / device to the GUI', '🔄 端到端資料路徑：從感測器 / 裝置一路到 GUI')));
    box.append(sum);
    box.append(htmlEl('p', { class: 'dp-title' }));
    lanesEl = htmlEl('div', { class: 'dp-lanes', 'aria-label': tr('Where the data is', '資料目前所在位置') });
    const ctl = htmlEl('div', { class: 'dp-ctl' });
    const prev = htmlEl('button', { type: 'button', class: 'btn ghost' }, '◀');
    prev.addEventListener('click', () => { stop(); step(-1); });
    playBtn = htmlEl('button', { type: 'button', class: 'btn' }, tr('▶ Play', '▶ 播放'));
    playBtn.addEventListener('click', play);
    const next = htmlEl('button', { type: 'button', class: 'btn ghost' }, '▶');
    next.addEventListener('click', () => { stop(); step(1); });
    ctl.append(prev, playBtn, next, htmlEl('span', { class: 'dp-count hint' }), htmlEl('span', { class: 'hint dp-legend' }, tr('the matching block lights up in the diagram', '方塊圖上對應的元件會亮起')));
    listEl = htmlEl('ol', { class: 'dp-list' });
    const sumEl = htmlEl('p', { class: 'dp-sum' });
    const lg = htmlEl('details', { class: 'dp-ledger' }); // closed by default: keeps the OS column about as tall as the left column
    lg.append(htmlEl('summary', null, tr('📦 How many times is the data moved? How to optimise it', '📦 資料被搬了幾次？怎麼優化')));
    ledgerEl = htmlEl('div', { class: 'lg-body' });
    lg.append(ledgerEl);
    const acc = htmlEl('details', { class: 'dp-access' });
    acc.append(htmlEl('summary', null, tr('How does the CPU reach device memory? (MMIO · DMA · to user space · notification)', 'CPU 怎麼存取裝置的記憶體？（MMIO · DMA · 到使用者空間 · 通知方式）')));
    accessEl = htmlEl('div', { class: 'dp-acc-grid' });
    acc.append(accessEl);
    box.append(lanesEl, ctl, listEl, sumEl, lg, acc);
    const snippet = panel.querySelector('details.snippet');
    if (snippet) snippet.before(box); else panel.append(box);
    box.addEventListener('toggle', () => { if (!box.open) { stop(); clearHl(); } else render(); });
  }

  function init() {
    build();
    render();
    CF.on('product', () => { stop(); cur = 0; setTimeout(render, 0); });
    CF.on('os', () => render());
    const q = new URLSearchParams(location.search);
    if (q.get('path')) { const n = parseInt(q.get('path'), 10); if (isFinite(n)) { cur = Math.max(0, n - 1); render(); } }
  }

  CF.dataPath = { PATHS, ACCESS, LEDGER, render, step };
  CF.ready(init);
})();
