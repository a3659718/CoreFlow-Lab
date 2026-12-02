# CoreFlow Lab：SoC、介面與作業系統架構實驗室

> 給 **Embedded Software / 韌體 / 驅動程式工程師** 的互動式系統架構模擬器。
> 從微瓦級的觸控 IC 到百萬瓦級的 AI 叢集，共 **6 個產品層級**：每一層都有自己的方塊圖、會動的匯流排流量、協定時序視覺化、Windows ⇄ Linux 驅動堆疊對照，以及「先弄壞再修好」的故障注入題。
> 純 HTML5 + CSS3 + Vanilla JavaScript（Canvas / SVG），**零相依套件、免建置**，可直接放到 Apache 或 GitHub Pages。

**線上 Demo：** https://a3659718.github.io/CoreFlow-Lab/ （中文介面：`?lang=zh`，右上角可切換 EN / 中文）
**v0.1 單檔垂直切片（NVMe / PCIe DMA）：** https://a3659718.github.io/CoreFlow-Lab/slice/

![中文介面總覽](docs/screenshots/24-overview-zh.png)

### v1.8 新增：工具列、命令面板、知識庫改版、架構圖解
- **固定工具列**：原本很高的標題列改成會跟著捲走，只留一條細工具列固定在頂端，手機上不再被標題列佔掉大半畫面。工具列包含：
  - **區塊捷徑**：方塊圖、參數指標、視覺化、OS 堆疊、故障實驗、事件、開機、面試題庫、一致性、DVFS、沙盒。捲動時會自動標出目前所在區塊。
  - **下拉選單**：「層級」「介面」「實驗室」「故障」（直接注入目前層級的故障、重置實驗室）「檢視」。
  - **檢視選單**：
    - 專注模式：只顯示目前區塊。
    - 暫停動畫、切換 Windows/Linux、切換語言。
    - 複製目前畫面的連結。
    - 鍵盤快捷鍵說明。
  - **系統狀態燈**：工具列上即時顯示正常或故障狀態。
- **命令面板（Ctrl+K / ⌘K / `/`）**：一個搜尋框找全部內容，包括區塊、層級、介面、25 個故障（會自動切換層級並注入）、140 題面試題、實驗室與各種動作。輸入「?」可以看快捷鍵。
- **面試知識庫改版**：
  - **三欄版面**：左邊是分類欄，分成圖解、核心基礎、介面與硬體、系統與除錯、職涯五組，每類都有進度條；中間是題目清單；右邊是閱讀區。
  - **閱讀區功能**：
    - 標記「已掌握」：進度只存在這台裝置的瀏覽器。
    - 🙈 自測模式：先只看題目與延伸追問，口頭回答後再按「顯示答案」。
    - 上一題／下一題；在知識庫內也可以用鍵盤 `j` / `k` 換題。
    - 🔗 複製題目連結：`?kb=分類&card=編號`。
  - **篩選**：可依題型篩選，包括未掌握、有圖解、試算機、互動小工具、追問鏈、程式碼。
  - **手機版**：先看清單，點題目進入閱讀頁，再用「← 題目清單」返回。
- **架構圖解（新分類，8 張大圖）**：
  - MCU（Cortex-M）方塊圖：核心、NVIC、匯流排矩陣、DMA、Flash/SRAM、APB 周邊、時脈電源、中斷線。
  - GPU 架構：GPC → SM → L2 → HBM，並把一個 SM 放大成 4 個分區。
  - 邊緣 AI / 車用 SoC：NoC、ISP、NPU、DDR。
  - 記憶體階層金字塔。
  - 儲存 I/O 堆疊：Linux 與 Windows 對照。
  - NVMe 命令流程 7 步驟。
  - x86 / ARM / Cortex-M 開機鏈。
  - 中斷完整路徑。
- **相關題目自動附圖**：圖也會附在 11 張相關題目上，例如 GPU 的 SIMT/warp、RTOS、中斷上下文、記憶體階層、安全開機。全部是內嵌 SVG，中英雙語。

![MCU 方塊圖](docs/screenshots/40-kb-mcu-diagram.png)
![GPU 架構圖](docs/screenshots/41-kb-gpu-diagram.png)
![SoC 架構圖](docs/screenshots/42-kb-soc-diagram.png)
![NVMe 命令流程](docs/screenshots/43-kb-nvme-flow.png)
![固定工具列](docs/screenshots/44-toolbar-overview.png)

### v1.7 新增：規格章節對照 + 手機版修正
- **規格章節對照（除錯時查哪本規格、哪一章）**：涵蓋 19 份規格／文件，包括 I²C（NXP UM10204）、SMBus/PMBus、SPI、UART、CAN（ISO 11898）、USB 2.0、HID over I²C、PCIe Base、NVMe、SATA/AHCI、ONFI、MIPI CSI-2/D-PHY、DDR/HBM（JEDEC）、IEEE 802.3/CMIS/RoCE、CUDA、ADC、UEFI/ACPI/Devicetree、AMBA AXI，以及 Linux DMA/IRQ 文件。每份都列出「章節標題 → 什麼情況要查」。
  - **視覺化面板**：選任何介面，下方會出現「📖 這個介面除錯時要查的規格章節」。廠商專有的連結（例如 HDD 伺服）會直接說明沒有公開標準。
  - **故障題卡**：每張都會標出「📖 查規格：」最相關的章節。
  - **知識庫**：新增「規格章節速查」分類（21 張，含一張「除錯時怎麼查規格」）。
  - 章節以標題為主；編號只在該版本穩定時才標，查詢時請用標題搜尋 PDF。`?spec=1` 會讓清單預設展開。
