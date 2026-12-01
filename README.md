# CoreFlow Lab：SoC、介面與作業系統架構實驗室

> 一個「可以玩、可以弄壞、再親手修好」的互動式系統架構模擬器，涵蓋 **MCU → 企業級儲存 → AI 伺服器叢集** 三個層級，從匯流排波形、PCIe/NVMe 佇列、GPUDirect RDMA、共封裝光學 (CPO)，一路到 Windows / Linux 驅動堆疊。
> 純 HTML5 + CSS3 + Vanilla JavaScript（Canvas / SVG），**零相依套件、免建置**，直接丟到 Apache 或 GitHub Pages 就能跑。

**線上 Demo：** https://a3659718.github.io/CoreFlow-Lab/ （需在 repo 的 Settings → Pages 開啟後生效，見下方〈部署〉）

![CoreFlow 總覽](docs/screenshots/01-overview-mcu.png)

---

## 這個專案在做什麼？

CoreFlow 把硬體/韌體/驅動工程師面試最常被問到的「系統怎麼動、哪裡會卡、壞了怎麼修」做成單一畫面的儀表板：

| 區塊 | 你可以做什麼 |
|---|---|
| **產品層級切換** | Lv.1 觸控與感測 MCU（STM32）、Lv.2 企業級儲存（NVMe SSD / HDD）、Lv.3 雲端 AI 伺服器叢集 |
| **系統方塊圖** | 封包沿著匯流排即時流動；點任何一條介面線就會放大到該協定的時序視覺化 |
| **協定與時序視覺化** | I2C 的 SCL/SDA 波形 + 觸控 HID 報告流程、SPI、時脈樹、NVMe 指令的 PCIe TLP 序列 + NAND 區塊熱圖、HDD NCQ 盤面、GPUDirect RDMA 資料路徑 + PAM4 電轉光與眼圖 |
| **Windows ⇄ Linux 切換** | 同步更新驅動堆疊：WDF/KMDF、ACPI/PnP、ISR + DPC、HID Miniport / Storport / NDIS ⇄ LKM、Device Tree、Top-half + Bottom-half、evdev / blk-mq + io_uring / ibverbs，並附對應程式碼範例 |
| **面試故障注入實驗室** | 9 種故障（I2C 匯流排鎖死、中斷風暴、NAND 90% 滿 GC 抖動、PAM4 眼圖閉合…），每種都有「看似合理但錯誤」與「正確」的修法 |
| **虛擬邏輯分析儀** | 4～8 通道、滾輪縮放、拖曳平移、A/B 游標量測 Δt 與 1/Δt、協定解碼氣泡、CPOL/CPHA 模式不匹配 bug |
| **快取一致性 + 熱管理/DVFS** | DMA 與 CPU Cache 不一致的經典 bug 動畫；P ∝ C·V²·f 功耗模型與自動降頻降壓 |
| **白板面試挑戰模式** | 3 個 180 秒限時情境，即時通過/失敗檢查表，完成後產生「架構檢討摘要」 |
| **自訂架構沙盒** | 自己組 Host + 介面 + 周邊，自動計算每條共享匯流排的頻寬使用率與整機功耗 |

所有參數（時脈 MHz、封包速率 kHz、佇列深度…）一律使用**數值輸入框**，不用滑桿，方便精準重現情境。

---

## 截圖

### Lv.2 企業級儲存：NVMe 指令流程 + NAND 90% 滿的 GC 抖動
左側是 NVMe 指令的 PCIe TLP 序列圖（Doorbell → MRd/CplD → DMA → CQE → MSI-X / Polling），上方是 SQ/CQ 環形緩衝區的 Head/Tail 指標；右側是 NAND 區塊/頁面熱圖（綠 = 有效、灰 = 無效、橘 = GC 抹除）與每個區塊的抹除次數。
![儲存與 GC](docs/screenshots/02-storage-gc.png)

### Lv.3 AI 叢集：GPUDirect RDMA + CPO 光學 PAM4
左側比較 GPUDirect 零拷貝與「經過主機記憶體繞道」的資料路徑；右側是 PAM4 四階電訊號轉成光強度，以及接收端眼圖、Q 值、Pre/Post-FEC BER。
![AI 叢集](docs/screenshots/03-ai-rdma-cpo.png)

### 虛擬邏輯分析儀（底部抽屜）
SPI Slave 被設成不同的 CPHA，MISO 解碼變紅（`0xF7 ≠ 0xEF`）；把 Master 的 SPI Mode 改對之後立刻轉綠。游標量到 SCLK 半週期 125 ns → 8 MHz。
![邏輯分析儀](docs/screenshots/04-logic-analyzer.png)

### 白板面試挑戰模式
限時 3 分鐘，HUD 疊在儀表板上，條件即時打勾，全部維持綠燈數秒即過關並評分。
![挑戰模式](docs/screenshots/05-challenge.png)

