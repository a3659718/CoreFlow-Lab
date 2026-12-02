/*
 * CoreFlow module: Boot Flow (power-on → firmware → boot loader → kernel → user space)
 * ------------------------------------------------------------------------------------
 * Three platforms: x86 server (UEFI/ACPI), ARM embedded SoC (BootROM → TF-A/SPL →
 * U-Boot → Linux + Device Tree) and Cortex-M MCU (bare-metal / RTOS).
 * Each stage explains where code runs, what it does, how it fails, how to debug it
 * and a typical interview question. A console pane prints Linux (serial/dmesg) or
 * Windows-style output. Boot faults stop the flow at the failing stage until fixed.
 */
'use strict';

(() => {
  const CF = window.CoreFlow;
  if (!CF) return;
  const I18N = window.CoreFlowI18n || { tr: (e) => e };
  const tr = I18N.tr;
  const { htmlEl } = CF.util;
  const S = CF.S;

  /** st(id, [en,zh] name, [en,zh] where, [en,zh] does[], [en,zh] fail, [en,zh] debug, [en,zh] question, console{linux,windows,all}) */
  const st = (id, name, where, does, fail, debug, q, con) => ({ id, name, where, does, fail, debug, q, con });
  const L = (en, zh) => [en, zh];

  const PLATFORMS = {
    x86: {
      label: L('x86 server (UEFI + ACPI)', 'x86 伺服器（UEFI + ACPI）'),
      stages: [
        st('power', L('Power sequencing', '電源時序'), L('PSU, VRMs, PCH, BMC (no CPU code yet)', 'PSU、VRM、PCH、BMC（CPU 還沒執行任何程式）'),
          [L('Standby rails come up; BMC boots first and controls power-on', '待機電源先起；BMC 先開機並控制上電'), L('Main rails ramp in a defined order, then PWR_OK / PLTRST# deassert', '主電源依固定順序爬升，接著 PWR_OK / PLTRST# 釋放'), L('Clock generators lock; CPU leaves reset', '時脈產生器鎖定，CPU 離開重置')],
          L('A VRM fault or wrong sequencing: fans spin, nothing on screen, no POST code.', 'VRM 故障或時序錯誤：風扇轉、畫面全黑、沒有 POST code。'),
          L('Scope rails & PWR_OK timing, BMC SEL / power-fault logs, VRM PMBus status.', '用示波器量電源軌與 PWR_OK 時序、看 BMC SEL / 電源故障紀錄、讀 VRM 的 PMBus 狀態。'),
          L('What has to happen before the first CPU instruction executes?', 'CPU 執行第一道指令之前，要先發生哪些事？'),
          { all: ['[BMC] chassis power on requested', '[BMC] P12V ok · VCCIN ok · VDDQ ok', '[BMC] PLTRST# deasserted'] }),
        st('rot', L('Reset vector + root of trust', 'Reset vector + 信任根'), L('CPU real mode at 0xFFFFFFF0 (SPI flash mapped below 4 GB)', 'CPU real mode 於 0xFFFFFFF0（SPI flash 映射在 4 GB 下方）'),
          [L('Microcode patch applied; Boot Guard ACM / AMD PSP verify the firmware image', '套用 microcode；Intel Boot Guard ACM / AMD PSP 驗證韌體映像'), L('Measurements extended into the TPM (measured boot)', '量測值擴充進 TPM（measured boot）'), L('Jump to the SEC phase entry', '跳到 SEC 階段入口')],
          L('Firmware signature mismatch → the CPU refuses to run it (hard hang, specific error code).', '韌體簽章不符 → CPU 拒絕執行（直接卡住，有特定錯誤碼）。'),
          L('POST code display, BMC event log, compare flash image hash, SPI flash programmer.', 'POST code 顯示、BMC 事件紀錄、比對 flash 映像雜湊、用 SPI 燒錄器重刷。'),
          L('Explain the difference between secure boot and measured boot.', '解釋 secure boot 與 measured boot 的差異。'),
          { all: ['POST 0x01  reset vector', 'POST 0x02  microcode loaded', 'POST 0x03  firmware verified (root of trust)'] }),
        st('sec', L('UEFI SEC', 'UEFI SEC'), L('Cache-as-RAM: no DRAM yet, stack lives in the CPU cache', 'Cache-as-RAM：還沒有 DRAM，堆疊放在 CPU cache'),
          [L('Switch to protected/long mode, set up a temporary stack in cache', '切到 protected/long mode，在 cache 裡建立暫時堆疊'), L('Locate and verify the PEI core', '找到並驗證 PEI core')],
          L('Rare; corrupted firmware volume → hang at an early POST code.', '少見；韌體 volume 損壞 → 卡在很早的 POST code。'),
          L('POST codes, serial debug firmware builds, JTAG / Intel DCI.', 'POST code、序列埠除錯版韌體、JTAG / Intel DCI。'),
          L('Why can early firmware run C code before DRAM is initialized?', '為什麼 DRAM 還沒初始化，早期韌體就能跑 C 程式？'),
          { all: ['POST 0x10  SEC: cache-as-RAM enabled'] }),
        st('pei', L('UEFI PEI: memory training', 'UEFI PEI：記憶體訓練'), L('Still cache-as-RAM until DRAM is trained', 'DRAM 訓練完成前仍在 cache-as-RAM'),
          [L('Read SPD over SMBus, run the memory reference code', '透過 SMBus 讀 SPD，執行記憶體參考程式（MRC）'), L('DDR training: write leveling, read/write eye centering, Vref sweep', 'DDR 訓練：write leveling、讀寫眼圖置中、Vref 掃描'), L('Migrate to DRAM; pass HOBs (hand-off blocks) to DXE', '搬到 DRAM；用 HOB 把資訊交給 DXE')],
          L('A bad DIMM or marginal signal integrity → training fails, POST code stuck, beep codes.', 'DIMM 壞掉或訊號完整性邊緣 → 訓練失敗、POST code 卡住、嗶聲。'),
          L('Swap DIMMs/slots, read the MRC log over serial, margin test (rank margining).', '換 DIMM/插槽、看序列埠的 MRC 紀錄、做 margin 測試。'),
          L('What is DDR training and why must it run on every cold boot (or be cached)?', '什麼是 DDR training？為什麼每次冷開機都要做（或使用快取的結果）？'),
          { all: ['POST 0x2B  SPD read: 8 × DDR5-4800 RDIMM', 'POST 0x2F  DDR training: write leveling … pass', 'POST 0x33  DDR training: read/write eye … pass', 'POST 0x37  memory init done: 512 GB'] }),
        st('dxe', L('UEFI DXE: devices & ACPI', 'UEFI DXE：裝置與 ACPI'), L('DRAM; full UEFI driver model', 'DRAM；完整的 UEFI 驅動模型'),
          [L('PCIe enumeration: bus numbers, link training, BAR sizing & assignment (MMIO, Above-4G decoding)', 'PCIe 列舉：配匯流排號碼、連結訓練、BAR 大小探測與配置（MMIO、Above-4G decoding）'), L('UEFI drivers / option ROMs: GOP (display), NVMe, network (PXE)', 'UEFI 驅動 / option ROM：GOP（顯示）、NVMe、網路（PXE）'), L('Build ACPI tables (DSDT/SSDT, MADT, MCFG, SRAT/HMAT) and SMBIOS', '建立 ACPI 表（DSDT/SSDT、MADT、MCFG、SRAT/HMAT）與 SMBIOS')],
          L('Too many large BARs → MMIO resources exhausted; a card disappears or link trains at a lower speed.', 'BAR 太多太大 → MMIO 資源不足；卡片消失或連結以較低速度訓練。'),
          L('Firmware setup (Above 4G decoding, bifurcation), UEFI shell `pci`, later lspci -vv / Device Manager.', '韌體設定（Above 4G decoding、bifurcation）、UEFI shell 的 `pci` 指令，之後用 lspci -vv / 裝置管理員。'),
          L('Who assigns PCIe BAR addresses, and how does the OS learn about them?', 'PCIe BAR 位址是誰配的？OS 怎麼知道？'),
          { all: ['POST 0x92  PCI bus enumeration', 'POST 0x94  PCIe 0000:01:00.0 [144d:a80a] NVMe  Gen4 x4', 'POST 0x99  ACPI tables installed (MADT, MCFG, SRAT)'] }),
        st('bds', L('UEFI BDS + Secure Boot', 'UEFI BDS + Secure Boot'), L('DRAM; UEFI boot services', 'DRAM；UEFI boot services'),
          [L('Read BootOrder / Boot#### NVRAM variables, find the EFI System Partition', '讀 BootOrder / Boot#### NVRAM 變數，找到 EFI 系統分割區'), L('Secure Boot: verify the boot loader against db / dbx (PK → KEK → db chain)', 'Secure Boot：依 db / dbx 驗證 bootloader（PK → KEK → db 信任鏈）')],
          L('Unsigned or revoked boot loader → "Secure Boot Violation", nothing boots.', '未簽章或被撤銷的 bootloader → 「Secure Boot Violation」，無法開機。'),
          L('Check db/dbx, mokutil --sb-state, sign the shim/boot loader, temporarily disable to confirm.', '檢查 db/dbx、mokutil --sb-state、替 shim/bootloader 簽章、暫時關閉確認。'),
          L('Walk through the Secure Boot chain of trust.', '說明 Secure Boot 的信任鏈。'),
          { all: ['POST 0xA0  BDS: boot option 0001 "Linux Boot Manager"', 'Secure Boot: image signature verified (db)'] }),
        st('loader', L('Boot loader', 'Bootloader'), L('UEFI application, still using boot services', 'UEFI 應用程式，仍使用 boot services'),
          [L('Linux: shim → GRUB/systemd-boot loads vmlinuz + initramfs + command line', 'Linux：shim → GRUB/systemd-boot 載入 vmlinuz + initramfs + 命令列'), L('Windows: bootmgfw.efi reads the BCD → winload.efi loads ntoskrnl, HAL, boot-start drivers, SYSTEM hive', 'Windows：bootmgfw.efi 讀 BCD → winload.efi 載入 ntoskrnl、HAL、boot-start 驅動、SYSTEM hive'), L('ExitBootServices(): firmware hands over the machine', 'ExitBootServices()：韌體把整台機器交出去')],
          L('Wrong root= / missing initramfs / corrupted BCD.', 'root= 錯誤 / 缺 initramfs / BCD 損壞。'),
          L('GRUB console, efibootmgr -v, bcdedit /enum, boot with verbose logging.', 'GRUB console、efibootmgr -v、bcdedit /enum、開啟詳細開機紀錄。'),
          L('What exactly does ExitBootServices() change?', 'ExitBootServices() 到底改變了什麼？'),
          { linux: ['GRUB: loading vmlinuz-6.8.0 …', 'GRUB: loading initial ramdisk …', 'EFI stub: ExitBootServices() succeeded'], windows: ['bootmgfw.efi: BCD {default} → \\Windows\\system32\\winload.efi', 'winload: loading ntoskrnl.exe, hal.dll, stornvme.sys (boot-start)', 'winload: ExitBootServices'] }),
        st('kernel', L('Kernel early init', 'Kernel 早期初始化'), L('Kernel, interrupts still off at first', 'Kernel，一開始中斷還是關的'),
          [L('Linux: decompress, start_kernel(): setup_arch, ACPI/MADT parse, memblock → buddy allocator, IRQ + timer init, bring up secondary CPUs', 'Linux：解壓縮、start_kernel()：setup_arch、解析 ACPI/MADT、memblock → buddy allocator、IRQ 與 timer 初始化、啟動其他 CPU'), L('Windows: ntoskrnl phase 0/1 init, HAL, memory manager, then boot-start drivers', 'Windows：ntoskrnl phase 0/1 初始化、HAL、記憶體管理，接著 boot-start 驅動')],
          L('Early panic (bad ACPI table, unsupported CPU feature) before the console is up.', 'console 還沒起來就 panic（ACPI 表錯誤、CPU 功能不支援）。'),
          L('earlyprintk / earlycon=, serial console, `debug ignore_loglevel`; Windows: kernel debugger over network (KDNET).', 'earlyprintk / earlycon=、序列埠 console、`debug ignore_loglevel`；Windows：網路 kernel debugger（KDNET）。'),
          L('What runs in start_kernel() and in what order?', 'start_kernel() 裡跑了哪些東西、順序是？'),
          { linux: ['[    0.000000] Linux version 6.8.0 (gcc 13.2) #1 SMP PREEMPT_DYNAMIC', '[    0.000000] ACPI: MADT 0x000000006F3F2000 … 128 CPUs', '[    0.012345] Memory: 528000000K/536870912K available', '[    0.210000] smp: Brought up 2 nodes, 128 CPUs'], windows: ['ntoskrnl: Phase0 init · HAL initialized (ACPI)', 'ntoskrnl: Phase1 init · 128 processors started'] }),
        st('drivers', L('Drivers + root file system', '驅動 + 根檔案系統'), L('Kernel; initramfs (Linux) or boot-start drivers (Windows)', 'Kernel；initramfs（Linux）或 boot-start 驅動（Windows）'),
          [L('Linux: PCI core rescans, nvme.ko binds, udev in initramfs finds the root device, mount, switch_root', 'Linux：PCI core 重新掃描、nvme.ko 綁定、initramfs 裡的 udev 找到 root 裝置、掛載、switch_root'), L('Windows: stornvme.sys starts, I/O manager mounts the system volume, smss.exe starts', 'Windows：stornvme.sys 啟動、I/O manager 掛載系統磁碟、smss.exe 啟動')],
          L('Storage driver missing from initramfs → "VFS: Unable to mount root fs"; Windows → INACCESSIBLE_BOOT_DEVICE (0x7B).', 'initramfs 缺儲存驅動 → 「VFS: Unable to mount root fs」；Windows → INACCESSIBLE_BOOT_DEVICE（0x7B）。'),
          L('rd.break / dracut shell, lsinitramfs, check modules; Windows: boot logging, check StartType of the storage driver.', 'rd.break / dracut shell、lsinitramfs、確認模組；Windows：開機紀錄、檢查儲存驅動的 StartType。'),
          L('Why does the root file system need drivers that are already in memory?', '為什麼掛 root 檔案系統需要事先在記憶體裡的驅動？'),
          { linux: ['[    1.402113] nvme nvme0: pci function 0000:01:00.0', '[    1.511027] nvme nvme0: 64/0/0 default/read/poll queues', '[    1.530004]  nvme0n1: p1 p2', '[    2.100331] EXT4-fs (nvme0n1p2): mounted filesystem with ordered data mode'], windows: ['stornvme.sys: controller 0000:01:00.0 started', 'I/O manager: \\Device\\Harddisk0\\Partition3 mounted (NTFS)', 'smss.exe: session manager started'] }),
        st('user', L('User space → ready', '使用者空間 → 就緒'), L('User mode', '使用者態'),
          [L('Linux: systemd (PID 1) → units in parallel → multi-user/graphical target → login', 'Linux：systemd（PID 1）→ 平行啟動 unit → multi-user/graphical target → 登入'), L('Windows: smss → csrss / wininit → services.exe (SCM) → winlogon → LogonUI', 'Windows：smss → csrss / wininit → services.exe（SCM）→ winlogon → LogonUI')],
          L('A service hangs the boot (dependency cycle, network mount timeout).', '某個服務卡住開機（相依循環、網路掛載逾時）。'),
          L('systemd-analyze blame / critical-chain; Windows: boot performance trace (WPR/WPA).', 'systemd-analyze blame / critical-chain；Windows：開機效能追蹤（WPR/WPA）。'),
          L('How would you cut boot time from 40 s to 10 s?', '怎麼把開機時間從 40 秒壓到 10 秒？'),
          { linux: ['[  OK  ] Reached target Multi-User System.', 'Ubuntu 24.04 LTS server tty1', 'server login: _'], windows: ['services.exe: SCM started 142 services', 'winlogon: LogonUI ready'] }),
      ],
      faults: [
        { id: 'ddr', stage: 'pei', label: L('DDR training failure', 'DDR 訓練失敗'), console: ['POST 0x33  DDR training: DIMM B1 read eye FAILED', 'POST 0x55  memory not detected / training error (system halted)'], fix: L('Reseat / replace DIMM B1 and retrain', '重插 / 更換 DIMM B1 並重新訓練') },
        { id: 'sb', stage: 'bds', label: L('Secure Boot violation', 'Secure Boot 違規'), console: ['Secure Boot Violation: invalid signature detected', 'Check Secure Boot policy in setup'], fix: L('Boot a signed shim / enroll the key in db (MOK)', '改用已簽章的 shim / 把金鑰加入 db（MOK）') },
        { id: 'initrd', stage: 'drivers', label: L('Storage driver missing in initramfs', 'initramfs 缺儲存驅動'), console: { linux: ['[    3.101010] VFS: Cannot open root device "nvme0n1p2" or unknown-block(0,0)', '[    3.101020] Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)'], windows: ['*** STOP: 0x0000007B INACCESSIBLE_BOOT_DEVICE'] }, fix: L('Rebuild initramfs with nvme (dracut --add-drivers nvme) / set stornvme Start=0', '重建 initramfs 加入 nvme（dracut --add-drivers nvme）/ 把 stornvme 設為 Start=0') },
      ],
    },
    arm: {
      label: L('ARM embedded SoC (TF-A + U-Boot + Linux/DT)', 'ARM 嵌入式 SoC（TF-A + U-Boot + Linux/DT）'),
      stages: [
        st('power', L('PMIC power-up', 'PMIC 上電'), L('PMIC + reset controller', 'PMIC + 重置控制器'),
          [L('PMIC sequences core/DDR/IO rails, releases POR', 'PMIC 依序開啟核心/DDR/IO 電源並釋放 POR'), L('Boot-mode pins / OTP fuses are latched', '鎖存開機模式腳位 / OTP 熔絲')],
          L('Wrong rail order → SoC never leaves reset.', '電源順序錯誤 → SoC 一直出不了重置。'),
          L('Scope rails, PMIC fault registers over I2C.', '量電源軌、透過 I2C 讀 PMIC 故障暫存器。'),
          L('How does the SoC know which device to boot from?', 'SoC 怎麼知道要從哪個裝置開機？'),
          { all: ['PMIC: BUCK1 0.8 V ok · BUCK2 1.1 V (DDR) ok · LDO 1.8 V ok', 'BOOT_MODE = eMMC'] }),
        st('rom', L('BootROM (mask ROM)', 'BootROM（mask ROM）'), L('On-chip ROM, on-chip SRAM only', '晶片內 ROM，只有晶片內 SRAM'),
          [L('Reads the first stage from eMMC/UFS/SPI-NOR/USB into SRAM', '從 eMMC/UFS/SPI-NOR/USB 讀第一階段到 SRAM'), L('Secure boot: verifies it with the key hash burned in OTP', 'Secure boot：用 OTP 中燒錄的金鑰雜湊驗證')],
          L('Signature mismatch → falls back to USB recovery mode.', '簽章不符 → 退回 USB recovery 模式。'),
          L('Recovery tools (USB download), check fuse configuration.', 'recovery 工具（USB 下載）、檢查熔絲設定。'),
          L('Why is the BootROM the root of trust?', '為什麼 BootROM 是信任根？'),
          { all: ['ROM: boot device eMMC0, loading BL2 (128 KB) to SRAM', 'ROM: BL2 signature OK'] }),
        st('bl2', L('TF-A BL2 / SPL: DDR init', 'TF-A BL2 / SPL：DDR 初始化'), L('SRAM → then DRAM', 'SRAM → 接著 DRAM'),
          [L('DDR PHY training, clock tree, PMIC voltages', 'DDR PHY 訓練、時脈樹、PMIC 電壓'), L('Loads BL31 (EL3 runtime: PSCI, SMC), BL32 (OP-TEE) and BL33 (U-Boot), verifying each', '載入 BL31（EL3 runtime：PSCI、SMC）、BL32（OP-TEE）與 BL33（U-Boot），逐一驗證')],
          L('DDR training fails on a new board revision (wrong timing parameters).', '新版電路板 DDR 訓練失敗（時序參數不對）。'),
          L('UART log from BL2, DDR stress tools, compare timing tables.', 'BL2 的 UART log、DDR 壓力測試工具、比對時序表。'),
          L('What lives at EL3, EL2, EL1 and EL0 on ARMv8?', 'ARMv8 的 EL3、EL2、EL1、EL0 各放什麼？'),
          { all: ['NOTICE:  BL2: v2.10 · DDR4 3200 training done (2 GB)', 'NOTICE:  BL2: Loading BL31, BL32, BL33', 'NOTICE:  BL31: v2.10 · PSCI 1.1 ready'] }),
        st('uboot', L('U-Boot', 'U-Boot'), L('DRAM, EL2/EL1', 'DRAM，EL2/EL1'),
          [L('Board init, environment, network/USB/storage drivers', '板級初始化、環境變數、網路/USB/儲存驅動'), L('Loads kernel Image + DTB + initramfs (FIT image, signature checked), sets bootargs, `booti`', '載入 kernel Image + DTB + initramfs（FIT 映像，驗證簽章），設定 bootargs，執行 `booti`')],
          L('Wrong DTB for the board revision.', '用錯電路板版本的 DTB。'),
          L('U-Boot shell: printenv, fdt print, tftp to test images.', 'U-Boot shell：printenv、fdt print、用 tftp 測試映像。'),
          L('What does the boot loader pass to the Linux kernel on ARM64?', 'ARM64 上 bootloader 交給 Linux kernel 哪些東西？'),
          { all: ['U-Boot 2024.04 (board rev B)', 'DRAM:  2 GiB', '## Loading kernel from FIT Image … Verifying Hash Integrity … sha256+ OK', '## Flattened Device Tree blob at 83000000', 'Starting kernel ...'] }),
        st('kernel', L('Linux early init + Device Tree', 'Linux 早期初始化 + Device Tree'), L('Kernel EL1', 'Kernel EL1'),
          [L('head.S enables the MMU, start_kernel(), unflatten the DT, earlycon', 'head.S 開 MMU、start_kernel()、展開 DT、earlycon'), L('Platform devices are created from DT nodes; drivers match on `compatible`', '依 DT 節點建立 platform device；驅動以 `compatible` 比對')],
          L('No console output at all (wrong stdout-path / earlycon).', '完全沒有 console 輸出（stdout-path / earlycon 設錯）。'),
          L('earlycon=, bootconsole, JTAG to read the log buffer in RAM.', 'earlycon=、bootconsole、用 JTAG 讀 RAM 裡的 log buffer。'),
          L('How does a driver get its registers and IRQ from the Device Tree?', '驅動怎麼從 Device Tree 拿到暫存器位址與 IRQ？'),
          { all: ['[    0.000000] Booting Linux on physical CPU 0x0000000000 [0x410fd034]', '[    0.000000] Machine model: Vendor Board rev B', '[    0.000000] earlycon: uart8250 at MMIO32 0x2800000'] }),
        st('drivers', L('Driver probe (clocks, regulators, pinctrl)', '驅動 probe（clock、regulator、pinctrl）'), L('Kernel', 'Kernel'),
          [L('Drivers probe in dependency order; missing suppliers return -EPROBE_DEFER and are retried', '驅動依相依順序 probe；缺少供應者回傳 -EPROBE_DEFER 稍後重試'), L('devm_* resources, runtime PM, firmware loading', 'devm_* 資源、runtime PM、韌體載入')],
          L('A regulator never registers → the eMMC driver defers forever → no root fs.', '某個 regulator 一直沒註冊 → eMMC 驅動永遠 defer → 沒有 root fs。'),
          L('/sys/kernel/debug/devices_deferred, dmesg | grep defer, check DT phandles.', '/sys/kernel/debug/devices_deferred、dmesg | grep defer、檢查 DT phandle。'),
          L('What is probe deferral and when does it happen?', '什麼是 probe deferral？什麼時候會發生？'),
          { all: ['[    1.020000] sdhci-esdhc 2190000.mmc: SDHCI controller on 2190000.mmc', '[    1.200000] mmc0: new HS400 MMC card at address 0001', '[    1.210000] mmcblk0: p1 p2'] }),
        st('user', L('Root fs + init → application ready', 'Root fs + init → 應用程式就緒'), L('User space', '使用者空間'),
          [L('Mount rootfs (read-only + overlay), start systemd / BusyBox init', '掛載 rootfs（唯讀 + overlay），啟動 systemd / BusyBox init'), L('Start the product application, kick the hardware watchdog', '啟動產品應用程式、餵硬體看門狗')],
          L('Watchdog resets the board in a loop because the app starts too late.', '應用程式太晚起來，看門狗讓板子反覆重開。'),
          L('Measure boot time (grabserial, bootgraph), defer non-critical services.', '量測開機時間（grabserial、bootgraph），延後非必要服務。'),
          L('Design an A/B OTA update with rollback.', '設計一個可回滾的 A/B OTA 更新。'),
          { all: ['[    2.900000] EXT4-fs (mmcblk0p2): mounted filesystem (ro)', '[  OK  ] Started product-app.service', 'board login: _'] }),
      ],
      faults: [
        { id: 'ddr', stage: 'bl2', label: L('DDR training failure', 'DDR 訓練失敗'), console: ['ERROR:   BL2: DDR training failed (PHY write leveling timeout)', 'ERROR:   BL2: Panic'], fix: L('Use the DDR timing table for this board revision', '改用這個電路板版本的 DDR 時序表') },
        { id: 'dtb', stage: 'kernel', label: L('Wrong DTB (compatible mismatch)', '用錯 DTB（compatible 不符）'), console: ['Starting kernel ...', '(no further output: stdout-path points to a UART that does not exist on this board)'], fix: L('Load the DTB that matches the board (fdtfile=...)', '載入符合這塊板子的 DTB（fdtfile=...）') },
        { id: 'defer', stage: 'drivers', label: L('Probe deferral loop (missing regulator)', 'Probe 無限 defer（缺 regulator）'), console: ['[    1.500000] sdhci-esdhc 2190000.mmc: deferred probe pending: supplier regulator-vmmc not ready', '[   21.000000] VFS: Cannot open root device "mmcblk0p2"'], fix: L('Enable the PMIC regulator driver / fix the vmmc-supply phandle', '啟用 PMIC regulator 驅動 / 修正 vmmc-supply phandle') },
      ],
    },
    mcu: {
      label: L('Cortex-M MCU (bare-metal / RTOS)', 'Cortex-M MCU（bare-metal / RTOS）'),
      stages: [
        st('reset', L('Power-on reset', '上電重置'), L('Hardware (POR/BOR)', '硬體（POR/BOR）'),
          [L('Brown-out detector holds reset until VDD is stable', 'Brown-out 偵測器在 VDD 穩定前維持重置'), L('Option bytes select the boot memory (flash / system bootloader)', 'Option bytes 決定從哪個記憶體開機（flash / 系統 bootloader）')],
          L('Noisy supply → repeated brown-out resets.', '電源雜訊 → 一直 brown-out 重置。'),
          L('Read the reset-cause register (RCC_CSR), scope VDD.', '讀重置原因暫存器（RCC_CSR）、量 VDD。'),
          L('How do you find out why an MCU reset?', '怎麼知道 MCU 為什麼重置？'),
          { all: ['RCC_CSR: PORRSTF=1 (power-on reset)'] }),
        st('vector', L('Vector table fetch', '讀取向量表'), L('Flash at 0x0800_0000 (aliased to 0x0)', 'Flash 位址 0x0800_0000（映射到 0x0）'),
          [L('Core loads MSP from word 0 and the PC from word 1 (Reset_Handler)', '核心從第 0 個字載入 MSP、從第 1 個字載入 PC（Reset_Handler）'), L('VTOR points to the active vector table', 'VTOR 指向目前使用的向量表')],
          L('After a bootloader jump VTOR still points at the bootloader → interrupts call the wrong handlers → HardFault.', 'bootloader 跳轉後 VTOR 還指向 bootloader → 中斷呼叫錯的 handler → HardFault。'),
          L('Debugger: check SCB->VTOR, CFSR/HFSR fault status registers, stacked PC.', '用除錯器看 SCB->VTOR、CFSR/HFSR 故障狀態暫存器、堆疊中的 PC。'),
          L('What does a Cortex-M do in the first two bus cycles after reset?', 'Cortex-M 重置後前兩個匯流排週期做了什麼？'),
          { all: ['MSP = 0x20030000, PC = Reset_Handler @ 0x080001C5'] }),
        st('sysinit', L('SystemInit: clocks', 'SystemInit：時脈'), L('Flash, running on the internal RC oscillator', 'Flash，使用內部 RC 振盪器'),
          [L('Enable HSE, configure the PLL, set flash wait states BEFORE raising SYSCLK', '開 HSE、設定 PLL，提高 SYSCLK 之前先設定 flash wait state'), L('Enable FPU (CPACR), set voltage scaling', '開 FPU（CPACR）、設定電壓等級')],
          L('Too few flash wait states at high clock → random HardFaults.', '高時脈下 flash wait state 太少 → 隨機 HardFault。'),
          L('Check FLASH_ACR latency vs datasheet table, MCO pin to measure the clock.', '依規格表檢查 FLASH_ACR latency、用 MCO 腳位量時脈。'),
          L('Why must flash latency be set before switching to the PLL?', '為什麼要在切到 PLL 之前先設 flash latency？'),
          { all: ['SystemInit: HSE 25 MHz → PLL → SYSCLK 160 MHz, FLASH latency 4 WS'] }),
        st('crt', L('C runtime startup', 'C runtime 啟動'), L('Startup assembly (startup_*.s)', '啟動組語（startup_*.s）'),
          [L('Copy .data initializers from flash to RAM', '把 .data 的初始值從 flash 複製到 RAM'), L('Zero .bss, call static constructors (__libc_init_array)', '把 .bss 清零、呼叫靜態建構子（__libc_init_array）'), L('Call main()', '呼叫 main()')],
          L('Custom linker script forgets a section → globals hold garbage at startup.', '自訂 linker script 漏了區段 → 全域變數開機時是亂碼。'),
          L('Inspect the .map file, check _sdata/_edata/_sbss symbols.', '看 .map 檔、檢查 _sdata/_edata/_sbss 符號。'),
          L('What is the difference between .data, .bss and .rodata?', '.data、.bss、.rodata 有什麼差別？'),
          { all: ['crt0: .data 4 KB copied, .bss 18 KB zeroed → main()'] }),
        st('init', L('main(): peripherals', 'main()：周邊初始化'), L('Application code', '應用程式'),
          [L('HAL_Init (SysTick), GPIO, DMA, SPI, I2C, USB init', 'HAL_Init（SysTick）、GPIO、DMA、SPI、I2C、USB 初始化'), L('Set NVIC priorities, enable interrupts last', '設定 NVIC 優先權，最後才開中斷')],
          L('Enabling an IRQ before its handler\'s data is ready → crash on the first interrupt.', '中斷的資料還沒準備好就開中斷 → 第一次中斷就當機。'),
          L('Single-step init order, ITM/SWO trace.', '單步執行初始化順序、ITM/SWO 追蹤。'),
          L('In which order would you initialise DMA, the peripheral and the interrupt?', 'DMA、周邊與中斷要用什麼順序初始化？'),
          { all: ['init: GPDMA ch0/ch1 · SPI1 20 MHz · I2C1 400 kHz · USB HS CDC'] }),
        st('rtos', L('RTOS scheduler → running', 'RTOS 排程器 → 執行中'), L('Tasks', '各個 task'),
          [L('Create tasks, start the scheduler (SysTick + PendSV context switch)', '建立 task、啟動排程器（SysTick + PendSV 切換上下文）'), L('Start the independent watchdog and kick it from a health task', '啟動獨立看門狗，在健康檢查 task 裡餵狗')],
          L('Stack overflow in one task corrupts another.', '某個 task 堆疊溢位，破壞另一個 task。'),
          L('configCHECK_FOR_STACK_OVERFLOW, MPU stack guard, watermark.', 'configCHECK_FOR_STACK_OVERFLOW、MPU 堆疊保護、高水位檢查。'),
          L('Why is context switching done in PendSV at the lowest priority?', '為什麼上下文切換放在最低優先權的 PendSV？'),
          { all: ['FreeRTOS: scheduler started · 6 tasks · IWDG 500 ms'] }),
      ],
      faults: [
        { id: 'ws', stage: 'sysinit', label: L('Flash wait states too low', 'Flash wait state 太少'), console: ['HardFault: CFSR=0x00000100 (IBUSERR) PC=0x0800_1A3C'], fix: L('Set FLASH_ACR latency per the datasheet before switching SYSCLK', '切換 SYSCLK 前依規格表設定 FLASH_ACR latency') },
        { id: 'vtor', stage: 'vector', label: L('VTOR not updated after bootloader jump', 'bootloader 跳轉後沒更新 VTOR'), console: ['HardFault: SysTick handler at bootloader address 0x0800_0400'], fix: L('Set SCB->VTOR and MSP to the application image before jumping', '跳轉前把 SCB->VTOR 與 MSP 設成應用程式的映像') },
      ],
    },
  };

  const B = { platform: 'x86', idx: -1, t: 0, playing: false, fault: null, blocked: false, lines: [] };
  let root, chipsEl, cardEl, conEl, playBtn, faultSel;

  const stages = () => PLATFORMS[B.platform].stages;
  const T = (pair) => (Array.isArray(pair) ? tr(pair[0], pair[1]) : pair);
  const conLines = (c) => {
    if (!c) return [];
    if (Array.isArray(c)) return c;
    return c.all || (S.os === 'windows' ? c.windows : c.linux) || c.linux || [];
  };

  function reset() {
    B.idx = -1; B.t = 0; B.blocked = false; B.lines = [];
    conEl.textContent = '';
    renderChips(); renderCard();
  }
  function println(s, cls) {
    const line = htmlEl('div', { class: cls || '' }, s);
    conEl.append(line);
    while (conEl.children.length > 200) conEl.firstChild.remove();
    conEl.scrollTop = conEl.scrollHeight;
  }
  function advance() {
    if (B.blocked) return;
    if (B.idx >= stages().length - 1) { B.playing = false; syncPlay(); return; }
    B.idx++;
    const s = stages()[B.idx];
    conLines(s.con).forEach((l) => println(l));
    const f = B.fault && PLATFORMS[B.platform].faults.find((x) => x.id === B.fault);
    if (f && f.stage === s.id) {
      conLines(f.console).forEach((l) => println(l, 'err'));
      B.blocked = true; B.playing = false; syncPlay();
      CF.log(tr(`Boot halted at "${T(s.name)}": ${T(f.label)}`, `開機停在「${T(s.name)}」：${T(f.label)}`), 'bad');
    } else if (B.idx === stages().length - 1) {
      println(tr('>>> SYSTEM READY', '>>> 系統就緒'), 'ok');
      B.playing = false; syncPlay();
      CF.log(tr('Boot flow completed: system ready', '開機流程完成：系統就緒'), 'ok');
    }
    renderChips(); renderCard();
  }
  function syncPlay() { if (playBtn) playBtn.textContent = B.playing ? tr('Pause', '暫停') : tr('▶ Boot', '▶ 開機'); }

  function renderChips() {
    chipsEl.replaceChildren();
    stages().forEach((s, i) => {
      const f = B.blocked && i === B.idx;
      const cls = f ? 'boot-chip fail' : i < B.idx || (i === B.idx && !B.blocked) ? (i === B.idx ? 'boot-chip cur' : 'boot-chip done') : 'boot-chip';
      const b = htmlEl('button', { type: 'button', class: cls, onclick: () => { if (!B.playing) { B.view = i; renderCard(i); } } });
      b.append(htmlEl('span', { class: 'n' }, String(i + 1)), document.createTextNode(T(s.name)));
      chipsEl.append(b);
    });
  }
  function renderCard(viewIdx) {
    const i = viewIdx != null ? viewIdx : Math.max(0, B.idx);
    const s = stages()[i];
    cardEl.replaceChildren();
    if (!s) return;
    const h = htmlEl('div', { class: 'boot-card-head' });
    h.append(htmlEl('b', null, `${i + 1}. ${T(s.name)}`), htmlEl('span', { class: 'hint' }, T(s.where)));
    cardEl.append(h);
    const sec = (label, body, cls) => {
      const d = htmlEl('div', { class: 'boot-sec ' + (cls || '') });
      d.append(htmlEl('span', { class: 'fixes-label' }, label));
      // a list of [en, zh] pairs → bullet list; a single [en, zh] pair → paragraph
      if (Array.isArray(body) && Array.isArray(body[0])) { const ul = htmlEl('ul'); body.forEach((x) => ul.append(htmlEl('li', null, T(x)))); d.append(ul); }
      else d.append(htmlEl('p', null, T(body)));
      cardEl.append(d);
    };
    sec(tr('What happens', '做了什麼'), s.does);
    sec(tr('Typical failure', '常見故障'), s.fail, 'warn');
    sec(tr('How to debug', '怎麼除錯'), s.debug);
    if (CF.answers && CF.answers.get(s.q)) {
      const d = htmlEl('div', { class: 'boot-sec q' });
      d.append(htmlEl('span', { class: 'fixes-label' }, tr('Interview question · click for the answer', '面試題 · 點題目看解答')), CF.answers.qa(s.q));
      cardEl.append(d);
    } else sec(tr('Interview question', '面試題'), s.q, 'q');
    const f = B.blocked && i === B.idx && PLATFORMS[B.platform].faults.find((x) => x.id === B.fault);
    if (f) {
      const fx = htmlEl('button', { type: 'button', class: 'btn', onclick: () => {
        CF.log(`🛠 ${T(f.fix)}`, 'fix');
        println(tr(`[fix] ${T(f.fix)}`, `[修正] ${T(f.fix)}`), 'ok');
        B.fault = null; faultSel.value = ''; B.blocked = false; B.idx--; B.playing = true; syncPlay();
      } }, '🛠 ' + T(f.fix));
      cardEl.append(fx);
    }
    if (B.platform === 'arm' && S.os === 'windows') cardEl.append(htmlEl('p', { class: 'hint' }, tr('Note: Windows on Arm boots like x86 (UEFI + ACPI, no Device Tree); this flow is the embedded-Linux path.', '注意：Windows on Arm 跟 x86 一樣走 UEFI + ACPI（沒有 Device Tree）；這裡是嵌入式 Linux 的流程。')));
  }

  function build() {
    root = document.getElementById('bootPanel');
    if (!root) return false;
    const head = htmlEl('div', { class: 'panel-head' });
    head.append(htmlEl('h2', null, tr('Boot Flow: power-on → firmware → OS ready', '開機流程：上電 → 韌體 → OS 就緒')));
    const tools = htmlEl('div', { class: 'boot-tools' });
    const plat = htmlEl('select', { class: 'mini-sel', 'aria-label': 'platform' });
    Object.entries(PLATFORMS).forEach(([k, p]) => plat.append(htmlEl('option', { value: k }, T(p.label))));
    plat.addEventListener('change', () => { B.platform = plat.value; B.fault = null; B.playing = false; fillFaults(); reset(); syncPlay(); });
    faultSel = htmlEl('select', { class: 'mini-sel', 'aria-label': 'boot fault' });
    faultSel.addEventListener('change', () => { B.fault = faultSel.value || null; if (B.fault) CF.log(tr('Boot fault armed: ', '已設定開機故障：') + faultSel.options[faultSel.selectedIndex].text, 'warn'); });
    playBtn = htmlEl('button', { type: 'button', class: 'btn', onclick: () => { if (B.idx >= stages().length - 1 || B.blocked) reset(); B.playing = !B.playing; syncPlay(); } });
    tools.append(plat,
      htmlEl('label', { class: 'check' }, tr('Inject fault ', '注入故障 ')), faultSel, playBtn,
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { B.playing = false; syncPlay(); advance(); } }, tr('Step', '單步')),
      htmlEl('button', { type: 'button', class: 'btn ghost', onclick: () => { B.playing = false; syncPlay(); reset(); } }, tr('Reset', '重置')));
    head.append(tools);
    root.append(head);
    chipsEl = htmlEl('div', { class: 'boot-chips' });
    const body = htmlEl('div', { class: 'boot-body' });
    cardEl = htmlEl('div', { class: 'boot-card' });
    const conWrap = htmlEl('div', { class: 'boot-con-wrap' });
    conWrap.append(htmlEl('span', { class: 'fixes-label' }, tr('Console / POST codes (follows the OS toggle)', 'Console / POST code（跟隨 OS 切換）')));
    conEl = htmlEl('div', { class: 'boot-console', role: 'log' });
    conWrap.append(conEl);
    body.append(cardEl, conWrap);
    root.append(chipsEl, body);
    fillFaults();
    return true;
  }
  function fillFaults() {
    faultSel.replaceChildren(htmlEl('option', { value: '' }, tr('— none —', '— 無 —')));
    PLATFORMS[B.platform].faults.forEach((f) => faultSel.append(htmlEl('option', { value: f.id }, T(f.label))));
  }

  function init() {
    if (!build()) return;
    reset(); syncPlay();
    CF.on('frame', (dt) => {
      if (!B.playing) return;
      B.t += dt;
      if (B.t > 1.1) { B.t = 0; advance(); }
    });
    CF.on('os', () => renderCard());
    const q = new URLSearchParams(location.search);
    if (q.get('boot')) {
      const [p, f] = q.get('boot').split(':');
      if (PLATFORMS[p]) { B.platform = p; root.querySelector('select').value = p; fillFaults(); reset(); }
      if (f) { B.fault = f; faultSel.value = f; }
      if (q.get('settle')) { for (let i = 0; i < 20 && !B.blocked && B.idx < stages().length - 1; i++) advance(); }
      else { B.playing = true; syncPlay(); }
    }
  }

  CF.bootFlow = { B, PLATFORMS, advance, reset };
  CF.ready(init);
})();