- **手機版修正**：
  - 方塊圖與視覺化畫布在手機上原本被縮到字只剩約 4 px、文字互相重疊。現在保留最小寬度並可左右滑動，並加上「← 左右滑動看完整畫面 →」提示。
  - 滑鼠提示改成手機點一下就固定顯示，點別處或捲動時收起。原本手指一放開提示就消失。
  - 按鈕與輸入框在手機上加大成適合手指點的尺寸。
  - 邏輯分析儀的時間軸標籤在窄螢幕不再重疊。
- **另修一個隱藏 bug**：邏輯分析儀在觸控時若手勢被瀏覽器接手（捲動），拖曳狀態會卡住，之後每一幀都重畫、持續吃 CPU。

![規格章節對照（視覺化面板 + 故障卡）](docs/screenshots/38-spec-refs.png)
![規格章節速查（知識庫）](docs/screenshots/39-kb-spec-map.png)

### v1.6 新增：電源、安全、網路虛擬化、控制與訊號處理、行為面試（知識庫共 111 張、17 類）
- **電源管理（5 張）**：Linux 休眠/恢復逐步拆解、runtime PM 與 autosuspend、CPU 閒置狀態損益平衡試算、MCU 低功耗模式（含「睡眠電流 400 µA」除錯追問）、喚醒來源與「休眠時電池掉很快」追問鏈。
- **安全（6 張）**：安全開機信任鏈、TrustZone / TEE、韌體記憶體安全漏洞（含錯誤與正確的長度檢查程式）、旁通道與故障注入（常數時間比較）、金鑰/除錯埠/安全更新、「USB 解析器當機」資安事件追問鏈。
- **網路與虛擬化（5 張）**：Linux 收包路徑與 NAPI（線速封包預算試算）、sk_buff/卸載/零拷貝（XDP、AF_XDP、DPDK、RDMA）、CPU 虛擬化、virtio / VFIO / SR-IOV 對照、「線速 40% 就掉包」追問鏈。
- **控制與訊號處理（6 張）**：**PID 步階響應小工具**（改 Kp/Ki/Kd 與輸出上限，同時畫出有無 anti-windup 的曲線）、Q 格式定點數試算、FIR/IIR 與一階低通 α 試算、取樣/混疊/ENOB/時脈抖動試算、控制迴路延遲與相位裕度試算、互補濾波與卡爾曼濾波。
- **行為面試（5 張）**：工程師版 STAR、完整的韌體 STAR 示範故事（逐步展開）、Amazon Leadership Principles 韌體版對照、各公司行為面試重點（依公開資訊）、面對「我不知道」與反問面試官。

**v1.6 除錯（隱藏 bug 修正）**
- 知識庫死結小工具：切換分類或搜尋後計時器沒有停止，會一直累積（記憶體/CPU 洩漏）。
- DVFS 引擎：浮點誤差讓每個層級一開頁就誤報「電壓不足」。
- 架構沙盒：數量或速率設為 0 時顯示「Infinity%」；功耗上限輸入 0 會被改成 1 W。
- SPI 試算機在所有延遲都是 0 時顯示「Infinity MHz」。
- `?coh=tx` 深層連結時 RX/TX 按鈕的 aria-pressed 狀態錯誤。
- 挑戰模式 NVIC 欄位輸入非數字時被當成 0（變成最高優先權）。
- 中文模式下仍是英文的文字：DVFS 調速器狀態、沙盒的所有診斷訊息與預設組名稱、Staff Lab 狀態標籤、邏輯分析儀摘要、參數警告訊息、PCIe 完成模式按鈕。

![電源管理](docs/screenshots/33-kb-power.png)
![安全](docs/screenshots/34-kb-security.png)
![PID 小工具與定點數](docs/screenshots/35-kb-control-pid.png)
![網路與虛擬化](docs/screenshots/36-kb-netvirt.png)
![行為面試](docs/screenshots/37-kb-behavior.png)

### v1.5 新增：大廠技術面試四大類（31 張題卡，知識庫共 84 張）
- **C 語言手寫題（8 張）**：memmove（處理重疊）、位元操作（附位元試算機：popcount、反轉、位元組交換、2 的次方判斷）、endianness 與可攜的位元組存取、aligned_malloc/free、const/volatile/函式指標宣告、struct padding/packed/bit-field、整數提升與未定義行為陷阱表、鏈結串列與 atoi（含溢位檢查）。每張都有可直接看的 C 程式碼與面試官追問。
- **並行與記憶體模型（8 張）**：**記憶體順序 litmus 小工具**（Store buffering / Message passing × SC / x86-TSO / ARM 弱序 × 加不加屏障，每次跑 10,000 次看結果分布，直接看到「x86 正常、ARM 壞掉」）、C11 atomic 手寫 spinlock、CAS 與 ABA（追問鏈）、條件變數生產者/消費者、rwlock/seqlock/RCU、false sharing（試算機）、lock-free SPSC 環形緩衝、volatile/atomic/屏障保證對照表。
- **計算機架構（8 張）**：管線 hazard 與 CPI 試算、分支預測與無分支寫法、亂序/超純量/推測執行（Spectre）、快取 tag/index/offset 位址拆解試算、AMAT 多層快取試算、TLB reach 與 huge page 試算、迴圈順序與區域性、MESI 與 DMA 一致性。
- **匯流排協定實務（7 張）**：I2C 上拉電阻試算 + 匯流排救援程式、SPI 四種模式與最高讀取時脈試算、UART 鮑率誤差試算（含小數除數）、CAN 匯流排負載試算與錯誤狀態、USB 列舉深度追問、PCIe TLP 效率試算、「I2C 感測器偶爾 NAK」除錯追問鏈。
- 「在模擬器裡試試看」新增可直接打開 **邏輯分析儀**（SPI 模式錯誤 / I2C 解碼）與 **快取一致性實驗**；`?kb=cprog|concur|arch|bus` 可直接開啟分類。

