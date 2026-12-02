# CoreFlow Lab：SoC、介面與作業系統架構實驗室

> 給 **Embedded Software / 韌體 / 驅動程式工程師** 的互動式系統架構模擬器與面試準備工具。
> 從微瓦級 MCU 到百萬瓦級 AI 叢集，共 **6 個產品層級**，每層都有會動的方塊圖、協定時序視覺化、Windows ⇄ Linux 驅動堆疊對照，以及「先弄壞再修好」的故障注入題。
> 另外附 **173 題面試知識庫**（含 17 張架構圖解、試算機、互動小工具）、**規格章節對照**、方塊圖上每個元件的**懸停資訊卡**，以及每個層級**從感測器一路到 GUI 的端到端資料路徑**（含「資料被複製幾次、怎麼優化」），還有可以點選的**產品拆解動畫**：六個層級各一個產品（MCU 模組、觸控面板、硬碟、SSD、車用 AI 盒、液冷 AI 機櫃），再加上**智慧眼鏡**與**自駕車感測系統（Waymo 類，含光達拆解）**，AI 機櫃另有 **CPO 矽光**視圖，全部附供應鏈。
> 純 HTML5 + CSS3 + Vanilla JavaScript（Canvas / SVG），**零相依套件、免建置**，可直接放到 Apache 或 GitHub Pages，手機也能用。

**🌐 線上版本：** https://a3659718.github.io/CoreFlow-Lab/?lang=zh（右上角或「檢視」選單可切換 EN / 中文）
**💾 v0.1 單檔垂直切片（NVMe / PCIe DMA）：** https://a3659718.github.io/CoreFlow-Lab/slice/

![首頁總覽](docs/screenshots/45-home-zh.png)

---

## 目錄