### 快取一致性 + 熱管理/DVFS
DMA 把 `0xFF` 寫進 DRAM，CPU 卻從 L1 讀到舊的 `0x00`，觸發 DATA CORRUPTION。右邊溫度超過上限後，調速器自動逐步降頻降壓，方塊圖上的封包也跟著變慢。
![一致性與 DVFS](docs/screenshots/06-coherency-dvfs.png)

### 自訂架構沙盒
4 台 4K 攝影機擠在一條 4-lane CSI-2 上 → `150% - OVERLOADED`；整機功耗 20.1 W 超過 15 W 預算。
![沙盒](docs/screenshots/07-sandbox.png)

### 故障注入實驗室
![故障實驗室](docs/screenshots/08-fault-lab.png)

---

## 架構示意圖

### 程式模組架構

```mermaid
flowchart LR
  subgraph Page["index.html（單一畫面儀表板）"]
    direction TB
    UI["方塊圖 SVG · 參數 · 指標<br/>視覺化 Canvas · OS 堆疊 · 故障卡"]
  end

  subgraph Core["assets/app.js（核心）"]
    direction TB
    State["全域狀態 S"]
    Sims["裝置模擬<br/>NAND FTL · HDD NCQ · PAM4 · 熱"]
    Models["效能模型<br/>CPU 預算 + M/M/1 + Little's law"]
    Viz["視覺化器<br/>WaveViz · BusViz · PcieViz · RdmaViz"]
    Flow["封包動畫 FlowAnimator"]
    Bridge["window.CoreFlow<br/>on / emit / setParams / refreshAll"]
  end

  subgraph Mods["js/ 外掛模組"]
    LA["logicAnalyzer.js<br/>虛擬邏輯分析儀"]
    CT["coherencyThermal.js<br/>快取一致性 + DVFS"]
    CM["challengeMode.js<br/>白板挑戰"]
    SB["sandbox.js<br/>架構沙盒"]
  end

  State --> Sims --> Models --> UI
  State --> Viz --> UI
  Flow --> UI
  Bridge <-->|"frame / metrics / product / iface / os 事件"| LA & CT & CM & SB
  CT -->|"S.perfScale（降頻係數）"| Models
  CT -->|"S.perfScale"| Flow
  CM -->|"佈置情境、讀取指標"| State
```

### 三個產品層級的資料路徑

```mermaid
flowchart LR
  subgraph L1["Lv.1 觸控與感測 MCU"]
    PWR[Power / Clock] -->|Clock tree| MCU[STM32 Cortex-M33]
    TCH[觸控 IC] -->|I2C + INT#| MCU
    ADC[SPI ADC] -->|SPI| DMA[GPDMA] -->|AHB| MCU
    MCU -->|USB HS| USB[USB PHY] -->|HID report| HOST[Host PC]
  end
  subgraph L2["Lv.2 企業級儲存"]
    CPU[Host CPU] -->|PCIe Gen4 x4| CTRL[NVMe 控制器]
    CTRL -->|DMA SQ/CQ ring| HMEM[Host DRAM]
    CTRL --> DCACHE[DRAM Cache / L2P]
    CTRL -->|ONFI| NAND[NAND: FTL / GC / ECC]
    CTRL -.->|或| HDD[HDD: Servo / NCQ]
  end
  subgraph L3["Lv.3 雲端 AI 叢集"]
    HCPU[Host CPU] -->|PCIe Gen5 / CXL| SW[PCIe/CXL Switch]
    SW --> GPU[8× GPU / NPU · NVLink]
    GPU -->|GPUDirect RDMA| NIC[RDMA NIC]
    NIC -->|224G SerDes| CPO[CPO 光引擎] -->|PAM4 光| FAB[Optical Fabric]
    BMC -->|SMBus| GPU
  end
```

### NVMe 指令生命週期（PcieViz 動畫內容）