![記憶體順序 litmus 小工具](docs/screenshots/29-kb-memory-ordering.png)
![C 語言手寫題](docs/screenshots/30-kb-c-coding.png)
![計算機架構試算](docs/screenshots/31-kb-architecture.png)
![匯流排協定實務](docs/screenshots/32-kb-bus.png)

### v1.4 新增：作業系統、系統設計、除錯追問、量化取捨（知識庫擴充到 53 張）
- **作業系統核心觀念（11 張）**：行程/執行緒、系統呼叫路徑、死結四條件與預防、同步原語（mutex/semaphore/spinlock/condvar/RCU）、IPC、分頁置換（LRU/Clock/工作集）、fork + COW、檔案系統與日誌、排程（CFS/EEVDF/RT）、虛擬記憶體與 TLB、中斷上下半部。附 **死結互動小工具**：兩條執行緒搶兩把鎖，勾選「固定上鎖順序」即可看到死結消失。
- **底層系統設計（4 題逐步示範解答）**：高速 ADC 送進 Linux、斷電不掉資料的 flash 日誌、可回滾的 A/B OTA、2 GB/s FPGA 擷取送進 Linux。依「需求 → 數字 → 資料路徑 → 中斷/並行 → 失效模式 → 可觀測性 → 取捨」一步步展開，每題附 **可直接改數字的試算機**（頻寬、緩衝、中斷率、hold-up 能量、OTA 時間…）。
- **除錯深度題（5 題追問鏈）**：模擬面試官一路追問「先看什麼 → 看到 X 下一步 → 根因 → 修法 → 怎麼防止再發生」，按「下一步」逐層揭露。
- **量化與架構取捨（8 張）**：必背數量級、Little's law 與 M/M/1 排隊、緩衝大小/中斷率/CPU 預算、Amdahl 平行擴展、功耗與電池壽命、all-reduce 通訊估算、架構取捨對照表（中斷 vs 輪詢、DMA vs PIO、RTOS vs Linux…）、怎麼講取捨與量化成果；附試算機。
- 每張卡都可「在模擬器裡試試看」直接跳到對應的層級/介面/故障畫面；`?kb=os|design|debug|quant` 可直接開啟分類。

![作業系統 + 死結小工具](docs/screenshots/25-kb-os-deadlock.png)
![底層系統設計逐步解答 + 試算機](docs/screenshots/26-kb-system-design.png)
![除錯追問鏈](docs/screenshots/27-kb-debug-chain.png)
![量化與取捨試算機](docs/screenshots/28-kb-quant.png)

### v1.3 新增
- **中英介面切換**：右上角 `EN / 中文`，選擇會記住；故障題、視覺化說明、指標、模組介面全部有中文。
- **滑鼠提示**：滑鼠停在任何方塊、匯流排、指標、參數、OS 堆疊層或 IRQ 路徑上，會跳出小方框說明「這是什麼、做什麼用」（約 110 個名詞，中英對照）。
- **GPU 架構**：Lv.6 新增 `HBM / SM` 視覺化：SM 內 4 個分區、warp 排程與記憶體停頓、記憶體階層、合併存取（coalescing）、佔用率計算器與 roofline；新增 2 題 GPU 故障題。
- **開機流程**：x86 UEFI（電源時序 → Boot Guard → SEC/PEI 記憶體訓練 → DXE PCIe 列舉/ACPI → BDS Secure Boot → bootloader → kernel → 驅動/root → 使用者空間）、ARM 嵌入式（BootROM → TF-A/SPL → U-Boot → Linux + DT）、Cortex-M（向量表 → SystemInit → C runtime → RTOS），每段都有「做什麼、常見故障、怎麼除錯、面試題」與可注入的開機故障。
- **面試知識庫**：Linux kernel、GPU 架構、嵌入式 C/RTOS（附程式碼）、除錯情境題、頂尖大廠考法，30 張題卡，可搜尋、隨機模擬題，並可一鍵跳到對應的模擬畫面。
- **v0.1 垂直切片**：`slice/index.html` 單一檔案的 NVMe/PCIe DMA 模擬器（雙層 Canvas、除錯器式控制、PCI Command/Status 暫存器檢視器、Windows/Linux 終端機對照輸出）。

---