- [三分鐘上手](#三分鐘上手)
- [畫面導覽](#畫面導覽)
- [面試知識庫](#面試知識庫)
- [產品拆解：8 個產品](#產品拆解8-個產品)
- [端到端資料路徑：從感測器到 GUI](#端到端資料路徑從感測器到-gui)
- [方塊圖懸停資訊卡](#方塊圖懸停資訊卡)
- [架構圖解](#架構圖解)
- [規格章節對照](#規格章節對照)
- [6 個產品層級](#6-個產品層級)
- [故障注入題庫（25 題）](#故障注入題庫25-題)
- [Staff-Level 系統面試實驗室](#staff-level-系統面試實驗室)
- [其他實驗模組](#其他實驗模組)
- [程式架構](#程式架構)
- [URL 參數與快捷鍵](#url-參數與快捷鍵)
- [本機執行與部署](#本機執行與部署)
- [模型說明](#模型說明)
- [版本紀錄](#版本紀錄)

---

## 三分鐘上手

第一次打開時，畫面最上方會出現「👋 第一次使用？」導覽列（按 ✕ 就不再出現）：

1. **選一個產品層級**：工具列的「Lv.1 工業級 MCU ▾」或標題列的 6 顆按鈕。
2. **點方塊圖上的一條匯流排**：下方「視覺化」會放大顯示那條介面的協定與時序，並列出這個介面除錯時要查的**規格章節**。
3. **到「故障實驗」注入故障**：看系統怎麼壞，再從候選修法裡挑出正確的那個（陷阱修法會告訴你為什麼錯）。

想準備面試就直接到 **📚 面試題庫**；想看 MCU、GPU 等方塊圖就按方塊圖右上角的 **📐 架構圖解**。

### 隨時找得到東西

| 方式 | 用途 |
|---|---|
| **固定工具列**（頁面頂端） | 區塊捷徑（捲動時自動標出目前位置）、層級 / 介面 / 實驗室 / 故障 / 檢視 下拉選單、系統狀態燈 |
| **🔍 命令面板**（`Ctrl+K`、`⌘K` 或 `/`） | 一個搜尋框找全部：區塊、層級、介面、25 個故障（自動切換層級並注入）、173 題面試題、各種動作；輸入 `?` 看快捷鍵 |
| **🎯 專注模式**（檢視選單） | 只顯示目前區塊，適合閱讀或分享畫面 |
| **🔗 複製連結**（檢視選單 / 題目） | 把目前層級、介面、語言或某一題做成連結分享 |

### 手機使用

- 標題列會跟著捲走，只留一條單行工具列：**☰ 區塊** 選單跳到任何區塊，🔍 搜尋全部。
- 方塊圖、視覺化、架構圖在手機上保持可讀的大小，**左右滑動**看完整畫面。
- 方塊或名詞**點一下**就會出現說明（桌機是滑鼠停留）。
- 面試題庫先顯示題目清單，點題目進入閱讀頁，用「← 題目清單」返回；右下角 **↑** 回到頂端。

---

## 畫面導覽

| 區塊 | 內容 |
|---|---|
| **系統方塊圖** | SVG 方塊圖，封包沿著每條匯流排流動；故障時線路變紅、封包卡住堆積。滑鼠停在方塊或匯流排上（手機點一下）會出現**懸停資訊卡**，見下方說明 |
| **參數與即時指標** | 時脈、封包速率、佇列深度等全部用**數值輸入框**（不用滑桿，方便精準重現）；吞吐、平均 / p99 延遲、中斷率、CPU 負載、佇列佔用、背壓，以及各層特有指標（ENOB、WAF、ζ、BER、TEC…） |
| **協定與時序視覺化** | I2C/SPI 波形、SAR ADC、觸控 ΔC 熱圖、HDD 伺服 PID、LDPC、NVMe TLP、NAND FTL、ONFI、DMA 描述符環、CSI-2、dma-buf、CAN FD、GPU SM / roofline、GPUDirect + PAM4；下方附**規格章節對照** |
| **OS 驅動堆疊** | 每層、每個介面的 Windows ⇄ Linux 驅動堆疊（使用者態 → 核心 → IRQ → 韌體 / ACPI / Device Tree → 裝置）、程式碼範例，以及**端到端資料路徑**（見下方說明） |
| **故障注入實驗室** | 25 題故障；每張卡標出要查的規格章節；可切換到 Staff-Level 實驗室 |
| **事件紀錄** | 每次注入、修正、警告的說明。桌機版放在故障實驗室下方，高度會延伸到右邊 OS 驅動堆疊的底部 |
| **開機流程** | x86 UEFI、ARM 嵌入式、Cortex-M 三種平台，逐段說明「做什麼、常見故障、怎麼除錯、面試題」，面試題點開就有參考解答，可注入開機故障 |
| **面試知識庫** | 173 題、20 類，見下方說明 |
| **快取一致性 / DVFS / 架構沙盒** | DMA 與 CPU cache 不一致實驗、功耗與熱降頻模型、自組系統算頻寬與功耗 |

| 方塊圖 + 工具列 | 規格章節對照（視覺化面板 + 故障卡） |
|---|---|
| ![工具列](docs/screenshots/44-toolbar-overview.png) | ![規格章節](docs/screenshots/38-spec-refs.png) |

---

## 面試知識庫

依公開資料整理的通用準備方向，**不是任何公司的內部題庫**。全部中英雙語。

**版面**：左邊是分類欄，每類都有進度條；中間是題目清單；右邊是閱讀區。
- **✓ 已掌握**：標記學過的題，進度只存在這台裝置的瀏覽器。
- **🔥 深挖追問鏈（80 題 × 5 層）**：模擬資深面試官一路追問「為什麼？」「如果改成…呢？」，例如「為什麼 VRM 要放在 GPU 旁邊？」→「銅不是很導電嗎？」→「那直接把 48 V 送進封裝呢？」→「給個數字，兩級和單級效率差多少？」→「極限在哪、業界往哪走？」。每層先口頭回答，再按「我想好了，看解答」，會顯示參考解答、✅ 得分點、⚠️ 扣分答法，5 層都完成後給一段 30 秒收尾總結。題目若有前提不完全對（例如 48 V 不可能直接加在 0.8 V 的晶片上），解答會直接指出，這正是面試官想聽的。涵蓋供電、液冷、HBM、NVLink、all-reduce、roofline、FP8/FP4、CPO、PCIe retimer、NVMe QD、SSD 寫入放大與 PLP、HDD、LDPC、車用 NPU、GMSL、車用乙太網路、1550 nm 光達、PTP、隔離、SAR vs Σ-Δ ADC、觸控雜訊、context switch、cache line、huge page、中斷 vs polling、DMA 一致性、ISR 與 mutex、DRAM training、硬體信任根、watchdog、fsync；v2.11 再加 40 題：CoWoS 中介層、hybrid bonding、TIM、IBC、RDMA、DPU、CXL、BMC、LPO 與 CPO、機櫃功率上限、眼鏡運算分工 / 電池 / BLE vs Wi-Fi / 麥克風陣列 / 錄影指示燈、4D 雷達、fallback 運算、線控冗餘、FMCW 光達、光達掃描方式、HAMR、氦氣硬碟、硬碟振動、SMR、QLC、DRAM-less SSD、UFS vs NVMe、lockstep、精密 Vref、石英振盪器、TLB shootdown、NUMA、false sharing、記憶體順序、spinlock vs mutex、priority inversion、io_uring、尾端延遲、A/B OTA、zero-copy。61 題連到產品拆解的對應元件，元件面板也有「🔥 深挖追問」按鈕可以跳回來。網址 `?drill=vrm-near&lv=3` 直接打開某題並展開前 3 層。

![深挖追問鏈：為什麼 VRM 要放在 GPU 旁邊（展開到第 3 層）](docs/screenshots/90-kb-drill.png)

- **💡 延伸追問都有解答**：全部 190 個延伸追問，加上開機流程的 23 題面試題，共 **213 題都附中英參考解答**。估算題寫出計算過程，手寫題附程式碼（29 題），行為面試題用 STAR 範例。點題目展開，或按「全部展開」；網址加 `&qa=1` 會預設全部展開。搜尋也會找解答內容。
- **🙈 自測模式**：先只看題目和延伸追問，口頭回答後再按「顯示答案」，延伸追問的解答也一起出現。
- **🎲 隨機模擬題**：從目前篩選範圍裡抽一個面試官追問，「顯示回答大綱」第一條就是這題的參考解答。
- **題型篩選**：未掌握、有圖解、試算機、互動小工具、追問鏈、程式碼。
- **鍵盤**：`j` / `k` 下一題 / 上一題。
- **🔗 複製題目連結**：例如 `?kb=concur&card=72`。

![延伸追問與參考解答（手寫 aligned_realloc，附程式碼）](docs/screenshots/88-kb-answers.png)

| 分組 | 分類（題數） | 重點 |
|---|---|---|
| 圖解 | 架構圖解（17） | MCU、GPU、SoC、PCIe、DMA、Linux 驅動模型、Windows 驅動堆疊、RTOS、行程記憶體配置、馮紐曼 vs 哈佛、五級管線、零拷貝、記憶體階層、I/O 堆疊、NVMe 流程、開機鏈、中斷路徑 |
| 核心基礎 | 作業系統核心觀念（21）、Linux kernel（10）、並行與記憶體模型（8）、計算機架構（13）、C 語言手寫題（8）、嵌入式 C / RTOS（7） | 行程/執行緒、狀態與排程器、ISR 規則、Polling / 中斷 / DMA、記憶體配置、FCFS/SJF/RR、臨界區與 Peterson、死結與銀行家演算法、編譯連結載入、分頁與 page fault、FIFO/LRU/OPT；中斷上下文、鎖、DMA API；spinlock、CAS/ABA、記憶體順序；馮紐曼 vs 哈佛、ISA / RISC vs CISC、ABI、ILP/DLP/TLP、五級管線、快取、TLB；memmove、位元操作、UB 陷阱 |
| 介面與硬體 | 匯流排協定實務（7）、規格章節速查（21）、GPU 架構（5）、電源管理（5）、控制與訊號處理（6）、光達、矽光與自駕（7） | I2C/SPI/UART/CAN/USB/PCIe；19 份規格；SIMT、合併存取、佔用率；休眠恢復、runtime PM；PID、Q 格式、FIR/IIR、ADC；ToF vs FMCW、905 vs 1550 nm、PTP / gPTP、點雲頻寬、CPO vs 可插拔、CMIS / DOM、無人車冗餘 |
| 系統與除錯 | 底層系統設計（4）、除錯深度題（5）、量化與架構取捨（8）、網路與虛擬化（5）、安全（6） | 逐步示範解答 + 試算機；面試官追問鏈；Little's law、Amdahl、功耗；NAPI、virtio/SR-IOV；安全開機、TEE、旁通道 |
| 職涯 | 行為面試（5）、頂尖大廠怎麼考（4） | STAR、韌體版示範故事、Amazon Leadership Principles、各公司重點 |

**互動內容**：
- **試算機（30+ 個）**：例如 I2C 上拉電阻、UART 鮑率誤差、CAN 匯流排負載、PCIe TLP 效率、快取位址拆解、AMAT、TLB reach、Q 格式、ADC ENOB、控制迴路相位裕度。
- **互動小工具（3 個）**：死結（固定上鎖順序）、記憶體順序 litmus（SC / x86-TSO / ARM，每次跑 10,000 次）、PID 步階響應（有無 anti-windup 對照）。

| 閱讀區（並行與記憶體模型） | 記憶體順序 litmus 小工具 |
|---|---|
| ![閱讀區](docs/screenshots/46-kb-reader.png) | ![litmus](docs/screenshots/29-kb-memory-ordering.png) |

| PID 小工具與定點數 | 底層系統設計逐步解答 |
|---|---|
| ![PID](docs/screenshots/35-kb-control-pid.png) | ![設計](docs/screenshots/26-kb-system-design.png) |

---

## 產品拆解：8 個產品

面板上方有一排產品按鈕。切換上方模擬器的層級時，拆解圖也會跟著切到同一個產品；選了智慧眼鏡或自駕車則會停留在原產品。共 180 個可點選元件。

| 產品 | 視圖 | 看得到什麼 |
|---|---|---|
| **Lv.1 MCU 模組** | 🔌 電路板 | 工業擷取板：端子台 → 突波保護 → AFE → Vref / 16-bit ADC → 數位隔離器 + 隔離電源 → Cortex-M33 → USB HS PHY → USB-C；另有 TMP117、EEPROM、晶體、SWD、24 V 電源。隔離帶左右分成現場側與主機側 |
| **Lv.2 觸控面板** | 📱 爆炸圖 | 保護玻璃 / OCA / 觸控感測層 / 偏光片 / 顯示面板 / 背光逐層拆開，加上軟板上的觸控 IC、TDDI、板對板連接器與主機 SoC |
| **Lv.3 硬碟** | 💽 硬碟內部 | 開蓋俯視：**碟片會轉**、主軸、致動臂、磁頭、VCM、起降坡道、前置放大器、過濾器、氦氣密封；右邊是邏輯板（SoC、DRAM、SPI flash、馬達控制、RV 感測器、SATA / SAS） |
| **Lv.4 SSD** | 💾 電路板 + NAND | M.2 2280 板（金手指、控制器、DRAM、PMIC、PLP 電容、4 顆 NAND、散熱片）＋ 3D NAND 晶粒剖面 ＋ 封裝內 8 層晶粒堆疊與打線 |
| **Lv.5 邊緣 AI 盒** | 🚗 運算盒 | 車用運算盒開蓋：4 路鏡頭 → FAKRA → GMSL / FPD-Link 解串器 → AI SoC + 4 顆 LPDDR5、UFS、功能安全 MCU、CAN-FD、車用乙太網路、PMIC、12 / 48 V 輸入保護、散熱鰭片 |
| **Lv.6 AI 機櫃** | 6 個視圖 | 見下表 |
| **👓 智慧眼鏡** | 👓 結構配置 · 🔀 系統資料流 | 類 Ray-Ban Meta 的相機 AI 眼鏡：相機、隱私燈、5 顆麥克風、配戴偵測、鏡腳內的電池 / 揚聲器 / SoC / 記憶體 / Wi-Fi + 藍牙 / PMIC / IMU、觸控板、拍攝鍵、鉸鏈軟板、充電盒，以及手機 App 與雲端 AI 的資料流。依公開拆解資訊簡化，不是官方設計 |
| **🚕 自駕車感測（Waymo 類）** | 🚕 車輛配置 · 🔦 光達拆解 · 🔀 系統資料流 | **車輛配置**（俯視）：車頂感測罩（長距 360° 光達會轉、相機）、周邊光達、相機、雷達、外部音訊接收器（EARs）、感測器清潔、後車廂主運算與備援運算、TSN 交換器、記錄 SSD、雙低壓電源、GNSS、5G、線控轉向 / 煞車，並畫出視野範圍。**光達拆解**：加熱窗口、雷射、GaN 驅動、TX / RX 光學、SPAD、TDC、FPGA、旋轉耦合器、馬達 + 編碼器、T1 PHY + PTP、電源，加上 FMCW 矽光子光達與 ToF 的對照表。**系統資料流**：感測器 → gPTP 時間同步 → 融合、感知、預測、規劃 → 線控，含備援接手。數字依公開資訊（第 6 代 Waymo Driver：13 顆相機、4 顆光達、6 顆雷達、EARs），元件位置僅為示意，不是官方設計 |

Lv.6 液冷 AI 伺服器機櫃的 6 個視圖，從機櫃一路放大到晶片封裝，另外附液冷、供電與 CPO 矽光：

| 視圖 | 內容 |
|---|---|
| 🗄 **機櫃** | 運算托盤 ×18、NVLink 交換托盤 ×9、電源架、管理交換器；背面的供 / 回液歧管與快接頭、54 V 匯流排、NVLink 銅纜背板、漏液偵測；旁邊的 CDU、機房冷卻水、Scale-out 交換器與光模組、機房供電 |
| 🧩 **運算托盤** | 2 片超級晶片板（CPU + 2 GPU）、水冷板與管路（串聯）、VRM、IBC（54→12 V）、網卡、DPU、E1.S SSD、BMC、風扇、後端快接頭 / NVLink / 電源接頭 |
| 🔬 **GPU 封裝** | 俯視圖（2 顆晶粒 + 8 個 HBM 在 CoWoS 中介層上）＋ 剖面圖（水冷板 → TIM → 晶粒 / HBM → 微凸塊 → 中介層 → ABF 基板 → BGA → 電路板 → VRM） |
| 💧 **液冷迴路** | 水冷板 → 歧管 → CDU（泵浦、熱交換器、過濾、感測器）→ 機房冷卻水 → 冷卻水塔 / 乾式冷卻器 / 冰水主機；背門熱交換器與 CRAH 處理風冷部分 |
| ⚡ **供電路徑** | 市電 → 變壓器 → UPS → PDU → 電源架 → 匯流排 → IBC → VRM → GPU（約 0.8 V），加上 BBU 與去耦電容 |
| 💡 **CPO 矽光** | 共同封裝光學：交換 ASIC + SerDes 環、周圍 8 顆光學引擎、光纖接合、前面板外部雷射光源（ELS）、光纖重排到 MPO；右上是一顆引擎的側視圖（EIC 疊在 PIC 上、微環調變器、鍺光偵測器、波導），右下對照可插拔 OSFP 模組（長 PCB 走線、DSP、雷射 / TIA、CMIS MCU）。依公開 CPO 發表資訊簡化 |

**動畫**：液冷（冷藍 / 熱紅）、氣流、電力、資料四種流動都會動，硬碟碟片會旋轉，都可以分別開關或暫停。

**🧊 3D 爆炸圖**：視圖列上可以切換「🗺 2D / 🧊 3D 爆炸圖」。MCU 擷取板、觸控面板、硬碟、SSD、邊緣 AI 盒、AI 機櫃（機櫃、運算托盤、GPU 封裝、液冷迴路、供電路徑、CPO 矽光）、智慧眼鏡、自駕車、光達，全部 16 個視圖都有 3D，共 14 個 3D 模型（眼鏡與自駕車的資料流視圖會顯示同一台裝置的 3D）：
- 用純 CSS 3D 畫成立體方塊，不需要任何外部函式庫。
- **滑鼠拖曳**可以旋轉；手機上左右滑動旋轉，上下滑動仍然是捲動頁面。
- **💥 拆開程度**滑桿把各層拉開或合起來，**↕ 傾斜**滑桿調整俯視角度，另有「⟲ 重設」和「▶ 自動旋轉」。
- 點任何方塊都會選取同一個元件，說明、供應鏈、試算機和辨識練習都跟 2D 共用。
- 玻璃類零件（保護玻璃、硬碟上蓋、光達窗口、車殼）每一面都是半透明，看得到下面的元件；點下去會選到下面的元件，點玻璃邊框才會選到玻璃本身。

| 3D 爆炸圖 | 看得到什麼 |
|---|---|
| 觸控面板 | 背光 → 顯示面板 → 偏光片 → 觸控感測層 → 光學膠 → 保護玻璃，側邊是軟板上的觸控 IC 與 TDDI |
| 硬碟 | 邏輯板（SoC、DRAM、快閃、馬達控制、RV 感測器、SATA）→ 底座 → 主軸、VCM、坡道、過濾器 → **4 片會轉的碟片**，每片都有自己的手臂與磁頭 → 氦氣密封上蓋往後上方掀開 |
| 邊緣 AI 盒 | 密封外殼 → SoC + 4 顆 LPDDR5、UFS、安全 MCU、CAN-FD、PMIC、解串器、乙太交換器 → 導熱墊 → 散熱上蓋往後上方掀開；鏡頭接頭往左、車輛連接器往右拉出 |
| 運算托盤 | 托盤底盤（前端網卡、E1.S SSD、DPU、BMC、風扇）→ 2 片主板 → CPU、GPU、記憶體、VRM → 水冷板 → 冷卻液管路；後端快接頭、NVLink、54 V 匯流排往右拉出 |
| GPU 封裝 | 電路板 + VRM → BGA → ABF 基板 → 微凸塊 → 中介層 → 2 顆晶粒 + 8 顆 HBM → TIM → 水冷板 |
| MCU 擷取板 | 從上方看 PCB，元件往上浮起；黃色虛線是隔離帶。左邊現場端：端子（往外拉）、保護、AFE、Vref、ADC；跨隔離帶：數位隔離器與隔離 DC/DC；右邊邏輯端：Cortex-M33、溫度感測器、EEPROM、石英振盪器、SWD、USB PHY + USB-C、24 V 電源 |
| 液冷迴路 | 左：機櫃（**玻璃外殼往上拉開**），6 層托盤的水冷板往上散開，供液 / 回液分歧管與背門熱交換器往後拉。中：CDU（玻璃外殼往上拉開），裡面是會轉的泵浦、板式熱交換器、過濾器、感測器，前方是 CRAH。右：機房冷卻水集管、冷卻水塔（**風扇會轉**、往上拉開）、冰水主機。藍色管線是冷、紅色是熱，地上有漏液偵測線 |
| 供電路徑 | 市電引入與變壓器 → UPS 與電池櫃 → 架空母線槽 → 機櫃（底部 BBU、運算托盤、頂部**電源架往上拉開**、背面 54 V 匯流排往後拉）；右邊放大一個運算托盤：IBC（54 → 12 V）、圍著 GPU 的 8 個 VRM 相位（12 → 0.8 V）與去耦電容，各層往上拉開。黃色是電纜與母線 |
| SSD | M.2 電路板與元件、散熱片；一顆晶粒內的 3D NAND 層；一個封裝內堆疊的 8 顆晶粒 |
| AI 機櫃 | 11 層托盤拉開（電源架、運算托盤、NVLink 交換托盤、管理交換器），旁邊有 CDU、歧管與匯流排 |
| 智慧眼鏡 | 鏡框前端（相機、隱私燈、麥克風、配戴偵測），元件從兩側鏡腳浮出，下方是充電盒 |
| CPO 矽光 | 封裝基板 → 交換 ASIC 與 SerDes 環 → 8 顆光學引擎（載板 → PIC → EIC），光纖接合單元往外拉出 → 水冷板；左邊是外部雷射光源，前方是光纖重排 |
| 光達 | 底座（馬達 + 編碼器、T1 PHY、電源往兩側拉出）→ 旋轉耦合器 → **會轉的光學頭**（雷射、GaN 驅動、TX / RX 透鏡、SPAD、TDC、FPGA）→ 加熱窗口往上拉開；旁邊是 FMCW 晶片 |
| 自駕車 | 車頭朝右。底盤與四個輪胎 → 後車廂電子（主運算、備援運算、TSN 交換器、記錄 SSD、雙低壓電源）、GNSS、5G、車頭的線控單元 → **半透明車殼**往上往前拉開 → 車頂感測罩與相機、最上面**會轉的長距光達**；周邊光達、雷達、EARs、相機與清潔噴嘴往外拉出 |

**手機版**：
- 點元件後，說明會從畫面底部滑出，按 ✕ 關閉。
- 2D 圖可以用「− 100% +」放大到 250%，再左右滑動看細節。
- 產品按鈕列右側有漸層，提示還可以往右滑。

**點任何元件**（圖上或右側清單）會顯示：
- **用途**：這個元件做什麼。
- **📏 關鍵數字**：教學用的典型值。
- **🔧 怎麼壞 · 怎麼查**：常見故障與除錯方法。
- **🏭 供應鏈**：公開報導中常見的供應商例子，不是完整名單，也不代表推薦。

**有試算機的元件**：
- **CDU**：算冷卻液流量，例如 120 kW、溫差 10 °C 約需 172 L/min。
- **電源架 / UPS**：算端到端效率、轉換損失與 54 V 匯流排電流。
- **眼鏡電池**：輸入電池容量、待機 / 使用中 / 錄影電流與使用比例，算平均電流、續航時數和只錄影能錄幾分鐘（預設值約 4 小時、18 分鐘）。
- **CPO 功耗**（交換 ASIC、光學引擎）：交換頻寬 × pJ/bit，比較可插拔與 CPO 的光學功耗（預設 102.4 Tb/s：1536 W vs 512 W，每台省 67%）。
- **飛行時間**（TDC）：往返時間 t = 2d / c、每格計時對應的距離、最大無歧義距離（預設 200 m = 1334 ns、250 ps = 3.75 cm、500 kHz = 300 m）。
- **點雲頻寬**（FPGA、記錄 SSD）：每秒點數 × 回波數 × bytes，算每顆光達頻寬、1000BASE-T1 負載、每小時原始記錄量。

**▶ 在模擬器中打開**：很多元件（例如 ADC、觸控 IC、磁頭、NAND、解串器）可以一鍵跳到模擬器對應的層級與介面。

**🎯 辨識練習**：題目會說「請點出：CDU」，你在圖上點，答錯時會閃示正確位置，並記錄得分。

**其他操作**：
- 雙擊元件可以放大到下一層。
- 「🔍 搜尋」或 Ctrl+K 可以直接用元件名稱或供應商名稱找元件，例如輸入「Stäubli」會找到快接頭。

**網址參數**：`?pxp=mcu|touch|hdd|ssd|edge|ai|glasses|av` 開指定產品；`?px=` 開指定視圖（`mcu`、`touch`、`hdd`、`ssd`、`edge`、`rack`、`tray`、`gpu`、`cooling`、`power`、`cpo`、`glasses`、`glassesflow`、`av`、`lidar`、`avflow`）；`&part=g_battery` 直接選取元件；加上 `&px3d=1` 直接開 3D 爆炸圖。

| 機櫃（選取 CDU） | 運算托盤（選取 GPU） |
|---|---|
| ![機櫃](docs/screenshots/59-teardown-rack.png) | ![托盤](docs/screenshots/60-teardown-tray.png) |

| GPU 封裝（選取 HBM） | 液冷迴路（選取熱交換器） |
|---|---|
| ![GPU 封裝](docs/screenshots/61-teardown-gpu.png) | ![液冷](docs/screenshots/62-teardown-cooling.png) |

| 供電路徑（選取電源架與效率試算） |
|---|
| ![供電](docs/screenshots/63-teardown-power.png) |

| Lv.1 MCU 模組（選取 ADC） | Lv.2 觸控面板（選取觸控 IC） |
|---|---|
| ![MCU](docs/screenshots/64-teardown-mcu.png) | ![觸控](docs/screenshots/65-teardown-touch.png) |

| Lv.3 硬碟（選取磁頭） | Lv.4 SSD（選取 NAND） |
|---|---|
| ![硬碟](docs/screenshots/66-teardown-hdd.png) | ![SSD](docs/screenshots/67-teardown-ssd.png) |

| Lv.5 邊緣 AI 盒（選取 SoC） | 智慧眼鏡：結構配置（選取電池與續航試算） |
|---|---|
| ![邊緣](docs/screenshots/68-teardown-edge.png) | ![眼鏡](docs/screenshots/69-teardown-glasses.png) |

| 智慧眼鏡：系統資料流（選取 SoC） |
|---|
| ![眼鏡資料流](docs/screenshots/70-teardown-glasses-flow.png) |

| 3D：觸控面板（選取觸控感測層） | 3D：GPU 封裝（選取 HBM） |
|---|---|
| ![3D 觸控](docs/screenshots/71-3d-touch.png) | ![3D GPU](docs/screenshots/72-3d-gpu.png) |

| 3D：SSD（選取晶粒堆疊） | 3D：AI 機櫃（選取 CDU） |
|---|---|
| ![3D SSD](docs/screenshots/73-3d-ssd.png) | ![3D 機櫃](docs/screenshots/74-3d-rack.png) |

| 3D：智慧眼鏡（選取電池） |
|---|
| ![3D 眼鏡](docs/screenshots/75-3d-glasses.png) |

| 3D：硬碟（選取碟片） | 3D：邊緣 AI 盒（選取 SoC） |
|---|---|
| ![3D 硬碟](docs/screenshots/76-3d-hdd.png) | ![3D 邊緣](docs/screenshots/77-3d-edge.png) |

| 3D：運算托盤（選取 GPU） |
|---|
| ![3D 托盤](docs/screenshots/78-3d-tray.png) |

| CPO 矽光（選取光學引擎） | 3D：CPO 矽光（選取 PIC） |
|---|---|
| ![CPO](docs/screenshots/79-teardown-cpo.png) | ![3D CPO](docs/screenshots/80-3d-cpo.png) |

| 自駕車：車輛配置（選取車頂光達） | 自駕車：光達拆解（選取 TDC 與飛行時間試算） |
|---|---|
| ![車輛配置](docs/screenshots/81-teardown-av.png) | ![光達](docs/screenshots/82-teardown-lidar.png) |

| 3D：光達（選取 SPAD） | 自駕車：系統資料流（選取 TSN 交換器） |
|---|---|
| ![3D 光達](docs/screenshots/83-3d-lidar.png) | ![資料流](docs/screenshots/84-teardown-avflow.png) |

| 3D：自駕車（選取主運算，車殼半透明） |
|---|
| ![3D 自駕車](docs/screenshots/85-3d-av.png) |

| 3D：液冷迴路（選取 CDU） | 3D：供電路徑（選取 VRM） |
|---|---|
| ![3D 液冷](docs/screenshots/86-3d-cooling.png) | ![3D 供電](docs/screenshots/87-3d-power.png) |

| 3D：MCU 擷取板（選取數位隔離器） |
|---|
| ![3D MCU](docs/screenshots/89-3d-mcu.png) |

---

## 端到端資料路徑：從感測器到 GUI

在「OS 驅動堆疊」面板裡，每個層級都有一條完整路徑，逐步說明一筆資料從實體世界或裝置，一路走到使用者看到的畫面。按 **▶ 播放** 會自動逐步前進，方塊圖上對應的元件與匯流排也會同步亮起。

| 層級 | 路徑 |
|---|---|
| Lv.1 MCU | 熱電偶 → 類比前端 → SAR ADC → SPI + **GPDMA 寫入 SRAM** → DMA 半滿中斷 → 韌體打包 → USB bulk IN → **xHCI DMA 寫入主機記憶體** → cdc_acm / usbser.sys → read() / ReadFile → Qt / WPF 圖表 → 合成器 → 螢幕 |
| Lv.2 觸控 | 手指改變互電容 → 觸控 DSP → INT# → GPIO 中斷 → threaded handler → **I²C 讀報告（PIO / MMIO）** → HID core → evdev / Windows HID → libinput / WM_POINTER → App 重畫 |
| Lv.3 HDD | 磁頭讀磁通 → 讀寫通道解碼 → **SATA DMA 依 PRDT 寫入 page cache** → AHCI 中斷 → 區塊層 / 檔案系統 → read() 複製到 App → 畫面 |
| Lv.4 SSD | 擷取 SQE → FTL + NAND tR → ECC → **PCIe DMA 依 PRP 寫入主機記憶體（經 IOMMU）** → CQE + MSI-X → nvme 驅動 → io_uring / IOCP（零拷貝）→ App |
| Lv.5 Edge AI | 影像感測器 → GMSL2 → **CSI-2 接收器 DMA 寫入 dma-buf** → 整幀中斷 → ISP 在 DRAM 處理 → **fd 交給 NPU（零拷貝）** → 推論 → DRM/KMS 多平面顯示 |
| Lv.6 AI 叢集 | 光學 → 網卡 → **GPUDirect RDMA 直接寫入 GPU HBM** → 使用者空間輪詢 CQ（kernel bypass）→ GPU kernel → 感測器（NVML / SMBus）→ 指標匯出 → Grafana 儀表板 |

**每一步都會標出**：
- **資料目前在哪裡**：裝置 → 匯流排 / DMA → 核心（主機記憶體）→ 使用者空間 → GPU / 螢幕，用五格位置條顯示。
- **誰來搬資料**：DMA、CPU MMIO / PIO、CPU 複製、零拷貝、中斷、運算。
- **所用的 API**：依目前選的作業系統顯示 Linux 或 Windows 的 API，以及典型延遲。

**附「CPU 怎麼存取裝置的記憶體？」速查**：
- **MMIO**：PCIe BAR / SoC 周邊位址，Linux 用 `ioremap` + `readl` / `writel`，Windows 用 `MmMapIoSpaceEx` + `READ_REGISTER_*`。
- **DMA**：Linux 用 `dma_alloc_coherent` / `dma_map_sg` / `dma_sync_*` 並經 IOMMU；Windows 用 `WdfCommonBufferCreate` / `GetScatterGatherList`。
- **核心 → 使用者空間**：`copy_to_user`、`mmap`、dma-buf fd、io_uring。
- **通知方式**：MSI-X 中斷，或在事件太頻繁時改用輪詢。

`?path=4` 可直接跳到第 4 步。

### 資料被搬了幾次？怎麼優化

**這條路徑的統計**：路徑最下方會自動算出「CPU 複製 X 次、DMA Y 次、零拷貝交接 Z 次」，CPU 複製的步驟以紅色標記。

**📦 複製帳本**（預設收合，點標題展開）：每個層級都對照「常見做法 vs 優化後」，顯示：
- CPU 複製次數、DMA 次數，以及每個位元組的 DRAM 流量（約等於 DMA 次數 + 2 × CPU 複製次數，因為一次複製要讀又要寫）。
- 每次複製發生在哪裡，例如 `page cache → 使用者緩衝（copy_to_user）`。
- 怎麼優化：每種技巧都列出省掉哪次複製、Linux / Windows API 與代價。

| 層級 | 常見 → 優化後（CPU 複製） | 主要技巧 |
|---|---|---|
| MCU | 3 → 0 | USB DMA 直接讀樣本緩衝、改用 libusb / WinUSB 繞過 tty、加大傳輸 |
| 觸控 | 3 → 2 | 資料量只有約 15 KB/s，重點是延遲：SPI-HID + DMA、IRQ 優先權 |
| HDD | 1 → 0 | `O_DIRECT` / `FILE_FLAG_NO_BUFFERING`、`mmap`、`sendfile` / `TransmitFile` |
| SSD | 1 → 0 | `O_DIRECT` + io_uring 固定緩衝、輪詢完成、SPDK |
| Edge AI | 3 → 0 | dma-buf 共享、硬體格式轉換、顯示疊加平面 |
| AI 叢集 | 2 → 0 | RDMA、GPUDirect RDMA、pinned memory |

**試算機**：輸入資料速率與每核心 memcpy 速度，就能算出兩種做法各要用掉多少 CPU 與 DRAM 頻寬。例如 SSD 7 GB/s 多一次複製就要 70% 的一顆核心；AI 叢集 50 GB/s 的常見做法要 10 顆核心。

另外知識庫新增經典題 **「read() + send() 會複製幾次？」**：
- **圖解**：read/send、mmap、sendfile、sendfile + SG-DMA、RDMA 五種做法的複製次數與上下文切換次數。
- **試算機**：算出每種做法要用多少 CPU 與 DRAM 頻寬。

| 複製帳本（Lv.1 MCU） | 零拷貝比較圖 |
|---|---|
| ![複製帳本](docs/screenshots/57-copy-ledger.png) | ![零拷貝](docs/screenshots/58-kb-zero-copy.png) |

| Lv.4 SSD：DMA 寫入主機記憶體（Linux） | Lv.1 MCU：USB 進入主機（Windows） |
|---|---|
| ![SSD 資料路徑](docs/screenshots/53-data-path-ssd.png) | ![MCU 資料路徑](docs/screenshots/54-data-path-mcu.png) |

---

## 方塊圖懸停資訊卡

方塊圖上共 83 個方塊與匯流排（6 個層級），滑鼠停上去（手機點一下）會出現一張資訊卡。

**卡片內容**：
- **說明**：這個元件是什麼、做什麼。
- **📏 關鍵數字**：例如「Cortex-M33 @160 MHz · 中斷延遲 12 週期 · SRAM 640 KB」「TLC：tR 約 50 µs · tPROG 約 600 µs」。
- **🔧 常見問題 · 除錯**：例如「HardFault：讀 CFSR / HFSR / MMFAR / BFAR 與堆疊中的 PC」。
- **⚡ 實驗室相關故障**：用顏色標出目前狀態，紅色表示發生中、綠色表示已修復。
- **📖 要查的規格**：只有匯流排有，例如 PCIe → PCI Express Base Spec 的對應章節。
- **按鈕**：「📈 放大看這條匯流排」「📐 架構圖解」。

**操作方式**：
- 卡片不會跟著滑鼠跑，滑鼠可以移進卡片按按鈕。
- 點方塊會把卡片釘住，點其他地方或按 `Esc` 關閉。
- 數字是教學用的典型值，不是規格上限。

![懸停資訊卡](docs/screenshots/47-hover-card.png)

---

## 架構圖解

17 張手繪 SVG 大圖，中英雙語。來源有四處：
- 知識庫的「架構圖解」分類。
- 方塊圖右上角的 **📐 架構圖解**：依目前層級開對應的圖，MCU → MCU 圖、AI 叢集 → GPU 圖、SSD → NVMe 流程，以此類推。
- 懸停資訊卡上的 📐 按鈕：例如 MCU、DMA、PCIe 交換器、GPU。
- 自動附在 26 張相關題目上，例如 GPU SIMT、RTOS、中斷、DMA API、Linux device model、PCIe TLP、行程記憶體配置、五級管線、記憶體階層、安全開機。

| 圖 | 內容 |
|---|---|
| **MCU（Cortex-M）方塊圖** | CPU / FPU / NVIC / MPU / SysTick / 除錯、AHB 匯流排矩陣、GPDMA、Flash / SRAM、APB1 / APB2 周邊、時脈與電源、中斷線回到 NVIC |
| **GPU 架構** | 主機介面 → GigaThread → 4 個 GPC × SM → L2 → HBM；放大一個 SM 的 4 個分區（warp 排程器、暫存器檔、Tensor Core、L1 / shared memory） |
| **邊緣 AI / 車用 SoC** | CPU / GPU / NPU / ISP 經 NoC（QoS、SMMU）接到 LPDDR5；鏡頭、編解碼、高速 I/O、安全區塊 |
| **記憶體階層** | 暫存器 → L1 → L2 → L3 → DRAM → NVMe → HDD，延遲與容量 |
| **儲存 I/O 堆疊** | Linux 與 Windows 逐層對照，從 read() / ReadFile 到 NAND |
| **NVMe 命令流程** | ① 寫 SQE ② 門鈴 ③ 擷取 ④ DMA ⑤ CQE ⑥ MSI-X ⑦ CQ head 門鈴 |
| **開機鏈** | x86 / UEFI、ARM 嵌入式、Cortex-M 三條並排 |
| **中斷完整路徑** | 裝置 → 中斷控制器 → 例外進入 → top half → bottom half → 喚醒行程，每段延遲 |
| **PCIe** | Root Complex → 交換器 → 端點（BDF）、交易 / 資料鏈結 / 實體三層，以及線上一個 TLP 的欄位 |
| **DMA 描述符環** | ① map / sync ② 填描述符 ③ wmb + 門鈴 ④ 擷取 ⑤ DMA ⑥ 狀態 + MSI-X ⑦ sync_for_cpu；OWN 位元、IOMMU、streaming vs coherent |
| **Linux 驅動模型** | 使用者空間（/dev、/sys、udev）→ 子系統 → struct device / bus_type.match() / struct device_driver → probe() 做什麼 |
| **Windows 驅動堆疊** | 應用 → I/O Manager（IRP）→ filter → FDO（KMDF）→ PDO → HAL；PnP / Power Manager、IRQL 規則、WinDbg 除錯 |
| **RTOS 任務狀態** | Running / Ready / Blocked / Suspended 與轉換條件、排程規則、優先權反轉與堆疊溢位 |
| **行程記憶體配置** | kernel / stack / mmap / heap / .bss / .data / .rodata / .text，變數放在哪一段的例子，以及 MCU 的 flash / SRAM 版本 |
| **馮紐曼 vs 哈佛** | 共用匯流排 vs 分開的指令 / 資料匯流排，以及現代 CPU 的修改型哈佛（分開的 L1 I/D cache） |
| **五級管線** | IF / ID / EX / MEM / WB 與管線暫存器、forwarding 路徑，以及含 load-use 停頓的時序圖 |
| **零拷貝** | read/send、mmap、sendfile、sendfile + SG-DMA、RDMA 各自的 DMA / CPU 複製次數與切換次數 |

| MCU 方塊圖 | GPU 架構 |
|---|---|
| ![MCU](docs/screenshots/40-kb-mcu-diagram.png) | ![GPU](docs/screenshots/41-kb-gpu-diagram.png) |

| 邊緣 AI SoC | NVMe 命令流程 |
|---|---|
| ![SoC](docs/screenshots/42-kb-soc-diagram.png) | ![NVMe](docs/screenshots/43-kb-nvme-flow.png) |

| PCIe 拓樸與分層 | DMA 描述符環 |
|---|---|
| ![PCIe](docs/screenshots/48-kb-pcie-diagram.png) | ![DMA](docs/screenshots/49-kb-dma-diagram.png) |

| Linux 驅動模型 | Windows 驅動堆疊 |
|---|---|
| ![Linux](docs/screenshots/50-kb-linux-driver-model.png) | ![Windows](docs/screenshots/51-kb-windows-driver-stack.png) |

| RTOS 任務狀態 | 行程記憶體配置 |
|---|---|
| ![RTOS](docs/screenshots/52-kb-rtos-states.png) | ![記憶體配置](docs/screenshots/55-kb-memory-layout.png) |

| 五級管線與 hazard |
|---|
| ![管線](docs/screenshots/56-kb-pipeline.png) |

---

## 規格章節對照

「這個介面壞了，要翻哪本規格的哪一章？」共 19 份規格 / 文件，每份都列出「章節標題 → 什麼情況要查」，並標明免費、需註冊或會員限定：

> I²C（NXP UM10204）· SMBus / PMBus · SPI · UART · CAN（ISO 11898）· USB 2.0 · HID over I²C · PCIe Base · NVMe · SATA / AHCI · ONFI · MIPI CSI-2 / D-PHY · JEDEC DDR / HBM · IEEE 802.3 / CMIS / RoCE · CUDA · ADC · UEFI / ACPI / Devicetree · AMBA AXI · Linux DMA / IRQ 文件

出現在三個地方：
- **視覺化面板**：選任何介面，下方會出現「📖 這個介面除錯時要查的規格章節」；加 `?spec=1` 會預設展開。
- **故障卡**：每張都會標出「📖 查規格：」。
- **知識庫**：「規格章節速查」分類。

**使用注意**：
- **章節以標題為準**：章節編號只在版本穩定時才標，查詢時請用標題搜尋 PDF。
- **SPI、UART、ADC**：沒有統一標準，會指向資料手冊與 MCU 參考手冊裡的對應章節。
- **沒有公開標準的連結**：例如 HDD 伺服，畫面上會直接說明沒有公開標準。

![規格章節速查](docs/screenshots/39-kb-spec-map.png)

---

## 6 個產品層級

| 層級 | 產品 | 資料路徑 | 重點視覺化 | 韌體面試重點 |
|---|---|---|---|---|
| **Lv.1** | Industrial MCU（STM32） | Power/Clock → SPI（8 通道 16-bit ADC + DAC）→ I2C（TMP117 溫度 + 24LC256 EEPROM）→ GPDMA → USB HS CDC | SAR ADC 逐次逼近、取樣電容建立時間、Nyquist/混疊、ENOB；SPI 管線化 ADC；I2C 溫度讀取 + EEPROM 頁寫入 + ACK polling；時脈樹 PLL | 來源阻抗與 t_ACQ、過取樣的極限、DMA ping-pong、NVIC 優先權、EEPROM 頁邊界、I2C 9-clock 解鎖 |
| **Lv.2** | 電容觸控終端 | 互電容觸控矩陣 → DSP 濾波與防掌誤觸 → INT 喚醒 → I2C/SPI（120/240 Hz HID）→ Host SoC | 32×18 ΔC 熱圖、Tx 掃描、DSP 管線、跳頻雜訊評分、手掌/鬼點分類 | 充電器共模雜訊、跳頻、IRQF_ONESHOT、I2C 上拉與上升時間、HID-over-SPI |
| **Lv.3** | 企業冷儲存 HDD | Host → SATA/SAS → NCQ 重排 → DRAM 快取 → Cortex-R 伺服（PID VCM）→ 讀寫通道（LDPC） | SATA NCQ FIS、RPO 排程、PID 階躍響應與 PES、LLR 分布與 LDPC 迭代 | ζ = Kd/(2√Kp)、寫入禁止視窗、旋轉振動前饋、軟判決 LDPC、read retry |
| **Lv.4** | NVMe SSD / FPGA 擷取卡 | Host → PCIe Gen4/5（DMA 環 + Doorbell）→ DDR4 對應表 → 多通道 ONFI NAND（FTL、GC、磨損平均） | NVMe TLP 序列與 SQ/CQ、NAND 區塊熱圖、ONFI 指令週期、die 交錯、FPGA C2H 描述符環 | MSI-X vs Hybrid Polling、WAF 與 OP、LTSSM 降速、描述符環大小 = 速率 × 最差延遲、中斷合併 |
| **Lv.5** | 多鏡頭 Edge AI / 自駕 | 4× MIPI CSI-2（VC0–VC3）→ ISP → NoC → LPDDR5X（零拷貝 DMA-BUF）→ GPU/NPU + CAN-FD | CSI-2 封包、VC + DT、ECC/CRC、lane 分散；dma-buf 緩衝池；CAN FD 位元級波形 | D-PHY deskew、V4L2 DMABUF、dma_fence、NoC QoS、CAN 終端電阻、TEC/REC 與 bus-off |
| **Lv.6** | 雲端 AI 伺服器叢集 | Host CPU → PCIe Gen5/CXL → 8× GPU（NVLink）→ GPUDirect RDMA NIC → CPO 矽光子（PAM4）+ BMC（SMBus） | GPUDirect vs 主機繞道、GPU SM / warp / 合併存取 / roofline、PAM4 眼圖與 FEC BER、SMBus 溫度 | kernel bypass、nvidia-peermem、KP4 FEC、佔用率、BMC 熱管理 |

| Lv.2 觸控：充電器雜訊造成鬼點 | Lv.3 HDD：伺服 PID 參數錯誤 |
|---|---|
| ![觸控](docs/screenshots/02-lv2-touch-matrix.png) | ![HDD](docs/screenshots/03-lv3-hdd-servo.png) |

| Lv.4 SSD：NAND 90% 滿導致 GC 抖動 | Lv.5 Edge AI：CSI-2 lane skew 造成 CRC 錯誤 |
|---|---|
| ![SSD](docs/screenshots/04-lv4-ssd-nand-gc.png) | ![CSI-2](docs/screenshots/05-lv5-edge-csi2.png) |

| Lv.6 GPU SM：未合併存取 + 佔用率 | 開機流程：initramfs 缺 NVMe 驅動 |
|---|---|
| ![GPU SM](docs/screenshots/18-gpu-sm.png) | ![Boot](docs/screenshots/22-boot-flow.png) |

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

在「故障實驗」面板切換 **故障題卡 ⇄ Staff 級實驗室**（或工具列「實驗室」選單）。

| 優先權反轉（無 PI → H 錯過 deadline） | 無鎖環形緩衝 + 記憶體屏障 | SG-DMA：關閉 IOMMU 時的惡意 DMA |
|---|---|---|
| ![PI](docs/screenshots/15-staff-priority-inversion.png) | ![Barrier](docs/screenshots/16-staff-memory-barrier.png) | ![IOMMU](docs/screenshots/17-staff-iommu.png) |

1. **優先權反轉與 Mutex / Spinlock**
   - **情境**：三個任務 H > M > L 的甘特圖。L 持鎖，M 搶占 L，H 在 t=19 才完成，錯過 t=12 的 deadline（Mars Pathfinder 案例）。
   - **修法**：開啟優先權繼承後，H 在 t=10 完成；改用 spinlock（關閉搶占）時，反轉時間被限制在臨界區長度。
   - **API 對照**：依 OS 顯示 `rt_mutex`、`PTHREAD_PRIO_INHERIT`、FreeRTOS mutex、Windows AutoBoost。
2. **無鎖環形緩衝與記憶體屏障**
   - **情境**：ARMv8 弱記憶體模型下，`w_idx` 可能比 payload 先變成可見，消費者因此讀到舊資料。
   - **修法**：加 `smp_wmb()`（`DMB ISHST`）後就不再損壞。
   - **對照**：可切換 x86-64 TSO 比較，並看 `smp_store_release()` / `smp_load_acquire()` 寫法。
3. **Scatter-Gather DMA 與 IOMMU**
   - **情境**：DMA 依 SG 清單寫入分散的 4 KiB 頁。
   - **IOMMU 關閉時**：惡意 DMA 寫入核心頁，導致 kernel panic（Windows BUGCHECK 0x139）。
   - **IOMMU 開啟時**：交易被擋下並記錄 DMAR fault。

---

## 其他實驗模組

| 模組 | 檔案 | 內容 |
|---|---|---|
| 虛擬邏輯分析儀 | `js/logicAnalyzer.js` | 底部抽屜；4–8 通道；取樣率 / 觸發延遲 / 時基數值輸入；滾輪縮放、拖曳平移（觸控也可）；A/B 游標量測 Δt；SPI/I2C 解碼；CPOL/CPHA 不匹配 bug |
| 快取一致性 + 熱管理 / DVFS | `js/coherencyThermal.js` | DMA 與 CPU cache 不一致（Invalidate / Clean / Non-cacheable 各自適用的方向）；P = C·V²·f、熱 RC 模型、超溫自動降頻；6 層各有電源域 |
| 白板挑戰模式 | `js/challengeMode.js` | 3 個 180 秒情境（STM32 ADC+USB 掉包、NVMe WAF 崩潰、AI 叢集 CPU 瓶頸），即時檢查表與檢討摘要 |
| 架構沙盒 | `js/sandbox.js` | 自組主機 / 介面 / 周邊，計算各匯流排使用率與整機功耗，過載時紅色脈動 |
| 開機流程 | `js/bootFlow.js` | x86 UEFI（10 段）、ARM（7 段）、Cortex-M（6 段），可注入 DDR 訓練、Secure Boot、initramfs、DTB、VTOR 等故障 |
| v0.1 垂直切片 | `slice/index.html` | 單一 HTML 檔的 NVMe / PCIe DMA 模擬器：雙層 Canvas、除錯器式控制（Space / . / R / O）、PCI Command/Status 暫存器檢視器、Windows / Linux 終端輸出；`?selftest=1` 自我測試 |

| 邏輯分析儀 | 一致性與 DVFS | 架構沙盒 |
|---|---|---|
| ![LA](docs/screenshots/11-logic-analyzer.png) | ![COH](docs/screenshots/13-coherency-dvfs.png) | ![SB](docs/screenshots/14-sandbox.png) |

---

## 程式架構

```mermaid
flowchart LR
  subgraph Page["index.html（單一畫面儀表板）"]
    UI["工具列 · 方塊圖 SVG · 參數 · 指標<br/>視覺化 Canvas · OS 堆疊 · 故障實驗室 · 知識庫"]
  end

  Catalog["js/products.js<br/>6 層級：節點、連線、模型、<br/>25 題故障、OS 堆疊、程式範例、計算器"]

  subgraph Core["assets/app.js（核心）"]
    State["全域狀態 S"]
    Sims["裝置模擬<br/>NAND FTL · HDD NCQ · PAM4 · 熱"]
    Models["通用效能模型<br/>CPU 預算 + M/M/1 + Little's law"]
    Bridge["window.CoreFlow<br/>ready · on/emit · registerViz"]
  end

  subgraph Plugins["js/ 模組"]
    VE["vizEmbedded.js"]
    LA["logicAnalyzer.js"]
    CT["coherencyThermal.js"]
    CM["challengeMode.js · sandbox.js · staffLab.js · bootFlow.js"]
    KB["specRefs.js · kbDiagrams.js · interviewBank.js"]
    TB["toolbar.js（工具列 · 命令面板）"]
  end

  Catalog -->|"CoreFlowCatalog(kernel)"| Core
  State --> Sims --> Models --> UI
  Bridge <-->|"frame / metrics / product / iface / os"| VE & LA & CT & CM & KB & TB
  VE -->|"registerViz(kind)"| Core
```

**載入順序**：`i18n.js` → `products.js` → `app.js` → `vizEmbedded.js` → `glossary.js` → 各模組（`answers.js` 在 `bootFlow.js` 之前）→ `specRefs.js` → `kbDiagrams.js` → `drills.js` → `interviewBank.js` → `toolbar.js` → `hoverCards.js` → `dataPath.js` → `productData.js` → `productData2.js` → `productData3.js` → `explode3d.js` → `productExplorer.js`。

**初始化方式**：核心在 `DOMContentLoaded` 後啟動，各模組透過 `CoreFlow.ready()` 初始化。

```
CoreFlow-Lab/
├── index.html
├── slice/index.html            v0.1 單檔垂直切片（NVMe / PCIe DMA）
├── .htaccess                   Apache：Gzip、快取、安全標頭
├── assets/
│   ├── app.css                 版面、深色主題、手機版排版
│   └── app.js                  核心：狀態、模擬、通用模型、內建視覺化、方塊圖、模組橋接
├── js/
│   ├── i18n.js                 中英翻譯
│   ├── products.js             6 層級目錄（節點 / 連線 / 模型 / 故障 / OS 堆疊 / 範例 / 計算器）
│   ├── glossary.js             滑鼠 / 觸控提示 + 約 110 個名詞說明
│   ├── vizEmbedded.js          韌體向視覺化（ADC、觸控、伺服、LDPC、ONFI、DMA ring、CSI-2、dma-buf、CAN FD、GPU SM）
│   ├── logicAnalyzer.js        虛擬邏輯分析儀
│   ├── coherencyThermal.js     快取一致性 + 熱 / DVFS
│   ├── challengeMode.js        白板挑戰模式
│   ├── sandbox.js              架構沙盒
│   ├── staffLab.js             Staff-Level 實驗室
│   ├── drills.js               80 題 × 5 層「為什麼 / 如果改成」深挖追問（中英，含得分點與扣分答法）
│   ├── answers.js              213 題延伸追問與開機面試題的中英參考解答（以英文題目為 key）
│   ├── bootFlow.js             開機流程
│   ├── specRefs.js             規格章節對照
│   ├── kbDiagrams.js           17 張架構圖解（內嵌 SVG）
│   ├── interviewBank.js        面試知識庫（173 題、試算機、小工具）
│   ├── toolbar.js              固定工具列、選單、專注模式、命令面板、新手導覽
│   ├── hoverCards.js           方塊圖懸停資訊卡（關鍵數字、除錯、相關故障、規格）
│   ├── productData.js          產品拆解元件資料（51 個元件：用途、數字、故障、供應鏈、試算機）
│   ├── productData2.js         產品拆解元件資料（MCU、觸控、硬碟、SSD、邊緣 AI、智慧眼鏡共 82 個元件，電池續航試算）
│   ├── productData3.js         產品拆解元件資料（CPO 矽光、自駕車、光達共 47 個元件，CPO 功耗 / 飛行時間 / 點雲頻寬試算）
│   ├── explode3d.js            3D 爆炸圖（純 CSS 3D：MCU、觸控、硬碟、SSD、邊緣 AI 盒、機櫃、運算托盤、GPU 封裝、液冷迴路、供電路徑、智慧眼鏡、CPO、自駕車、光達）
│   ├── productExplorer.js      產品拆解動畫（8 個產品、16 個視圖、產品選擇器、辨識練習）
│   └── dataPath.js             端到端資料路徑（感測器 → DMA → 驅動 → 使用者空間 → GUI）＋複製帳本與優化
└── docs/screenshots/
```

---

## URL 參數與快捷鍵

| 參數 | 範例 | 說明 |
|---|---|---|
| `lang` | `zh` / `en` | 介面語言 |
| `tier` | `mcu` `touch` `hdd` `ssd` `edge` `ai` | 產品層級 |
| `iface` | `ain` `i2c` `scan` `vcm` `pcie` `onfi` `c2h` `csi` `canlink` `hbm` `optical`… | 預設開啟的介面視覺化 |
| `os` | `linux` | OS 堆疊 |
| `fault` | `adcSettling,eepromPage` | 開頁就注入故障（逗號分隔） |
| `spec` | `1` | 規格章節對照預設展開 |
| `path` | `4` | 端到端資料路徑直接跳到第 N 步 |
| `pxp` | `av` | 產品拆解要開的產品 |
| `px3d` | `1` | 產品拆解直接開 3D 爆炸圖 |
| `px` / `part` | `cooling` / `cdu` | 產品拆解的視圖與預選元件 |
| `focus` | `faultPanel` | 開頁捲到指定區塊 |
| `kb` | `visual` `drill` `os` `linux` `concur` `arch` `cprog` `embedded` `bus` `spec` `gpu` `power` `control` `design` `debug` `quant` `netvirt` `security` `sensing` `behavior` `company` | 知識庫分類 |
| `card` | `0` | 知識庫直接打開第 N 題 |
| `qa` | `1` | 知識庫題目的延伸追問解答預設全部展開 |
| `drill` | `vrm-near` | 直接打開某一題深挖追問（`lv=1`～`5` 預先展開前幾層） |
| `kbq` / `practice` | `dma` / `1` | 知識庫預先搜尋 / 開啟自測模式 |
| `boot` | `x86` `arm:dtb` `mcu:vtor` | 開機流程平台（可加 `:故障`） |
| `staff` | `pi` `rb` `sg` | Staff-Level 實驗室（`fix=1` 套用修正、`rogue=off` 無 IOMMU） |
| `la` | `1` `i2c` `mismatch` | 打開邏輯分析儀（`cursors=1` 預放游標） |
| `challenge` | `1`～`3` `menu` | 直接開始挑戰 |
| `coh` `cohfix` `hot` | `rx` / `invalidate` / `1` | 一致性情境與 DVFS 超溫 |
| `tip` | `node.ssd.ctrl` | 開頁把提示釘在某個方塊上 |
| `only` / `settle` | `vizPanel,osPanel` / `1` | 只顯示指定面板 / 快轉模擬（截圖用） |

例如：`?lang=zh&tier=hdd&iface=vcm&fault=servoPid&os=linux&spec=1`

| 快捷鍵 | 功能 |
|---|---|
| `Ctrl+K` / `⌘K` / `/` | 開啟命令面板（輸入 `?` 看全部快捷鍵） |
| `↑` `↓` `Enter` `Esc` | 在命令面板與選單中移動、選擇、關閉 |
| `j` / `k` | 知識庫下一題 / 上一題 |
| `Space` `.` `R` `O` | v0.1 切片的除錯器控制 |

---

## 本機執行與部署

```bash
git clone https://github.com/a3659718/CoreFlow-Lab.git
cd CoreFlow-Lab
python -m http.server 8080
# 瀏覽器開 http://localhost:8080/?lang=zh
```

**GitHub Pages（已設定）**：Settings → Pages → Source 設為 **Deploy from a branch（main / root）**。每次 push 到 `main` 後約 1 分鐘自動更新。

**Apache HTTP Server**：
- 把整個資料夾複製到 DocumentRoot，並允許 `AllowOverride FileInfo Indexes Options`。
- `.htaccess` 已包含：
  - Gzip（`mod_deflate`）。
  - HTML 每次重新驗證，CSS/JS 快取一年。
  - `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Content-Security-Policy` 等安全標頭。

發佈新版本時，請同步更新 `index.html` 所有 `?v=` 版本號與 `assets/app.js` 的 `version`，否則瀏覽器會沿用快取的舊檔。

---

## 模型說明

畫面上的數字是**教學用的一階模型**，用來呈現趨勢與因果，不是任何廠商的規格值：

- **效能**：容量與 CPU 成本 → CPU 預算上限 → M/M/1 延遲（以 Little's law 為上界），p99 ≈ 指數尾巴 × ln(100)。
- **SAR ADC**：τ = (R_src + R_sw)·C_sample；建立誤差 = 2^N·e^(−t_ACQ/τ)；ENOB 含量化、熱雜訊與建立誤差。
- **觸控**：32×18 高斯 ΔC 模型、blob 偵測、面積分類。
- **HDD 伺服**：雙積分器 + PID、電流飽和、旋轉振動擾動；ζ = Kd/(2√Kp)。
- **NAND**：64 區塊 × 16 頁 FTL、貪婪 GC、磨損平均、冷熱資料。
- **CSI-2 / LPDDR5X / CAN FD / PAM4 / 熱 / GPU**：頻寬、錯誤率與狀態機皆為簡化模型。
- **知識庫試算機與架構圖**：數值為典型值，實際依產品世代與型號而異。

適合用途：韌體 / 驅動面試準備、教學、系統設計討論。

---

## 版本紀錄

| 版本 | 重點 |
|---|---|
| v2.11 | **深挖追問再加 40 題（共 80 題、400 層）**：AI 機櫃 10 題（CoWoS、hybrid bonding、TIM、IBC、RDMA、DPU、CXL、BMC、LPO、功率上限）、智慧眼鏡 / 自駕 / 光達 10 題、HDD / SSD / 車用運算盒 / MCU 10 題、OS 與系統 10 題（TLB shootdown、NUMA、false sharing、memory ordering、spinlock、priority inversion、io_uring、p99 尾端延遲、A/B OTA、zero-copy）；新增 30 題與 3D 拆解元件雙向連結（共 61 題） |
| v2.10 | **深挖追問鏈**：新增 `js/drills.js`，40 題 × 5 層資深面試官追問（為什麼 → 如果改成 → 給數字 → 極限與取捨 → 業界方向），每層附參考解答、得分點、扣分答法與 30 秒總結；逐層揭曉的練習介面、題型篩選「深挖追問（5 層）」、隨機模擬題與搜尋都包含；29 題與產品拆解元件雙向連結；`?drill=` 深層連結 |
| v2.9 | **全部視圖都有 3D、所有題目都有解答**：MCU 擷取板 3D（元件從 PCB 浮起、隔離帶兩側）；液冷迴路 3D（機櫃與 CDU 玻璃外殼拉開、水冷板散開、泵浦與冷卻水塔風扇會轉、冷熱管線）與供電路徑 3D（變壓器 → UPS → 母線槽 → 機櫃電源架 / BBU / 匯流排 → 托盤上的 IBC、VRM、GPU、去耦電容）；新增 `js/answers.js`：190 個知識庫延伸追問 + 23 題開機流程面試題，共 213 題中英參考解答（估算附算式、29 題附程式碼），可展開 / 全部展開、自測模式與隨機模擬題都會顯示、搜尋會找解答；修正記憶體階層圖「每層慢約 10 倍」的說法（DRAM → NVMe 約 1000 倍） |
| v2.8 | **自駕車 3D 與修正**：「🚕 車輛配置」與「🔀 系統資料流」新增 3D 爆炸圖（底盤、後車廂電子、半透明車殼往上往前拉開、車頂感測罩與會轉的光達、周邊感測器往外拉）；玻璃類零件改成每面半透明、可以點到下面的元件；修正辨識練習在回饋期間連點會重複計分、「告訴我」連點會跳題；知識庫「在產品拆解中打開」在練習進行中會被當成作答；3D 檢視每次切換都多掛一組全域滑鼠監聽；拆解圖只顯示這張圖有的流動圖層（液冷 / 氣流 / 電力 / 資料）；桌機版 OS 驅動堆疊跨三列，協定視覺化下方不再空出約 1300 px，整頁縮短約 1300 px；手機 3D 檢視高度 350 px、模型放大 |
| v2.7 | **矽光與自駕**：AI 機櫃新增「💡 CPO 矽光」視圖（2D + 3D：交換 ASIC、8 顆光學引擎、PIC / EIC、微環調變器、外部雷射光源、光纖重排，對照可插拔 OSFP 與 CMIS）；新產品「🚕 自駕車感測（Waymo 類）」：車輛配置、光達拆解（2D + 3D，光學頭會轉，附 FMCW 對照）、系統資料流（gPTP 時間同步、備援接手）；CPO 功耗、飛行時間、點雲頻寬三個試算機；知識庫新增「光達、矽光與自駕」7 題，題目可一鍵打開對應的產品拆解；元件總數 180 |
| v2.6 | 3D 爆炸圖新增硬碟（4 片會轉的碟片、每片一支手臂）、邊緣 AI 盒、運算托盤，共 8 個 3D 模型；大上蓋改成往後上方掀開；3D 引擎支援圓盤與旋轉方塊；手機窄螢幕自動縮小 3D 模型 |
| v2.5 | 3D 爆炸圖（純 CSS 3D，可拖曳旋轉、拆開程度與傾斜滑桿、自動旋轉）：觸控面板、GPU 封裝、SSD、AI 機櫃、智慧眼鏡；手機版底部滑出說明卡、2D 圖縮放按鈕、產品列滑動提示；硬碟 VCM 改畫成磁鐵 + 線圈，車用 AI 盒乙太網路走線縮短；`?px3d=1` |
| v2.4 | 產品拆解擴充到 7 個產品：Lv.1 MCU 擷取板、Lv.2 觸控面板爆炸圖、Lv.3 硬碟（碟片會轉）、Lv.4 SSD（含 3D NAND 與晶粒堆疊）、Lv.5 車用 AI 運算盒，加上智慧眼鏡（結構配置 + 系統資料流 + 電池續航試算）；產品選擇器、跟模擬器層級同步、`?pxp=` 參數，元件總數 133 |
| v2.3 | 產品拆解：液冷 AI 伺服器機櫃 5 個動畫視圖（機櫃、運算托盤、GPU 封裝、液冷迴路、供電路徑），51 個可點選元件附用途、數字、故障除錯與供應鏈，CDU 流量 / 供電效率試算機，辨識練習 |
| v2.2 | 複製帳本：每個層級「常見 vs 優化後」的 CPU 複製 / DMA 次數、DRAM 流量、優化技巧（Linux / Windows API 與代價）與成本試算機；零拷貝比較圖與「read() + send() 複製幾次」題目 |
| v2.1 | 端到端資料路徑（6 個層級，從感測器 / 裝置經 DMA、驅動、使用者空間到 GUI，Linux / Windows API 對照、方塊圖同步亮起）；作業系統與計算機架構補 16 題（ISR 規則、I/O 方式、行程狀態、記憶體配置、排程 / 銀行家 / 分頁置換試算機、編譯連結載入、ISA、ABI、平行處理、五級管線）與 3 張新圖 |
| v2.0 | 5 張新架構圖（PCIe、DMA、Linux 驅動模型、Windows 驅動堆疊、RTOS）、方塊圖懸停資訊卡（83 個元件的關鍵數字、除錯、相關故障、規格，可釘住） |
| v1.9 | 新手導覽、手機版標題列精簡與單行工具列（☰ 區塊選單）、回到頂端按鈕、方塊圖「📐 架構圖解」捷徑、README 整合 |
| v1.8 | 固定工具列 + 下拉選單 + 專注模式、Ctrl+K 命令面板、知識庫三欄改版（進度、自測、題目連結）、8 張架構圖解 |
| v1.7 | 規格章節對照（19 份規格）、手機版畫布可滑動、觸控提示、邏輯分析儀觸控修正 |
| v1.6 | 電源、安全、網路虛擬化、控制與訊號處理、行為面試；PID 小工具；全專案除錯稽核修正 |
| v1.5 | C 語言手寫題、並行與記憶體模型（litmus 小工具）、計算機架構、匯流排協定實務 |
| v1.4 | 作業系統核心觀念（死結小工具）、底層系統設計、除錯追問鏈、量化與取捨試算機 |
| v1.3 | 中英切換、滑鼠提示、GPU 架構視覺化、開機流程、面試知識庫、v0.1 NVMe 切片 |
| v1.2 | 6 個產品層級、韌體向視覺化、Staff-Level 實驗室 |
| v1.0–1.1 | 單畫面儀表板、故障注入、邏輯分析儀、挑戰模式、一致性 / DVFS、架構沙盒 |