```mermaid
sequenceDiagram
  participant D as Host 驅動
  participant M as Host DRAM (SQ/CQ)
  participant C as NVMe 控制器
  D->>M: 寫入 SQE 到 SQ[tail]
  D->>C: MWr SQ Tail Doorbell
  C->>M: MRd 抓取 SQE (64 B)
  M-->>C: CplD
  C->>C: FTL L2P → NAND 讀取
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

## 功能細節

### 1. 故障注入實驗室（9 種）

| 層級 | 故障 | 錯誤修法（陷阱） | 正確修法 |
|---|---|---|---|
| Lv.1 | I2C 匯流排鎖死（Slave 卡住 SDA） | 重置 MCU 的 I2C 周邊 | 送出 9 個時脈恢復脈衝 + STOP |
| Lv.1 | 中斷風暴（Level 觸發未清除） | 提高 NVIC 優先權 | Edge 觸發 + 在延遲處理中讀暫存器清 INT |
| Lv.1 | SPI Overrun（沒用 DMA） | 提高 SPI 時脈 | GPDMA 環形雙緩衝 |
| Lv.2 | NVMe 中斷風暴 | 加大佇列深度 | 切換到 Hybrid Polling |
| Lv.2 | NAND 90% 滿 GC 抖動 | 加大佇列深度 | 磨損平均 + 背景 GC + TRIM |
| Lv.2 | HDD 關閉 NCQ | 提高控制器時脈 | 開啟 NCQ（旋轉位置排序） |
| Lv.3 | GPUDirect 失效（繞道主機記憶體） | 增加 memcpy 執行緒 | 啟用 GPUDirect RDMA（peer memory） |
| Lv.3 | CPO 雷射劣化（PAM4 眼圖閉合） | 把雷射偏壓電流開到最大 | SerDes 重新訓練 + RS(544,514) FEC |
| Lv.3 | BMC SMBus 過熱警報 | 遮蔽 SMBALERT# | 風扇曲線拉高 + GPU 功耗上限 |

### 2. 虛擬邏輯分析儀 `js/logicAnalyzer.js`
- 以 ns 解析度產生理想訊號，再依 **Sample Rate (MHz)** 重新取樣，取樣率不足時邊緣真的會抖動、窄脈衝會消失、解碼會出錯（顯示 Nyquist / 4× 過取樣警告）。
- **Trigger Delay (µs)**、**Timebase (µs/div)**、**Channels (4–8)** 皆為數值輸入；滾輪縮放、拖曳平移會同步回輸入框。
- 點擊放置 A/B 游標（自動吸附到最近的邊緣），顯示 Δt 與 1/Δt。
- 解碼氣泡：SPI 每個位元組的 hex、I2C 的 `START`、`0x48 [W]`、`ACK`、`DATA: 0xA5`、`Sr`、`NACK`、`STOP`。
- **CPOL/CPHA 不匹配 bug**：Slave 改用相反 CPHA 的模式，Master 會在 MISO 正在變化的邊緣取樣，解碼變紅；把 SPI Mode 改成與 Slave 相同取樣邊緣的模式即轉綠。

### 3. 快取一致性 + 熱管理/DVFS `js/coherencyThermal.js`
- **RX（感測器 → CPU）**：DMA 寫 DRAM、CPU 命中 L1 舊資料。正確做法是 Invalidate；用 Clean 反而會把髒的舊資料寫回蓋掉 DMA 的資料。
- **TX（CPU → 周邊）**：CPU 寫入停在 write-back L1，DMA 從 DRAM 讀到舊值。正確做法是 Clean/Flush；用 Invalidate 會直接丟掉 CPU 的資料。
- **Non-cacheable（MPU/MMU）**：兩個方向都正確，代價是每次存取都打到 DRAM。
- **DVFS**：Target Clock (MHz)、Core Voltage (mV)、Thermal Limit (°C) 三個數值輸入。`P_dyn = C_eff · V² · f · activity`，activity 跟著即時匯流排/CPU 使用率走，再加上隨溫度上升的漏電流；超過溫度上限時調速器每 0.5 秒沿 V/f 曲線降一階，SoC 方塊會發熱光、封包流速與吞吐量同步下降。

### 4. 白板面試挑戰模式 `js/challengeMode.js`

| # | 情境 | 過關條件 |
|---|---|---|
| 1 | STM32：100 kHz ADC + USB HS 串流掉封包（FIFO overrun） | 開啟 GPDMA 環形 ping-pong、DMA 中斷優先權高於 USB，掉包率 0% 維持 10 秒 |
| 2 | NVMe SSD：4K 隨機寫入 IOPS 崩潰、WAF > 4.0 | 調高 Over-Provisioning (%)、開背景 GC，WAF < 2.0 且延遲 < 5 ms |
| 3 | AI 伺服器：8-GPU 訓練叢集被 Host CPU 100% 卡住 | 切到 Linux、開 GPUDirect RDMA（kernel bypass）與 CXL 記憶體池化，CPU < 20% 且 GPU 吞吐 ≥ 90% |

完成後顯示評分（S/A/B/C）與「Architecture Review Summary」，說明根因與修法為什麼有效。

### 5. 自訂架構沙盒 `js/sandbox.js`
- Host：`Cortex-M`、`ARM Linux SoC`、`x86 Server`
- 介面：`I2C`、`SPI`、`MIPI CSI-2`、`PCIe Gen4/5`
- 周邊：`4K Camera`、`Touch IC`、`NVMe NAND`、`100G NIC`
- 數量、資料速率（Mbps/Gbps）、單位功耗（W）、功耗上限（W）、可用效率（預設 80%）全部可調。
- 自動加總每條共享匯流排與 Host 記憶體 fabric 的頻寬需求，過載時紅色脈動並標示 `AXI Bus: 124% - OVERLOADED` 這類訊息，同時估算整機功耗（mW / W）。

---

## 快速開始

```bash
git clone https://github.com/a3659718/CoreFlow-Lab.git
cd CoreFlow-Lab
python -m http.server 8080
# 瀏覽器開 http://localhost:8080
```

沒有任何建置步驟或 npm 套件；任何靜態檔案伺服器都可以。

### URL 參數（深層連結，方便分享特定情境）

| 參數 | 範例 | 說明 |
|---|---|---|
| `tier` | `mcu` / `storage` / `ai` | 產品層級 |
| `media` | `hdd` | Lv.2 使用 HDD |
| `iface` | `i2c`, `pcie`, `flash`, `p2p`, `optical`… | 預設開啟的介面視覺化 |
| `os` | `linux` | OS 堆疊 |
| `fault` | `nandGcFull`, `cpoEye`, `i2cLockup`… | 開頁就注入故障（可逗號分隔） |
| `la` | `1` / `i2c` / `mismatch` | 打開邏輯分析儀（`cursors=1` 預放游標） |
| `challenge` | `1`～`3` / `menu` | 直接開始挑戰 |
| `coh`, `cohfix` | `rx` / `tx`，`invalidate` / `clean` / `noncache` | 執行一致性情境 |
| `hot` | `1` | 把時脈/電壓拉高觸發 DVFS |
| `only` | `coherencyPanel,dvfsPanel` | 只顯示指定面板 |
| `settle` | `1` | 快轉約 30 秒模擬（截圖用） |

例如：`?tier=storage&iface=flash&fault=nandGcFull&os=linux`

---

## 目錄結構

```
CoreFlow-Lab/
├── index.html                單一畫面儀表板
├── .htaccess                 Apache：Gzip、快取、安全標頭
├── assets/
│   ├── app.css               全部樣式（含模組）
│   └── app.js                核心：狀態、模擬、模型、視覺化、方塊圖、模組橋接 API
├── js/
│   ├── logicAnalyzer.js      虛擬邏輯分析儀
│   ├── coherencyThermal.js   快取一致性 + 熱管理/DVFS
│   ├── challengeMode.js      白板面試挑戰
│   └── sandbox.js            自訂架構沙盒
└── docs/screenshots/         README 截圖
```

---

## 部署

### GitHub Pages
1. 到 repo **Settings → Pages**。
2. **Source** 選 `Deploy from a branch`，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
3. 約 1 分鐘後即可在 `https://a3659718.github.io/CoreFlow-Lab/` 使用。