## 目錄
- [這個專案在做什麼](#這個專案在做什麼)
- [6 個產品層級](#6-個產品層級)
- [截圖導覽](#截圖導覽)
- [架構示意圖](#架構示意圖)
- [故障注入題庫（25 題）](#故障注入題庫25-題)
- [Staff-Level 系統面試實驗室](#staff-level-系統面試實驗室)
- [其他模組](#其他模組)
- [快速開始與 URL 參數](#快速開始與-url-參數)
- [部署](#部署)
- [模型說明](#模型說明)

---

## 這個專案在做什麼

韌體／驅動面試最常被追問的不是「這是什麼」，而是「**它怎麼動、哪裡會卡、壞了怎麼查、怎麼修**」。CoreFlow 把這些問題做成單一畫面的儀表板：

| 區塊 | 內容 |
|---|---|
| **6 層級選擇列** | 頂部精簡的 6 顆按鈕，切換後方塊圖、參數、模型、故障題與 OS 堆疊全部跟著換 |
| **系統方塊圖** | SVG 方塊圖，封包沿著每條匯流排流動；故障時線路變紅、封包卡住堆積 |
| **協定與時序視覺化** | 點任一條介面線即放大：I2C/SPI 波形、SAR ADC 轉換、觸控 ΔC 熱圖、HDD 伺服 PID、LDPC、NVMe TLP、NAND FTL、ONFI 匯流排、DMA 描述符環、CSI-2 虛擬通道、dma-buf、CAN FD、GPUDirect + PAM4 |
| **Windows ⇄ Linux** | 每一層、每個介面都有對應的驅動堆疊（使用者態 → 核心 → IRQ → 韌體/ACPI/Device Tree → 裝置韌體）與實際可用的程式碼範例 |
| **即時指標** | 吞吐量、平均/p99 延遲、中斷率、CPU 負載、佇列佔用、背壓，以及每層特有的工程指標（ENOB、WAF、ζ、BER、TEC…） |
| **故障注入實驗室** | 23 題，每題都有「看起來合理但錯」的陷阱修法與正確修法，並解釋原因 |
| **Staff-Level 實驗室** | 優先權反轉、無鎖環形緩衝區＋記憶體屏障、Scatter-Gather DMA＋IOMMU |

所有可調參數（時脈 MHz、封包速率 kHz、佇列深度、Kp/Ki/Kd、取樣時間、OP%…）一律使用**數值輸入框**，不使用滑桿，方便精準重現情境。

---

## 6 個產品層級

| 層級 | 產品 | 資料路徑 | 重點視覺化 | 韌體面試重點 |
|---|---|---|---|---|
| **Lv.1** | Industrial MCU（STM32） | Power/Clock → SPI（8 通道 16-bit ADC + DAC）→ I2C（TMP117 溫度 + 24LC256 EEPROM）→ GPDMA → USB HS CDC | SAR ADC 逐次逼近、取樣電容建立時間、Nyquist/混疊、ENOB；SPI 管線化 ADC（結果延遲 2 個 frame）+ DAC 第二顆 CS；I2C 溫度讀取 + EEPROM 頁寫入 + ACK polling；時脈樹 PLL | 來源阻抗與 t_ACQ、過取樣的極限、DMA ping-pong、NVIC 優先權、EEPROM 頁邊界、I2C 9-clock 解鎖 |
| **Lv.2** | 電容觸控終端（Apple/Google/Meta 類） | 互電容觸控矩陣 → DSP 濾波與防掌誤觸 → INT 喚醒 → I2C/SPI（120/240 Hz HID）→ Host SoC | 32×18 ΔC 熱圖、Tx 掃描、DSP 管線各階段、頻率跳頻雜訊評分、手掌/鬼點分類 | 充電器共模雜訊、跳頻、Confidence 用法、IRQF_ONESHOT、I2C 上拉電阻與上升時間（Fm+ 需 t_r ≤ 120 ns）、HID-over-SPI |
| **Lv.3** | 企業冷儲存 HDD（AWS/Azure/GCP 類） | Host → SATA/SAS → NCQ 重排 → DRAM 快取 → Cortex-R 伺服（PID VCM 尋軌）→ 讀寫通道（LDPC ECC） | SATA NCQ FIS 交換、盤面 RPO 排程 + tag 表、PID 階躍響應與 PES、LLR 分布與 LDPC 迭代 | ζ = Kd/(2√Kp)、寫入禁止視窗、旋轉振動前饋、軟判決 LDPC、read retry |
| **Lv.4** | NVMe SSD / FPGA 擷取卡 | Host → PCIe Gen4/5（DMA 環形緩衝 + Doorbell）→ DDR4 對應表 → 多通道 ONFI NAND（FTL、GC、磨損平均） | NVMe TLP 序列與 SQ/CQ 指標、NAND 區塊熱圖、ONFI 指令週期（CLE/ALE/WE#/RE#/R/B#）、die 交錯、FPGA C2H 描述符環 | MSI-X vs Hybrid Polling、WAF 與 OP、LTSSM 降速、描述符環大小 = 速率 × 最差延遲、中斷合併 |
| **Lv.5** | 多鏡頭 Edge AI / 自駕（Tesla/NVIDIA/Qualcomm 類） | 4× MIPI CSI-2（VC0–VC3）→ ISP → NoC → LPDDR5X（零拷貝 DMA-BUF）→ GPU/NPU + CAN-FD | CSI-2 短/長封包、資料標識（VC + DT）、ECC/CRC、lane 位元組分散；dma-buf 緩衝池狀態；CAN FD 位元級波形（BRS、填充位元、CRC-17、錯誤訊框） | D-PHY deskew、V4L2 DMABUF/EXPBUF、dma_fence、NoC QoS、CAN 終端電阻、TEC/REC 與 bus-off 恢復 |
| **Lv.6** | 雲端 AI 伺服器叢集（NVIDIA/Google TPU/Meta 類） | Host CPU → PCIe Gen5/CXL 記憶體池化 → 8× GPU/TPU（NVLink）→ GPUDirect RDMA NIC → CPO 矽光子（PAM4）+ BMC（SMBus/Redfish） | GPUDirect 零拷貝 vs 主機繞道、PAM4 電轉光、眼圖與 Pre/Post-FEC BER、SMBus 溫度讀取 | kernel bypass（ibverbs）、nvidia-peermem、KP4 FEC 門檻、BMC 熱管理 |

---

## 截圖導覽

### Lv.2 觸控終端：充電器雜訊造成鬼點
左：32 Tx × 18 Rx 的 ΔC 熱圖，Rx 方向出現雜訊條紋，紅圈為鬼點；右：DSP 管線各階段統計與 Tx 頻率雜訊分數（固定 150 kHz 正好落在雜訊頻帶）。
![觸控矩陣](docs/screenshots/02-lv2-touch-matrix.png)

### Lv.3 HDD：伺服 PID 參數錯誤
Kp 過大、Kd 過小 → ζ ≈ 0.2、超調約 50% 並振盪，PES 超出寫入禁止門檻，寫入被延到下一圈。
![HDD 伺服](docs/screenshots/03-lv3-hdd-servo.png)

### Lv.4 NVMe SSD：NAND 90% 滿導致 GC 抖動
左：NVMe 指令的 PCIe TLP 序列（Doorbell → MRd/CplD → DMA → CQE → MSI-X）與 SQ/CQ 環狀指標；右：64 區塊 × 16 頁的 NAND 熱圖（綠 = 有效、灰 = 無效、橘 = GC 抹除）。
![SSD GC](docs/screenshots/04-lv4-ssd-nand-gc.png)

### Lv.5 Edge AI：CSI-2 lane skew 造成 CRC 錯誤
長 FPC 線讓 D3 lane 偏移，VC2（CAM2）長封包 CRC 失敗、整張 frame 被丟棄。
![CSI-2](docs/screenshots/05-lv5-edge-csi2.png)

### Lv.6 AI 叢集：CPO 雷射劣化，PAM4 眼圖閉合
![AI 叢集](docs/screenshots/06-lv6-ai-rdma-cpo.png)

### 細節視覺化

| ONFI NAND 匯流排（00h-位址-30h-tR-資料輸出、80h/10h、60h/D0h、70h 狀態） | CAN FD：少一顆終端電阻 → 錯誤訊框 → TEC 上升 → bus-off |
|---|---|
| ![ONFI](docs/screenshots/07-onfi-bus.png) | ![CAN FD](docs/screenshots/08-canfd-busoff.png) |

| HDD 讀寫通道：弱磁頭 → 硬判決 LDPC 失敗 | FPGA C2H 描述符環：32 格 + 每格一次中斷 → 溢位 |
|---|---|
| ![LDPC](docs/screenshots/09-ldpc.png) | ![DMA ring](docs/screenshots/10-fpga-ring.png) |

### 虛擬邏輯分析儀（底部抽屜）
SPI Slave 改用相反 CPHA，MISO 解碼變紅（`0xF7 ≠ 0xEF`）；改正 Master 的 SPI Mode 後轉綠。游標量測 Δt = 125 ns → 8 MHz。
![邏輯分析儀](docs/screenshots/11-logic-analyzer.png)

### 白板面試挑戰模式 / 快取一致性 + DVFS / 架構沙盒
![挑戰模式](docs/screenshots/12-challenge.png)
![一致性與 DVFS](docs/screenshots/13-coherency-dvfs.png)
![沙盒](docs/screenshots/14-sandbox.png)

### Staff-Level 實驗室
| 優先權反轉（無 PI → H 錯過 deadline） | 無鎖環形緩衝區 + 記憶體屏障 | SG-DMA：關閉 IOMMU 時的惡意 DMA |
|---|---|---|
| ![PI](docs/screenshots/15-staff-priority-inversion.png) | ![Barrier](docs/screenshots/16-staff-memory-barrier.png) | ![IOMMU](docs/screenshots/17-staff-iommu.png) |

### GPU 架構：SM、warp、記憶體階層、佔用率（Lv.6 → HBM / SM）
stride 32 的存取讓每個 warp 抓 32 個 sector、只有 13% 有效頻寬；右邊是佔用率計算器與 roofline。
![GPU SM](docs/screenshots/18-gpu-sm.png)

### 滑鼠提示（中文）
![Tooltip](docs/screenshots/19-tooltip-zh.png)

### 開機流程：initramfs 缺 NVMe 驅動 → VFS 無法掛載 root
![Boot flow](docs/screenshots/22-boot-flow.png)

### 面試知識庫
![Knowledge base](docs/screenshots/23-knowledge-base.png)

### v0.1 垂直切片：PCIe DMA & NVMe NAND（單一 HTML 檔）
![Slice](docs/screenshots/20-slice-overview.png)

---

## 架構示意圖

### 程式模組

```mermaid
flowchart LR
  subgraph Page["index.html（單一畫面儀表板）"]
    UI["6 層級選擇列 · 方塊圖 SVG · 參數 · 指標<br/>視覺化 Canvas · OS 堆疊 · 故障實驗室"]
  end

  Catalog["js/products.js<br/>6 層級：節點、連線、模型、<br/>23 題故障、OS 堆疊、程式範例、計算器"]

  subgraph Core["assets/app.js（核心）"]
    State["全域狀態 S"]
    Sims["裝置模擬<br/>NAND FTL · HDD NCQ · PAM4 · 熱"]
    Models["通用效能模型<br/>CPU 預算 + M/M/1 + Little's law"]
    Viz["內建視覺化<br/>Wave · Bus · PCIe/NVMe · RDMA/CPO"]
    Bridge["window.CoreFlow<br/>ready · on/emit · registerViz"]
  end

  subgraph Plugins["js/ 外掛"]
    VE["vizEmbedded.js<br/>ADC · 觸控 · 伺服 · LDPC · NCQ · ONFI<br/>DMA ring · CSI-2 · dma-buf · CAN FD"]
    LA["logicAnalyzer.js"]
    CT["coherencyThermal.js"]
    CM["challengeMode.js"]
    SB["sandbox.js"]
    SL["staffLab.js"]
  end

  Catalog -->|"CoreFlowCatalog(kernel)"| Core
  State --> Sims --> Models --> UI
  Viz --> UI
  Bridge <-->|"frame / metrics / product / iface / os"| VE & LA & CT & CM & SB & SL
  VE -->|"registerViz(kind)"| Viz
  CT -->|"S.perfScale（DVFS 降頻）"| Models
```

載入順序：`products.js` → `app.js` → `vizEmbedded.js` → 各模組；核心在 `DOMContentLoaded` 後啟動，模組透過 `CoreFlow.ready()` 初始化。

### 6 層級資料路徑

```mermaid
flowchart TB
  subgraph L1["Lv.1 Industrial MCU"]
    AFE[類比前端] --> ADC[SPI ADC/DAC] -->|SPI 20 MHz| MCU[STM32H5]
    TMP[TMP117 + 24LC256] -->|I2C| MCU
    MCU --> DMA[GPDMA] --> MCU
    MCU -->|USB HS Bulk CDC| PC[Host PC]
  end
  subgraph L2["Lv.2 Touch Terminal"]
    MAT[互電容矩陣] -->|Tx/Rx 掃描| DSP[觸控 DSP]
    DSP -->|INT#| HS[Host SoC]
    DSP -->|HID over I2C/SPI 240 Hz| HS
  end
  subgraph L3["Lv.3 Cold Storage HDD"]
    H3[Host/HBA] -->|SATA/SAS| SOC[Cortex-R SoC + NCQ] --> SV[伺服 PID/VCM] --> PL[盤片]
    PL --> RW[讀寫通道 LDPC] --> SOC
  end
  subgraph L4["Lv.4 NVMe SSD / FPGA"]
    H4[Host] -->|PCIe Gen4/5 Doorbell| CT4[NVMe 控制器] -->|ONFI| NAND[NAND FTL/GC/WL]
    FPGA[FPGA 擷取卡] -->|C2H 描述符環| HM[Host DRAM]
  end
  subgraph L5["Lv.5 Edge AI"]
    CAM[4× Camera] -->|GMSL2| DES[Deserializer] -->|CSI-2 VC0-3| ISP --> NOC[NoC] --> DDR[LPDDR5X dma-buf] --> NPU[GPU/NPU]
    NPU -->|CAN FD| VEH[車輛匯流排]
  end
  subgraph L6["Lv.6 AI Cluster"]
    CPU6[Host CPU] -->|PCIe5/CXL| SW[Switch] --> GPU[8× GPU NVLink] -->|GPUDirect| NIC[RDMA NIC] -->|PAM4| CPO[CPO 光引擎]
    BMC -->|SMBus| GPU
  end
```

### NVMe 指令生命週期（Lv.4 PcieViz 動畫內容）

```mermaid
sequenceDiagram
  participant D as Host 驅動
  participant M as Host DRAM (SQ/CQ)
  participant C as NVMe 控制器
  D->>M: 寫入 SQE 到 SQ[tail]
  D->>C: MWr SQ Tail Doorbell
  C->>M: MRd 抓取 SQE (64 B)
  M-->>C: CplD
  C->>C: FTL L2P → NAND tR
  C->>M: MWr 4 KiB 資料 (DMA → PRP)
  C->>M: MWr CQE (phase bit)
  alt MSI-X
    C->>D: MSI-X → ISR/DPC（Linux：top-half）
  else Polling / Hybrid polling
    D->>M: 輪詢 CQ phase bit
  end
  D->>C: MWr CQ Head Doorbell
```

---

## 故障注入題庫（25 題）

每題都有一個「看起來合理但錯誤」的修法與一個正確修法；選錯會在事件紀錄中說明為什麼錯。

| 層級 | 故障 | 陷阱修法 | 正確修法 |
|---|---|---|---|
| Lv.1 | 高阻抗感測器 → ADC 建立時間不足（通道串擾） | 開 16× 過取樣 | 加運放緩衝 + RC kickback 濾波（或拉長 t_ACQ） |
| Lv.1 | 沒用 DMA → SPI Overrun | 提高 SPI 時脈 | GPDMA 環形雙緩衝 |
| Lv.1 | 80 B 跨 EEPROM 頁寫入 → 位址回捲覆蓋 | 提高 I2C 到 1 MHz | 依頁邊界分段 + ACK polling |
| Lv.1 | I2C 匯流排鎖死（Slave 卡住 SDA） | 重置 MCU 的 I2C 周邊 | 9 個時脈恢復脈衝 + STOP |
| Lv.2 | 充電器共模雜訊 → 鬼點 | 把觸控門檻提高 3 倍 | 開啟 Tx 頻率跳頻 |
| Lv.2 | 關閉防掌誤觸 | 降低回報率到 60 Hz | 面積 + 形狀分類，回報 Confidence = 0 |
| Lv.2 | INT# 中斷風暴（level 觸發未清除） | 提高 GPIO 中斷優先權 | threaded IRQ（IRQF_ONESHOT）讀報告清 INT |
| Lv.2 | 上拉太弱 → I2C 只能跑 100 kHz | 回報率提高到 360 Hz | 加強上拉 → Fm+ 1 MHz（或改 HID-over-SPI） |
| Lv.3 | 關閉 NCQ | 提高 SoC 時脈 | 開啟 NCQ（RPO 重排） |
| Lv.3 | 伺服 PID 參數錯誤 | 提高主軸轉速 | 重調 Kp/Ki/Kd（ζ ≈ 0.85） |
| Lv.3 | 機櫃旋轉振動 | 關閉寫入快取 | 開啟 RV 加速度計前饋 |
| Lv.3 | 弱磁頭 → LDPC 解碼失敗 | NCQ 深度加到 256 | 軟判決 LDPC + read retry |
| Lv.4 | NVMe 中斷風暴 | 佇列深度加到 1024 | Hybrid Polling |
| Lv.4 | NAND 90% 滿 GC 抖動 | 加大佇列深度 | 磨損平均 + 背景 GC + TRIM |
| Lv.4 | PCIe 降速到 Gen3 x1 | 增加 NVMe 佇列數 | 修通道 + 重新訓練連結（LTSSM Recovery/Equalization） |
| Lv.4 | FPGA C2H 描述符環溢位 | 改用 4 KiB 描述符 | 環加到 1024 + 每 32 筆合併中斷（或綁核輪詢） |
| Lv.5 | CSI-2 lane skew → CRC 錯誤 | 提高 ISP 時脈 | D-PHY deskew 校正 |
| Lv.5 | ISP 與 NPU 之間 memcpy | 多開 memcpy 執行緒 | dma-buf 共享（EXPBUF → import fd） |
| Lv.5 | NPU 突發流量餓死 ISP | 加深 ISP line buffer | NoC QoS：ISP 即時等級 + NPU 頻寬限制 |
| Lv.5 | 少一顆 CAN 終端電阻 → bus-off | 資料段提高到 5 Mbit/s | 補 120 Ω 終端 + bus-off 恢復 |
| Lv.6 | GPUDirect 失效（繞道主機記憶體） | 增加 memcpy 執行緒 | 啟用 GPUDirect RDMA（peer memory） |
| Lv.6 | CPO 雷射劣化，眼圖閉合 | 把雷射偏壓電流開到最大 | SerDes 重新訓練 + RS(544,514) FEC |
| Lv.6 | 風扇故障，SMBus 過熱警報 | 遮蔽 SMBALERT# | 風扇曲線拉高 + GPU 功耗上限 |
| Lv.6 | GPU stride 存取 → 未合併記憶體存取 | 每個 block 加到 1024 執行緒 | 改成 SoA / 連續存取 |
| Lv.6 | 每執行緒 255 個暫存器 → 佔用率 12.5% | 每個 block 多配 shared memory | `__launch_bounds__` / `-maxrregcount=64` |

---

## Staff-Level 系統面試實驗室

在「Interview Fault-Injection Lab」面板右上角切換 **Fault Cards ⇄ Staff-Level Lab**（`js/staffLab.js`）。

### 1. 優先權反轉（Priority Inversion）與 Mutex / Spinlock
- 單核固定優先權排程器，三個任務 H > M > L 的捲動甘特圖。
- L 持有 mutex，H 在 t=4 等鎖而阻塞，M 在 t=5 搶占 L 跑 9 個 tick → **H 在 t=19 才完成，錯過 t=12 的 deadline**（Mars Pathfinder 經典案例）。
- 勾選 **Enable Priority Inheritance**：L 被提升到 H 的優先權（甘特圖上顯示 `p3`），M 無法搶占，L 釋放鎖後 H 立即執行，**t=10 完成**。
- 切到 **Spinlock（preemption off）**：持鎖期間不可搶占，反轉時間被限制在臨界區長度（SMP 下 H 會在另一顆核心空轉）。
- 依 OS 顯示對應 API：Linux `rt_mutex` / `PTHREAD_PRIO_INHERIT` / PREEMPT_RT、FreeRTOS `xSemaphoreCreateMutex()`；Windows AutoBoost / `KeAcquireSpinLock` 提升 IRQL。

### 2. 無鎖環形緩衝區與記憶體屏障（`DMB` / `smp_wmb`）
- 生產者 CPU0：`buf[w] = payload; WRITE_ONCE(w_idx, w+1);`，store 先進入 **store buffer**。
- ARMv8 弱記憶體模型下，`w_idx` 可能比 payload 先變成可見 → 消費者 CPU1 讀到舊資料（紅色 CORRUPTED READ）。
- 按 **Insert Memory Barrier (smp_wmb)**：store buffer 中出現 `DMB ISHST` 柵欄，順序被強制，遙測轉綠（實測 7/18 損壞 → 0/15）。
- 可切換消費者端 `smp_rmb()` 與架構 **x86-64 (TSO)**（store-store 天生有序，只需編譯器屏障），並提示 `smp_store_release()` / `smp_load_acquire()` 寫法。

### 3. Scatter-Gather DMA 與 IOMMU 保護
- 實體記憶體為碎片化的 4 KiB 頁（K = 核心、U = 其他行程、F = frame 頁），DMA 引擎依 SG 描述符清單把 8 塊寫入分散的頁，右側組成連續的虛擬 frame。
- IOMMU 開啟時描述符裡是連續的 IOVA，經 IOMMU 頁表轉成分散的 PA。
- **Inject Rogue DMA Write**：
  - IOMMU **關閉** → 寫入核心頁 → `KERNEL PANIC`（Windows 顯示 BUGCHECK 0x139）。
  - IOMMU **開啟** → 交易被擋下並記錄 `DMAR: [DMA Write NO_PASID] … fault reason 0x05 PTE Write access is not set`（Windows：Kernel DMA Protection）。

---

## 其他模組

| 模組 | 檔案 | 內容 |
|---|---|---|
| 虛擬邏輯分析儀 | `js/logicAnalyzer.js` | 底部抽屜；4–8 通道；Sample Rate / Trigger Delay / Timebase 數值輸入；滾輪縮放、拖曳平移；A/B 游標量測 Δt 與 1/Δt；SPI/I2C 解碼氣泡；CPOL/CPHA 不匹配 bug |
| 快取一致性 + 熱管理/DVFS | `js/coherencyThermal.js` | DMA 與 CPU Cache 不一致（Invalidate / Clean / Non-cacheable 各自適用的方向）；P = C·V²·f 功耗、熱 RC 模型、超溫自動降頻降壓；6 層級各有自己的電源域 |
| 白板挑戰模式 | `js/challengeMode.js` | 3 個 180 秒情境（STM32 ADC+USB 掉包、NVMe WAF 崩潰、AI 叢集 CPU 瓶頸），即時檢查表與架構檢討摘要 |
| 架構沙盒 | `js/sandbox.js` | 自組 Host / 介面 / 周邊，計算各共享匯流排使用率與整機功耗，過載時紅色脈動 |

---

## 快速開始與 URL 參數

```bash
git clone https://github.com/a3659718/CoreFlow-Lab.git
cd CoreFlow-Lab
python -m http.server 8080
# 瀏覽器開 http://localhost:8080
```

| 參數 | 範例 | 說明 |
|---|---|---|
| `lang` | `zh` / `en` | 介面語言（也可按右上角按鈕） |
| `tip` | `node.ssd.ctrl` | 開頁就把滑鼠提示釘在某個方塊上 |
| `boot` | `x86` `arm:dtb` `mcu:vtor` | 開機流程平台（可加 `:故障`），搭配 `settle=1` 直接跑到故障點 |
| `kb` | `linux` `os` `gpu` `embedded` `design` `debug` `quant` `cprog` `concur` `arch` `bus` `power` `security` `netvirt` `control` `visual` `behavior` `spec` `company` | 知識庫預先篩選並展開題卡 |
| `spec` | `1` | 視覺化面板下方的「規格章節對照」預設展開 |
| `card` | `0` | 知識庫直接打開第 N 題（配合 `kb=`） |
| `practice` | `1` | 知識庫預設開啟自測模式 |
| `kbq` | `dma` | 知識庫預先搜尋 |
| `tier` | `mcu` `touch` `hdd` `ssd` `edge` `ai` | 產品層級（舊連結 `storage` 會自動轉成 `ssd` / `hdd`） |
| `iface` | `ain` `scan` `vcm` `onfi` `c2h` `csi` `canlink` `optical`… | 預設開啟的介面視覺化 |
| `os` | `linux` | OS 堆疊 |
| `fault` | `adcSettling,eepromPage` | 開頁就注入故障（逗號分隔） |
| `staff` | `pi` `rb` `sg` | 直接打開 Staff-Level 實驗室（`fix=1` 套用修正、`rogue=off` 模擬無 IOMMU 的惡意 DMA） |
| `la` | `1` `i2c` `mismatch` | 打開邏輯分析儀（`cursors=1` 預放游標） |
| `challenge` | `1`～`3` `menu` | 直接開始挑戰 |
| `coh` `cohfix` `hot` | `rx` / `invalidate` / `1` | 一致性情境與 DVFS 超溫 |
| `only` | `vizPanel,osPanel` | 只顯示指定面板 |
| `settle` | `1` | 快轉模擬（截圖用） |

例如：`?tier=hdd&iface=vcm&fault=servoPid&os=linux`

### 目錄結構

```
CoreFlow-Lab/
├── index.html
├── slice/index.html            v0.1 單檔垂直切片（NVMe / PCIe DMA 模擬器）
├── .htaccess                   Apache：Gzip、快取、安全標頭
├── assets/
│   ├── app.css
│   └── app.js                  核心：狀態、模擬、通用模型、內建視覺化、方塊圖、模組橋接
├── js/
│   ├── i18n.js                 中英翻譯（介面、故障、說明文字）
│   ├── products.js             6 層級目錄（節點/連線/模型/故障/OS 堆疊/範例/計算器）
│   ├── glossary.js             滑鼠提示引擎 + 約 110 個名詞說明
│   ├── vizEmbedded.js          韌體向視覺化（ADC、觸控、伺服、LDPC、ONFI、DMA ring、CSI-2、dma-buf、CAN FD、GPU SM）
│   ├── logicAnalyzer.js
│   ├── coherencyThermal.js
│   ├── challengeMode.js
│   ├── sandbox.js
│   ├── staffLab.js
│   ├── bootFlow.js             開機流程（x86 UEFI / ARM / Cortex-M）
│   ├── specRefs.js             規格章節對照（介面 / 故障 / 知識庫共用）
│   ├── kbDiagrams.js           架構圖解（MCU、GPU、SoC、記憶體階層、I/O 堆疊、NVMe、開機鏈、中斷，內嵌 SVG）
│   ├── interviewBank.js        面試知識庫（140 題：分類欄 + 清單 + 閱讀區、自測模式、試算機、小工具）
│   └── toolbar.js              固定工具列、下拉選單、專注模式、Ctrl+K 命令面板
└── docs/screenshots/
```

---

## 部署

### GitHub Pages（已設定）
Repo 的 **Settings → Pages → Source** 設為 **Deploy from a branch（main / root）**，每次 push 到 `main` 後 GitHub 會自動重新部署（約 1 分鐘）。

### Apache HTTP Server
複製整個資料夾到 DocumentRoot，並允許 `AllowOverride FileInfo Indexes Options`（或 `All`）。`.htaccess` 包含：
- `mod_deflate` Gzip（HTML/CSS/JS/JSON/SVG）
- HTML 每次重新驗證；CSS/JS 快取 1 年（`immutable`）
- `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、嚴格的 `Content-Security-Policy`

**每次發佈新版本請更新 `index.html` 中的 `?v=1.3.0`**，否則瀏覽器會沿用快取的舊 JS/CSS。

---

## 模型說明

畫面上的數字是**教學用的一階模型**，用來呈現趨勢與因果，不是任何廠商的規格值：

- **效能**：各層回傳容量與 CPU 成本 → CPU 預算上限 → M/M/1 延遲（以 Little's law 的 QD/吞吐量為上界），p99 ≈ 指數尾巴 × ln(100)。
- **SAR ADC**：τ = (R_src + R_sw)·C_sample；建立誤差 = 2^N·e^(−t_ACQ/τ)；SINAD/ENOB 含量化、熱雜訊（÷√OSR）與建立誤差。
- **觸控**：32×18 高斯 ΔC 模型、連通元件 blob 偵測、面積分類（手掌/手指/鬼點）。
- **HDD 伺服**：x″ = u + d（雙積分器）+ PID、電流飽和、RV 正弦擾動；ζ = Kd/(2√Kp)。
- **LDPC**：raw BER 由 SNR 推得，硬/軟判決有不同可解門檻。
- **NAND**：64 區塊 × 16 頁頁映射 FTL、貪婪 GC、獨立 GC 寫入串流、動靜態磨損平均、80/20 冷熱資料。
- **CSI-2 / LPDDR5X / CAN FD / PAM4 / 熱**：頻寬、錯誤率與狀態機皆為簡化模型。

適合用途：韌體/驅動面試準備、教學、系統設計討論。