> GitHub Pages 不會讀 `.htaccess`，但本專案不依賴它也能正常運作。

### Apache HTTP Server
把整個資料夾複製到 DocumentRoot（或任一子目錄），並確認該目錄允許 `AllowOverride FileInfo Indexes Options`（或 `All`）。`.htaccess` 已包含：

- `mod_deflate` Gzip 壓縮（HTML/CSS/JS/JSON/SVG）
- `mod_expires` + `mod_headers`：HTML 每次重新驗證，CSS/JS 快取 1 年（`immutable`）
- 安全標頭：`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、嚴格的 `Content-Security-Policy`（本專案無 inline script / 外部 CDN）

**每次部署新版本時，記得把 `index.html` 裡的 `?v=1.1.0` 改掉**，否則瀏覽器會繼續用快取中的舊 JS/CSS。

---

## 模型說明（請先讀）

畫面上的數字是**教學用的一階模型**，用來說明趨勢與因果，不是任何廠商的規格值：

- 效能：每個產品回傳容量與 CPU 成本，套用 CPU 預算上限、M/M/1 延遲（以 Little's law 的 QD/吞吐量為上界），p99 ≈ 指數尾巴 × ln(100)。
- NAND：64 區塊 × 16 頁的頁面映射 FTL、貪婪 GC、獨立的 GC 寫入串流、動態 + 靜態磨損平均、80/20 冷熱資料。
- PAM4：以雜訊 σ 與位準壓縮計算 Q 值，BER ≈ ¾·erfc(Q/√2)，KP4 FEC 門檻 2.4e-4。
- 熱：一階 RC 熱模型 + 每 0.5 秒的調速器。

適合用途：面試準備、教學、系統設計討論、向非硬體背景的同事解釋「為什麼會卡」。

---

## 技術規範

- 全部程式碼、識別字、註解皆為英文；介面文字為英文（README 為中文說明）。
- 單一畫面儀表板（無分頁導覽）；邏輯分析儀為可收合的底部抽屜，挑戰模式為疊加 HUD。
- 所有可調參數使用數值輸入框（非滑桿）。
- 支援桌面與手機寬度（RWD），尊重 `prefers-reduced-motion`。
