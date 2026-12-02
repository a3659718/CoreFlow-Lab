/* =====================================================================
 * CoreFlow Lab: deep-dive interview drills ("why? / what if?")
 * ---------------------------------------------------------------------
 * Each drill is a senior interviewer digging five levels into one topic:
 *   { id, px?, part?, title, why, layers: [{ q, a, key, trap }] × 5, wrap }
 * All text is [en, zh]. px/part link the drill to a part in the product
 * teardown (and the part's panel links back here). Rendered by
 * interviewBank.js under the "drill" category.
 * ===================================================================== */
(() => {
  'use strict';
  const CF = window.CoreFlow;
  if (!CF) return;
  CF.drills = [
   {
    "id": "vrm-near",
    "px": "power",
    "part": "vrm",
    "title": [
     "Why is the VRM placed right next to the GPU?",
     "為什麼 VRM 要放在 GPU 旁邊，越近越好？"
    ],
    "why": [
     "Whether you can connect very low voltage and very high current to resistive loss, IR drop and loop inductance, and reason about how power delivery architecture scales.",
     "看你能不能把「超低電壓、超大電流」連到 I²R 損耗、IR drop 與迴路電感，並推導供電架構怎麼往下一代擴展。"
    ],
    "wrap": [
     "The VRM sits next to the GPU because about 1 kW at 0.8 V is over 1200 A, so every 0.1 mΩ costs about 0.1 V and 150 W, and every nanohenry turns a 500 A/µs step into hundreds of millivolts. Bringing 48 V closer cuts current to about 21 A, but the 60:1 conversion still has to happen, either as two stages at about 88 percent overall or as a single transformer or switched-capacitor stage at about 90 percent or more. Vertical delivery under the package removes the lateral path, and integrated regulators act as a fast last stage. The trend is higher voltage deeper in, fewer stages, and chip, package, board and cooling designed together.",
     "VRM 要貼著 GPU，是因為 1 kW、0.8 V 就是 1200 A 以上，每 0.1 mΩ 就吃掉約 0.1 V 和 150 W，每 1 nH 會把 500 A/µs 的跳變變成幾百 mV 的暫態。把 48 V 拉近可以讓電流降到約 21 A，但 60:1 的轉換還是得做，可能是兩級、總效率約 88%，或用變壓器或交換電容的單級、約 90% 以上。垂直供電放在封裝底下可以拿掉橫向路徑，整合式穩壓器負責最後的快速微調。趨勢就是高壓更深入、級數更少，晶片、封裝、板子和散熱一起設計。"
    ],
    "layers": [
     {
      "q": [
       "Why is the VRM placed right next to the GPU?",
       "為什麼 VRM 要放在 GPU 旁邊，越近越好？"
      ],
      "a": [
       "A modern AI GPU draws on the order of 1 kW at a core voltage near 0.8 V, which is over 1000 A. At that current every tenth of a milliohm of copper between the regulator and the die costs about 0.1 V of droop and about 100 W of heat, and every nanohenry of loop inductance turns fast load steps into voltage spikes. So the final conversion stage is placed as physically close to the package as possible, usually ringing the GPU on the board.",
       "現在的 AI GPU 功耗約 1 kW、核心電壓約 0.8 V，電流超過 1000 A。這種電流下，VRM 到晶片之間每多 0.1 mΩ 的銅，就多約 0.1 V 壓降和約 100 W 發熱；每多 1 nH 迴路電感，負載快速變化時就變成電壓尖峰。所以最後一級降壓一定要貼著封裝放，通常是一圈圍在 GPU 四周。"
      ],
      "key": [
       "Low voltage times high current means the last centimeters of copper dominate loss and droop.",
       "低電壓大電流，最後幾公分的銅就主宰損耗和壓降。"
      ],
      "trap": [
       "Saying it is just to save board space or for neatness misses the physics of current and inductance.",
       "只說「省空間、走線比較整齊」，完全沒講到電流和電感的物理，會被扣分。"
      ]
     },
     {
      "q": [
       "OK, why does the distance matter so much? Isn't copper a good conductor?",
       "好，為什麼距離影響這麼大？銅不是導電很好嗎？"
      ],
      "a": [
       "Copper is good, but the current is enormous: 1 kW / 0.8 V = 1250 A, and loss scales with I squared. Through just 1 mΩ, I²R = 1250² × 0.001 ≈ 1.56 kW, more than the GPU itself, and the IR drop would be 1.25 V, larger than the rail. To keep drop to a few percent of 0.8 V (about 25 mV) the whole path must be roughly 20 µΩ, which is only achievable over millimeters with many parallel planes and vias. The second problem is inductance: V = L·di/dt, so 1 nH with a 500 A/µs step gives 0.5 V of transient, which is why the high-frequency path must be tiny.",
       "銅確實很好，但電流太大了：1 kW / 0.8 V = 1250 A，損耗跟 I 平方成正比。就算只有 1 mΩ，I²R = 1250² × 0.001 ≈ 1.56 kW，比 GPU 本身還耗電，IR drop 也有 1.25 V，比電壓本身還大。要把壓降壓在 0.8 V 的幾個百分比（約 25 mV）內，整條路徑大約只能有 20 µΩ，只有在幾毫米距離、多層電源平面加大量 via 並聯才做得到。第二個問題是電感：V = L·di/dt，1 nH 遇到 500 A/µs 的負載跳變就有 0.5 V 的暫態，所以高頻迴路一定要非常短。"
      ],
      "key": [
       "State I²R and L·di/dt with numbers: milliohms and nanohenries are fatal at kiloamps.",
       "用數字講出 I²R 和 L·di/dt：在千安培等級，mΩ 和 nH 都是致命的。"
      ],
      "trap": [
       "Only mentioning DC resistance and forgetting that transient droop from inductance is usually the harder limit.",
       "只講直流電阻、忘了電感造成的暫態壓降，其實那通常才是更難的限制。"
      ]
     },
     {
      "q": [
       "Then what if we feed 48 V straight to the package and skip the board-level VRM?",
       "那如果直接把 48 V 送進封裝，不要板上的 VRM 呢？"
      ],
      "a": [
       "The premise is only partly right: you can bring 48 V close to the package, but you cannot put 48 V on 0.8 V transistors, so a conversion still has to happen somewhere. Bringing the high voltage closer cuts the distribution current, about 1 kW / 48 V ≈ 21 A, and loss through 1 mΩ drops to 21² × 0.001 ≈ 0.44 W. The hard part is the 60:1 ratio: a single buck at 48 V to 0.8 V would run at a duty cycle under 2 percent, with poor efficiency and switch stress. So industry uses either two stages (48 V to about 12 or 6 V with an intermediate bus converter, then a multiphase buck) or single-stage topologies with transformers or switched capacitors, such as current-multiplier modules placed under or beside the package.",
       "這個前提只對一半：48 V 可以送到封裝附近，但不可能直接加在 0.8 V 的電晶體上，總要有一級轉換。把高壓拉近確實能大幅降低配電電流，約 1 kW / 48 V ≈ 21 A，經過 1 mΩ 的損耗只剩 21² × 0.001 ≈ 0.44 W。難點在 60:1 的轉換比：單級 buck 從 48 V 降到 0.8 V，duty cycle 不到 2%，效率差、開關應力大。所以業界不是用兩級（IBC 先把 48 V 降到約 12 V 或 6 V，再接多相 buck），就是用變壓器或交換電容式的單級拓樸，例如放在封裝正下方或旁邊的電流倍增模組。"
      ],
      "key": [
       "48 V close to the load is good, but the 60:1 conversion still must exist and is the real design problem.",
       "48 V 越靠近負載越好，但 60:1 的轉換躲不掉，那才是真正的設計難題。"
      ],
      "trap": [
       "Claiming the chip can run directly from 48 V shows no understanding of transistor voltage limits.",
       "說晶片可以直接吃 48 V，代表不懂電晶體的耐壓限制。"
      ]
     },
     {
      "q": [
       "Put a number on it: two-stage versus single-stage efficiency at 1 kW.",
       "給個數字：1 kW 下兩級和單級的效率差多少？"
      ],
      "a": [
       "A good intermediate bus converter is about 97 to 98 percent and a 12 V to 0.8 V multiphase buck about 90 percent, so two stage ≈ 0.975 × 0.90 ≈ 88 percent, roughly 140 W lost per 1 kW of GPU. A well-designed single-stage or transformer-based 48 V to load stage might reach about 90 to 92 percent end to end, saving perhaps 20 to 40 W per GPU. Across a 72-GPU rack that is about 1.5 to 3 kW, which also shows up as cooling load. Vertical power delivery, with the regulator directly under the package, additionally removes the lateral path, which can cut PDN loss from tens of watts to a few watts.",
       "好的 IBC 效率約 97% 到 98%，12 V 轉 0.8 V 的多相 buck 約 90%，兩級合起來 ≈ 0.975 × 0.90 ≈ 88%，每 1 kW GPU 大約損失 140 W。設計良好的單級或變壓器式 48 V 直降方案，端到端大約 90% 到 92%，每顆 GPU 省約 20 到 40 W。一個 72 顆 GPU 的機櫃就是約 1.5 到 3 kW，而且這些都還要再花散熱去帶走。垂直供電把 VR 直接放在封裝正下方，再把橫向路徑拿掉，PDN 損耗可以從幾十瓦降到幾瓦。"
      ],
      "key": [
       "Multiply stage efficiencies and scale the saving to rack level including cooling.",
       "效率要逐級相乘，再把省下的瓦數放大到整櫃並算進散熱。"
      ],
      "trap": [
       "Quoting a single efficiency number without counting both stages or the system impact.",
       "只報一個效率數字，沒算兩級串聯，也沒講對系統的影響。"
      ]
     },
     {
      "q": [
       "Where does this break, and where is the industry heading?",
       "這做法的極限在哪？業界接下來往哪走？"
      ],
      "a": [
       "Putting regulators under the package fights for the same area as signals, memory and the cooling path, and the regulators themselves become heat sources that must be cooled, often by the same cold plate. Integrated voltage regulators on the package or die (Intel's FIVR is an early example) give nanosecond response and per-domain control, but their inductors are small and efficiency is lower, so they are a last fine stage, not a replacement. The direction is higher distribution voltage farther in (48 to 54 V in the rack, 800 V DC at the facility), fewer conversion stages, vertical and backside power delivery, and co-design of chip, package, board and cooling instead of treating the VRM as a board-level afterthought.",
       "把 VR 塞到封裝底下，會跟訊號、記憶體、散熱路徑搶同一塊面積，而且 VR 本身就是熱源，常常得跟晶片共用 cold plate 散熱。封裝或晶片內的整合式穩壓器（例如 Intel 早期的 FIVR）反應速度到 ns 級、可以分區調壓，但電感很小、效率較低，所以它是最後一級微調，不是取代。整體方向是：高壓配電一路推得更深（機櫃 48 到 54 V、機房 800 V DC）、減少轉換級數、垂直與背面供電，以及晶片、封裝、主機板、散熱一起協同設計，不再把 VRM 當成板子上的附屬品。"
      ],
      "key": [
       "Frame power delivery as a chip-package-board-cooling co-design problem with fewer stages and higher voltage deeper in.",
       "把供電看成晶片、封裝、板子、散熱的協同設計，高壓更深入、級數更少。"
      ],
      "trap": [
       "Saying integrated regulators will simply replace board VRMs ignores their efficiency and inductor limits.",
       "說整合式穩壓器會直接取代板上 VRM，忽略了它的效率與電感限制。"
      ]
     }
    ]
   },
   {
    "id": "rack-54v",
    "px": "power",
    "part": "busbar",
    "title": [
     "Why do AI racks distribute about 54 V DC on a busbar instead of 12 V?",
     "為什麼 AI 機櫃用約 54 V DC 的 busbar 配電，而不是 12 V？"
    ],
    "why": [
     "Whether you can scale I²R loss and copper mass with rack power and see why the voltage keeps climbing toward HVDC.",
     "看你能不能把 I²R 損耗和用銅量隨機櫃功率放大來算，並理解電壓為什麼一路往 HVDC 走。"
    ],
    "wrap": [
     "Power is fixed, so current falls with voltage and loss with current squared: a 120 kW rack at 12 V is about 10,000 A and 10 kW lost in 0.1 mΩ, while 54 V is about 2,200 A and under 500 W, about 20 times better, and still below the roughly 60 V touch-safe limit. As racks head toward a megawatt even 54 V needs about 18,500 A, so the industry is moving to 800 V or ±400 V DC with conversion to about 50 V near the trays, removing stages and gaining a few percent. The catch is safety: DC arcs do not self-extinguish, so breakers, connectors and service procedures set the pace.",
     "功率固定時，電流跟電壓成反比、損耗跟電流平方成正比：120 kW 機櫃用 12 V 約 10,000 A，在 0.1 mΩ 上損耗 10 kW；用 54 V 約 2,200 A、損耗不到 500 W，好約 20 倍，而且還在約 60 V 的安全範圍內。機櫃往 MW 級走時，54 V 也要約 18,500 A，所以業界轉向 800 V 或 ±400 V DC，在運算板附近再降到約 50 V，減少轉換級數、多拿回幾個百分點。代價是安全：直流電弧不會自熄，斷路器、連接器和維運流程決定了導入速度。"
    ],
    "layers": [
     {
      "q": [
       "Why do AI racks distribute about 54 V DC on a busbar instead of 12 V?",
       "為什麼 AI 機櫃用約 54 V DC 的 busbar 配電，而不是 12 V？"
      ],
      "a": [
       "For the same power, current scales inversely with voltage and resistive loss with current squared. A rack in the 120 to 140 kW class at 12 V would need about 10,000 A, while at 54 V it needs about 2,200 A, so loss in the same busbar falls by (54/12)² ≈ 20 times. 48 to 54 V also stays under the roughly 60 V DC safety extra-low-voltage threshold, so it remains relatively touch-safe, and it matches a battery-friendly voltage for in-rack backup.",
       "同樣功率下，電流跟電壓成反比，損耗跟電流平方成正比。一個 120 到 140 kW 等級的機櫃，用 12 V 要約 10,000 A，用 54 V 只要約 2,200 A，同一條 busbar 的損耗降到 (54/12)² ≈ 1/20。48 到 54 V 也還在約 60 V DC 的安全特低電壓（SELV）範圍內，相對安全可觸碰，而且剛好適合搭配機櫃內的電池備援。"
      ],
      "key": [
       "Loss scales as I², so 4.5 times the voltage gives about 20 times less loss, while staying below about 60 V.",
       "損耗跟 I² 成正比，電壓提高 4.5 倍損耗降約 20 倍，而且還在約 60 V 以下。"
      ],
      "trap": [
       "Saying higher voltage is just more efficient without quantifying current or loss.",
       "只說「電壓高比較有效率」，沒有算電流和損耗。"
      ]
     },
     {
      "q": [
       "Put numbers on the busbar loss and copper.",
       "把 busbar 損耗和用銅量算給我看。"
      ],
      "a": [
       "Take a busbar plus connector path of about 0.1 mΩ. At 12 V: 10,000² × 0.0001 = 10 kW lost, about 8 percent of the rack, plus 1 V of drop on a 12 V rail. At 54 V: 2,222² × 0.0001 ≈ 490 W, under 0.5 percent, with 0.22 V of drop. To bring the 12 V case down to the same loss you would need about 20 times the copper cross-section, meaning very heavy bars and connectors that cannot fit in the rack.",
       "假設 busbar 加連接器的路徑約 0.1 mΩ。12 V 時：10,000² × 0.0001 = 10 kW，約占整櫃 8%，12 V 上還有 1 V 壓降。54 V 時：2,222² × 0.0001 ≈ 490 W，不到 0.5%，壓降 0.22 V。要讓 12 V 的損耗降到一樣，銅的截面積要大約 20 倍，busbar 和連接器會重到機櫃裝不下。"
      ],
      "key": [
       "Same resistance, 20 times less loss, or equivalently 20 times less copper for the same loss.",
       "同電阻下損耗少 20 倍，等於同損耗下用銅少 20 倍。"
      ],
      "trap": [
       "Forgetting connector and contact resistance, which often dominate over the bar itself.",
       "忘了連接器和接觸電阻，實際上它們常常比 busbar 本身還大。"
      ]
     },
     {
      "q": [
       "Then why stop at 54 V? Why not 400 or 800 V DC into the rack?",
       "那為什麼停在 54 V？為什麼不直接 400 或 800 V DC 進機櫃？"
      ],
      "a": [
       "That is exactly where the industry is going as racks head toward hundreds of kilowatts and eventually around 1 MW. At 1 MW and 54 V you need about 18,500 A, which is impractical in copper, while at 800 V it is about 1,250 A. NVIDIA has publicly described an 800 V DC architecture for future racks, and OCP work such as Mt Diablo uses around ±400 V DC with a separate power sidecar. The rack then carries HVDC and converts to about 50 V or lower close to the compute trays, removing several AC to DC stages at the facility.",
       "這正是業界的方向，因為機櫃正往數百 kW、甚至約 1 MW 前進。1 MW 用 54 V 要約 18,500 A，銅根本做不出來；用 800 V 只要約 1,250 A。NVIDIA 已公開提出未來機櫃的 800 V DC 架構，OCP 的 Mt Diablo 等專案也採約 ±400 V DC 加獨立的電源側櫃。機櫃內走 HVDC，靠近運算板才降到約 50 V 或更低，同時省掉機房端好幾級 AC/DC 轉換。"
      ],
      "key": [
       "Voltage rises with rack power; 800 V DC is the public direction for the next generation.",
       "電壓跟著機櫃功率往上走，800 V DC 是下一代公開的方向。"
      ],
      "trap": [
       "Saying 54 V is the end state ignores the roadmap toward megawatt racks.",
       "說 54 V 就是終點，忽略了往 MW 級機櫃發展的路線圖。"
      ]
     },
     {
      "q": [
       "Quantify the conversion chain: AC today versus 800 V DC.",
       "量化一下轉換鏈：現在的 AC 和 800 V DC 差在哪？"
      ],
      "a": [
       "A typical chain is utility AC, transformer, UPS (often double conversion), PDU, rack power shelf AC to 54 V DC, then 54 V to 12 V or lower on the tray, then the VRM. With stages around 98, 96, 97.5, 97.5 and 90 percent, the product is roughly 80 percent. An 800 V DC chain with a solid-state transformer or rectifier at the facility, then 800 V to about 50 V near the load, can remove one or two stages and gain a few percent. On a 100 MW site, 3 percent is about 3 MW, which is both energy cost and cooling capacity that can go to GPUs.",
       "典型路徑是：市電 AC、變壓器、UPS（常是雙轉換）、PDU、機櫃電源架 AC 轉 54 V DC、板上 54 V 轉 12 V 或更低、最後 VRM。各級大約 98%、96%、97.5%、97.5%、90%，相乘約 80%。800 V DC 在機房端用固態變壓器或整流器，再在靠近負載處從 800 V 轉到約 50 V，可以省掉一到兩級、多拿回幾個百分點。對 100 MW 的資料中心，3% 就是約 3 MW，既是電費也是可以拿去放 GPU 的散熱容量。"
      ],
      "key": [
       "Multiply stage efficiencies and translate a few percent into megawatts at site scale.",
       "各級效率相乘，再把幾個百分點換算成整個園區的 MW。"
      ],
      "trap": [
       "Treating each stage as 99 percent and concluding conversion count does not matter.",
       "把每級都當 99%，就得出級數不重要的錯誤結論。"
      ]
     },
     {
      "q": [
       "What breaks when you go to 800 V DC?",
       "改用 800 V DC 會遇到什麼問題？"
      ],
      "a": [
       "Safety is the big one: 800 V DC is far above touch-safe limits, so you need interlocks, shrouded connectors, insulation monitoring, trained technicians and new procedures for hot-swapping trays. DC has no zero crossing, so arcs do not self-extinguish, which makes breakers and hot-plug connectors harder and arc flash energy higher; solid-state breakers help but are still maturing. There are also gaps in standards, supply chain and code acceptance, plus creepage and clearance that cost space. The senior view is that the voltage step is forced by physics, but adoption is paced by safety ecosystem and serviceability, not by efficiency alone.",
       "最大的問題是安全：800 V DC 遠超安全可觸碰範圍，需要互鎖、遮蔽式連接器、絕緣監測、受過訓練的技術人員，以及熱插拔運算板的新流程。直流沒有過零點，電弧不會自己熄滅，所以斷路器和熱插拔連接器更難做，電弧閃絡能量也更高；固態斷路器有幫助但還在成熟中。另外還有標準、供應鏈、法規認可的缺口，以及爬電距離和電氣間隙會吃空間。資深的觀點是：升壓是物理逼出來的，但導入速度取決於安全生態和可維護性，不只是效率。"
      ],
      "key": [
       "DC arcs do not self-extinguish; safety and serviceability set the pace of HVDC adoption.",
       "直流電弧不會自熄，HVDC 的導入速度由安全與可維護性決定。"
      ],
      "trap": [
       "Ignoring arc and touch safety and treating 800 V as a pure efficiency win.",
       "忽略電弧和觸電安全，把 800 V 當成單純的效率提升。"
      ]
     }
    ]
   },
   {
    "id": "bbu",
    "px": "power",
    "part": "bbu",
    "title": [
     "There is already a facility UPS. Why put battery backup units inside the rack?",
     "機房已經有 UPS 了，為什麼機櫃裡還要放 BBU（電池備援單元）？"
    ],
    "why": [
     "Whether you understand the time scales of power events, where conversion loss hides, and the reliability and safety trade-offs of distributed energy storage.",
     "看你懂不懂電力事件的時間尺度、轉換損耗藏在哪裡，以及分散式儲能的可靠度與安全取捨。"
    ],
    "wrap": [
     "In-rack BBUs often replace, not supplement, the central UPS. They only need to bridge about 10 to 60 seconds until generators take over, and floating on the 54 V DC bus avoids the 3 to 6 percent loss a double-conversion UPS pays all the time, about 400 kW on a 10 MW hall. A 120 kW rack needs about 3 kWh for 90 seconds, so roughly 5 kWh installed with derating, a high C-rate design. The same storage idea, using capacitors for fast swings, helps smooth synchronous training power swings. The costs are thermal runaway risk, heat-driven aging and maintaining thousands of battery units.",
     "機櫃內 BBU 很多時候是取代、而不是補充集中式 UPS。它只要撐約 10 到 60 秒等發電機接手，而且掛在 54 V DC 匯流排上，就能省掉雙轉換 UPS 隨時都在付的 3% 到 6% 損耗，10 MW 機房約 400 kW。120 kW 機櫃撐 90 秒約需 3 kWh，考慮降額大約裝 5 kWh，是高放電率的設計。同樣的儲能概念，用電容處理快速擺盪，也能平滑同步訓練的功率波動。代價是熱失控風險、高溫老化，以及數千個電池單元的維護。"
    ],
    "layers": [
     {
      "q": [
       "There is already a facility UPS. Why put battery backup units inside the rack?",
       "機房已經有 UPS 了，為什麼機櫃裡還要放 BBU（電池備援單元）？"
      ],
      "a": [
       "The premise is partly off: many hyperscale designs put batteries in the rack instead of a large central UPS, not in addition to it. The battery only needs to bridge from a utility dropout until generators start and stabilize, which is on the order of 10 to 60 seconds, and in-rack BBUs on the 48 to 54 V DC bus do that without the double-conversion loss of a central UPS. They also scale with the racks, fail independently, and sit electrically closest to the load.",
       "這個前提有點偏：很多超大規模資料中心是用機櫃內電池「取代」大型集中式 UPS，而不是兩者都放。電池只需要撐過市電中斷到發電機啟動穩定的時間，大約 10 到 60 秒；放在 48 到 54 V DC 匯流排上的 BBU 就能做到，又沒有集中式 UPS 雙轉換的損耗。它還能隨機櫃數量擴充、故障互相獨立，而且在電氣上離負載最近。"
      ],
      "key": [
       "In-rack batteries usually replace the central UPS and avoid double-conversion loss.",
       "機櫃內電池通常是取代集中式 UPS，並省掉雙轉換損耗。"
      ],
      "trap": [
       "Assuming both always exist and saying BBU is just extra redundancy.",
       "以為兩者一定並存，只說 BBU 是多一層備援。"
      ]
     },
     {
      "q": [
       "Why is a central double-conversion UPS so costly in efficiency?",
       "為什麼集中式雙轉換 UPS 的效率代價這麼大？"
      ],
      "a": [
       "A double-conversion UPS rectifies AC to DC and inverts back to AC all the time, typically about 94 to 97 percent efficient, so 3 to 6 percent of all IT power is lost even when the grid is perfect. With a DC bus in the rack, the battery floats on the bus behind the power shelf rectifier, and there is no extra conversion in the normal path. On a 10 MW hall, 4 percent is 400 kW continuously, about 3.5 GWh per year plus the cooling to remove it. Eco-mode UPS reduces this, but at the cost of a short transfer time.",
       "雙轉換 UPS 隨時都在做 AC 轉 DC 再轉回 AC，效率通常約 94% 到 97%，所以就算市電完全正常，也有 3% 到 6% 的 IT 功率被吃掉。機櫃內 DC 匯流排的做法，電池直接掛在電源架整流器後面的匯流排上浮充，正常路徑沒有多一級轉換。以 10 MW 機房來說，4% 就是持續 400 kW，一年約 3.5 GWh，還要再加上把熱帶走的散熱。ECO 模式 UPS 可以降低損耗，但代價是有短暫的切換時間。"
      ],
      "key": [
       "The central UPS pays its loss 100 percent of the time to protect against rare events.",
       "集中式 UPS 為了罕見事件，卻是 100% 時間都在付損耗。"
      ],
      "trap": [
       "Saying UPS loss is negligible without quantifying it at facility scale.",
       "說 UPS 損耗可以忽略，卻沒有用機房規模去算。"
      ]
     },
     {
      "q": [
       "Size it. How much battery does a 120 kW rack need?",
       "算一下，一個 120 kW 機櫃要多大的電池？"
      ],
      "a": [
       "If the hold-up target is about 90 seconds at full load: 120 kW × 90 s = 10.8 MJ ≈ 3 kWh. With Li-ion packs around 100 to 150 Wh/kg at module level and derating for aging, end-of-life and high discharge rate, plan on maybe 5 kWh installed, roughly 40 to 60 kg spread across several BBU shelves. The discharge rate is high, about 120 kW from 5 kWh is a 24C-equivalent short burst, so cells are chosen for power rather than energy density. If you only need to ride through sub-second dips, supercapacitors or small capacitor banks are much smaller.",
       "假設要在滿載下撐約 90 秒：120 kW × 90 s = 10.8 MJ ≈ 3 kWh。Li-ion 模組約 100 到 150 Wh/kg，再考慮老化、壽命末期和高放電率的降額，安裝量大概要約 5 kWh，約 40 到 60 kg，分散在幾個 BBU 層架裡。放電率很高，5 kWh 輸出 120 kW 相當於 24C 的短時間放電，所以電芯是挑功率型而不是能量密度型。如果只需要撐過次秒級的電壓驟降，用超級電容或小型電容組就小得多。"
      ],
      "key": [
       "Energy is small (a few kWh) but power is huge, so it is a high-C-rate design problem.",
       "需要的能量不大（幾 kWh），但功率很大，是高放電率的設計問題。"
      ],
      "trap": [
       "Sizing by energy alone and ignoring C-rate, derating and end-of-life capacity.",
       "只用能量算，忽略放電率、降額和壽命末期的容量。"
      ]
     },
     {
      "q": [
       "What if we also use those batteries to smooth the power swings of synchronous training?",
       "那如果拿這些電池順便平滑同步訓練造成的功率擺盪呢？"
      ],
      "a": [
       "That is a real and growing use. In large synchronous training, thousands of GPUs move between compute and communication phases together, so facility load can swing by a large fraction of its peak at sub-second to second time scales, which stresses generators, transformers and the grid. Storage near the load can absorb and supply those swings, and some recent rack power shelves add capacitor-based energy storage for exactly this; software power floors and staggering help too. But cycling a battery many times per minute ages it quickly, so batteries are better for seconds-to-minutes events and capacitors for fast, frequent ones.",
       "這是真實而且越來越重要的用途。大型同步訓練中，數千顆 GPU 會一起在運算和通訊階段之間切換，機房負載可能在次秒到秒級時間內擺盪峰值的一大部分，對發電機、變壓器和電網都是壓力。靠近負載的儲能可以吸收和補償這些擺盪，有些新一代機櫃電源架就為此加了電容式儲能；軟體的功率下限和錯開執行也有幫助。但電池每分鐘反覆充放會很快老化，所以電池適合秒到分鐘級事件，快速頻繁的擺盪交給電容。"
      ],
      "key": [
       "Match storage technology to time scale: capacitors for fast swings, batteries for ride-through.",
       "依時間尺度選儲能：快速擺盪用電容，斷電撐場用電池。"
      ],
      "trap": [
       "Proposing batteries for continuous fast cycling without considering cycle life.",
       "提議用電池做持續快速充放，卻沒考慮循環壽命。"
      ]
     },
     {
      "q": [
       "What are the failure modes and trade-offs of putting lithium batteries in every rack?",
       "每個機櫃都放鋰電池，有哪些失效模式和取捨？"
      ],
      "a": [
       "Thermal runaway is the headline risk, and spreading batteries across thousands of racks means fire codes, cell chemistry choice (LFP is safer than NMC), cell-level monitoring and isolation all matter. Batteries age faster when hot, and a high-density rack is a warm place, so placement and airflow or cooling for the BBU shelves matter. You also need a battery management system, periodic capacity tests and replacement every few years, which adds operational work across many units. The system view is a trade between efficiency and modular fault isolation versus fleet maintenance and fire risk, and many operators now combine short in-rack storage with generators and grid-interactive controls.",
       "熱失控是最主要的風險，電池分散在數千個機櫃裡，消防法規、電芯化學選擇（LFP 比 NMC 安全）、電芯級監控與隔離都很關鍵。電池在高溫下老化更快，而高密度機櫃本身就很熱，所以 BBU 的擺放位置和氣流或散熱都要設計。還需要 BMS、定期容量測試、每幾年更換，數量一多維運負擔就大。系統觀點是：用效率與模組化故障隔離，去換大量設備的維護成本與火災風險；很多業者現在把機櫃內短時儲能、發電機和電網互動控制組合使用。"
      ],
      "key": [
       "Name thermal runaway, temperature-driven aging and fleet maintenance as the price of distributed storage.",
       "要講出熱失控、高溫加速老化和大量設備維護，是分散式儲能的代價。"
      ],
      "trap": [
       "Only praising efficiency and never mentioning fire risk or battery replacement.",
       "只講效率好，完全沒提火災風險和電池更換。"
      ]
     }
    ]
   },
   {
    "id": "decap",
    "px": "power",
    "part": "caps",
    "title": [
     "The GPU's current jumps by hundreds of amps in microseconds. What keeps the core voltage from collapsing?",
     "GPU 電流可以在幾微秒內跳幾百安培，是什麼讓核心電壓不會垮掉？"
    ],
    "why": [
     "Whether you see the PDN as a frequency-domain impedance problem solved by a hierarchy of storage, plus control and software, all the way up to the grid.",
     "看你能不能把 PDN 當成頻域阻抗問題，用分層儲能加上控制與軟體來解，而且一路想到電網。"
    ],
    "wrap": [
     "The VRM loop is too slow for the first microsecond, so a capacitor hierarchy holds the rail: on-die for nanoseconds, package, board MLCCs, then bulk and the VRM. The goal is a target impedance, ΔV over ΔI, about 24 mV / 500 A ≈ 48 µΩ from DC to hundreds of megahertz. The math shows passive capacitance alone cannot hold a full nanosecond step, which would need about 200 µF on die, so load-line, droop detectors with clock stretching and di/dt ramp limits share the job. The same problem reappears at grid scale, where synchronous training swings tens of megawatts and needs power floors and energy storage.",
     "VRM 迴路對前面一微秒太慢，所以靠分層電容撐住電壓：晶片內負責 ns 級，接著是封裝、板上 MLCC，再來是大電容和 VRM。目標是阻抗 ΔV / ΔI，約 24 mV / 500 A ≈ 48 µΩ，從 DC 到數百 MHz 都要守住。算一下就知道，光靠被動電容撐不住 ns 級的完整跳變，晶片內要約 200 µF，所以要靠 load-line、壓降偵測加 clock stretching、di/dt 斜率限制一起分擔。同樣的問題在電網尺度再出現一次：同步訓練會擺盪數十 MW，需要功率下限和儲能來處理。"
    ],
    "layers": [
     {
      "q": [
       "The GPU's current jumps by hundreds of amps in microseconds. What keeps the core voltage from collapsing?",
       "GPU 電流可以在幾微秒內跳幾百安培，是什麼讓核心電壓不會垮掉？"
      ],
      "a": [
       "A hierarchy of local energy storage, because the VRM control loop is far too slow for the first microsecond. On-die capacitance covers nanoseconds, package capacitors tens of nanoseconds, board MLCCs around the GPU up to microseconds, and bulk capacitors plus the VRM itself take over beyond that. Each level handles a frequency band, and together they keep the PDN impedance below a target across the whole range. In fact the steps can be even faster than microseconds, which is why the on-die and package levels matter.",
       "靠一層一層的就近儲能，因為 VRM 的控制迴路對最前面那一微秒來說太慢了。晶片內電容負責 ns 級，封裝電容負責幾十 ns，GPU 周圍板上的 MLCC 負責到 µs 級，再往後由大容量電容和 VRM 本身接手。每一層負責一段頻帶，合起來讓 PDN 阻抗在整個頻率範圍都低於目標值。實際上負載跳變甚至比微秒還快，所以晶片內和封裝這兩層特別重要。"
      ],
      "key": [
       "Decoupling is a frequency hierarchy: die, package, board, bulk, then the VRM loop.",
       "去耦是依頻率分層的：晶片、封裝、板子、大電容，最後才是 VRM 迴路。"
      ],
      "trap": [
       "Saying just add a big capacitor ignores that big capacitors have too much inductance to help at high frequency.",
       "只說「加一顆大電容」，忽略大電容的寄生電感太大，高頻根本幫不上忙。"
      ]
     },
     {
      "q": [
       "OK, what is the target impedance and how do you get it?",
       "好，目標阻抗是多少？怎麼算出來？"
      ],
      "a": [
       "Z_target = allowed ripple / transient current. With a 0.8 V rail and 3 percent tolerance, ΔV = 24 mV; for a 500 A step, Z = 0.024 / 500 ≈ 48 µΩ. That impedance has to hold from DC up to hundreds of megahertz. Each capacitor is only capacitive below its self-resonant frequency, and above it its ESL dominates, so you parallel many small, low-inductance parts and place them close to the load, and mind anti-resonance peaks between levels.",
       "Z_target = 容許漣波 / 暫態電流。0.8 V、容許 3%，ΔV = 24 mV；500 A 的跳變時，Z = 0.024 / 500 ≈ 48 µΩ。這個阻抗要從 DC 一路維持到數百 MHz。每顆電容只有在自振頻率以下才是電容性，超過之後 ESL 主導，所以要大量並聯小顆、低電感的元件並且貼近負載，還要注意各層之間的反共振峰。"
      ],
      "key": [
       "Compute Z_target = ΔV / ΔI and point out it must hold across a wide frequency range.",
       "算出 Z_target = ΔV / ΔI，並指出要在很寬的頻率範圍內都成立。"
      ],
      "trap": [
       "Giving a single capacitance value instead of an impedance versus frequency target.",
       "只給一個電容值，而不是阻抗對頻率的目標曲線。"
      ]
     },
     {
      "q": [
       "Put a number on the on-die part. How much charge is needed in the first few nanoseconds?",
       "算一下晶片內那層：前幾 ns 需要多少電荷？"
      ],
      "a": [
       "If 500 A must be supplied for about 10 ns before package capacitors respond, Q = I·t = 500 × 10e-9 = 5 µC. Holding droop within 24 mV needs C = Q / ΔV = 5e-6 / 0.024 ≈ 200 µF, far more than on-die capacitance can provide, which is usually in the range of hundreds of nanofarads to a few microfarads even with deep-trench capacitors. So you cannot meet the spec by brute force; you rely on the load not truly stepping in 1 ns, on fast package capacitance, and on active techniques to slow or absorb the step.",
       "如果在封裝電容反應之前，要先撐 500 A 約 10 ns，Q = I·t = 500 × 10e-9 = 5 µC。要把壓降控制在 24 mV 內，C = Q / ΔV = 5e-6 / 0.024 ≈ 200 µF，遠超過晶片內能做的電容量，就算用深溝槽電容，通常也只有數百 nF 到幾 µF。所以不可能硬塞電容解決；要靠負載實際上不會在 1 ns 內完全跳變、封裝電容夠快，以及主動式技術去放慢或吸收跳變。"
      ],
      "key": [
       "The arithmetic shows passive decap alone cannot hold a full step, so control and software must help.",
       "算出來就知道只靠被動電容撐不住完整跳變，必須靠控制和軟體幫忙。"
      ],
      "trap": [
       "Assuming on-die capacitance is unlimited, or never checking the numbers.",
       "以為晶片內電容可以無限加，或根本沒驗算。"
      ]
     },
     {
      "q": [
       "Then what active and software techniques do you add?",
       "那要加哪些主動式和軟體手段？"
      ],
      "a": [
       "Adaptive voltage positioning, or load-line, lets voltage sit slightly high at light load and droop by design under heavy load, so the transient swing uses the whole window and the VRM is not fighting itself. On-die droop detectors trigger clock stretching or adaptive clocking within a few cycles so the logic slows down instead of failing timing. Hardware and firmware di/dt limiters ramp activity gradually, for example warming up tensor cores over microseconds instead of instantly. Fast multiphase VRM control with load-step feedforward adds phases as current rises.",
       "AVP（load-line）讓電壓在輕載時略高、重載時依設計下降，讓暫態擺幅能用到整個容許範圍，VRM 不會跟自己打架。晶片內的壓降偵測器在幾個週期內觸發 clock stretching 或自適應時脈，讓邏輯變慢而不是時序失敗。硬體與韌體的 di/dt 限制器讓運算活動逐步爬升，例如 tensor core 在幾微秒內慢慢啟動，而不是瞬間全開。多相 VRM 搭配負載跳變前饋，電流上升時快速加相。"
      ],
      "key": [
       "Load-line, droop detection with clock stretching, and di/dt ramp limits complement the capacitors.",
       "Load-line、壓降偵測搭配 clock stretching、di/dt 斜率限制，用來補電容不足。"
      ],
      "trap": [
       "Only adding more guardband voltage, which costs power on every cycle.",
       "只會加更多電壓餘裕，那每個週期都在浪費功耗。"
      ]
     },
     {
      "q": [
       "Zoom out: what does the same problem look like at cluster and grid level?",
       "拉高層次：同樣的問題在叢集和電網層級長什麼樣？"
      ],
      "a": [
       "In synchronous training, thousands of GPUs enter compute and communication phases in lockstep, so a 100 MW cluster can swing by tens of megawatts repeatedly at roughly sub-hertz to a few hertz. That can excite mechanical resonances in generators and turbines and upset grid operators, the same impedance and storage problem at a much larger scale. Mitigations include software power floors that keep GPUs busy during communication, staggered job phases, rack-level capacitor or battery storage, and facility energy storage. The senior view is that power integrity is now a stack from picoseconds on die to seconds on the grid, and each layer needs its own storage and control.",
       "同步訓練時，數千顆 GPU 齊步進入運算和通訊階段，一個 100 MW 的叢集可能以約次赫茲到幾赫茲的頻率反覆擺盪數十 MW。這可能激發發電機和渦輪機的機械共振，也讓電網調度單位頭痛，本質上就是同一個阻抗與儲能問題，只是尺度大很多。對策包括：軟體設功率下限，讓 GPU 在通訊期間也保持一定負載；錯開工作階段；機櫃層級的電容或電池儲能；以及機房級儲能。資深的看法是：電源完整性現在是一整個堆疊，從晶片上的 ps 級到電網的秒級，每一層都要有自己的儲能與控制。"
      ],
      "key": [
       "Recognize the same storage-versus-time-scale problem repeating from die to grid.",
       "看出同一個「儲能對應時間尺度」的問題，從晶片一路重複到電網。"
      ],
      "trap": [
       "Treating the GPU power problem as ending at the VRM and ignoring facility-level effects.",
       "以為 GPU 的電源問題到 VRM 就結束，忽略機房層級的影響。"
      ]
     }
    ]
   },
   {
    "id": "liquid",
    "px": "cooling",
    "part": "coldplate",
    "title": [
     "Why do AI racks need liquid cooling now, when servers were air-cooled for decades?",
     "伺服器用氣冷幾十年了，為什麼現在 AI 機櫃一定要液冷？"
    ],
    "why": [
     "Whether you can compare air and water as heat carriers quantitatively and connect chip heat flux and rack density to the limits of fans.",
     "看你能不能定量比較空氣和水的帶熱能力，並把晶片熱通量、機櫃密度連到風扇的極限。"
    ],
    "wrap": [
     "Liquid cooling is not new, but mainstream servers stayed on air until density exploded: about 1 kW GPUs and 120 to 140 kW racks versus 10 to 20 kW before. Water holds about 3,500 times more heat per volume than air, so 120 kW needs about 170 L/min of water at 10 K rise but about 14,000 CFM of air at 15 K, and fan power grows with roughly the cube of speed. Today's designs are hybrid, with cold plates taking about 70 to 85 percent and air the rest, which is still tens of kilowatts. The cost is leak risk, water chemistry and retrofit difficulty, and the trend is toward fully liquid trays with warm water.",
     "液冷不是新技術，但主流伺服器一直用氣冷，直到密度爆炸：GPU 約 1 kW、機櫃 120 到 140 kW，以前只有 10 到 20 kW。水每單位體積能帶的熱是空氣的約 3,500 倍，120 kW 用水、溫升 10 K 約 170 L/min，用空氣、溫升 15 K 要約 14,000 CFM，而風扇功耗大約跟轉速三次方成正比。現在是混合式設計，cold plate 帶走約 70% 到 85%，剩下的用氣冷，但那仍有數十 kW。代價是漏液風險、水質管理和改建難度，趨勢是走向全液冷運算板加溫水。"
    ],
    "layers": [
     {
      "q": [
       "Why do AI racks need liquid cooling now, when servers were air-cooled for decades?",
       "伺服器用氣冷幾十年了，為什麼現在 AI 機櫃一定要液冷？"
      ],
      "a": [
       "First a small correction: liquid cooling is not new, since mainframes and supercomputers used it decades ago, but mainstream servers did stay air-cooled. What changed is density: a single GPU at about 1 kW and racks at about 120 to 140 kW, versus roughly 10 to 20 kW for a typical air-cooled rack. Air simply cannot carry that much heat through a rack-sized opening with reasonable airflow, noise and fan power. Water carries thousands of times more heat per unit volume, so it moves the heat with small pipes.",
       "先小修正一下：液冷不是新東西，幾十年前的大型主機和超級電腦就用過，只是主流伺服器一直是氣冷。改變的是密度：單顆 GPU 約 1 kW、整櫃約 120 到 140 kW，而一般氣冷機櫃大約 10 到 20 kW。空氣沒辦法在機櫃大小的開口裡，用合理的風量、噪音和風扇功耗帶走這麼多熱。水每單位體積能帶的熱是空氣的幾千倍，用小管子就能把熱帶走。"
      ],
      "key": [
       "The driver is rack density and chip heat flux, not fashion; liquid has thousands of times more volumetric heat capacity.",
       "驅動力是機櫃密度和晶片熱通量，不是流行；液體的體積熱容量是空氣的幾千倍。"
      ],
      "trap": [
       "Saying liquid is just more efficient without numbers, or claiming liquid cooling is brand new.",
       "只說液冷比較有效率卻沒數字，或說液冷是全新技術。"
      ]
     },
     {
      "q": [
       "Why exactly is water so much better than air?",
       "水到底為什麼比空氣好這麼多？"
      ],
      "a": [
       "Volumetric heat capacity: air is about 1.2 kg/m³ × 1.0 kJ/kg·K ≈ 1.2 kJ/m³·K, water about 1000 × 4.18 ≈ 4,180 kJ/m³·K, roughly 3,500 times more. Water's thermal conductivity is also about 25 times air's, so convective heat transfer coefficients in a cold plate are in the thousands to tens of thousands of W/m²·K, compared with tens to about a hundred for forced air. That matters at the chip, where 1 kW over a die-plus-package area of several square centimeters is above 100 W/cm².",
       "看體積熱容量：空氣約 1.2 kg/m³ × 1.0 kJ/kg·K ≈ 1.2 kJ/m³·K，水約 1000 × 4.18 ≈ 4,180 kJ/m³·K，差約 3,500 倍。水的熱傳導係數也大約是空氣的 25 倍，所以 cold plate 裡的對流熱傳係數是數千到數萬 W/m²·K，強制氣冷大概只有幾十到一百左右。這在晶片端很關鍵，1 kW 集中在幾平方公分的晶片加封裝面積上，熱通量超過 100 W/cm²。"
      ],
      "key": [
       "Quote about 3,500 times volumetric heat capacity and a much higher heat transfer coefficient.",
       "講出體積熱容量差約 3,500 倍，以及熱傳係數高很多。"
      ],
      "trap": [
       "Comparing only specific heat per kilogram (about 4 times), which badly understates the gap.",
       "只比每公斤比熱（約 4 倍），嚴重低估了差距。"
      ]
     },
     {
      "q": [
       "Put a number on it: how much air would a 120 kW rack need?",
       "給個數字：120 kW 機櫃要多少風量？"
      ],
      "a": [
       "V = P / (ρ·cp·ΔT). With a 15 K air temperature rise: 120,000 / (1.2 × 1005 × 15) ≈ 6.6 m³/s, about 14,000 CFM through one rack, roughly ten times what a normal rack moves. Fan power scales with roughly the cube of speed, so pushing ten times the airflow through dense heat sinks costs a large fraction of rack power, and air velocity and noise become unacceptable. The same heat in water at 10 K rise is 120,000 / (4,180 × 10) ≈ 2.9 kg/s, about 170 L/min, through a pipe a few centimeters across.",
       "V = P / (ρ·cp·ΔT)。空氣溫升 15 K 時：120,000 / (1.2 × 1005 × 15) ≈ 6.6 m³/s，單櫃約 14,000 CFM，大概是一般機櫃的十倍。風扇功耗大約跟轉速的三次方成正比，要把十倍風量推過密集散熱鰭片，會吃掉機櫃功率的一大部分，風速和噪音也無法接受。同樣的熱用水、溫升 10 K：120,000 / (4,180 × 10) ≈ 2.9 kg/s，約 170 L/min，只要幾公分粗的管子。"
      ],
      "key": [
       "Show the airflow arithmetic and that fan power grows roughly with the cube of speed.",
       "算出風量，並指出風扇功耗大約跟轉速三次方成正比。"
      ],
      "trap": [
       "Saying just add bigger fans without accounting for fan power and the cube law.",
       "說「換大一點的風扇就好」，沒算風扇功耗和三次方關係。"
      ]
     },
     {
      "q": [
       "Then why not keep air for everything except the GPUs?",
       "那為什麼不只有 GPU 用液冷，其他都留給氣冷？"
      ],
      "a": [
       "That is roughly what many current designs do: cold plates on GPUs, CPUs and sometimes switches capture about 70 to 85 percent of the heat, and fans plus rear-door heat exchangers or room air handle the rest. The remaining 15 to 30 percent of a 130 kW rack is still 20 to 40 kW, as much as a whole legacy rack, so the air side is not trivial. As densities rise, more components such as memory, NICs, power shelves and optics move onto cold plates, pushing toward close to fully liquid-cooled trays.",
       "現在很多設計大致就是這樣：GPU、CPU，有時加上交換器晶片用 cold plate，帶走約 70% 到 85% 的熱，剩下交給風扇加後門熱交換器或機房空調。但 130 kW 機櫃剩下的 15% 到 30% 仍有 20 到 40 kW，等於一整個舊世代機櫃，氣冷那側一點都不輕鬆。密度繼續上升，記憶體、網卡、電源架、光模組也會陸續上 cold plate，往接近全液冷的運算板發展。"
      ],
      "key": [
       "Hybrid is the norm today, but the residual air load is itself a full legacy rack.",
       "現在主流是混合式，但剩下的氣冷負載本身就是一整個舊世代機櫃。"
      ],
      "trap": [
       "Forgetting the non-GPU heat and assuming cold plates capture 100 percent.",
       "忘了 GPU 以外的熱，以為 cold plate 能帶走 100%。"
      ]
     },
     {
      "q": [
       "What do you give up by going liquid, and where is this heading?",
       "改液冷要付出什麼？未來往哪走？"
      ],
      "a": [
       "You add leak risk, quick-disconnect reliability, water chemistry and corrosion management, heavier racks, a coolant distribution unit and facility water loops, and new service procedures and skills. Retrofitting air-cooled halls is hard because floors, piping and heat rejection were not designed for it. In return you get much higher density, lower fan power, warmer coolant that enables chiller-free operation, and the possibility of heat reuse. The direction is liquid as the default for AI, warmer supply water, more components on cold plates, and evaluation of two-phase cold plates or immersion where heat flux keeps rising.",
       "代價是多了漏液風險、快接頭可靠度、水質與腐蝕管理、更重的機櫃、CDU 和廠務水路，以及新的維運流程和技能。舊的氣冷機房很難改，因為地板承重、管路和散熱排放當初都沒這樣設計。換來的是更高的密度、更低的風扇功耗、可以用較溫的冷卻水而不需要冰水主機，還有廢熱回收的可能。方向是：AI 預設就是液冷、供水溫度更高、更多元件上 cold plate，熱通量繼續上升的地方則評估兩相 cold plate 或浸沒式。"
      ],
      "key": [
       "Weigh density and efficiency against leak risk, retrofit cost and operations.",
       "把密度和效率，拿來跟漏液風險、改建成本和維運做權衡。"
      ],
      "trap": [
       "Presenting liquid cooling as pure upside with no operational cost.",
       "把液冷講成只有好處、沒有維運成本。"
      ]
     }
    ]
   },
   {
    "id": "immersion",
    "px": "cooling",
    "part": "coldplate",
    "title": [
     "Direct-to-chip cold plates versus immersion cooling: which would you choose and why?",
     "Direct-to-chip cold plate 和浸沒式冷卻，你會選哪個？為什麼？"
    ],
    "why": [
     "Whether you can make an engineering decision with trade-offs (heat flux, serviceability, ecosystem, fluids) instead of picking the most exotic option.",
     "看你能不能根據取捨（熱通量、可維護性、生態系、冷卻液）做工程決策，而不是挑最炫的選項。"
    ],
    "wrap": [
     "For current AI racks I default to direct-to-chip cold plates: they handle about 1 kW chips, fit vendor designs and keep repair time short, which matters because idle GPUs are expensive. Two-phase immersion is limited by critical heat flux around 10 to 20 W/cm² for fluorocarbons and by PFAS fluid risk; single-phase oil has low heat transfer and makes service and weight harder. A thermal budget of 35 °C supply plus about 45 K across plate, TIM and package lands near 80 °C, leaving 10 to 25 K of margin. I would choose immersion for mixed low-density or harsh sites; otherwise I expect cold plates to evolve toward two-phase and better TIMs.",
     "以現在的 AI 機櫃，我預設選 direct-to-chip cold plate：能處理約 1 kW 晶片、符合原廠設計、維修時間短，而閒置 GPU 很貴，這點很重要。兩相浸沒受限於氟化液約 10 到 20 W/cm² 的臨界熱通量，以及 PFAS 冷卻液的風險；單相油浸熱傳係數低，維修和重量也更麻煩。熱預算方面，35 °C 供水加上 cold plate、TIM、封裝約 45 K，落在約 80 °C，餘裕 10 到 25 K。如果是低密度混合元件或環境惡劣的場域我會選浸沒式；否則我預期 cold plate 會往兩相和更好的 TIM 演進。"
    ],
    "layers": [
     {
      "q": [
       "Direct-to-chip cold plates versus immersion cooling: which would you choose and why?",
       "Direct-to-chip cold plate 和浸沒式冷卻，你會選哪個？為什麼？"
      ],
      "a": [
       "For today's AI GPU racks I would choose direct-to-chip cold plates as the default. They handle about 1 kW class chips well, fit standard rack form factors and vendor reference designs, keep servers serviceable by normal technicians, and avoid large volumes of expensive fluid. Immersion captures nearly all the heat, including memory, VRMs and optics, and removes fans entirely, so it can make sense for specific sites, but it is a bigger change to operations and the supply chain.",
       "以現在的 AI GPU 機櫃，我預設會選 direct-to-chip cold plate。它可以處理約 1 kW 等級的晶片，符合標準機櫃規格和原廠參考設計，一般技術人員就能維護，也不需要大量昂貴的冷卻液。浸沒式幾乎能帶走所有熱，包括記憶體、VRM、光模組，風扇也可以全拿掉，在特定場域有道理，但對維運和供應鏈的改變大很多。"
      ],
      "key": [
       "Pick a default with reasons and name the conditions under which the other choice wins.",
       "要有理由地選一個預設方案，並說出什麼條件下另一個會贏。"
      ],
      "trap": [
       "Answering immersion is always better because it cools everything, without considering operations.",
       "回答「浸沒式一定比較好，因為全部都泡到」，完全沒考慮維運。"
      ]
     },
     {
      "q": [
       "Why is serviceability such a big deal?",
       "為什麼可維護性這麼重要？"
      ],
      "a": [
       "At fleet scale, component failures are a daily event, and time to repair directly affects how many expensive GPUs sit idle. With cold plates a tray slides out on quick disconnects in minutes; in an immersion tank you must lift a dripping server with a hoist, let it drain, and handle fluid on the floor and on connectors. Vendor warranties and qualification are also built around cold plate designs, and optics and some connectors can be affected by long-term fluid exposure. Immersion tanks are also heavy, often more than a tonne with fluid, which constrains floor loading.",
       "在大規模機隊裡，元件故障是每天都會發生的事，維修時間直接決定有多少昂貴的 GPU 在閒置。Cold plate 的運算板靠快接頭幾分鐘就能抽出來；浸沒槽則要用吊具把滴著液體的伺服器吊起來、等它滴乾，還要處理地上和連接器上的液體。原廠保固和驗證也都是以 cold plate 設計為主，光模組和部分連接器長期泡液也可能受影響。浸沒槽也很重，加上冷卻液常超過一噸，會受地板承重限制。"
      ],
      "key": [
       "Tie serviceability to GPU idle time and fleet economics.",
       "把可維護性連到 GPU 閒置時間和機隊經濟效益。"
      ],
      "trap": [
       "Treating maintenance as a minor inconvenience instead of a cost driver.",
       "把維護當成小麻煩，而不是成本的主要驅動因素。"
      ]
     },
     {
      "q": [
       "What if we go two-phase immersion? Boiling has a huge heat transfer coefficient.",
       "那如果用兩相浸沒呢？沸騰的熱傳係數很高啊。"
      ],
      "a": [
       "Boiling is very effective, but its limit is critical heat flux: engineered fluorocarbon fluids reach on the order of 10 to 20 W/cm² on a plain surface before vapor blankets it. A 1 kW chip at over 100 W/cm² therefore needs a spreader or boiling-enhancement surface to enlarge the area, and the margin shrinks as chips get hotter. The bigger problem is the fluid: many two-phase fluids are fluorinated, PFAS regulation is tightening, and a major supplier announced it would exit PFAS manufacturing by the end of 2025. Vapor losses are costly and need sealed tanks and condensers.",
       "沸騰確實很有效，但有臨界熱通量（CHF）的上限：工程用氟化液在平滑表面上大約 10 到 20 W/cm² 就會被蒸氣膜覆蓋。1 kW 晶片熱通量超過 100 W/cm²，所以需要均熱板或沸騰增強表面去放大面積，而且晶片越熱餘裕越小。更大的問題是冷卻液：很多兩相液是含氟的，PFAS 法規越來越嚴，主要供應商之一也宣布 2025 年底前退出 PFAS 生產。蒸氣散失成本高，需要密封槽和冷凝器。"
      ],
      "key": [
       "Critical heat flux and PFAS fluid risk are the two limits of two-phase immersion.",
       "臨界熱通量和 PFAS 冷卻液風險，是兩相浸沒的兩大限制。"
      ],
      "trap": [
       "Assuming boiling has no upper limit or ignoring fluid regulation.",
       "以為沸騰沒有上限，或忽略冷卻液的法規問題。"
      ]
     },
     {
      "q": [
       "Put numbers on thermal resistance. Can a cold plate keep a 1 kW chip in spec?",
       "用熱阻算一下：cold plate 能把 1 kW 晶片壓在規格內嗎？"
      ],
      "a": [
       "Take coolant supply at 35 °C. Coolant temperature rise across the plate is a few kelvin, say 5 K. A good microchannel cold plate is about 0.02 to 0.03 K/W from case to fluid, so 1 kW adds 20 to 30 K. TIM and package spreading add perhaps 0.01 to 0.02 K/W, another 10 to 20 K. Total: 35 + 5 + 25 + 15 ≈ 80 °C at the hot spot region, under a typical junction limit of about 90 to 105 °C, but with a margin of only 10 to 25 K. Single-phase immersion with oil has lower heat transfer coefficients, so it needs large heat sinks on the GPU and cooler fluid to match.",
       "假設冷卻水供水 35 °C，流過 cold plate 溫升幾 K，約 5 K。好的微流道 cold plate 從殼到液體約 0.02 到 0.03 K/W，1 kW 就是 20 到 30 K。TIM 和封裝擴散再加約 0.01 到 0.02 K/W，又是 10 到 20 K。合計：35 + 5 + 25 + 15 ≈ 80 °C，低於一般約 90 到 105 °C 的接面溫度上限，但餘裕只剩 10 到 25 K。單相油浸的熱傳係數較低，GPU 上還是得裝大散熱片，而且要用更冷的液體才追得上。"
      ],
      "key": [
       "Stack the thermal resistances to junction and state the remaining margin.",
       "把熱阻一路疊加到接面溫度，並講出剩下的餘裕。"
      ],
      "trap": [
       "Saying liquid makes temperature a non-issue without a thermal resistance budget.",
       "說「用液冷溫度就不是問題」，卻沒有熱阻預算。"
      ]
     },
     {
      "q": [
       "So where does each approach break, and what would make you switch?",
       "那兩種方式各自在哪裡會撐不住？什麼情況會讓你改選？"
      ],
      "a": [
       "Cold plates break when chip heat flux keeps rising and the TIM plus plate resistance eats the whole margin, and when too many small components need their own plates, adding plumbing and leak points. Immersion breaks on serviceability, fluid cost and regulation, weight, and compatibility of optics and connectors. I would switch to immersion for sites with many mixed low-density components, harsh or dusty environments, or where fan-free operation and full heat capture matter more than service speed. The likely trajectory is cold plates moving to two-phase or microjet designs and better TIMs, with immersion as a niche that grows only if fluids and service models mature.",
       "Cold plate 的極限是：晶片熱通量持續上升，TIM 加 cold plate 的熱阻把餘裕吃光；以及太多小元件都需要自己的 cold plate，管路和漏點越來越多。浸沒式的極限在可維護性、冷卻液成本與法規、重量，以及光模組和連接器的相容性。如果場域裡有大量低密度混合元件、環境多粉塵或惡劣，或是無風扇運轉與全熱回收比維修速度更重要，我會改選浸沒式。比較可能的發展是：cold plate 往兩相或微噴流設計、更好的 TIM 演進，浸沒式維持利基市場，除非冷卻液和維運模式成熟才會擴大。"
      ],
      "key": [
       "State concrete switch conditions and the likely evolution of each.",
       "講出具體的改選條件，以及兩者可能的演進方向。"
      ],
      "trap": [
       "Refusing to commit, or saying it depends without saying on what.",
       "不肯表態，或只說「看情況」卻講不出看什麼情況。"
      ]
     }
    ]
   },
   {
    "id": "cdu-flow",
    "px": "cooling",
    "part": "cdu",
    "title": [
     "Size the coolant flow for a rack of about 120 kW.",
     "幫一個約 120 kW 的機櫃估算冷卻液流量。"
    ],
    "why": [
     "Whether you can do energy-balance arithmetic fluently and then reason about how flow, pressure drop and pump power scale together.",
     "看你能不能熟練做能量平衡計算，再推導流量、壓降和泵浦功率如何連動。"
    ],
    "wrap": [
     "With Q = ṁ·cp·ΔT, 120 kW at a 10 K rise is 120,000 / (4,180 × 10) ≈ 2.9 kg/s, about 170 L/min of water or about 180 L/min of PG25. ΔT trades chip margin against flow and heat-rejection quality. Halving ΔT doubles flow, roughly quadruples pressure drop and raises pump power about eightfold. At 1.5 bar loop drop, pumping is about 435 W hydraulic, about 0.9 kW electric, under 1 percent of the rack, with about a 50 mm supply pipe. Real systems fail on uneven flow distribution, fouling and pump failure, so design for the worst tray and N+1 at the CDU.",
     "用 Q = ṁ·cp·ΔT，120 kW、溫升 10 K 就是 120,000 / (4,180 × 10) ≈ 2.9 kg/s，水約 170 L/min，PG25 約 180 L/min。ΔT 是在晶片餘裕、流量和排熱品質之間取捨。ΔT 減半，流量加倍、壓降約 4 倍、泵浦功率約 8 倍。迴路壓降 1.5 bar 時，水力功率約 435 W、耗電約 0.9 kW，不到整櫃 1%，供水管約 50 mm。實際系統會出問題的是流量分配不均、結垢和泵浦故障，所以要針對最差那片運算板設計，CDU 要 N+1。"
    ],
    "layers": [
     {
      "q": [
       "Size the coolant flow for a rack of about 120 kW.",
       "幫一個約 120 kW 的機櫃估算冷卻液流量。"
      ],
      "a": [
       "Use Q = ṁ·cp·ΔT. If cold plates capture about 120 kW and we design for a 10 K coolant rise with water, ṁ = 120,000 / (4,180 × 10) ≈ 2.9 kg/s, about 2.9 L/s or roughly 170 L/min. With a propylene glycol mix such as PG25, cp is about 3.9 to 4.0 kJ/kg·K, so plan for about 180 L/min. In practice part of the heat may go to air, so the liquid load is often somewhat less than the rack nameplate.",
       "用 Q = ṁ·cp·ΔT。假設 cold plate 帶走約 120 kW，用水、設計溫升 10 K：ṁ = 120,000 / (4,180 × 10) ≈ 2.9 kg/s，約 2.9 L/s，大約 170 L/min。如果用 PG25 這類丙二醇混合液，cp 約 3.9 到 4.0 kJ/kg·K，大概要抓 180 L/min。實務上有部分熱會走氣冷，所以液冷負載通常比機櫃標示功率低一些。"
      ],
      "key": [
       "Write Q = ṁ·cp·ΔT and land on roughly 170 to 180 L/min at 10 K.",
       "寫出 Q = ṁ·cp·ΔT，算到 10 K 溫升約 170 到 180 L/min。"
      ],
      "trap": [
       "Guessing a flow without stating the assumed ΔT or coolant properties.",
       "直接猜一個流量，卻沒說假設的 ΔT 或冷卻液性質。"
      ]
     },
     {
      "q": [
       "Why 10 K? What sets the coolant temperature rise?",
       "為什麼是 10 K？溫升是由什麼決定的？"
      ],
      "a": [
       "It is a balance between chip margin and flow cost. A higher ΔT means less flow and smaller pumps and pipes, but the outlet and the downstream GPUs in a series loop get hotter, eating junction margin. A lower ΔT keeps all chips near the supply temperature but needs more flow. Also, a higher return temperature is good for heat rejection and heat reuse, so facility teams like it. Typical designs land around 5 to 15 K across the rack.",
       "這是晶片餘裕和流量成本之間的平衡。ΔT 大，流量小、泵浦和管路都可以小一點，但出水溫度和串聯迴路下游的 GPU 會比較熱，吃掉接面溫度餘裕。ΔT 小，所有晶片都接近供水溫度，但需要更多流量。另外回水溫度高對排熱和廢熱回收有利，所以廠務端喜歡。典型設計整櫃大約 5 到 15 K。"
      ],
      "key": [
       "ΔT trades chip margin against flow, pump power and heat-rejection quality.",
       "ΔT 是在晶片餘裕、流量、泵浦功率和排熱品質之間取捨。"
      ],
      "trap": [
       "Treating ΔT as a fixed constant rather than a design choice.",
       "把 ΔT 當成固定常數，而不是設計選擇。"
      ]
     },
     {
      "q": [
       "What if we halve ΔT to 5 K? What happens to pressure drop and pump power?",
       "那如果 ΔT 減半到 5 K，壓降和泵浦功率會怎樣？"
      ],
      "a": [
       "Flow doubles to about 340 L/min. In mostly turbulent flow, pressure drop scales roughly with flow to the power 1.75 to 2, so it rises by about 3.4 to 4 times. Hydraulic pump power is flow times pressure drop, so it rises by roughly 2 × 4 ≈ 7 to 8 times. Pipe velocity also doubles, which raises erosion risk at fittings and quick disconnects, so you may need larger pipes and connectors as well.",
       "流量加倍到約 340 L/min。紊流狀態下壓降大約跟流量的 1.75 到 2 次方成正比，所以壓降變成約 3.4 到 4 倍。泵浦水力功率等於流量乘壓降，所以大約 2 × 4 ≈ 7 到 8 倍。管內流速也加倍，接頭和快接頭的沖蝕風險上升，可能還得換更粗的管路和接頭。"
      ],
      "key": [
       "Flow ×2, pressure drop about ×4, pump power about ×8: the cube-law intuition.",
       "流量 2 倍、壓降約 4 倍、泵浦功率約 8 倍：三次方的直覺。"
      ],
      "trap": [
       "Saying pump power just doubles because flow doubles.",
       "說流量加倍所以泵浦功率也只加倍。"
      ]
     },
     {
      "q": [
       "Put numbers on pump power and pipe size for the 10 K case.",
       "用 10 K 的情況，算一下泵浦功率和管徑。"
      ],
      "a": [
       "Assume about 1.5 bar total loop pressure drop across cold plates, manifolds, quick disconnects and the CDU heat exchanger. Hydraulic power = 150,000 Pa × 0.0029 m³/s ≈ 435 W; with about 50 percent pump and motor efficiency, about 0.9 kW, under 1 percent of the 120 kW rack. For pipes, keeping velocity near 1.5 to 2 m/s: area = 0.0029 / 1.5 ≈ 1.9e-3 m², about a 50 mm (2 inch) diameter for the rack supply. That is the efficiency case for liquid: under 1 kW of pumping versus several kilowatts of fans for the same heat.",
       "假設整個迴路（cold plate、manifold、快接頭、CDU 熱交換器）總壓降約 1.5 bar。水力功率 = 150,000 Pa × 0.0029 m³/s ≈ 435 W；泵浦加馬達效率約 50%，就是約 0.9 kW，不到 120 kW 機櫃的 1%。管徑方面，流速抓 1.5 到 2 m/s：截面積 = 0.0029 / 1.5 ≈ 1.9e-3 m²，機櫃供水大約要 50 mm（2 吋）管徑。這就是液冷的效率優勢：帶走同樣的熱，泵浦不到 1 kW，風扇卻要好幾 kW。"
      ],
      "key": [
       "Compute P = ΔP × flow / efficiency and compare it with fan power.",
       "算出 P = ΔP × 流量 / 效率，並跟風扇功耗比較。"
      ],
      "trap": [
       "Forgetting pump efficiency or the pressure drop of quick disconnects and heat exchangers.",
       "忘了泵浦效率，或忘了快接頭和熱交換器的壓降。"
      ]
     },
     {
      "q": [
       "Where does this sizing go wrong in a real system?",
       "實際系統裡，這樣估算會在哪裡出錯？"
      ],
      "a": [
       "Flow distribution is the usual failure: trays far from the pump or with higher-resistance plates get less flow, so you balance with manifold design, orifices or flow-control valves and check worst-case trays, not averages. Filters clog and fouling builds up in microchannels over months, raising pressure drop and cutting flow, so you need filtration, water chemistry control and monitoring. Redundancy matters: N+1 pumps, and what happens to GPU temperature in the seconds after a pump fails. A CDU is often shared across several racks, so its capacity, approach temperature and redundancy, not just one rack's math, set the real limit.",
       "最常出問題的是流量分配：離泵浦遠或 cold plate 阻力較高的運算板會分到較少流量，要靠 manifold 設計、節流孔或流量控制閥去平衡，而且要檢查最差的那片，不是看平均。濾網會堵、微流道幾個月下來會結垢，壓降上升、流量下降，所以需要過濾、水質控制和監控。備援也很重要：N+1 泵浦，以及泵浦故障後幾秒內 GPU 溫度會怎麼變化。CDU 常是好幾櫃共用，所以真正的上限是 CDU 的容量、趨近溫度和備援，不只是單櫃的計算。"
      ],
      "key": [
       "Design for the worst tray, fouling over time and pump failure, not the average.",
       "要針對最差的那片、長期結垢和泵浦故障設計，不是看平均。"
      ],
      "trap": [
       "Assuming flow splits evenly and stays constant for the life of the system.",
       "以為流量會平均分配，而且整個生命週期都不變。"
      ]
     }
    ]
   },
   {
    "id": "warm-water",
    "px": "cooling",
    "part": "tower",
    "title": [
     "Why run the coolant warm, around 30 to 45 °C, instead of cold?",
     "為什麼冷卻液要用溫水（約 30 到 45 °C），而不是冰水？"
    ],
    "why": [
     "Whether you can connect chip thermal margin to facility energy (chillers, PUE), climate, condensation and heat reuse.",
     "看你能不能把晶片熱餘裕連到機房能耗（冰水主機、PUE）、氣候、結露和廢熱回收。"
    ],
    "wrap": [
     "Chips need water cold enough to hold junction temperature, not cold water. Warm supply around 30 to 45 °C lets towers or dry coolers reject heat without chillers; with a COP of about 5, chillers cost about 2 MW on a 10 MW load, so going chiller-free saves about 15 percent and moves PUE toward 1.1. It also avoids condensation and makes heat reuse easier. The floor is set by wet-bulb plus approach, about 33 to 36 °C in a Taiwan summer, and the ceiling by junction margin, leakage and HBM refresh. Every kelvin removed between die and fluid is a kelvin you can give back to the facility.",
     "晶片需要的是夠冷、能守住接面溫度的水，而不是冰水。約 30 到 45 °C 的溫水供水，靠冷卻水塔或乾式冷卻器就能排熱，不用冰水主機；COP 約 5 時，10 MW 負載的冰水主機要約 2 MW，免冰水主機約省 15%，PUE 往 1.1 靠近。溫水還能避免結露、方便廢熱回收。下限由濕球溫度加趨近溫度決定，台灣夏天約 33 到 36 °C；上限由接面餘裕、漏電和 HBM 刷新決定。晶片到液體之間每省 1 K，就能還 1 K 給機房。"
    ],
    "layers": [
     {
      "q": [
       "Why run the coolant warm, around 30 to 45 °C, instead of cold?",
       "為什麼冷卻液要用溫水（約 30 到 45 °C），而不是冰水？"
      ],
      "a": [
       "Because the chip does not need cold water, only water cold enough to keep junction temperature in spec, and warm water can be cooled by outside air or cooling towers without chillers most or all of the year. Chillers are the largest cooling energy consumer, so removing them can take PUE from roughly 1.4 to 1.5 toward about 1.1. Warm water also stays above the room dew point, so there is no condensation on pipes and cold plates, and the warmer return water is more useful for heat reuse.",
       "因為晶片不需要冰水，只需要夠冷、能把接面溫度壓在規格內的水；而溫水靠外氣或冷卻水塔就能冷卻，大部分甚至全年都不需要冰水主機。冰水主機是散熱系統最耗電的部分，拿掉它，PUE 可以從約 1.4 到 1.5 降到接近 1.1。溫水也高於室內露點，管路和 cold plate 不會結露；回水溫度較高，也更適合廢熱回收。"
      ],
      "key": [
       "Warm water eliminates chillers, avoids condensation and enables heat reuse while staying within chip margin.",
       "溫水可以省掉冰水主機、避免結露、利於廢熱回收，同時仍在晶片餘裕內。"
      ],
      "trap": [
       "Saying warm water is used to save money without explaining the chiller and dew-point physics.",
       "只說「為了省錢」，卻沒講冰水主機和露點的物理。"
      ]
     },
     {
      "q": [
       "Put a number on the chiller saving.",
       "給個數字，冰水主機到底省多少？"
      ],
      "a": [
       "A chiller with a COP of about 5 uses about 1 kW of compressor power for every 5 kW of heat. For a 10 MW IT load that is about 2 MW of compressor power, plus pumps and tower fans. Running chiller-free with dry coolers or towers might need only about 0.3 to 0.5 MW for fans and pumps. That difference of about 1.5 MW is about 15 percent of IT power, which is roughly the difference between a PUE near 1.3 and one near 1.1, and it also frees electrical capacity for more GPUs.",
       "COP 約 5 的冰水主機，每帶走 5 kW 的熱要約 1 kW 壓縮機功率。10 MW 的 IT 負載就是約 2 MW 壓縮機功率，再加泵浦和冷卻水塔風扇。改用乾式冷卻器或冷卻水塔、不開冰水主機，風扇和泵浦大概只要約 0.3 到 0.5 MW。差距約 1.5 MW，約是 IT 功率的 15%，大致就是 PUE 從約 1.3 到約 1.1 的差別，而且省下的電力容量可以拿去放更多 GPU。"
      ],
      "key": [
       "Use COP to convert heat into compressor power and express the saving in PUE and freed capacity.",
       "用 COP 把熱換算成壓縮機功率，再用 PUE 和釋出的電力容量表達省下多少。"
      ],
      "trap": [
       "Quoting a PUE improvement without any mechanism or arithmetic.",
       "只講 PUE 會變好，卻沒有機制也沒有計算。"
      ]
     },
     {
      "q": [
       "What if the site is hot and humid, say Taiwan in summer?",
       "那如果場址又熱又濕，例如台灣的夏天呢？"
      ],
      "a": [
       "Then the limit is the outdoor wet-bulb temperature, which in Taiwan summers can approach about 27 to 29 °C. An evaporative cooling tower can cool water to a few kelvin above wet-bulb, and with a heat exchanger approach of a few more kelvin, the coldest facility supply you can get chiller-free is roughly 33 to 36 °C. So a 30 °C supply spec would force chillers on hot days, while a 40 °C spec could run chiller-free nearly all year. That is why the supply temperature spec, often in ASHRAE classes such as W32, W40 or W45, is a site-level decision, and why warmer specs widen where you can build.",
       "這時候上限是戶外濕球溫度，台灣夏天大約可以到 27 到 29 °C。蒸發式冷卻水塔能把水冷到比濕球溫度高幾 K，再加上熱交換器幾 K 的趨近溫度，不開冰水主機能拿到的供水大約是 33 到 36 °C。所以如果規格是 30 °C 供水，熱天就得開冰水主機；規格 40 °C 的話幾乎全年都能免冰水主機。這就是為什麼供水溫度規格（常用 ASHRAE 的 W32、W40、W45 等級）是場址層級的決策，而規格越溫，能蓋資料中心的地方就越多。"
      ],
      "key": [
       "Chiller-free supply is bounded by wet-bulb plus tower and heat exchanger approach.",
       "免冰水主機的供水溫度，下限是濕球溫度加上冷卻水塔和熱交換器的趨近溫度。"
      ],
      "trap": [
       "Using dry-bulb air temperature instead of wet-bulb for evaporative cooling.",
       "用乾球溫度去算蒸發式冷卻，而不是濕球溫度。"
      ]
     },
     {
      "q": [
       "Then why not run it even warmer, say 60 °C, for better heat reuse?",
       "那為什麼不乾脆更熱，例如 60 °C，廢熱回收更好用？"
      ],
      "a": [
       "Because the chip margin runs out. With about 45 K across cold plate, TIM and package at 1 kW, a 40 °C supply already puts the hot spot near 85 to 90 °C against a junction limit around 90 to 105 °C. Leakage power also rises with temperature, so a hotter chip burns more watts for the same work, and reliability mechanisms such as electromigration accelerate. HBM is also sensitive, since DRAM usually needs more frequent refresh above about 85 °C. So the practical answer is moderately warm supply with a hot return, and heat pumps to lift the return to district heating temperatures.",
       "因為晶片餘裕會用完。1 kW 下 cold plate、TIM、封裝總共約 45 K，40 °C 供水的熱點已經在約 85 到 90 °C，而接面溫度上限約 90 到 105 °C。漏電功耗也會隨溫度上升，同樣工作要燒更多瓦，電遷移等可靠度機制也會加速。HBM 也很敏感，DRAM 通常在約 85 °C 以上就要加倍刷新。所以實務做法是供水適度溫熱、回水較熱，再用熱泵把回水溫度拉高到區域供暖可用的程度。"
      ],
      "key": [
       "Supply temperature is capped by junction margin, leakage and HBM limits; use heat pumps for reuse.",
       "供水溫度受限於接面餘裕、漏電和 HBM，廢熱回收用熱泵補。"
      ],
      "trap": [
       "Ignoring leakage power, which partly offsets the facility saving.",
       "忽略漏電功耗，它會吃掉部分機房端省下來的電。"
      ]
     },
     {
      "q": [
       "Summarize the trade-off and where it is heading.",
       "總結這個取捨，以及未來趨勢。"
      ],
      "a": [
       "It is a system optimization: facility energy falls as supply temperature rises, chip power and reliability get worse as junction temperature rises, and the optimum sits where the sum is lowest while staying within junction limits. As chips get hotter, thermal resistance from die to fluid must fall, through better TIMs, thinner lids or lidless designs, and microchannel or two-phase cold plates, just to hold supply temperature where it is. Meanwhile facility designs aim for higher supply temperatures for global siting and lower water use, for example dry coolers instead of evaporative towers in water-stressed regions. The senior point is that every kelvin of die-to-fluid resistance you remove is a kelvin you can give back to the facility.",
       "這是系統最佳化：供水溫度越高，機房能耗越低；但接面溫度越高，晶片功耗和可靠度越差，最佳點在兩者總和最低、又不超過接面限制的地方。晶片越來越熱，就必須降低從晶片到液體的熱阻，例如更好的 TIM、更薄的上蓋或無上蓋設計、微流道或兩相 cold plate，才能維持現有的供水溫度。同時機房端希望供水溫度更高，方便全球選址並減少用水，例如在缺水地區用乾式冷卻器取代蒸發式冷卻水塔。資深的觀點是：從晶片到液體每省下 1 K 的熱阻，就是能還給機房的 1 K。"
      ],
      "key": [
       "Every kelvin removed between die and fluid is a kelvin returned to the facility.",
       "晶片到液體之間每省 1 K，就能還 1 K 給機房。"
      ],
      "trap": [
       "Treating chip cooling and facility cooling as separate problems owned by different teams.",
       "把晶片散熱和機房散熱當成兩個不同團隊各自的問題。"
      ]
     }
    ]
   },
   {
    "id": "leak",
    "px": "cooling",
    "part": "leak",
    "title": [
     "How do you design a liquid-cooled rack so that a leak does not destroy it?",
     "怎麼設計液冷機櫃，讓漏液不會毀掉整櫃設備？"
    ],
    "why": [
     "Whether you design in layers (prevent, contain, detect, isolate) with response-time numbers, instead of hoping leaks do not happen.",
     "看你會不會分層設計（預防、圍堵、偵測、隔離）並給出反應時間數字，而不是祈禱不要漏。"
    ],
    "wrap": [
     "Design in layers: prevent with drip-free quick disconnects, fewer joints and good water chemistry; contain with rear and low routing and drip trays; detect with sensing cables in every tray plus CDU pressure and flow monitoring; isolate with automatic valves and safe shutdown. Joints and service events are the hot spots. Negative pressure turns a breach into air ingress but limits the pressure budget below 1 bar. A 1 mm hole at 2 bar leaks about 9 mL/s, so detecting and isolating within about 10 seconds keeps it near 100 mL. Dielectric coolant reduces shorts but costs heat capacity, so the mainstream is water glycol and a small blast radius.",
     "分層設計：預防靠無滴漏快接頭、減少接頭、做好水質；圍堵靠後側和低位走管加接水盤；偵測靠每片運算板的感測線，加上 CDU 壓力和流量監控；隔離靠自動閥門和安全關機。接頭和維修動作是漏液熱點。負壓讓破口變成進氣，但壓力預算不到 1 bar。2 bar 下 1 mm 的孔約每秒漏 9 mL，所以約 10 秒內偵測並隔離，就能控制在約 100 mL。介電液能減少短路，但犧牲熱容量，所以主流仍是水乙二醇，並把影響範圍縮到最小。"
    ],
    "layers": [
     {
      "q": [
       "How do you design a liquid-cooled rack so that a leak does not destroy it?",
       "怎麼設計液冷機櫃，讓漏液不會毀掉整櫃設備？"
      ],
      "a": [
       "Defense in depth. Prevent: drip-free quick disconnects, fewer joints, compatible materials and good water chemistry to avoid corrosion. Contain: route manifolds at the rear and below electronics, use drip trays and geometry so any drip runs away from boards. Detect: leak-sensing cables or spot sensors in each tray and at the rack base, plus pressure and flow monitoring at the CDU. Isolate: automatic valves and pump shutdown or rack isolation, with the server powering down safely if needed.",
       "多層防護。預防：用無滴漏快接頭、減少接頭數量、材料相容並做好水質管理避免腐蝕。圍堵：manifold 走後側、放在電子元件下方，加接水盤，讓任何滴漏都流離電路板。偵測：每片運算板和機櫃底部放漏液感測線或點式感測器，CDU 端監控壓力和流量。隔離：自動閥門、停泵或隔離整櫃，必要時讓伺服器安全斷電。"
      ],
      "key": [
       "Prevent, contain, detect, isolate, as layers each with its own failure assumption.",
       "預防、圍堵、偵測、隔離，每一層都假設前一層會失效。"
      ],
      "trap": [
       "Only answering we add a leak sensor, which detects but does not prevent damage.",
       "只回答「加漏液感測器」，那只能偵測，不能防止損壞。"
      ]
     },
     {
      "q": [
       "Why are quick disconnects and joints the main concern?",
       "為什麼快接頭和接頭是主要擔憂？"
      ],
      "a": [
       "Leaks concentrate where there are seals and moving parts. Each tray typically has a supply and return quick disconnect, and a rack has dozens of trays, so a rack may have on the order of a hundred mating cycles and seals, each mated and unmated by technicians during service. Misalignment, worn O-rings, debris and pressure spikes during connection are typical causes. That is why there are industry efforts to standardize universal quick disconnects with dry-break designs, and why routine service procedures and seal inspection matter as much as the hardware.",
       "漏液集中在有密封件和活動部件的地方。每片運算板通常有一組供水和回水快接頭，一個機櫃幾十片運算板，整櫃大約有上百個接合點和密封件，每次維修都由技術人員插拔。對位不良、O-ring 磨損、異物和插接時的壓力突波都是常見原因。所以業界在推標準化的通用快接頭（UQD）和乾式斷開設計，而維修流程與密封件檢查跟硬體一樣重要。"
      ],
      "key": [
       "Leak probability scales with the number of joints and mating cycles, mostly human-handled.",
       "漏液機率隨接頭數和插拔次數上升，而且大多經過人手。"
      ],
      "trap": [
       "Blaming pipes in general rather than identifying joints and service events as the hot spots.",
       "泛泛地怪管路，而沒有指出接頭和維修動作才是熱點。"
      ]
     },
     {
      "q": [
       "Then what if we run the loop under negative pressure?",
       "那如果整個迴路用負壓運轉呢？"
      ],
      "a": [
       "In a negative-pressure loop the coolant is below atmospheric pressure, so a breach pulls air in instead of pushing liquid out, which is a strong protection. The cost is that you only have less than one atmosphere of pressure difference available to drive flow, roughly 0.5 to 0.8 bar in practice, which limits how much flow you can push through high-resistance microchannel cold plates, and air ingress must be detected and purged. It also needs vacuum pumps and air separation. So it works well up to moderate densities, but at very high heat flux the pressure budget becomes the bottleneck.",
       "負壓迴路的冷卻液壓力低於大氣壓，破口會把空氣吸進去，而不是把液體推出來，保護效果很好。代價是驅動流量的壓差不到 1 大氣壓，實務上約 0.5 到 0.8 bar，限制了能推過高阻力微流道 cold plate 的流量；而且空氣滲入要能偵測和排除，還需要真空泵和氣液分離。所以在中等密度效果很好，但熱通量非常高時，壓力預算就會變成瓶頸。"
      ],
      "key": [
       "Negative pressure turns leaks into air ingress but caps the pressure budget below about 1 bar.",
       "負壓把漏液變成進氣，但壓力預算被限制在約 1 bar 以下。"
      ],
      "trap": [
       "Claiming negative pressure eliminates leak risk with no flow or pressure penalty.",
       "說負壓可以完全消除漏液，而且沒有任何流量或壓力代價。"
      ]
     },
     {
      "q": [
       "Put a number on it: how fast does a small leak release coolant, and how fast must you react?",
       "算一下：一個小漏點漏多快？你要多快反應？"
      ],
      "a": [
       "For a 1 mm hole at 2 bar, flow ≈ Cd × A × √(2ΔP/ρ) = 0.6 × 7.85e-7 m² × √(2 × 200,000 / 1000) = 0.6 × 7.85e-7 × 20 ≈ 9.4e-6 m³/s, about 0.56 L/min or about 9 mL/s. Detection by a sensing cable plus valve closure in about 10 seconds limits the release to roughly 100 mL, which a drip tray can hold. A slow seep at a fitting might be only drops per minute, which is why rope sensors at low points matter more than flow-loss detection, since the CDU cannot see a loss that small.",
       "1 mm 的孔、2 bar 壓力下，流量 ≈ Cd × A × √(2ΔP/ρ) = 0.6 × 7.85e-7 m² × √(2 × 200,000 / 1000) = 0.6 × 7.85e-7 × 20 ≈ 9.4e-6 m³/s，約 0.56 L/min，也就是約每秒 9 mL。感測線偵測加上閥門關閉約 10 秒，漏出量大約 100 mL，接水盤裝得下。接頭的慢性滲漏可能每分鐘只有幾滴，CDU 從流量損失根本看不出來，所以低點的感測線比流量偵測更重要。"
      ],
      "key": [
       "Use the orifice equation and show detection plus isolation limits release to about 100 mL.",
       "用孔口流量公式，證明偵測加隔離能把漏量控制在約 100 mL。"
      ],
      "trap": [
       "Relying only on CDU flow or pressure loss, which misses small seeps entirely.",
       "只靠 CDU 的流量或壓力下降，完全抓不到小滲漏。"
      ]
     },
     {
      "q": [
       "Would a dielectric coolant solve this? What is the senior-level trade-off?",
       "用介電冷卻液能解決嗎？資深的取捨觀點是什麼？"
      ],
      "a": [
       "A dielectric fluid in the cold plate loop means a leak is not immediately an electrical short, which reduces damage. But dielectric fluids typically have much lower heat capacity and conductivity than water glycol, so you need more flow, more pump power and larger plates for the same heat, and some carry cost or PFAS concerns. Water glycol with good chemistry, filtration and corrosion control, plus layered containment and detection, is the mainstream choice. The system view is to accept that leaks will happen across a fleet of thousands of joints, limit the blast radius to one tray, make it detectable and recoverable within seconds, and track reliability data to improve connectors and procedures.",
       "Cold plate 迴路用介電液，漏液時不會馬上短路，能降低損害。但介電液的熱容量和熱傳導通常比水乙二醇低很多，帶走同樣的熱需要更多流量、更大泵浦功率和更大 cold plate，有些還有成本或 PFAS 疑慮。主流做法還是水乙二醇，搭配良好的水質、過濾和防腐蝕，再加上分層圍堵與偵測。系統觀點是：在上千個接頭的機隊裡，漏液一定會發生，所以要把影響範圍限制在一片運算板、幾秒內能偵測和復原，並追蹤可靠度數據去改進接頭和維修流程。"
      ],
      "key": [
       "Accept leaks will happen; limit blast radius, detect in seconds, and learn from fleet data.",
       "接受漏液一定會發生；限制影響範圍、秒級偵測，並從機隊數據學習。"
      ],
      "trap": [
       "Saying dielectric fluid makes leaks harmless while ignoring its thermal penalty.",
       "說介電液讓漏液無害，卻忽略它在散熱上的代價。"
      ]
     }
    ]
   },
   {
    "id": "hbm",
    "px": "gpu",
    "part": "hbm",
    "title": [
     "Why do AI GPUs use HBM instead of GDDR?",
     "為什麼 AI GPU 用 HBM，而不是 GDDR？"
    ],
    "why": [
     "Whether you understand the bandwidth, energy-per-bit and packaging trade-offs behind memory choice, and what to do when capacity, not bandwidth, is the limit.",
     "看你懂不懂記憶體選擇背後的頻寬、每位元能耗和封裝取捨，以及瓶頸變成容量而不是頻寬時怎麼辦。"
    ],
    "wrap": [
     "AI is often bandwidth-bound, and HBM gets bandwidth by being wide and slow on a short interposer link: about 1024 bits per stack at about 6.4 to 9.6 Gb/s, roughly 0.8 to 1.2 TB/s per stack and 8 TB/s or more with eight stacks, which would take about 60 GDDR7 devices. At about 3.5 pJ/bit versus about 7 for GDDR, 8 TB/s costs about 220 W instead of about 450 W. The price is TSV stacking yield, CoWoS capacity, cost per GB, thermals near a hot die and limited capacity per stack. When capacity is the bottleneck, quantize and shard first, then add CPU-attached or CXL memory tiers, while HBM4 widens the interface.",
     "AI 常受限於頻寬，HBM 靠「寬而慢」加上短距離中介層連線取得頻寬：每個 stack 約 1024 bit、每 pin 約 6.4 到 9.6 Gb/s，每個 stack 約 0.8 到 1.2 TB/s，8 個 stack 達 8 TB/s 以上，換成 GDDR7 要約 60 顆。HBM 約 3.5 pJ/bit、GDDR 約 7，8 TB/s 下約 220 W 對 450 W。代價是 TSV 堆疊良率、CoWoS 產能、每 GB 成本、貼近高溫晶片的散熱，以及每個 stack 容量有限。若瓶頸是容量，先量化和切分模型，再加 CPU 端或 CXL 記憶體層級，同時 HBM4 也在加寬介面。"
    ],
    "layers": [
     {
      "q": [
       "Why do AI GPUs use HBM instead of GDDR?",
       "為什麼 AI GPU 用 HBM，而不是 GDDR？"
      ],
      "a": [
       "AI workloads, especially large-model inference and training, are often limited by memory bandwidth, and HBM delivers several terabytes per second at lower energy per bit. HBM gets bandwidth by going very wide and relatively slow: about 1024 bits per stack, versus 32 bits per GDDR device running much faster per pin. Because the stacks sit right next to the GPU on a silicon interposer, wires are millimeters long and cheap in energy. GDDR is cheaper and simpler and is still used in many gaming and some inference cards.",
       "AI 工作負載，特別是大模型推論和訓練，常常受限於記憶體頻寬，而 HBM 能提供每秒數 TB 的頻寬，每位元能耗也較低。HBM 的頻寬來自「很寬、相對慢」：每個 stack 約 1024 bit，GDDR 每顆只有 32 bit，但每個 pin 跑得快很多。HBM stack 透過矽中介層貼在 GPU 旁邊，走線只有幾毫米，能耗很低。GDDR 比較便宜、簡單，在遊戲卡和部分推論卡上仍然普遍。"
      ],
      "key": [
       "HBM is wide and slow on a short interposer link, giving high bandwidth at low energy per bit.",
       "HBM 是「寬而慢」，走短距離的中介層連線，得到高頻寬和低每位元能耗。"
      ],
      "trap": [
       "Saying HBM is just faster memory, when per pin it is actually slower than GDDR.",
       "說 HBM 就是比較快的記憶體，但其實它每個 pin 比 GDDR 還慢。"
      ]
     },
     {
      "q": [
       "Put numbers on bandwidth per stack versus per GDDR device.",
       "把每個 HBM stack 和每顆 GDDR 的頻寬算出來。"
      ],
      "a": [
       "HBM3 at about 6.4 Gb/s per pin × 1024 pins / 8 ≈ 819 GB/s per stack; HBM3E at about 9.2 to 9.6 Gb/s gives about 1.2 TB/s per stack. Eight stacks is roughly 8 to 10 TB/s. A GDDR7 device at about 32 Gb/s × 32 pins / 8 = 128 GB/s, so matching 8 TB/s would need about 60 GDDR devices, which cannot be routed around one die. GDDR6X at about 21 Gb/s gives about 84 GB/s per device, so a 384-bit board is around 1 TB/s.",
       "HBM3 每 pin 約 6.4 Gb/s × 1024 pin / 8 ≈ 每個 stack 819 GB/s；HBM3E 約 9.2 到 9.6 Gb/s，每個 stack 約 1.2 TB/s。8 個 stack 大約 8 到 10 TB/s。GDDR7 每顆約 32 Gb/s × 32 pin / 8 = 128 GB/s，要追上 8 TB/s 需要約 60 顆 GDDR，一顆晶片周圍根本拉不了這麼多線。GDDR6X 約 21 Gb/s，每顆約 84 GB/s，所以 384-bit 的板卡大約 1 TB/s。"
      ],
      "key": [
       "Show width times rate per stack and how many GDDR devices it would take to match.",
       "算出每個 stack 的寬度乘速率，以及要幾顆 GDDR 才追得上。"
      ],
      "trap": [
       "Quoting marketing bandwidth figures without showing how width and pin rate produce them.",
       "只報行銷上的頻寬數字，講不出寬度和 pin 速率怎麼算出來。"
      ]
     },
     {
      "q": [
       "Why does energy per bit matter that much? Estimate the power.",
       "每位元能耗為什麼這麼重要？估一下功耗。"
      ],
      "a": [
       "Power = bandwidth × energy per bit. At 8 TB/s that is 8e12 × 8 = 6.4e13 bit/s. HBM interface plus DRAM access is on the order of 3 to 4 pJ/bit, so 6.4e13 × 3.5e-12 ≈ 220 W. GDDR is roughly 6 to 8 pJ/bit because of long board traces and high-speed signaling, which would be about 6.4e13 × 7e-12 ≈ 450 W at the same bandwidth, before you even solve the routing. Within a roughly 1 kW package budget, that difference is several hundred watts of compute.",
       "功耗 = 頻寬 × 每位元能耗。8 TB/s 就是 8e12 × 8 = 6.4e13 bit/s。HBM 介面加 DRAM 存取大約 3 到 4 pJ/bit，6.4e13 × 3.5e-12 ≈ 220 W。GDDR 因為板上走線長、高速訊號，大約 6 到 8 pJ/bit，同樣頻寬約 6.4e13 × 7e-12 ≈ 450 W，而且這還沒解決走線問題。在約 1 kW 的封裝功耗預算裡，這個差距就是好幾百瓦的運算。"
      ],
      "key": [
       "Bandwidth times pJ/bit gives watts; at TB/s, a few pJ/bit is hundreds of watts.",
       "頻寬乘 pJ/bit 就是瓦數；在 TB/s 等級，幾個 pJ/bit 就是幾百瓦。"
      ],
      "trap": [
       "Ignoring memory I/O power and treating the whole power budget as compute.",
       "忽略記憶體 I/O 功耗，把整個功耗預算都當成運算用。"
      ]
     },
     {
      "q": [
       "What does HBM cost you? Why not use it everywhere?",
       "HBM 的代價是什麼？為什麼不是到處都用？"
      ],
      "a": [
       "HBM needs through-silicon vias, stacking of 8 to 12 or more DRAM dies on a base die, and 2.5D packaging such as CoWoS on a large silicon interposer, all of which add cost and yield loss: one bad die or bad bond can scrap an expensive stack or even a finished GPU module. Cost per gigabyte is several times higher than standard DRAM, and advanced packaging capacity has been a real supply bottleneck for AI accelerators. Stacks also sit right next to a hot GPU, and DRAM typically needs more frequent refresh above about 85 °C, so thermal design gets harder. Capacity per stack is limited, roughly 24 to 36 GB for HBM3E, so total capacity is bounded by how many stacks fit around the die.",
       "HBM 需要 TSV、把 8 到 12 層以上的 DRAM die 疊在 base die 上，再加上 CoWoS 這類大面積矽中介層的 2.5D 封裝，每一步都增加成本和良率損失：一顆壞 die 或一個接合不良，就可能報廢一整個昂貴的 stack，甚至整顆完成的 GPU 模組。每 GB 成本是一般 DRAM 的好幾倍，先進封裝產能也一直是 AI 加速器實際的供應瓶頸。Stack 緊貼著很熱的 GPU，DRAM 通常在約 85 °C 以上就要加倍刷新，散熱更難。每個 stack 容量有限，HBM3E 約 24 到 36 GB，總容量受限於晶片周圍能放幾個 stack。"
      ],
      "key": [
       "Name TSV and stacking yield, interposer and CoWoS capacity, thermal and capacity limits.",
       "講出 TSV 與堆疊良率、中介層與 CoWoS 產能、散熱與容量限制。"
      ],
      "trap": [
       "Saying HBM is only expensive, without explaining yield, packaging supply or thermals.",
       "只說 HBM 很貴，沒解釋良率、封裝產能和散熱。"
      ]
     },
     {
      "q": [
       "Then what if memory capacity, not bandwidth, becomes the bottleneck?",
       "那如果瓶頸變成記憶體容量，而不是頻寬呢？"
      ],
      "a": [
       "Then you trade bandwidth for capacity in tiers. Software first: lower precision such as FP8 or FP4 weights, quantized KV cache, paged KV cache management, and sharding with tensor, pipeline or expert parallelism across GPUs linked by NVLink-class fabrics. Hardware next: a coherent link to CPU-attached memory, for example LPDDR5X behind a fast chip-to-chip link with hundreds of GB/s, or CXL memory expansion, which offers far more capacity per dollar but at a fraction of HBM bandwidth. The roadmap pushes HBM itself with taller stacks and HBM4's 2048-bit interface and logic base die. The senior view is a memory hierarchy problem: put the hot working set in HBM and keep colder data in cheaper, slower tiers.",
       "那就分層用頻寬換容量。先從軟體下手：用 FP8 或 FP4 等低精度權重、量化 KV cache、分頁式 KV cache 管理，以及透過 NVLink 這類互連，用 tensor、pipeline 或 expert parallelism 把模型切到多顆 GPU。再來是硬體：用一致性連線接到 CPU 端記憶體，例如透過每秒數百 GB 的晶片間高速連線接 LPDDR5X，或用 CXL 擴充記憶體，每元容量多很多，但頻寬只有 HBM 的一小部分。HBM 本身也在演進：堆更高、HBM4 的 2048-bit 介面和邏輯製程 base die。資深的觀點是把它當成記憶體階層問題：熱的工作集放 HBM，冷資料放到便宜、較慢的層級。"
      ],
      "key": [
       "Treat it as a memory hierarchy: shrink and shard first, then add slower, larger tiers.",
       "當成記憶體階層問題：先壓縮和切分，再加更大更慢的層級。"
      ],
      "trap": [
       "Answering just add more HBM stacks, which ignores interposer area, cost and supply limits.",
       "回答「多放幾個 HBM stack」，忽略了中介層面積、成本和供應限制。"
      ]
     }
    ]
   },
   {
    "id": "nvlink",
    "px": "rack",
    "part": "nvlinkspine",
    "title": [
     "Why build a separate scale-up fabric (NVLink-class) instead of just using PCIe or Ethernet between GPUs?",
     "為什麼 GPU 之間要另外做一套 scale-up 網路（NVLink 這一類），而不是直接用 PCIe 或 Ethernet？"
    ],
    "why": [
     "Whether you understand the difference between a scale-up memory domain and a scale-out network, and can back it with bandwidth, latency, power and reach numbers.",
     "看你是否分得清 scale-up 記憶體域和 scale-out 網路的本質差異，並且能用頻寬、延遲、功耗和銅線距離的數字撐住論點。"
    ],
    "wrap": [
     "Scale-up fabrics exist because tensor and expert parallelism need about 1.8 TB/s per GPU, around 14x PCIe Gen5 x16, plus load/store memory semantics and a non-blocking switch so many GPUs act like one. PCIe can do P2P, but its host-centric tree, protocol overhead and slow standards cadence cap it. Ethernet-based scale-up like UALink uses the same 200G SerDes, so the real work is a lossless, low-overhead, sub-microsecond protocol. Copper is used inside NVL72 because optics would cost about 18 modules per GPU, roughly 20 kW per rack, but copper only reaches 1 to 2 m, which caps the domain at a rack. Going bigger means optical scale-up and CPO, with power, blast radius and open standards as the key trade-offs.",
     "scale-up 網路存在的原因是 tensor parallel 和 expert parallel 每顆 GPU 需要約 1.8 TB/s，約是 PCIe Gen5 x16 的 14 倍，再加上 load/store 記憶體語意和無阻塞交換，讓多顆 GPU 像一顆。PCIe 雖然能做 P2P，但以 host 為中心的樹狀架構、協定負擔和緩慢的標準演進限制了它。UALink 這類 Ethernet scale-up 用的是同樣的 200G SerDes，真正的功夫在無損、低負擔、次微秒延遲的協定。NVL72 櫃內用銅線，因為換成光纖每顆 GPU 要 18 顆模組，整櫃多約 20 kW；但銅線只能走 1 到 2 公尺，domain 就被限制在一櫃。要再做大就得走光學 scale-up 和 CPO，關鍵取捨是功耗、故障影響範圍和開放標準。"
    ],
    "layers": [
     {
      "q": [
       "Why build a separate scale-up fabric (NVLink-class) instead of just using PCIe or Ethernet between GPUs?",
       "為什麼 GPU 之間要另外做一套 scale-up 網路（NVLink 這一類），而不是直接用 PCIe 或 Ethernet？"
      ],
      "a": [
       "Tensor and expert parallelism move large tensors every layer, so they need roughly an order of magnitude more bandwidth than PCIe: a Blackwell GPU has about 1.8 TB/s of NVLink (900 GB/s each way) versus about 64 GB/s each way for PCIe Gen5 x16, roughly 14x. It also needs low latency and memory semantics: an SM can issue loads, stores and atomics straight into a peer GPU's HBM, with no NIC, descriptors or doorbells. Finally it needs a switched, non-blocking topology: NVSwitch gives every GPU in the domain (8 in a box, 72 in an NVL72 rack) full bandwidth to every other GPU, which a host-centric PCIe tree cannot.",
       "Tensor parallel 和 expert parallel 每一層都要搬大量張量，需要的頻寬比 PCIe 高一個數量級：Blackwell 每顆 GPU 的 NVLink 約 1.8 TB/s（單向 900 GB/s），PCIe Gen5 x16 單向只有約 64 GB/s，差約 14 倍。另外還要低延遲和記憶體語意：SM 可以直接對另一顆 GPU 的 HBM 做 load、store、atomic，不用經過 NIC、descriptor 或 doorbell。最後要有交換式、無阻塞的拓樸：NVSwitch 讓域內每顆 GPU（一台機器 8 顆、NVL72 一整櫃 72 顆）都能以全頻寬互連，以 host 為中心的 PCIe 樹狀結構做不到。"
      ],
      "key": [
       "Separates scale-up (bandwidth plus load/store semantics, many GPUs acting as one) from scale-out (messages across thousands of nodes).",
       "能把 scale-up（高頻寬加 load/store 語意，讓多顆 GPU 像一顆）和 scale-out（跨上千節點傳訊息）分開講。"
      ],
      "trap": [
       "Saying only that NVLink is faster, with no numbers and no mention of memory semantics or switching, misses why it is a different kind of network.",
       "只說「NVLink 比較快」卻沒有數字，也沒提記憶體語意和交換架構，就沒抓到它為什麼是另一種網路。"
      ]
     },
     {
      "q": [
       "PCIe also supports peer-to-peer load/store. So why isn't that enough?",
       "PCIe 也有 peer-to-peer 的 load/store，為什麼這樣還不夠？"
      ],
      "a": [
       "The premise is partly true: PCIe P2P does allow BAR-mapped loads and stores between GPUs. But PCIe is a host-centric tree built around a root complex, with strict ordering rules, small max payloads (typically 256 to 512 B), TLP header overhead, and P2P traffic that is often routed through the CPU or restricted by ACS/IOMMU settings. Its lane rate is set by a backward-compatible general standard that must reach across long motherboard channels, so it doubles only about every three years (Gen5 32 GT/s, Gen6 64 GT/s). NVLink is a proprietary short-reach link co-designed with the GPU, so it can use many more lanes, faster SerDes and a lighter protocol tuned for cache-line-sized transactions and GPU atomics.",
       "這個前提只對一半：PCIe P2P 確實可以透過 BAR 映射讓 GPU 互相 load/store。但 PCIe 是以 root complex 為中心的樹狀架構，有嚴格的 ordering 規則、max payload 偏小（通常 256 到 512 B）、TLP header 額外負擔，而且 P2P 常常要繞經 CPU，或被 ACS/IOMMU 設定限制。它的 lane 速率由一個要向下相容、還要走長主機板走線的通用標準決定，大約三年才翻倍一次（Gen5 32 GT/s、Gen6 64 GT/s）。NVLink 是和 GPU 一起設計的私有短距離鏈路，可以用更多 lane、更快的 SerDes，以及針對 cache line 大小交易和 GPU atomic 優化的輕量協定。"
      ],
      "key": [
       "PCIe can do P2P load/store, but its tree topology, protocol overhead and standards cadence cap bandwidth and scale.",
       "PCIe 能做 P2P load/store，但樹狀拓樸、協定負擔和標準演進速度限制了頻寬與規模。"
      ],
      "trap": [
       "Claiming PCIe cannot do peer-to-peer at all is simply wrong and an interviewer will catch it.",
       "說 PCIe 完全不能做 peer-to-peer 是錯的，面試官一定會抓。"
      ]
     },
     {
      "q": [
       "Then what if we used Ethernet for scale-up instead, like UALink or Scale-Up Ethernet?",
       "那如果 scale-up 改用 Ethernet 呢？像 UALink 或 Scale-Up Ethernet 這類做法？"
      ],
      "a": [
       "That is a real direction: UALink 1.0 (2025) specifies a memory-semantic fabric on 200G lanes for up to 1,024 accelerators, and Broadcom pitches low-latency Ethernet switches for scale-up. The physical layer is essentially the same 200G PAM4 SerDes, so raw bandwidth can match; the hard part is the protocol: lossless credit-based flow control instead of drop-and-retransmit, small headers so 64 to 256 B transactions are not wasted, memory ordering and atomics, and end-to-end latency well under a microsecond. Classic RoCE through a NIC costs roughly 2 to 5 microseconds plus descriptor handling, fine for scale-out but too slow for fine-grained load/store. The trade-off is a multi-vendor, cheaper ecosystem versus a vertically integrated stack that already works at rack scale.",
       "這確實是業界方向：UALink 1.0（2025 年）定義了以 200G lane 為基礎、具記憶體語意的互連，最多支援 1,024 顆加速器；Broadcom 也在推低延遲的 scale-up Ethernet 交換器。實體層基本上是同一種 200G PAM4 SerDes，原始頻寬可以打平；難的是協定：要用 credit-based 的無損流控而不是丟包重傳、header 要夠小才不會浪費 64 到 256 B 的小交易、要支援記憶體 ordering 和 atomic，端到端延遲要遠低於 1 微秒。傳統 RoCE 經過 NIC 大約 2 到 5 微秒，還要處理 descriptor，做 scale-out 沒問題，做細粒度 load/store 就太慢。取捨在於多廠商、較便宜的生態系，對上已經能在整櫃規模運作的垂直整合方案。"
      ],
      "key": [
       "The SerDes is not the differentiator; the protocol is: lossless, lightweight headers, memory semantics, sub-microsecond latency.",
       "差異不在 SerDes，而在協定：無損、輕量 header、記憶體語意、次微秒延遲。"
      ],
      "trap": [
       "Saying Ethernet is just too slow ignores that the physical lanes are the same 200G SerDes.",
       "直接說「Ethernet 太慢」，忽略了兩者實體層其實是同一種 200G SerDes。"
      ]
     },
     {
      "q": [
       "Put a number on why NVL72 uses copper inside the rack instead of optics.",
       "給個數字：為什麼 NVL72 櫃內用銅線而不是光纖？"
      ],
      "a": [
       "Each GPU has about 7.2 Tb/s per direction of NVLink, which is nine 800G-equivalent ports. With optics you need a transceiver at both the GPU end and the switch end: 2 x 9 = 18 modules per GPU, times 72 GPUs is about 1,300 modules; at roughly 15 W each that is about 19 to 20 kW per rack, the power of more than ten extra GPUs, plus the module cost. Copper twinax at 200G PAM4 only reaches about 1 to 2 m, which is why the switch trays sit in the middle of the rack and the spine uses on the order of 5,000 cables. So copper reach is what sets the domain size: about one rack.",
       "每顆 GPU 的 NVLink 單向約 7.2 Tb/s，相當於 9 個 800G 埠。改用光纖的話，GPU 端和 switch 端都要一顆光模組：每顆 GPU 2 x 9 = 18 顆模組，乘 72 顆 GPU 約 1,300 顆；每顆約 15 W，整櫃就多出約 19 到 20 kW，等於十幾顆 GPU 的功耗，還沒算模組成本。200G PAM4 的銅纜 twinax 只能走約 1 到 2 公尺，所以 switch tray 放在機櫃中間，背板 spine 用了約 5,000 條線。也就是說，銅線距離決定了 domain 大小，大約就是一櫃。"
      ],
      "key": [
       "Shows the arithmetic: 18 modules x 72 GPUs x ~15 W is about 20 kW, and 1 to 2 m copper reach bounds the domain.",
       "算得出來：18 顆模組 x 72 顆 GPU x 約 15 W 約 20 kW，而 1 到 2 公尺的銅線距離限制了 domain 大小。"
      ],
      "trap": [
       "Saying copper is cheaper without the power arithmetic or the reach limit misses the actual design constraint.",
       "只說銅線比較便宜，沒有功耗計算也沒提距離限制，就沒講到真正的設計限制。"
      ]
     },
     {
      "q": [
       "Where does this break, and where is the industry heading?",
       "這套做法會在哪裡撞牆？業界接下來往哪走？"
      ],
      "a": [
       "Copper reach caps a scale-up domain at roughly one rack, and packing more GPUs per rack pushes rack power past about 120 kW, forcing liquid cooling and heavy power delivery. A large shared domain also raises blast radius: one bad cable or switch tray can degrade a 72-GPU job, so you need link-level retry, lane degradation and spare capacity. Next steps are larger domains (NVL144/NVL576-class) that will need optical scale-up, likely CPO, plus open alternatives (UALink, Ethernet-based scale-up) and NVLink being opened to third-party CPUs and accelerators. The system view: scale-up makes N GPUs behave like one big memory-shared machine, scale-out stays on Ethernet or InfiniBand, and the boundary moves with what copper and optics can deliver per watt.",
       "銅線距離把 scale-up domain 限制在大約一櫃，而每櫃塞更多 GPU 會讓整櫃功耗超過約 120 kW，必須上液冷和更粗的供電。大 domain 也代表故障影響範圍更大：一條壞線或一個 switch tray 就可能拖累整個 72 GPU 的 job，所以需要鏈路層重傳、lane 降級和備援容量。下一步是更大的 domain（NVL144、NVL576 這一級），勢必要用光學 scale-up，很可能是 CPO；另外還有開放陣營（UALink、Ethernet scale-up），以及 NVLink 開放給第三方 CPU 和加速器。系統層面來看：scale-up 是讓 N 顆 GPU 像一台共享記憶體的大機器，scale-out 留在 Ethernet 或 InfiniBand，兩者的分界會隨銅線與光學每瓦能提供的頻寬而移動。"
      ],
      "key": [
       "Domain size is a physics-and-power trade-off (copper reach, optics pJ/bit, rack power), and the scale-up/scale-out boundary keeps moving.",
       "domain 大小是物理和功耗的取捨（銅線距離、光學 pJ/bit、整櫃功耗），scale-up 和 scale-out 的分界持續在移動。"
      ],
      "trap": [
       "Treating a bigger domain as purely better while ignoring reliability and power.",
       "認為 domain 越大一定越好，忽略可靠度和功耗。"
      ]
     }
    ]
   },
   {
    "id": "allreduce",
    "px": "rack",
    "part": "spine",
    "title": [
     "Ring all-reduce vs tree all-reduce: when does each win?",
     "Ring all-reduce 和 tree all-reduce，各自在什麼情況下勝出？"
    ],
    "why": [
     "Whether you can reason with the alpha-beta cost model instead of memorized rules, and connect collective algorithms to network topology.",
     "看你能不能用 alpha-beta 成本模型推導，而不是背口訣，並且把 collective 演算法和網路拓樸連起來想。"
    ],
    "wrap": [
     "Using the alpha-beta model, ring all-reduce sends 2(N-1)/N x S per GPU, which is bandwidth-optimal, but pays 2(N-1) latency steps; trees pay only about log N steps, and pipelined double binary trees recover most of the bandwidth. The crossover is around S equals (N-1) x alpha x B: at 1,024 ranks, 10 us and 50 GB/s that is about 500 MB, so small messages at large scale want trees, while big buffers in an NVLink node want rings. Hierarchical collectives match bandwidth tiers, and in-network reduction like SHARP halves the bytes per GPU. In practice stragglers, cross-job contention and determinism matter, so you overlap communication with compute and keep tensor-parallel traffic inside the scale-up domain.",
     "用 alpha-beta 模型來看，ring all-reduce 每顆 GPU 送 2(N-1)/N x S，頻寬最佳，但要付 2(N-1) 步的延遲；tree 只要約 log N 步，pipelined double binary tree 還能拿回大部分頻寬。交叉點大約在 S = (N-1) x alpha x B：1,024 個 rank、10 us、50 GB/s 約是 500 MB，所以大規模小訊息用 tree，NVLink 機器內的大 buffer 用 ring。階層式 collective 對應不同頻寬層級，SHARP 這類網內 reduction 讓每顆 GPU 的傳輸量減半。實務上 straggler、跨 job 流量競爭和確定性都很重要，所以要讓通訊和計算重疊，並把 tensor parallel 流量留在 scale-up domain 內。"
    ],
    "layers": [
     {
      "q": [
       "Ring all-reduce vs tree all-reduce: when does each win?",
       "Ring all-reduce 和 tree all-reduce，各自在什麼情況下勝出？"
      ],
      "a": [
       "Model time as T = steps x alpha + bytes per GPU / B. Ring does reduce-scatter then all-gather in 2(N-1) steps, each GPU sending 2(N-1)/N x S bytes, which is bandwidth-optimal (approaching 2S/B) but has a latency term 2(N-1) x alpha that grows linearly with N. A tree needs only O(log N) steps, so it wins for small messages or very large N; a naive tree wastes bandwidth at the root, but pipelined double binary trees (as in NCCL) get close to full bandwidth. Rule of thumb: large messages and modest N favor ring; small messages or thousands of ranks favor tree.",
       "用 T = 步數 x alpha + 每顆 GPU 傳輸量 / B 來建模。Ring 先做 reduce-scatter 再做 all-gather，共 2(N-1) 步，每顆 GPU 送出 2(N-1)/N x S 位元組，頻寬是最佳的（趨近 2S/B），但延遲項 2(N-1) x alpha 會隨 N 線性成長。Tree 只要 O(log N) 步，所以小訊息或超大 N 時勝出；單純的 tree 在 root 會浪費頻寬，但 NCCL 用的 pipelined double binary tree 可以接近滿頻寬。經驗法則：大訊息、N 不大用 ring；小訊息或上千個 rank 用 tree。"
      ],
      "key": [
       "Writes the alpha-beta model: ring bandwidth term 2(N-1)/N x S/B, ring latency 2(N-1) x alpha, tree latency about log N.",
       "寫得出 alpha-beta 模型：ring 頻寬項 2(N-1)/N x S/B、延遲項 2(N-1) x alpha，tree 延遲約 log N。"
      ],
      "trap": [
       "Saying tree is always faster because of log N ignores the bandwidth term, which dominates for large gradients.",
       "說 tree 一定比較快因為是 log N，忽略了大梯度時主導的是頻寬項。"
      ]
     },
     {
      "q": [
       "Why is the ring's bandwidth term 2(N-1)/N, and why is that optimal?",
       "為什麼 ring 的頻寬項是 2(N-1)/N？為什麼說它是最佳的？"
      ],
      "a": [
       "In reduce-scatter the buffer is cut into N chunks; over N-1 steps each GPU sends one chunk of S/N to its neighbor and adds what it receives, ending with one fully reduced chunk. All-gather then circulates the reduced chunks for another N-1 steps. Total sent per GPU is 2(N-1) x S/N. As a lower bound, each GPU must ship out the (N-1)/N of its data that others reduce and must receive the (N-1)/N of the result it does not own, so about 2S(N-1)/N per GPU is the minimum on point-to-point links; ring hits it with every link busy every step.",
       "Reduce-scatter 把 buffer 切成 N 塊；N-1 步中每顆 GPU 每步送一塊 S/N 給鄰居，並把收到的累加，最後每顆各持有一塊完整 reduce 好的資料。接著 all-gather 再花 N-1 步把結果傳一圈。每顆 GPU 總共送出 2(N-1) x S/N。從下界來看，每顆 GPU 至少要送出別人負責 reduce 的那 (N-1)/N 資料，也至少要收到自己沒負責的那 (N-1)/N 結果，所以在點對點鏈路上每顆約 2S(N-1)/N 就是最低值；ring 剛好達到，而且每一步每條鏈路都在忙。"
      ],
      "key": [
       "Ring keeps every link busy and meets the 2(N-1)/N lower bound for point-to-point all-reduce.",
       "Ring 讓每條鏈路都滿載，而且達到點對點 all-reduce 的 2(N-1)/N 下界。"
      ],
      "trap": [
       "Confusing it with all-gather or claiming each GPU sends N x S bytes.",
       "跟 all-gather 搞混，或說每顆 GPU 要送 N x S 位元組。"
      ]
     },
     {
      "q": [
       "Put a number on it: where's the crossover?",
       "給個數字：交叉點在哪？"
      ],
      "a": [
       "Take N = 1,024 ranks on 400G NICs (B about 50 GB/s) with alpha about 10 microseconds: the ring latency term is 2 x 1,023 x 10 us, about 20 ms. For a 1 MB message the bandwidth term is 2 x 1 MB / 50 GB/s, about 40 us, so the ring is hundreds of times latency-bound, while a tree's 2 x log2(1024) x 10 us is about 200 us. They cross when 2(N-1) x alpha equals 2S/B, i.e. S is about (N-1) x alpha x B = 1,023 x 10 us x 50 GB/s, about 500 MB. Inside an 8-GPU NVLink node (B about 900 GB/s), a 1 GB all-reduce takes about 2 x 7/8 x 1 GB / 900 GB/s, roughly 1.9 ms, and the ring's 14 latency steps of a few microseconds barely matter.",
       "假設 N = 1,024 個 rank、400G NIC（B 約 50 GB/s）、alpha 約 10 微秒：ring 延遲項是 2 x 1,023 x 10 us，約 20 ms。1 MB 訊息的頻寬項是 2 x 1 MB / 50 GB/s，約 40 us，所以 ring 完全被延遲卡住，差了好幾百倍；tree 則是 2 x log2(1024) x 10 us，約 200 us。兩者在 2(N-1) x alpha = 2S/B 時交叉，也就是 S 約等於 (N-1) x alpha x B = 1,023 x 10 us x 50 GB/s，約 500 MB。換到 8 顆 GPU 的 NVLink 機器內（B 約 900 GB/s），1 GB 的 all-reduce 約 2 x 7/8 x 1 GB / 900 GB/s，約 1.9 ms，ring 那 14 步、每步幾微秒的延遲幾乎可以忽略。"
      ],
      "key": [
       "Derives the crossover S about (N-1) x alpha x B instead of reciting a rule.",
       "能推出交叉點 S 約等於 (N-1) x alpha x B，而不是背規則。"
      ],
      "trap": [
       "Quoting one timing number without saying which term dominates.",
       "只丟一個時間數字，卻說不出是哪一項在主導。"
      ]
     },
     {
      "q": [
       "What if we change the topology: go hierarchical, or let the switch do the reduction?",
       "那如果換拓樸呢？做階層式，或讓 switch 來做 reduction？"
      ],
      "a": [
       "Hierarchical: reduce-scatter over NVLink inside each 8-GPU node, all-reduce only 1/8 of the data across nodes on the slower NICs, then all-gather over NVLink; the inter-node step has N/8 ranks and 1/8 the bytes, cutting both terms. In-network reduction (InfiniBand SHARP, NVLink SHARP) lets the switch sum the data: each GPU sends S once and receives S once, so the bandwidth term drops from about 2S/B to S/B, roughly 2x, and latency becomes about one switch round trip. The catch is that the switch must support the datatype and accumulation precision (FP32/BF16), has limited buffering for in-flight reductions, and its summation order changes the result bits.",
       "階層式：先在每台 8 GPU 機器內用 NVLink 做 reduce-scatter，跨機器時在較慢的 NIC 上只 all-reduce 1/8 的資料，最後再用 NVLink 做 all-gather；跨機那一段 rank 數變 N/8、資料量變 1/8，兩項成本都下降。網內運算（InfiniBand SHARP、NVLink SHARP）讓 switch 直接做加總：每顆 GPU 只送 S 一次、收 S 一次，頻寬項從約 2S/B 降到 S/B，大約快 2 倍，延遲也只剩約一次 switch 來回。代價是 switch 必須支援該資料型別和累加精度（FP32/BF16）、進行中的 reduction 緩衝有限，而且加總順序會改變結果的位元。"
      ],
      "key": [
       "Hierarchy matches the algorithm to bandwidth tiers; in-network reduction halves the bytes each GPU moves.",
       "階層式讓演算法對應不同頻寬層級；網內 reduction 讓每顆 GPU 傳的資料量減半。"
      ],
      "trap": [
       "Thinking in-network reduction mainly lowers latency; the main win is halving bytes on the wire.",
       "以為網內 reduction 主要是降延遲，其實最大的好處是線上傳輸量減半。"
      ]
     },
     {
      "q": [
       "Where does all of this break in a real training cluster?",
       "在真實訓練叢集裡，這些會在哪裡出問題？"
      ],
      "a": [
       "A ring is only as fast as its slowest link, so one degraded link, congested port or straggler GPU slows every step; trees spread the pain differently but still stall. At scale, collectives from different parallelism dimensions (TP, PP, DP, EP) and different jobs collide in the network, so topology-aware placement and congestion control matter as much as the algorithm. Floating-point addition is not associative, so switching algorithms or using in-network reduction changes bits and hurts reproducibility. The senior view: hide communication by overlapping it with compute (gradient buckets, FSDP reduce-scatter during backward), keep latency-sensitive tensor-parallel traffic inside the NVLink domain, and push data-parallel traffic to scale-out with hierarchical and in-network collectives.",
       "Ring 的速度取決於最慢的那條鏈路，只要一條鏈路降速、一個 port 壅塞或一顆 GPU 拖慢，每一步都跟著慢；tree 把影響分散的方式不同，但一樣會卡。規模一大，不同平行維度（TP、PP、DP、EP）和不同 job 的 collective 會在網路裡互撞，所以拓樸感知的排程和壅塞控制跟演算法一樣重要。浮點加法沒有結合律，換演算法或用網內 reduction 都會改變位元，影響可重現性。資深的看法是：讓通訊和計算重疊（梯度分桶、backward 時做 FSDP reduce-scatter），把對延遲敏感的 tensor parallel 流量留在 NVLink domain 內，data parallel 流量則丟到 scale-out，搭配階層式和網內 collective。"
      ],
      "key": [
       "Mentions stragglers, contention between parallelism dimensions, determinism, and overlapping communication with compute.",
       "有提到 straggler、平行維度間的流量競爭、確定性，以及通訊和計算重疊。"
      ],
      "trap": [
       "Treating collective choice as a pure algorithm question and ignoring the network and the training schedule.",
       "把 collective 選擇當成純演算法問題，忽略網路狀況和訓練排程。"
      ]
     }
    ]
   },
   {
    "id": "roofline",
    "px": "gpu",
    "part": "die",
    "title": [
     "Your matmul kernel reaches only 30% of peak FLOPS. Why, and how do you find out?",
     "你的 matmul kernel 只跑到峰值 FLOPS 的 30%，為什麼？你會怎麼查？"
    ],
    "why": [
     "Whether you diagnose performance from first principles (roofline, arithmetic intensity, measured counters) before reaching for tuning tricks.",
     "看你是否先用第一原理（roofline、運算強度、實測 counter）診斷效能，而不是一開始就亂調參數。"
    ],
    "wrap": [
     "I start with the roofline: on an H100 the ridge is about 990 TFLOPS / 3.35 TB/s, roughly 300 FLOP/byte, and Nsight Compute tells me whether DRAM or the tensor pipes are saturated. A skinny decode GEMM at batch 16 has an intensity of about 16, so its ceiling is around 5% of peak and 30% would be great; the fix is batching. For a large square GEMM, I check that tiles are big enough, bm x bn / (bm + bn), with L2 reuse, and that TMA and warp-specialized pipelines keep tensor cores fed. Then I look at wave quantization, where 140 tiles on 132 SMs gives about 53% efficiency, and at clock throttling. Once on the roofline, I stop tuning and change the workload: fusion, FP8, overlap, because end-to-end MFU is usually 35 to 50%.",
     "我會先畫 roofline：H100 的轉折點約 990 TFLOPS / 3.35 TB/s，大概 300 FLOP/byte，再用 Nsight Compute 看是 DRAM 還是 tensor pipe 滿了。batch 16 的細長 decode GEMM 運算強度只有約 16，上限約峰值的 5%，能到 30% 已經很好，該做的是加大 batch。如果是大的正方形 GEMM，就檢查 tile 是否夠大（bm x bn / (bm + bn)）、有沒有 L2 重用，以及 TMA 和 warp specialization 的 pipeline 是否讓 tensor core 吃飽。接著看 wave 量化，例如 132 個 SM 跑 140 個 tile 效率只有約 53%，還有時脈降頻。一旦貼到 roofline 就停止調 kernel，改從工作負載下手：fusion、FP8、通訊重疊，因為端到端 MFU 通常只有 35 到 50%。"
    ],
    "layers": [
     {
      "q": [
       "Your matmul kernel reaches only 30% of peak FLOPS. Why, and how do you find out?",
       "你的 matmul kernel 只跑到峰值 FLOPS 的 30%，為什麼？你會怎麼查？"
      ],
      "a": [
       "First decide whether it is memory-bound or compute-bound with a roofline: attainable FLOPS = min(peak, arithmetic intensity x memory bandwidth). On an H100 SXM, about 990 dense BF16 TFLOPS divided by about 3.35 TB/s of HBM gives a ridge point near 300 FLOP/byte. Then profile with Nsight Compute: compare achieved DRAM bandwidth percent with tensor-pipe utilization, and read the warp stall reasons. If DRAM is near 100%, the kernel is memory-bound and 30% may already be the ceiling; if neither is saturated, the problem is latency, tiling, pipelining or tail effects.",
       "先用 roofline 判斷是 memory-bound 還是 compute-bound：可達 FLOPS = min(峰值, 運算強度 x 記憶體頻寬)。以 H100 SXM 為例，dense BF16 約 990 TFLOPS 除以 HBM 約 3.35 TB/s，轉折點大約在 300 FLOP/byte。接著用 Nsight Compute 量測：比較 DRAM 頻寬使用率和 tensor pipe 使用率，再看 warp stall 原因。如果 DRAM 接近 100%，就是 memory-bound，30% 可能已經是天花板；如果兩者都沒滿，問題就在延遲、tiling、pipeline 或尾端效應。"
      ],
      "key": [
       "Starts from the roofline and measured counters, not guesses.",
       "從 roofline 和實測 counter 出發，不是用猜的。"
      ],
      "trap": [
       "Jumping straight to raising occupancy without first checking whether the kernel is memory-bound.",
       "還沒確認是不是 memory-bound，就直接說要提高 occupancy。"
      ]
     },
     {
      "q": [
       "Why would a matmul be memory-bound? Isn't GEMM the textbook compute-bound kernel?",
       "Matmul 怎麼會是 memory-bound？GEMM 不是教科書上的 compute-bound 範例嗎？"
      ],
      "a": [
       "Only when it is large and roughly square. For an M x K times K x N BF16 GEMM, FLOPs = 2MNK and minimum bytes are about 2(MK + KN + MN); for square n that is about n/3 FLOP/byte, so n = 4,096 gives about 1,365 FLOP/B, far above the ridge. But LLM decode with batch M = 16 gives about 2 x 16 x K x N / (2 x K x N) = 16 FLOP/B, so the ceiling is 16 x 3.35 TB/s, about 54 TFLOPS or roughly 5% of peak. So the premise is only partly right: for skinny GEMMs 30% would be excellent, and the fix is bigger batches, not kernel tuning.",
       "只有在矩陣夠大、形狀接近正方形時才是。M x K 乘 K x N 的 BF16 GEMM，FLOPs = 2MNK，最少搬運量約 2(MK + KN + MN) 位元組；正方形 n 的話約 n/3 FLOP/byte，n = 4,096 約 1,365 FLOP/B，遠高於轉折點。但 LLM decode 時 batch M = 16，運算強度約 2 x 16 x K x N / (2 x K x N) = 16 FLOP/B，上限只有 16 x 3.35 TB/s，約 54 TFLOPS，大概峰值的 5%。所以題目前提只對一半：細長型 GEMM 能到 30% 已經很好了，該做的是加大 batch，而不是調 kernel。"
      ],
      "key": [
       "Computes arithmetic intensity from the shape and shows skinny GEMMs are memory-bound.",
       "能從矩陣形狀算出運算強度，說明細長型 GEMM 是 memory-bound。"
      ],
      "trap": [
       "Assuming every GEMM should approach peak regardless of shape.",
       "以為不管什麼形狀的 GEMM 都應該接近峰值。"
      ]
     },
     {
      "q": [
       "OK, it's a big square GEMM and still at 30%. What would you change?",
       "好，假設是大的正方形 GEMM，還是只有 30%，你會改什麼？"
      ],
      "a": [
       "Check tiling first: a threadblock tile of bm x bn reads (bm + bn) x bk elements to do 2 x bm x bn x bk FLOPs, so in BF16 its intensity is about bm x bn / (bm + bn) FLOP/byte; 128 x 128 gives 64 and 256 x 128 gives about 85, so you need large tiles plus L2 reuse (swizzled rasterization so neighboring CTAs share A and B tiles) to stay above the ridge. Then check the pipeline: on Hopper you want TMA async copies, multi-stage shared-memory buffers and warp-specialized producer and consumer warps so tensor cores never wait on loads. Also check shared-memory bank conflicts, register spills and the epilogue.",
       "先看 tiling：一個 bm x bn 的 threadblock tile 讀 (bm + bn) x bk 個元素，做 2 x bm x bn x bk 次運算，BF16 下運算強度約 bm x bn / (bm + bn) FLOP/byte；128 x 128 是 64，256 x 128 約 85，所以要用大 tile 加上 L2 重用（swizzle 排列讓相鄰 CTA 共用 A、B tile）才能壓過轉折點。再看 pipeline：Hopper 上要用 TMA 非同步搬運、多級 shared memory buffer，以及 warp specialization 的 producer/consumer warp，讓 tensor core 不用等資料。另外也要檢查 shared memory bank conflict、register spill 和 epilogue。"
      ],
      "key": [
       "Ties tile size to on-chip arithmetic intensity and uses async pipelining to overlap loads with MMA.",
       "能把 tile 大小和晶片內運算強度連起來，並用非同步 pipeline 讓搬資料和 MMA 重疊。"
      ],
      "trap": [
       "Saying maximize occupancy; high-performance GEMMs often run at low occupancy with large tiles by design.",
       "說要把 occupancy 拉滿；高效能 GEMM 常常刻意用大 tile、低 occupancy。"
      ]
     },
     {
      "q": [
       "Put a number on tail effects. What if the matrix size doesn't divide nicely?",
       "給個數字算尾端效應。如果矩陣大小切不整齊呢？"
      ],
      "a": [
       "With 132 SMs and one 128 x 128 tile per SM at a time, a 4,096 x 4,096 output has 32 x 32 = 1,024 tiles, i.e. 1,024 / 132 = 7.76 waves; the last wave is 76% full, so the loss is about (8 - 7.76) / 8, roughly 3%. But 140 tiles need 2 waves with the second only 8/132, about 6% full, so efficiency is about 140 / 264, roughly 53%. Fixes are stream-K or split-K (split the K dimension so leftover work spreads across all SMs), persistent kernels, or a different tile shape. Also remember that peak assumes boost clock: if the GPU power-throttles from about 1.98 GHz to 1.6 GHz you lose about 20% before any software problem.",
       "以 132 個 SM、每個 SM 一次一個 128 x 128 tile 來算，4,096 x 4,096 的輸出有 32 x 32 = 1,024 個 tile，也就是 1,024 / 132 = 7.76 個 wave；最後一個 wave 只滿 76%，損失約 (8 - 7.76) / 8，大約 3%。但如果是 140 個 tile，就要 2 個 wave，第二個只有 8/132，約 6% 是滿的，效率約 140 / 264，大概 53%。解法有 stream-K 或 split-K（切 K 維度把剩下的工作分散到所有 SM）、persistent kernel，或換 tile 形狀。另外峰值是以 boost 時脈計算的：如果 GPU 因功耗限制從約 1.98 GHz 降到 1.6 GHz，軟體還沒出問題就先少了約 20%。"
      ],
      "key": [
       "Computes waves = tiles / SMs and shows quantization can nearly halve efficiency; remembers clock throttling.",
       "會算 wave = tile 數 / SM 數，說明量化效應可能讓效率接近腰斬，也記得時脈降頻。"
      ],
      "trap": [
       "Ignoring wave quantization and power throttling when explaining a gap to peak.",
       "解釋和峰值的落差時，忽略 wave 量化和功耗降頻。"
      ]
     },
     {
      "q": [
       "What's the senior-level view: when do you stop tuning the kernel?",
       "資深的角度來看：什麼時候該停止調 kernel？"
      ],
      "a": [
       "Once you sit on the roofline, the kernel is no longer the problem; the workload is. Further gains come from raising arithmetic intensity (batching, operator fusion), lower precision (FP8 doubles peak and halves bytes), overlapping communication, and cutting launch overhead with CUDA Graphs. End-to-end MFU for large training is typically around 35 to 50% because of communication, pipeline bubbles and memory-bound ops like norms and softmax, so one GEMM at 80% does not mean the job is. The trend is CUTLASS/CuTe and Triton templates, compiler-generated fused kernels (FlashAttention-style), and hardware like TMA and async tensor cores that make the memory pipeline explicit.",
       "一旦已經貼在 roofline 上，問題就不在 kernel，而在工作負載本身。接下來的收益要靠提高運算強度（加大 batch、operator fusion）、降低精度（FP8 讓峰值翻倍、資料量減半）、通訊重疊，以及用 CUDA Graphs 減少 launch 負擔。大型訓練的端到端 MFU 通常只有約 35 到 50%，因為有通訊、pipeline bubble，以及 norm、softmax 這類 memory-bound 運算，所以單一 GEMM 跑到 80% 不代表整個 job 也是。趨勢是 CUTLASS/CuTe、Triton 範本、編譯器自動產生的 fused kernel（像 FlashAttention），以及 TMA、非同步 tensor core 這類把記憶體 pipeline 顯性化的硬體。"
      ],
      "key": [
       "Distinguishes kernel efficiency from end-to-end MFU and knows when to change the workload instead of the kernel.",
       "能區分 kernel 效率和端到端 MFU，知道什麼時候該改工作負載而不是改 kernel。"
      ],
      "trap": [
       "Promising to reach 100% of peak, which ignores power limits and the rest of the model.",
       "保證能跑到 100% 峰值，忽略了功耗限制和模型其他部分。"
      ]
     }
    ]
   },
   {
    "id": "lowprec",
    "px": "gpu",
    "part": "die",
    "title": [
     "Why do AI chips push to FP8 and FP4?",
     "為什麼 AI 晶片一直往 FP8、FP4 推？"
    ],
    "why": [
     "Whether you understand the hardware economics of precision (area, energy, bytes) and the numerical tricks that make it work, including where it fails.",
     "看你是否懂精度背後的硬體經濟學（面積、能耗、搬運量），以及讓它可行的數值技巧和失效點。"
    ],
    "wrap": [
     "AI chips push to FP8 and FP4 because multiplier area scales roughly with significand width squared and every halving of bits halves bytes moved, giving about 2x throughput per step and, for decode, close to 4x tokens per second from BF16 to FP4. It works because of block scaling: MXFP4 at 4.25 bits and NVFP4 at 4.5 bits per value, with FP32 accumulation and sensitive ops kept in higher precision. It breaks on outliers, gradient range and long accumulations, which is why FP8 training is mainstream while FP4 is solid for inference and still maturing for training. At the system level, cheap MACs shift the bottleneck to data movement, so formats, memory and communication must be co-designed.",
     "AI 晶片推 FP8、FP4 是因為乘法器面積大致跟尾數位寬平方成正比，而每減半位寬就減半搬運量，每一步約 2 倍吞吐，decode 從 BF16 到 FP4 的 token/s 接近 4 倍。能用是靠區塊縮放：MXFP4 每值 4.25 bit、NVFP4 每值 4.5 bit，搭配 FP32 累加，敏感運算留在高精度。會壞在離群值、梯度範圍和長累加，所以 FP8 訓練已是主流，FP4 在推論成熟、訓練還在發展中。系統層面上，MAC 變便宜後瓶頸轉到資料搬運，格式、記憶體和通訊必須一起協同設計。"
    ],
    "layers": [
     {
      "q": [
       "Why do AI chips push to FP8 and FP4?",
       "為什麼 AI 晶片一直往 FP8、FP4 推？"
      ],
      "a": [
       "Three reasons: compute density, memory bandwidth and capacity, and energy. A multiplier's area and energy scale roughly with the square of the significand width, so going from BF16 (8-bit significand) to FP8 E4M3 (4-bit) shrinks the multiplier about 4x, and vendors deliver about 2x throughput per halving of bits (H100: about 990 TFLOPS dense BF16 vs about 1,980 FP8). Halving bits also halves bytes read from HBM and doubles how many weights fit, which matters most for memory-bound LLM decode. Neural networks tolerate the extra noise as long as scaling is handled carefully.",
       "三個原因：運算密度、記憶體頻寬與容量、能耗。乘法器的面積和能耗大致跟尾數位寬的平方成正比，從 BF16（8 位尾數）降到 FP8 E4M3（4 位）乘法器約小 4 倍，廠商實際上每減半位寬就給約 2 倍吞吐（H100 dense BF16 約 990 TFLOPS，FP8 約 1,980）。位寬減半也讓 HBM 搬運量減半、可放的權重數翻倍，這對 memory-bound 的 LLM decode 最關鍵。只要 scaling 處理得當，神經網路可以容忍多出來的雜訊。"
      ],
      "key": [
       "Covers multiplier area, bytes moved and energy, and notes that tolerance depends on scaling.",
       "涵蓋乘法器面積、搬運量和能耗，並指出容忍度取決於 scaling。"
      ],
      "trap": [
       "Saying lower precision is just faster, without explaining it is both MAC area and memory bytes.",
       "只說精度低比較快，沒講清楚是 MAC 面積和記憶體搬運量兩方面。"
      ]
     },
     {
      "q": [
       "Why does it work at all? 4 bits gives you only 16 values.",
       "為什麼這樣還能用？4 位元只有 16 個值。"
      ],
      "a": [
       "Because values are scaled per small block. FP4 E2M1 can only represent plus or minus 0, 0.5, 1, 1.5, 2, 3, 4 and 6, but with microscaling each block shares a scale: MXFP4 uses blocks of 32 with an 8-bit power-of-two scale (E8M0), and NVFP4 uses blocks of 16 with an FP8 E4M3 scale plus a per-tensor FP32 scale. The scale captures dynamic range and the 4-bit values capture the local shape. Accumulation stays in FP32 or at least higher precision, and sensitive ops like softmax and normalization, and often the first and last layers, stay in BF16 or FP32.",
       "因為是以小區塊為單位做縮放。FP4 E2M1 只能表示正負 0、0.5、1、1.5、2、3、4、6，但 microscaling 讓每個區塊共用一個 scale：MXFP4 是 32 個元素共用一個 8 位元、2 的冪次 scale（E8M0），NVFP4 是 16 個元素共用一個 FP8 E4M3 scale，再加一個 per-tensor 的 FP32 scale。scale 負責動態範圍，4 位元值負責區塊內的相對形狀。累加維持在 FP32 或至少更高精度，softmax、normalization 這類敏感運算，以及常見的第一層和最後一層，則留在 BF16 或 FP32。"
      ],
      "key": [
       "Explains block scaling (MX, NVFP4) and higher-precision accumulation.",
       "能解釋區塊縮放（MX、NVFP4）和高精度累加。"
      ],
      "trap": [
       "Thinking FP4 tensors are used raw without scale factors.",
       "以為 FP4 張量是不帶 scale 直接拿來算。"
      ]
     },
     {
      "q": [
       "Put a number on the benefit and the overhead.",
       "給個數字算好處和額外負擔。"
      ],
      "a": [
       "Storage: MXFP4 costs 4 + 8/32 = 4.25 bits per value and NVFP4 costs 4 + 8/16 = 4.5 bits, versus 16 for BF16, so about 3.5x smaller. A 70B-parameter model shrinks from 140 GB in BF16 to 70 GB in FP8 and roughly 37 to 40 GB in FP4, so it fits on one GPU instead of two. Small-batch decode is bandwidth-bound: at about 8 TB/s of HBM, one pass over 140 GB takes about 17.5 ms (about 57 steps/s), while 37 GB takes about 4.6 ms (about 215 steps/s), close to 4x more tokens per second.",
       "儲存：MXFP4 每個值 4 + 8/32 = 4.25 bit，NVFP4 是 4 + 8/16 = 4.5 bit，BF16 是 16 bit，約小 3.5 倍。70B 參數的模型，BF16 要 140 GB，FP8 是 70 GB，FP4 約 37 到 40 GB，從兩顆 GPU 變成一顆就放得下。小 batch 的 decode 受限於頻寬：HBM 約 8 TB/s，掃一遍 140 GB 約 17.5 ms（約每秒 57 步），37 GB 約 4.6 ms（約每秒 215 步），每秒 token 數接近 4 倍。"
      ],
      "key": [
       "Includes scale-factor overhead in bits per value and converts bytes into decode tokens per second.",
       "算每個值的 bit 數時有含 scale 負擔，並把資料量換算成 decode 的 token/s。"
      ],
      "trap": [
       "Forgetting scale overhead, or claiming exactly 4x without justification.",
       "忘了 scale 的額外負擔，或沒根據就說剛好 4 倍。"
      ]
     },
     {
      "q": [
       "Then why not go to FP2 or binary? Where does it break?",
       "那為什麼不乾脆降到 FP2 或二值？會在哪裡壞掉？"
      ],
      "a": [
       "Quantization noise rises about 6 dB per bit removed, and outliers are the real killer: LLM activations have a few channels 100x larger than the rest, which blow up a block's scale and crush neighbors to zero. Gradients need wide range (E5M2 in FP8 backward), and long dot products with K in the thousands accumulate rounding error unless the accumulator is wide. In practice FP8 training is in production and FP4 is solid for inference (often weight-only or W4A8), while full FP4 training has been demonstrated but needs tricks like stochastic rounding, random Hadamard transforms and keeping some layers in higher precision. So the premise that FP4 is used everywhere is only partly true. Below about 4 bits, the accuracy loss usually outweighs the gain except for ternary or binary models trained that way from scratch.",
       "每少 1 bit 量化雜訊大約增加 6 dB，真正致命的是離群值：LLM 的 activation 有少數 channel 比其他大 100 倍，會把整個區塊的 scale 撐大，其他值全被壓成 0。梯度需要大動態範圍（FP8 backward 用 E5M2），K 上千的長內積如果累加器不夠寬，捨入誤差會累積。實務上 FP8 訓練已經量產使用，FP4 在推論上很成熟（常見 weight-only 或 W4A8），完整的 FP4 訓練雖然已有展示，但要靠 stochastic rounding、隨機 Hadamard 轉換，以及部分層保留高精度等技巧。所以「FP4 已經全面使用」這個前提只對一半。低於約 4 bit 時，精度損失通常大於好處，除非是一開始就照三值或二值設計訓練的模型。"
      ],
      "key": [
       "Names outliers, gradient range, accumulation error, and the inference-versus-training gap.",
       "能點出離群值、梯度範圍、累加誤差，以及推論和訓練的落差。"
      ],
      "trap": [
       "Claiming FP4 is a drop-in replacement for training today with no accuracy cost.",
       "說 FP4 現在就能無痛取代訓練精度、沒有精度損失。"
      ]
     },
     {
      "q": [
       "What's the system-level view for a chip architect?",
       "從晶片架構師的系統角度怎麼看？"
      ],
      "a": [
       "Lower precision moves the bottleneck: once MACs are cheap, energy and time go to data movement (an HBM access costs a few pJ per bit, far more than an FP4 multiply), so compressing weights, KV cache and communication matters as much as the tensor core. Chips must support many formats (FP8 E4M3/E5M2, MXFP6/MXFP4, NVFP4, INT8) with hardware scaling, which costs area and verification effort, and software must handle calibration and format choice per layer. The trend is co-design: formats standardized through the OCP MX spec, quantization-aware training, and quantized KV caches and FP8 collectives.",
       "精度降低會讓瓶頸轉移：MAC 變便宜之後，能耗和時間都花在資料搬運上（存取 HBM 每 bit 要幾 pJ，遠高於一次 FP4 乘法），所以壓縮權重、KV cache 和通訊跟 tensor core 一樣重要。晶片要支援很多格式（FP8 E4M3/E5M2、MXFP6/MXFP4、NVFP4、INT8）並內建 scaling 硬體，這會吃面積和驗證成本，軟體還得處理校正和逐層選格式。趨勢是軟硬體協同設計：透過 OCP MX 規格標準化格式、quantization-aware training，以及 KV cache 量化和 FP8 collective。"
      ],
      "key": [
       "Sees precision as whole-system co-design across formats, memory, communication and software.",
       "把精度當成格式、記憶體、通訊、軟體一起協同設計的系統問題。"
      ],
      "trap": [
       "Viewing low precision only as a tensor-core feature.",
       "只把低精度當成 tensor core 的功能。"
      ]
     }
    ]
   },
   {
    "id": "cpo",
    "px": "cpo",
    "part": "o_pic",
    "title": [
     "Why move optics into the switch package (co-packaged optics)?",
     "為什麼要把光學元件搬進 switch 的封裝裡（co-packaged optics）？"
    ],
    "why": [
     "Whether you know where the power goes in an optical link (electrical channel, SerDes, DSP) and can weigh CPO against serviceability and LPO.",
     "看你是否知道光鏈路的功耗花在哪（電通道、SerDes、DSP），並能把 CPO 和可維護性、LPO 放在一起權衡。"
    ],
    "wrap": [
     "CPO exists because driving 512 high-speed lanes across tens of centimeters of PCB to pluggables costs long-reach SerDes plus a DSP per module, about 15 W per 800G or roughly 20 pJ/bit. Putting the optical engine millimeters from the ASIC cuts loss to a few dB and removes the DSP, around 5 pJ/bit, so a 51.2T switch drops from about 1 kW of optics to about 250 W, megawatts across a large cluster. LPO is the lower-risk middle step, halving module power while keeping pluggables, but its margin shrinks at 200G lanes. CPO's costs are serviceability, yield and test, and thermal design, so lasers stay external; it starts in scale-out switches and heads toward optical scale-up I/O.",
     "CPO 的理由是：要把 512 條高速 lane 經過幾十公分 PCB 推到 pluggable，需要長距離 SerDes 加上每顆模組一顆 DSP，800G 約 15 W，約 20 pJ/bit。把光引擎放到離 ASIC 幾毫米處，損耗降到幾 dB 並省掉 DSP，約 5 pJ/bit，51.2T switch 的光學從約 1 kW 降到約 250 W，大叢集就是 MW 等級。LPO 是風險較低的中間步，保留 pluggable 而模組功耗減半，但到 200G lane 餘裕會變小。CPO 的代價是可維護性、良率測試和散熱設計，所以雷射維持外置；它先用在 scale-out switch，再走向 scale-up 的光 I/O。"
    ],
    "layers": [
     {
      "q": [
       "Why move optics into the switch package (co-packaged optics)?",
       "為什麼要把光學元件搬進 switch 的封裝裡（co-packaged optics）？"
      ],
      "a": [
       "Because the electrical path from the switch ASIC to a front-panel pluggable has become the power and density bottleneck. A 51.2 Tb/s switch has 512 lanes of 100G (or 256 of 200G) that must drive tens of centimeters of PCB and connectors to the faceplate, so the ASIC needs long-reach SerDes and each pluggable needs a DSP; an 800G pluggable burns about 15 W, roughly 18 to 20 pJ/bit. CPO puts the optical engine millimeters from the ASIC so the SerDes only drives a short, low-loss channel and the module DSP disappears, cutting optics power roughly 3x by vendor claims, to about 5 to 7 pJ/bit. It also frees the faceplate, since only fibers leave the box.",
       "因為從 switch ASIC 到前面板 pluggable 的電通道，已經成為功耗和密度的瓶頸。51.2 Tb/s 的 switch 有 512 條 100G lane（或 256 條 200G），要推動幾十公分的 PCB 和連接器才到面板，ASIC 必須用長距離 SerDes，每顆 pluggable 還要一顆 DSP；一顆 800G 模組約 15 W，約 18 到 20 pJ/bit。CPO 把光引擎放在離 ASIC 幾毫米的地方，SerDes 只要推一段短而低損耗的通道，模組 DSP 也省掉了，依廠商說法光學功耗約降 3 倍，到約 5 到 7 pJ/bit。面板也空出來，因為出機箱的只剩光纖。"
      ],
      "key": [
       "The power is in the electrical channel and DSP; CPO shortens the channel to remove them.",
       "功耗在電通道和 DSP，CPO 是把通道縮短來省掉它們。"
      ],
      "trap": [
       "Saying CPO makes light faster or mainly cuts latency; it is about pJ/bit and density.",
       "說 CPO 讓光更快或主要是降延遲；重點其實是 pJ/bit 和密度。"
      ]
     },
     {
      "q": [
       "Why does a long electrical trace cost so much power?",
       "為什麼長的電走線這麼耗電？"
      ],
      "a": [
       "Loss at Nyquist grows with frequency and length: at 100G PAM4 per lane (about 26.5 GHz Nyquist), a long host channel can lose 25 to 35 dB, so the SerDes needs strong transmit equalization plus CTLE, DFE and often an ADC/DSP receiver, and the module needs another DSP to retime. Each doubling of lane rate roughly doubles loss per inch, so 200G lanes make it worse. In CPO the channel to the optical engine is millimeters to a couple of centimeters with only a few dB of loss, so a simple, low-power short-reach SerDes is enough.",
       "在 Nyquist 頻率的損耗會隨頻率和長度增加：每 lane 100G PAM4（Nyquist 約 26.5 GHz）時，長的主機通道損耗可達 25 到 35 dB，SerDes 需要很強的發射端等化，加上 CTLE、DFE，常常還要 ADC/DSP 接收器，模組端又要一顆 DSP 重新 retime。lane 速率每翻倍，每英吋損耗大約也翻倍，所以 200G lane 更辛苦。CPO 裡到光引擎的通道只有幾毫米到兩三公分，損耗只有幾 dB，用簡單、低功耗的短距離 SerDes 就夠。"
      ],
      "key": [
       "Connects Nyquist frequency and dB loss to equalization and DSP power.",
       "把 Nyquist 頻率、dB 損耗和等化、DSP 功耗連起來。"
      ],
      "trap": [
       "Saying the power is all in the laser; much of it is in SerDes and DSP.",
       "說功耗都在雷射；其實很大一部分在 SerDes 和 DSP。"
      ]
     },
     {
      "q": [
       "Put a number on the switch-level saving.",
       "給個數字算 switch 層級省多少。"
      ],
      "a": [
       "A 51.2T switch with pluggables: 64 x 800G modules at about 15 W is about 960 W of optics, on top of the ASIC's long-reach SerDes. With CPO at about 5 pJ/bit: 51.2 Tb/s x 5 pJ/bit is about 256 W, so roughly 700 W saved per switch, comparable to the ASIC's own power. Across a 100,000-GPU cluster with several switch tiers and thousands of switches, plus NIC-side optics, the savings reach megawatts that can be spent on GPUs instead. NVIDIA has claimed about 3.5x better power efficiency for its CPO switches.",
       "51.2T switch 用 pluggable：64 顆 800G 模組 x 約 15 W，光學就約 960 W，還沒算 ASIC 的長距離 SerDes。CPO 以約 5 pJ/bit 計：51.2 Tb/s x 5 pJ/bit 約 256 W，每台 switch 約省 700 W，跟 ASIC 本身功耗差不多。放到 10 萬顆 GPU 的叢集，有好幾層 switch、上千台，加上 NIC 端的光學，省下來的就是 MW 等級，可以拿去放更多 GPU。NVIDIA 宣稱其 CPO switch 功耗效率約提升 3.5 倍。"
      ],
      "key": [
       "Does 64 x 15 W, about 1 kW, versus 51.2 Tb/s x 5 pJ/bit, about 0.26 kW.",
       "算得出 64 x 15 W 約 1 kW，對比 51.2 Tb/s x 5 pJ/bit 約 0.26 kW。"
      ],
      "trap": [
       "Quoting a percentage without anchoring it to watts per switch.",
       "只講百分比，沒換算成每台 switch 的瓦數。"
      ]
     },
     {
      "q": [
       "Then what about linear pluggable optics (LPO)? Why not just remove the DSP and keep pluggables?",
       "那 LPO（linear pluggable optics）呢？為什麼不直接拿掉 DSP、保留 pluggable？"
      ],
      "a": [
       "LPO removes the module DSP and lets the host SerDes drive linear drivers and TIAs directly, roughly halving module power (about 8 W for 800G) while keeping the pluggable form factor, field replacement and a multi-vendor supply chain. The catch is that the host SerDes must now equalize the entire link, electrical channel plus optics, so interoperability and margin get harder, and at 200G per lane it becomes much tougher. Half-retimed variants (retimed transmit, linear receive) are a compromise. So LPO is a lower-risk near-term step, while CPO wins as lane rates and switch radix keep climbing.",
       "LPO 拿掉模組裡的 DSP，讓主機 SerDes 直接驅動線性 driver 和 TIA，模組功耗約減半（800G 約 8 W），同時保留 pluggable 外型、現場可更換和多供應商生態。代價是主機 SerDes 要負責整條鏈路的等化，包含電通道和光學，互通性和餘裕都變難，到每 lane 200G 會更吃力。半 retime 的做法（發射端 retime、接收端線性）是折衷方案。所以 LPO 是近期風險較低的一步，而 lane 速率和 switch radix 持續往上時，CPO 會勝出。"
      ],
      "key": [
       "Weighs LPO's serviceability and ecosystem against shrinking link margin at higher lane rates.",
       "能權衡 LPO 的可維護性、生態系，對上高 lane 速率時越來越小的鏈路餘裕。"
      ],
      "trap": [
       "Treating LPO and CPO as the same thing, or dismissing LPO entirely.",
       "把 LPO 和 CPO 混為一談，或完全否定 LPO。"
      ]
     },
     {
      "q": [
       "What are the failure modes and trade-offs of CPO?",
       "CPO 的失效模式和取捨是什麼？"
      ],
      "a": [
       "Serviceability: if an optical engine fails you may have to replace a whole switch or tray instead of one pluggable, so every engine's FIT rate matters, which is why lasers are kept external. Yield and test: you are packaging an expensive ASIC with many optical engines, so known-good-die and known-good-optics testing and fiber attach become the yield risk. Thermal and mechanical: optics next to a high-power ASIC must survive high temperatures, and routing hundreds of fibers is its own problem. Industry direction: CPO first in scale-out switches (NVIDIA Quantum-X and Spectrum-X Photonics, Broadcom's CPO Tomahawk parts), then optical I/O on GPUs and XPUs for scale-up beyond one rack.",
       "可維護性：光引擎壞掉時可能要換整台 switch 或整個 tray，而不是換一顆模組，所以每個光引擎的 FIT 都很重要，這也是雷射要外置的原因。良率和測試：把昂貴的 ASIC 和很多光引擎封在一起，known-good-die、known-good-optics 測試和光纖耦合就成了良率風險。熱和機構：光學緊貼高功耗 ASIC 要耐高溫，幾百條光纖的走線也是一大難題。業界方向：CPO 先用在 scale-out switch（NVIDIA Quantum-X、Spectrum-X Photonics，Broadcom 的 CPO Tomahawk 系列），之後是 GPU、XPU 上的光 I/O，做跨櫃的 scale-up。"
      ],
      "key": [
       "Mentions serviceability, yield and test, thermal, and the roadmap to optical scale-up.",
       "有提到可維護性、良率與測試、散熱，以及往光學 scale-up 的路線。"
      ],
      "trap": [
       "Ignoring field replacement, which is the main operator objection.",
       "忽略現場更換問題，而這正是營運端最大的疑慮。"
      ]
     }
    ]
   },
   {
    "id": "els",
    "px": "cpo",
    "part": "o_els",
    "title": [
     "In CPO, why is the laser usually kept outside the package as an external laser source?",
     "在 CPO 裡，為什麼雷射通常放在封裝外面，做成外部光源（external laser source）？"
    ],
    "why": [
     "Whether you understand laser reliability and thermal physics and can trade them against coupling loss and integration.",
     "看你是否理解雷射的可靠度和熱物理，並能和耦合損耗、整合度做取捨。"
    ],
    "wrap": [
     "The laser is the least reliable and most heat-sensitive part of the link: threshold rises, efficiency and wavelength drift, and lifetime roughly halves every 10 to 15 degrees C, while a switch package runs hot. An external laser source keeps it cool and front-panel replaceable, leaving the in-package photonics to modulate and detect. The price is about 3 to 5 dB of coupling loss, 2 to 3x more optical power, but that is only tens of watts per switch. Integrated lasers save that loss but need sparing because they cannot be swapped. ELS adds its own issues, such as high-power connectors and PM fiber, and the industry is standardizing on ELSFP while the integration debate continues.",
     "雷射是鏈路中最不可靠、最怕熱的元件：threshold 上升、效率和波長飄移，壽命大約每 10 到 15 度減半，而 switch 封裝又很熱。外部光源讓雷射保持低溫、可從前面板更換，封裝內的矽光只負責調變和偵測。代價是約 3 到 5 dB 的耦合損耗，光功率要多 2 到 3 倍，但每台 switch 也只多幾十瓦。整合雷射能省掉這段損耗，但因為無法更換必須做備援。ELS 也帶來高功率連接器、保偏光纖等新問題，業界正往 ELSFP 標準化，而外置與整合之爭仍在持續。"
    ],
    "layers": [
     {
      "q": [
       "In CPO, why is the laser usually kept outside the package as an external laser source?",
       "在 CPO 裡，為什麼雷射通常放在封裝外面，做成外部光源？"
      ],
      "a": [
       "Lasers are the least reliable and most temperature-sensitive part of an optical link: output power, efficiency and lifetime all fall as temperature rises, and a switch package can run near 80 to 100 degrees C. Putting the laser in a separate, cooler, front-panel-replaceable module (an ELS, for example an ELSFP pluggable) lets operators swap a failed laser without touching the ASIC package, and keeps laser heat off the package. The silicon photonics engine in the package then only modulates and detects light, which is far more robust.",
       "雷射是光鏈路中最不可靠、對溫度最敏感的元件：溫度一升高，輸出功率、效率和壽命都會下降，而 switch 封裝可能接近 80 到 100 度 C。把雷射放在獨立、較涼、可從前面板更換的模組（ELS，例如 ELSFP pluggable），維運時可以直接換壞掉的雷射，不用動到 ASIC 封裝，也讓雷射的熱不加在封裝上。封裝內的矽光引擎只負責調變和偵測光，穩定得多。"
      ],
      "key": [
       "Reliability, thermal sensitivity and serviceability: the laser is the part most likely to fail.",
       "可靠度、熱敏感和可維護性：雷射是最容易壞的元件。"
      ],
      "trap": [
       "Saying it is only because silicon cannot emit light; true, but heterogeneous integration exists, so the real reason is reliability and serviceability.",
       "只說因為矽不會發光；這沒錯，但異質整合是存在的，真正理由是可靠度和可維護性。"
      ]
     },
     {
      "q": [
       "Why is a laser so temperature-sensitive?",
       "為什麼雷射對溫度這麼敏感？"
      ],
      "a": [
       "In a semiconductor laser, higher temperature raises threshold current and lowers slope efficiency because of carrier leakage and Auger recombination, so you need more current for the same output, which makes more heat. Wavelength drifts too, about 0.1 nm per degree C for DFB lasers, which matters for WDM channels. Aging is thermally accelerated: Arrhenius-type models put lifetime roughly halving every 10 to 15 degrees C. With wall-plug efficiency of only about 10 to 30%, most of the laser's electrical power turns into heat right at the device.",
       "半導體雷射溫度升高時，因為載子洩漏和 Auger 復合，threshold 電流會上升、slope efficiency 會下降，同樣輸出要更大電流，結果又產生更多熱。波長也會飄，DFB 雷射約每度 0.1 nm，對 WDM 通道影響很大。老化會被溫度加速：Arrhenius 類模型大約是每升 10 到 15 度壽命減半。雷射的 wall-plug efficiency 只有約 10 到 30%，大部分電功率直接在元件上變成熱。"
      ],
      "key": [
       "Names threshold and efficiency shift, wavelength drift and Arrhenius aging.",
       "能講出 threshold 和效率變化、波長飄移，以及 Arrhenius 老化。"
      ],
      "trap": [
       "Only saying heat is bad without the mechanism.",
       "只說熱不好，講不出機制。"
      ]
     },
     {
      "q": [
       "Then what if we integrated lasers onto the photonic chip instead?",
       "那如果把雷射直接整合到光子晶片上呢？"
      ],
      "a": [
       "Heterogeneous III-V-on-silicon lasers, as shipped in Intel's silicon photonics transceivers, avoid an extra fiber and coupling loss, which saves laser power and simplifies assembly. The trade-off is that a failed laser can mean replacing the whole package, so you need sparing (redundant lasers per channel), very high demonstrated reliability and good thermal design. Some vendors argue integrated lasers with redundancy can meet the requirement, but the current mainstream for large switches is still external lasers. The answer depends on whether the operator values serviceability or the lowest power and simplest optical path.",
       "III-V 異質整合在矽上的雷射（Intel 矽光收發器已經量產使用）可以省掉一段光纖和耦合損耗，節省雷射功率也簡化組裝。取捨是雷射一壞可能就要換整個封裝，所以需要備援（每個通道有多餘雷射）、經過驗證的極高可靠度，以及好的散熱設計。也有廠商主張整合雷射加備援就能達標，但目前大型 switch 主流仍是外置雷射。最後取決於營運端比較看重可維護性，還是最低功耗和最簡單的光路。"
      ],
      "key": [
       "Integration saves coupling loss and parts but needs sparing because lasers cannot be swapped.",
       "整合能省耦合損耗和零件，但因為無法更換所以需要備援。"
      ],
      "trap": [
       "Claiming integrated lasers are impossible; they ship in products today.",
       "說整合雷射做不到；現在已經有量產產品。"
      ]
     },
     {
      "q": [
       "Put a number on the cost of an external laser: loss and power.",
       "給個數字算外置雷射的代價：損耗和功耗。"
      ],
      "a": [
       "Light from the ELS passes through a connector, fiber and a coupler into the photonic chip, costing roughly 3 to 5 dB in total, so the laser must emit about 2 to 3x more optical power. One ELS output of a few tens of mW is typically split across several lanes, often around 8. A laser producing about 100 mW optical at about 20% wall-plug efficiency burns about 0.5 W electrical, so even dozens of lasers in a switch total on the order of tens of watts, small next to a few hundred watts of optical engines and about a kilowatt of ASIC. That is why the extra loss is an acceptable price for serviceability.",
       "ELS 的光要經過連接器、光纖和耦合器才進入光子晶片，總共約損失 3 到 5 dB，雷射得多發約 2 到 3 倍的光功率。一個 ELS 輸出通常是幾十 mW，再分給好幾條 lane，常見約 8 條。一顆約 100 mW 光輸出、wall-plug efficiency 約 20% 的雷射，電功耗約 0.5 W；就算一台 switch 有幾十顆，加起來也只有幾十瓦，相對幾百瓦的光引擎和約 1 kW 的 ASIC 不算大。所以這點額外損耗換到可維護性是划算的。"
      ],
      "key": [
       "Converts dB of coupling loss into extra optical power and electrical watts, and shows it is small at system level.",
       "把 dB 耦合損耗換算成額外光功率和電瓦數，並說明在系統層級不大。"
      ],
      "trap": [
       "Ignoring coupling loss, or overstating it as a dealbreaker.",
       "忽略耦合損耗，或誇大成無法接受的問題。"
      ]
     },
     {
      "q": [
       "What new failure modes does an ELS bring, and where is the industry going?",
       "ELS 會帶來哪些新的失效模式？業界往哪個方向走？"
      ],
      "a": [
       "High optical power in fibers raises eye-safety and connector issues: a dirty connector carrying hundreds of mW can burn. Polarization-maintaining fiber is often needed because the modulators are polarization-sensitive, which adds cost and alignment difficulty, and reflections or laser noise (RIN) can eat link margin. Operators need telemetry to predict laser end of life and hot-swap before failure. The direction is standard ELS form factors (OIF ELSFP), shared high-power or multi-wavelength comb sources for WDM, and a continuing external-versus-integrated debate as field reliability data accumulates; GPU-to-GPU optical I/O for scale-up will push even harder on pJ/bit and reliability.",
       "光纖內的高光功率會帶來人眼安全和連接器問題：髒污的連接器在幾百 mW 下可能燒壞。因為調變器對偏振敏感，常需要保偏光纖，增加成本和對準難度；反射或雷射雜訊（RIN）也會吃掉鏈路餘裕。維運端需要 telemetry 來預測雷射壽命，在壞掉前熱插拔更換。方向是標準化的 ELS 外型（OIF ELSFP）、給 WDM 用的共用高功率或多波長 comb 光源，以及隨著現場可靠度資料累積，外置和整合之爭會持續；GPU 對 GPU 的 scale-up 光 I/O 會對 pJ/bit 和可靠度要求更嚴苛。"
      ],
      "key": [
       "Mentions eye safety and connector power, PM fiber, telemetry, and standards such as OIF ELSFP.",
       "有提到人眼安全與連接器功率、保偏光纖、telemetry，以及 OIF ELSFP 這類標準。"
      ],
      "trap": [
       "Assuming an ELS solves reliability completely without new failure modes.",
       "以為 ELS 把可靠度問題完全解決，沒有新的失效模式。"
      ]
     }
    ]
   },
   {
    "id": "retimer",
    "px": "tray",
    "part": "retimer",
    "title": [
     "Why does a PCIe Gen5 or Gen6 board need retimers?",
     "為什麼 PCIe Gen5、Gen6 的板子需要 retimer？"
    ],
    "why": [
     "Whether you can reason about signal integrity with a dB loss budget and know the alternatives (redrivers, cables, better materials).",
     "看你能否用 dB 損耗預算來推導訊號完整性，並知道其他替代方案（redriver、線纜、更好的板材）。"
    ],
    "wrap": [
     "Retimers are needed when the channel exceeds the loss budget at Nyquist: about 36 dB for Gen5 NRZ and about 32 dB for Gen6 PAM4, both at 16 GHz. Adding up package, roughly 1 dB per inch of PCB, connectors and the card gives about 35 dB at 10 to 12 inches, so longer CPU-to-GPU paths need one, while short direct links do not. A retimer, unlike a redriver, re-times and joins link training, splitting the link into two budgets for about 10 ns and a few watts. Cables and better laminates are alternatives for short runs, AECs and optics for longer ones. Gen6 FEC and Gen7 at 128 GT/s keep shrinking margins, pushing toward cabled and optical interconnects.",
     "當通道超過 Nyquist 損耗預算時就需要 retimer：Gen5 NRZ 約 36 dB、Gen6 PAM4 約 32 dB，兩者都在 16 GHz。把封裝、每英吋約 1 dB 的 PCB、連接器和擴充卡加起來，10 到 12 英吋就約 35 dB，所以較長的 CPU 到 GPU 路徑需要 retimer，短而直接的則不用。Retimer 和 redriver 不同，它會重新取時脈並參與 link training，把鏈路切成兩段預算，代價約 10 ns 和幾瓦。短距離可用線纜和更好的板材替代，長距離用 AEC 或光學。Gen6 的 FEC 和 128 GT/s 的 Gen7 讓餘裕持續縮小，推動往線纜和光互連發展。"
    ],
    "layers": [
     {
      "q": [
       "Why does a PCIe Gen5 or Gen6 board need retimers?",
       "為什麼 PCIe Gen5、Gen6 的板子需要 retimer？"
      ],
      "a": [
       "Because the channel loss budget at Nyquist shrinks as data rate rises. Gen5 runs 32 GT/s NRZ with a 16 GHz Nyquist frequency and allows about 36 dB end-to-end; Gen6 runs 64 GT/s PAM4 at the same 16 GHz Nyquist but allows only about 32 dB, because each PAM4 eye is about one-third the height. With server PCB at around 1 dB per inch at 16 GHz plus package, connector and add-in-card losses, the reach is about 10 to 12 inches, shorter than many CPU-to-riser-to-GPU paths. A retimer recovers clock and data and retransmits, resetting the budget. The premise is only partly true: short, direct channels do not need one.",
       "因為資料率越高，在 Nyquist 頻率的通道損耗預算就越緊。Gen5 是 32 GT/s NRZ，Nyquist 16 GHz，端到端約允許 36 dB；Gen6 是 64 GT/s PAM4，Nyquist 一樣 16 GHz，但只允許約 32 dB，因為 PAM4 每個 eye 高度只有約三分之一。伺服器 PCB 在 16 GHz 約每英吋 1 dB，再加上封裝、連接器和擴充卡的損耗，可走距離約 10 到 12 英吋，比很多 CPU 到 riser 再到 GPU 的路徑還短。retimer 會把時脈和資料恢復後重新發送，等於把預算重置。題目前提只對一半：短而直接的通道不需要 retimer。"
      ],
      "key": [
       "Quotes the loss budget at Nyquist (about 36 dB Gen5, about 32 dB Gen6) and notes short channels may not need retimers.",
       "講得出 Nyquist 損耗預算（Gen5 約 36 dB、Gen6 約 32 dB），並指出短通道不一定需要 retimer。"
      ],
      "trap": [
       "Saying faster signals just need retimers without any dB budget.",
       "只說訊號變快所以需要 retimer，沒有任何 dB 預算。"
      ]
     },
     {
      "q": [
       "Why a retimer and not a cheaper redriver?",
       "為什麼用 retimer，而不是比較便宜的 redriver？"
      ],
      "a": [
       "A redriver is an analog amplifier with equalization: it boosts the signal but also amplifies noise, crosstalk and reflections, and it is not protocol-aware, so it does not take part in link training. A retimer is a full PHY with CDR, equalization and the PCIe LTSSM, so it splits the link into two independently trained segments, each with its own budget, and removes accumulated jitter. At Gen5, and especially Gen6 with PAM4, equalization presets and training are tight, so redrivers only work for modest extensions; retimers are the robust choice.",
       "Redriver 是帶等化的類比放大器：會放大訊號，但雜訊、串擾和反射也一起放大，而且它不懂協定，不參與 link training。Retimer 是完整的 PHY，有 CDR、等化和 PCIe LTSSM，會把鏈路切成兩段各自訓練、各自有預算的區段，並清掉累積的 jitter。到了 Gen5，尤其是 PAM4 的 Gen6，等化 preset 和 training 都很嚴格，redriver 只適合小幅延伸，retimer 才是穩健的選擇。"
      ],
      "key": [
       "Redriver amplifies noise; retimer re-times and participates in link training, splitting the budget.",
       "Redriver 會放大雜訊；retimer 重新取時脈並參與 link training，把預算切成兩段。"
      ],
      "trap": [
       "Treating redrivers and retimers as interchangeable.",
       "把 redriver 和 retimer 當成可互換。"
      ]
     },
     {
      "q": [
       "Put a number on the channel and on the retimer's cost.",
       "給個數字算通道預算，以及 retimer 的代價。"
      ],
      "a": [
       "An illustrative Gen5 budget: CPU package about 5 dB, 10 inches of mid-loss PCB at about 1.2 dB per inch is about 12 dB, a riser connector about 1.5 dB, another few inches plus the CEM slot about 8 dB, and the add-in card allowance about 8 to 9 dB; that sums to about 35 dB, right at the 36 dB limit with no margin. A retimer in the middle resets this. It adds latency on the order of 10 ns or a bit more per retimer, small next to device round trips of hundreds of ns to a microsecond. Power is a few watts per x16 retimer, so an 8-GPU server may add roughly 10 to 30 W.",
       "以 Gen5 舉例：CPU 封裝約 5 dB，10 英吋中損耗 PCB 每英吋約 1.2 dB 約 12 dB，riser 連接器約 1.5 dB，再幾英吋走線加 CEM 插槽約 8 dB，擴充卡預留約 8 到 9 dB；加起來約 35 dB，剛好貼著 36 dB 上限，完全沒有餘裕。在中間放一顆 retimer 就能重置。每顆 retimer 增加的延遲約 10 ns 上下，跟裝置幾百 ns 到 1 微秒的來回時間比起來很小。功耗每顆 x16 retimer 約幾瓦，8 GPU 伺服器大約多 10 到 30 W。"
      ],
      "key": [
       "Sums the loss budget item by item and puts retimer latency and power in context.",
       "逐項加總損耗預算，並把 retimer 的延遲和功耗放在整體脈絡中看。"
      ],
      "trap": [
       "Claiming retimers add microseconds of latency, or ignoring their power.",
       "說 retimer 會增加好幾微秒延遲，或忽略它的功耗。"
      ]
     },
     {
      "q": [
       "Then what if we used cables instead?",
       "那如果改用線纜呢？"
      ],
      "a": [
       "Twinax fly-over cables from near the CPU socket to the device have much lower loss per inch than PCB, roughly a quarter or less, so for runs under about a meter they can replace retimers, at the cost of mechanical complexity, airflow obstruction and assembly cost. Better PCB materials (ultra-low-loss laminates) also reduce loss but cost more and add layers. For longer reach, such as rack-level PCIe or CXL switching, active electrical cables with retimers in the connector or optical PCIe links are used.",
       "從 CPU socket 附近直接拉到裝置的 twinax fly-over 線纜，每英吋損耗遠低於 PCB，大約四分之一以下，所以一公尺以內的距離可以取代 retimer，代價是機構複雜、擋風道和組裝成本。更好的 PCB 板材（超低損耗基板）也能降低損耗，但更貴、層數更多。更長的距離，例如整櫃層級的 PCIe 或 CXL 交換，就要用接頭內建 retimer 的主動電纜（AEC）或光學 PCIe。"
      ],
      "key": [
       "Compares cable loss with PCB and mentions AECs and optics for longer reach.",
       "比較線纜和 PCB 的損耗，並提到更長距離要用 AEC 或光學。"
      ],
      "trap": [
       "Thinking cables eliminate signal integrity problems entirely.",
       "以為換線纜就完全沒有訊號完整性問題。"
      ]
     },
     {
      "q": [
       "What are the failure modes, and where is the industry heading?",
       "會有哪些失效模式？業界往哪個方向走？"
      ],
      "a": [
       "Retimers add link-training complexity: more segments to train, more interoperability issues, and replays or recovery events that show up as unexplained bandwidth loss. Gen6 adds FLIT mode with lightweight FEC, sized for a raw BER around 1e-6, which adds a few ns plus CRC and replay overhead. Debugging needs lane margining at the receiver and good telemetry, and retimers add heat and board area. PCIe Gen7 at 128 GT/s PAM4 doubles the Nyquist frequency again, so the industry is moving toward cabled backplanes, retimed CXL memory expansion, and optical PCIe and CXL for disaggregation.",
       "Retimer 讓 link training 更複雜：要訓練的區段更多、互通問題更多，replay 或 recovery 事件會變成莫名的頻寬損失。Gen6 加入 FLIT 模式和輕量 FEC，設計上可承受約 1e-6 的原始 BER，但會多幾 ns 和 CRC、replay 的負擔。除錯需要接收端的 lane margining 和完整的 telemetry，retimer 本身也增加熱和板面積。PCIe Gen7 是 128 GT/s PAM4，Nyquist 頻率再翻倍，所以業界正往線纜背板、加 retimer 的 CXL 記憶體擴充，以及光學 PCIe、CXL 的資源解耦方向走。"
      ],
      "key": [
       "Mentions Gen6 FLIT and FEC, lane margining, and Gen7 pushing toward cables and optics.",
       "有提到 Gen6 FLIT 與 FEC、lane margining，以及 Gen7 推動往線纜和光學走。"
      ],
      "trap": [
       "Ignoring how retimers complicate debugging and link training.",
       "忽略 retimer 對除錯和 link training 的複雜化。"
      ]
     }
    ]
   },
   {
    "id": "nvme-qd",
    "px": "ssd",
    "part": "s_ctrl",
    "title": [
     "A benchmark shows an NVMe SSD at QD1 does only about 15k IOPS on random 4K reads. Why, and what queue depth do you need?",
     "Benchmark 顯示 NVMe SSD 在 QD1 下 4K 隨機讀只有約 15k IOPS，為什麼？需要多深的 queue depth？"
    ],
    "why": [
     "Whether you apply Little's law and understand that SSD throughput comes from internal parallelism, while latency is set by NAND physics and the host stack.",
     "看你會不會用 Little's law，並理解 SSD 的吞吐來自內部平行度，而延遲是由 NAND 物理特性和主機軟體堆疊決定。"
    ],
    "wrap": [
     "15k IOPS at QD1 is normal: IOPS equals QD over latency, and a TLC read plus controller and host stack is about 65 us, so 1 / 65 us is about 15k. The rated million-plus IOPS comes from 32 or so dies times planes working in parallel, so by Little's law you need about 1M x 80 us, roughly 80 outstanding I/Os, in practice several jobs at QD 32. Then the host becomes the limit: a few microseconds of CPU per I/O in the classic kernel path versus about a microsecond with io_uring polling or SPDK. Higher QD costs tail latency, especially behind programs and erases, so latency-sensitive workloads use moderate QD, suspend features or low-latency NAND. Always report both QD1 latency and high-QD IOPS with p99.",
     "QD1 跑 15k IOPS 是正常的：IOPS = QD / 延遲，TLC 讀取加上控制器和主機堆疊約 65 us，1 / 65 us 約 15k。規格上百萬以上的 IOPS 來自 32 顆左右的 die 乘上 plane 數平行運作，依 Little's law 需要約 1M x 80 us，大約 80 個在途 I/O，實務上是好幾個 job 各跑 QD 32。接著瓶頸會轉到主機：傳統 kernel 路徑每個 I/O 要幾微秒 CPU，io_uring polling 或 SPDK 約 1 微秒。QD 拉高的代價是尾端延遲，尤其卡在 program 和 erase 後面時，所以延遲敏感的工作負載要用適中的 QD、suspend 功能或低延遲 NAND。報告時一定要同時給 QD1 延遲和高 QD IOPS，並附上 p99。"
    ],
    "layers": [
     {
      "q": [
       "A benchmark shows an NVMe SSD at QD1 does only about 15k IOPS on random 4K reads. Why, and what queue depth do you need?",
       "Benchmark 顯示 NVMe SSD 在 QD1 下 4K 隨機讀只有約 15k IOPS，為什麼？需要多深的 queue depth？"
      ],
      "a": [
       "That is expected, not a defect: at QD1, IOPS = 1 / latency. A TLC NAND page read (tR) takes about 50 to 80 microseconds, plus controller, ECC, PCIe transfer and the host software stack, so about 65 us end to end gives 1 / 65 us, about 15k IOPS. The 1M+ IOPS rating comes from parallelism across dozens of dies, which you only exploit with many outstanding I/Os. By Little's law, QD = IOPS x latency: 1,000,000 x 80 us is about 80 outstanding I/Os, typically several jobs at QD 32.",
       "這是正常的，不是壞掉：QD1 時 IOPS = 1 / 延遲。TLC NAND 讀一個 page（tR）約 50 到 80 微秒，再加上控制器、ECC、PCIe 傳輸和主機軟體堆疊，端到端約 65 us，1 / 65 us 約 15k IOPS。規格上的 1M 以上 IOPS 來自幾十顆 die 的平行度，必須同時有很多 I/O 在途才用得到。根據 Little's law，QD = IOPS x 延遲：1,000,000 x 80 us 約 80 個在途 I/O，通常是好幾個 job 各跑 QD 32。"
      ],
      "key": [
       "Applies IOPS = QD / latency and recognizes that QD1 is latency-bound.",
       "會用 IOPS = QD / 延遲，並認出 QD1 是受延遲限制。"
      ],
      "trap": [
       "Calling the drive broken or blaming PCIe bandwidth: 15k x 4 KB is only about 60 MB/s.",
       "說硬碟壞了或怪 PCIe 頻寬：15k x 4 KB 只有約 60 MB/s。"
      ]
     },
     {
      "q": [
       "Why does the drive need that much parallelism?",
       "為什麼 SSD 需要這麼高的平行度？"
      ],
      "a": [
       "A NAND plane serves one read at a time, about 60 us each, so one plane gives about 16k IOPS; multi-plane independent reads raise a die to maybe 50 to 60k. A 4 TB drive built from 1 Tb dies has 32 dies across 8 to 16 channels, so the raw die ceiling is about 32 x 4 x 16k, roughly 2M IOPS, and the controller (FTL lookups, LDPC decode, DMA) and PCIe x4 link (Gen4 about 7 GB/s, about 1.7M 4K IOPS; Gen5 about 14 GB/s, about 3.4M) cap it near the rated 1 to 1.5M or more. Random reads land on random dies, so collisions mean you need QD well above the die count to keep every die busy.",
       "一個 NAND plane 一次只能處理一個讀取，每次約 60 us，所以一個 plane 約 16k IOPS；multi-plane 獨立讀取可讓一顆 die 到約 50 到 60k。用 1 Tb die 做的 4 TB SSD 有 32 顆 die，分在 8 到 16 個 channel，die 層級理論上限約 32 x 4 x 16k，約 2M IOPS；再加上控制器（FTL 查表、LDPC 解碼、DMA）和 PCIe x4（Gen4 約 7 GB/s，約 1.7M 個 4K IOPS；Gen5 約 14 GB/s，約 3.4M）的限制，最後落在規格的 1 到 1.5M 以上。隨機讀會隨機落在各顆 die，會有碰撞，所以 QD 要比 die 數高很多才能讓每顆 die 都忙。"
      ],
      "key": [
       "Counts dies x planes x per-read latency and explains why QD must exceed the die count.",
       "會算 die 數 x plane 數 x 每次讀取延遲，並解釋為何 QD 要超過 die 數。"
      ],
      "trap": [
       "Assuming one die can deliver the rated IOPS by itself.",
       "以為單顆 die 就能跑出規格 IOPS。"
      ]
     },
     {
      "q": [
       "OK, what if the host CPU can't keep up at high QD?",
       "好，那如果在高 QD 下主機 CPU 跟不上呢？"
      ],
      "a": [
       "In the Linux kernel path with libaio and interrupts, each I/O costs a few microseconds of CPU (syscall, block layer, interrupt, completion), so one core tops out around 200 to 500k IOPS. io_uring with batched submission, registered buffers and polled completion (IOPOLL) cuts that to around a microsecond or less, roughly 1 to 2M IOPS per core, and SPDK user-space polling is similar. Use one NVMe queue pair per core to avoid locks, and tune interrupt coalescing, which saves CPU but adds latency. The trade-off of polling is that it burns a core even when idle.",
       "走 Linux kernel 的 libaio 加中斷路徑，每個 I/O 要花幾微秒 CPU（syscall、block layer、中斷、completion），一顆核心大約上限 200 到 500k IOPS。io_uring 搭配批次提交、registered buffer 和 polling 完成（IOPOLL），可以降到約 1 微秒以下，每核心約 1 到 2M IOPS；SPDK 的 user-space polling 也差不多。每顆核心配一組 NVMe queue pair 避免鎖競爭，並調整中斷合併，它能省 CPU 但會增加延遲。polling 的代價是就算閒置也會吃滿一顆核心。"
      ],
      "key": [
       "Quantifies per-I/O CPU cost and names io_uring polling or SPDK and per-core queues.",
       "能量化每個 I/O 的 CPU 成本，並提到 io_uring polling、SPDK 和每核心一組 queue。"
      ],
      "trap": [
       "Only raising QD while a single core is already saturated.",
       "一顆核心已經滿了，還只是一直加 QD。"
      ]
     },
     {
      "q": [
       "Then what if we care about latency, not peak IOPS?",
       "那如果我們在乎的是延遲，不是峰值 IOPS 呢？"
      ],
      "a": [
       "Higher QD raises throughput but also queueing delay and tails: near saturation p99 climbs sharply, and a read stuck behind a program (about 0.5 to 1+ ms) or an erase (a few ms) on the same die can see millisecond tails. Remedies are program/erase suspend and read priority in firmware, low-latency NAND such as Kioxia XL-Flash or Samsung Z-NAND (read latency of a few microseconds to tens), and host techniques like hedged reads across replicas. Optane offered about 10 us QD1 latency, roughly 100k IOPS at QD1, but it has been discontinued. For latency-sensitive workloads, keep per-device QD moderate and spread load across devices.",
       "QD 越高吞吐越高，但排隊延遲和尾端延遲也越高：接近飽和時 p99 會急升，讀取如果卡在同一顆 die 的 program（約 0.5 到 1 ms 以上）或 erase（幾 ms）後面，就會出現毫秒級的尾端延遲。解法有韌體的 program/erase suspend 和讀取優先，Kioxia XL-Flash 或 Samsung Z-NAND 這類低延遲 NAND（讀取延遲幾微秒到幾十微秒），以及主機端跨副本的 hedged read。Optane 曾有約 10 us 的 QD1 延遲，QD1 約 100k IOPS，但已經停產。延遲敏感的工作負載，單顆裝置的 QD 要適中，把負載分散到多顆。"
      ],
      "key": [
       "Separates throughput (QD) from tail latency and names program/erase blocking and low-latency media.",
       "能分清吞吐（QD）和尾端延遲，並點出 program/erase 阻塞和低延遲媒體。"
      ],
      "trap": [
       "Recommending QD 256 for a latency-sensitive database.",
       "建議延遲敏感的資料庫跑 QD 256。"
      ]
     },
     {
      "q": [
       "What's the senior-level view on this?",
       "從資深的角度怎麼看這件事？"
      ],
      "a": [
       "Benchmarks must match the workload: QD1 latency predicts single-threaded commits and metadata operations, while high-QD IOPS predicts parallel analytics, and both should be reported with p99 and p99.9. At fleet scale, CPU cost per I/O and PCIe lanes matter as much as the SSD itself. GPU-initiated I/O (GPUDirect Storage, BaM-style designs) lets GPUs issue I/O without the CPU and needs thousands of outstanding requests to hide latency, while NVMe-oF adds roughly 10 to 20 us of network latency. The trend is PCIe Gen5 and Gen6 SSDs with several million IOPS, FDP to control tails, and storage tuned for AI data loaders and KV-cache offload.",
       "Benchmark 要對應實際工作負載：QD1 延遲反映單執行緒 commit 和 metadata 操作，高 QD IOPS 反映平行分析，兩者都要附上 p99、p99.9。在整個機群規模下，每個 I/O 的 CPU 成本和 PCIe lane 跟 SSD 本身一樣重要。GPU 發起的 I/O（GPUDirect Storage、BaM 這類設計）讓 GPU 不經 CPU 直接下 I/O，需要上千個在途請求才藏得住延遲；NVMe-oF 則多約 10 到 20 us 的網路延遲。趨勢是每秒數百萬 IOPS 的 PCIe Gen5、Gen6 SSD，用 FDP 控制尾端延遲，以及為 AI data loader 和 KV cache offload 調校的儲存系統。"
      ],
      "key": [
       "Ties QD and latency to real workloads, tail percentiles and GPU-initiated I/O.",
       "把 QD 和延遲連到實際工作負載、尾端百分位和 GPU 發起的 I/O。"
      ],
      "trap": [
       "Focusing only on a headline IOPS number.",
       "只盯著規格表上的 IOPS 數字。"
      ]
     }
    ]
   },
   {
    "id": "waf",
    "px": "ssd",
    "part": "s_nand",
    "title": [
     "SSD write throughput drops sharply after an hour of sustained random writes. Why?",
     "SSD 持續隨機寫一小時後，寫入吞吐突然大幅下降，為什麼？"
    ],
    "why": [
     "Whether you understand FTL internals (SLC cache, garbage collection, write amplification) and can quantify how over-provisioning and host hints change them.",
     "看你是否懂 FTL 內部機制（SLC cache、garbage collection、寫入放大），並能量化 over-provisioning 和主機端提示的影響。"
    ],
    "wrap": [
     "The drop has two stages: the SLC cache fills within seconds to minutes, then after writing roughly 1 to 2x capacity, about an hour on a 4 TB drive, the drive hits steady state where every write triggers garbage collection. Because NAND erases large blocks but writes small pages out of place, GC copies valid data, and WAF = 1 / (1 - u), so host throughput becomes NAND bandwidth over WAF. Over-provisioning lowers WAF, roughly from 7.6 at 7% to 2.3 at 28%, which is about 0.4 versus 1.3 GB/s on a 3 GB/s back end. TRIM, sequential patterns, ZNS and FDP let the host cut copying further. High WAF costs throughput, endurance and tail latency, so always precondition benchmarks and co-design host and FTL.",
     "掉速分兩段：SLC cache 在幾秒到幾分鐘內寫滿；寫入約 1 到 2 倍容量後（4 TB 約一小時），進入每次寫入都觸發 garbage collection 的穩態。因為 NAND 以大 block 抹除、以小 page 異地寫入，GC 必須搬有效資料，WAF = 1 / (1 - u)，主機吞吐就變成 NAND 頻寬除以 WAF。Over-provisioning 能降低 WAF，粗估 7% 時約 7.6、28% 時約 2.3，在 3 GB/s 後端上約是 0.4 對 1.3 GB/s。TRIM、循序寫入、ZNS 和 FDP 讓主機進一步減少搬移。WAF 高會傷吞吐、壽命和尾端延遲，所以 benchmark 一定要先 precondition，主機和 FTL 要協同設計。"
    ],
    "layers": [
     {
      "q": [
       "SSD write throughput drops sharply after an hour of sustained random writes. Why?",
       "SSD 持續隨機寫一小時後，寫入吞吐突然大幅下降，為什麼？"
      ],
      "a": [
       "Two effects on different time scales. First, the SLC cache fills: many drives first write to TLC or QLC operated as fast SLC, and once that cache is exhausted, often within seconds to minutes, writes go directly to TLC or QLC at a fraction of the speed. Second, and the reason for the hour, the drive reaches steady state: once the free blocks are used up, every new write requires garbage collection that copies still-valid pages out of victim blocks before erasing them, so NAND does extra writes (write amplification) and host throughput falls to NAND write bandwidth divided by WAF. Reaching steady state takes roughly writing 1 to 2x the capacity; a 4 TB drive at about 1 GB/s of random writes needs an hour or more.",
       "有兩個不同時間尺度的效應。第一是 SLC cache 寫滿：很多 SSD 先把資料寫進以 SLC 模式運作的 TLC 或 QLC，速度很快；cache 用完後（常常幾秒到幾分鐘）就直接寫 TLC 或 QLC，速度只剩一部分。第二，也是「一小時」的原因，是進入穩態：空的 block 用完後，每次新寫入都要做 garbage collection，先把 victim block 裡還有效的 page 搬走才能抹除，NAND 多做了額外寫入（寫入放大），主機看到的吞吐就變成 NAND 寫入頻寬除以 WAF。進入穩態大約要寫滿容量的 1 到 2 倍；4 TB 的 SSD 以約 1 GB/s 隨機寫，要一小時以上。"
      ],
      "key": [
       "Separates SLC cache exhaustion from GC-driven steady state and explains the timing.",
       "能區分 SLC cache 用完和 GC 造成的穩態，並解釋時間點。"
      ],
      "trap": [
       "Blaming thermal throttling as the main cause; it exists but is not the usual reason.",
       "主要歸咎於過熱降速；這確實存在，但通常不是主因。"
      ]
     },
     {
      "q": [
       "Why does garbage collection have to copy data at all?",
       "為什麼 garbage collection 一定要搬資料？"
      ],
      "a": [
       "NAND can only program erased pages, and erase works on large blocks (tens of MB in modern 3D NAND) while writes are page-sized (about 16 KB). So the FTL writes updates out of place and marks the old copy invalid. To reclaim space, GC picks a victim block, copies its remaining valid pages elsewhere, then erases it. If victims are a fraction u valid, freeing (1 - u) of a block costs copying u, so total NAND writes per host write are 1 / (1 - u); at u = 0.8, WAF = 1 / 0.2 = 5.",
       "NAND 只能寫入已抹除的 page，而抹除以大 block 為單位（現代 3D NAND 是幾十 MB），寫入卻是以 page 為單位（約 16 KB）。所以 FTL 都是異地寫入，把舊資料標為無效。要回收空間時，GC 挑一個 victim block，把剩下的有效 page 搬到別處再抹除。如果 victim block 有 u 比例是有效的，釋放 (1 - u) 個 block 的空間要搬 u，每筆主機寫入對應的 NAND 總寫入量就是 1 / (1 - u)；u = 0.8 時 WAF = 1 / 0.2 = 5。"
      ],
      "key": [
       "Out-of-place writes and block-granular erase give WAF = 1 / (1 - u).",
       "異地寫入加上以 block 為單位抹除，推出 WAF = 1 / (1 - u)。"
      ],
      "trap": [
       "Saying NAND can overwrite data in place.",
       "說 NAND 可以原地覆寫。"
      ]
     },
     {
      "q": [
       "What if we change over-provisioning? Put numbers on it.",
       "如果改變 over-provisioning 呢？給個數字。"
      ],
      "a": [
       "Over-provisioning (OP) is spare NAND hidden from the host; more spare means victim blocks hold fewer valid pages. A rough approximation for uniform random writes with greedy GC is WAF about (1 + OP) / (2 x OP), with OP as spare over user capacity. At 7% (typical client): 1.07 / 0.14, about 7.6; at 28% (write-intensive SKUs): 1.28 / 0.56, about 2.3. If the NAND back end can write about 3 GB/s, steady-state host random writes go from about 3 / 7.6, roughly 0.4 GB/s, to about 3 / 2.3, roughly 1.3 GB/s. Real firmware beats this crude model with smarter victim selection, but the trend holds, and the price of OP is sellable capacity.",
       "Over-provisioning（OP）是主機看不到的備用 NAND；備用越多，victim block 裡的有效 page 越少。對均勻隨機寫和 greedy GC，一個粗略近似是 WAF 約 (1 + OP) / (2 x OP)，OP 定義為備用容量除以使用者容量。7%（一般消費級）時：1.07 / 0.14，約 7.6；28%（寫入密集型產品）時：1.28 / 0.56，約 2.3。如果 NAND 後端寫入頻寬約 3 GB/s，穩態主機隨機寫就從約 3 / 7.6，約 0.4 GB/s，提升到約 3 / 2.3，約 1.3 GB/s。實際韌體挑 victim 更聰明，會比這個粗略模型好，但趨勢不變，而 OP 的代價是可賣的容量。"
      ],
      "key": [
       "Uses an OP-to-WAF approximation and converts WAF into steady-state host throughput.",
       "用 OP 換算 WAF 的近似式，再把 WAF 換算成穩態主機吞吐。"
      ],
      "trap": [
       "Claiming OP only affects endurance, not performance.",
       "說 OP 只影響壽命、不影響效能。"
      ]
     },
     {
      "q": [
       "Then what if the host helps: TRIM, ZNS, FDP?",
       "那如果主機端幫忙呢？TRIM、ZNS、FDP？"
      ],
      "a": [
       "TRIM (deallocate) tells the drive which LBAs are garbage, so GC does not copy them, and free filesystem space effectively becomes extra OP. Write patterns matter: large sequential writes invalidate whole blocks together, giving WAF near 1. ZNS (Zoned Namespaces) requires sequential writes within zones and host-driven zone resets, so device WAF is near 1 and OP and DRAM can shrink, but the host software (filesystem, RocksDB-style stores) must do its own GC. FDP (Flexible Data Placement) is lighter: the host tags writes with placement handles so data with similar lifetimes lands in the same blocks, keeping the normal block interface; Meta has reported WAF near 1 for its flash cache using FDP.",
       "TRIM（deallocate）告訴 SSD 哪些 LBA 已經是垃圾，GC 就不用搬，檔案系統的空閒空間等於變成額外的 OP。寫入模式也有關係：大的循序寫會讓整個 block 一起失效，WAF 接近 1。ZNS（Zoned Namespaces）要求 zone 內循序寫入、由主機來 reset zone，裝置端 WAF 接近 1，OP 和 DRAM 都能縮小，但主機軟體（檔案系統、RocksDB 這類儲存引擎）要自己做 GC。FDP（Flexible Data Placement）比較輕量：主機用 placement handle 標記寫入，讓生命週期相近的資料落在同一批 block，同時保留一般 block 介面；Meta 曾發表其 flash cache 用 FDP 後 WAF 接近 1。"
      ],
      "key": [
       "Explains how host hints (TRIM, ZNS, FDP) cut device-level copying, with their trade-offs.",
       "能解釋主機端提示（TRIM、ZNS、FDP）如何減少裝置內搬移，以及各自的取捨。"
      ],
      "trap": [
       "Saying TRIM erases data immediately; it only marks LBAs invalid.",
       "說 TRIM 會立刻抹除資料；它只是把 LBA 標成無效。"
      ]
     },
     {
      "q": [
       "What are the failure modes and trade-offs, and what's the system view?",
       "失效模式和取捨是什麼？系統層面怎麼看？"
      ],
      "a": [
       "High WAF hurts three things: throughput, endurance (rated DWPD is consumed WAF times faster) and tail latency, because GC competes with host I/O and causes millisecond stalls. QLC makes it worse with lower write bandwidth, fewer P/E cycles (around 1,000 versus about 3,000 for TLC) and bigger blocks. Benchmarks must precondition (SNIA PTS style, writing about 2x capacity) or they report fresh-out-of-box numbers that never hold in production. System view: log-structured applications and the SSD FTL both do GC (log-on-log), so host-device co-design through FDP or ZNS is the direction, especially for high-capacity QLC in AI data lakes.",
       "WAF 高會傷三件事：吞吐、壽命（標稱 DWPD 會以 WAF 倍的速度被吃掉）和尾端延遲，因為 GC 會和主機 I/O 搶資源，造成毫秒級卡頓。QLC 更嚴重：寫入頻寬更低、P/E 次數更少（約 1,000 次，TLC 約 3,000 次）、block 更大。Benchmark 一定要先 precondition（照 SNIA PTS 的做法，寫入約 2 倍容量），否則量到的是全新狀態的數字，上線後根本達不到。系統層面：log-structured 應用和 SSD FTL 各自都在做 GC（log-on-log），所以透過 FDP 或 ZNS 做主機與裝置協同設計是方向，特別是 AI data lake 用的大容量 QLC。"
      ],
      "key": [
       "Mentions endurance, tail latency, preconditioning and log-on-log co-design.",
       "有提到壽命、尾端延遲、preconditioning，以及 log-on-log 的協同設計。"
      ],
      "trap": [
       "Benchmarking a fresh drive and quoting it as sustained performance.",
       "拿全新 SSD 跑 benchmark，當成持續效能來報。"
      ]
     }
    ]
   },
   {
    "id": "plp",
    "px": "ssd",
    "part": "s_plp",
    "title": [
     "Why do enterprise SSDs carry a bank of capacitors?",
     "為什麼企業級 SSD 上面有一整排電容？"
    ],
    "why": [
     "Whether you understand what is volatile inside an SSD, can size the hold-up energy, and connect PLP to fsync and durability semantics.",
     "看你是否知道 SSD 內部哪些東西是揮發性的、會算 hold-up 能量，並能把 PLP 和 fsync、資料持久性語意連起來。"
    ],
    "wrap": [
     "Enterprise SSDs carry capacitors for power-loss protection: they acknowledge writes from a volatile buffer and keep mapping updates in DRAM, so they need tens of milliseconds of hold-up to finish programs, flush the buffer and save the map journal, not the full 1 GB-per-TB table. PLP also prevents paired-page corruption of old data. At about 10 W for 40 ms, that is 0.4 J; a 2 mF bank boosted to 33 V and used down to 12 V gives about 0.95 J, which is why caps are charged high. Because of PLP, FLUSH becomes nearly free and fsync drops from milliseconds to tens of microseconds, while client drives must flush on every fsync. Capacitors age, so drives self-test and disable caching if needed, and PLP is one link in a durability chain with WAL and replication.",
     "企業級 SSD 放電容是為了斷電保護：它從揮發性 buffer 回覆寫入，對應表更新也放在 DRAM，所以需要幾十毫秒的 hold-up 來完成 program、刷 buffer、存對應表 journal，而不是整張每 TB 1 GB 的表。PLP 也能避免 paired page 讓舊資料損毀。以約 10 W、40 ms 計算是 0.4 J；2 mF 的電容組 boost 到 33 V、用到 12 V，約有 0.95 J，這也是電容要充到高電壓的原因。有了 PLP，FLUSH 幾乎免費，fsync 從毫秒降到幾十微秒，而消費級 SSD 每次 fsync 都得真正刷寫。電容會老化，所以 SSD 會自我測試，必要時關閉快取；PLP 也只是和 WAL、複寫並列的持久性鏈條中的一環。"
    ],
    "layers": [
     {
      "q": [
       "Why do enterprise SSDs carry a bank of capacitors?",
       "為什麼企業級 SSD 上面有一整排電容？"
      ],
      "a": [
       "For power-loss protection (PLP). The SSD acknowledges writes once they are in its DRAM or SRAM buffer and keeps recent FTL mapping updates in DRAM; if power disappears, that state must reach NAND or be recoverable. The capacitors hold enough energy for a few tens of milliseconds after the supply drops, so the controller can finish in-flight NAND programs, flush the write buffer and save the mapping journal. That lets the drive treat its cache as effectively non-volatile, which is why enterprise drives can acknowledge writes quickly and safely.",
       "為了斷電保護（PLP）。SSD 在資料進入 DRAM 或 SRAM buffer 時就回覆寫入完成，最近的 FTL 對應表更新也放在 DRAM；突然斷電時，這些狀態必須寫進 NAND 或能被復原。電容在電源掉了之後能撐幾十毫秒，讓控制器完成正在進行的 NAND program、把寫入 buffer 刷下去，並存好對應表的 journal。這讓 SSD 可以把自己的 cache 當成等同非揮發，所以企業級 SSD 能又快又安全地回覆寫入。"
      ],
      "key": [
       "The capacitors bridge the gap to flush acknowledged-but-volatile data and metadata.",
       "電容撐住時間，把已回覆但仍在揮發性記憶體中的資料和 metadata 刷下去。"
      ],
      "trap": [
       "Saying it is for surge protection, or to protect data already in NAND, which is non-volatile anyway.",
       "說是用來防突波，或保護已經在 NAND 裡的資料；NAND 本來就是非揮發的。"
      ]
     },
     {
      "q": [
       "Why is the mapping table a problem? It's about 1 GB per TB.",
       "對應表為什麼是問題？它大約每 TB 要 1 GB。"
      ],
      "a": [
       "A 4 KB-granular map with 4-byte entries needs about 1 GB per TB, so a 4 TB drive holds about 4 GB of map in DRAM, far too much to write out during a power failure. So drives do not flush the whole table: they checkpoint it periodically and journal recent changes, and on power loss they only flush the small dirty journal plus the write buffer, a few MB to tens of MB. A subtler reason for PLP is paired pages: in MLC and TLC, interrupting a program on an upper page can corrupt lower-page data already written on the same wordline, damaging old data; PLP lets the program finish.",
       "以 4 KB 為單位、每筆 4 位元組的對應表，每 TB 約要 1 GB，4 TB 的 SSD 在 DRAM 裡就有約 4 GB，斷電時根本來不及全部寫出去。所以 SSD 不會刷整張表：平常定期做 checkpoint、記錄最近變更的 journal，斷電時只要刷少量的 dirty journal 和寫入 buffer，幾 MB 到幾十 MB。PLP 還有一個比較隱晦的理由是 paired page：在 MLC、TLC 上，如果 upper page 的 program 被中斷，同一條 wordline 上早就寫好的 lower page 資料可能被破壞，等於舊資料也毀了；PLP 讓 program 能完成。"
      ],
      "key": [
       "Does the map-size math, explains checkpoint plus journal, and mentions paired-page corruption.",
       "會算對應表大小，解釋 checkpoint 加 journal，並提到 paired page 損毀。"
      ],
      "trap": [
       "Assuming the full mapping table is written out at power loss.",
       "以為斷電時會把整張對應表寫出去。"
      ]
     },
     {
      "q": [
       "Put a number on the energy.",
       "給個數字算能量。"
      ],
      "a": [
       "Say the drive draws about 10 W while flushing and needs about 40 ms: E = 10 W x 0.04 s = 0.4 J. The capacitors are charged to a higher voltage, say 33 V through a boost converter, and are usable until the regulator drops out at about 12 V, so E = 1/2 x C x (V1^2 - V2^2). With C = 2 mF: 0.5 x 0.002 x (1,089 - 144) = 0.001 x 945, about 0.95 J, roughly 2x margin. High voltage matters because energy scales with V squared: the same capacitor used from 12 V down to 5 V stores only 0.5 x 0.002 x (144 - 25), about 0.12 J.",
       "假設刷寫時功耗約 10 W、需要約 40 ms：E = 10 W x 0.04 s = 0.4 J。電容透過 boost 充到較高電壓，例如 33 V，可用到穩壓器掉出工作範圍的約 12 V，所以 E = 1/2 x C x (V1^2 - V2^2)。C = 2 mF 時：0.5 x 0.002 x (1,089 - 144) = 0.001 x 945，約 0.95 J，大約 2 倍餘裕。用高電壓是因為能量跟電壓平方成正比：同一顆電容如果從 12 V 用到 5 V，只有 0.5 x 0.002 x (144 - 25)，約 0.12 J。"
      ],
      "key": [
       "Uses 1/2 C (V1^2 - V2^2) with a cutoff voltage and explains why caps are charged high.",
       "用含截止電壓的 1/2 C (V1^2 - V2^2) 計算，並解釋為何電容要充到高電壓。"
      ],
      "trap": [
       "Using 1/2 C V^2 at full voltage and forgetting that energy below the cutoff is unusable.",
       "直接用滿電壓的 1/2 C V^2，忘了截止電壓以下的能量用不到。"
      ]
     },
     {
      "q": [
       "What if there is no PLP? What about client SSDs and fsync?",
       "那如果沒有 PLP 呢？消費級 SSD 和 fsync 會怎樣？"
      ],
      "a": [
       "Client drives usually have a volatile write cache and no PLP, or only partial protection for metadata at rest, so the OS must send FLUSH (or FUA writes) on fsync, and the drive must persist cached data and metadata before completing, which can take milliseconds. Enterprise drives with PLP can report no volatile write cache, so FLUSH is nearly free and fsync completes in tens of microseconds, a big win for database commit latency. Without PLP, only writes not yet flushed are at risk, provided the drive honors FLUSH; a drive that ignores FLUSH can corrupt filesystems and databases.",
       "消費級 SSD 通常有揮發性寫入快取但沒有 PLP，或只對靜態 metadata 有部分保護，所以 fsync 時 OS 必須送 FLUSH（或用 FUA 寫入），SSD 要先把快取資料和 metadata 落地才能回覆，可能要好幾毫秒。有 PLP 的企業級 SSD 可以回報沒有揮發性寫入快取，FLUSH 幾乎不花時間，fsync 幾十微秒就完成，對資料庫 commit 延遲是很大的優勢。沒有 PLP 時，只要 SSD 有正確遵守 FLUSH，風險只在尚未 flush 的寫入；如果 SSD 無視 FLUSH，檔案系統和資料庫就可能損毀。"
      ],
      "key": [
       "Connects PLP to FLUSH/FUA semantics and fsync latency.",
       "把 PLP 和 FLUSH/FUA 語意、fsync 延遲連起來。"
      ],
      "trap": [
       "Saying a drive without PLP puts all its data at risk; only unflushed writes are, if FLUSH is honored.",
       "說沒有 PLP 整顆碟的資料都有風險；其實只要遵守 FLUSH，風險只在未 flush 的寫入。"
      ]
     },
     {
      "q": [
       "What are the failure modes, and what's the system view?",
       "失效模式有哪些？系統層面怎麼看？"
      ],
      "a": [
       "Capacitors age: capacitance falls with time and temperature, so drives run periodic self-tests by measuring discharge, and if hold-up energy becomes insufficient they disable the write cache and raise a SMART warning, which shows up as a sudden performance drop. Capacitors also take board area, which is tight on M.2 and E1.S, limiting buffer size and pushing firmware toward faster, smaller flush paths. Validation means thousands of power cuts at random points under load. System view: PLP is one link in a durability chain with the filesystem, database WAL and cross-machine replication; replication covers single-node loss, but a facility-wide power event hits all replicas at once, so device-level PLP still matters.",
       "電容會老化：電容值隨時間和溫度下降，所以 SSD 會定期量放電做自我測試，如果 hold-up 能量不足就關掉寫入快取並發出 SMART 警告，表現出來就是效能突然掉下來。電容也很佔板面積，M.2、E1.S 上特別緊，這限制了 buffer 大小，也逼韌體走更快、更小的 flush 路徑。驗證要在負載下、隨機時間點斷電上千次。系統層面：PLP 只是持久性鏈條的一環，還有檔案系統、資料庫 WAL 和跨機器複寫；複寫能擋單機故障，但整個機房斷電會讓所有副本同時遭殃，所以裝置層的 PLP 仍然重要。"
      ],
      "key": [
       "Mentions capacitor aging and self-test, form-factor limits, validation and the end-to-end durability chain.",
       "有提到電容老化與自我測試、外型尺寸限制、驗證方式，以及端到端的持久性鏈條。"
      ],
      "trap": [
       "Treating PLP as a checkbox without considering aging and validation.",
       "把 PLP 當成規格表上打勾的項目，沒考慮老化和驗證。"
      ]
     }
    ]
   },
   {
    "id": "hdd-still",
    "px": "hdd",
    "part": "h_platter",
    "title": [
     "Flash is faster, so why do hyperscalers still buy hard drives?",
     "Flash 明明比較快，為什麼 hyperscaler 還在大量採購硬碟？"
    ],
    "why": [
     "Whether you reason in cost per TB, access density and TCO instead of peak speed.",
     "看你是不是用每 TB 成本、存取密度和 TCO 來思考，而不是只比誰快。"
    ],
    "wrap": [
     "Hyperscalers buy disks because most bytes are cold and they pay per terabyte: nearline HDD is about 3 to 5x cheaper per TB than QLC flash, since a drive's cost is mostly fixed and helium, SMR and HAMR keep raising capacity per drive. The catch is access density: about 200 IOPS whether the drive is 20 or 100 TB, and a 30 TB rebuild takes about 33 hours on one spindle, which is why they use flash tiers and declustered erasure coding. So it is tiering by $/TB, IOPS/TB, W/TB and rebuild window, not a speed contest.",
     "Hyperscaler 買硬碟是因為大部分資料是冷的，而且按 TB 付錢：nearline HDD 每 TB 比 QLC flash 便宜約 3 到 5 倍，因為硬碟成本大多是每顆固定，充氦、SMR、HAMR 一直把單顆容量往上推。代價是存取密度：不管 20 還是 100 TB，都只有約 200 IOPS；30 TB 單碟重建要約 33 小時，所以要搭配 flash 分層和 declustered erasure coding。重點是依 $/TB、IOPS/TB、W/TB、重建時間做分層，不是比誰快。"
    ],
    "layers": [
     {
      "q": [
       "Flash is faster, so why do hyperscalers still buy hard drives?",
       "Flash 明明比較快，為什麼 hyperscaler 還在大量採購硬碟？"
      ],
      "a": [
       "Because most stored bytes are cold and the bill is paid per terabyte, not per IOPS. Nearline HDD is roughly $15/TB while enterprise QLC SSD is still several times that, about 3 to 5x per TB. For exabyte-scale object storage such as photos, backups and logs that are rarely read, capacity cost dominates, so HDDs still hold the large majority of hyperscale exabytes. Flash sits in front as the hot tier and cache.",
       "因為絕大多數資料是冷資料，帳單是按 TB 算，不是按 IOPS 算。Nearline HDD 大約 $15/TB，企業級 QLC SSD 每 TB 仍貴約 3 到 5 倍。像照片、備份、log 這種 EB 等級、很少被讀的物件儲存，成本幾乎由容量決定，所以 hyperscale 的 EB 大部分還是放在硬碟上，flash 擺在前面當熱資料層和快取。"
      ],
      "key": [
       "Tiering: flash buys IOPS, disk buys cheap capacity.",
       "分層：flash 買的是 IOPS，硬碟買的是便宜容量。"
      ],
      "trap": [
       "Comparing only speed and calling HDDs obsolete ignores that most bytes are cold.",
       "只比速度就說硬碟過時，忽略了大部分資料根本是冷的。"
      ]
     },
     {
      "q": [
       "OK, but SSDs keep getting cheaper. Why hasn't the gap closed?",
       "可是 SSD 一直在降價，為什麼差距還沒收斂？"
      ],
      "a": [
       "NAND cost falls through more layers and more bits per cell, but each layer generation adds process steps and fab capex, so $/bit now drops maybe 15 to 20% a year instead of the old 30%+. An HDD's BOM (spindle motor, heads, actuator, enclosure) is roughly fixed per drive, so adding platters (helium allows about 10), SMR (about +15 to 20%) and HAMR (about 3 TB per platter today) cuts $/TB directly. Power is comparable too: a 30 TB drive at about 7 W is roughly 0.25 W/TB.",
       "NAND 降價靠堆更多層和每個 cell 存更多 bit，但每一代都增加製程步驟和晶圓廠資本支出，現在每年 $/bit 大概只降 15 到 20%，不像以前 30% 以上。硬碟的 BOM（主軸馬達、讀寫頭、致動器、外殼）每顆大致固定，所以多塞碟片（充氦可到約 10 片）、SMR（約多 15 到 20%）、HAMR（目前每片約 3 TB）都直接壓低 $/TB。功耗也差不多：30 TB 硬碟約 7 W，約 0.25 W/TB。"
      ],
      "key": [
       "HDD cost is mostly fixed per drive, so capacity per drive drives $/TB.",
       "硬碟成本主要是每顆固定，所以單顆容量決定 $/TB。"
      ],
      "trap": [
       "Predicting an imminent crossover without looking at the NAND capex curve.",
       "沒看 NAND 資本支出曲線就斷言馬上會交叉。"
      ]
     },
     {
      "q": [
       "Then what if we just keep making HDDs bigger, say 100 TB per drive?",
       "那就一直把硬碟做大，例如單顆 100 TB，不就好了？"
      ],
      "a": [
       "You hit the IOPS-per-TB wall. A 7200 rpm drive does about 150 to 200 random IOPS no matter its capacity: at 20 TB that is about 8 IOPS/TB, at 100 TB about 2 IOPS/TB. If a workload needs a fixed access density, the extra capacity is stranded. Mitigations are dual actuators (roughly 2x IOPS), flash caching, and placing only truly cold data on the biggest drives.",
       "會撞到 IOPS/TB 的牆。7200 rpm 硬碟不管多大，隨機 IOPS 都約 150 到 200：20 TB 時約 8 IOPS/TB，100 TB 時只剩約 2 IOPS/TB。如果工作負載需要固定的存取密度，多出來的容量就用不到。解法是雙致動器（IOPS 約 2 倍）、flash 快取，以及只把真正的冷資料放到最大顆的碟上。"
      ],
      "key": [
       "Capacity grows, access density falls.",
       "容量上升，存取密度下降。"
      ],
      "trap": [
       "Assuming bigger platters make the drive faster; random IOPS is mechanical.",
       "以為碟片變大硬碟就變快；隨機 IOPS 是機械決定的。"
      ]
     },
     {
      "q": [
       "Put a number on rebuilding a failed 30 TB drive.",
       "幫我估一下，一顆 30 TB 硬碟掛掉要重建多久？"
      ],
      "a": [
       "At about 250 MB/s average sustained: 30e12 / 250e6 = 120,000 s, about 33 hours writing flat out to one replacement drive, and several days if throttled behind foreground traffic. During that window a second or third failure in a RAID-6 style group risks data loss. Hyperscalers instead use erasure coding declustered across hundreds of drives, so each survivor rebuilds a small slice in parallel and the job finishes in about an hour, limited by network rather than one spindle.",
       "以平均持續 250 MB/s 計：30e12 / 250e6 = 120,000 秒，約 33 小時，這還是全速寫一顆替換碟；如果要讓前台流量優先，會拉到好幾天。這段期間 RAID-6 類的群組再壞一兩顆就有掉資料風險。Hyperscaler 改用分散在數百顆碟上的 declustered erasure coding，每顆存活的碟平行重建一小塊，約一小時就做完，瓶頸變成網路而不是單一主軸。"
      ],
      "key": [
       "Show bytes divided by bandwidth, then explain declustered erasure coding.",
       "先算容量除以頻寬，再講 declustered erasure coding。"
      ],
      "trap": [
       "Calling classic RAID-5 rebuild acceptable at 30 TB; the exposure window is far too long.",
       "說 30 TB 用傳統 RAID-5 重建沒問題；曝險時間太長了。"
      ]
     },
     {
      "q": [
       "So where does the HDD argument break, and where is the industry heading?",
       "那硬碟的論點在哪裡會失效？產業往哪走？"
      ],
      "a": [
       "It breaks for latency or IOPS-heavy data such as databases and AI training shuffles, and when rack power or floor space becomes the binding constraint rather than $/TB, where 60 to 120 TB QLC SSDs win on TB per rack unit. The likely future: HDD remains the bulk cold and warm tier via HAMR (path to about 10 TB per platter), host-managed SMR with zoned interfaces and multi-actuator; QLC takes warm tiers; tape keeps archive. The senior answer chooses by $/TB, IOPS/TB, W/TB and rebuild window together.",
       "對延遲或 IOPS 很重的資料（資料庫、AI 訓練 shuffle）就不適用；當瓶頸變成機櫃電力或空間而不是 $/TB 時，60 到 120 TB 的 QLC SSD 在每 U 容量上會贏。未來大概是：硬碟靠 HAMR（路線圖約每片 10 TB）、host-managed SMR 搭配 zoned 介面、多致動器，繼續當冷資料和溫資料的主力；QLC 吃下溫資料層；磁帶守住歸檔。資深的回答是同時看 $/TB、IOPS/TB、W/TB 和重建時間來選。"
      ],
      "key": [
       "Multi-metric tiering: $/TB, IOPS/TB, W/TB and rebuild window.",
       "多指標分層：$/TB、IOPS/TB、W/TB、重建時間。"
      ],
      "trap": [
       "Declaring a single winner; the real answer is a tiered system.",
       "硬要選一個贏家；正確答案是分層系統。"
      ]
     }
    ]
   },
   {
    "id": "ldpc",
    "px": "hdd",
    "part": "h_soc",
    "title": [
     "Why did storage controllers move from BCH to LDPC error correction?",
     "為什麼儲存控制器的 ECC 從 BCH 換成 LDPC？"
    ],
    "why": [
     "Whether you connect media raw bit error rate, soft information and tail latency into one story.",
     "看你能不能把媒體原始錯誤率、soft information 和尾端延遲串成一個完整的故事。"
    ],
    "wrap": [
     "Controllers moved to LDPC because media RBER climbed toward 1e-2 with TLC, QLC and denser platters, beyond what hard-decision BCH could fix at reasonable parity; strictly, SSDs went BCH to LDPC while hard drives went Reed-Solomon to iterative LDPC. LDPC wins because soft reads give per-bit confidence that belief propagation exploits, about 2 dB of gain. The cost is tail latency: a soft retry makes a read 3 to 4x slower, barely moving the mean but owning p99, so modern designs track read voltages and let the host fail fast to a replica.",
     "控制器改用 LDPC，是因為 TLC、QLC 和更高密度碟片讓 RBER 逼近 1e-2，超過 hard-decision BCH 在合理 parity 下能修的範圍；嚴格說 SSD 是 BCH 換 LDPC，硬碟是 Reed-Solomon 換迭代式 LDPC。LDPC 贏在 soft read 給每個 bit 可信度，belief propagation 拿來用，約多 2 dB 增益。代價是尾端延遲：一次 soft 重試讓讀取慢 3 到 4 倍，平均幾乎不變但 p99 被它吃掉，所以現代設計會追蹤讀取電壓，並讓 host fail-fast 改讀 replica。"
    ],
    "layers": [
     {
      "q": [
       "Why did storage controllers move from BCH to LDPC error correction?",
       "為什麼儲存控制器的 ECC 從 BCH 換成 LDPC？"
      ],
      "a": [
       "Because raw bit error rate outgrew what BCH can fix at sane parity. BCH is a hard-decision algebraic code: correcting about 40 to 70 bits per 1 KB is fine around RBER 1e-4 to 1e-3, but TLC and QLC near end of life or after retention approach 1e-2. LDPC with soft-decision decoding gets within about 1 dB of the Shannon limit and tolerates roughly 2 to 3x higher RBER at similar overhead. One correction to the premise: BCH to LDPC is the SSD story; hard drives moved from Reed-Solomon to iterative LDPC-based read channels.",
       "因為原始錯誤率（RBER）已經超過 BCH 在合理 parity 下能修的範圍。BCH 是 hard-decision 的代數碼，每 1 KB 修約 40 到 70 bit，在 RBER 約 1e-4 到 1e-3 時夠用，但 TLC、QLC 接近壽命末期或資料放久了會逼近 1e-2。LDPC 搭配 soft-decision 解碼可以逼近 Shannon 極限約 1 dB 內，同樣 overhead 下能承受約 2 到 3 倍的 RBER。題目前提要修正一下：BCH 換 LDPC 是 SSD 的故事；硬碟是從 Reed-Solomon 換成以 LDPC 為基礎的迭代式 read channel。"
      ],
      "key": [
       "Rising RBER plus LDPC's ability to use soft information.",
       "RBER 上升，加上 LDPC 能用 soft information。"
      ],
      "trap": [
       "Saying LDPC is simply a stronger code, or claiming HDDs used BCH.",
       "只說 LDPC 比較強，或說硬碟以前用 BCH。"
      ]
     },
     {
      "q": [
       "Why does soft-decision information help so much?",
       "為什麼 soft-decision 的資訊幫助這麼大？"
      ],
      "a": [
       "A hard read gives one bit per cell with no confidence. A soft read re-senses the page at shifted reference voltages, so the controller knows which cells sit close to a threshold and converts that to a log-likelihood ratio per bit. LDPC belief propagation passes these confidences along the parity graph, trusting strong bits and flipping weak ones, worth about 2 dB of coding gain. BCH's algebraic decoder simply cannot consume confidence values.",
       "Hard read 每個 cell 只給一個 bit，沒有可信度。Soft read 會用偏移的參考電壓重讀，控制器就知道哪些 cell 靠近門檻，轉成每個 bit 的 LLR。LDPC 的 belief propagation 在 parity 圖上傳遞這些可信度，相信強的 bit、翻轉弱的 bit，大約多出 2 dB 的編碼增益。BCH 的代數解碼器根本吃不進可信度。"
      ],
      "key": [
       "Extra reads produce LLRs that belief propagation exploits.",
       "多讀幾次產生 LLR，belief propagation 拿來用。"
      ],
      "trap": [
       "Not knowing where soft information physically comes from in NAND.",
       "講不出 NAND 裡 soft information 實際是怎麼來的。"
      ]
     },
     {
      "q": [
       "Then what if we just used a stronger BCH with more parity?",
       "那用更強的 BCH、多給一點 parity 不行嗎？"
      ],
      "a": [
       "You pay twice. Decoder area and power grow with correction capability t (Berlekamp-Massey and Chien search scale roughly with t squared and t), and at t above about 100 per sector the decoder gets large and slow. More parity steals spare area, which at terabyte scale is real money or lost user capacity. And you still leave the roughly 2 dB of soft gain on the table, so BCH falls off a cliff exactly when the media gets noisy.",
       "會付兩次代價。解碼器面積和功耗隨修正能力 t 成長（Berlekamp-Massey 和 Chien search 約為 t 平方和 t 的量級），每 sector t 超過約 100 時解碼器又大又慢。多給 parity 會吃掉 spare area，在 TB 級就是真金白銀或少掉的使用者容量。而且還是拿不到那約 2 dB 的 soft gain，媒體一變吵，BCH 就直接掉下懸崖。"
      ],
      "key": [
       "Hard-decision codes hit diminishing returns in area, parity and gain.",
       "Hard-decision 碼在面積、parity、增益上都邊際遞減。"
      ],
      "trap": [
       "Assuming parity overhead is free.",
       "以為 parity overhead 不用錢。"
      ]
     },
     {
      "q": [
       "Put a number on the latency cost of soft decoding.",
       "幫我估一下 soft decoding 的延遲代價。"
      ],
      "a": [
       "A TLC page read tR is about 50 to 80 us and hard LDPC decode adds a few us. If that fails, a soft read needs maybe 2 to 6 extra senses: 3 x 60 us = 180 us plus transfer and more decoder iterations, so the read takes 3 to 4x nominal. If 1% of reads go soft, the mean only rises about 0.01 x 200 us = 2 us, but p99 lands on the soft path, and p99.9 with read-retry tables can reach milliseconds.",
       "TLC 一頁的 tR 約 50 到 80 us，hard LDPC 解碼多幾 us。失敗的話 soft read 要再多讀約 2 到 6 次：3 x 60 us = 180 us，加上傳輸和更多次迭代，整個 read 變成正常的 3 到 4 倍。如果 1% 的讀取要走 soft，平均只增加約 0.01 x 200 us = 2 us，但 p99 正好落在 soft 路徑上，p99.9 碰到 read-retry 表可以到毫秒級。"
      ],
      "key": [
       "Soft retries barely move the mean but dominate the tail.",
       "Soft 重試幾乎不影響平均，卻主宰尾端延遲。"
      ],
      "trap": [
       "Reporting average latency only.",
       "只報平均延遲。"
      ]
     },
     {
      "q": [
       "Where does LDPC break, and how do senior teams handle it at fleet scale?",
       "LDPC 在哪裡會撐不住？資深團隊在整個機群層級怎麼處理？"
      ],
      "a": [
       "LDPC has an error floor and a variable iteration count, so latency is non-deterministic, and as QLC and PLC push RBER up, more reads fall onto the slow soft path, costing tail latency and power. Mitigations: continuous read-voltage tracking so the first read is near optimal, stronger hard-decision LDPC modes, ML-based threshold prediction, cross-die parity as a last resort, and host-side fail-fast so a datacenter can fetch from a replica instead of waiting on a deep retry. HDD read channels face the same pressure, adding two-dimensional detection as tracks shrink. The senior view: ECC is co-designed with media, firmware and system-level redundancy.",
       "LDPC 有 error floor，迭代次數不固定，所以延遲不可預期；QLC、PLC 把 RBER 再往上推，就有更多讀取掉進慢的 soft 路徑，尾端延遲和功耗都變差。對策：持續追蹤讀取電壓讓第一次讀就接近最佳、更強的 hard-decision LDPC 模式、用 ML 預測門檻、跨 die 的 parity 當最後手段，以及讓 host 端 fail-fast，資料中心直接去 replica 拿，不用等深層重試。硬碟 read channel 也面臨同樣壓力，磁軌變窄後加入二維偵測。資深觀點：ECC 要和媒體、韌體、系統層級的冗餘一起設計。"
      ],
      "key": [
       "Trade decode depth against failing fast to a replica.",
       "在解碼深度和 fail-fast 改讀 replica 之間取捨。"
      ],
      "trap": [
       "Treating ECC as a standalone block instead of part of the fleet's latency SLO.",
       "把 ECC 當獨立模組，沒想到它是整個機群延遲 SLO 的一部分。"
      ]
     }
    ]
   },
   {
    "id": "npu",
    "px": "edge",
    "part": "e_soc",
    "title": [
     "Why put an NPU in a car's compute box instead of just a bigger GPU?",
     "車用運算盒為什麼要放 NPU，而不是直接放一顆更大的 GPU？"
    ],
    "why": [
     "Whether you reason from energy per operation and the thermal envelope, and see the flexibility risk.",
     "看你能不能從每次運算的能耗和散熱限制出發，同時看到彈性不足的風險。"
    ],
    "wrap": [
     "In a car the constraint is sustained performance per watt in a box limited to about 100 W at up to 85 C, so a fixed-dataflow INT8 NPU wins because energy is dominated by data movement and systolic arrays reuse every fetched weight. Eight cameras at 30 fps need about 24 TOPS of real work, about 80 TOPS peak at 30% utilization, roughly 27 W on an NPU versus about 80 W on a less efficient path. The risk is flexibility: transformers and new operators can fall back to the GPU, so real SoCs ship both, and you choose by sustained perf/W on your own model plus seven years of software support.",
     "車上的限制是約 100 W、最高 85 C 環境下的持續每瓦效能，固定資料流的 INT8 NPU 會贏，因為能耗主要在搬資料，systolic array 把每個讀進來的權重重複使用。八顆相機 30 fps 約需 24 TOPS 的有效運算，30% 利用率下要約 80 TOPS 峰值，NPU 約 27 W，效率差的路徑要約 80 W。風險是彈性：transformer 和新 operator 可能退回 GPU，所以實際 SoC 兩者都有，最後依你自己模型的持續 perf/W 加上七年的軟體支援來選。"
    ],
    "layers": [
     {
      "q": [
       "Why put an NPU in a car's compute box instead of just a bigger GPU?",
       "車用運算盒為什麼要放 NPU，而不是直接放一顆更大的 GPU？"
      ],
      "a": [
       "Performance per watt under a hard thermal budget. A fixed-dataflow MAC array running INT8 delivers several TOPS/W because it skips instruction fetch, warp scheduling and register-file traffic and reuses data in local SRAM, while a general GPU path at automotive clocks is typically lower. A car compute box often has about 50 to 150 W total, must survive about 85 C cabin or under-hood ambient, and ideally avoids active fans, so sustained efficiency decides. The premise is partly false though: most automotive SoCs, NVIDIA's included, ship both a GPU with tensor cores and dedicated deep-learning accelerators.",
       "答案是在嚴格散熱預算下的每瓦效能。固定資料流的 MAC 陣列跑 INT8 可以做到每瓦好幾 TOPS，因為它省掉了指令擷取、warp 排程和 register file 存取，資料在本地 SRAM 重複使用；車規時脈下的通用 GPU 路徑通常比較低。車用運算盒總功耗常只有約 50 到 150 W，環境溫度可能到約 85 C，最好不要用風扇，所以看的是持續效率。不過題目前提只對一半：大部分車用 SoC（包括 NVIDIA 的）都同時有帶 tensor core 的 GPU 和專用的深度學習加速器。"
      ],
      "key": [
       "Sustained TOPS/W inside a fixed thermal envelope, and it is usually GPU plus NPU, not either/or.",
       "固定散熱預算下的持續 TOPS/W，而且通常是 GPU 加 NPU，不是二選一。"
      ],
      "trap": [
       "Quoting peak TOPS as if that were the deciding metric.",
       "拿峰值 TOPS 當決定性指標。"
      ]
     },
     {
      "q": [
       "Why exactly is a fixed dataflow so much more efficient?",
       "固定資料流到底為什麼省這麼多？"
      ],
      "a": [
       "Because energy is dominated by moving data, not doing math. An 8-bit MAC costs on the order of 0.1 to 0.3 pJ in a modern node, while fetching a byte from DRAM costs on the order of 100 pJ, several hundred times more. A systolic array fetches each weight once and reuses it across many activations, and the compiler schedules tiles statically, so there are no caches to miss or schedulers to power. INT8 also cuts multiplier area roughly 10x versus FP32 and memory traffic 4x.",
       "因為能耗主要花在搬資料，不是算數學。先進製程下一次 8-bit MAC 約 0.1 到 0.3 pJ，從 DRAM 讀一個 byte 約 100 pJ 的量級，差了好幾百倍。Systolic array 每個權重只讀一次，重複用在很多 activation 上，compiler 靜態排好 tile，沒有 cache miss，也不用替排程器供電。INT8 相對 FP32 乘法器面積約小 10 倍，記憶體流量少 4 倍。"
      ],
      "key": [
       "Data movement dominates energy; reuse and static scheduling win.",
       "能耗被資料搬移主宰；重複使用和靜態排程是關鍵。"
      ],
      "trap": [
       "Saying NPUs are faster because they have more cores.",
       "說 NPU 比較快是因為核心比較多。"
      ]
     },
     {
      "q": [
       "Then what if the models change to transformers? Is the NPU dead silicon?",
       "那如果模型換成 transformer 呢？NPU 會不會變廢矽？"
      ],
      "a": [
       "Partly a real risk. The big matmuls map fine, but softmax, layer norm, dynamic shapes and attention over variable sequence lengths may fall back to CPU or GPU, and utilization collapses. A car program runs about 5 to 7 years from silicon freeze to end of production, so hardware chosen today must run networks invented later. That is why newer NPUs add vector units, FP16 and FP8, and bigger SRAM, and why programmable tensor cores keep a seat in the box.",
       "確實有部分風險。大的矩陣乘法還是很好對應，但 softmax、layer norm、動態 shape、變長序列的 attention 可能要退回 CPU 或 GPU 跑，利用率就崩了。一個車型專案從晶片凍結到停產約 5 到 7 年，今天選的硬體得跑之後才發明的網路。所以新一代 NPU 加了向量單元、FP16、FP8 和更大的 SRAM，可程式化的 tensor core 也一直保有一席之地。"
      ],
      "key": [
       "Silicon lifetime outlasts model fashions; flexibility is the price of efficiency.",
       "晶片壽命比模型流行週期長；效率的代價是彈性。"
      ],
      "trap": [
       "Claiming transformers are just matmul so nothing changes.",
       "說 transformer 就是矩陣乘法所以完全沒差。"
      ]
     },
     {
      "q": [
       "Put a number on the power for a camera perception stack.",
       "幫我估一下一套相機感知要多少功耗。"
      ],
      "a": [
       "Say 8 cameras at 30 fps and a backbone of about 100 GOPs per frame: 8 x 30 x 100e9 = 24 TOPS of useful work. At about 30% real utilization you need about 80 TOPS peak. At about 3 TOPS/W that is roughly 27 W; at about 1 TOPS/W effective it is about 80 W before adding CPU, ISP and LPDDR, which blows a passively cooled budget. Bandwidth matters too: shared LPDDR5 of about 200 GB/s is gone fast if weights and activations are not reused on chip.",
       "假設 8 顆相機、30 fps，backbone 每幀約 100 GOPs：8 x 30 x 100e9 = 24 TOPS 的有效運算。實際利用率約 30%，就需要約 80 TOPS 峰值。每瓦約 3 TOPS 的話約 27 W；有效只有每瓦 1 TOPS 就約 80 W，還沒算 CPU、ISP 和 LPDDR，被動散熱的預算直接爆掉。頻寬也重要：共用的 LPDDR5 約 200 GB/s，權重和 activation 不在晶片上重複使用的話很快就吃光。"
      ],
      "key": [
       "Size from workload and utilization, not datasheet peak.",
       "從工作量和利用率推算，不是看規格書峰值。"
      ],
      "trap": [
       "Assuming 100% utilization of peak TOPS.",
       "假設峰值 TOPS 能用到 100%。"
      ]
     },
     {
      "q": [
       "Where does the NPU approach break, and where is the industry going?",
       "NPU 這條路在哪裡會出問題？產業往哪走？"
      ],
      "a": [
       "It breaks when the compiler cannot map new operators, when memory bandwidth rather than MACs bounds performance, and when INT8 quantization error hurts rare-case detection that safety cases care about. ISO 26262 also demands ECC, lockstep or redundancy, adding area. The trend is central compute with GPU plus accelerator, FP8 and lower-precision formats for transformers, larger on-chip SRAM, chiplets, and many OEMs designing their own accelerators. The senior answer: pick by sustained perf/W on your actual network under the thermal limit, plus a software stack that survives seven years of model churn.",
       "會在幾種情況出問題：compiler 對不了新的 operator、效能受限於記憶體頻寬而不是 MAC、INT8 量化誤差傷到安全論證在意的罕見情境偵測。ISO 26262 還要求 ECC、lockstep 或冗餘，面積再增加。趨勢是 GPU 加加速器的中央運算、為 transformer 支援 FP8 和更低精度、更大的片上 SRAM、chiplet，以及很多車廠自己設計加速器。資深答案：用你實際的網路在散熱限制下量持續 perf/W，再加上一套能撐七年模型更迭的軟體堆疊。"
      ],
      "key": [
       "Sustained perf/W on the real model plus software longevity.",
       "實際模型上的持續 perf/W，加上軟體壽命。"
      ],
      "trap": [
       "Ignoring functional safety and quantization effects on edge cases.",
       "忽略功能安全，以及量化對極端案例的影響。"
      ]
     }
    ]
   },
   {
    "id": "serdes",
    "px": "edge",
    "part": "e_deser",
    "title": [
     "Why do car cameras use GMSL or FPD-Link serializers instead of running MIPI CSI-2 cables?",
     "車用相機為什麼用 GMSL 或 FPD-Link 序列器，而不是直接拉 MIPI CSI-2 線？"
    ],
    "why": [
     "Whether you understand physical-layer reach, one-cable power and control, bandwidth budgeting and EMC.",
     "看你懂不懂實體層傳輸距離、單線供電與控制、頻寬預算和 EMC。"
    ],
    "wrap": [
     "D-PHY CSI-2 is a low-swing, short-reach board interface good for well under a couple of metres, while a car camera sits 5 to 15 m away through connectors and noise. A GMSL or FPD-Link serializer puts video, a control back-channel and power on one 50 ohm coax. An 8 MP, 30 fps RAW12 camera needs about 249 M pixels/s x 12 bits = 3 Gbps, about 3.4 with overhead, which fits a 6 Gbps link; compressing onto 1 Gbps Ethernet costs latency and fidelity. In production you monitor CRC and lock for EMC and connector issues, and the industry is moving toward open standards like MIPI A-PHY.",
     "D-PHY CSI-2 是低擺幅、短距的板上介面，遠不到幾公尺；車用相機則在 5 到 15 公尺外，中間有連接器又有雜訊。GMSL 或 FPD-Link 序列器把影像、控制回傳和電源放在一條 50 ohm 同軸上。8 MP、30 fps、RAW12 相機需要每秒約 249 M 像素 x 12 bit = 3 Gbps，加 overhead 約 3.4 Gbps，放得進 6 Gbps 鏈路；壓縮後走 1 Gbps 乙太網路會犧牲延遲和保真度。量產時要監控 CRC 和鎖定狀態以因應 EMC 和連接器問題，產業正往 MIPI A-PHY 這類開放標準走。"
    ],
    "layers": [
     {
      "q": [
       "Why do car cameras use GMSL or FPD-Link serializers instead of running MIPI CSI-2 cables?",
       "車用相機為什麼用 GMSL 或 FPD-Link 序列器，而不是直接拉 MIPI CSI-2 線？"
      ],
      "a": [
       "MIPI CSI-2 over D-PHY is built for short runs inside a phone: low swing of about 200 mV, a forwarded clock lane, and single-ended low-power signaling, good for roughly tens of centimetres up to about a metre on a controlled flex. A car camera can be 5 to 15 m away through several inline connectors in a noisy chassis. A SerDes like GMSL or FPD-Link packs the CSI-2 lanes into one coax or shielded pair at several Gbps with an embedded clock, and also carries power and the I2C/GPIO back-channel.",
       "MIPI CSI-2 走 D-PHY 是設計給手機內部短距離用的：擺幅約 200 mV、另拉一條時脈 lane、還有單端的低功耗模式，在受控的軟板上大約幾十公分到一公尺左右。車用相機可能離主機 5 到 15 公尺，中間經過好幾個連接器，車體環境又很吵。GMSL 或 FPD-Link 這類 SerDes 把 CSI-2 的 lane 打包成一條同軸或屏蔽對絞線、跑數 Gbps、時脈嵌入資料，同時還帶電源和 I2C/GPIO 回傳通道。"
      ],
      "key": [
       "D-PHY is a short-reach board interface; SerDes is a cable link.",
       "D-PHY 是板上短距介面，SerDes 是線纜鏈路。"
      ],
      "trap": [
       "Saying CSI-2 is too slow; the problem is reach and robustness, not raw rate.",
       "說 CSI-2 太慢；問題是距離和穩健性，不是速率。"
      ]
     },
     {
      "q": [
       "Why coax with power-over-coax rather than just running more twisted pairs?",
       "為什麼用同軸加 power-over-coax，而不是多拉幾對雙絞線？"
      ],
      "a": [
       "One coax carries forward video (about 6 Gbps for GMSL2, about 12 Gbps for GMSL3), a reverse control channel of order 100 Mbps, and DC power injected through inductors in a bias-T. That replaces about 4 to 5 differential pairs plus power and I2C wires per camera. With 8 to 12 cameras, fewer conductors mean less harness weight, cheaper connectors, and a controlled 50 ohm shielded line with good EMC.",
       "一條同軸可以同時傳前向影像（GMSL2 約 6 Gbps，GMSL3 約 12 Gbps）、約 100 Mbps 量級的反向控制通道，以及透過 bias-T 電感注入的直流電源。這取代了每顆相機約 4 到 5 對差動線加電源線和 I2C 線。車上有 8 到 12 顆相機，導線少就代表線束輕、連接器便宜，而且是阻抗受控的 50 ohm 屏蔽線，EMC 好。"
      ],
      "key": [
       "One wire for video, control and power cuts harness cost and weight.",
       "一條線搞定影像、控制、電源，降低線束成本和重量。"
      ],
      "trap": [
       "Forgetting the back-channel and power, which are half the value.",
       "忘了回傳通道和供電，那是一半的價值。"
      ]
     },
     {
      "q": [
       "Then what if we compress the video and use 1000BASE-T1 automotive Ethernet instead?",
       "那如果把影像壓縮，改用 1000BASE-T1 車用乙太網路呢？"
      ],
      "a": [
       "A raw 8 MP stream is about 3 Gbps, so 1 Gbps Ethernet needs compression. H.264 or H.265 adds encode and decode latency of up to about a frame (33 ms at 30 fps), costs encoder power at the camera, and adds artifacts that can hurt perception networks and the central ISP that wants raw Bayer data. Ethernet cameras do exist for lower-resolution surround view, and multi-gig automotive Ethernet is emerging, but for front perception a point-to-point SerDes gives deterministic microsecond-level latency and raw pixels.",
       "8 MP 原始資料約 3 Gbps，1 Gbps 乙太網路就得壓縮。H.264 或 H.265 編解碼最多增加約一幀的延遲（30 fps 時 33 ms），相機端要多一顆編碼器的功耗，還會產生壓縮失真，傷到感知網路，以及想要原始 Bayer 資料的中央 ISP。低解析度的環景相機確實有用乙太網路的，multi-gig 車用乙太網路也在興起，但前視感知用點對點 SerDes，延遲是確定性的微秒級，而且是原始像素。"
      ],
      "key": [
       "Compression costs latency, power and fidelity that perception cares about.",
       "壓縮會付出感知最在意的延遲、功耗和保真度。"
      ],
      "trap": [
       "Ignoring that perception and ISP want raw, low-latency pixels.",
       "忽略感知和 ISP 要的是低延遲的原始像素。"
      ]
     },
     {
      "q": [
       "Put a number on the link bandwidth for an 8 MP, 30 fps camera.",
       "幫我算一下 8 MP、30 fps 相機需要多少鏈路頻寬。"
      ],
      "a": [
       "3840 x 2160 is about 8.3 M pixels; x 30 fps is about 249 M pixels/s. In RAW12 that is 249e6 x 12 = about 3.0 Gbps; adding about 15% for blanking, packet headers and line coding gives about 3.4 Gbps. That fits a 6 Gbps GMSL2 link with margin. RAW12 at 60 fps or multi-exposure HDR roughly doubles it to about 7 Gbps, which pushes you to a 12 Gbps class link such as GMSL3 or MIPI A-PHY.",
       "3840 x 2160 約 8.3 M 像素，乘 30 fps 約每秒 249 M 像素。RAW12 就是 249e6 x 12，約 3.0 Gbps；再加約 15% 的 blanking、封包標頭和線路編碼，約 3.4 Gbps。這放進 6 Gbps 的 GMSL2 還有餘裕。RAW12 跑 60 fps 或多重曝光 HDR 大約翻倍到 7 Gbps，就得上 12 Gbps 等級的鏈路，例如 GMSL3 或 MIPI A-PHY。"
      ],
      "key": [
       "Pixels x fps x bits per pixel plus overhead, compared against link rate with margin.",
       "像素 x fps x 每像素 bit 數再加 overhead，跟鏈路速率比較並留餘裕。"
      ],
      "trap": [
       "Forgetting overhead or HDR multi-exposure and sizing with zero margin.",
       "忘了 overhead 或 HDR 多重曝光，算到零餘裕。"
      ]
     },
     {
      "q": [
       "Where does a SerDes link fail in the field, and where is the industry heading?",
       "SerDes 鏈路在實車上會怎麼壞？產業往哪走？"
      ],
      "a": [
       "Failures come from EMC (meeting CISPR 25 emissions and bulk-current-injection immunity), connector corrosion or water ingress raising insertion loss, cable aging, PoC inductor saturation under load current, and ground shifts. Symptoms are lost lock and dropped frames, so production designs monitor CRC errors, eye margin and lock status and report them to the safety monitor. GMSL and FPD-Link are proprietary and not interoperable, which ties OEMs to one supplier; MIPI A-PHY (up to about 16 Gbps over about 15 m) and ASA Motion Link are the open-standard responses, and 12 to 16 Gbps classes are coming for higher-resolution cameras.",
       "故障來源有 EMC（要過 CISPR 25 輻射和 BCI 抗擾度）、連接器腐蝕或進水讓插入損失變大、線材老化、PoC 電感在負載電流下飽和、地電位偏移。症狀是失鎖和掉幀，所以量產設計會監控 CRC 錯誤、眼圖餘裕和鎖定狀態，回報給安全監控。GMSL 和 FPD-Link 都是專有協定、彼此不相容，車廠會被綁在單一供應商；MIPI A-PHY（約 15 公尺可到約 16 Gbps）和 ASA Motion Link 是開放標準的回應，更高解析度相機會推動 12 到 16 Gbps 等級。"
      ],
      "key": [
       "Link diagnostics, EMC margin and supply-chain lock-in drive open standards.",
       "鏈路診斷、EMC 餘裕和供應商綁定，推動開放標準。"
      ],
      "trap": [
       "Treating the link as done once it passes in the lab.",
       "以為在實驗室能跑就結束了。"
      ]
     }
    ]
   },
   {
    "id": "auto-eth",
    "px": "edge",
    "part": "e_can",
    "title": [
     "Why is the car moving from CAN to automotive Ethernet?",
     "汽車為什麼從 CAN 往車用乙太網路移動？"
    ],
    "why": [
     "Whether you can quantify bandwidth, explain zonal architecture and determinism, and know why CAN survives.",
     "看你能不能量化頻寬、解釋 zonal 架構和確定性，並知道 CAN 為什麼還活著。"
    ],
    "wrap": [
     "Cars move to Ethernet for the backbone because CAN FD gives about 0.7 Mbps of real payload at normal load, so a 1 GB OTA would take about 3 hours versus about 100 s on 100BASE-T1, and zonal architectures need Gbps links to aggregate traffic and cut a 30 to 60 kg harness. But CAN stays at the edges, where multidrop cost under a dollar per node beats switched Ethernet, and 10BASE-T1S and CAN XL are converging there. Ethernet only becomes safe for control with TSN scheduling, gPTP time and redundancy, so the real answer is a mixed network designed end to end for latency and safety.",
     "汽車骨幹改用乙太網路，是因為 CAN FD 在一般負載下有效資料只有約 0.7 Mbps，1 GB OTA 要約 3 小時，100BASE-T1 約 100 秒；zonal 架構也需要 Gbps 鏈路來匯流並減輕 30 到 60 公斤的線束。但 CAN 會留在邊緣，每節點不到一美元的多點匯流排比交換式乙太網路便宜，10BASE-T1S 和 CAN XL 在那裡逐漸靠攏。乙太網路要靠 TSN 排程、gPTP 時間和冗餘才適合控制流量，所以真正的答案是端到端針對延遲和安全設計的混合網路。"
    ],
    "layers": [
     {
      "q": [
       "Why is the car moving from CAN to automotive Ethernet?",
       "汽車為什麼從 CAN 往車用乙太網路移動？"
      ],
      "a": [
       "Bandwidth and architecture. Classic CAN tops out at 1 Mbps and CAN FD typically runs a 2 to 5 Mbps data phase, while 100BASE-T1 and 1000BASE-T1 give 100 Mbps and 1 Gbps full duplex over one twisted pair. Software-defined vehicles need OTA updates, sensor streams and service-oriented middleware like SOME/IP, which CAN cannot carry. Ethernet also enables a zonal backbone between zone controllers and central compute. But the premise overstates it: CAN is not being replaced wholesale, it is being pushed to the edges.",
       "原因是頻寬和架構。傳統 CAN 最高 1 Mbps，CAN FD 資料段通常 2 到 5 Mbps；100BASE-T1 和 1000BASE-T1 用一對雙絞線就有 100 Mbps 和 1 Gbps 全雙工。軟體定義車需要 OTA 更新、感測器資料流，以及 SOME/IP 這類服務導向中介軟體，CAN 扛不動。乙太網路也讓 zone controller 和中央運算之間能用 zonal 骨幹。不過題目講得太滿：CAN 不是被全面取代，而是被推到邊緣。"
      ],
      "key": [
       "Ethernet for the backbone, CAN at the edges.",
       "骨幹用乙太網路，邊緣留 CAN。"
      ],
      "trap": [
       "Saying CAN is obsolete and will disappear.",
       "說 CAN 過時、會消失。"
      ]
     },
     {
      "q": [
       "Why does a zonal architecture need Ethernet, and what does it save?",
       "為什麼 zonal 架構需要乙太網路？能省到什麼？"
      ],
      "a": [
       "In a domain architecture each function's ECU is wired to its sensors and actuators wherever they sit, so harnesses run the length of the car; a modern harness is roughly 2 to 4 km and 30 to 60 kg. Zonal designs connect each device to the nearest zone controller, which aggregates traffic onto a few high-speed backbone links to central compute. That aggregation needs hundreds of Mbps to Gbps, and OEMs report harness length and weight savings on the order of tens of percent.",
       "Domain 架構下，每個功能的 ECU 要把線拉到它的感測器和致動器，不管它們在哪，所以線束跑遍整台車；現代車的線束大約 2 到 4 公里、30 到 60 公斤。Zonal 設計讓每個裝置接到最近的 zone controller，再匯流到幾條高速骨幹連到中央運算。這種匯流需要數百 Mbps 到 Gbps，車廠公開的線束長度和重量節省約在數十個百分點的量級。"
      ],
      "key": [
       "Aggregation by location needs a high-bandwidth backbone.",
       "依位置匯流就需要高頻寬骨幹。"
      ],
      "trap": [
       "Talking only about speed and missing wiring weight and cost.",
       "只講速度，沒提線束重量和成本。"
      ]
     },
     {
      "q": [
       "Then what if we replaced every CAN node with Ethernet?",
       "那如果把所有 CAN 節點都換成乙太網路呢？"
      ],
      "a": [
       "Cost and topology kill it. A CAN transceiver costs well under a dollar and the bus is multi-drop with built-in priority arbitration, while switched Ethernet is point-to-point and needs a PHY per node plus switch ports, several dollars per endpoint. A window motor or seat switch needs a few bytes every tens of ms, not 100 Mbps, and CAN's error handling and tooling are mature across the supply chain. The Ethernet answer for that tier is 10BASE-T1S, a 10 Mbps multidrop bus, while CAN XL pushes CAN to about 10 to 20 Mbps, so the two worlds are converging.",
       "成本和拓樸會讓它不划算。CAN transceiver 遠低於一美元，匯流排是多點連接、內建優先權仲裁；交換式乙太網路是點對點，每個節點要一顆 PHY 加 switch port，每個端點好幾美元。車窗馬達或座椅開關每幾十 ms 只送幾個 byte，不需要 100 Mbps，而且 CAN 的錯誤處理和工具鏈在整個供應鏈都很成熟。乙太網路在這一層的答案是 10BASE-T1S（10 Mbps 多點匯流排），CAN XL 則把 CAN 推到約 10 到 20 Mbps，兩邊正在靠攏。"
      ],
      "key": [
       "Match the bus to the node: multidrop low cost at the edge.",
       "依節點選匯流排：邊緣用低成本多點。"
      ],
      "trap": [
       "Ignoring per-node cost and the multidrop advantage.",
       "忽略每個節點的成本和多點連接的優勢。"
      ]
     },
     {
      "q": [
       "Put a number on it: how long would an OTA image take over CAN FD versus Ethernet?",
       "幫我算：一個 OTA 映像檔走 CAN FD 和走乙太網路各要多久？"
      ],
      "a": [
       "A CAN FD frame with 64 data bytes at 500 kbps arbitration and 2 Mbps data: about 30 arbitration bits take 60 us, and about 600 data-phase bits including CRC and stuffing take 300 us, so about 360 us per frame, about 2,800 frames/s or about 1.4 Mbps of payload at 100% load. Buses run near 50%, so about 0.7 Mbps: a 1 GB image takes 8e9 / 0.7e6 = about 11,000 s, about 3 hours. On 100BASE-T1 at about 80 Mbps payload it is 8e9 / 80e6 = 100 s.",
       "一個 64 byte 資料的 CAN FD 幀，仲裁段 500 kbps、資料段 2 Mbps：約 30 個仲裁 bit 花 60 us，含 CRC 和 bit stuffing 約 600 個資料段 bit 花 300 us，每幀約 360 us，每秒約 2,800 幀，100% 負載下約 1.4 Mbps 有效資料。匯流排一般只用到約 50%，所以約 0.7 Mbps：1 GB 映像要 8e9 / 0.7e6 約 11,000 秒，約 3 小時。100BASE-T1 有效約 80 Mbps，就是 8e9 / 80e6 = 100 秒。"
      ],
      "key": [
       "Account for frame overhead and realistic bus load.",
       "要算進幀 overhead 和實際匯流排負載。"
      ],
      "trap": [
       "Using the nominal 5 Mbps as payload throughput.",
       "把標稱 5 Mbps 直接當有效吞吐量。"
      ]
     },
     {
      "q": [
       "Ethernet is not deterministic by default. Where does it break, and how do you fix it?",
       "乙太網路本身不是確定性的。它會在哪裡出問題？怎麼解？"
      ],
      "a": [
       "Switches queue frames, so a burst of camera or OTA traffic can delay a brake or steering message unpredictably, and a switch failure takes out every link through it. TSN fixes this: 802.1AS gPTP for a common time base, 802.1Qbv time-aware scheduling, credit-based shaping, frame preemption, and 802.1CB redundant paths, with MACsec for security. Gateways between CAN and Ethernet add latency and are a classic bottleneck. The senior view is a mixed network: TSN Ethernet backbone, 10BASE-T1S and CAN or CAN XL at the edges, with latency budgets and ASIL decomposition designed end to end.",
       "Switch 會把封包排隊，一陣相機或 OTA 流量就可能讓煞車或轉向訊息延遲不可預期；一顆 switch 掛掉，經過它的鏈路全斷。TSN 就是解法：802.1AS gPTP 提供共同時基、802.1Qbv 時間感知排程、credit-based shaping、frame preemption、802.1CB 冗餘路徑，加上 MACsec 做安全。CAN 和乙太網路之間的 gateway 會加延遲，是典型瓶頸。資深觀點是混合網路：TSN 乙太網路骨幹、邊緣用 10BASE-T1S 和 CAN 或 CAN XL，延遲預算和 ASIL 分解要端到端設計。"
      ],
      "key": [
       "TSN plus redundancy makes Ethernet safe for control traffic.",
       "TSN 加冗餘，乙太網路才適合控制流量。"
      ],
      "trap": [
       "Assuming higher bandwidth alone guarantees low latency.",
       "以為頻寬夠高就保證低延遲。"
      ]
     }
    ]
   },
   {
    "id": "lidar-1550",
    "px": "lidar",
    "part": "l_laser",
    "title": [
     "Why can a 1550 nm lidar emit far more power than a 905 nm one?",
     "為什麼 1550 nm 光達可以比 905 nm 打出高很多的功率？"
    ],
    "why": [
     "Whether you understand eye-safety physics, the detector cost behind it, and the real range gain after square-root scaling.",
     "看你懂不懂人眼安全的物理、背後的偵測器成本，以及開根號之後真正的距離增益。"
    ],
    "wrap": [
     "The difference is eye safety, not physics of emission: 905 nm passes through the cornea and lens and gets focused about 1e5x onto the retina, while 1550 nm is absorbed by water in the front of the eye, so Class 1 limits allow one to several orders of magnitude more energy. Range only scales with the square root of power, so 10x power gives about 3x range, eroded by noisier InGaAs detectors and partly by rain on the window and wet targets. The price is expensive InGaAs receivers and fiber lasers, so cheap volume lidar stays at 905 nm with silicon SPADs, while 1550 serves long range and FMCW.",
     "差別在人眼安全，不是發光的物理：905 nm 會穿過角膜和水晶體，被聚焦約 1e5 倍到視網膜上；1550 nm 在眼睛前段就被水吸收，所以 Class 1 限值允許高一到好幾個數量級的能量。距離只跟功率的平方根成正比，功率 10 倍約換 3 倍距離，還會被雜訊較高的 InGaAs 偵測器、以及窗口水膜和濕目標吃掉一部分。代價是昂貴的 InGaAs 接收器和光纖雷射，所以便宜的量產光達還是 905 nm 配矽 SPAD，1550 則服務長距和 FMCW。"
    ],
    "layers": [
     {
      "q": [
       "Why can a 1550 nm lidar emit far more power than a 905 nm one?",
       "為什麼 1550 nm 光達可以比 905 nm 打出高很多的功率？"
      ],
      "a": [
       "It is allowed to, not inherently able to: the limit is eye safety, which depends on wavelength. At 905 nm the cornea and lens are transparent and focus the beam onto a tiny retinal spot, concentrating irradiance by roughly 1e5. At 1550 nm water in the cornea and aqueous humor absorbs the light before it reaches the retina, so the Class 1 limits in IEC 60825-1 allow one to several orders of magnitude more energy, depending on pulse width and averaging. The limit at 1550 is then corneal heating, not retinal damage.",
       "精確說是「被允許」而不是「本來就能」：限制來自人眼安全，而它跟波長有關。905 nm 時角膜和水晶體是透明的，會把光聚焦到視網膜上一個很小的點，輻照度放大約 1e5 倍。1550 nm 的光在到達視網膜之前就被角膜和房水裡的水吸收了，所以 IEC 60825-1 的 Class 1 限值允許的能量高一到好幾個數量級，看脈衝寬度和平均方式而定。1550 的限制變成角膜發熱，而不是視網膜損傷。"
      ],
      "key": [
       "Retinal focusing at 905 versus absorption in the front of the eye at 1550.",
       "905 會聚焦到視網膜，1550 在眼睛前段就被吸收。"
      ],
      "trap": [
       "Saying 1550 nm light is weaker or lower energy per photon so it is safe.",
       "說 1550 nm 光比較弱或光子能量低所以安全。"
      ]
     },
     {
      "q": [
       "OK, so why doesn't everyone just use 1550 nm?",
       "既然這樣，為什麼大家不全部用 1550 nm？"
      ],
      "a": [
       "Cost of the receiver and the source. Silicon stops absorbing beyond about 1.1 um, so 1550 needs InGaAs APDs or SPADs, which cost more, have higher dark counts, and are harder to build into large arrays. The source is usually an erbium fiber laser or amplifier rather than cheap edge-emitting diodes or VCSEL arrays at 905. At high volume that is a large per-unit cost gap, which is why low-cost lidars are mostly 905 nm with silicon SPADs.",
       "接收端和光源的成本。矽在約 1.1 um 以上就不吸收了，所以 1550 要用 InGaAs 的 APD 或 SPAD，比較貴、暗計數比較高，也比較難做成大陣列。光源通常是摻鉺光纖雷射或放大器，而不是 905 那種便宜的邊射型雷射二極體或 VCSEL 陣列。量產時每台的成本差距很大，所以低成本光達大多是 905 nm 搭配矽 SPAD。"
      ],
      "key": [
       "Silicon cannot detect 1550, so the whole optical chain gets expensive.",
       "矽看不到 1550，整條光學鏈都變貴。"
      ],
      "trap": [
       "Talking only about the laser and forgetting the detector.",
       "只講雷射，忘了偵測器。"
      ]
     },
     {
      "q": [
       "Then what if it rains? Doesn't water absorb 1550 nm?",
       "那下雨呢？水不是會吸收 1550 nm 嗎？"
      ],
      "a": [
       "Yes, partly offsetting the advantage. Liquid water absorbs about 10 per cm at 1550 nm versus about 0.07 per cm at 905, but in rain the beam passes through only a tiny total path length of water, so the extra attenuation in the air is moderate. The bigger hits are a wet film on the sensor window and wet targets whose reflectivity drops. Fog is dominated by Mie scattering from droplets of similar size to both wavelengths, so both suffer similarly.",
       "是的，會抵銷一部分優勢。液態水在 1550 nm 的吸收係數約每公分 10，905 nm 約每公分 0.07；但下雨時光束實際穿過的水總路徑很短，所以空氣中多出來的衰減有限。影響更大的是感測器窗口上的水膜，以及目標表面變濕讓反射率下降。霧則是由水滴的 Mie 散射主導，水滴大小對兩個波長都差不多，所以兩者一樣受影響。"
      ],
      "key": [
       "Absorption is real but the path in water is short; windows and wet targets matter more.",
       "吸收是真的，但在水裡的路徑很短；窗口和濕目標影響更大。"
      ],
      "trap": [
       "Claiming 1550 is useless in rain, or that rain does not matter at all.",
       "說 1550 下雨就廢了，或說下雨完全沒差。"
      ]
     },
     {
      "q": [
       "Put a number on the range advantage.",
       "幫我量化一下距離優勢。"
      ],
      "a": [
       "For a diffuse target filling the beam, received power scales as P x reflectivity / R squared, so range scales with the square root of power. If eye safety lets you emit 10x more average power, range grows by sqrt(10), about 3.2x before other losses. InGaAs has lower efficiency and more noise, eating part of that, so a 905 system seeing a 10% target at about 100 m might reach roughly 200 to 250 m at 1550. Solar background is also about 3x lower per nm at 1550 than at 905, helping daytime SNR.",
       "對於填滿光束的漫射目標，接收功率約與 P x 反射率 / R 平方成正比，所以距離跟功率的平方根成正比。如果人眼安全允許平均功率多 10 倍，距離約變成 sqrt(10)，約 3.2 倍（還沒算其他損失）。InGaAs 效率較低、雜訊較高，會吃掉一部分，所以 905 系統對 10% 目標看約 100 公尺，1550 大概可到 200 到 250 公尺。1550 的太陽背景光每 nm 約比 905 低 3 倍，對白天 SNR 也有幫助。"
      ],
      "key": [
       "Range goes with the square root of power, not linearly.",
       "距離跟功率的平方根成正比，不是線性。"
      ],
      "trap": [
       "Saying 10x power gives 10x range.",
       "說功率 10 倍距離就 10 倍。"
      ]
     },
     {
      "q": [
       "Where does the 1550 advantage break, and where is lidar heading?",
       "1550 的優勢在哪裡失效？光達產業往哪走？"
      ],
      "a": [
       "It breaks on cost at mass-market volume, on high power heating the window and drawing more electrical power, and because ranging past about 250 m matters mostly for highway trucks and high-speed driving. High pulse energy can also damage camera sensors, a known issue for any powerful lidar. The trends split: 905 nm with silicon SPAD arrays and VCSELs for cheap solid-state units, largely driving volume in China; 1550 nm for long range and for FMCW coherent lidar, which measures per-point velocity and resists sunlight and interference. The senior answer weighs range need, cost per unit and weather performance per program.",
       "會在幾個地方失效：大眾市場量產的成本；高功率讓窗口發熱、耗電增加；而且超過約 250 公尺的測距主要只對高速公路卡車和高速行駛有意義。高脈衝能量還可能打壞相機感光元件，這是任何高功率光達都有的已知問題。趨勢是分流：905 nm 搭配矽 SPAD 陣列和 VCSEL 做便宜的固態光達，量主要由中國市場推動；1550 nm 用在長距和 FMCW 同調光達，可量測每個點的速度，抗陽光和互相干擾。資深的回答是依每個專案的距離需求、單價和天候表現來權衡。"
      ],
      "key": [
       "Wavelength choice is a cost, range and weather trade per program.",
       "波長選擇是每個專案在成本、距離、天候間的取捨。"
      ],
      "trap": [
       "Presenting 1550 as strictly superior.",
       "把 1550 講成全面勝出。"
      ]
     }
    ]
   },
   {
    "id": "ptp",
    "px": "avflow",
    "part": "a_switch",
    "title": [
     "Lidar and camera timestamps are 5 ms apart. Does it matter?",
     "光達和相機的時間戳差了 5 ms，這有關係嗎？"
    ],
    "why": [
     "Whether you turn a time error into a spatial error and know the full sync chain, not just PTP.",
     "看你能不能把時間誤差換算成空間誤差，並理解整條同步鏈，而不是只會說 PTP。"
    ],
    "wrap": [
     "Yes: 5 ms at 30 m/s is 15 cm, 30 cm against oncoming traffic, and a 30 deg/s yaw adds about 13 cm at 50 m, enough to misalign fusion. Offsets come from crystal drift of tens of ppm, software stamping after queues, and sensors whose measurement spans time. gPTP with hardware timestamps gets clocks within 1 us, but you still need to trigger cameras as the lidar sweeps past and deskew points, because a 10 Hz lidar takes about 17 ms to cross a 60 deg camera view, about 50 cm at highway speed. In production you budget and monitor time like any other safety signal.",
     "有關係：30 m/s 下 5 ms 是 15 公分，對向來車是 30 公分，30 deg/s 偏航在 50 公尺處再多約 13 公分，足以讓融合對不準。偏差來自數十 ppm 的晶振漂移、佇列之後才打的軟體時間戳，以及本身就橫跨一段時間的量測。gPTP 加硬體時間戳可以把時脈對到 1 us 內，但還是要在光達掃過時觸發相機並對點做 deskew，因為 10 Hz 光達掃過 60 度相機視野約要 17 ms，高速下約 50 公分。量產時要像其他安全訊號一樣，為時間訂預算並持續監控。"
    ],
    "layers": [
     {
      "q": [
       "Lidar and camera timestamps are 5 ms apart. Does it matter?",
       "光達和相機的時間戳差了 5 ms，這有關係嗎？"
      ],
      "a": [
       "Yes, depending on speed. At 30 m/s ego speed, 5 ms is 30 x 0.005 = 15 cm; against an oncoming car also at 30 m/s the closing speed is 60 m/s, so 30 cm. Rotation is worse at range: a 30 deg/s yaw for 5 ms is 0.15 deg, which at 50 m is 50 x 0.0026 = about 13 cm laterally. Projecting lidar points onto an image with that offset smears object edges by several pixels and corrupts fusion and training labels.",
       "有關係，看速度。自車 30 m/s 時，5 ms 就是 30 x 0.005 = 15 公分；對向車也是 30 m/s 時，相對速度 60 m/s，就是 30 公分。旋轉在遠處更糟：30 deg/s 的偏航角速度乘 5 ms 是 0.15 度，在 50 公尺處約 50 x 0.0026 = 13 公分的橫向誤差。帶著這種偏移把光達點投影到影像上，物體邊緣會糊掉好幾個像素，融合和訓練標註都會被汙染。"
      ],
      "key": [
       "Convert time error to distance using relative and rotational motion.",
       "用相對運動和旋轉把時間誤差換成距離。"
      ],
      "trap": [
       "Saying 5 ms is small so it does not matter, without doing the multiplication.",
       "沒乘一下就說 5 ms 很小沒關係。"
      ]
     },
     {
      "q": [
       "Why do the timestamps disagree in the first place?",
       "那時間戳一開始為什麼會不一致？"
      ],
      "a": [
       "Each sensor has its own clock domain and its own notion of when a measurement happened. Free-running crystals drift at tens of ppm: 20 ppm relative means 20 us per second, so 5 ms after about 250 s. Software often stamps data on arrival after driver and network queues, adding milliseconds of jitter. And the measurement itself spans time: a camera exposure plus rolling-shutter readout, and a spinning lidar's 100 ms revolution.",
       "每個感測器有自己的時脈域，對「量測何時發生」的定義也不同。自由振盪的晶振會漂移數十 ppm：相對 20 ppm 就是每秒 20 us，約 250 秒就漂 5 ms。軟體常在資料經過驅動和網路佇列、到達時才打時間戳，又多了毫秒級的抖動。而且量測本身就有時間長度：相機曝光加 rolling shutter 讀出，以及旋轉式光達一圈 100 ms。"
      ],
      "key": [
       "Clock drift, software stamping and the measurement's own duration.",
       "時脈漂移、軟體打戳，以及量測本身的時間長度。"
      ],
      "trap": [
       "Blaming only the network.",
       "只怪網路。"
      ]
     },
     {
      "q": [
       "Then what if we run PTP on everything? Is that enough?",
       "那所有東西都跑 PTP 呢？這樣就夠了嗎？"
      ],
      "a": [
       "PTP or gPTP with hardware timestamping in the MAC or PHY aligns clocks to well under 1 us, versus about 1 ms class for software NTP, usually disciplined by a GNSS PPS grandmaster. But a common clock only labels time correctly; it does not make sensors sample at the same instant. You also need to trigger camera exposure when the lidar beam sweeps through that camera's field of view, and to deskew each lidar point using ego motion from the IMU.",
       "PTP 或 gPTP 在 MAC 或 PHY 做硬體時間戳，可以把時脈對齊到遠低於 1 us，軟體 NTP 大約只有 1 ms 等級，通常用 GNSS PPS 當 grandmaster。但共同時脈只是讓時間「標對」，不會讓感測器在同一瞬間取樣。你還需要在光達掃過該相機視野時觸發相機曝光，並用 IMU 的自車運動對每個光達點做 deskew。"
      ],
      "key": [
       "Sync labels time; triggering and deskew align the actual samples.",
       "同步是把時間標對；觸發和 deskew 才是對齊實際取樣。"
      ],
      "trap": [
       "Thinking PTP alone solves fusion alignment.",
       "以為只靠 PTP 就解決融合對齊。"
      ]
     },
     {
      "q": [
       "Put a number on the error that remains even with perfect clock sync.",
       "幫我算一下，時脈完全同步之後還剩多少誤差。"
      ],
      "a": [
       "A 10 Hz spinning lidar takes 100 ms per revolution, so a 60 deg camera field of view is swept in 60/360 x 100 = about 17 ms. The points inside one camera frame therefore span about 17 ms, which at 30 m/s is about 50 cm of ego travel unless deskewed. A rolling-shutter camera adds about 10 to 30 ms from top row to bottom row. So the 5 ms offset is often not the largest error; per-point and per-row timing is.",
       "10 Hz 旋轉式光達一圈 100 ms，60 度的相機視野要掃 60/360 x 100，約 17 ms。所以同一幀相機裡的光達點橫跨約 17 ms，30 m/s 下不做 deskew 就是約 50 公分的自車位移。Rolling shutter 相機從第一列到最後一列又多約 10 到 30 ms。所以 5 ms 的偏差常常不是最大的誤差，逐點和逐列的時間才是。"
      ],
      "key": [
       "Sweep time and rolling shutter exceed the clock offset.",
       "掃描時間和 rolling shutter 比時脈偏差還大。"
      ],
      "trap": [
       "Stopping at the 5 ms number and ignoring intra-frame timing.",
       "只算 5 ms，忽略幀內的時間差。"
      ]
     },
     {
      "q": [
       "Where does a sync scheme fail in practice, and what does a senior design look like?",
       "同步方案實際上會怎麼壞？資深的設計長什麼樣子？"
      ],
      "a": [
       "Failures: the grandmaster loses GNSS and time jumps when it returns; asymmetric link delays bias PTP; non-PTP-aware switches add jitter; a driver stamps after a queue; and deskew using ego motion cannot fix other moving objects, whose motion must be estimated by tracking. A senior design sets an explicit time budget per sensor, uses holdover oscillators and slew rather than step corrections, monitors sync offset as a health signal that can degrade fusion confidence, and carries exposure-midpoint timestamps in sensor metadata. The industry trend is gPTP-capable sensors end to end, and solid-state lidars and global-shutter cameras that shrink intra-frame skew.",
       "故障情境：grandmaster 失去 GNSS，恢復時時間跳動；鏈路延遲不對稱讓 PTP 有偏差；不支援 PTP 的 switch 加入抖動；驅動在佇列之後才打戳；用自車運動做 deskew 修不了其他移動物體，那要靠追蹤估計它們的運動。資深設計會為每個感測器訂明確的時間預算，用 holdover 振盪器並以 slew 而非跳變方式修正，把同步偏差當健康訊號監控，偏太多就降低融合信心，並在感測器 metadata 裡帶曝光中點時間戳。產業趨勢是感測器端到端支援 gPTP，以及用固態光達和 global shutter 相機縮小幀內時間差。"
      ],
      "key": [
       "Treat time as a monitored safety signal with a budget.",
       "把時間當成有預算、受監控的安全訊號。"
      ],
      "trap": [
       "Assuming sync, once configured, never drifts or fails.",
       "以為同步設定好就永遠不會漂或壞。"
      ]
     }
    ]
   },
   {
    "id": "isolation",
    "px": "mcu",
    "part": "m_iso",
    "title": [
     "Why does an industrial data-acquisition board need galvanic isolation?",
     "工業資料擷取板為什麼需要電氣隔離（galvanic isolation）？"
    ],
    "why": [
     "Whether you separate ground loops, common-mode range and safety, and can price the trade-off.",
     "看你能不能把接地迴路、共模範圍、安全分開講清楚，並評估取捨的代價。"
    ],
    "wrap": [
     "Industrial DAQ boards isolate for three reasons: ground loops between plant grounds, common-mode voltages of hundreds of volts beyond any amplifier's rails, and operator safety at kV ratings. An in-amp's CMRR only works inside its rails and fades at high frequency; even 100 mV of ground difference at 80 dB rejection gives 10 uV, about 0.25 C on a thermocouple. To save cost, isolate once on the digital side after the ADC with a capacitive or magnetic isolator plus isolated DC/DC, and design creepage, CMTI and the power transformer's coupling as one system boundary.",
     "工業資料擷取板要隔離有三個理由：廠區各處地電位之間的接地迴路、超出任何放大器電源軌的數百伏特共模電壓，以及 kV 等級的人員安全。儀表放大器的 CMRR 只在電源軌內有效，高頻還會變差；就算只有 100 mV 地電位差、80 dB 抑制，也有 10 uV，熱電偶約 0.25 C 的誤差。想省成本就在 ADC 之後的數位端用電容式或磁耦式隔離器加隔離 DC/DC 隔一次，並把沿面距離、CMTI 和電源變壓器耦合當成同一個系統邊界來設計。"
    ],
    "layers": [
     {
      "q": [
       "Why does an industrial data-acquisition board need galvanic isolation?",
       "工業資料擷取板為什麼需要電氣隔離（galvanic isolation）？"
      ],
      "a": [
       "Three separate reasons. Ground loops: grounds across a plant can differ by volts at 50 or 60 Hz plus switching noise, and that difference drives current through signal references and shows up as error. Common-mode voltage: a sensor may sit on a 480 V motor phase or a high-side shunt far outside any ADC's input range. Safety: operators and the host PC must be protected by basic or reinforced insulation, often rated around 2.5 to 5 kVrms. Isolation is not mandatory for every board; a single-ground benchtop sensor may not need it.",
       "有三個不同的理由。接地迴路：廠區不同位置的地電位可能差好幾伏特的 50 或 60 Hz，再加上切換雜訊，這個電位差會在訊號參考上驅動電流，變成量測誤差。共模電壓：感測器可能掛在 480 V 的馬達相線或 high-side 分流電阻上，遠超出任何 ADC 的輸入範圍。安全：操作人員和主機 PC 要有基本或強化絕緣保護，額定常見約 2.5 到 5 kVrms。不是每塊板子都一定要隔離，單一接地的桌上型感測器可能就不需要。"
      ],
      "key": [
       "Ground loops, common-mode range and safety are three distinct reasons.",
       "接地迴路、共模範圍、安全是三個不同的理由。"
      ],
      "trap": [
       "Answering only 'for safety' or 'to reduce noise' without the mechanism.",
       "只說「為了安全」或「降雜訊」，講不出機制。"
      ]
     },
     {
      "q": [
       "Why can't a good differential or instrumentation amplifier handle that?",
       "為什麼一顆好的差動或儀表放大器處理不了？"
      ],
      "a": [
       "An in-amp rejects common-mode voltage only within its supply rails, typically around plus or minus 10 V, so hundreds of volts are simply out of range and can destroy it. Its CMRR of about 100 dB at 50 Hz falls sharply at higher frequencies, so fast switching edges from VFDs leak through. And it does nothing about a ground loop current flowing in cable shields and the board ground. Isolation lets the whole front end float with the sensor, so common-mode voltage appears across the barrier instead of the amplifier.",
       "儀表放大器只能在電源軌範圍內抑制共模電壓，通常約正負 10 V，幾百伏特直接超出範圍，甚至會燒掉。50 Hz 時約 100 dB 的 CMRR 在高頻會大幅下降，變頻器的快速切換邊緣就漏進來了。而且它對流過線材屏蔽和板子地的接地迴路電流完全沒辦法。隔離讓整個前端跟著感測器浮動，共模電壓落在隔離屏障上，而不是放大器上。"
      ],
      "key": [
       "CMRR works only inside the rails and falls off with frequency.",
       "CMRR 只在電源軌內有效，頻率越高越差。"
      ],
      "trap": [
       "Quoting a CMRR number without noting the input range limit.",
       "只引用 CMRR 數字，沒提輸入範圍的限制。"
      ]
     },
     {
      "q": [
       "Then what if we drop isolation to save cost?",
       "那如果為了省成本把隔離拿掉呢？"
      ],
      "a": [
       "You can sometimes, but be explicit about what you give up. A cheaper middle ground is one isolation barrier for the whole front end rather than per channel, and isolating digital signals after the ADC, which needs only an SPI digital isolator plus an isolated DC/DC, rather than analog isolation amplifiers. Dropping it entirely is acceptable only if all sensors share one ground, common-mode stays within the input range, and no safety rating is required. Otherwise you pay later in field failures, ground-loop errors and certification.",
       "有時可以，但要清楚說明放棄了什麼。比較便宜的折衷是整個前端共用一道隔離，而不是每通道各一道，並在 ADC 之後隔離數位訊號，只需要一顆 SPI 數位隔離器加隔離 DC/DC，不必用類比隔離放大器。完全拿掉只有在所有感測器同一接地、共模在輸入範圍內、而且沒有安全規範要求時才可以。不然會在現場故障、接地迴路誤差和認證上付出更大代價。"
      ],
      "key": [
       "Isolate once, digitally, after the ADC to cut cost.",
       "在 ADC 之後、用數位方式隔離一次來省成本。"
      ],
      "trap": [
       "Removing isolation without checking grounding and certification requirements.",
       "沒確認接地和認證要求就把隔離拿掉。"
      ]
     },
     {
      "q": [
       "Put a number on the error a ground difference causes, and on the barrier itself.",
       "幫我量化一下地電位差造成的誤差，還有隔離屏障本身的影響。"
      ],
      "a": [
       "Say 100 mV of 50 Hz ground difference and an effective 80 dB of rejection: 0.1 / 10,000 = 10 uV of error. A type K thermocouple gives about 41 uV per C, so that is about 0.25 C of error, already too much for a 0.1 C spec. The barrier is not perfect either: about 2 pF of coupling capacitance with a 100 kV/us common-mode edge gives i = C dV/dt = 2e-12 x 1e11 = 0.2 A of transient current, which is why isolators specify common-mode transient immunity.",
       "假設地電位差是 100 mV 的 50 Hz，有效抑制 80 dB：0.1 / 10,000 = 10 uV 的誤差。K 型熱電偶約每度 41 uV，所以約 0.25 C 的誤差，0.1 C 的規格已經不夠了。隔離屏障也不完美：約 2 pF 的耦合電容遇到 100 kV/us 的共模邊緣，i = C dV/dt = 2e-12 x 1e11 = 0.2 A 的暫態電流，這就是隔離器為什麼要規範 CMTI。"
      ],
      "key": [
       "Translate microvolts into the measured unit and size barrier current with C dV/dt.",
       "把微伏換成量測單位，並用 C dV/dt 估屏障電流。"
      ],
      "trap": [
       "Giving no number or forgetting that barrier capacitance leaks fast edges.",
       "不給數字，或忘了屏障電容會讓快速邊緣漏過去。"
      ]
     },
     {
      "q": [
       "Which isolator technology do you pick, and where does isolation itself fail?",
       "你會選哪種隔離技術？隔離本身會在哪裡失效？"
      ],
      "a": [
       "Optocouplers are cheap but slow, and their current transfer ratio degrades with age and temperature. Capacitive (SiO2) and magnetic (on-chip transformer) isolators reach about 100 Mbps with long lifetime and high CMTI, and are the modern default. Failure points: PCB creepage and clearance that do not meet the voltage rating, the isolated DC/DC transformer whose tens of pF of interwinding capacitance leaks common-mode noise and radiates EMI, and slow barrier aging under high continuous voltage. The trend is integrated isolated ADCs and sigma-delta modulators that send the bitstream across the barrier, plus integrated isolated power, with the senior view being to treat isolation as a system boundary designed for safety rating, CMTI and EMC together.",
       "光耦合器便宜但慢，CTR 會隨老化和溫度衰退。電容式（SiO2）和磁耦式（晶片內變壓器）隔離器可到約 100 Mbps，壽命長、CMTI 高，是現在的預設選擇。失效點：電路板的沿面距離和空間距離不符合電壓等級；隔離 DC/DC 變壓器有數十 pF 的繞組間電容，會讓共模雜訊漏過去並產生 EMI 輻射；高壓長時間下屏障慢慢老化。趨勢是整合式隔離 ADC 和把 bitstream 送過屏障的 sigma-delta modulator，加上整合式隔離電源；資深觀點是把隔離當作一個系統邊界，同時針對安全等級、CMTI 和 EMC 來設計。"
      ],
      "key": [
       "The barrier includes power, layout and EMI, not just the isolator chip.",
       "隔離屏障包含電源、佈局和 EMI，不只是隔離器那顆晶片。"
      ],
      "trap": [
       "Isolating the signal but forgetting the power path and creepage.",
       "隔離了訊號，卻忘了電源路徑和沿面距離。"
      ]
     }
    ]
   },
   {
    "id": "sar-sd",
    "px": "mcu",
    "part": "m_adc",
    "title": [
     "SAR or sigma-delta ADC for this industrial measurement board?",
     "這塊工業量測板該用 SAR 還是 sigma-delta ADC？"
    ],
    "why": [
     "Whether you choose from signal bandwidth, latency and channel scheme, and can compute noise and ENOB.",
     "看你是不是從訊號頻寬、延遲和通道架構來選，而且會算雜訊和 ENOB。"
    ],
    "wrap": [
     "I pick from the signal: slow microvolt sensors like thermocouples need about 1 uV rms noise, which is about 125 dB SNR or 20 effective bits, so a PGA plus sigma-delta with 50/60 Hz rejection wins. Fast, latency-sensitive or heavily multiplexed signals favour SAR, because sigma-delta's sinc filter needs about 3 output periods to settle after each mux switch, so 16 channels at 1 kSPS really get about 20 Hz each. Oversampling a SAR buys bits at 4x per bit but not linearity, and SAR needs a stronger anti-alias filter and driver. Either way reference noise and layout set the floor, so the choice follows bandwidth, latency, channel count and front-end cost.",
     "我會從訊號來選：熱電偶這種慢的微伏級感測器需要約 1 uV rms 雜訊，約 125 dB SNR、20 個有效位元，所以 PGA 加有 50/60 Hz 抑制的 sigma-delta 勝出。快的、對延遲敏感、或大量多工的訊號適合 SAR，因為 sigma-delta 的 sinc 濾波器每次切多工器後要約 3 個輸出週期才穩定，16 通道、1 kSPS 實際每通道只剩約 20 Hz。SAR 用 oversampling 每多 1 bit 要 4 倍，但換不到線性度，而且需要更強的抗混疊濾波器和驅動放大器。不管哪種，參考電壓雜訊和佈局決定底線，所以選擇取決於頻寬、延遲、通道數和前端成本。"
    ],
    "layers": [
     {
      "q": [
       "SAR or sigma-delta ADC for this industrial measurement board?",
       "這塊工業量測板該用 SAR 還是 sigma-delta ADC？"
      ],
      "a": [
       "It depends on the signal, so I would ask first. Slow, small signals such as thermocouples, RTDs and strain gauges favour sigma-delta: 24-bit converters with about 20 effective bits at tens of SPS to a few kSPS, a built-in PGA, and digital filters that notch 50 and 60 Hz. Fast or multiplexed signals such as vibration, current loops in a control system, or many channels scanned quickly favour SAR: 16 to 18 bits at about 1 MSPS with zero cycle latency per sample.",
       "要看訊號，所以我會先問清楚。熱電偶、RTD、應變計這類慢又小的訊號適合 sigma-delta：24-bit，在每秒幾十到幾千筆時約有 20 個有效位元，內建 PGA，數位濾波器還能濾掉 50 和 60 Hz。快的或需要多工的訊號，例如振動、控制迴路裡的電流、或要快速掃描很多通道，就適合 SAR：16 到 18 bit、約 1 MSPS，每筆樣本沒有管線延遲。"
      ],
      "key": [
       "Start from signal bandwidth, amplitude and channel scheme.",
       "從訊號頻寬、幅度和通道架構開始。"
      ],
      "trap": [
       "Picking sigma-delta simply because 24 bits sounds better.",
       "因為 24 bit 聽起來比較厲害就選 sigma-delta。"
      ]
     },
     {
      "q": [
       "Why is multiplexing many channels a problem for sigma-delta?",
       "為什麼 sigma-delta 做多通道多工會有問題？"
      ],
      "a": [
       "Because its digital decimation filter has memory. A sinc3 filter needs about 3 output periods to settle after the input steps, which is exactly what a mux switch is. At 1 kSPS output that is about 3 ms per channel, so scanning 16 channels takes about 48 ms, roughly 20 Hz per channel, even though the datasheet says 1 kSPS. A SAR's sample-and-hold makes each conversion independent, so 16 channels at 1 MSPS give 62.5 kSPS each, limited by mux and driver settling instead.",
       "因為它的數位抽取濾波器有記憶。sinc3 濾波器在輸入跳變之後約需 3 個輸出週期才穩定，而切換多工器正是一次跳變。輸出 1 kSPS 時每通道約 3 ms，掃 16 通道約 48 ms，每通道約只剩 20 Hz，雖然規格書寫 1 kSPS。SAR 的取樣保持讓每次轉換互相獨立，16 通道、1 MSPS 每通道就有 62.5 kSPS，限制改成多工器和驅動放大器的穩定時間。"
      ],
      "key": [
       "Filter settling after each mux switch divides the real per-channel rate.",
       "每次切多工器都要等濾波器穩定，實際每通道速率大打折扣。"
      ],
      "trap": [
       "Dividing the datasheet rate by channel count and ignoring settling.",
       "直接拿規格書速率除以通道數，忽略穩定時間。"
      ]
     },
     {
      "q": [
       "Then what if we use a fast SAR and oversample to get the resolution?",
       "那用快的 SAR 再 oversampling 拿解析度呢？"
      ],
      "a": [
       "It works within limits. Each extra bit needs 4x oversampling with white noise, so 16 to 20 bits needs 4^4 = 256x: 1 MSPS becomes about 4 kSPS, which is often fine. But averaging does not fix INL or reference drift, and it needs enough noise to dither. Anti-aliasing also differs: a sigma-delta modulator samples at MHz and its digital filter does most of the anti-alias work, so a simple RC suffices, while a SAR running near Nyquist needs a steeper analog anti-alias filter and a driver amp that settles its sampling kickback.",
       "在限制內可行。白雜訊下每多 1 個 bit 要 4 倍 oversampling，16 到 20 bit 要 4^4 = 256 倍：1 MSPS 變成約 4 kSPS，常常夠用。但平均修不了 INL 或參考電壓漂移，而且要有足夠的雜訊當 dither。抗混疊也不同：sigma-delta modulator 以 MHz 取樣，大部分抗混疊由數位濾波器完成，前面一個簡單 RC 就夠；SAR 接近 Nyquist 運作就需要比較陡的類比抗混疊濾波器，還要一顆能把取樣電容反衝穩定下來的驅動放大器。"
      ],
      "key": [
       "Oversampling trades rate for resolution but not linearity; AA filter burden shifts.",
       "Oversampling 用速率換解析度但換不到線性度；抗混疊負擔也跟著改變。"
      ],
      "trap": [
       "Claiming oversampling fixes everything, including INL.",
       "說 oversampling 什麼都能修，包括 INL。"
      ]
     },
     {
      "q": [
       "Put a number on the noise and ENOB you need.",
       "幫我算一下需要的雜訊和 ENOB。"
      ],
      "a": [
       "A type K thermocouple gives about 41 uV per C, so 0.1 C resolution needs about 4 uV, meaning input noise around 1 uV rms or below, which in practice means a PGA and sigma-delta. ENOB = (SNR - 1.76) / 6.02: with a 5 V peak-to-peak range, a full-scale sine is 1.77 V rms, and 1 uV rms noise gives SNR = 20 log(1.77e6), about 125 dB, so about 20.5 bits. A good 18-bit SAR at about 100 dB SNR gives about 16.3 bits. Also check kT/C: a 30 pF sampling cap has sqrt(4.1e-21 / 30e-12), about 12 uV rms of noise per sample.",
       "K 型熱電偶約每度 41 uV，要 0.1 C 解析度就要約 4 uV，等於輸入雜訊要在 1 uV rms 左右或更低，實務上就是 PGA 加 sigma-delta。ENOB = (SNR - 1.76) / 6.02：5 V 峰對峰的範圍，滿刻度正弦波是 1.77 V rms，1 uV rms 雜訊得到 SNR = 20 log(1.77e6)，約 125 dB，也就是約 20.5 bit。好的 18-bit SAR 約 100 dB SNR，約 16.3 bit。還要檢查 kT/C：30 pF 取樣電容每次取樣有 sqrt(4.1e-21 / 30e-12)，約 12 uV rms 的雜訊。"
      ],
      "key": [
       "Derive required noise from the sensor's sensitivity, then convert to ENOB.",
       "從感測器靈敏度推出雜訊需求，再換算 ENOB。"
      ],
      "trap": [
       "Quoting nominal bits instead of noise-limited effective bits.",
       "引用標稱位元數而不是受雜訊限制的有效位元。"
      ]
     },
     {
      "q": [
       "Where does each choice break, and what is the senior-level view?",
       "兩種選擇各在哪裡會出問題？資深的看法是什麼？"
      ],
      "a": [
       "Sigma-delta breaks in control loops, because the filter's group delay of several ms eats phase margin, and its 50 or 60 Hz rejection depends on the output rate you lock in. SAR breaks on front-end design: the driver, kickback and anti-alias filter are your problem, and at 24-bit-class targets the reference noise and drift, plus layout and grounding, dominate either way. The industry is blurring the line with easy-drive and continuous-time sigma-delta parts that have built-in anti-aliasing, precision SARs with integrated drivers, and simultaneous-sampling sigma-delta for power metering. The senior answer matches the converter to signal bandwidth, latency budget, channel count and total front-end cost, not resolution on the cover.",
       "Sigma-delta 在控制迴路會出問題，濾波器好幾 ms 的群延遲會吃掉相位餘裕，50 或 60 Hz 的抑制也綁定你選的輸出速率。SAR 的問題在前端設計：驅動放大器、反衝和抗混疊濾波器都要自己處理；到了 24-bit 等級的目標，不論哪一種，參考電壓的雜訊和漂移，還有佈局和接地都會變成主導因素。產業正在模糊兩者界線：有內建抗混疊、容易驅動的連續時間 sigma-delta，整合驅動器的精密 SAR，以及給電力量測用的同步取樣 sigma-delta。資深的答案是依訊號頻寬、延遲預算、通道數和整個前端成本來選，而不是看封面上的解析度。"
      ],
      "key": [
       "Latency and front-end cost decide, not headline bits.",
       "決定因素是延遲和前端成本，不是標題上的位元數。"
      ],
      "trap": [
       "Ignoring the reference and layout, which limit both architectures.",
       "忽略參考電壓和佈局，那是兩種架構共同的限制。"
      ]
     }
    ]
   },
   {
    "id": "touch-noise",
    "px": "touch",
    "part": "t_sensor",
    "title": [
     "The touchscreen goes haywire only while the phone charges with a cheap charger. Why?",
     "手機只有在用便宜充電器充電時，觸控螢幕會亂跳。為什麼？"
    ],
    "why": [
     "Whether you can trace common-mode noise through the user's body into a capacitive measurement and fix it in firmware.",
     "看你能不能追出共模雜訊如何經過人體進入電容量測，並在韌體上解決。"
    ],
    "wrap": [
     "A cheap charger skimps on common-mode filtering, so the phone's ground swings several to tens of volts against earth at the switching frequency. When a grounded finger touches, about 1 pF couples that in, around 10 pC against a 1 pC touch signal, and if its harmonics land near the 100 to 300 kHz TX frequency the synchronous demodulator treats it as signal. Firmware fixes it by listening and hopping to a quiet frequency, integrating more pulses, filtering coordinates and switching profiles on charger attach. Averaging only helps uncorrelated noise, and spread-spectrum chargers defeat hopping, so robust products treat noise immunity as a system budget across charger, grounding, stack and firmware.",
     "便宜充電器省掉了共模濾波，手機的地相對大地以切換頻率擺動幾伏到幾十伏。接地的手指一碰，約 1 pF 就把它耦合進來，大約 10 pC，而觸控訊號只有約 1 pC；諧波若落在 100 到 300 kHz 的 TX 頻率附近，同步解調器就把它當成訊號。韌體的解法是先聽雜訊再跳到安靜的頻率、多積分幾個脈衝、座標濾波，並在接上充電器時切換參數組。平均只對不相關雜訊有效，展頻充電器又會讓跳頻失效，所以穩健的產品會把抗雜訊當成橫跨充電器、接地、疊構和韌體的系統預算。"
    ],
    "layers": [
     {
      "q": [
       "The touchscreen goes haywire only while the phone charges with a cheap charger. Why?",
       "手機只有在用便宜充電器充電時，觸控螢幕會亂跳。為什麼？"
      ],
      "a": [
       "A cheap switching charger skimps on Y-capacitor and common-mode filtering, so the phone's whole ground swings relative to earth by several to tens of volts peak-to-peak at the switching frequency, tens to hundreds of kHz, plus harmonics. The phone does not see this on its own, because everything moves together. But the user's body is closer to earth potential, so when a finger touches the glass it couples that common-mode voltage into the sense electrodes, injecting charge that looks like extra touches or jitter. That is why it happens mainly while charging and while touching.",
       "便宜的交換式充電器省掉了 Y 電容和共模濾波，整支手機的地相對大地會以切換頻率（數十到數百 kHz）和其諧波擺動，幅度可達幾伏到幾十伏峰對峰。手機自己感覺不到，因為所有東西一起動。但使用者的身體比較接近大地電位，手指一碰到玻璃，就把這個共模電壓耦合進感應電極，注入的電荷看起來就像多出來的觸控點或座標抖動。所以通常只在充電、而且手指觸碰時才會發生。"
      ],
      "key": [
       "Charger common-mode noise enters through the finger, referenced to earth.",
       "充電器的共模雜訊以大地為參考，從手指灌進來。"
      ],
      "trap": [
       "Blaming ripple on the DC output; differential ripple is mostly filtered by the phone's PMIC.",
       "怪 DC 輸出的漣波；差模漣波大多被手機的 PMIC 濾掉了。"
      ]
     },
     {
      "q": [
       "Why is a mutual-capacitance controller vulnerable to that particular noise?",
       "為什麼 mutual-cap 控制器特別怕這種雜訊？"
      ],
      "a": [
       "Mutual-cap sensing drives each TX line at a fixed frequency, typically around 100 to 300 kHz, and synchronously demodulates the charge on RX lines to detect a touch-induced change of only about 0.1 to 0.5 pF out of a few pF. Synchronous demodulation rejects noise far from the TX frequency, but noise at or near the TX frequency or its harmonics passes straight through as if it were signal. A charger switching at tens of kHz has harmonics that land right in that band.",
       "Mutual-cap 感測以固定頻率驅動每條 TX 線，通常約 100 到 300 kHz，並在 RX 線上做同步解調，偵測觸控造成的電容變化，只有幾 pF 中的約 0.1 到 0.5 pF。同步解調能擋掉遠離 TX 頻率的雜訊，但在 TX 頻率或其諧波附近的雜訊就會被當成訊號直接通過。充電器在數十 kHz 切換，諧波剛好落進這個頻帶。"
      ],
      "key": [
       "In-band noise at the TX frequency is indistinguishable from signal.",
       "落在 TX 頻率的帶內雜訊和訊號無法區分。"
      ],
      "trap": [
       "Saying the controller is just too sensitive.",
       "只說控制器太敏感。"
      ]
     },
     {
      "q": [
       "Then what can the firmware do, without changing the charger?",
       "那不換充電器的話，韌體能做什麼？"
      ],
      "a": [
       "Several layers. Frequency hopping: periodically scan with TX off to measure the noise spectrum and move to the quietest TX frequency. Increase integration, more TX pulses per measurement, and raise TX voltage where the IC allows. Add median and IIR filtering on coordinates, stricter touch thresholds with hysteresis, and reject blobs with implausible shape or size. Use the USB attach event from the PMIC to switch into a charger-noise profile proactively instead of waiting for ghost touches.",
       "可以分好幾層。跳頻：定期關掉 TX 掃描量雜訊頻譜，換到最安靜的 TX 頻率。增加積分時間，也就是每次量測多打幾個 TX 脈衝，IC 允許的話拉高 TX 電壓。座標加中值和 IIR 濾波，觸控門檻加嚴並加遲滯，形狀或大小不合理的觸控區塊直接丟掉。利用 PMIC 的 USB 插入事件，主動切到充電雜訊模式，而不是等鬼點出現才反應。"
      ],
      "key": [
       "Hop away, integrate longer, and switch profiles on charger attach.",
       "跳頻避開、拉長積分，並在接上充電器時切換參數組。"
      ],
      "trap": [
       "Only suggesting a bigger software filter, which adds lag without removing in-band noise.",
       "只說加大軟體濾波，那只會增加延遲，帶內雜訊還在。"
      ]
     },
     {
      "q": [
       "Put a number on the noise versus the signal.",
       "幫我量化一下雜訊和訊號的大小。"
      ],
      "a": [
       "The touch signal is about delta C x V_TX: 0.2 pF x 5 V = 1 pC per pulse. Common-mode noise couples through roughly the finger-to-electrode capacitance of about 1 pF: with 10 V peak-to-peak, that is about 1 pF x 10 V = 10 pC, ten times the signal in the worst case if it falls in band. Integrating N = 64 pulses improves SNR by sqrt(64) = 8, about 18 dB, for random noise, but not for noise coherent with the TX frequency, which is why moving the frequency matters more than averaging.",
       "觸控訊號約是 delta C x V_TX：0.2 pF x 5 V = 每個脈衝 1 pC。共模雜訊大約經過手指到電極約 1 pF 的電容耦合進來：10 V 峰對峰時就是 1 pF x 10 V = 10 pC，最糟情況落在帶內時是訊號的十倍。積分 N = 64 個脈衝，對隨機雜訊 SNR 改善 sqrt(64) = 8 倍，約 18 dB；但對和 TX 頻率同調的雜訊沒用，所以換頻率比平均更重要。"
      ],
      "key": [
       "Compare charge, and know averaging only helps uncorrelated noise.",
       "用電荷做比較，並知道平均只對不相關雜訊有效。"
      ],
      "trap": [
       "Assuming averaging always rescues SNR.",
       "以為平均一定能救回 SNR。"
      ]
     },
     {
      "q": [
       "Where do these fixes break, and where is the industry heading?",
       "這些對策在哪裡會失效？產業往哪走？"
      ],
      "a": [
       "Longer integration lowers the report rate, say from 120 Hz to 60 Hz, hurting gaming and stylus feel, and costs power. Hopping fails when a charger uses frequency jitter or spread spectrum to pass EMI tests, smearing noise across every candidate frequency. Thin on-cell OLED stacks also put display noise closer to the sensor. Industry responses: higher TX voltage on-chip, differential and multi-frequency simultaneous sensing, ML-based ghost-touch rejection, tighter charger standards and certified accessories, and OS-level charger notifications. The senior view: noise immunity is a system budget spanning charger, PCB grounding, sensor stack and firmware, verified with conducted common-mode immunity tests such as IEC 61000-4-6.",
       "拉長積分會降低回報率，例如從 120 Hz 降到 60 Hz，影響遊戲和觸控筆手感，還多耗電。充電器為了過 EMI 測試使用頻率抖動或展頻時，雜訊被抹到每個候選頻率上，跳頻就失效了。薄型 on-cell OLED 疊構也讓面板雜訊更靠近感測器。產業的回應：晶片端更高的 TX 電壓、差動和多頻同時感測、用 ML 擋鬼點、更嚴格的充電器規範和認證配件，以及 OS 層級的充電器通知。資深觀點：抗雜訊能力是橫跨充電器、電路板接地、感測器疊構和韌體的系統預算，要用 IEC 61000-4-6 這類傳導共模抗擾度測試驗證。"
      ],
      "key": [
       "Spread-spectrum chargers defeat hopping; immunity is a system budget.",
       "展頻充電器會讓跳頻失效；抗雜訊是系統預算。"
      ],
      "trap": [
       "Believing one firmware fix covers every charger.",
       "以為一個韌體修正就能應付所有充電器。"
      ]
     }
    ]
   },
   {
    "id": "ctxsw",
    "title": [
     "How expensive is a context switch, really?",
     "一次 context switch 到底有多貴？"
    ],
    "why": [
     "Whether you separate the direct kernel cost from the indirect cache/TLB cost and can reason about when either one actually matters.",
     "看你能不能把核心直接成本和快取、TLB 的間接成本分開，並判斷什麼情況下才真的有影響。"
    ],
    "wrap": [
     "A context switch costs about 1-5 us directly: kernel entry, register save, scheduler, page-table switch. The bigger cost is often indirect: the next task refills caches and TLB, which can be tens of microseconds; PCID/ASID avoid TLB flushes and same-process thread switches skip the page-table change. Overhead is switch rate times cost, so 100k switches per second per core burns about 30% of a core while millisecond slices cost 0.1%. At high concurrency I would use thread-per-core with async I/O and affinity, accepting the loss of preemption, and remember that virtualization and security mitigations inflate the numbers.",
     "一次 context switch 的直接成本約 1-5 us：進核心、存暫存器、排程、換 page table。更大的常是間接成本：下一個 task 要重新填快取和 TLB，可能要幾十 us；PCID/ASID 可以避免 TLB 被清掉，同一 process 內的 thread 切換也不用換 page table。開銷等於切換頻率乘單次成本，每顆核心每秒切 100k 次就吃掉約 30%，ms 等級的時間片只有 0.1%。高併發時我會用 thread-per-core 加 async I/O 和 affinity，接受失去搶佔的代價，也要記得虛擬化和安全緩解會把數字放大。"
    ],
    "layers": [
     {
      "q": [
       "How expensive is a context switch, really?",
       "一次 context switch 到底有多貴？"
      ],
      "a": [
       "The direct cost on modern x86 Linux is roughly 1-5 us: enter the kernel, save registers, run the scheduler, switch page tables, restore the next task and return, which is a few thousand cycles at 3 GHz (measure it with a pipe ping-pong between two processes pinned to one core, or lmbench lat_ctx). The hidden cost is indirect: the incoming task finds L1/L2 and the TLB full of the previous task's data and pays extra misses for tens to hundreds of microseconds. So the honest answer is a few microseconds direct, possibly much more indirect, depending on working-set size.",
       "在現代 x86 Linux 上，直接成本大約 1-5 us：進核心、存暫存器、跑排程器、切換 page table、還原下一個 task 再返回，在 3 GHz 下約幾千個 cycle（可以用兩個 process 綁同一顆核心做 pipe ping-pong，或用 lmbench lat_ctx 量）。真正藏起來的是間接成本：新進來的 task 發現 L1/L2 和 TLB 裡都是前一個 task 的資料，之後幾十到幾百 us 都在付額外的 miss。所以比較誠實的答案是：直接成本幾 us，間接成本看 working set 大小，可能大很多。"
      ],
      "key": [
       "Splits direct (microseconds) from indirect cache/TLB pollution cost.",
       "把直接成本（us 等級）和快取、TLB 污染的間接成本分開講。"
      ],
      "trap": [
       "Quoting one number like 5 us with no breakdown misses that the indirect part often dominates.",
       "只丟一個 5 us 的數字、不拆解，會漏掉間接成本常常才是大宗。"
      ]
     },
     {
      "q": [
       "Why is the indirect part so large? And doesn't switching page tables wipe the TLB every time?",
       "為什麼間接成本這麼大？切換 page table 不是每次都會把 TLB 清掉嗎？"
      ],
      "a": [
       "Without tagging, writing CR3 flushes all non-global TLB entries, so the new process takes a page walk on almost every page it touches. x86 PCID and ARM ASID tag TLB entries with an address-space ID, so entries survive the switch and are reused when the old process comes back; PCID became critical after KPTI, which switches page tables on every syscall. Caches are physically tagged and are not flushed on a switch; they are simply overwritten by the other task's working set, which is a capacity problem, not a correctness one. Threads in the same process skip the page-table switch entirely, which is why thread switches are cheaper than process switches.",
       "沒有標記的話，寫 CR3 會清掉所有非 global 的 TLB entry，新 process 幾乎每碰一個新 page 都要做 page walk。x86 的 PCID 和 ARM 的 ASID 會在 TLB entry 上標記 address space，所以切換後 entry 還在，舊 process 回來時可以直接用；KPTI 之後每個 syscall 都要換 page table，PCID 就變得非常關鍵。快取是 physically tagged，切換時並不會被 flush，只是被另一個 task 的 working set 擠掉，這是容量問題而不是正確性問題。同一個 process 內的 thread 切換根本不用換 page table，這就是 thread switch 比 process switch 便宜的原因。"
      ],
      "key": [
       "PCID/ASID keeps TLB entries across switches; caches get evicted by capacity pressure, not flushed.",
       "PCID/ASID 讓 TLB entry 跨切換保留；快取是被容量擠掉，不是被 flush。"
      ],
      "trap": [
       "Claiming every context switch flushes the caches is wrong for physically tagged caches.",
       "說每次 context switch 都會 flush 快取是錯的，physically tagged 快取不會。"
      ]
     },
     {
      "q": [
       "Then what if we have far more threads than cores, say 10,000 threads on 16 cores?",
       "那如果 thread 遠多於核心，例如 16 顆核心跑 10,000 個 thread 呢？"
      ],
      "a": [
       "What matters is the runnable count, not the total: 10,000 mostly blocked threads are fine, but hundreds of runnable ones get time-sliced at millisecond granularity, each slice re-warming caches, and lock handoffs create convoys. Each pthread also costs a kernel stack (16 KiB), a task_struct, and a user stack (8 MiB reserved virtually, tens of KiB touched). That is why high-concurrency servers move to user-space threads or coroutines (Go goroutines, async Rust, C++20 coroutines): a user-level switch saves a few registers and a stack pointer in about 50-200 ns, with no kernel entry and no page-table change, and a goroutine starts with a few KiB of stack. The catch is that a blocking syscall stalls the carrier thread unless the runtime hands it off or you use non-blocking I/O such as epoll or io_uring.",
       "重點是可執行（runnable）的 thread 數，不是總數：10,000 個大部分在 block 的 thread 沒問題，但如果有幾百個同時 runnable，就會以 ms 為單位輪流切，每次切都要重新暖快取，lock 交接還會造成 convoy。每個 pthread 也要 16 KiB kernel stack、task_struct，加上 8 MiB 的虛擬 user stack（實際碰到幾十 KiB）。所以高併發 server 會改用 user-space thread 或 coroutine（Go goroutine、async Rust、C++20 coroutine）：user-level 切換只存幾個暫存器和 stack pointer，約 50-200 ns，不進核心也不換 page table，goroutine 一開始只有幾 KiB stack。代價是遇到 blocking syscall 會卡住底下的 carrier thread，除非 runtime 幫你轉手，或你改用 epoll、io_uring 這類 non-blocking I/O。"
      ],
      "key": [
       "Runnable count drives cost; user-space switches are roughly 10x cheaper but require non-blocking I/O.",
       "成本看 runnable 數量；user-space 切換便宜約一個數量級，但需要 non-blocking I/O。"
      ],
      "trap": [
       "Saying coroutines are free ignores that they still pollute caches and a blocking call stalls the carrier thread.",
       "說 coroutine 不用錢，忽略了它一樣會污染快取，而且一個 blocking call 就卡住整條 carrier thread。"
      ]
     },
     {
      "q": [
       "Put a number on it. When does switch overhead actually show up in a profile?",
       "給個數字。context switch 的開銷什麼時候才會在 profile 裡看得到？"
      ],
      "a": [
       "Take a thread-per-request server doing 100k switches per second per core: 100,000 x 3 us = 0.3 s per second, so 30% of a core is gone before any indirect cost. For the indirect part, if each incoming task must refill 256 KiB from DRAM, that is 256 KiB / 64 B = 4096 lines; at 80 ns each with about 10 misses in flight, 4096 x 80 ns / 10 = about 33 us per switch, which can be ten times the direct cost. Compare a batch job switching once per 3 ms slice: 3 us / 3 ms = 0.1%, negligible. So overhead = switch rate x (direct + refill); check it with perf stat -e context-switches and the voluntary/nonvoluntary counters in /proc/PID/status.",
       "假設一台 thread-per-request 的 server，每顆核心每秒切 100k 次：100,000 x 3 us = 每秒 0.3 秒，還沒算間接成本就吃掉 30% 的核心。間接部分：如果每個新 task 要從 DRAM 補回 256 KiB，就是 256 KiB / 64 B = 4096 條 line；每條 80 ns、同時約 10 個 miss 在飛，4096 x 80 ns / 10 約 33 us，可能是直接成本的十倍。對比批次工作每 3 ms 才切一次：3 us / 3 ms = 0.1%，可以忽略。所以開銷 = 切換頻率 x（直接成本 + 補快取成本）；可以用 perf stat -e context-switches 和 /proc/PID/status 裡的 voluntary/nonvoluntary 計數來驗證。"
      ],
      "key": [
       "Overhead is rate times cost: 100k/s x 3 us = 30% versus 0.1% at millisecond slices.",
       "開銷 = 頻率 x 單次成本：100k/s x 3 us = 30%，ms 等級切換只有 0.1%。"
      ],
      "trap": [
       "Arguing that switches are cheap or expensive without stating the switch rate gives no usable answer.",
       "不講切換頻率就說貴或便宜，等於沒回答。"
      ]
     },
     {
      "q": [
       "Where does this reasoning break, and how would you design around it at the system level?",
       "這套推論在哪裡會失效？系統層級你會怎麼設計來避開？"
      ],
      "a": [
       "It breaks under virtualization, where nested paging makes a TLB miss a 2D walk of up to 24 memory references and VM exits add microseconds, and under security mitigations such as IBPB or L1D flushes on switch, which can push the direct cost past 10 us. Coroutines trade kernel switches for losing preemption: one coroutine that spins or computes for a long time starves the rest, and profiling gets harder. The system-level answer is thread-per-core with async I/O (Seastar/ScyllaDB style), CPU affinity or isolcpus to keep caches warm, batching to reduce wake-ups, avoiding lock designs that force sleep/wake handoffs, and sizing CPU-bound pools near the core count. Real-time systems care more about worst-case switch latency (jitter) than the average.",
       "在虛擬化下會失效：nested paging 讓一次 TLB miss 變成最多 24 次記憶體存取的二維 walk，VM exit 也要好幾 us；安全緩解措施（IBPB、切換時 flush L1D）也可能讓直接成本超過 10 us。Coroutine 是用失去搶佔（preemption）換掉核心切換：一個 coroutine 在空轉或長時間計算，其他人就餓死，profiling 也更難做。系統層級的解法是 thread-per-core 加 async I/O（Seastar/ScyllaDB 那種）、用 CPU affinity 或 isolcpus 讓快取保持溫熱、批次處理減少喚醒次數、避免需要 sleep/wake 交接的 lock 設計，CPU-bound 的 thread pool 大小接近核心數。即時系統在意的是最差情況的切換延遲（jitter），不是平均值。"
      ],
      "key": [
       "Virtualization and mitigations inflate the cost; thread-per-core plus async plus affinity is the design answer, at the price of preemption.",
       "虛擬化和安全緩解會放大成本；thread-per-core + async + affinity 是設計解，代價是失去搶佔。"
      ],
      "trap": [
       "Concluding always use coroutines ignores starvation, blocking calls, and that the kernel still schedules the carrier threads.",
       "直接結論說一律用 coroutine，忽略了飢餓、blocking call，以及核心還是要排程 carrier thread。"
      ]
     }
    ]
   },
   {
    "id": "cacheline",
    "title": [
     "Why are cache lines 64 bytes? Why not 16 or 256?",
     "為什麼 cache line 是 64 bytes？為什麼不是 16 或 256？"
    ],
    "why": [
     "Whether you can reason about a hardware design point as a trade-off between locality, tag overhead, bandwidth waste and coherence traffic, instead of reciting a constant.",
     "看你能不能把硬體設計參數當成取捨來推導（locality、tag 開銷、頻寬浪費、coherence 流量），而不是背一個常數。"
    ],
    "wrap": [
     "64 B is a balance, not a law; Apple and POWER use 128 B and IBM Z 256 B. Smaller lines blow up tag overhead, about 31% at 16 B versus 8% at 64 B, and multiply misses that each pay fixed DRAM latency. Bigger lines waste bandwidth and capacity on sparse access and worsen false sharing, which can cost 50-100x on a contended counter and is fixed by padding for a few kilobytes. 64 B also matches a DDR burst, and because coherence, DMA alignment and software all assume it, vendors tune around it with sectored caches and adjacent-line prefetch rather than changing it.",
     "64 B 是平衡點，不是定律；Apple 和 POWER 用 128 B，IBM Z 用 256 B。Line 太小，tag 開銷暴增，16 B 約 31%、64 B 約 8%，miss 次數也變多，每次都要付固定的 DRAM 延遲。Line 太大，稀疏存取浪費頻寬和容量，false sharing 也更嚴重，搶同一條 line 的 counter 可以慢 50-100 倍，花幾 KiB padding 就能修。64 B 也剛好等於一次 DDR burst，而且 coherence、DMA 對齊和軟體都假設它，所以廠商是用 sectored cache 和 adjacent-line prefetch 在周邊調整，而不是改它。"
    ],
    "layers": [
     {
      "q": [
       "Why are cache lines 64 bytes? Why not 16 or 256?",
       "為什麼 cache line 是 64 bytes？為什麼不是 16 或 256？"
      ],
      "a": [
       "First, it is not universal: most x86 and many ARM cores use 64 B, but Apple M-series reports 128 B, IBM POWER uses 128 B and IBM Z uses 256 B. 64 B is a sweet spot: large enough to exploit spatial locality and amortize tag and coherence overhead, small enough not to waste bandwidth and capacity on bytes never used. It also matches DRAM: a 64-bit DDR4 channel with burst length 8 delivers 8 x 8 B = 64 B, and a 32-bit DDR5 subchannel with BL16 also delivers 64 B per burst.",
       "先說清楚，這不是通用常數：大部分 x86 和很多 ARM 核心是 64 B，但 Apple M 系列回報 128 B，IBM POWER 是 128 B，IBM Z 是 256 B。64 B 是個甜蜜點：夠大可以吃到空間區域性、攤平 tag 和 coherence 的開銷，又夠小，不會把頻寬和容量浪費在用不到的 byte 上。它也剛好對上 DRAM：64-bit 的 DDR4 channel 一次 burst length 8，就是 8 x 8 B = 64 B；DDR5 的 32-bit subchannel 配 BL16，一次 burst 也是 64 B。"
      ],
      "key": [
       "Frames 64 B as a balance of locality vs waste and ties it to the DRAM burst size, noting it is not universal.",
       "把 64 B 講成 locality 和浪費的平衡，並連到 DRAM burst 大小，也指出它不是通用值。"
      ],
      "trap": [
       "Saying it is just the standard, or claiming all CPUs use 64 B, loses the trade-off and is factually wrong.",
       "說這就是標準、或說所有 CPU 都是 64 B，既沒講取捨也不正確。"
      ]
     },
     {
      "q": [
       "OK, so why not 16 bytes? Smaller lines waste less.",
       "好，那為什麼不用 16 bytes？line 小一點浪費比較少啊。"
      ],
      "a": [
       "Tag overhead and miss count. Take a 32 KiB 8-way cache with 48-bit physical addresses: with 64 B lines there are 512 lines and 64 sets, so tag = 48 - 6 offset - 6 index = 36 bits, plus about 4 state bits, roughly 40 bits per 512 data bits, about 8%. With 16 B lines there are 2048 lines and 256 sets, tag = 48 - 4 - 8 = 36 bits, still about 40 bits but per 128 data bits, about 31%. A sequential scan also takes 4x the misses, and each miss pays the fixed ~80 ns DRAM latency and its own coherence transaction, so latency is not amortized.",
       "因為 tag 開銷和 miss 次數。拿一個 32 KiB、8-way、48-bit 實體位址的快取來算：64 B line 有 512 條、64 個 set，tag = 48 - 6（offset）- 6（index）= 36 bits，加上約 4 bits 狀態，大約每 512 bits 資料要 40 bits，約 8%。16 B line 有 2048 條、256 個 set，tag = 48 - 4 - 8 = 36 bits，一樣約 40 bits，但只對應 128 bits 資料，約 31%。循序掃描的 miss 次數也變 4 倍，每次 miss 都要付固定約 80 ns 的 DRAM 延遲和一次 coherence 交易，延遲沒辦法攤平。"
      ],
      "key": [
       "Shows the tag-overhead arithmetic (about 8% vs 31%) and the fixed per-miss latency argument.",
       "算出 tag 開銷（約 8% 對 31%），並講出每次 miss 的固定延遲。"
      ],
      "trap": [
       "Arguing only from wasted bytes ignores that metadata and per-miss latency scale with line count.",
       "只從浪費的 byte 來談，忽略了 metadata 和每次 miss 的延遲是跟 line 數成正比。"
      ]
     },
     {
      "q": [
       "Then what if we went to 256 bytes?",
       "那如果改成 256 bytes 呢？"
      ],
      "a": [
       "Sparse access gets punished: pointer chasing or hash lookups that use 8 B out of a 256 B fetch use 3% of transferred bytes versus 12.5% at 64 B, and the cache holds 4x fewer distinct lines. False sharing gets worse because unrelated variables are more likely to share a line, and every coherence ping-pong moves more data. The industry gets the 128 B benefit without the coherence cost through adjacent-line prefetchers (Intel pulls the buddy line of a 128 B pair) and sectored caches; NVIDIA GPUs use 128 B lines with 32 B sectors for exactly this reason. Apple's 128 B lines mean you should pad to 128 B on M-series, which is what std::hardware_destructive_interference_size is for.",
       "稀疏存取會被懲罰：pointer chasing 或 hash 查詢從 256 B 裡只用 8 B，傳輸效率只有 3%，64 B 時是 12.5%，而且快取能放的不同 line 數少了 4 倍。False sharing 會更嚴重，因為不相干的變數更容易落在同一條 line，每次 coherence 來回搬的資料也更多。業界用 adjacent-line prefetcher（Intel 會把 128 B 配對中的另一條 line 一起抓）和 sectored cache 拿到 128 B 的好處又不付 coherence 成本；NVIDIA GPU 用 128 B line 加 32 B sector 也是同樣道理。Apple 用 128 B line，所以在 M 系列上要 pad 到 128 B，這就是 std::hardware_destructive_interference_size 存在的目的。"
      ],
      "key": [
       "Names bandwidth/capacity waste and false sharing, and knows sectoring/adjacent-line prefetch as the middle ground.",
       "講出頻寬、容量浪費和 false sharing，並知道 sector 和 adjacent-line prefetch 是折衷方案。"
      ],
      "trap": [
       "Saying bigger is always better for streaming ignores random-access workloads and coherence granularity.",
       "說越大對串流越好，忽略了隨機存取的負載和 coherence 粒度。"
      ]
     },
     {
      "q": [
       "Put a number on false sharing. How bad is it, and what does the fix cost?",
       "False sharing 給個數字。有多嚴重？修掉要付多少？"
      ],
      "a": [
       "Two threads incrementing separate counters in the same line: every write needs ownership (an RFO), so the line migrates between cores at roughly 50-100 ns on-die and 150 ns or more across sockets. Each thread then manages about 10-20 million increments per second instead of roughly 1 billion from L1, a 50-100x slowdown. The fix is padding each counter to its own line: 64 threads x 128 B = 8 KiB, trivial memory. For scale, one DDR4-3200 channel at 25.6 GB/s moves 25.6e9 / 64 = 400 million lines per second, so line granularity also sets how many transactions the memory system must handle.",
       "兩個 thread 各自累加同一條 line 裡的不同 counter：每次寫都要拿 ownership（RFO），line 在核心間搬移，同顆晶片約 50-100 ns，跨 socket 150 ns 以上。每個 thread 每秒只剩約 1000-2000 萬次累加，從 L1 本來可以接近 10 億次，慢 50-100 倍。修法是把每個 counter pad 到獨立一條 line：64 個 thread x 128 B = 8 KiB，記憶體成本可以忽略。對照一下規模：一條 DDR4-3200 channel 25.6 GB/s，等於每秒 25.6e9 / 64 = 4 億條 line，所以 line 大小也決定了記憶體系統要處理多少筆交易。"
      ],
      "key": [
       "Quantifies the 50-100x slowdown from line migration and shows padding costs only kilobytes.",
       "量化 line 搬移造成的 50-100 倍變慢，並指出 padding 只花幾 KiB。"
      ],
      "trap": [
       "Padding to 64 B everywhere misses that Apple lines are 128 B and Intel's adjacent-line prefetch effectively pairs lines.",
       "一律 pad 到 64 B，沒注意到 Apple 是 128 B，Intel 的 adjacent-line prefetch 也等於把兩條 line 綁在一起。"
      ]
     },
     {
      "q": [
       "So why doesn't a vendor just change line size per workload? Where does the idea break?",
       "那廠商為什麼不依負載調整 line 大小？這個想法哪裡會卡住？"
      ],
      "a": [
       "Line size is baked into the whole system: the coherence protocol and directory granularity, interconnect packet sizes, DRAM burst length, the ISA's cache maintenance instructions (ARM reports it in CTR_EL0, DC ZVA zeroes a block), DMA alignment rules (ARCH_DMA_MINALIGN), and software that hard-codes 64 B padding. Changing it breaks false-sharing assumptions and DMA alignment in existing binaries, which is why vendors adjust around it with sectors and prefetchers instead. The senior view is that 64 B is a co-design point between DRAM, coherence and software ecosystem; workload variation is absorbed by prefetchers, sectoring and software layout (struct-of-arrays, padding hot fields), not by changing the line.",
       "Line 大小是整個系統的共同假設：coherence protocol 和 directory 的粒度、interconnect 封包大小、DRAM burst 長度、ISA 的快取維護指令（ARM 在 CTR_EL0 回報，DC ZVA 一次清一個 block）、DMA 對齊規則（ARCH_DMA_MINALIGN），還有一堆寫死 64 B padding 的軟體。一改就會打破既有 binary 對 false sharing 和 DMA 對齊的假設，所以廠商寧可用 sector 和 prefetcher 在周邊調整。資深的看法是：64 B 是 DRAM、coherence 和軟體生態一起決定的 co-design 點；不同負載的差異交給 prefetcher、sector 和軟體資料佈局（struct-of-arrays、把熱欄位 pad 開）去吸收，而不是改 line 大小。"
      ],
      "key": [
       "Recognizes line size as an ecosystem-wide contract (coherence, DRAM, ISA, DMA, software).",
       "知道 line 大小是整個生態系的契約（coherence、DRAM、ISA、DMA、軟體）。"
      ],
      "trap": [
       "Treating line size as a free tuning knob ignores binary compatibility and DMA/coherence correctness.",
       "把 line 大小當成可以隨便調的參數，忽略了 binary 相容性和 DMA、coherence 的正確性。"
      ]
     }
    ]
   },
   {
    "id": "hugepage",
    "title": [
     "Why do huge pages speed up databases and GPU drivers?",
     "為什麼 huge page 能讓資料庫和 GPU 驅動程式變快？"
    ],
    "why": [
     "Whether you can do TLB-reach arithmetic and also know the operational downsides that make many databases disable transparent huge pages.",
     "看你能不能算 TLB reach，同時也知道實務上的副作用，為什麼很多資料庫反而要關掉 THP。"
    ],
    "wrap": [
     "Huge pages help because of TLB reach: 1536 entries cover 6 MiB with 4 KiB pages but 3 GiB with 2 MiB pages, and the page tables shrink from about 200 MiB to 400 KiB for 100 GiB, so walks hit in cache. Even when the working set exceeds the reach, cheaper walks give the typical 10-30%. But transparent huge pages bring compaction stalls, memory bloat and 2 MiB copy-on-write after fork, which is why Redis and MongoDB disable them. So I reserve explicit hugetlbfs for big fixed buffer pools and device mappings, use THP madvise elsewhere, and verify with TLB-miss counters.",
     "Huge page 有用是因為 TLB reach：1536 個 entry 用 4 KiB page 只涵蓋 6 MiB，用 2 MiB page 可以到 3 GiB；100 GiB 的 page table 也從約 200 MiB 縮到 400 KiB，walk 都能命中快取。就算 working set 超過 reach，walk 變便宜也能帶來常見的 10-30%。但 THP 會帶來 compaction 卡頓、記憶體膨脹和 fork 後 2 MiB 的 copy-on-write，所以 Redis、MongoDB 建議關掉。我的做法是大型固定 buffer pool 和裝置 mapping 用 hugetlbfs 明確預留，其他地方 THP 設 madvise，再用 TLB miss 計數器驗證。"
    ],
    "layers": [
     {
      "q": [
       "Why do huge pages speed up databases and GPU drivers?",
       "為什麼 huge page 能讓資料庫和 GPU 驅動程式變快？"
      ],
      "a": [
       "TLB reach. A Skylake-class shared L2 TLB has 1536 entries: 1536 x 4 KiB = 6 MiB of reach, versus 1536 x 2 MiB = 3 GiB with 2 MiB pages. A 100 GiB buffer pool or a large GPU buffer mapped with 4 KiB pages misses the TLB constantly, and each miss is a page walk. Huge pages also shrink page tables and help IOMMU and GPU MMU TLBs the same way. One correction: explicitly reserved huge pages (hugetlbfs, Oracle/PostgreSQL huge_pages) help, but several databases such as Redis and MongoDB recommend disabling Transparent Huge Pages because of latency spikes.",
       "關鍵是 TLB reach。Skylake 等級的共用 L2 TLB 有 1536 個 entry：1536 x 4 KiB 只能涵蓋 6 MiB，換成 2 MiB page 是 1536 x 2 MiB = 3 GiB。100 GiB 的 buffer pool 或很大的 GPU buffer 如果用 4 KiB page，TLB 會一直 miss，每次 miss 都是一次 page walk。Huge page 也能縮小 page table，對 IOMMU 和 GPU MMU 的 TLB 效果一樣。但要修正一點：明確預留的 huge page（hugetlbfs、Oracle/PostgreSQL 的 huge_pages）有幫助，但 Redis、MongoDB 等資料庫反而建議關掉 Transparent Huge Pages，因為會造成延遲尖峰。"
      ],
      "key": [
       "Computes TLB reach (6 MiB vs 3 GiB) and distinguishes explicit huge pages from THP.",
       "算出 TLB reach（6 MiB 對 3 GiB），並區分明確預留的 huge page 和 THP。"
      ],
      "trap": [
       "Saying huge pages make memory faster confuses address translation with DRAM bandwidth or latency.",
       "說 huge page 讓記憶體變快，是把位址轉換和 DRAM 頻寬、延遲搞混了。"
      ]
     },
     {
      "q": [
       "Why is a TLB miss that expensive? The page tables are just memory.",
       "TLB miss 為什麼這麼貴？page table 不也只是記憶體嗎？"
      ],
      "a": [
       "An x86-64 4-level walk is up to 4 dependent memory accesses (5 with LA57); page-walk caches usually hit the upper levels, so a walk is 20-40 cycles when the leaf PTE is cached but hundreds of nanoseconds when it is in DRAM. Under virtualization with nested paging, a 2D walk can take up to 24 references. The page tables themselves also pollute the cache: mapping 100 GiB with 4 KiB pages needs 100 GiB / 4 KiB x 8 B = 200 MiB of PTEs, versus 400 KiB of entries with 2 MiB pages, which easily stay in L2/L3. A 2 MiB page also removes one level of the walk.",
       "x86-64 的 4 層 walk 最多是 4 次相依的記憶體存取（LA57 是 5 次）；上層通常會命中 page-walk cache，所以 leaf PTE 在快取裡時一次 walk 約 20-40 cycle，但如果在 DRAM 就是幾百 ns。虛擬化加 nested paging 時，二維 walk 最多要 24 次存取。Page table 本身也會污染快取：用 4 KiB page 對應 100 GiB 需要 100 GiB / 4 KiB x 8 B = 200 MiB 的 PTE，用 2 MiB page 只要 400 KiB，輕鬆待在 L2/L3。2 MiB page 也直接少走一層。"
      ],
      "key": [
       "Explains dependent walk accesses, nested-paging amplification, and the 200 MiB vs 400 KiB page-table footprint.",
       "講出相依的 walk 存取、nested paging 的放大效應，以及 200 MiB 對 400 KiB 的 page table 大小。"
      ],
      "trap": [
       "Assuming every walk goes to DRAM four times overstates the cost; page-walk caches exist.",
       "假設每次 walk 都要去 DRAM 四次是高估，因為有 page-walk cache。"
      ]
     },
     {
      "q": [
       "Then why not turn on THP everywhere, or just use 1 GiB pages?",
       "那為什麼不全面開 THP，或乾脆用 1 GiB page？"
      ],
      "a": [
       "THP needs 512 physically contiguous 4 KiB frames; on a fragmented system the page-fault path can enter direct compaction and stall for milliseconds, and khugepaged collapsing pages in the background adds jitter. It also bloats memory, since touching one byte faults in 2 MiB, and after fork() a copy-on-write on a huge page copies 2 MiB instead of 4 KiB, which is exactly what hurts Redis snapshots. 1 GiB pages must usually be reserved at boot, cannot be swapped, and the TLB has few 1 GiB entries (16 in Skylake's L2 TLB). The pragmatic setting is THP=madvise plus explicit hugetlbfs for the big, long-lived buffer pool.",
       "THP 需要 512 個實體連續的 4 KiB frame；記憶體碎片化時，page fault 路徑可能進入 direct compaction，一卡就是好幾 ms，背景的 khugepaged 合併 page 也會帶來 jitter。它還會讓記憶體膨脹，碰一個 byte 就配 2 MiB；fork() 之後的 copy-on-write 一次要複製 2 MiB 而不是 4 KiB，Redis 做 snapshot 就是被這個打到。1 GiB page 通常要在開機時預留、不能 swap，而且 TLB 裡 1 GiB 的 entry 很少（Skylake L2 TLB 只有 16 個）。實務上的設定是 THP=madvise，再用 hugetlbfs 明確配置大而長壽的 buffer pool。"
      ],
      "key": [
       "Names compaction stalls, memory bloat, and 2 MiB copy-on-write after fork as THP's real costs.",
       "講出 compaction 卡頓、記憶體膨脹、fork 後 2 MiB copy-on-write 這些 THP 的真實代價。"
      ],
      "trap": [
       "Recommending THP=always for every server ignores tail latency and fork-heavy workloads.",
       "建議所有 server 都 THP=always，忽略了尾端延遲和大量 fork 的負載。"
      ]
     },
     {
      "q": [
       "Put a number on the speedup for random lookups across a 64 GiB working set.",
       "給個數字：在 64 GiB working set 上做隨機查找，可以快多少？"
      ],
      "a": [
       "With 4 KiB pages, 6 MiB of reach over 64 GiB covers about 0.01%, so essentially every lookup misses the TLB; if the walk adds about 30 ns on average to an 80 ns DRAM access, each access costs about 110 ns, roughly 37% more. With 2 MiB pages the reach is 3 GiB, about 5%, so most lookups still miss, but the PTE set is 64 GiB / 2 MiB x 8 B = 256 KiB, which stays in L2/L3, so the walk drops to about 10 ns: 90 ns versus 110 ns, about 20% faster. With 1 GiB pages, 64 pages nearly fit in the 1 GiB TLB entries, so walks almost vanish. That lines up with the 10-30% gains commonly reported for databases and JVMs.",
       "用 4 KiB page 時，6 MiB 的 reach 對 64 GiB 只涵蓋約 0.01%，幾乎每次查找都 TLB miss；如果 walk 平均多 30 ns，加上 80 ns 的 DRAM 存取，一次約 110 ns，多了約 37%。換 2 MiB page，reach 3 GiB 約占 5%，大部分還是 miss，但 PTE 只有 64 GiB / 2 MiB x 8 B = 256 KiB，會留在 L2/L3，walk 降到約 10 ns：90 ns 對 110 ns，快了約 20%。用 1 GiB page，64 個 page 幾乎放得進 1 GiB 的 TLB entry，walk 幾乎消失。這和資料庫、JVM 常見的 10-30% 提升相符。"
      ],
      "key": [
       "Shows that the win comes from cheaper walks (PTEs fit in cache) even when the reach still does not cover the working set.",
       "指出即使 reach 還是蓋不住 working set，好處也來自 walk 變便宜（PTE 放得進快取）。"
      ],
      "trap": [
       "Claiming huge pages eliminate TLB misses for a 64 GiB set is wrong: 3 GiB of reach still misses most of the time.",
       "說 huge page 讓 64 GiB 的 TLB miss 消失是錯的，3 GiB reach 大多時候還是 miss。"
      ]
     },
     {
      "q": [
       "Where does this break down, and how would you set it up across a fleet?",
       "這在哪裡會失效？整個機群你會怎麼設定？"
      ],
      "a": [
       "Failure modes: fragmentation makes huge-page allocation fail or stall over uptime; NUMA balancing must migrate a whole 2 MiB page; swapping requires splitting; memory accounting sees RSS jumps; and fork-plus-COW amplifies writes. For latency-sensitive or fork-heavy services (Redis, MongoDB) set THP to madvise or never; for databases with a fixed buffer pool, reserve hugetlbfs pages at boot and size them to the pool; for GPU and RDMA drivers, allocate large contiguous chunks so GPU MMU and IOMMU TLBs can use 64 KiB or 2 MiB mappings, which also cuts IOTLB misses on 100 Gb NICs. Then verify with perf counters for dTLB misses and page-walk cycles rather than assuming.",
       "失效情境：長時間運作後碎片化讓 huge page 配不到或卡住；NUMA balancing 必須搬整個 2 MiB page；swap 前要先拆開；記憶體統計會看到 RSS 暴增；fork 加 COW 放大寫入量。對延遲敏感或大量 fork 的服務（Redis、MongoDB），THP 設 madvise 或 never；固定 buffer pool 的資料庫，開機時預留 hugetlbfs 並依 pool 大小配置；GPU 和 RDMA 驅動程式配置大塊連續記憶體，讓 GPU MMU 和 IOMMU 的 TLB 可以用 64 KiB 或 2 MiB mapping，在 100 Gb 網卡上也能減少 IOTLB miss。最後用 perf 看 dTLB miss 和 page-walk cycle 驗證，不要靠假設。"
      ],
      "key": [
       "Gives a per-workload policy (madvise/never, hugetlbfs reservation, contiguous device allocations) backed by measurement.",
       "依負載給出策略（madvise/never、hugetlbfs 預留、裝置連續配置），並用量測佐證。"
      ],
      "trap": [
       "A single global setting for all workloads shows no awareness of fragmentation or latency trade-offs.",
       "所有負載用同一個全域設定，顯示不了解碎片化和延遲的取捨。"
      ]
     }
    ]
   },
   {
    "id": "irq-poll",
    "title": [
     "At 10 million packets per second, interrupts or polling?",
     "每秒一千萬個封包，要用中斷還是 polling？"
    ],
    "why": [
     "Whether you can budget cycles per packet and explain why real stacks use a hybrid that adapts between interrupt and polling modes.",
     "看你能不能算每個封包的 cycle 預算，並解釋為什麼實際的網路堆疊是在中斷和 polling 之間自動切換的混合設計。"
    ],
    "wrap": [
     "At 10 Mpps each packet has about 100 ns, and an interrupt costs 1-2 us, so per-packet interrupts would need about 15 cores and risk receive livelock. Polling wins under load because it never wastes a check and amortizes doorbells and cache misses over batches, but it burns a full core even when idle, hundreds of kWh per server-year. Real stacks are hybrid: NAPI interrupts once and then polls in batches of 64, with RSS and adaptive coalescing, while busy polling or DPDK is reserved for latency-critical dedicated cores. I would align queues, cores and NUMA, and judge by cycles per packet and p99 latency.",
     "10 Mpps 下每個封包只有約 100 ns，中斷一次要 1-2 us，每封包一中斷需要約 15 顆核心，還可能 livelock。高負載時 polling 會贏，因為不浪費檢查，又能把 doorbell 和 cache miss 攤到整批；但閒置時一樣燒掉整顆核心，每台每年幾百 kWh。實際堆疊是混合的：NAPI 先中斷一次再每批 64 個 poll，搭配 RSS 和 adaptive coalescing，busy polling 或 DPDK 留給延遲關鍵的專用核心。我會對齊 queue、核心和 NUMA，用每封包 cycle 數和 p99 延遲來評估。"
    ],
    "layers": [
     {
      "q": [
       "At 10 million packets per second, interrupts or polling?",
       "每秒一千萬個封包，要用中斷還是 polling？"
      ],
      "a": [
       "Per-packet interrupts are not an option, but it is not a binary choice either. At 10 Mpps on one core the budget is 100 ns, about 300 cycles at 3 GHz, while a hardware interrupt with entry, handler, EOI, exit and cache disturbance costs on the order of 1-2 us. Linux NAPI is the hybrid: the first packet raises an interrupt, the driver masks the queue interrupt and polls up to a budget of 64 packets per round in softirq, and re-enables the interrupt only when the ring drains; add RSS to spread queues across cores and interrupt coalescing. For maximum throughput or lowest latency on dedicated cores, use busy polling with DPDK or AF_XDP.",
       "每個封包一個中斷是不可能的，但這也不是二選一。單核心跑 10 Mpps，每個封包的預算是 100 ns，3 GHz 下約 300 cycle，而一次硬體中斷含進出、handler、EOI 和快取擾動，大約要 1-2 us。Linux 的 NAPI 就是混合方案：第一個封包觸發中斷，驅動程式把該 queue 的中斷遮罩掉，在 softirq 裡每輪最多 poll 64 個封包，ring 清空後才重新開中斷；再搭配 RSS 把 queue 分到多顆核心，以及中斷合併（coalescing）。要極致吞吐或最低延遲、又有專用核心，就用 DPDK 或 AF_XDP 的 busy polling。"
      ],
      "key": [
       "Budgets 100 ns per packet versus microsecond interrupts and names NAPI as the adaptive hybrid.",
       "算出每封包 100 ns 的預算對比 us 等級的中斷成本，並點出 NAPI 這種自適應混合。"
      ],
      "trap": [
       "Answering just polling or just interrupts misses that production stacks switch modes based on load.",
       "只回答 polling 或只回答中斷，沒注意到實際系統會依負載切換模式。"
      ]
     },
     {
      "q": [
       "Why does polling win under load? An interrupt is just a jump into a handler.",
       "為什麼高負載時 polling 會贏？中斷不就是跳到 handler 而已？"
      ],
      "a": [
       "An interrupt has a fixed cost per event: pipeline flush, privilege transition, handler entry, register save, interrupt-controller EOI, and pollution of caches and branch predictors; with per-packet interrupts that cost is paid 10 million times a second. Under load a poll always finds work, so no cycle is wasted on the check, and batching amortizes per-batch costs: one doorbell write per batch, descriptor rings read a 64 B line at a time (four 16 B descriptors), and a warm instruction cache. Worse, pure interrupt-driven receive suffers livelock: under overload the CPU spends all its time taking interrupts and never finishes processing, so delivered throughput collapses toward zero (Mogul and Ramakrishnan). Interrupts still win at low load because the core can sleep.",
       "中斷每次都有固定成本：pipeline flush、特權切換、進 handler、存暫存器、中斷控制器的 EOI，以及快取和 branch predictor 被污染；每封包一中斷就要每秒付一千萬次。高負載下 poll 每次都有事做，不會浪費 cycle 在檢查上，而且批次處理可以攤平每批的成本：一批只寫一次 doorbell、descriptor ring 一次讀一條 64 B line（四個 16 B descriptor）、instruction cache 保持溫熱。更糟的是純中斷驅動的接收會發生 livelock：超載時 CPU 全部時間都在接中斷，處理永遠做不完，實際吞吐會掉到接近零（Mogul 和 Ramakrishnan 的論文）。低負載時中斷還是比較好，因為核心可以睡覺。"
      ],
      "key": [
       "Explains fixed per-event cost, batching amortization, and receive livelock.",
       "講出每事件固定成本、批次攤平，以及 receive livelock。"
      ],
      "trap": [
       "Calling an interrupt just a function call ignores mode switches, EOI and cache pollution.",
       "把中斷說成只是 function call，忽略了模式切換、EOI 和快取污染。"
      ]
     },
     {
      "q": [
       "What if we keep interrupts but turn up interrupt moderation instead?",
       "那如果保留中斷，改把 interrupt moderation 調高呢？"
      ],
      "a": [
       "Coalescing works for throughput: firing at most one interrupt every 50 us at 10 Mpps batches about 500 packets, so a 1.5 us interrupt costs 1.5 us / 500 = 3 ns per packet. The price is latency: at low load a lone packet can wait up to the full 50 us before anyone looks at it, which is terrible for RPC or trading. Adaptive moderation (Linux DIM, ethtool adaptive-rx) shrinks the timer at low rates and grows it at high rates. So the choice depends on the goal: latency-critical paths use busy polling or kernel bypass for sub-microsecond reaction, throughput paths use NAPI plus coalescing, and power-sensitive systems prefer interrupts.",
       "以吞吐量來說合併是有效的：10 Mpps 下最多每 50 us 發一次中斷，一次批約 500 個封包，1.5 us 的中斷攤下來每封包 1.5 us / 500 = 3 ns。代價是延遲：低負載時一個孤單的封包可能要等滿 50 us 才有人處理，對 RPC 或交易系統很糟。Adaptive moderation（Linux DIM、ethtool adaptive-rx）會在低流量時縮短 timer、高流量時拉長。所以要看目標：延遲關鍵路徑用 busy polling 或 kernel bypass 拿到次微秒反應，吞吐路徑用 NAPI 加 coalescing，在意功耗的系統用中斷。"
      ],
      "key": [
       "Quantifies amortization (3 ns per packet) against the added latency, and mentions adaptive moderation.",
       "量化攤提效果（每封包 3 ns）與增加的延遲，並提到 adaptive moderation。"
      ],
      "trap": [
       "Treating coalescing as free ignores that it adds up to the full timer interval of latency at low load.",
       "把 coalescing 當成免費，忽略了低負載時會多出整個 timer 長度的延遲。"
      ]
     },
     {
      "q": [
       "Put a number on it: what do per-packet interrupts cost, and what does polling cost in power?",
       "給個數字：每封包一中斷要多少成本？polling 的功耗又是多少？"
      ],
      "a": [
       "Per-packet interrupts: 10 Mpps x 1.5 us = 15 core-seconds per second, i.e. 15 cores doing nothing but interrupt overhead, before any protocol work. For reference, 10 GbE line rate with 64 B frames is 10e9 / (84 B x 8) = 14.88 Mpps, counting preamble and inter-frame gap. Polling instead pins a core at 100%: say about 5-10 W per busy core versus under 1 W in a deep C-state. With 8 polling cores at about 7 W extra, that is 56 W x 8760 h = about 490 kWh per server per year; across 100,000 servers about 49 GWh, plus lost turbo headroom for neighboring cores. At low traffic that power buys nothing.",
       "每封包一中斷：10 Mpps x 1.5 us = 每秒 15 個 core-second，也就是 15 顆核心全在處理中斷開銷，協定處理都還沒開始。參考一下，10 GbE 線速、64 B frame 加上 preamble 和 inter-frame gap 是 10e9 / (84 B x 8) = 14.88 Mpps。Polling 則是讓核心 100% 滿載：一顆忙碌核心約 5-10 W，深層 C-state 不到 1 W。8 顆 polling 核心各多 7 W，就是 56 W x 8760 小時，約每台每年 490 kWh；10 萬台約 49 GWh，還會壓縮鄰近核心的 turbo 空間。流量低時這些電完全白花。"
      ],
      "key": [
       "Shows 15 cores of interrupt overhead versus hundreds of kWh per server-year for polling.",
       "算出中斷開銷要 15 顆核心，對比 polling 每台每年幾百 kWh 的電。"
      ],
      "trap": [
       "Ignoring the power and density cost of polling makes the DPDK answer look free.",
       "忽略 polling 的功耗和密度成本，會讓 DPDK 看起來像免費午餐。"
      ]
     },
     {
      "q": [
       "Where does each approach break, and what would you build at the system level?",
       "各種做法在哪裡會失效？系統層級你會怎麼做？"
      ],
      "a": [
       "Polling wastes cores and power at low load, steals cycles from a hyperthread sibling, and kernel bypass loses the kernel's TCP stack, firewall, and observability tools, while needing dedicated cores and huge pages. Interrupts suffer livelock and coalescing-induced tail latency, and a mismatched IRQ affinity makes the packet bounce between cores and NUMA nodes. The system answer is to align the RSS queue, its interrupt or poll thread, and the consuming application thread on the same core and NUMA node; use NAPI with adaptive coalescing by default, add busy polling (SO_BUSY_POLL, napi_defer_hard_irqs, threaded NAPI) or AF_XDP/io_uring for latency-critical sockets, and reserve full DPDK for appliances that own the whole box. Judge it by cycles per packet and p99 latency, not by average throughput.",
       "Polling 在低負載時浪費核心和電，會搶走同一顆實體核心上 hyperthread 的 cycle；kernel bypass 會失去核心的 TCP 堆疊、防火牆和觀測工具，還需要專用核心和 huge page。中斷則有 livelock 和合併造成的尾端延遲，IRQ affinity 沒對好，封包會在核心和 NUMA node 之間跳來跳去。系統層級的做法是：讓 RSS queue、對應的中斷或 poll thread、以及使用資料的應用程式 thread 都在同一顆核心、同一個 NUMA node；預設用 NAPI 加 adaptive coalescing，延遲關鍵的 socket 再加 busy polling（SO_BUSY_POLL、napi_defer_hard_irqs、threaded NAPI）或 AF_XDP/io_uring，完整的 DPDK 留給獨佔整台機器的設備。評估標準是每封包 cycle 數和 p99 延遲，不是平均吞吐。"
      ],
      "key": [
       "Aligns queue, IRQ/poll thread and app thread per core/NUMA and picks the mode per traffic class.",
       "讓 queue、中斷或 poll thread、應用 thread 對齊同核心、同 NUMA，並依流量類型選模式。"
      ],
      "trap": [
       "Picking one mode for the whole machine ignores that different queues and services have different latency and power goals.",
       "整台機器只選一種模式，忽略了不同 queue 和服務有不同的延遲與功耗目標。"
      ]
     }
    ]
   },
   {
    "id": "dma-coh",
    "title": [
     "Why does a DMA driver need explicit cache maintenance on many ARM SoCs but usually not on x86?",
     "為什麼很多 ARM SoC 上的 DMA 驅動程式要自己做快取維護，x86 通常不用？"
    ],
    "why": [
     "Whether you understand I/O coherence as a hardware interconnect property, not an ISA property, and know how the Linux DMA API hides it.",
     "看你是否理解 I/O coherence 是互連硬體的特性、不是 ISA 的特性，以及 Linux DMA API 怎麼把它包起來。"
    ],
    "wrap": [
     "Coherence comes from the interconnect: x86 PCIe snoops CPU caches, while many ARM SoCs put devices on non-snooping AXI ports, so the driver must clean before the device reads and invalidate before and after the device writes, with cache-line-aligned buffers. Not all ARM is like that; I/O-coherent ARM systems skip it, and Linux drivers use the same dma_map and dma_sync calls everywhere. Uncached mappings are right for small descriptor rings but make CPU parsing 10-50x slower, while syncing a 1500 B packet costs a fraction of a microsecond. The real bugs are missing syncs, misalignment and missing barriers, so I write to the DMA API and turn on DMA API debugging.",
     "Coherence 來自互連：x86 的 PCIe 會 snoop CPU 快取，很多 ARM SoC 的裝置掛在不 snoop 的 AXI port，所以驅動程式要在裝置讀前 clean、裝置寫的前後 invalidate，buffer 也要對齊 cache line。不是所有 ARM 都這樣，有 I/O coherence 的 ARM 不用做，而且 Linux 驅動程式到處都用同一套 dma_map 和 dma_sync。Uncached mapping 適合小型 descriptor ring，但 CPU 解析會慢 10-50 倍，而 sync 一個 1500 B 封包不到 1 us。真正的 bug 是漏 sync、沒對齊和少 barrier，所以我照 DMA API 寫，並開 DMA API debug 檢查。"
    ],
    "layers": [
     {
      "q": [
       "Why does a DMA driver need explicit cache maintenance on many ARM SoCs but usually not on x86?",
       "為什麼很多 ARM SoC 上的 DMA 驅動程式要自己做快取維護，x86 通常不用？"
      ],
      "a": [
       "It is about the interconnect, not the ISA. On x86 the PCIe root complex snoops CPU caches: a device read gets dirty data from the cache, and a device write invalidates or updates cached copies, so hardware keeps DMA coherent (non-snoop transactions exist but are opt-in). Many ARM SoCs attach peripherals on AXI ports that do not snoop CPU caches, so a device reading DRAM can see stale data while the CPU's dirty line sits in cache, and the CPU can read a stale cached line after the device wrote DRAM. The driver must clean (write back) before the device reads and invalidate before the CPU reads. The premise is only partly true: ARM servers and SoCs with ACE-Lite or CHI I/O coherence (marked dma-coherent in the device tree) need no maintenance, and a Linux driver always calls the same dma_map and dma_sync APIs, which become no-ops on coherent hardware.",
       "重點在互連，不在 ISA。x86 的 PCIe root complex 會 snoop CPU 快取：裝置讀取時拿得到快取裡的 dirty 資料，裝置寫入時會讓快取裡的副本失效或更新，所以硬體保證 DMA coherent（non-snoop 交易存在但要主動開）。很多 ARM SoC 的周邊掛在不會 snoop CPU 快取的 AXI port 上，CPU 的 dirty line 還在快取時，裝置從 DRAM 讀到的是舊資料；裝置寫完 DRAM 後，CPU 也可能讀到快取裡的舊 line。所以驅動程式要在裝置讀之前 clean（寫回），在 CPU 讀之前 invalidate。這個前提只對一半：有 ACE-Lite 或 CHI I/O coherence 的 ARM server 和 SoC（device tree 標 dma-coherent）不需要維護，而且 Linux 驅動程式一律呼叫同一套 dma_map 和 dma_sync API，在 coherent 硬體上它們就是 no-op。"
      ],
      "key": [
       "Attributes coherence to snooping in the interconnect and notes the DMA API is identical on both, just no-ops when coherent.",
       "把 coherence 歸因於互連的 snoop，並指出兩邊 DMA API 一樣，coherent 時只是 no-op。"
      ],
      "trap": [
       "Saying ARM is not coherent and x86 is ignores I/O-coherent ARM systems and x86 non-snoop traffic.",
       "直接說 ARM 不 coherent、x86 coherent，忽略了有 I/O coherence 的 ARM 和 x86 的 non-snoop 流量。"
      ]
     },
     {
      "q": [
       "Why invalidate both before and after a device-to-memory transfer? Isn't once enough?",
       "為什麼裝置寫記憶體時，前後都要 invalidate？一次不夠嗎？"
      ],
      "a": [
       "Before the transfer you must make sure no dirty line for the buffer exists, otherwise a later eviction writes the old CPU data back over what the device just wrote. After the transfer (dma_sync_single_for_cpu or unmap) you invalidate again because the CPU may have speculatively prefetched lines of the buffer during the DMA, and those copies are stale. This is also why DMA buffers must be cache-line aligned and padded (ARCH_DMA_MINALIGN, 64 or 128 B): if a buffer shares a line with another variable, invalidating destroys the neighbor's update, and the neighbor's write-back corrupts DMA data.",
       "傳輸前要確保 buffer 沒有任何 dirty line，否則之後 eviction 會把舊的 CPU 資料寫回去，蓋掉裝置剛寫的內容。傳輸後（dma_sync_single_for_cpu 或 unmap）還要再 invalidate 一次，因為 DMA 進行時 CPU 可能 speculative prefetch 了 buffer 的 line，那些副本是舊的。這也是為什麼 DMA buffer 必須對齊 cache line 並補齊大小（ARCH_DMA_MINALIGN，64 或 128 B）：如果 buffer 和別的變數共用一條 line，invalidate 會吃掉鄰居的更新，鄰居的寫回也會破壞 DMA 資料。"
      ],
      "key": [
       "Names dirty-line eviction before, speculative prefetch after, and cache-line alignment of DMA buffers.",
       "講出傳輸前的 dirty line eviction、傳輸後的 speculative prefetch，以及 DMA buffer 要對齊 cache line。"
      ],
      "trap": [
       "Assuming the CPU won't touch the buffer during DMA ignores hardware speculative prefetch.",
       "以為 DMA 期間 CPU 不碰 buffer 就沒事，忽略了硬體的 speculative prefetch。"
      ]
     },
     {
      "q": [
       "Then what if we just mark the DMA memory uncached and skip maintenance entirely?",
       "那乾脆把 DMA 記憶體設成 uncached，完全不做維護呢？"
      ],
      "a": [
       "That is what dma_alloc_coherent does on non-coherent ARM: it maps the buffer non-cacheable or write-combine, which is correct and ideal for small descriptor rings both sides poll. For bulk data the CPU parses it is bad: every CPU load goes to DRAM at about 100 ns with no line fill and little prefetch, so walking a packet header field by field is 10-50x slower than cached access. Streaming mappings with dma_map and explicit sync keep CPU access cached. A related tool is the bounce buffer (swiotlb): when a device cannot address the memory (32-bit DMA above 4 GiB) or in confidential VMs (TDX, SEV) where devices cannot see private memory, the kernel copies through a shared buffer, paying a memcpy per transfer.",
       "這正是 dma_alloc_coherent 在 non-coherent ARM 上做的事：把 buffer map 成 non-cacheable 或 write-combine，正確，而且很適合雙方都在 poll 的小型 descriptor ring。但如果是 CPU 要解析的大量資料就很糟：每次 CPU load 都直接去 DRAM，約 100 ns，沒有 line fill，prefetch 也幫不上忙，一個欄位一個欄位讀封包 header 會比有快取慢 10-50 倍。用 dma_map 的 streaming mapping 加明確 sync，CPU 存取還是走快取。相關的工具是 bounce buffer（swiotlb）：裝置定址不到那塊記憶體（32-bit DMA 碰到 4 GiB 以上），或在 confidential VM（TDX、SEV）中裝置看不到私有記憶體時，核心會透過共享 buffer 複製，每次傳輸多一次 memcpy。"
      ],
      "key": [
       "Coherent (uncached) mappings for small shared rings, streaming mappings with sync for bulk CPU-touched data.",
       "小型共享 ring 用 coherent（uncached）mapping，CPU 要處理的大量資料用 streaming mapping 加 sync。"
      ],
      "trap": [
       "Making all DMA memory uncached is correct but can make CPU-side packet processing an order of magnitude slower.",
       "全部 DMA 記憶體設 uncached 雖然正確，但 CPU 端處理封包可能慢一個數量級。"
      ]
     },
     {
      "q": [
       "Put a number on it. What does cache maintenance cost versus uncached access?",
       "給個數字。快取維護的成本和 uncached 存取比起來如何？"
      ],
      "a": [
       "A 1 MiB buffer is 1 MiB / 64 B = 16,384 lines; at roughly 2-10 ns per clean or invalidate by VA (more if lines are dirty and must write back), that is about 30-160 us per sync. A 1500 B packet is 24 lines, about 0.1-0.3 us, which is negligible. Now parse that packet uncached with about 200 scattered loads at 100 ns each: 20 us, versus about 24 overlapped cache misses, roughly 1 us, when cached. So for small buffers maintenance is cheap and uncached CPU access is the expensive choice; for very large buffers the per-line maintenance itself becomes significant, which is when you consider coherent hardware, larger DMA granularity, or avoiding CPU touches altogether. Note ARM discourages set/way flushes for this purpose because they are not safe with multiple cores.",
       "1 MiB 的 buffer 是 1 MiB / 64 B = 16,384 條 line；以 VA 做 clean 或 invalidate 每條約 2-10 ns（dirty 要寫回會更久），每次 sync 約 30-160 us。一個 1500 B 的封包是 24 條 line，約 0.1-0.3 us，可以忽略。如果改成 uncached 解析這個封包，約 200 次分散的 load、每次 100 ns，就是 20 us；有快取時大約 24 次可以重疊的 miss，約 1 us。所以小 buffer 時維護很便宜，uncached 的 CPU 存取才是貴的選擇；buffer 很大時逐 line 維護本身就會變明顯，這時才考慮 coherent 硬體、更大的 DMA 粒度，或乾脆讓 CPU 不碰資料。另外 ARM 不建議為此用 set/way flush，因為多核心下不安全。"
      ],
      "key": [
       "Computes 16,384 lines per MiB and contrasts 0.1-0.3 us maintenance with about 20 us uncached parsing.",
       "算出每 MiB 16,384 條 line，對比 0.1-0.3 us 的維護和約 20 us 的 uncached 解析。"
      ],
      "trap": [
       "Assuming cache maintenance is always the slow path ignores how expensive uncached CPU loads are.",
       "以為快取維護一定是慢的那條路，忽略了 uncached 的 CPU load 有多貴。"
      ]
     },
     {
      "q": [
       "What are the failure modes in the field, and what is the senior-level view?",
       "實際上會出哪些問題？資深工程師怎麼看這件事？"
      ],
      "a": [
       "Missing or misplaced syncs cause intermittent corruption that appears only under load or with certain timing, the classic heisenbug; DMA into stack or unaligned kmalloc buffers corrupts neighbors (and is forbidden with vmapped stacks); a missing dma_wmb before ringing the doorbell lets the device see a descriptor before its contents; and IOMMU mappings must match the buffer lifetime. Turning on CONFIG_DMA_API_DEBUG catches many API misuses. The senior view is that I/O coherence costs snoop bandwidth, interconnect area and power, which is why low-power SoCs skip it and pay in software complexity; servers and accelerators move the other way with ACE/CHI and CXL.cache. Write drivers against the DMA API so the same code is correct on both, and let the platform decide whether syncs are real or no-ops.",
       "缺少或放錯位置的 sync 會造成只在高負載或特定時序下才出現的資料毀損，典型的 heisenbug；DMA 到 stack 或沒對齊的 kmalloc buffer 會毀掉鄰居（開了 vmapped stack 時根本禁止）；按 doorbell 前少了 dma_wmb，裝置可能在 descriptor 內容寫好之前就看到它；IOMMU mapping 的生命週期也要和 buffer 一致。開 CONFIG_DMA_API_DEBUG 可以抓到很多 API 誤用。資深的看法是：I/O coherence 要付 snoop 頻寬、互連面積和功耗，所以低功耗 SoC 選擇不做、把複雜度丟給軟體；server 和加速器則往反方向走，用 ACE/CHI 和 CXL.cache。驅動程式一律照 DMA API 寫，同一份程式碼在兩種平台都正確，sync 是真的做還是 no-op 交給平台決定。"
      ],
      "key": [
       "Lists ordering barriers, alignment, debugging aids, and frames coherence as a power/area vs software-complexity trade.",
       "列出 barrier 順序、對齊、除錯工具，並把 coherence 定位為功耗面積和軟體複雜度的取捨。"
      ],
      "trap": [
       "Writing arch-specific cache flush calls directly in the driver breaks portability and is wrong on coherent platforms.",
       "在驅動程式裡直接呼叫架構相關的快取 flush，破壞可攜性，在 coherent 平台上也不對。"
      ]
     }
    ]
   },
   {
    "id": "isr-mutex",
    "title": [
     "Why can't you take a mutex inside an interrupt handler?",
     "為什麼中斷處理程式裡不能拿 mutex？"
    ],
    "why": [
     "Whether you understand atomic versus process context, can construct the single-core deadlock, and know the deferral patterns in Linux and RTOS.",
     "看你是否理解 atomic context 和 process context 的差別、能推出單核心死結的情境，並知道 Linux 和 RTOS 的延後處理模式。"
    ],
    "wrap": [
     "A mutex can sleep, and a hard ISR runs in atomic context with no task to put to sleep, so Linux flags it as scheduling while atomic; mutex ownership and priority inheritance also need a task. Data shared with an ISR uses spin_lock_irqsave, because otherwise an interrupt on the same core spins forever on a lock its own victim holds. Work that must sleep goes to a threaded IRQ with IRQF_ONESHOT or a workqueue, and in an RTOS to a task woken via FromISR APIs. Threading costs 5-20 us, and irqs-off time must stay in microseconds because a NIC ring can fill in about 70 us. Best design: ISR feeds a lock-free ring, one thread owns the state.",
     "Mutex 可能會睡，而硬體 ISR 在 atomic context、沒有 task 可以睡，Linux 會報 scheduling while atomic；mutex 的 ownership 和 priority inheritance 也需要 task。和 ISR 共用的資料用 spin_lock_irqsave，否則同一顆核心來中斷時，ISR 會永遠卡在被它打斷的 task 持有的鎖上。需要睡的工作交給帶 IRQF_ONESHOT 的 threaded IRQ 或 workqueue，RTOS 則用 FromISR API 喚醒 task。Threaded 處理要付 5-20 us，關中斷時間要壓在幾 us，因為網卡 ring 約 70 us 就會滿。最好的設計是 ISR 寫 lock-free ring，由一個 thread 擁有狀態。"
    ],
    "layers": [
     {
      "q": [
       "Why can't you take a mutex inside an interrupt handler?",
       "為什麼中斷處理程式裡不能拿 mutex？"
      ],
      "a": [
       "A mutex may sleep: if it is contended, the caller goes on a wait queue and the scheduler runs something else. A hard interrupt handler runs in atomic context with no task of its own to put to sleep (it borrows whatever was interrupted), so calling the scheduler there is illegal; Linux reports scheduling while atomic, and mutex_lock is marked might_sleep even when uncontended. Mutexes also carry owner semantics and priority inheritance tied to a task, which an ISR is not. Use a spinlock (spin_lock_irqsave in the code that shares data with the ISR), or defer the sleeping work to a threaded IRQ or workqueue.",
       "Mutex 可能會睡：搶不到時呼叫者會被放進 wait queue，排程器去跑別人。硬體中斷處理程式跑在 atomic context，沒有自己的 task 可以拿去睡（它是借用被打斷的那個 task），在那裡呼叫排程器是不合法的；Linux 會報 scheduling while atomic，而且 mutex_lock 就算沒人搶也標了 might_sleep。Mutex 還有 owner 語意和 priority inheritance，都綁在 task 上，ISR 不是 task。應該用 spinlock（和 ISR 共用資料的那一端用 spin_lock_irqsave），或把需要睡眠的工作延後到 threaded IRQ 或 workqueue。"
      ],
      "key": [
       "Mutex can sleep; ISRs run in atomic context with no task to sleep; mutex ownership/PI need a task.",
       "Mutex 會睡；ISR 在 atomic context、沒有 task 可睡；mutex 的 ownership 和 PI 需要 task。"
      ],
      "trap": [
       "Saying mutexes are just slow misses that the real problem is sleeping in a context that cannot be scheduled.",
       "只說 mutex 比較慢，沒抓到真正問題是在不能被排程的 context 裡睡覺。"
      ]
     },
     {
      "q": [
       "OK, so why do you need the irqsave variant of the spinlock? Walk me through the deadlock.",
       "好，那 spinlock 為什麼要用 irqsave 版本？把死結過程講一遍。"
      ],
      "a": [
       "On one core: a task takes a plain spin_lock to update a shared list, an interrupt fires on that same core, and the ISR tries to take the same lock. The ISR spins forever, because the holder cannot run again until the ISR returns. spin_lock_irqsave disables local interrupts while the lock is held and restores the previous state afterward, so nesting is safe. On a uniprocessor non-preemptible build spinlocks compile down to almost nothing, so the same bug shows up as silent data corruption instead of a hang. A mutex in the ISR would be the same shape of deadlock: the ISR would wait for the interrupted task that cannot run.",
       "在單核心上：一個 task 用一般的 spin_lock 拿鎖去改共享的 list，同一顆核心上來了中斷，ISR 也要拿同一把鎖。ISR 會永遠空轉，因為持鎖者要等 ISR 返回才能繼續跑。spin_lock_irqsave 會在持鎖期間關掉本地中斷、結束後還原原本的狀態，所以巢狀也安全。在單核心、不可搶佔的 build 中，spinlock 幾乎被編譯成空的，同樣的 bug 會變成無聲的資料毀損而不是 hang。ISR 裡拿 mutex 是同一種死結：ISR 在等那個被它打斷、沒辦法執行的 task。"
      ],
      "key": [
       "Constructs the same-core deadlock and explains that irqsave disables only local interrupts while the lock is held.",
       "推出同核心死結，並說明 irqsave 只在持鎖期間關掉本地中斷。"
      ],
      "trap": [
       "Believing irqsave disables interrupts on all CPUs; other cores still run the handler, which is why you still need the lock.",
       "以為 irqsave 會關掉所有 CPU 的中斷；其他核心照樣會跑 handler，所以鎖還是要。"
      ]
     },
     {
      "q": [
       "Then what if the handler really must sleep, say it needs an I2C read to clear the interrupt?",
       "那如果 handler 真的需要睡，例如要透過 I2C 讀暫存器才能清中斷呢？"
      ],
      "a": [
       "Use request_threaded_irq: the hard handler does the minimum (often nothing but returning IRQ_WAKE_THREAD), and the thread handler runs in a kernel thread at SCHED_FIFO priority 50 where it can take mutexes and do I2C or SPI transfers. IRQF_ONESHOT keeps the line masked until the thread finishes, which is required for level-triggered interrupts or the line would re-fire forever. The classic split is top half and bottom half: softirqs and tasklets are fast but still atomic, while workqueues run in process context and can sleep. On PREEMPT_RT nearly all handlers are forced threaded and most spinlocks become sleeping rt_mutexes. In an RTOS such as FreeRTOS, mutexes are forbidden in ISRs because priority inheritance needs a task owner; the ISR uses xSemaphoreGiveFromISR, xQueueSendFromISR or a task notification plus portYIELD_FROM_ISR to wake a handler task.",
       "用 request_threaded_irq：hard handler 只做最少的事（常常只回傳 IRQ_WAKE_THREAD），thread handler 跑在 SCHED_FIFO 優先權 50 的核心 thread 裡，可以拿 mutex、做 I2C 或 SPI 傳輸。IRQF_ONESHOT 會讓中斷線保持遮罩到 thread 做完，level-triggered 中斷一定要，不然會一直重複觸發。傳統的分法是 top half 和 bottom half：softirq 和 tasklet 很快但仍是 atomic，workqueue 跑在 process context、可以睡。在 PREEMPT_RT 上幾乎所有 handler 都被強制 threaded，大部分 spinlock 也變成會睡的 rt_mutex。在 FreeRTOS 這類 RTOS 裡，ISR 禁止用 mutex，因為 priority inheritance 需要 task owner；ISR 改用 xSemaphoreGiveFromISR、xQueueSendFromISR 或 task notification，再加 portYIELD_FROM_ISR 喚醒處理 task。"
      ],
      "key": [
       "Threaded IRQ with IRQF_ONESHOT for level-triggered lines, and the FromISR plus handler-task pattern in RTOS.",
       "Threaded IRQ 搭配 IRQF_ONESHOT 處理 level-triggered，以及 RTOS 的 FromISR 加處理 task 模式。"
      ],
      "trap": [
       "Using a tasklet for the I2C read fails because tasklets are still atomic and cannot sleep.",
       "用 tasklet 做 I2C 讀取會失敗，因為 tasklet 一樣是 atomic、不能睡。"
      ]
     },
     {
      "q": [
       "Put a number on it. What does deferring cost, and how long may you keep interrupts off?",
       "給個數字。延後處理要付多少？中斷最多能關多久？"
      ],
      "a": [
       "Hard IRQ entry and exit is around 1 us; a threaded handler adds a wake-up plus context switch, typically 5-20 us on an idle system and potentially milliseconds of tail latency on a loaded non-RT kernel. That is fine for a UART at 1 Mbaud: about 100 KB/s, 10 us per byte, so a 64-byte FIFO fills in 640 us. For irqs-off sections, consider a 10 GbE NIC at 14.88 Mpps with a 1024-entry ring: 1024 / 14.88e6 = about 69 us to fill, so holding spin_lock_irqsave for 100 us on that core can drop packets. Rule of thumb: keep interrupts disabled for a few microseconds at most, and measure with cyclictest and the irqsoff tracer.",
       "硬體中斷進出約 1 us；threaded handler 多一次喚醒加 context switch，閒置系統通常 5-20 us，忙碌的非 RT 核心尾端延遲可能到 ms 等級。對 1 Mbaud 的 UART 沒問題：約 100 KB/s、每 byte 10 us，64 byte 的 FIFO 要 640 us 才會滿。關中斷的區段要看最緊的裝置：10 GbE 網卡 14.88 Mpps、ring 有 1024 個 entry，1024 / 14.88e6 約 69 us 就滿，所以在那顆核心上 spin_lock_irqsave 持有 100 us 就可能掉封包。經驗法則是關中斷最多幾 us，並用 cyclictest 和 irqsoff tracer 實測。"
      ],
      "key": [
       "Compares threaded-IRQ latency to device FIFO fill time and bounds irqs-off time by the tightest device.",
       "拿 threaded IRQ 延遲對比裝置 FIFO 填滿時間，並用最緊的裝置限制關中斷時間。"
      ],
      "trap": [
       "Wrapping long work in irqsave to be safe trades a correctness worry for dropped data and latency spikes.",
       "為了保險把長工作包在 irqsave 裡，等於拿掉封包和延遲尖峰換正確性。"
      ]
     },
     {
      "q": [
       "Where does this still go wrong, and how would you design interrupt-to-task data flow from scratch?",
       "這樣還會在哪裡出錯？如果從頭設計中斷到 task 的資料流，你會怎麼做？"
      ],
      "a": [
       "Common failures: inconsistent lock usage where one path takes the lock with interrupts on (lockdep reports inconsistent lock state), lock-ordering inversions between IRQ and process context, priority inversion when the IRQ thread runs below a busy real-time task, mutex_trylock in IRQ context (also forbidden in Linux), and forgetting that other CPUs still run the handler. The cleanest design avoids shared locks altogether: the ISR acknowledges the device and pushes events into a single-producer, single-consumer ring with proper memory barriers, then wakes one consumer thread that owns all the state and can sleep, take mutexes and talk to slow buses. That keeps the hard ISR short and bounded, puts priority in the scheduler's hands, and makes worst-case latency analyzable.",
       "常見的錯：同一把鎖有的路徑沒關中斷就拿（lockdep 會報 inconsistent lock state）、IRQ 和 process context 之間的鎖順序顛倒、IRQ thread 優先權低於某個忙碌的即時 task 造成 priority inversion、在 IRQ context 用 mutex_trylock（Linux 也禁止），以及忘了其他 CPU 照樣會跑 handler。最乾淨的設計是乾脆不共用鎖：ISR 只負責 ack 裝置，把事件丟進有正確 memory barrier 的單一生產者、單一消費者 ring，再喚醒一個擁有所有狀態的消費 thread，由它去睡、拿 mutex、跟慢速匯流排溝通。這樣硬體 ISR 短且有上限，優先權交給排程器管，最差延遲也能分析。"
      ],
      "key": [
       "Designs ownership so the ISR only feeds a lock-free SPSC ring and one thread owns the state.",
       "設計資料所有權：ISR 只寫 lock-free 的 SPSC ring，狀態由一個 thread 擁有。"
      ],
      "trap": [
       "Adding more locks and disabling interrupts more widely treats symptoms and hurts latency instead of fixing ownership.",
       "加更多鎖、更大範圍關中斷只是治標，還傷延遲，沒有解決所有權問題。"
      ]
     }
    ]
   },
   {
    "id": "dram-train",
    "title": [
     "Why does DRAM need training at every boot, and why does the first boot take so long?",
     "為什麼每次開機都要做 DRAM training？為什麼第一次開機特別久？"
    ],
    "why": [
     "Whether you connect picosecond-level signal timing to board and silicon variation, and know how firmware caches training results and when it must not.",
     "看你能不能把 ps 等級的訊號時序和板子、晶片的差異連起來，並知道韌體怎麼快取 training 結果、什麼時候不能用。"
    ],
    "wrap": [
     "Full training usually happens on first boot or after a DIMM change; later boots restore results cached in SPI flash. It exists because a DDR4-3200 bit is 312.5 ps while board skew is about 170 ps per inch, and fly-by routing deliberately skews clock arrival per chip, so each lane's delay and Vref must be centered in the eye. First boot is slow because you sweep thousands of points per step across dozens of ranks, about 10 s of sweeps plus multi-frequency passes and memory tests, reaching minutes on servers. Hard-coding only works for fixed, slow designs; cached data needs validation and fallback, and drift needs runtime retraining.",
     "完整 training 通常只在第一次開機或換 DIMM 後做，之後開機直接還原存在 SPI flash 的結果。需要 training 是因為 DDR4-3200 一個 bit 只有 312.5 ps，板子 skew 每英吋約 170 ps，fly-by 走線又刻意讓每顆晶片的 clock 到達時間不同，所以每條 lane 的延遲和 Vref 都要對準 eye 中心。第一次開機慢，是因為每個步驟要掃幾千個點、橫跨幾十個 rank，光掃描約 10 秒，再加多頻率和記憶體測試，server 會到幾分鐘。寫死參數只適合固定的低速設計；快取的資料要驗證並有退路，溫度漂移則靠執行期重新 training。"
    ],
    "layers": [
     {
      "q": [
       "Why does DRAM need training at every boot, and why does the first boot take so long?",
       "為什麼每次開機都要做 DRAM training？為什麼第一次開機特別久？"
      ],
      "a": [
       "The premise is only partly true: modern firmware does full training on the first boot or after a DIMM change, then saves the results to SPI flash (the MRC cache or fast-boot data) and restores them on later boots, retraining only if checks fail. Training is needed because at DDR4-3200 a bit lasts 312.5 ps, and every data lane has different trace length, package delay and silicon skew; on FR4 a signal travels roughly 170 ps per inch, so one inch of mismatch is half a bit. The controller and PHY must find, per lane or even per bit, the delays and reference voltage that put the sampling point in the center of the data eye. The steps include ZQ calibration, write leveling, read gate training, per-bit read and write deskew, and 2D Vref sweeps, with DDR5 adding command/address training and DFE; sweeping all of that across every channel and rank is why the first boot takes tens of seconds to minutes.",
       "這個前提只對一半：現代韌體是在第一次開機或換 DIMM 後做完整 training，把結果存到 SPI flash（MRC cache 或 fast boot 資料），之後開機直接還原，檢查失敗才重新 training。之所以需要 training，是因為 DDR4-3200 一個 bit 只有 312.5 ps，每條資料線的走線長度、封裝延遲和晶片 skew 都不同；在 FR4 上訊號每英吋約 170 ps，差一英吋就是半個 bit。Controller 和 PHY 必須逐條 lane、甚至逐個 bit，找出讓取樣點落在 data eye 中心的延遲和參考電壓。步驟包括 ZQ calibration、write leveling、read gate training、逐 bit 的讀寫 deskew、二維 Vref sweep，DDR5 還多了 command/address training 和 DFE；全部 channel、rank 都掃一遍，就是第一次開機要幾十秒到幾分鐘的原因。"
      ],
      "key": [
       "Corrects the every-boot premise (results are cached) and ties training to 312.5 ps bit times versus about 170 ps per inch skew.",
       "修正每次開機都 training 的前提（結果會快取），並連到 312.5 ps 的 bit 時間和每英吋約 170 ps 的 skew。"
      ],
      "trap": [
       "Saying training is just a memory test confuses timing calibration with error checking.",
       "說 training 就是記憶體測試，把時序校準和錯誤檢查搞混了。"
      ]
     },
     {
      "q": [
       "Why write leveling specifically? Can't the board designer just match trace lengths?",
       "為什麼特別需要 write leveling？板子設計時把走線長度對齊不就好了？"
      ],
      "a": [
       "Since DDR3, clock, command and address are routed in a fly-by daisy chain across the DRAM chips for signal integrity at high speed, so each chip sees the clock at a different time; across a DIMM that skew can exceed a full clock period. Data and strobe lines are point-to-point per byte lane, so the controller must delay each lane's DQS to match when the clock arrives at that particular chip. Write leveling does it with hardware help: the DRAM samples CK using DQS and reports the result on DQ, and the controller sweeps the delay until it sees the transition. Length matching helps but cannot cancel fly-by by design, and it cannot cover DIMM-to-DIMM, package and process variation, which differ unit to unit.",
       "從 DDR3 開始，clock、command、address 為了高速訊號品質，是用 fly-by 的菊鏈方式依序走過每顆 DRAM，所以每顆晶片看到 clock 的時間都不同；整條 DIMM 的 skew 可以超過一整個 clock 週期。資料和 strobe 是每個 byte lane 點對點，所以 controller 必須依每條 lane，延遲 DQS 去對上 clock 到達那顆晶片的時間。Write leveling 靠硬體協助完成：DRAM 用 DQS 去取樣 CK，再把結果從 DQ 回報，controller 一路掃延遲直到看到轉態。等長走線有幫助，但 fly-by 本來就是故意不等長，而且 DIMM 之間、封裝和製程的差異每一片都不一樣，走線管不到。"
      ],
      "key": [
       "Explains fly-by topology as intentional skew that only per-unit calibration can compensate.",
       "說明 fly-by 拓撲是刻意的 skew，只能靠每片個別校準補償。"
      ],
      "trap": [
       "Claiming perfect length matching removes the need ignores fly-by and per-part silicon and DIMM variation.",
       "說線長完全對齊就不需要，忽略了 fly-by 以及每顆晶片、每條 DIMM 的差異。"
      ]
     },
     {
      "q": [
       "Then what if we skip training entirely and hard-code the values?",
       "那如果完全跳過 training，直接寫死參數呢？"
      ],
      "a": [
       "At low speeds or with a fixed, characterized design, such as LPDDR in package-on-package on one board revision, hard-coded or narrowly trained values can work, and some embedded products do this. At high speeds the margin is too thin: a slightly off-center eye passes at room temperature and then throws bit errors when temperature or voltage drifts, which looks like random crashes rather than a memory failure. Saved training results are the safe middle ground, valid as long as the same DIMMs (checked by SPD serial numbers), same board and similar conditions apply; firmware should run a quick sanity test and fall back to full training on failure. Delays drift a few ps per degree C, so LPDDR5 and DDR5 support periodic retraining at runtime (DQS interval oscillator) and periodic ZQ calibration.",
       "在低速、或設計固定且充分驗證過的情況，例如同一版板子上 package-on-package 的 LPDDR，寫死或只做小範圍 training 是可行的，有些嵌入式產品真的這樣做。高速時餘裕太小：取樣點稍微偏離中心，室溫下會過，溫度或電壓一飄就出 bit error，看起來像隨機當機而不是記憶體壞掉。存起來的 training 結果是安全的折衷，前提是同一組 DIMM（用 SPD 序號檢查）、同一塊板子、條件相近；韌體應該跑快速的健全性測試，失敗就退回完整 training。延遲每度 C 會飄幾 ps，所以 LPDDR5 和 DDR5 支援執行期的週期性重新 training（DQS interval oscillator）和週期性 ZQ calibration。"
      ],
      "key": [
       "Hard-coding works only for fixed low-margin-risk designs; cached results need validation and fallback; drift needs runtime retraining.",
       "寫死只適合固定且餘裕足的設計；快取結果要驗證和退路；漂移要靠執行期重新 training。"
      ],
      "trap": [
       "Treating marginal training as a boot problem misses that it surfaces later as random field crashes.",
       "把 training 不足當成開機問題，沒看到它之後會變成現場的隨機當機。"
      ]
     },
     {
      "q": [
       "Put a number on it. Estimate the first-boot training time for a server.",
       "給個數字。估算一台 server 第一次開機的 training 時間。"
      ],
      "a": [
       "Take 12 channels x 2 DIMMs x 2 ranks = 48 ranks, each 72 bits wide (64 data plus 8 ECC). A 2D eye sweep of 64 delay taps x 32 Vref steps is 2048 points; if each point runs a test pattern and checks results in about 10 us, with bits tested in parallel, one step for one rank takes 2048 x 10 us = about 20 ms. Multiply by about 10 training steps and 48 ranks: 20 ms x 10 x 48 = about 10 s, and real firmware repeats some steps at several frequencies, adds serialization overhead and often a memory test; testing 1 TiB at 100 GB/s alone is about 10 s. That is how servers land at one to several minutes on first boot, versus 1-2 s of memory init when restoring cached results.",
       "假設 12 個 channel x 2 條 DIMM x 2 個 rank = 48 個 rank，每個 72 bits 寬（64 資料加 8 ECC）。二維 eye sweep 取 64 個延遲 tap x 32 個 Vref 階，共 2048 個點；每個點跑一次測試 pattern 並檢查約 10 us，bit 之間平行測，一個 rank 一個步驟就是 2048 x 10 us，約 20 ms。乘上約 10 個 training 步驟和 48 個 rank：20 ms x 10 x 48 約 10 秒，實際韌體某些步驟還要在多個頻率重做、加上序列化的額外開銷，常常還有記憶體測試；光是以 100 GB/s 測 1 TiB 就要約 10 秒。這就是 server 第一次開機要一到數分鐘的由來，而還原快取結果時記憶體初始化只要 1-2 秒。"
      ],
      "key": [
       "Builds the estimate from ranks x steps x sweep points x per-point time, landing in tens of seconds to minutes.",
       "用 rank 數 x 步驟數 x 掃描點數 x 每點時間推估，落在幾十秒到幾分鐘。"
      ],
      "trap": [
       "Giving a number with no structure shows you do not know what is being swept or why it scales with DIMM count.",
       "給數字但沒有結構，顯示你不知道掃的是什麼、為什麼跟 DIMM 數量成正比。"
      ]
     },
     {
      "q": [
       "Where does the caching approach break, and what is the system-level view?",
       "快取 training 結果的做法在哪裡會出問題？系統層級怎麼看？"
      ],
      "a": [
       "Stale data after a DIMM swap, aging or an overclock profile change can cause boot loops, so firmware needs a fallback to full training and ideally a watchdog-backed recovery path; the cache in SPI flash must be checksummed, because corruption there bricks memory init; and extreme environments like automotive (-40 to 125 C) need runtime retraining rather than relying on boot-time values. Training data also lives in early boot firmware, so it is part of the secure-boot trust chain. The system view is that training is why memory reference code and DDR PHY firmware (often a vendor blob running on a microcontroller inside the PHY) are large and critical, why consumer devices fight boot-time budgets with caching, and why manufacturing runs margin tools to ship with enough eye opening rather than just passing at one corner.",
       "換 DIMM、元件老化或改了超頻設定後，舊的資料可能造成開機迴圈，所以韌體要有退回完整 training 的路，最好再配合 watchdog 的復原機制；SPI flash 裡的快取一定要有 checksum，否則一壞就讓記憶體初始化起不來；車用這種極端環境（-40 到 125 C）需要執行期重新 training，不能只靠開機時的數值。Training 資料也在早期開機韌體裡，所以它屬於 secure boot 信任鏈的一部分。系統層級的看法是：training 是 memory reference code 和 DDR PHY 韌體（常是跑在 PHY 內部 microcontroller 上的廠商 blob）又大又關鍵的原因，也是消費性產品要靠快取壓開機時間的原因，以及工廠會跑 margin 工具、確保出貨時 eye 夠開而不是只在單一條件下勉強通過的原因。"
      ],
      "key": [
       "Covers fallback on stale data, checksumming the cache, runtime retraining, and margin testing as the production view.",
       "涵蓋舊資料的退路、快取要 checksum、執行期重新 training，以及量產的 margin 測試。"
      ],
      "trap": [
       "Assuming cached training is always valid ignores hardware changes and drift, which cause boot loops or silent errors.",
       "以為快取的 training 永遠有效，忽略了硬體更換和漂移，會造成開機迴圈或無聲錯誤。"
      ]
     }
    ]
   },
   {
    "id": "root-trust",
    "title": [
     "Signed firmware is checked by the bootloader. Why do you still need a hardware root of trust?",
     "韌體簽章已經由 bootloader 檢查了，為什麼還需要硬體 root of trust？"
    ],
    "why": [
     "Whether you understand that a chain of trust must be anchored in something immutable, and know the practical mechanisms: ROM, fuses, anti-rollback, debug lockdown and measurement.",
     "看你是否理解信任鏈必須錨定在不可修改的東西上，並知道實際機制：ROM、fuse、anti-rollback、debug 鎖定和 measurement。"
    ],
    "wrap": [
     "A bootloader in writable flash can be replaced by one that skips its own check, so the chain must start in immutable ROM with a hash of the vendor key in fuses; 32 bytes of hash instead of a 384-byte key, with slots for revocation. Valid signatures do not stop rollback, so images carry security versions checked against a monotonic counter, which is a scarce fuse budget, and debug ports are locked or authenticated. Measured boot records what ran into TPM PCRs for remote attestation. Verification costs tens of milliseconds, and the remaining risks are TOCTOU, glitching, key theft and runtime exploits, so I layer attestation, authenticated recovery and runtime monitoring on top.",
     "放在可寫 flash 的 bootloader 可以被換成跳過檢查的版本，所以信任鏈必須從不可修改的 ROM 開始，fuse 裡放廠商金鑰的 hash；用 32 bytes 的 hash 而不是 384 bytes 的公鑰，並保留撤銷用的欄位。簽章合法擋不住 rollback，所以映像帶 security version，和單調計數器比對，而 fuse 計數器是稀缺預算；debug port 也要鎖住或要求認證。Measured boot 把實際執行的內容記錄到 TPM PCR，供遠端 attestation。驗證成本約幾十 ms，剩下的風險是 TOCTOU、glitch、金鑰被偷和執行期漏洞，所以我會再疊上 attestation、認證過的 recovery 和執行期監控。"
    ],
    "layers": [
     {
      "q": [
       "Signed firmware is checked by the bootloader. Why do you still need a hardware root of trust?",
       "韌體簽章已經由 bootloader 檢查了，為什麼還需要硬體 root of trust？"
      ],
      "a": [
       "Because the bootloader is itself code in writable flash: an attacker who can rewrite flash simply replaces it with one that skips the check, and the signature proves nothing. Who verifies the verifier? The chain has to start in something the attacker cannot modify: immutable boot ROM inside the SoC plus a hash of the vendor's public key burned into OTP fuses. The ROM verifies the first-stage loader against that key, and each stage then verifies the next. Many platforms add a dedicated root-of-trust block or chip (Titan, Caliptra, OpenTitan, Apple's Secure Enclave, a TPM) for key storage, measurement and attestation.",
       "因為 bootloader 本身也只是放在可寫 flash 裡的程式碼：攻擊者能改 flash，就直接換成一個不做檢查的版本，簽章就毫無意義。誰來驗證那個驗證者？信任鏈必須從攻擊者改不了的地方開始：SoC 內不可修改的 boot ROM，加上燒在 OTP fuse 裡的廠商公鑰 hash。ROM 用那把鑰匙驗證第一階段 loader，之後每一階段再驗下一階段。很多平台還會加上專用的 root of trust 區塊或晶片（Titan、Caliptra、OpenTitan、Apple Secure Enclave、TPM），負責保存金鑰、measurement 和 attestation。"
      ],
      "key": [
       "The verifier must be immutable: ROM plus fused key hash anchors the chain.",
       "驗證者必須不可修改：ROM 加上 fuse 裡的金鑰 hash 才能當信任鏈的錨。"
      ],
      "trap": [
       "Saying the bootloader is write-protected ignores that software write protection can be bypassed or reconfigured by an attacker with flash access.",
       "說 bootloader 有寫入保護，忽略了能碰到 flash 的攻擊者可以繞過或改掉軟體設定的保護。"
      ]
     },
     {
      "q": [
       "Why store a hash of the public key in fuses instead of the key itself? And why does ROM have to be so minimal?",
       "為什麼 fuse 裡存的是公鑰的 hash 而不是公鑰本身？為什麼 ROM 要那麼精簡？"
      ],
      "a": [
       "Fuses are expensive silicon area: an RSA-3072 public key is 384 bytes, about 3072 fuse bits, while a SHA-256 hash is 32 bytes, 256 bits. The image carries the full public key; ROM hashes it, compares against the fuses, then verifies the signature with it. Multiple key-hash slots plus revocation fuses let you retire a compromised key without replacing hardware. ROM must be minimal and heavily verified because it can never be patched: ROM bugs such as the Tegra X1 recovery-mode exploit in the Nintendo Switch and Apple's checkm8 are permanent for every unit shipped.",
       "Fuse 很佔晶片面積：RSA-3072 公鑰是 384 bytes，約 3072 個 fuse bit；SHA-256 hash 只有 32 bytes，256 bit。映像檔自己帶完整公鑰，ROM 把它 hash 後和 fuse 比對，相符再用它驗簽章。多組金鑰 hash 欄位加上撤銷用的 fuse，可以在不換硬體的情況下停用被洩漏的金鑰。ROM 一定要精簡且經過嚴格驗證，因為它永遠無法修補：像 Nintendo Switch 用的 Tegra X1 recovery mode 漏洞、Apple 的 checkm8 這類 ROM bug，對所有已出貨的裝置都是永久的。"
      ],
      "key": [
       "Hash saves fuse area (256 vs about 3072 bits), slots allow revocation, and ROM bugs are permanent.",
       "Hash 省 fuse 面積（256 對約 3072 bit），多欄位可撤銷，ROM bug 是永久的。"
      ],
      "trap": [
       "Thinking the hash in fuses must be secret misses that it only needs integrity, not confidentiality.",
       "以為 fuse 裡的 hash 要保密，其實它只需要完整性，不需要機密性。"
      ]
     },
     {
      "q": [
       "Then what if the attacker flashes an older firmware that is validly signed but vulnerable?",
       "那如果攻擊者刷一個簽章合法、但有漏洞的舊版韌體呢？"
      ],
      "a": [
       "The signature check passes, so you need anti-rollback: each image carries a security version number, and a monotonic counter lives in fuses, RPMB or TPM NV storage; the boot chain refuses any image whose version is below the counter and bumps the counter only after the new image boots successfully. You also have to close the side door: JTAG or SWD lets an attacker halt the CPU and bypass everything, so production parts fuse debug off or require authenticated debug through a challenge-response. Measured boot complements this: each stage hashes the next into a TPM PCR (PCR = H(PCR || measurement)), so a remote verifier can attest what actually booted. Secure boot enforces; measured boot reports.",
       "簽章檢查會過，所以需要 anti-rollback：每個映像檔帶一個 security version number，fuse、RPMB 或 TPM NV 裡放一個只增不減的計數器；開機鏈拒絕版本低於計數器的映像，而且只在新映像成功開機後才把計數器往上加。旁門也要關：JTAG 或 SWD 可以讓攻擊者停住 CPU、繞過一切，所以量產品會用 fuse 關掉 debug，或要求 challenge-response 的認證式 debug。Measured boot 是互補機制：每一階段把下一階段的 hash extend 進 TPM PCR（PCR = H(PCR || measurement)），遠端驗證者就能 attest 實際開起來的是什麼。Secure boot 負責擋，measured boot 負責報。"
      ],
      "key": [
       "Anti-rollback via monotonic security version counters, debug lockdown, and enforce-vs-report distinction of secure vs measured boot.",
       "用單調遞增的 security version 計數器防 rollback、鎖 debug，並區分 secure boot 擋、measured boot 報。"
      ],
      "trap": [
       "Assuming a valid signature means a safe image ignores rollback to known-vulnerable versions.",
       "以為簽章合法就代表安全，忽略了回滾到已知有漏洞的版本。"
      ]
     },
     {
      "q": [
       "Put a number on it: fuse budget for rollback, and what verification costs in boot time.",
       "給個數字：rollback 計數用的 fuse 預算，以及驗證會花多少開機時間？"
      ],
      "a": [
       "If 64 fuse bits hold the rollback counter, you get only 64 increments over the product's life; burning one per monthly release uses 60 in five years, so you bump it only for security-relevant releases, or keep the counter in RPMB or a TPM with fuses as a coarse backstop. Boot time: hashing a 4 MiB image in ROM software at about 50 MB/s on a small core takes 4 / 50 = 80 ms, versus about 4 ms with a 1 GB/s crypto accelerator. Signature verification is a few milliseconds: ECDSA P-256 verify is roughly 1-10 ms on a microcontroller in software, and RSA-3072 verify with a small public exponent is a couple of milliseconds. A TPM PCR extend over SPI is a few milliseconds each, so measuring 10 stages adds tens of milliseconds.",
       "如果 rollback 計數器用 64 個 fuse bit，整個產品生命週期只能加 64 次；每個月發版就燒一次，五年就用掉 60 個，所以只在跟安全相關的版本才往上加，或把計數器放在 RPMB 或 TPM，fuse 只當粗粒度的最後防線。開機時間：在小核心上用 ROM 軟體以約 50 MB/s hash 一個 4 MiB 映像，要 4 / 50 = 80 ms；有 1 GB/s 的加密加速器約 4 ms。簽章驗證是幾 ms：microcontroller 上軟體做 ECDSA P-256 驗證約 1-10 ms，RSA-3072 因為公開指數小，驗證大約兩三 ms。TPM 透過 SPI 做一次 PCR extend 約幾 ms，量測 10 個階段就多幾十 ms。"
      ],
      "key": [
       "Recognizes the fuse counter is a scarce budget and that hashing, not signature checking, dominates without an accelerator.",
       "知道 fuse 計數器是稀缺資源，沒有加速器時是 hash 而不是驗簽章佔大宗。"
      ],
      "trap": [
       "Bumping the fuse counter on every release exhausts it and can brick future updates.",
       "每次發版都燒 fuse 計數器，很快就用完，可能讓之後的更新無法進行。"
      ]
     },
     {
      "q": [
       "Where does a hardware root of trust still fail, and what does a defense-in-depth design look like?",
       "硬體 root of trust 還是會在哪裡失守？縱深防禦的設計長什麼樣子？"
      ],
      "a": [
       "TOCTOU: if ROM verifies the image in external flash and then reads it again to execute, an attacker can swap contents in between, so copy to internal SRAM first, then verify and run from there. Fault injection: a voltage or clock glitch can skip the compare branch, so use redundant checks, constant-time and duplicated comparisons, and glitch detectors. Key management: a stolen signing key defeats everything, so keys live in HSMs with offline ceremonies. And secure boot only proves what started; runtime exploits in the OS are untouched, and a bad fuse programming or broken recovery path can brick devices. Defense in depth is ROM plus fused key hashes, signed stages with version counters, locked debug, measured boot with remote attestation, an authenticated recovery path, and runtime integrity monitoring, as in Caliptra for datacenter silicon or Apple's Secure Enclave.",
       "TOCTOU：ROM 在外部 flash 上驗完映像，執行時又重新讀一次，攻擊者可以在中間換掉內容，所以要先複製到內部 SRAM，再驗證並從那裡執行。Fault injection：電壓或時脈 glitch 可以跳過比較的分支，所以要重複檢查、constant-time 且重複的比較，並加 glitch 偵測器。金鑰管理：簽章私鑰被偷，一切都沒用，所以金鑰放在 HSM、用離線的簽署程序。而且 secure boot 只能證明開機時跑的是什麼，對 OS 執行期的漏洞無能為力；fuse 燒錯或 recovery 路徑壞掉還會讓裝置變磚。縱深防禦是：ROM 加 fuse 金鑰 hash、帶版本計數的簽章階段、鎖住 debug、measured boot 加遠端 attestation、經過認證的 recovery 路徑，以及執行期完整性監控，像資料中心晶片的 Caliptra 或 Apple 的 Secure Enclave。"
      ],
      "key": [
       "Names TOCTOU, glitching, key management and the runtime gap, and layers attestation and recovery on top.",
       "講出 TOCTOU、glitch 攻擊、金鑰管理和執行期缺口，並在上面疊加 attestation 和 recovery。"
      ],
      "trap": [
       "Claiming secure boot makes the device secure ignores runtime attacks and physical fault injection.",
       "說有 secure boot 裝置就安全，忽略了執行期攻擊和實體 fault injection。"
      ]
     }
    ]
   },
   {
    "id": "watchdog",
    "px": "mcu",
    "part": "m_mcu",
    "title": [
     "The watchdog never fires, yet the device is hung. How is that possible?",
     "Watchdog 從來沒觸發，裝置卻當掉了。這怎麼可能？"
    ],
    "why": [
     "Whether you know that a watchdog only proves what kicks it, and can design liveness supervision, timeouts and post-mortem logging that actually catch real hangs.",
     "看你是否知道 watchdog 只能證明「餵它的那段程式」還活著，並能設計真正抓得到當機的存活監控、timeout 和事後記錄。"
    ],
    "wrap": [
     "A watchdog only proves that whatever kicks it is alive, so kicking from a timer ISR keeps it happy while tasks are deadlocked, and a busy-wait that kicks or a stopped clock has the same effect. The fix is a supervisor that kicks only when every critical task has checked in and made progress within its deadline, with a windowed watchdog and key sequence against runaway code, and an independent clock or external IC. Set the timeout above the longest legitimate stall, computed at the worst-case RC tolerance. Before reset, save task state to no-init RAM, read the reset cause on boot, and count consecutive resets to fall back to safe mode or the other firmware slot.",
     "Watchdog 只能證明餵它的那段程式活著，所以在 timer ISR 餵狗，task 死結了它還是很滿意；busy-wait 裡餵狗或時脈停掉也是同樣效果。解法是由 supervisor 確認每個關鍵 task 都在期限內報到且有進度才餵狗，配合 windowed watchdog 和 key 序列防止跑飛的程式，並用獨立時脈或外部 IC。Timeout 要大於最長的合法停頓，用最壞的 RC 誤差來算。重置前把 task 狀態存到 no-init RAM，開機時讀 reset cause，並計算連續重置次數，必要時退到安全模式或另一個韌體槽。"
    ],
    "layers": [
     {
      "q": [
       "The watchdog never fires, yet the device is hung. How is that possible?",
       "Watchdog 從來沒觸發，裝置卻當掉了。這怎麼可能？"
      ],
      "a": [
       "The most common cause is kicking the watchdog from a periodic timer ISR or a high-priority task: interrupts keep running while the application tasks are deadlocked, starved or stuck, so the kick only proves the timer works. Other causes: the stuck code itself contains a kick (a busy-wait loop that polls a peripheral and kicks while waiting), the watchdog was disabled in a debug build or paused in a low-power mode, or its clock stopped in sleep. And sometimes the CPU is fine but the device is functionally hung, such as a wedged network stack or a peripheral stuck in an error state, which no CPU watchdog can see.",
       "最常見的原因是在週期性的 timer ISR 或高優先權 task 裡餵狗：應用程式 task 已經死結、被餓死或卡住，中斷還是照跑，所以餵狗只證明 timer 正常。其他原因：卡住的那段程式本身就有餵狗（例如 busy-wait 等周邊時順便餵狗）、debug build 把 watchdog 關掉了、低功耗模式下 watchdog 被暫停，或睡眠時它的時脈停了。還有一種是 CPU 沒事、但裝置在功能上當掉了，例如網路堆疊卡死、周邊卡在錯誤狀態，這是 CPU watchdog 看不到的。"
      ],
      "key": [
       "A watchdog only proves that whatever kicks it is alive; kicking from a timer ISR proves nothing about tasks.",
       "Watchdog 只能證明餵它的那段程式活著；在 timer ISR 餵狗對 task 狀態什麼都沒證明。"
      ],
      "trap": [
       "Blaming broken watchdog hardware first skips the far more common software kick-placement bug.",
       "先怪 watchdog 硬體壞掉，跳過了更常見的餵狗位置錯誤。"
      ]
     },
     {
      "q": [
       "OK, so where should the kick live instead?",
       "好，那應該在哪裡餵狗？"
      ],
      "a": [
       "Kick only after every critical task has proven liveness: each task sets a check-in bit or increments a counter in its main loop, and a supervisor task verifies all bits were set within each task's deadline, then kicks and clears them. If any task misses, the supervisor stops kicking and the hardware resets the system. Check progress, not just liveness: a task that loops but never drains its queue should fail the check, for example by requiring the processed-message count to advance. Put the supervisor at a priority low enough that starvation of the lower-priority work is also detected, or at least have it check the lowest-priority critical task.",
       "只有在每個關鍵 task 都證明自己活著之後才餵狗：每個 task 在主迴圈裡設自己的 check-in bit 或累加計數器，由一個 supervisor task 確認所有 bit 都在各自的期限內被設，才餵狗並清除。只要有一個 task 沒報到，supervisor 就停止餵狗，讓硬體重置系統。要檢查的是進度，而不只是存活：一個一直跑迴圈但 queue 從沒消化的 task 應該判失敗，例如要求已處理訊息數有增加。Supervisor 的優先權要夠低，才能連低優先權工作被餓死也抓得到，至少也要去檢查最低優先權的那個關鍵 task。"
      ],
      "key": [
       "Supervisor aggregates per-task check-ins with deadlines and checks progress, then kicks.",
       "由 supervisor 彙整各 task 的期限內報到並檢查進度，才餵狗。"
      ],
      "trap": [
       "Kicking from every task independently means any single healthy task keeps the system alive.",
       "讓每個 task 各自餵狗，只要有一個 task 正常，系統就永遠不會被重置。"
      ]
     },
     {
      "q": [
       "Then what if the code runs away and happens to loop through the kick routine?",
       "那如果程式跑飛了，剛好一直繞進餵狗的程式碼呢？"
      ],
      "a": [
       "Use a windowed watchdog: kicking too early is also a fault, so a runaway loop that kicks constantly triggers a reset (STM32 WWDG, many automotive external watchdogs). Require a key sequence (for example writing 0xAAAA then 0x5555, or a computed token from the supervisor) so a random write cannot count as a kick. Clock the watchdog independently: an IWDG runs from an internal low-speed RC oscillator (about 32 kHz), so it keeps counting if the main crystal or PLL fails. For the highest assurance, an external watchdog IC on its own oscillator survives total SoC failure and can be configured so software cannot disable it once started.",
       "用 windowed watchdog：太早餵狗也算錯誤，一直狂餵的跑飛迴圈也會觸發重置（STM32 WWDG、很多車用外部 watchdog 都有）。要求特定的 key 序列（例如先寫 0xAAAA 再寫 0x5555，或由 supervisor 計算出的 token），讓隨機的寫入不能算作餵狗。Watchdog 要用獨立時脈：IWDG 跑在內部低速 RC 振盪器（約 32 kHz）上，主石英或 PLL 壞掉它還是會計數。要求最高時，用有自己振盪器的外部 watchdog IC，即使整顆 SoC 掛掉也有效，而且可以設定成啟動後軟體就關不掉。"
      ],
      "key": [
       "Windowed watchdog plus key sequence catches runaway kicking; independent clock or external IC survives clock failure.",
       "Windowed watchdog 加 key 序列抓得到亂餵；獨立時脈或外部 IC 能撐過時脈故障。"
      ],
      "trap": [
       "Relying on a watchdog clocked from the main PLL means a clock failure silently disables protection.",
       "Watchdog 用主 PLL 的時脈，時脈一壞保護就無聲失效。"
      ]
     },
     {
      "q": [
       "Put a number on it. How do you choose the timeout?",
       "給個數字。Timeout 要怎麼設？"
      ],
      "a": [
       "Start from the longest legitimate gap: if the supervisor checks every 100 ms but a flash sector erase can block a task for 400 ms, the timeout must exceed about 500 ms with margin, say 2 s. Then account for clock tolerance: an internal LSI RC can be off by tens of percent (STM32 parts specify roughly 17-47 kHz around a 32 kHz nominal), so compute with the fastest clock: at 32 kHz / 256 prescaler = 125 Hz, a reload of 250 gives 2 s nominally, but at 47 kHz it is only 250 / (47000 / 256) = about 1.36 s, still above 500 ms. The maximum with a 12-bit reload is 4095 / 125 Hz = about 32.8 s. If 2 s of undetected hang is too long for the application, such as motor control, the watchdog is the wrong primary safety mechanism and you need hardware interlocks.",
       "從最長的合法間隔開始：如果 supervisor 每 100 ms 檢查一次，但一次 flash sector erase 會讓某個 task 卡 400 ms，timeout 就要超過約 500 ms 再留餘裕，例如 2 秒。接著考慮時脈誤差：內部 LSI RC 可能差幾十個百分比（STM32 規格大約是標稱 32 kHz、範圍約 17-47 kHz），所以要用最快的時脈來算：32 kHz / 256 prescaler = 125 Hz，reload 設 250 標稱是 2 秒，但在 47 kHz 時只有 250 / (47000 / 256)，約 1.36 秒，仍高於 500 ms。12-bit reload 的最大值是 4095 / 125 Hz，約 32.8 秒。如果應用無法接受 2 秒沒偵測到的當機，例如馬達控制，watchdog 就不該是主要的安全機制，要用硬體 interlock。"
      ],
      "key": [
       "Timeout exceeds the longest legitimate blocking gap with margin, computed at the worst-case clock tolerance.",
       "Timeout 要大於最長的合法阻塞間隔並留餘裕，而且用最壞的時脈誤差來算。"
      ],
      "trap": [
       "Computing the timeout from the nominal RC frequency leads to spurious resets when the oscillator runs fast.",
       "用 RC 的標稱頻率算 timeout，振盪器偏快時就會誤重置。"
      ]
     },
     {
      "q": [
       "What do you log before the reset, and what are the trade-offs at the system level?",
       "重置前要記錄什麼？系統層級有哪些取捨？"
      ],
      "a": [
       "Use an early-warning interrupt or pre-timeout (WWDG EWI, or a supervisor deadline that fires before the hardware timeout) to capture which task missed its check-in, PC and LR and stack pointer of each task, and a timestamp into a no-init RAM section or backup registers that survive reset; writing to flash in a dying system is slow and risky, so persist it after reboot. On boot, read the reset-cause register (for example the IWDG reset flag) and increment a consecutive watchdog-reset counter; after N resets in a row, enter a safe mode or roll back to the other A/B firmware slot instead of looping forever. Trade-offs: too short a timeout causes spurious resets during flash writes, too long extends outages; a reset hides the root cause unless you log; and safety standards (IEC 61508, ISO 26262) require supervision independent of the monitored CPU. On Linux the same idea is a hardware watchdog driven by systemd RuntimeWatchdogSec plus soft-lockup and hung-task detectors.",
       "利用 early-warning 中斷或 pre-timeout（WWDG 的 EWI，或比硬體 timeout 更早觸發的 supervisor 期限），把哪個 task 沒報到、每個 task 的 PC、LR、stack pointer 和時間戳記，存到重置後還保留的 no-init RAM 區段或 backup 暫存器；系統快掛時寫 flash 又慢又危險，等重開機後再持久化。開機時讀 reset cause 暫存器（例如 IWDG reset flag），並累加連續 watchdog 重置的計數；連續 N 次就進安全模式，或切回 A/B 的另一個韌體槽，而不是無限重啟。取捨：timeout 太短，寫 flash 時會誤重置；太長，故障停機時間拉長；不記錄的話，重置會把根因藏起來；安全標準（IEC 61508、ISO 26262）也要求監控必須獨立於被監控的 CPU。Linux 上的同一套概念是由 systemd RuntimeWatchdogSec 驅動的硬體 watchdog，加上 soft-lockup 和 hung-task 偵測。"
      ],
      "key": [
       "Pre-timeout capture to no-init RAM, reset-cause plus consecutive-reset counter, and fallback to safe mode or A/B rollback.",
       "用 pre-timeout 存到 no-init RAM、讀 reset cause 並計算連續重置次數、退到安全模式或 A/B rollback。"
      ],
      "trap": [
       "Treating reset as the fix, with no logging or loop protection, leaves you with a device that reboots forever and no clue why.",
       "把重置當成解法，不記錄也不防迴圈，最後裝置無限重開、你也不知道原因。"
      ]
     }
    ]
   },
   {
    "id": "fsync",
    "title": [
     "Why is fsync so slow, and how do databases still commit thousands of transactions per second?",
     "為什麼 fsync 這麼慢？資料庫又怎麼還能每秒 commit 上千筆交易？"
    ],
    "why": [
     "Whether you know what durability physically requires, can do the batching arithmetic behind group commit, and know where durability guarantees silently break.",
     "看你是否知道持久化在實體層要付出什麼、能算出 group commit 背後的批次數學，並知道持久化保證會在哪裡無聲地失效。"
    ],
    "wrap": [
     "fsync waits for dirty pages, the journal and a device cache flush to reach stable media: several milliseconds on a disk or consumer SSD, tens of microseconds on an SSD with power-loss protection. Databases get throughput from a write-ahead log, sequential appends to a preallocated file with fdatasync, and group commit: with a 1 ms flush, serial commits cap at 1000 per second, but batching 50 per flush gives about 50,000 per second at 1-2 ms latency, needing about 100 transactions in flight. Async commit only loses recent commits while fsync off can corrupt. The real risks are fsync error semantics, missing directory fsyncs and lying drives, so I pick a durability tier per workload, sometimes quorum replication, and power-cut test it.",
     "fsync 要等 dirty page、journal 和裝置快取 flush 都落到穩定媒體：硬碟或消費級 SSD 要好幾 ms，有斷電保護的 SSD 只要幾十 us。資料庫的吞吐來自 write-ahead log、對預先配置的檔案做循序 append 加 fdatasync，以及 group commit：flush 一次 1 ms，逐筆 commit 上限每秒 1000 筆，但每次 flush 批 50 筆就有約每秒 50,000 筆、延遲 1-2 ms，需要約 100 筆同時在途。Async commit 只會遺失最近的 commit，fsync 關掉則可能毀損資料。真正的風險是 fsync 的錯誤語意、漏掉目錄 fsync 和謊報的硬碟，所以我會依負載選擇持久化等級，有時用多數複製，並做斷電測試驗證。"
    ],
    "layers": [
     {
      "q": [
       "Why is fsync so slow, and how do databases still commit thousands of transactions per second?",
       "為什麼 fsync 這麼慢？資料庫又怎麼還能每秒 commit 上千筆交易？"
      ],
      "a": [
       "fsync must make the file's data and needed metadata durable: write dirty page-cache pages to the device, commit the file system journal, and issue a cache FLUSH (or FUA writes) so the drive's volatile write cache reaches NAND or platters, then wait. How slow depends on the device, so the premise is only partly true: a 7200 rpm disk rotates once every 8.3 ms, so a commit costs several ms; a consumer SSD without power-loss protection must actually program NAND, about 0.5-5 ms; an enterprise SSD with power-loss-protection capacitors can acknowledge a flush from its DRAM in about 10-50 us. Databases reach thousands of commits per second through a write-ahead log and group commit: one fsync of the log makes many transactions durable at once.",
       "fsync 必須讓檔案資料和必要的 metadata 持久化：把 page cache 裡的 dirty page 寫到裝置、commit 檔案系統的 journal，再送一個 cache FLUSH（或用 FUA 寫入），讓硬碟揮發性寫入快取的內容真正落到 NAND 或碟片上，然後等完成。慢不慢要看裝置，所以這個前提只對一半：7200 rpm 硬碟轉一圈 8.3 ms，一次 commit 要好幾 ms；沒有斷電保護的消費級 SSD 必須真的寫 NAND，約 0.5-5 ms；有斷電保護電容的企業級 SSD 可以直接從自己的 DRAM 回應 flush，約 10-50 us。資料庫靠 write-ahead log 加 group commit 達到每秒上千筆：一次 log fsync 讓很多筆交易同時持久化。"
      ],
      "key": [
       "fsync cost is the device cache flush to stable media, ranging from ms on HDD/consumer SSD to tens of us on PLP SSDs.",
       "fsync 的成本在於把裝置快取 flush 到穩定媒體，從硬碟、消費級 SSD 的 ms 到 PLP SSD 的幾十 us。"
      ],
      "trap": [
       "Saying fsync is slow because it copies data to disk misses that the device cache flush and its round trip dominate.",
       "說 fsync 慢是因為要把資料複製到硬碟，沒抓到真正主導的是裝置快取 flush 和來回等待。"
      ]
     },
     {
      "q": [
       "Why does a write-ahead log help? You still have to write the data pages eventually.",
       "為什麼 write-ahead log 有幫助？資料頁最後還是要寫啊。"
      ],
      "a": [
       "A commit only needs the log record durable; the data pages are written lazily during checkpoints, and after a crash the log is replayed. That turns many random in-place page writes and fsyncs across many files into sequential appends to one file with one fsync per commit batch. Databases also preallocate log segments and use fdatasync or O_DSYNC, so the file size does not change and no inode or journal update is needed, leaving one data write plus one flush per commit. Checkpoint writes are then spread out and coalesced, since a hot page modified 1000 times is written once.",
       "Commit 只需要 log 紀錄持久化；資料頁在 checkpoint 時才慢慢寫，crash 後再重播 log。這樣就把一堆散在多個檔案的隨機原地寫入和 fsync，變成對單一檔案的循序 append，每批 commit 一次 fsync。資料庫還會預先配置 log segment，並用 fdatasync 或 O_DSYNC，讓檔案大小不變、不需要更新 inode 或檔案系統 journal，每次 commit 只剩一次資料寫入加一次 flush。之後 checkpoint 的寫入可以分散、合併，一個被改了 1000 次的熱門頁只需要寫一次。"
      ],
      "key": [
       "WAL converts random multi-file writes into one sequential append with one flush; preallocation plus fdatasync avoids metadata writes.",
       "WAL 把多檔案的隨機寫入變成單一循序 append 加一次 flush；預先配置加 fdatasync 避免 metadata 寫入。"
      ],
      "trap": [
       "Claiming WAL reduces total bytes written is often wrong; it adds bytes but makes them sequential and batchable.",
       "說 WAL 減少寫入總量常常是錯的，它其實多寫了，但讓寫入變成循序且可以批次。"
      ]
     },
     {
      "q": [
       "Then what if we just turn fsync off, or disable the drive's write cache?",
       "那如果直接把 fsync 關掉，或關掉硬碟的寫入快取呢？"
      ],
      "a": [
       "Relaxing commit durability, such as PostgreSQL synchronous_commit=off or InnoDB innodb_flush_log_at_trx_commit=2, acknowledges commits before the flush, so a power loss can lose roughly the last second of commits but the database stays consistent because WAL ordering is preserved. Turning fsync off entirely (PostgreSQL fsync=off) is different and dangerous: writes can reach disk out of order, so a crash can corrupt the database, not just lose recent commits. Disabling the drive's write cache makes every write wait for media, usually slower than flushing in batches. FUA gives per-write durability without flushing the whole cache, which is efficient where drives implement it well. The worst case is a drive that acknowledges FLUSH without persisting, which silently breaks every guarantee above it.",
       "放寬 commit 的持久性，例如 PostgreSQL 的 synchronous_commit=off 或 InnoDB 的 innodb_flush_log_at_trx_commit=2，會在 flush 前就回覆 commit，斷電可能遺失大約最後一秒的 commit，但因為 WAL 順序還在，資料庫保持一致。完全關掉 fsync（PostgreSQL 的 fsync=off）就是另一回事，非常危險：寫入可能不按順序落盤，crash 後可能整個資料庫毀損，不只是遺失最近的 commit。關掉硬碟寫入快取會讓每次寫入都等媒體，通常比批次 flush 更慢。FUA 可以讓單次寫入持久化而不 flush 整個快取，在實作得好的硬碟上很有效率。最糟的是硬碟收到 FLUSH 就回成功、其實沒寫進去，這會無聲地打破上面所有的保證。"
      ],
      "key": [
       "Distinguishes losing recent commits (async commit) from corruption (fsync off), and names drives that lie about flush.",
       "區分遺失最近 commit（async commit）和資料毀損（fsync off），並點出謊報 flush 的硬碟。"
      ],
      "trap": [
       "Treating synchronous_commit=off and fsync=off as the same risk shows no understanding of write ordering.",
       "把 synchronous_commit=off 和 fsync=off 當成一樣的風險，表示不懂寫入順序的重要。"
      ]
     },
     {
      "q": [
       "Put a number on it. With a 1 ms flush, how does group commit get you past 1000 commits per second?",
       "給個數字。Flush 一次 1 ms，group commit 怎麼讓你超過每秒 1000 筆？"
      ],
      "a": [
       "Serially, one flush per commit gives 1 / 1 ms = 1000 commits per second per log. With group commit, transactions that arrive while one flush is in progress queue up and share the next one: at 50,000 transactions per second arriving, each 1 ms window collects about 50. The batch is 50 x 500 B = 25 KB of log, which takes 25 KB / 1 GB/s = 25 us to write plus the 1 ms flush, so throughput is about 50,000 per second with commit latency of roughly 1-2 ms (wait for the current flush, then your own). By Little's law you need throughput x latency = 50,000 x 2 ms = 100 transactions in flight to sustain it. On a PLP NVMe drive with a 30 us flush, even serial commits reach about 1 / 30 us = 33,000 per second.",
       "如果每次 commit 各自 flush，就是 1 / 1 ms = 每個 log 每秒 1000 筆。用 group commit，在一次 flush 進行中到達的交易會排隊、共用下一次 flush：每秒到達 50,000 筆時，每個 1 ms 的窗口約收集 50 筆。一批是 50 x 500 B = 25 KB 的 log，以 1 GB/s 寫入要 25 KB / 1 GB/s = 25 us，再加 1 ms 的 flush，所以吞吐量約每秒 50,000 筆，commit 延遲約 1-2 ms（等目前這次 flush 做完，再等自己那次）。根據 Little's law，要撐住這個吞吐，需要吞吐 x 延遲 = 50,000 x 2 ms = 100 筆交易同時在途。在 flush 只要 30 us 的 PLP NVMe 上，就算逐筆 commit 也有約 1 / 30 us = 每秒 33,000 筆。"
      ],
      "key": [
       "Batching turns 1000/s into 50,000/s at 1-2 ms latency, and Little's law gives the required concurrency of about 100.",
       "批次讓 1000/s 變成 50,000/s、延遲 1-2 ms，並用 Little's law 算出需要約 100 筆同時在途。"
      ],
      "trap": [
       "Expecting group commit to help a single-threaded client ignores that batching needs concurrent transactions in flight.",
       "以為 group commit 對單執行緒的 client 也有用，忽略了批次需要多筆交易同時在途。"
      ]
     },
     {
      "q": [
       "Where do durability guarantees break in practice, and how would you design for it at the system level?",
       "實務上持久化保證會在哪裡失效？系統層級你會怎麼設計？"
      ],
      "a": [
       "Error semantics: the 2018 PostgreSQL fsyncgate showed that on Linux, after a writeback error, dirty pages could be marked clean and the error reported only once, so retrying fsync returned success while data was lost; the fix was to treat fsync failure as fatal and recover from the WAL. Directory entries need their own fsync after create or rename, and atomic replace requires write temp, fsync, rename, fsync directory. Batching adds latency at low load, so commit_delay-style knobs must be tuned, and SSD garbage collection can make a flush take tens of milliseconds at the tail. At the system level durability is a spectrum: local flush, battery- or capacitor-backed caches, or replicating the log to a quorum of machines in different failure domains before acknowledging (Paxos or Raft style), which can be faster than a local consumer-SSD flush. Choose per workload and test it with power-cut and fault-injection tests rather than trusting the stack.",
       "錯誤語意：2018 年 PostgreSQL 的 fsyncgate 顯示，在 Linux 上發生 writeback 錯誤後，dirty page 可能被標成 clean、錯誤只回報一次，所以重試 fsync 會回成功、資料卻已經遺失；修法是把 fsync 失敗視為致命錯誤，從 WAL 復原。目錄項目在 create 或 rename 後要另外 fsync，原子替換要照「寫暫存檔、fsync、rename、fsync 目錄」的順序。批次在低負載時會增加延遲，所以 commit_delay 這類參數要調；SSD 的 garbage collection 也可能讓 flush 尾端延遲到幾十 ms。系統層級來看，持久化是一個光譜：本地 flush、電池或電容保護的快取，或在回覆前把 log 複製到位於不同故障域的多數機器（Paxos、Raft 那種），這甚至可能比消費級 SSD 的本地 flush 還快。依負載選擇，並用斷電和 fault injection 測試驗證，而不是相信整個堆疊都沒問題。"
      ],
      "key": [
       "Knows fsyncgate, directory fsync, and that quorum replication is an alternative durability tier, validated with power-cut tests.",
       "知道 fsyncgate、目錄 fsync，以及多數複製是另一層持久化選擇，並用斷電測試驗證。"
      ],
      "trap": [
       "Assuming fsync returning success always means the data is safe ignores error-reporting semantics and drives that lie.",
       "以為 fsync 回成功就代表資料一定安全，忽略了錯誤回報語意和會謊報的硬碟。"
      ]
     }
    ]
   },
   {
    "id": "cowos",
    "px": "gpu",
    "part": "interposer",
    "title": [
     "Why do big AI GPUs need CoWoS, a silicon interposer, instead of a normal package substrate?",
     "為什麼大型 AI GPU 一定要用 CoWoS 這種矽中介層，不能用一般的封裝載板？"
    ],
    "why": [
     "It tests whether you can tie wiring density, reticle limits and yield together, and whether you understand why advanced packaging became the supply bottleneck for AI.",
     "看你能不能把佈線密度、光罩尺寸上限和良率串在一起，並理解為什麼先進封裝會變成 AI 的供貨瓶頸。"
    ],
    "wrap": [
     "Big AI GPUs need CoWoS because HBM and multi-die compute need thousands of short, fine wires: eight 1024-bit stacks at about 40 to 55 µm bump pitch only fan out on silicon with sub-micron lines, not on a 10 µm organic substrate. The reticle limit of about 858 mm² caps a single die, so you split into known-good dies, which wins at wafer yield, but assembly yield compounds, roughly 0.99^10 ≈ 90 percent. Full silicon interposers get costly past about 3 reticles, so the industry uses silicon bridges in RDL, then panels, glass and 3D hybrid bonding. Packaging is now part of system architecture.",
     "大型 AI GPU 需要 CoWoS，是因為 HBM 和多晶粒運算需要上千條短而細的連線：8 個 1024-bit stack、40 到 55 µm 的 bump pitch，只有次微米線寬的矽拉得出來，10 µm 等級的有機載板做不到。光罩上限約 858 mm² 卡住單顆晶粒大小，所以拆成 known-good die，晶圓良率大勝，但組裝良率會連乘，約 0.99^10 ≈ 90%。整片矽中介層超過約 3 倍光罩就很貴，所以業界改用 RDL 加矽橋，再往面板級、玻璃基板和 3D hybrid bonding 走。封裝現在已經是系統架構的一部分。"
    ],
    "layers": [
     {
      "q": [
       "Why do big AI GPUs need CoWoS, a silicon interposer, instead of a normal package substrate?",
       "為什麼大型 AI GPU 一定要用 CoWoS 這種矽中介層，不能用一般的封裝載板？"
      ],
      "a": [
       "Because HBM and multi-die compute need thousands of very short, very fine wires between dies. Each HBM3E stack has a 1024-bit data interface plus command and power, so eight stacks mean more than 8000 data signals at microbump pitches around 40 to 55 µm. A silicon interposer can route lines and spaces below 1 µm on several metal layers, while an organic substrate is around 8 to 10 µm or coarser, so only silicon, or silicon bridges, can fan out that many wires in a few millimeters.",
       "因為 HBM 和多顆運算晶粒之間需要上千條又短又細的連線。每個 HBM3E stack 光資料就是 1024 bit，再加上指令和電源；8 個 stack 就是 8000 多條資料線，microbump pitch 大約 40 到 55 µm。矽中介層可以在好幾層金屬上做到 1 µm 以下的線寬線距，一般有機載板大約 8 到 10 µm 以上，所以只有矽（或矽橋接）能在幾毫米內把這麼多線拉出去。"
      ],
      "key": [
       "The driver is die-to-die wire density for HBM and chiplets, not just size.",
       "關鍵是 HBM 和 chiplet 之間的佈線密度，不只是尺寸大。"
      ],
      "trap": [
       "Saying CoWoS is just a bigger or better package without mentioning wire count and line pitch.",
       "只說 CoWoS 是「比較大、比較高級的封裝」，沒講線數和線寬，會被扣分。"
      ]
     },
     {
      "q": [
       "Why not just build one giant die with everything on it and skip the interposer?",
       "那為什麼不乾脆做一顆超大晶片，把東西全放進去，就不用中介層了？"
      ],
      "a": [
       "Two walls stop you. First, the lithography reticle limit is about 26 × 33 mm, roughly 858 mm², and leading GPU dies are already near 800 mm², so you cannot print a bigger monolithic die in one exposure. Second, HBM is DRAM built on a different process and stacked with TSVs, so it cannot be integrated on a logic die anyway. The interposer lets you place two reticle-size compute dies plus eight or more HBM stacks side by side and make them behave almost like one chip.",
       "有兩道牆擋著。第一，微影的光罩上限大約 26 × 33 mm，約 858 mm²，頂級 GPU 晶粒已經接近 800 mm²，一次曝光印不出更大的單一晶片。第二，HBM 是 DRAM 製程、用 TSV 堆疊出來的，本來就不可能整合到邏輯晶片上。中介層讓你把兩顆光罩極限大小的運算晶粒加上 8 個以上的 HBM stack 並排放，讓它們表現得幾乎像同一顆晶片。"
      ],
      "key": [
       "Name the reticle limit with a number and note that DRAM cannot be merged onto logic.",
       "講出光罩上限的數字，並指出 DRAM 不能跟邏輯做在一起。"
      ],
      "trap": [
       "Assuming die size is only a cost question and forgetting there is a hard lithography ceiling.",
       "以為晶片大小只是成本問題，忘了微影有硬性的上限。"
      ]
     },
     {
      "q": [
       "Give me a yield argument with numbers. Isn't the interposer just a passive chip, so yield is easy?",
       "用數字講良率。中介層不就是被動晶片嗎？良率應該很簡單吧？"
      ],
      "a": [
       "Partly wrong: the interposer itself is passive and yields well, but package yield is the product of everything on it. With an illustrative defect density of 0.1 per cm², a single 8 cm² die yields about e^-0.8 ≈ 45 percent, while two 4 cm² dies each yield about e^-0.4 ≈ 67 percent and you only assemble known-good dies, so good silicon per wafer is far higher. But once assembled, if each of 8 HBM stacks and each bonding step is 99 percent, the package is about 0.99^10 ≈ 90 percent, and a failure scraps several thousand dollars of good silicon. Also, a package with two big dies and eight stacks needs roughly 2500 mm² or more, about 3 times the reticle, so the interposer must be stitched across exposures or replaced by bridges.",
       "這個前提只對一半：中介層本身是被動的、良率不錯，但整個封裝的良率是上面所有東西相乘。用示意的缺陷密度 0.1/cm²，一顆 8 cm² 的大晶片良率約 e^-0.8 ≈ 45%；拆成兩顆 4 cm² 各約 e^-0.4 ≈ 67%，而且只拿 known-good die 去組裝，每片晶圓的好晶片多很多。但一旦組裝，假設 8 個 HBM 和每道接合各 99%，整個封裝約 0.99^10 ≈ 90%，壞一顆就連帶報廢好幾千美元的好晶片。另外，兩顆大晶粒加 8 個 stack 大約需要 2500 mm² 以上，約光罩的 3 倍，中介層必須跨光罩拼接（stitching）或改用矽橋。"
      ],
      "key": [
       "Split-die yield wins at wafer level, but assembly yield compounds and makes each package loss expensive.",
       "拆晶粒在晶圓端良率大勝，但組裝良率會連乘，每壞一顆封裝都很貴。"
      ],
      "trap": [
       "Treating yield as one number and ignoring known-good-die testing and compounded assembly loss.",
       "把良率當成一個數字，忽略 known-good-die 測試和組裝良率的連乘效應。"
      ]
     },
     {
      "q": [
       "So what are the limits and alternatives? Why not use organic or RDL interposers everywhere?",
       "那極限和替代方案是什麼？為什麼不全部改用有機或 RDL 中介層？"
      ],
      "a": [
       "Full silicon interposers (CoWoS-S style) get expensive and fragile beyond about 3 reticles: warpage from CTE mismatch with the substrate, stitching complexity and few interposers per 300 mm wafer. RDL or organic interposers (CoWoS-R style) are cheaper and more compliant but stop around 2 µm line and space, which is not dense enough for the HBM PHY region. So the industry compromise is local silicon bridges embedded in an RDL interposer (CoWoS-L, or Intel EMIB on a substrate): fine silicon only where dies meet, cheap coarse routing elsewhere, enabling packages around 4 to 5 reticles or larger. The trade-off is more process steps, bridge alignment, and thermal and mechanical reliability over a very large body.",
       "整片矽中介層（CoWoS-S 這類）超過約 3 倍光罩就很貴又脆弱：跟載板的 CTE 不匹配造成翹曲、跨光罩拼接很複雜、一片 300 mm 晶圓只切得出幾片。RDL 或有機中介層（CoWoS-R 這類）比較便宜、比較有彈性，但線寬線距大約停在 2 µm，對 HBM PHY 區域密度不夠。所以業界的折衷是在 RDL 中介層裡嵌局部矽橋（CoWoS-L，或 Intel 在載板上的 EMIB）：只有晶粒交界處用細的矽，其他地方用便宜的粗線路，可以做到約 4 到 5 倍光罩甚至更大。代價是製程步驟更多、矽橋對位，以及超大封裝本體的熱與機械可靠度。"
      ],
      "key": [
       "Put silicon density only where it is needed: bridges are the scalable compromise.",
       "只在需要的地方用矽的密度：矽橋是可擴展的折衷。"
      ],
      "trap": [
       "Claiming organic interposers can simply replace silicon without addressing line pitch at the HBM interface.",
       "說有機中介層可以直接取代矽，卻沒處理 HBM 介面的線距問題。"
      ]
     },
     {
      "q": [
       "As the architect, where is advanced packaging going over the next few generations?",
       "如果你是架構師，接下來幾代先進封裝會往哪走？"
      ],
      "a": [
       "Packages keep growing because compute and HBM count keep growing, so the wafer itself becomes the limit: a round 300 mm wafer wastes edge area on 80 to 100 mm square packages, which pushes panel-level packaging and glass core substrates for flatness and larger formats. At the same time, 3D stacking with hybrid bonding (SoIC style) moves some die-to-die traffic vertically, and HBM4 puts a logic base die under the stack. Co-packaged optics will also land on the same substrate. As an architect I would partition around known-good chiplets with a standard die-to-die interface such as UCIe, budget packaging capacity and assembly yield as first-class constraints, and co-design power delivery and cooling for a 2 to 3 kW package.",
       "因為運算晶粒和 HBM 數量一直增加，封裝會越做越大，晶圓本身就變成限制：圓的 300 mm 晶圓做 80 到 100 mm 見方的封裝，邊緣浪費很多，所以會推向面板級封裝（panel-level）和玻璃基板，追求平整度和更大尺寸。同時，用 hybrid bonding 的 3D 堆疊（SoIC 這類）會把部分晶粒間的流量改成垂直走，HBM4 也在 stack 底下放邏輯 base die。共封裝光學（CPO）也會上到同一塊載板。如果我是架構師，會以 known-good chiplet 為單位切分，用 UCIe 這類標準 die-to-die 介面，把封裝產能和組裝良率當成一級限制條件，並為 2 到 3 kW 的封裝一起設計供電和散熱。"
      ],
      "key": [
       "Packaging is now a system architecture decision: chiplet partitioning, capacity, yield, power and cooling together.",
       "封裝已經是系統架構決策：chiplet 切分、產能、良率、供電和散熱要一起考慮。"
      ],
      "trap": [
       "Saying Moore's law will solve it with a smaller node ignores that the reticle limit does not shrink with the node.",
       "說「製程微縮就好了」，忽略了光罩上限不會隨製程縮小。"
      ]
     }
    ]
   },
   {
    "id": "hybrid-bond",
    "px": "gpu",
    "part": "bumps",
    "title": [
     "What is the difference between microbumps and hybrid bonding, and why does the industry want hybrid bonding?",
     "microbump 和 hybrid bonding 差在哪？為什麼業界想改用 hybrid bonding？"
    ],
    "why": [
     "It checks whether you understand interconnect density as a pitch-squared problem and how it drives HBM stack height, bandwidth and 3D integration.",
     "看你懂不懂互連密度是 pitch 平方的問題，以及它怎麼影響 HBM 堆疊高度、頻寬和 3D 整合。"
    ],
    "wrap": [
     "Microbumps are solder-capped pillars at about 25 to 55 µm pitch with underfill; hybrid bonding joins copper and dielectric directly at under 10 µm, and density scales as 1/pitch², so 36 to 9 µm is 16 times more. Solder stops scaling around 10 to 20 µm. For a 16-high HBM, 16 × 45 µm already uses the 720 µm budget, while bumpless stacking at 480 µm fits and cuts thermal resistance. The cost is particles, CMP flatness, sub-micron alignment and no rework, so I use it for cache-on-logic and tall HBM and keep 2.5D bridges for large tiles.",
     "Microbump 是頂端有銲錫的銅柱，pitch 約 25 到 55 µm、要填 underfill；hybrid bonding 在 10 µm 以下直接接合銅和介電層，密度隨 1/pitch² 增加，36 縮到 9 µm 就是 16 倍。銲錫大約在 10 到 20 µm 就縮不下去。16 層 HBM 用 bump 是 16 × 45 µm，已經吃光 720 µm 的預算；無凸塊堆疊約 480 µm 塞得下，熱阻也更低。代價是微粒、CMP 平坦度、次微米對位和不能重工，所以我會用在快取疊邏輯和高層數 HBM，大型運算晶粒之間仍用 2.5D 矽橋。"
    ],
    "layers": [
     {
      "q": [
       "What is the difference between microbumps and hybrid bonding, and why does the industry want hybrid bonding?",
       "microbump 和 hybrid bonding 差在哪？為什麼業界想改用 hybrid bonding？"
      ],
      "a": [
       "Microbumps are tiny solder-capped copper pillars, typically about 25 to 55 µm pitch, joined by thermocompression or reflow with underfill between dies. Hybrid bonding has no solder at all: polished copper pads and the surrounding dielectric are bonded directly, first the oxide at room temperature, then copper-to-copper with an anneal, at pitches under 10 µm and down to a few µm. Density scales with one over pitch squared, so going from 36 µm to 9 µm is 16 times more connections per mm², with lower parasitics and energy per bit.",
       "Microbump 是很小、頂端有銲錫的銅柱，pitch 一般約 25 到 55 µm，用熱壓或回焊接合，晶粒之間再填 underfill。Hybrid bonding 完全沒有銲錫：把拋光過的銅墊和周圍介電層直接接合，先在室溫接合氧化層，再退火讓銅對銅結合，pitch 可以在 10 µm 以下、甚至幾 µm。密度跟 pitch 平方成反比，從 36 µm 縮到 9 µm，每 mm² 的連線數就是 16 倍，寄生更小、每 bit 能耗也更低。"
      ],
      "key": [
       "Hybrid bonding is bumpless direct Cu-dielectric bonding; density goes as 1/pitch².",
       "Hybrid bonding 是無凸塊、銅和介電層直接接合；密度隨 1/pitch² 增加。"
      ],
      "trap": [
       "Describing hybrid bonding as just smaller bumps misses that the solder and underfill are gone entirely.",
       "把 hybrid bonding 講成「比較小的 bump」，沒抓到銲錫和 underfill 整個不見了。"
      ]
     },
     {
      "q": [
       "Why not just keep shrinking microbumps? That is cheaper and the process is mature.",
       "為什麼不繼續把 microbump 縮小就好？比較便宜，製程也成熟。"
      ],
      "a": [
       "Solder stops scaling around 10 to 20 µm pitch. The solder volume becomes so small that intermetallic compounds consume most of it, bridging between neighbors rises, electromigration worsens at high current density, and underfill can no longer flow cleanly into gaps of a few microns. Coplanarity across a large die also has to be held to a fraction of the bump height. So microbumps will keep improving incrementally, but the order-of-magnitude jump needs a different mechanism.",
       "銲錫大概在 10 到 20 µm pitch 就縮不下去了。銲錫量小到大部分被介金屬化合物吃掉，鄰近凸塊容易橋接，高電流密度下電遷移更嚴重，underfill 也很難順利流進幾微米的縫隙。大晶粒上的共平面度也要控制在凸塊高度的一小部分。所以 microbump 還會小幅進步，但要有數量級的跳躍，就得換一種機制。"
      ],
      "key": [
       "Name the physical reasons solder stops scaling, not just cost.",
       "要講出銲錫縮不下去的物理原因，不只是成本。"
      ],
      "trap": [
       "Assuming any interconnect can shrink indefinitely like transistors did.",
       "以為任何互連都能像電晶體一樣無限縮小。"
      ]
     },
     {
      "q": [
       "Put numbers on HBM: how does bonding choice affect a 16-high stack?",
       "用 HBM 算給我看：接合方式對 16 層堆疊有什麼影響？"
      ],
      "a": [
       "The JEDEC package height for HBM3 and HBM3E is about 720 µm, relaxed to about 775 µm for HBM4. Illustratively, 16 core dies at 30 µm each plus a 15 µm bump-and-underfill gap per layer is 16 × 45 = 720 µm before the base die and mold, which does not fit. With hybrid bonding the gap is essentially zero, so 16 × 30 = 480 µm leaves room for the base die and lets dies stay a bit thicker for handling and heat spreading. The bond layers also matter thermally: removing 16 underfill layers, each a poor conductor, lowers the vertical thermal resistance from the hot base die to the top of the stack.",
       "HBM3 和 HBM3E 的 JEDEC 封裝高度約 720 µm，HBM4 放寬到約 775 µm。舉例來說，16 層 core die 每層 30 µm，加上每層 15 µm 的 bump 和 underfill 間隙，就是 16 × 45 = 720 µm，還沒算 base die 和封膠就塞不下。用 hybrid bonding 間隙幾乎是零，16 × 30 = 480 µm，留得下 base die 的空間，晶粒也可以稍微厚一點，好處理也比較好散熱。接合層對散熱也很重要：拿掉 16 層導熱很差的 underfill，從高溫 base die 到堆疊頂端的垂直熱阻就降下來。"
      ],
      "key": [
       "Do the height arithmetic against the JEDEC limit and connect bond layers to thermal resistance.",
       "對照 JEDEC 高度上限算出堆疊高度，並把接合層連結到熱阻。"
      ],
      "trap": [
       "Talking only about bandwidth and forgetting the stack-height and thermal budget that actually forces the change.",
       "只講頻寬，忘了真正逼業界換技術的是堆疊高度和散熱預算。"
      ]
     },
     {
      "q": [
       "What breaks? Why isn't every product hybrid bonded already?",
       "那會出什麼問題？為什麼現在不是每個產品都用 hybrid bonding？"
      ],
      "a": [
       "It is unforgiving. A single particle around 1 µm can leave an unbonded void many times its size, so it needs front-end-class cleanrooms and CMP with nanometer-level copper dishing control. Die-to-wafer placement must align to well under 1 µm, and throughput is far lower than mass reflow. There is no rework: a bad die bonded into a stack scraps the stack, and without bumps, probing for known-good dies is harder. Stacking logic on logic also concentrates heat, so the top die can become a thermal choke. Cost per bonded mm² is high, so it is used where density pays, such as cache-on-compute or tall HBM, not for coarse I/O.",
       "它非常不容錯。一顆約 1 µm 的微粒就能造成好幾倍大的未接合空洞，所以需要前段等級的無塵室，以及能把銅凹陷控制在奈米等級的 CMP。Die-to-wafer 的對位要遠小於 1 µm，產能遠低於大量回焊。而且不能重工：堆疊裡接到一顆壞晶粒，整疊報廢；沒有 bump 也讓 known-good die 的探針測試更困難。邏輯疊邏輯還會把熱集中起來，上層晶粒可能變成散熱瓶頸。每 mm² 接合成本很高，所以只用在密度划算的地方，像快取疊在運算上或高層數 HBM，不會用在粗的 I/O。"
      ],
      "key": [
       "Cleanliness, flatness, alignment, no rework and KGD testing are the real costs.",
       "潔淨度、平坦度、對位、不能重工和 KGD 測試才是真正的成本。"
      ],
      "trap": [
       "Saying it is just expensive without naming the specific yield mechanisms.",
       "只說「很貴」，講不出具體是哪些良率機制。"
      ]
     },
     {
      "q": [
       "As the architect, how would you use 3D stacking in the next AI accelerator?",
       "如果你是架構師，下一代 AI 加速器你會怎麼用 3D 堆疊？"
      ],
      "a": [
       "I would use hybrid bonding where bandwidth density and energy per bit dominate: SRAM or cache dies stacked on compute, and the HBM stack itself as it moves to 16 high and beyond, with a custom logic base die that can host some memory-side functions. I would keep 2.5D interposer or bridge links for die-to-die between large compute tiles, and keep the hottest logic nearest the cold plate rather than buried under other dies. The direction is from pitches near 9 µm toward a few µm, wafer-on-wafer for memory, and thermal design that treats every bond layer as part of the heat path.",
       "我會把 hybrid bonding 用在頻寬密度和每 bit 能耗最關鍵的地方：SRAM 或快取疊在運算晶粒上，以及往 16 層以上走的 HBM 本身，搭配可以放部分記憶體端功能的客製邏輯 base die。大型運算晶粒之間的連線還是用 2.5D 中介層或矽橋，最熱的邏輯要放在最靠近 cold plate 的位置，不要被壓在其他晶粒下面。方向是 pitch 從約 9 µm 往幾 µm 走、記憶體用 wafer-on-wafer，並且把每一層接合都當成散熱路徑的一部分來設計。"
      ],
      "key": [
       "Pick hybrid bonding by bandwidth density and thermals, and mix 2.5D and 3D deliberately.",
       "依頻寬密度和散熱決定哪裡用 hybrid bonding，刻意混用 2.5D 和 3D。"
      ],
      "trap": [
       "Proposing to stack everything in 3D without addressing where the heat goes.",
       "提議全部都 3D 堆疊，卻沒處理熱要往哪裡走。"
      ]
     }
    ]
   },
   {
    "id": "tim",
    "px": "gpu",
    "part": "tim",
    "title": [
     "Why does the thermal interface material matter so much on a 1000 W GPU? Isn't it just a thin layer of paste?",
     "1000 W 的 GPU 為什麼 TIM 這麼重要？不就是一層薄薄的散熱膏嗎？"
    ],
    "why": [
     "It checks whether you think in a series thermal-resistance budget and know which layer dominates at kilowatt power and high heat flux.",
     "看你會不會用串聯熱阻預算來思考，並知道在千瓦級功耗、高熱通量下是哪一層在主導。"
    ],
    "wrap": [
     "At 1000 W every 0.01 K/W is 10°C, and junction to coolant gets only about 0.06 K/W total. Flow only reduces convection, with cubic pump cost, while TIM and lid conduction stay. A 50 µm grease at k ≈ 5 is about 0.015 K/W or 15°C; liquid metal or solder is a few degrees. Liquid metal brings shorts and corrosion, and warpage causes pump-out you can see as rising ΔT over months. For 2 kW parts I remove layers, go lidless or solder TIM1, budget ΔT per interface and track it in the fleet.",
     "在 1000 W 下每 0.01 K/W 就是 10°C，而接面到冷卻液總共只有約 0.06 K/W。流量只能降對流熱阻，泵浦成本還是三次方，TIM 和 lid 的傳導熱阻不會變。50 µm、k ≈ 5 的散熱膏約 0.015 K/W，也就是 15°C；液態金屬或銲料只有幾度。液態金屬有短路和腐蝕問題，翹曲會造成 pump-out，幾個月內溫差慢慢變大就是徵兆。到 2 kW，我會減少層數、走 lidless 或銲料 TIM1，每個介面訂 ΔT 預算並在機群追蹤。"
    ],
    "layers": [
     {
      "q": [
       "Why does the thermal interface material matter so much on a 1000 W GPU? Isn't it just a thin layer of paste?",
       "1000 W 的 GPU 為什麼 TIM 這麼重要？不就是一層薄薄的散熱膏嗎？"
      ],
      "a": [
       "It is thin, but at 1000 W every 0.01 K/W in the stack costs 10°C, and the whole budget from junction to coolant is only a few hundredths of a kelvin per watt. Heat flux averages above 100 W/cm² with hotspots several times higher, and the TIM is the layer that fills microscopic gaps between rough, warped surfaces where air would otherwise be an insulator. A poor or degraded TIM can easily eat a third of the temperature budget, which forces throttling.",
       "它很薄，但在 1000 W 下，堆疊裡每 0.01 K/W 就是 10°C，而從接面到冷卻液的總預算只有百分之幾 K/W。平均熱通量超過 100 W/cm²，熱點還高好幾倍；TIM 的工作就是填滿粗糙、翹曲表面之間的微小縫隙，不然那裡就是空氣、等於隔熱層。TIM 不好或老化，很容易吃掉三分之一的溫度預算，結果就是降頻。"
      ],
      "key": [
       "Express it as K/W times watts: at 1 kW, hundredths of a K/W are tens of degrees.",
       "用 K/W 乘以瓦數來講：在 1 kW 下，百分之一 K/W 就是十幾度。"
      ],
      "trap": [
       "Saying a better paste gives a few degrees, as on a desktop CPU, without scaling to kilowatt power.",
       "用桌機 CPU 的經驗說「好一點的膏差幾度而已」，沒放大到千瓦級來看。"
      ]
     },
     {
      "q": [
       "Isn't the cold plate the real bottleneck? Just push more coolant flow.",
       "真正的瓶頸不是 cold plate 嗎？流量開大一點就好了吧？"
      ],
      "a": [
       "Flow helps only part of the stack. More flow lowers the convective resistance and the coolant temperature rise, but the conduction terms in series, die, TIM1, lid, TIM2 and cold plate base, do not change with flow. Cold plate convection is already around 0.02 K/W in a good design, and doubling flow might cut that by perhaps 20 to 30 percent while pump power rises roughly with the cube of flow. So past a point, reducing interface resistance is cheaper than pumping harder.",
       "流量只能改善其中一部分。流量加大會降低對流熱阻和冷卻液溫升，但串聯的傳導項，也就是晶片、TIM1、lid、TIM2 和 cold plate 底座，不會因為流量改變。好的 cold plate 對流熱阻大約已經在 0.02 K/W，流量加倍大概只降 20% 到 30%，但泵浦功率大約跟流量的三次方成正比。所以到某個程度後，降低介面熱阻比拚命加流量便宜。"
      ],
      "key": [
       "Separate convective from conductive resistances; flow only attacks the former, with cubic pump cost.",
       "把對流和傳導熱阻分開；流量只改善前者，而且泵浦成本是三次方。"
      ],
      "trap": [
       "Treating thermal performance as a single knob called flow rate.",
       "把散熱效能當成只有「流量」一個旋鈕。"
      ]
     },
     {
      "q": [
       "Give me the thermal budget with numbers.",
       "給我一份有數字的熱預算。"
      ],
      "a": [
       "Illustratively, with Tj max near 95°C and coolant inlet near 35°C you have about 60°C for 1000 W, so total junction-to-coolant resistance must be about 0.06 K/W. For a TIM over about 10 cm², R = t/(kA): a grease at k ≈ 5 W/mK and 50 µm bond line gives 50e-6 / (5 × 1e-3) = 0.01 K/W, plus contact resistance, so roughly 0.015 K/W or about 15°C. Liquid metal at k ≈ 20 to 40 W/mK and similar thickness is about 0.002 to 0.004 K/W, roughly 3°C. A solder or indium TIM1 is also a few °C. Saving about 10°C is either a lower leakage power, a higher clock, or a warmer coolant that improves facility efficiency.",
       "舉例：Tj 上限約 95°C、冷卻液入口約 35°C，1000 W 大約有 60°C 可用，所以接面到冷卻液的總熱阻要約 0.06 K/W。TIM 面積約 10 cm²，R = t/(kA)：k ≈ 5 W/mK 的散熱膏、50 µm 厚，就是 50e-6 / (5 × 1e-3) = 0.01 K/W，加上接觸熱阻約 0.015 K/W，也就是約 15°C。液態金屬 k ≈ 20 到 40 W/mK、厚度相近，約 0.002 到 0.004 K/W，大概 3°C。用銲料或銦做 TIM1 也只有幾度。省下約 10°C，可以換成更低的漏電功耗、更高的時脈，或用更溫的冷卻液提升機房效率。"
      ],
      "key": [
       "Show R = t/(kA), compare materials, and turn the saved degrees into a system benefit.",
       "寫出 R = t/(kA)、比較材料，再把省下的溫度換成系統效益。"
      ],
      "trap": [
       "Quoting a conductivity number from a datasheet without thickness, area or contact resistance.",
       "只引規格書上的導熱係數，沒算厚度、面積和接觸熱阻。"
      ]
     },
     {
      "q": [
       "Then why not use liquid metal everywhere? What are the failure modes?",
       "那為什麼不全部用液態金屬？會有哪些失效模式？"
      ],
      "a": [
       "Liquid metal is electrically conductive, so any migration onto nearby capacitors or pads is a short, and gallium attacks aluminum, so surfaces must be nickel-plated and the material contained with seals or dams. Over thermal cycling, large packages warp by tens of µm, which pumps grease or liquid metal out from the center, exactly where the hotspot is; you see this as junction-to-coolant delta creeping up over months. Other failures are voids and dry-out, uneven mounting pressure across a large lid, and tolerance stack between die, lid and cold plate. So TIM choice is a reliability decision as much as a thermal one, and it must be validated with power and temperature cycling.",
       "液態金屬會導電，只要流到旁邊的電容或焊墊就短路；鎵會腐蝕鋁，所以表面要鍍鎳，還要用密封或擋牆把它圍住。經過溫度循環，大封裝會翹曲幾十 µm，把散熱膏或液態金屬從中央擠出去（pump-out），偏偏中央就是熱點；表現出來就是接面對冷卻液的溫差在幾個月內慢慢變大。其他失效還有空洞和乾涸、大面積 lid 上的鎖附壓力不均，以及晶片、lid、cold plate 之間的公差累積。所以選 TIM 既是散熱決策也是可靠度決策，必須用功率循環和溫度循環驗證。"
      ],
      "key": [
       "Name pump-out from warpage, conductivity/corrosion of liquid metal, and the telemetry signature.",
       "講出翹曲造成的 pump-out、液態金屬的導電與腐蝕問題，以及從遙測看得到的徵兆。"
      ],
      "trap": [
       "Choosing the highest-conductivity material without considering reliability, shorts or rework.",
       "只挑導熱係數最高的材料，沒考慮可靠度、短路或重工。"
      ]
     },
     {
      "q": [
       "As the architect for a 1.5 to 2 kW part, what would you change in the thermal stack?",
       "如果你負責 1.5 到 2 kW 的產品，熱堆疊你會怎麼改？"
      ],
      "a": [
       "I would remove layers: go lidless or use a solder TIM1 so the cold plate sits as close to silicon as possible, and use a robust, contained TIM2 with a pre-applied pad or phase-change material for serviceability. Next is better cold plates, microchannel or jet impingement aimed at known hotspots, and eventually two-phase cooling or channels etched into the lid or silicon. I would set an explicit ΔT budget per interface, design mounting for uniform pressure despite warpage, and monitor per-GPU junction-to-coolant delta in the fleet to catch TIM degradation before it causes throttling.",
       "我會先減少層數：走 lidless 或用銲料 TIM1，讓 cold plate 盡量貼近矽；TIM2 用可靠、有圍封的材料，或預貼的導熱墊、相變材料，方便維修。接著是更好的 cold plate，例如對準已知熱點的微流道或噴射衝擊，再往兩相冷卻、在 lid 或矽裡直接蝕刻流道發展。我會為每個介面訂明確的 ΔT 預算、設計能在翹曲下維持均勻壓力的鎖附方式，並在機群裡監控每顆 GPU 的接面對冷卻液溫差，在 TIM 劣化造成降頻之前就抓出來。"
      ],
      "key": [
       "Fewer layers, per-interface budgets and fleet telemetry for degradation.",
       "減少層數、每個介面都有預算，並用機群遙測追蹤劣化。"
      ],
      "trap": [
       "Answering only bigger cold plates or more flow, which does not touch the interface resistance.",
       "只回答「更大的 cold plate、更大流量」，完全沒碰到介面熱阻。"
      ]
     }
    ]
   },
   {
    "id": "ibc",
    "px": "tray",
    "part": "ibc",
    "title": [
     "Why does a server tray convert 54 V to 12 V with an intermediate bus converter before the GPU regulators?",
     "為什麼伺服器 tray 要先用 IBC 把 54 V 轉成 12 V，再給 GPU 的穩壓器？"
    ],
    "why": [
     "It checks whether you understand distribution current versus conversion ratio, and the efficiency trade-off between fixed-ratio and regulated converters.",
     "看你懂不懂配電電流和轉換比之間的取捨，以及固定比例和穩壓型轉換器的效率權衡。"
    ],
    "wrap": [
     "The rack runs 54 V so a 6 kW tray draws about 111 A instead of 500 A, cutting I²R from about 125 W to 6 W through 0.5 mΩ. A 60:1 single buck is inefficient, so a fixed-ratio IBC at about 98 percent steps to 12 V and the POL regulates; fixed ratio beats a regulated IBC by about 1.8 points, roughly 110 W per tray and 2 kW per rack. The price is no inherent current limit and pass-through transients, so hot-swap and POL input range must be co-designed. The trend is 48 V to 6 V or vertical delivery, and 800 V DC as racks approach a megawatt.",
     "機櫃用 54 V，6 kW 的 tray 電流約 111 A 而不是 500 A，經過 0.5 mΩ 的 I²R 從約 125 W 降到 6 W。單級 buck 降 60:1 效率差，所以先用約 98% 的固定比例 IBC 降到 12 V，再由 POL 穩壓；固定比例比穩壓型 IBC 高約 1.8 個百分點，每個 tray 約 110 W、每櫃約 2 kW。代價是本身沒有限流、暫態會直通，所以 hot-swap 和 POL 輸入範圍要一起設計。趨勢是 48 V 轉 6 V 或垂直供電，機櫃接近百萬瓦時改用 800 V DC。"
    ],
    "layers": [
     {
      "q": [
       "Why does a server tray convert 54 V to 12 V with an intermediate bus converter before the GPU regulators?",
       "為什麼伺服器 tray 要先用 IBC 把 54 V 轉成 12 V，再給 GPU 的穩壓器？"
      ],
      "a": [
       "The rack busbar runs at about 48 to 54 V to keep current low, but the GPU core needs about 0.8 V, and a 60:1 step in one buck converter is inefficient. The IBC does a cheap, very efficient first step to about 12 V near the loads, and then multiphase POL regulators around each GPU do the precise, fast regulation. It splits the problem into a high-efficiency ratio stage and a fast regulation stage.",
       "機櫃 busbar 用約 48 到 54 V 是為了壓低電流，但 GPU 核心只要約 0.8 V，用一顆 buck 一次降 60:1 效率很差。IBC 在負載附近先做一級便宜又高效率的降壓到約 12 V，再由每顆 GPU 旁邊的多相 POL 穩壓器做精準、快速的調壓。等於把問題拆成高效率的轉換比級和快速的穩壓級。"
      ],
      "key": [
       "Split ratio and regulation: high voltage for distribution, IBC for ratio, POL for regulation.",
       "把轉換比和穩壓分開：高壓負責配電，IBC 負責轉換比，POL 負責穩壓。"
      ],
      "trap": [
       "Saying 12 V is just the legacy standard, without explaining the duty-cycle and efficiency reason.",
       "只說「12 V 是傳統標準」，沒解釋 duty cycle 和效率的理由。"
      ]
     },
     {
      "q": [
       "Why not regulate in the IBC too? Isn't a regulated 12 V output better than a fixed ratio?",
       "IBC 為什麼不一起穩壓？穩壓過的 12 V 不是比固定比例更好嗎？"
      ],
      "a": [
       "Not necessarily. A fixed-ratio converter, for example 4:1 or similar, runs as a resonant or switched-capacitor stage at near-zero switching loss and reaches about 97.5 to 98.5 percent with very high power density. A regulated IBC must vary its duty cycle, which costs about 1 to 3 points of efficiency and more board area. Because the downstream POL regulators accept a range such as 10 to 14 V and regulate tightly anyway, regulating twice is mostly wasted effort. The catch is that the intermediate bus now tracks the 54 V bus, so input transients pass straight through.",
       "不一定。固定比例轉換器，例如 4:1 之類，用諧振或交換電容方式工作，開關損耗接近零，效率約 97.5% 到 98.5%，功率密度也很高。穩壓型 IBC 必須調變 duty cycle，大約多損失 1 到 3 個百分點效率，也佔更多板面積。既然下游 POL 本來就接受例如 10 到 14 V 的範圍並精準穩壓，穩兩次大多是浪費。代價是中間匯流排會跟著 54 V 變化，輸入端的暫態會直接傳過去。"
      ],
      "key": [
       "Fixed ratio wins efficiency and density because the POL already regulates; the cost is pass-through of input variation.",
       "固定比例在效率和密度上勝出，因為 POL 本來就會穩壓；代價是輸入變動會傳到下游。"
      ],
      "trap": [
       "Assuming regulated is always better without counting the efficiency cost of regulating twice.",
       "以為穩壓一定比較好，沒算穩兩次的效率成本。"
      ]
     },
     {
      "q": [
       "Put numbers on it for a 6 kW tray.",
       "以一個 6 kW 的 tray 算給我看。"
      ],
      "a": [
       "At 54 V the tray draws 6000 / 54 ≈ 111 A; at 12 V it would be 500 A. Through 0.5 mΩ of connectors and copper that is 111² × 0.0005 ≈ 6 W versus 500² × 0.0005 = 125 W, which is why 12 V is kept only for the last few centimeters. Efficiency: fixed ratio 98 percent times POL 91 percent ≈ 89.2 percent, versus regulated 96 percent times 91 percent ≈ 87.4 percent, a 1.8 point difference, about 110 W per tray. With about 18 compute trays per rack that is around 2 kW per rack, before counting the cooling to remove it.",
       "54 V 時 tray 電流約 6000 / 54 ≈ 111 A；12 V 就是 500 A。經過 0.5 mΩ 的連接器和銅，損耗是 111² × 0.0005 ≈ 6 W 對 500² × 0.0005 = 125 W，所以 12 V 只用在最後幾公分。效率方面：固定比例 98% 乘 POL 91% ≈ 89.2%，穩壓型 96% 乘 91% ≈ 87.4%，差 1.8 個百分點，每個 tray 約 110 W。一櫃約 18 個運算 tray，就是約 2 kW，還沒算帶走這些熱的散熱成本。"
      ],
      "key": [
       "Compute current and I²R at both voltages, multiply stage efficiencies and scale to the rack.",
       "兩個電壓下的電流和 I²R 都要算，效率逐級相乘，再放大到整櫃。"
      ],
      "trap": [
       "Giving a single efficiency figure without the distribution-loss comparison or rack scaling.",
       "只給一個效率數字，沒比較配電損耗，也沒放大到機櫃。"
      ]
     },
     {
      "q": [
       "What are the limits and failure modes of the fixed-ratio approach?",
       "固定比例做法的極限和失效模式是什麼？"
      ],
      "a": [
       "A fixed-ratio stage has no inherent current limiting, so inrush and hot-plug must be handled by a hot-swap controller or eFuse in front, and a short downstream is seen directly by the bus. Bus events, such as a PSU shelf failover sag or a load-step overshoot, appear at the intermediate rail scaled by the ratio, so the POL input range and the IBC ratio must be co-designed. Light-load efficiency of resonant stages can drop, and at full load the IBC is a dense heat source that needs airflow or a cold plate. Also, 54 V stays under the roughly 60 V SELV limit, which constrains how far the bus voltage can be raised for lower current.",
       "固定比例級本身沒有限流能力，所以湧浪電流和熱插拔必須由前面的 hot-swap 控制器或 eFuse 處理，下游短路會直接反映到匯流排上。匯流排事件，例如 PSU shelf 切換時的電壓下陷或負載跳變的過衝，都會按比例出現在中間電壓上，所以 POL 的輸入範圍和 IBC 的轉換比必須一起設計。諧振級的輕載效率可能下降，滿載時 IBC 又是很集中的熱源，需要風流或 cold plate。另外，54 V 要維持在約 60 V 的 SELV 限制以下，這也限制了匯流排電壓能拉多高來降電流。"
      ],
      "key": [
       "Protection, pass-through transients, thermal density and the SELV ceiling.",
       "保護、暫態直通、熱密度以及 SELV 上限。"
      ],
      "trap": [
       "Not mentioning protection or the SELV limit, as if the bus voltage could be raised freely.",
       "沒提保護電路或 SELV 限制，好像匯流排電壓可以隨便拉高。"
      ]
     },
     {
      "q": [
       "Where is rack power delivery heading, and what would you choose?",
       "機櫃供電接下來往哪走？你會怎麼選？"
      ],
      "a": [
       "Two trends. Inside the tray, some designs move to 48 V to about 6 V, an 8:1 ratio, because a POL buck from 6 V has lower switching loss than from 12 V, and others go 48 V directly to the package with transformer-based current multipliers placed under the GPU for vertical delivery. At the facility and rack level, as racks pass 100 to 200 kW and head toward 1 MW, the industry is moving to about 800 V DC distribution with solid-state conversion, because 54 V busbars at that power would need thousands of amps. I would pick fixed-ratio IBCs for efficiency where the POL can absorb variation, plan for 6 V or vertical delivery on the hottest parts, and design the tray so the front-end voltage can change without redesigning the GPU board.",
       "有兩個趨勢。在 tray 裡，有些設計改成 48 V 轉約 6 V（8:1），因為 POL 從 6 V 降壓的開關損耗比從 12 V 低；有些則是 48 V 直接送到封裝，用變壓器式電流倍增模組放在 GPU 正下方做垂直供電。在機房和機櫃層級，機櫃從 100 到 200 kW 往 1 MW 走，業界正轉向約 800 V DC 配電加固態轉換，因為那種功率下用 54 V busbar 需要好幾千安培。我會在 POL 能吸收電壓變動的地方用固定比例 IBC 拿效率，最熱的元件規劃 6 V 或垂直供電，並讓 tray 設計在前端電壓改變時不用重新設計 GPU 板。"
      ],
      "key": [
       "Fewer, higher-ratio stages closer to the load, and higher facility voltage as racks approach a megawatt.",
       "更少、更高比例的轉換級更靠近負載，機櫃走向百萬瓦時機房電壓也跟著拉高。"
      ],
      "trap": [
       "Assuming 54 V and 12 V are permanent standards rather than a point on a moving curve.",
       "以為 54 V 和 12 V 是永久標準，而不是一直在移動的曲線上的一個點。"
      ]
     }
    ]
   },
   {
    "id": "rdma",
    "px": "tray",
    "part": "nic",
    "title": [
     "Why does large-scale AI training use RDMA, and how do you choose between InfiniBand and RoCE?",
     "為什麼大規模 AI 訓練要用 RDMA？InfiniBand 和 RoCE 要怎麼選？"
    ],
    "why": [
     "It checks whether you understand why synchronized collectives make tail latency and loss so costly, and the real operational pain of lossless Ethernet.",
     "看你懂不懂同步式 collective 為什麼讓尾端延遲和掉封包代價這麼高，以及無損乙太網路實際維運上的痛點。"
    ],
    "wrap": [
     "Training is synchronous, so the slowest flow sets the step time; RDMA with GPUDirect removes the CPU and copies and keeps latency at microseconds. TCP can reach the bandwidth, but CPU cost and tail jitter hurt. With go-back-N, one drop can stall thousands of GPUs, so RoCE runs lossless with PFC, needing roughly 60 to 100 KB headroom per port at 400G, and brings HOL blocking, storms and deadlock risk. InfiniBand works well out of the box; Ethernet wins on ecosystem. The direction is spraying, selective retransmit and less PFC, as in Ultra Ethernet, plus strong telemetry.",
     "訓練是同步的，最慢的流量決定每一步的時間；RDMA 加 GPUDirect 把 CPU 和複製拿掉，延遲維持在微秒等級。TCP 頻寬追得上，但 CPU 成本和尾端抖動很傷。用 go-back-N 時，掉一個封包就能卡住幾千顆 GPU，所以 RoCE 要用 PFC 做無損，400G 每個 port 約需 60 到 100 KB headroom，還會帶來 HOL blocking、pause storm 和死結風險。InfiniBand 比較開箱即用，乙太網路贏在生態系。方向是 packet spraying、選擇性重傳、降低對 PFC 的依賴，就像 Ultra Ethernet，再加上完整的遙測。"
    ],
    "layers": [
     {
      "q": [
       "Why does large-scale AI training use RDMA, and how do you choose between InfiniBand and RoCE?",
       "為什麼大規模 AI 訓練要用 RDMA？InfiniBand 和 RoCE 要怎麼選？"
      ],
      "a": [
       "Training alternates compute with collectives such as all-reduce, and every GPU waits for the slowest one, so the network must deliver high bandwidth with low and predictable latency. RDMA lets the NIC read and write remote memory directly, including GPU memory via GPUDirect RDMA, bypassing the kernel and extra copies, so a 400 or 800 Gb/s link is driven by hardware with a few microseconds of latency and almost no CPU. InfiniBand provides this natively; RoCEv2 carries the same verbs over routable Ethernet.",
       "訓練是運算和 all-reduce 這類 collective 交替進行，每顆 GPU 都要等最慢的那顆，所以網路必須高頻寬、低延遲又可預測。RDMA 讓網卡直接讀寫遠端記憶體，透過 GPUDirect RDMA 甚至可以直接存取 GPU 記憶體，繞過 kernel 和多餘的複製，400 或 800 Gb/s 的連線由硬體驅動，延遲只有幾微秒，幾乎不吃 CPU。InfiniBand 原生就支援；RoCEv2 則是在可路由的乙太網路上跑同一套 verbs。"
      ],
      "key": [
       "Synchronous collectives make the slowest flow set the pace; RDMA removes CPU and copies from the data path.",
       "同步 collective 由最慢的流量決定速度；RDMA 把 CPU 和複製從資料路徑拿掉。"
      ],
      "trap": [
       "Saying RDMA is just faster without explaining kernel bypass, zero copy and why tail latency matters.",
       "只說 RDMA「比較快」，沒解釋 kernel bypass、zero copy，以及尾端延遲為什麼重要。"
      ]
     },
     {
      "q": [
       "Isn't TCP over a 400G NIC enough? CPUs are fast now.",
       "400G 網卡跑 TCP 不夠嗎？現在 CPU 很快了。"
      ],
      "a": [
       "For bandwidth alone, TCP with offloads can approach line rate, but at a cost: 400 Gb/s of TCP typically needs many CPU cores for protocol processing and copies, and the data still bounces through host memory instead of going straight to GPU memory. More importantly, kernel scheduling and software stacks add jitter in the tens of microseconds, and in a synchronized collective across thousands of GPUs, the 99.9th percentile becomes the step time. So the problem is not average throughput but CPU cost, memory copies and tail latency.",
       "單看頻寬，TCP 加上各種 offload 可以接近線速，但代價是：400 Gb/s 的 TCP 通常要好幾個 CPU 核心處理協定和複製，資料也還要繞經主記憶體，不能直接進 GPU 記憶體。更重要的是，kernel 排程和軟體堆疊會帶來幾十微秒的抖動；在幾千顆 GPU 同步做 collective 時，第 99.9 百分位就決定了每一步的時間。所以問題不是平均吞吐量，而是 CPU 成本、記憶體複製和尾端延遲。"
      ],
      "key": [
       "Correct the premise: average bandwidth is achievable; CPU cost, copies and tail latency are the issue.",
       "修正前提：平均頻寬做得到，問題是 CPU 成本、複製和尾端延遲。"
      ],
      "trap": [
       "Arguing only about peak bandwidth, which TCP can roughly match.",
       "只拿峰值頻寬來比，而這點 TCP 其實勉強追得上。"
      ]
     },
     {
      "q": [
       "Estimate how much one lossy event hurts, and how much buffer lossless needs.",
       "估一下一次掉封包有多傷，還有無損網路需要多少 buffer？"
      ],
      "a": [
       "Illustratively, an all-reduce moving about 2 × 10 GB per GPU over a 400 Gb/s (50 GB/s) link takes about 0.4 s. Classic RoCE NICs use go-back-N, so one drop can trigger a retransmit timeout in the millisecond range or resend a large window; since every GPU waits, one loss on one link stalls thousands of GPUs, and a 0.1 percent loss rate can cut effective throughput sharply. That is why RoCE is run lossless with PFC. PFC headroom per port per lossless class must cover in-flight data after a pause: at 400 Gb/s with about 100 m of fiber (about 0.5 µs each way) plus response time, that is roughly 2 × 0.5 µs × 50 GB/s ≈ 50 KB plus a few MTUs, about 60 to 100 KB per port, which adds up in a switch with 64 ports.",
       "舉例：一次 all-reduce 每顆 GPU 約傳 2 × 10 GB，用 400 Gb/s（50 GB/s）連線約 0.4 秒。傳統 RoCE 網卡用 go-back-N，掉一個封包可能觸發毫秒等級的重傳逾時，或重送一大段視窗；因為大家都在等，一條連線掉一個封包就讓幾千顆 GPU 一起卡住，0.1% 的掉包率就可能讓有效吞吐量大幅下降。所以 RoCE 要用 PFC 做成無損。每個 port、每個無損類別的 PFC headroom 要能吸收送出 pause 之後還在路上的資料：400 Gb/s、約 100 m 光纖（單程約 0.5 µs）加上反應時間，大約 2 × 0.5 µs × 50 GB/s ≈ 50 KB 再加幾個 MTU，每個 port 約 60 到 100 KB，64 個 port 的交換器加起來就很可觀。"
      ],
      "key": [
       "Link one drop to a collective-wide stall, and size PFC headroom from bandwidth-delay product.",
       "把單一掉包連到整個 collective 卡住，並用頻寬延遲積估算 PFC headroom。"
      ],
      "trap": [
       "Saying RoCE needs lossless because RDMA requires it, without explaining go-back-N recovery cost.",
       "只說「RDMA 規定要無損」，沒解釋 go-back-N 的恢復成本。"
      ]
     },
     {
      "q": [
       "What goes wrong with PFC in practice, and why do some still pick InfiniBand?",
       "PFC 實際上會出什麼問題？為什麼有些人還是選 InfiniBand？"
      ],
      "a": [
       "PFC pauses a whole priority class on a link, so one congested receiver causes head-of-line blocking and congestion spreading upstream, pause storms from a misbehaving NIC, and in some topologies circular buffer dependencies that deadlock. It must be paired with ECN-based congestion control such as DCQCN, whose parameters are hard to tune across workloads. Ethernet ECMP also hashes a few huge flows onto the same paths, causing hotspots. InfiniBand has credit-based link-level flow control, a central subnet manager and mature adaptive routing, so it tends to work well out of the box at large scale, at the cost of a separate fabric, tooling and fewer suppliers. RoCE wins on Ethernet ecosystem, cost and operational familiarity if you invest in tuning.",
       "PFC 是把整條連線上某個優先權類別整個暫停，所以一個壅塞的接收端會造成 head-of-line blocking、壅塞往上游擴散；壞掉的網卡可能引發 pause storm；某些拓樸下還會形成循環的 buffer 相依而死結。它必須搭配 DCQCN 這類以 ECN 為基礎的壅塞控制，而參數很難在不同工作負載下調好。乙太網路的 ECMP 也會把少數超大流量 hash 到同一條路徑，造成熱點。InfiniBand 有 credit-based 的鏈路層流量控制、集中式 subnet manager 和成熟的 adaptive routing，大規模下通常比較開箱即用，代價是獨立的網路、工具鏈和較少的供應商。RoCE 則贏在乙太網路生態系、成本和維運熟悉度，前提是你願意投入調校。"
      ],
      "key": [
       "Name HOL blocking, congestion spreading, deadlock and ECMP collisions, then frame the choice as ecosystem versus out-of-box behavior.",
       "講出 HOL blocking、壅塞擴散、死結和 ECMP 碰撞，再把選擇定位成生態系與開箱即用之間的取捨。"
      ],
      "trap": [
       "Declaring one technology simply better without discussing operations, scale or supplier risk.",
       "直接宣稱某一種一定比較好，沒討論維運、規模和供應商風險。"
      ]
     },
     {
      "q": [
       "As the network architect for a 100k-GPU cluster, what would you build?",
       "如果你是 10 萬顆 GPU 叢集的網路架構師，你會怎麼做？"
      ],
      "a": [
       "I would separate scale-up and scale-out: NVLink-class fabrics inside the rack for tensor-parallel traffic, and a rail-optimized multi-tier fabric for data and pipeline parallel traffic. For scale-out, the direction is Ethernet that behaves like a purpose-built fabric: packet spraying across all paths, NICs that accept out-of-order delivery with selective retransmit, and congestion control that reduces reliance on PFC, which is what the Ultra Ethernet Consortium specifications and vendor AI Ethernet platforms target. I would choose InfiniBand if time to production mattered most, or tuned RoCE or UEC-style Ethernet for multi-vendor scale, and in either case invest heavily in telemetry to find the one slow link that stalls the job.",
       "我會把 scale-up 和 scale-out 分開：機櫃內用 NVLink 這類互連承載 tensor parallel 流量，機櫃之間用 rail-optimized 的多層網路承載 data 和 pipeline parallel 流量。Scale-out 的方向是讓乙太網路表現得像專用網路：封包分散到所有路徑（packet spraying）、網卡接受亂序抵達並做選擇性重傳，以及降低對 PFC 依賴的壅塞控制，這正是 Ultra Ethernet Consortium 規格和各家 AI 乙太網路平台的目標。如果最在意上線時間，我會選 InfiniBand；要多供應商大規模，就選調校好的 RoCE 或 UEC 風格的乙太網路。不管哪種，都要大量投資遙測，找出那一條拖慢整個 job 的慢連線。"
      ],
      "key": [
       "Separate scale-up from scale-out, and move toward spraying plus selective retransmit instead of PFC dependence.",
       "分開 scale-up 和 scale-out，並往 packet spraying 加選擇性重傳發展，降低對 PFC 的依賴。"
      ],
      "trap": [
       "Treating the network as one flat fabric and ignoring telemetry for stragglers.",
       "把網路當成單一扁平結構，忽略用遙測找出拖慢的節點。"
      ]
     }
    ]
   },
   {
    "id": "dpu",
    "px": "tray",
    "part": "dpu",
    "title": [
     "Why put a DPU in an AI server instead of letting the host CPU handle networking and storage?",
     "AI 伺服器為什麼要放 DPU，而不是讓主機 CPU 處理網路和儲存？"
    ],
    "why": [
     "It checks whether you see the DPU as a trust and isolation boundary, not just an accelerator, and whether you can say when it is not worth the cost.",
     "看你是否把 DPU 看成信任與隔離的邊界，而不只是加速器，以及能不能說出什麼時候不值得花這個錢。"
    ],
    "wrap": [
     "A DPU runs virtual networking, storage, crypto and telemetry on its own cores and engines, and its key value is moving the provider's control plane outside the tenant's trust domain. SmartNICs do stateless offload; DPUs add stateful services and a separate OS. On a 128-core CPU host it can save 8 to 16 cores; on a GPU server that is a rounding error, so the case is isolation and keeping GPUs fed. The cost is another OS, firmware, boot dependency, slower cores and lock-in. I use it on the front end for multi-tenant or storage-heavy nodes, with lean RDMA NICs on the back end.",
     "DPU 用自己的核心和硬體引擎跑虛擬網路、儲存、加密和遙測，關鍵價值是把供應商的控制平面搬到租戶信任域之外。SmartNIC 做的是無狀態 offload，DPU 多了有狀態服務和獨立作業系統。在 128 核心的 CPU 主機上可以省 8 到 16 個核心；在 GPU 伺服器上那只是零頭，理由變成隔離和讓 GPU 不斷糧。代價是多一套作業系統、韌體、開機相依、較慢的核心和廠商鎖定。我會在多租戶或儲存流量重的前端用 DPU，後端則用精簡的 RDMA 網卡。"
    ],
    "layers": [
     {
      "q": [
       "Why put a DPU in an AI server instead of letting the host CPU handle networking and storage?",
       "AI 伺服器為什麼要放 DPU，而不是讓主機 CPU 處理網路和儲存？"
      ],
      "a": [
       "A DPU is a NIC with programmable cores and hardware engines that runs the infrastructure stack: virtual switching and overlay networking, storage protocols such as NVMe over Fabrics, encryption, firewalling and telemetry. Offloading it frees host cores, delivers line rate deterministically, and, most importantly in a cloud, moves the provider's control plane onto a separate processor so the tenant can have the whole host, even bare metal, while the provider still enforces networking, storage and security policy.",
       "DPU 是帶有可程式核心和硬體引擎的網卡，負責跑基礎架構堆疊：虛擬交換和 overlay 網路、NVMe over Fabrics 這類儲存協定、加密、防火牆和遙測。卸載出去之後，主機核心被釋放出來、能穩定跑到線速，而在雲端最重要的是：把供應商的控制平面搬到另一顆處理器上，租戶可以拿到整台主機，甚至是 bare metal，供應商仍然能執行網路、儲存和安全政策。"
      ],
      "key": [
       "The main value is the isolation boundary for multi-tenant infrastructure, plus offload.",
       "主要價值是多租戶基礎架構的隔離邊界，其次才是卸載。"
      ],
      "trap": [
       "Describing a DPU only as a faster NIC that saves some CPU.",
       "只把 DPU 講成「比較快、省一點 CPU 的網卡」。"
      ]
     },
     {
      "q": [
       "Modern NICs already do checksum, TSO and RDMA offload. Isn't a SmartNIC enough?",
       "現在的網卡本來就有 checksum、TSO 和 RDMA offload，SmartNIC 不就夠了？"
      ],
      "a": [
       "Stateless offloads help the host's own stack, but they leave the control plane on the host. A DPU adds stateful, programmable processing such as connection tracking, overlay encapsulation, storage virtualization and inline crypto, plus its own OS, so the infrastructure software runs outside the tenant's trust domain and can be updated independently. If you do not need that separation or the stateful services, a SmartNIC or even a plain high-speed NIC is the right answer.",
       "無狀態的 offload 只是幫主機自己的協定堆疊省力，控制平面還是在主機上。DPU 多了有狀態、可程式的處理，例如連線追蹤、overlay 封裝、儲存虛擬化和線上加密，還有自己的作業系統，讓基礎架構軟體跑在租戶的信任域之外，也能獨立更新。如果你不需要這種隔離或有狀態服務，SmartNIC 甚至一般高速網卡才是正確答案。"
      ],
      "key": [
       "Distinguish stateless offload from stateful services plus a separate trust domain.",
       "區分無狀態 offload，以及有狀態服務加獨立信任域。"
      ],
      "trap": [
       "Not being able to say what a DPU does that a SmartNIC does not.",
       "講不出 DPU 能做而 SmartNIC 做不到的事。"
      ]
     },
     {
      "q": [
       "Do the math: when does it pay for itself?",
       "算一下：什麼情況下它才回本？"
      ],
      "a": [
       "Illustratively, on a general-purpose cloud host with 128 cores, virtual switching, storage and encryption at 200 Gb/s can consume roughly 8 to 16 cores, about 6 to 12 percent of sellable capacity; if a core rents for a few cents per hour, that is several hundred dollars a year per server, so a DPU costing a few hundred to low thousands of dollars and drawing about 50 to 100 W can pay back within a few years. On a GPU server costing a few hundred thousand dollars, the CPU cores freed are a rounding error; the payback there comes from isolation for multi-tenant GPU clouds and from feeding storage and checkpoint traffic at line rate so GPUs do not idle.",
       "舉例來說，一台 128 核心的通用雲端主機，在 200 Gb/s 下跑虛擬交換、儲存和加密，大約要吃掉 8 到 16 個核心，約 6% 到 12% 的可銷售算力；如果一個核心每小時租幾美分，每台伺服器一年就是幾百美元，所以一張幾百到一兩千美元、功耗約 50 到 100 W 的 DPU，幾年內可以回本。但在一台幾十萬美元的 GPU 伺服器上，省下的 CPU 核心只是零頭；回本來源是多租戶 GPU 雲端的隔離，以及讓儲存和 checkpoint 流量跑到線速、不讓 GPU 閒置。"
      ],
      "key": [
       "The business case differs: freed cores on CPU hosts, isolation and GPU utilization on GPU hosts.",
       "商業理由不同：CPU 主機看省下的核心，GPU 主機看隔離和 GPU 使用率。"
      ],
      "trap": [
       "Using the freed-core argument for a GPU server where it barely matters.",
       "拿「省 CPU 核心」來說服 GPU 伺服器，那個量在 GPU 伺服器上幾乎無關緊要。"
      ]
     },
     {
      "q": [
       "What does it cost you operationally, and when would you not use one?",
       "維運上的代價是什麼？什麼情況你不會用？"
      ],
      "a": [
       "It is another computer per server: its own OS, firmware and security patches, its own failure modes, and boot ordering, since the host may not boot or reach storage if the DPU is down. Its embedded cores are much slower than host cores, so complex control-plane logic can bottleneck, and the programming frameworks tend to be vendor specific, which raises lock-in. It also adds tens of watts and board space in an already crowded tray. I would skip it on a single-tenant, bare-metal training cluster whose backend fabric is plain RDMA NICs, and use it on the front-end network for multi-tenant or storage-heavy deployments.",
       "它等於每台伺服器多一台電腦：自己的作業系統、韌體和安全更新、自己的失效模式，還有開機順序的相依，因為 DPU 掛了主機可能開不了機或連不到儲存。它的嵌入式核心比主機核心慢很多，複雜的控制平面邏輯可能變成瓶頸，而程式框架通常綁特定廠商，提高鎖定風險。它還要多幾十瓦和板面空間，而 tray 已經很擠了。在單一租戶、bare metal、後端網路用一般 RDMA 網卡的訓練叢集上，我會不用；在多租戶或儲存流量重的前端網路才會用。"
      ],
      "key": [
       "Name the lifecycle, dependency and lock-in costs, and give a concrete case where you would skip it.",
       "講出生命週期、相依性和鎖定成本，並給一個具體不用的情境。"
      ],
      "trap": [
       "Recommending a DPU everywhere because it is the modern architecture.",
       "因為「這是現代架構」就建議到處都放 DPU。"
      ]
     },
     {
      "q": [
       "Where is this heading, and how would you design the AI node's NIC strategy?",
       "這會往哪走？你會怎麼設計 AI 節點的網卡策略？"
      ],
      "a": [
       "The common pattern is a split: a DPU or infrastructure processing unit on the front-end network for tenancy, storage and security, and lean, high-bandwidth NICs on the back-end compute fabric, one per GPU, tuned for RDMA and congestion control. Hyperscalers increasingly build their own infrastructure processors, and some functions such as encryption and telemetry are migrating into standard NIC ASICs. I would decide by tenancy model and trust boundary first, then by measured CPU and storage bottlenecks, and keep the infrastructure software portable across vendors where possible.",
       "常見的做法是分工：前端網路用 DPU 或 IPU 處理租戶、儲存和安全，後端運算網路則每顆 GPU 配一張精簡、高頻寬、針對 RDMA 和壅塞控制調好的網卡。超大型雲端業者越來越多自己做基礎架構處理器，而加密、遙測這類功能也逐漸移進標準網卡 ASIC。我會先依租戶模型和信任邊界決定，再看實測的 CPU 和儲存瓶頸，並盡量讓基礎架構軟體能跨廠商移植。"
      ],
      "key": [
       "Front-end DPU for tenancy and storage, lean back-end NICs for collectives, decided by trust boundary.",
       "前端用 DPU 處理租戶和儲存，後端用精簡網卡跑 collective，依信任邊界來決定。"
      ],
      "trap": [
       "Treating front-end and back-end networks as having the same requirements.",
       "把前端和後端網路當成需求一樣。"
      ]
     }
    ]
   },
   {
    "id": "cxl",
    "px": "tray",
    "part": "mem",
    "title": [
     "What does CXL memory expansion give you, and can it help LLM serving?",
     "CXL 記憶體擴充能帶來什麼？對 LLM 推論服務有幫助嗎？"
    ],
    "why": [
     "It checks whether you know where CXL sits in the memory hierarchy in latency and bandwidth, and avoid the common myth that it extends GPU memory.",
     "看你知不知道 CXL 在記憶體階層中的延遲和頻寬位置，並避開「它可以擴充 GPU 記憶體」這個常見迷思。"
    ],
    "wrap": [
     "CXL attaches DRAM to the CPU as a slower NUMA node, about 170 to 250 ns versus 100 ns local, adding capacity more than bandwidth, about 64 GB/s per x16 link. It does not add GPU HBM. For a 70B GQA model, KV is about 320 KB per token, 10 GB per 32k context, so a hundred sessions need about 1 TB; reloading 10 GB takes about 0.2 s versus seconds of prefill recompute. Pooling creates shared fault domains and the software is still maturing. I would build tiers, HBM, CPU-attached memory, CXL for warm KV, NVMe for cold, managed by reuse and transfer cost.",
     "CXL 把 DRAM 接到 CPU 上，變成較慢的 NUMA 節點，延遲約 170 到 250 ns、本地約 100 ns，增加的主要是容量而非頻寬，每條 x16 約 64 GB/s。它不會增加 GPU 的 HBM。以 70B GQA 模型來說，KV 每個 token 約 320 KB，32k 上下文約 10 GB，一百個對話就要約 1 TB；搬回 10 GB 約 0.2 秒，重算 prefill 則要好幾秒。池化會產生共享故障域，軟體也還在成熟。我會設計分層：HBM、CPU 端記憶體、CXL 放溫的 KV、NVMe 放冷資料，依重複使用率和搬運成本來管理。"
    ],
    "layers": [
     {
      "q": [
       "What does CXL memory expansion give you, and can it help LLM serving?",
       "CXL 記憶體擴充能帶來什麼？對 LLM 推論服務有幫助嗎？"
      ],
      "a": [
       "CXL lets a CPU attach extra DRAM over a PCIe-based link using load and store semantics, so it appears as a slower NUMA node without a CPU socket. It adds capacity and bandwidth beyond what the DIMM channels provide, and with switches it allows memory pooling across hosts to reduce stranded memory. For LLM serving it can help as a capacity tier, mainly for host-side KV cache and model staging, but it is a CPU-attached tier, not extra HBM for the GPU.",
       "CXL 讓 CPU 透過以 PCIe 為基礎的連線、用 load/store 語意接上額外的 DRAM，看起來就像一個比較慢、沒有 CPU 的 NUMA 節點。它能在 DIMM 通道之外增加容量和頻寬，搭配交換器還能跨主機做記憶體池化，減少閒置浪費的記憶體。對 LLM 推論服務，它可以當容量層級，主要用在主機端的 KV cache 和模型暫存，但它是掛在 CPU 上的層級，不是 GPU 多出來的 HBM。"
      ],
      "key": [
       "Place CXL as a CPU-attached capacity tier, roughly a far NUMA node.",
       "把 CXL 定位成 CPU 端的容量層級，大約等於遠端 NUMA 節點。"
      ],
      "trap": [
       "Claiming CXL adds GPU memory directly, which confuses it with HBM or NVLink-attached memory.",
       "說 CXL 可以直接增加 GPU 記憶體，把它和 HBM 或 NVLink 接的記憶體搞混了。"
      ]
     },
     {
      "q": [
       "Why not just add more DIMMs? And isn't CXL latency too slow to be useful?",
       "為什麼不直接插更多 DIMM？CXL 延遲不是太慢、根本沒用嗎？"
      ],
      "a": [
       "You often cannot add more DIMMs: channels per socket are fixed, two DIMMs per channel lowers speed, and the largest DIMMs carry a steep price per GB. Latency is slower but not useless: local DRAM is about 100 ns load-to-use, a direct-attached CXL device is roughly 170 to 250 ns, similar to or somewhat worse than a remote socket hop, and going through a CXL switch adds more. That is fine for capacity-bound data that is touched in bulk, but bad for pointer chasing, so it depends on the access pattern and on tiering software placing hot pages locally.",
       "常常是插不了更多 DIMM：每個 socket 的通道數固定，一個通道插兩條會降速，最大容量的 DIMM 每 GB 價格又很陡。延遲確實比較慢，但不是沒用：本地 DRAM 的 load-to-use 約 100 ns，直接連接的 CXL 裝置大約 170 到 250 ns，跟跨 socket 差不多或差一點，經過 CXL 交換器還會更慢。對以容量為主、大塊存取的資料沒問題，但對指標追逐很糟，所以要看存取模式，以及分層軟體能不能把熱頁面放在本地。"
      ],
      "key": [
       "Give latency numbers relative to local DRAM and tie usefulness to access pattern and tiering.",
       "給出相對本地 DRAM 的延遲數字，並把是否有用連到存取模式和分層管理。"
      ],
      "trap": [
       "Either dismissing CXL as too slow or treating it as equal to local DRAM.",
       "不是說 CXL 太慢沒用，就是把它當成跟本地 DRAM 一樣。"
      ]
     },
     {
      "q": [
       "Put numbers on KV cache for a 70B model. When does offloading to CXL beat recomputing?",
       "用 70B 模型的 KV cache 算給我看。什麼時候卸載到 CXL 比重算划算？"
      ],
      "a": [
       "For a 70B model with grouped-query attention, roughly 80 layers, 8 KV heads of dimension 128 in BF16: per token, 2 × 80 × 8 × 128 × 2 bytes ≈ 320 KB. A 32k-token context is about 10 GB, so caching a hundred long sessions needs about 1 TB, far beyond HBM. Reloading 10 GB to the GPU over a PCIe Gen5 x16 class path at roughly 50 GB/s effective takes about 0.2 s. Recomputing that prefill costs about 2 × 70e9 × 32k ≈ 4.5e15 FLOPs, about 4.5 s on one GPU at an illustrative 1 PFLOP/s effective, or around 0.6 s across 8 GPUs. So for long, reused prefixes, keeping KV in host or CXL memory is faster and frees GPU time.",
       "以使用 GQA 的 70B 模型來看，約 80 層、8 個 KV head、每個 128 維、BF16：每個 token 是 2 × 80 × 8 × 128 × 2 bytes ≈ 320 KB。32k token 的上下文約 10 GB，要快取一百個長對話就約 1 TB，遠超過 HBM。透過 PCIe Gen5 x16 等級的通道、有效約 50 GB/s 把 10 GB 搬回 GPU，大約 0.2 秒。重算這段 prefill 約要 2 × 70e9 × 32k ≈ 4.5e15 FLOPs，以示意的有效 1 PFLOP/s 計算，單顆 GPU 約 4.5 秒，8 顆 GPU 約 0.6 秒。所以對長且會重複使用的前綴，把 KV 放在主機或 CXL 記憶體比重算快，也省下 GPU 時間。"
      ],
      "key": [
       "Compute KV size per token, then compare transfer time against prefill FLOPs.",
       "先算出每個 token 的 KV 大小，再比較搬運時間和 prefill 的運算量。"
      ],
      "trap": [
       "Asserting CXL helps LLMs without computing KV size or comparing with recompute.",
       "說 CXL 對 LLM 有幫助，卻沒算 KV 大小，也沒跟重算比較。"
      ]
     },
     {
      "q": [
       "What are the limits and failure modes, especially for pooling?",
       "有哪些限制和失效模式？尤其是池化的時候。"
      ],
      "a": [
       "Bandwidth per device is modest, an x16 Gen5 link is about 64 GB/s per direction, roughly one or two DDR5 channels, so CXL adds capacity far more than bandwidth, and the GPU's path through the host PCIe link is often the real limit. Pooling makes one memory device a shared fault domain: if a pooled device or switch fails, several hosts lose memory at once, which needs careful handling in the OS and the orchestrator. Dynamic capacity, hot-add and removal, security isolation between hosts and coherent sharing in CXL 3.x are still maturing. Finally, the economics must beat simply buying bigger DIMMs or more servers, which is why reusing older, cheaper DRAM in CXL expanders is attractive.",
       "每個裝置的頻寬不大，Gen5 x16 每個方向約 64 GB/s，大約等於一到兩個 DDR5 通道，所以 CXL 增加的主要是容量而不是頻寬；而且 GPU 經過主機 PCIe 的路徑通常才是真正的限制。池化讓一個記憶體裝置變成共享的故障域：池化裝置或交換器壞掉，好幾台主機同時失去記憶體，作業系統和排程器都要特別處理。動態容量、熱插拔、主機之間的安全隔離，以及 CXL 3.x 的一致性共享都還在成熟中。最後，經濟上必須贏過直接買更大的 DIMM 或更多伺服器，這也是為什麼在 CXL 擴充卡上重複利用較舊、較便宜的 DRAM 很有吸引力。"
      ],
      "key": [
       "Capacity not bandwidth, shared fault domains, maturity and cost per GB.",
       "增加的是容量而不是頻寬、共享故障域、成熟度，以及每 GB 成本。"
      ],
      "trap": [
       "Ignoring blast radius when proposing pooled memory across many hosts.",
       "提議跨多台主機池化記憶體，卻忽略故障影響範圍。"
      ]
     },
     {
      "q": [
       "As the architect, how would you build the memory hierarchy for an LLM serving cluster?",
       "如果你是架構師，LLM 推論叢集的記憶體階層你會怎麼設計？"
      ],
      "a": [
       "I would treat it as tiers with a software manager: HBM for weights and active KV, a coherent CPU-attached tier for hot spill, either a high-bandwidth chip-to-chip link to LPDDR (as in Grace-class superchips, hundreds of GB/s) or local DDR, then CXL expansion for warm KV and prefix caches, and NVMe for cold sessions. The KV cache manager decides placement by reuse probability and transfer cost, which is the direction of serving frameworks with KV offload and prefix caching. I would deploy CXL where measured hit rates show that reload beats recompute and where DIMM slots are exhausted, and keep pooled CXL to small blast radii until the software matures.",
       "我會把它當成由軟體管理的多個層級：HBM 放權重和正在用的 KV；一個與 CPU 一致性連接的層級放溢出的熱資料，可能是高頻寬晶片間連線接 LPDDR（像 Grace 這類超級晶片，每秒數百 GB），或本地 DDR；再來是 CXL 擴充放溫的 KV 和前綴快取；冷的對話放 NVMe。KV cache 管理器依重複使用機率和搬運成本決定放哪，這正是支援 KV 卸載和 prefix caching 的推論框架的方向。我會在實測命中率證明「搬回來比重算快」、而且 DIMM 槽位已經用完的地方部署 CXL，並在軟體成熟之前把 CXL 池化的故障範圍控制得很小。"
      ],
      "key": [
       "Tiered KV cache with a placement policy driven by reuse and transfer cost, CXL as the warm tier.",
       "以重複使用率和搬運成本決定放置的分層 KV cache，CXL 是中溫層。"
      ],
      "trap": [
       "Proposing CXL as a universal fix without a software tiering story.",
       "把 CXL 當萬靈丹，卻沒有軟體分層管理的說法。"
      ]
     }
    ]
   },
   {
    "id": "bmc",
    "px": "tray",
    "part": "bmc",
    "title": [
     "Why does every server have a separate BMC, and what does it actually do?",
     "為什麼每台伺服器都要有一顆獨立的 BMC？它到底在做什麼？"
    ],
    "why": [
     "It checks whether you understand out-of-band management as fleet infrastructure, and recognize the BMC as both a reliability tool and a major security risk.",
     "看你懂不懂頻外管理是機群的基礎設施，並意識到 BMC 既是可靠度工具，也是重大的資安風險。"
    ],
    "wrap": [
     "The BMC is an independent SoC with standby power and its own network, so it can power-cycle, give a console, read sensors, run fans and update firmware when the host is dead, and it sits outside the tenant's trust domain. At 100k servers × 200 sensors every 10 s you get 2 million samples per second and 10,000 slow HTTPS requests per second, so use eventing and streaming, not brute polling. The BMC is also a privileged, persistent attack surface, so isolate it, kill IPMI over LAN, add a hardware root of trust with DC-SCM, and add rack-level management for power and liquid cooling.",
     "BMC 是有待機電源和獨立網路的 SoC，主機掛掉時仍能重開機、提供主控台、讀感測器、控制風扇和更新韌體，而且它在租戶信任域之外。10 萬台 × 200 個感測器、每 10 秒一次，就是每秒 200 萬筆樣本和每秒 1 萬個慢速 HTTPS 請求，所以要用事件和串流，不能硬輪詢。BMC 也是高權限、能持久化的攻擊面，所以要隔離、關掉 IPMI over LAN、用 DC-SCM 加硬體信任根，再加上管理電源和液冷的機櫃層級控制器。"
    ],
    "layers": [
     {
      "q": [
       "Why does every server have a separate BMC, and what does it actually do?",
       "為什麼每台伺服器都要有一顆獨立的 BMC？它到底在做什麼？"
      ],
      "a": [
       "The BMC is a small independent SoC on standby power with its own network path, so it works when the host is off, hung or has no OS. It powers the host on and off, provides a remote console, reads sensors, runs fan and thermal policy, logs hardware events, and updates BIOS and firmware. In a fleet of tens of thousands of servers, it is what lets you recover and diagnose a machine without sending a technician.",
       "BMC 是一顆獨立的小 SoC，吃待機電源、有自己的網路路徑，所以主機關機、當機或沒有作業系統時它都能運作。它負責主機開關機、遠端主控台、讀感測器、執行風扇和散熱策略、記錄硬體事件，以及更新 BIOS 和韌體。在幾萬台伺服器的機群裡，就是靠它才能不派人到現場就把機器救回來或診斷問題。"
      ],
      "key": [
       "Out-of-band means independent power, network and processor, so it works when the host does not.",
       "頻外的意思是獨立的電源、網路和處理器，主機掛掉時它還能動。"
      ],
      "trap": [
       "Describing it as just a remote power button.",
       "只把它講成遠端電源按鈕。"
      ]
     },
     {
      "q": [
       "Couldn't an agent in the host OS do the monitoring instead?",
       "用主機作業系統裡的 agent 來做監控不行嗎？"
      ],
      "a": [
       "In-band agents are useful and give richer OS-level data, but they fail exactly when you need them most: kernel panic, hung boot, firmware update gone wrong, or a machine powered off by a fault. They also run inside the tenant's trust domain on bare-metal hosts, so a provider cannot rely on them. The BMC also enforces thermal and power policy in real time even if the OS is busy, which matters when a GPU tray can go from idle to several kilowatts in milliseconds.",
       "頻內 agent 很有用，也能提供更豐富的作業系統層資料，但它偏偏在你最需要的時候掛掉：kernel panic、開機卡住、韌體更新失敗，或因故障被斷電。在 bare metal 主機上，它還是跑在租戶的信任域裡，供應商不能依賴它。BMC 也能在作業系統忙碌時即時執行散熱和電源策略，當一個 GPU tray 在幾毫秒內從閒置衝到好幾千瓦時，這點很重要。"
      ],
      "key": [
       "In-band and out-of-band are complementary; out-of-band covers the failure cases and the trust boundary.",
       "頻內和頻外互補；頻外負責涵蓋故障情境和信任邊界。"
      ],
      "trap": [
       "Saying one replaces the other.",
       "說其中一個可以取代另一個。"
      ]
     },
     {
      "q": [
       "Estimate the telemetry load if you poll a 100k-server fleet through the BMCs.",
       "如果透過 BMC 輪詢 10 萬台伺服器的機群，估一下遙測負載。"
      ],
      "a": [
       "Illustratively, 100,000 servers × 200 sensors every 10 s is 2 million samples per second into the collector. If each server needs one Redfish request per poll, that is 10,000 requests per second, and a BMC with a slow embedded ARM core often takes about 0.5 to 2 s to answer a large sensor collection over HTTPS, so you need on the order of 10,000 or more concurrent connections, and the BMC's own CPU becomes the bottleneck. That is why fleets use Redfish event subscriptions, aggregated telemetry reports or streaming, and rack-level collectors, and poll only slowly varying data.",
       "舉例：10 萬台伺服器 × 200 個感測器、每 10 秒一次，收集端每秒就是 200 萬筆樣本。如果每台每次輪詢要一個 Redfish 請求，就是每秒 1 萬個請求；而 BMC 的嵌入式 ARM 核心很慢，透過 HTTPS 回一大包感測器資料常常要約 0.5 到 2 秒，所以同時要開約 1 萬條以上的連線，BMC 自己的 CPU 也會變成瓶頸。這就是為什麼機群會用 Redfish 事件訂閱、彙整的遙測報表或串流，以及機櫃層級的收集器，只對變化慢的資料做輪詢。"
      ],
      "key": [
       "Do the samples-per-second and concurrency arithmetic and recognize the BMC CPU as the bottleneck.",
       "算出每秒樣本數和同時連線數，並看出 BMC 的 CPU 是瓶頸。"
      ],
      "trap": [
       "Assuming you can poll every sensor every second because Redfish is just HTTP.",
       "以為 Redfish 只是 HTTP，所以每秒輪詢每個感測器沒問題。"
      ]
     },
     {
      "q": [
       "Why do security teams worry about BMCs? What are the failure modes?",
       "資安團隊為什麼擔心 BMC？有哪些失效模式？"
      ],
      "a": [
       "The BMC has near-total control of the host: power, console, firmware flashing, virtual media and often a path to host memory, so compromising it means compromising the server below the OS, persistently. Legacy IPMI over LAN has weak authentication, for example its RAKP handshake leaks password hashes, default credentials are common, and BMC firmware stacks have had serious vulnerabilities including authentication bypasses. Shared NICs via NC-SI can expose the BMC to the production network. Operationally, BMCs also hang, return stale sensor values or reset, which can trigger false alarms or wrong fan behavior.",
       "BMC 幾乎完全控制主機：電源、主控台、刷韌體、虛擬媒體，常常還有存取主機記憶體的路徑，所以 BMC 被攻破就等於伺服器在作業系統之下被持久控制。傳統的 IPMI over LAN 認證很弱，例如 RAKP 握手會洩漏密碼雜湊，預設帳密也很常見，BMC 韌體還出過包含認證繞過在內的嚴重漏洞。透過 NC-SI 共用網卡，可能讓 BMC 暴露在生產網路上。維運上，BMC 也會當掉、回傳過期的感測值或重置，可能觸發假警報或讓風扇行為出錯。"
      ],
      "key": [
       "Frame the BMC as a privileged, persistent attack surface below the OS, plus its reliability quirks.",
       "把 BMC 定位成作業系統之下、高權限又能持久化的攻擊面，再加上它本身的可靠度問題。"
      ],
      "trap": [
       "Treating the BMC as a harmless monitoring chip.",
       "把 BMC 當成無害的監控晶片。"
      ]
     },
     {
      "q": [
       "As the platform architect, how would you design management for a liquid-cooled AI rack fleet?",
       "如果你是平台架構師，液冷 AI 機櫃機群的管理你會怎麼設計？"
      ],
      "a": [
       "Put BMCs on an isolated management network, disable IPMI over LAN, and standardize on Redfish with eventing and streaming telemetry. Use a modular secure control module design, such as OCP DC-SCM, with a hardware root of trust, for example Caliptra-class, that verifies BMC and host firmware at boot, plus signed updates and OpenBMC or another auditable stack. Add a rack-level manager that coordinates power shelves, the CDU, leak detection and per-tray BMCs, because in a liquid-cooled 100 kW-class rack, a leak or pump fault must shut down the right trays in seconds. Finally, feed the telemetry into fleet analytics to predict failures such as rising GPU temperatures or link errors before they kill jobs.",
       "BMC 放在隔離的管理網路上、關掉 IPMI over LAN，統一用 Redfish 搭配事件和串流遙測。採用模組化的安全控制模組設計，例如 OCP DC-SCM，加上硬體信任根（例如 Caliptra 這類），開機時驗證 BMC 和主機韌體，再加上簽章更新，以及 OpenBMC 或其他可稽核的軟體堆疊。再加一個機櫃層級的管理器，協調電源架、CDU、漏液偵測和每個 tray 的 BMC，因為在 100 kW 等級的液冷機櫃裡，一旦漏液或泵浦故障，必須在幾秒內關掉正確的 tray。最後，把遙測送進機群分析，在 GPU 溫度上升或連線錯誤搞垮 job 之前就預測出故障。"
      ],
      "key": [
       "Isolation, root of trust, Redfish streaming and rack-level coordination for liquid cooling.",
       "隔離、信任根、Redfish 串流，以及為液冷設計的機櫃層級協調。"
      ],
      "trap": [
       "Focusing only on features and forgetting firmware trust and rack-level safety interlocks.",
       "只講功能，忘了韌體信任和機櫃層級的安全連鎖。"
      ]
     }
    ]
   },
   {
    "id": "lpo",
    "px": "rack",
    "part": "optics",
    "title": [
     "Pluggable DSP optics, LPO or CPO: which would you use in an AI cluster, and why?",
     "Pluggable DSP 光模組、LPO 和 CPO，AI 叢集你會選哪一種？為什麼？"
    ],
    "why": [
     "It checks whether you can reason about energy per bit, signal integrity and serviceability at cluster scale, where optics become a large share of network power and failures.",
     "看你能不能在叢集規模下權衡每 bit 能耗、訊號完整性和可維修性，因為光學元件會佔網路功耗和故障的很大一部分。"
    ],
    "wrap": [
     "Use copper wherever it reaches, about 1 to 2 m at 200G per lane, which is why scale-up stays in the rack. Beyond that, DSP pluggables at about 15 W or 19 pJ/bit are interoperable and serviceable, LPO at about 8 W or 10 pJ/bit trades link budget and diagnostics, and CPO at about 5 pJ/bit trades serviceability and laser thermals. For 100k GPUs, about 600,000 modules cost about 9 MW with DSP versus 4.8 MW with LPO, about 5 to 7 percent of IT load. I would put CPO with external lasers on switches, keep pluggables at the edge, and invest in link-health telemetry.",
     "銅線能到的地方就用銅，每 lane 200G 約 1 到 2 m，所以 scale-up 留在機櫃內。超過這個距離，DSP 可插拔模組約 15 W、19 pJ/bit，互通性和可維修性好；LPO 約 8 W、10 pJ/bit，代價是鏈路預算和診斷；CPO 約 5 pJ/bit，代價是可維修性和雷射散熱。10 萬顆 GPU 約 60 萬個模組，DSP 約 9 MW、LPO 約 4.8 MW，約佔 IT 負載的 5% 到 7%。我會在交換器端用外接雷射的 CPO、邊緣保留可插拔模組，並投資連線健康遙測。"
    ],
    "layers": [
     {
      "q": [
       "Pluggable DSP optics, LPO or CPO: which would you use in an AI cluster, and why?",
       "Pluggable DSP 光模組、LPO 和 CPO，AI 叢集你會選哪一種？為什麼？"
      ],
      "a": [
       "It depends on where in the network. A pluggable DSP module retimes and equalizes the signal, so it is interoperable, reaches far and is field-replaceable, but an 800G module burns roughly 13 to 16 W. LPO removes the DSP and lets the host SerDes drive linear optics, roughly halving module power for short reach. CPO puts the optical engine on the switch package, so the electrical path is millimeters and power per bit drops further, but you lose easy field replacement. I would mix them by link type rather than pick one.",
       "要看在網路的哪個位置。Pluggable DSP 模組會重新定時和等化訊號，所以互通性好、傳得遠、可以現場更換，但 800G 模組約耗 13 到 16 W。LPO 拿掉 DSP，讓主機 SerDes 直接驅動線性光學，短距離下模組功耗約減半。CPO 把光引擎放進交換器封裝，電氣路徑只剩幾毫米，每 bit 功耗再降，但就失去了現場輕鬆更換的能力。我會依連線類型混用，而不是只選一種。"
      ],
      "key": [
       "Frame it as a per-link trade-off of power, reach, interoperability and serviceability.",
       "把它講成每種連線在功耗、距離、互通性和可維修性之間的取捨。"
      ],
      "trap": [
       "Declaring CPO the winner without discussing serviceability or reach.",
       "直接宣布 CPO 勝出，沒討論可維修性或傳輸距離。"
      ]
     },
     {
      "q": [
       "Why not avoid optics and just use copper everywhere?",
       "為什麼不乾脆全部用銅線，不用光？"
      ],
      "a": [
       "Copper is the right answer inside the rack: passive copper at 200 Gb/s per lane reaches only about 1 to 2 m, which is enough for scale-up links within a rack and uses near-zero module power, which is why rack-scale NVLink domains use copper backplanes. But scale-out links between racks run tens to hundreds of meters, and active electrical cables only stretch to a few meters. So the question is not copper versus optics, but making the copper domain as large as possible and making the optics cheaper beyond it.",
       "在機櫃內，銅線才是正解：每 lane 200 Gb/s 的被動銅線只能跑約 1 到 2 m，但對機櫃內的 scale-up 連線夠用，模組功耗幾乎為零，所以機櫃級 NVLink 都用銅背板。但機櫃之間的 scale-out 連線要跑幾十到幾百公尺，主動式電纜也只能延伸到幾公尺。所以問題不是銅對光，而是盡量把銅線域做大，並讓銅線域以外的光學更便宜、更省電。"
      ],
      "key": [
       "Copper reach at 200G per lane is about a meter or two, which defines the copper domain.",
       "每 lane 200G 的銅線只能跑一兩公尺，這決定了銅線域的範圍。"
      ],
      "trap": [
       "Ignoring that copper reach shrinks as lane rates double.",
       "忽略每 lane 速率翻倍時銅線距離會縮短。"
      ]
     },
     {
      "q": [
       "Put numbers on optics power for a 100k-GPU cluster.",
       "幫 10 萬顆 GPU 的叢集算一下光模組功耗。"
      ],
      "a": [
       "A DSP 800G module at about 15 W is 15 / 800 ≈ 19 pJ/bit; LPO at about 8 W is about 10 pJ/bit; CPO is often quoted around 5 pJ/bit or lower. Illustratively, a three-tier scale-out fabric needs about 3 optical links per GPU, two module ends each, so about 6 modules per GPU, or 600,000 modules. At 15 W that is about 9 MW; at 8 W about 4.8 MW, saving roughly 4 MW, plus cooling. Against roughly 140 MW of IT load for 100k GPUs at about 1.4 kW each, optics are around 5 to 7 percent, large enough to matter but not the dominant term.",
       "800G DSP 模組約 15 W，就是 15 / 800 ≈ 19 pJ/bit；LPO 約 8 W，約 10 pJ/bit；CPO 常見的說法約 5 pJ/bit 或更低。舉例來說，三層 scale-out 網路每顆 GPU 約需 3 條光連線、每條兩端各一個模組，也就是每顆 GPU 約 6 個模組，總共 60 萬個。每個 15 W 就是約 9 MW；8 W 則約 4.8 MW，省下約 4 MW，還沒算散熱。對照 10 萬顆 GPU、每顆約 1.4 kW、總共約 140 MW 的 IT 負載，光模組約佔 5% 到 7%，大到值得處理，但不是最大項。"
      ],
      "key": [
       "Convert watts to pJ/bit, count modules per GPU, and compare against total IT load.",
       "把瓦數換成 pJ/bit、算出每顆 GPU 的模組數，再和總 IT 負載比較。"
      ],
      "trap": [
       "Quoting only module watts without scaling to the cluster or comparing with GPU power.",
       "只講單一模組瓦數，沒放大到叢集，也沒跟 GPU 功耗比較。"
      ]
     },
     {
      "q": [
       "What are the risks of LPO and CPO?",
       "LPO 和 CPO 的風險是什麼？"
      ],
      "a": [
       "LPO has no retiming, so jitter and noise from the host SerDes, traces, connector and optics accumulate, the link budget is tight, and interoperability must be validated pair by pair between host and module vendors; it also loses the DSP's rich diagnostics, and it gets harder at 200 Gb/s per lane. CPO puts lasers and optics next to a hot switch ASIC: lasers age faster with heat, so most designs use external pluggable laser sources, and a failed optical engine can mean replacing a whole switch tray. Yield compounds when optics and ASIC share a package, and fiber management at the faceplate is new. Since optics and link flaps are already among the top causes of job interruptions in large clusters, reliability can outweigh a few pJ/bit.",
       "LPO 沒有重新定時，所以主機 SerDes、走線、連接器和光學元件的抖動和雜訊會累積，鏈路預算很緊，主機和模組廠商之間的互通性必須一對一驗證；它也失去 DSP 豐富的診斷資訊，到每 lane 200 Gb/s 時更難做。CPO 把雷射和光學放在高溫的交換器 ASIC 旁邊：雷射遇熱老化更快，所以多數設計使用外接可插拔的雷射光源，而光引擎壞掉可能要換掉整個交換器 tray。光學和 ASIC 共用封裝時良率會相乘，面板上的光纖管理也是新問題。既然光模組和 link flap 本來就是大型叢集裡 job 中斷的主因之一，可靠度可能比省幾個 pJ/bit 更重要。"
      ],
      "key": [
       "LPO: link budget, interop and diagnostics; CPO: laser thermals, serviceability and yield.",
       "LPO：鏈路預算、互通性和診斷；CPO：雷射散熱、可維修性和良率。"
      ],
      "trap": [
       "Talking only about power savings and ignoring that link failures stop training jobs.",
       "只講省電，忽略了連線故障會讓訓練 job 停下來。"
      ]
     },
     {
      "q": [
       "As the architect for the next cluster, what is your optics plan?",
       "如果你負責下一個叢集，光學方案你會怎麼規劃？"
      ],
      "a": [
       "Maximize the copper scale-up domain inside the rack. On the switch side, adopt CPO where switch radix and faceplate power density hurt most, now that CPO switches are entering production, provided the lasers are external and field-replaceable. On the NIC and leaf side, keep pluggables, with LPO or half-retimed linear receive optics for short, controlled, single-vendor links and full DSP modules for longer or multi-vendor links. Build link-health telemetry, error counters and pre-failure detection, so a flapping link is drained before it kills a job, and plan for 1.6T modules and optical I/O closer to the GPU in later generations.",
       "機櫃內盡量把銅線的 scale-up 域做大。交換器端，在交換器 radix 和面板功率密度最吃緊的地方採用 CPO，因為 CPO 交換器已經開始量產，前提是雷射是外接、可現場更換的。網卡和 leaf 端維持可插拔模組：短距、受控、單一廠商的連線用 LPO 或半重定時的 LRO，長距離或多廠商連線用完整 DSP 模組。建立連線健康遙測、錯誤計數和故障前偵測，讓 flap 的連線在搞垮 job 之前先被排除，並為之後世代的 1.6T 模組和更靠近 GPU 的光 I/O 做規劃。"
      ],
      "key": [
       "Copper inside, CPO on switches with external lasers, pluggables at the edge, and link-health telemetry.",
       "機櫃內用銅、交換器用外接雷射的 CPO、邊緣用可插拔模組，再加上連線健康遙測。"
      ],
      "trap": [
       "Picking one technology for every link in the cluster.",
       "整個叢集所有連線都只選一種技術。"
      ]
     }
    ]
   },
   {
    "id": "power-cap",
    "px": "rack",
    "part": "pdu",
    "title": [
     "How do you power-cap and oversubscribe AI racks, and why do synchronized GPU power swings worry the grid?",
     "AI 機櫃要怎麼做功率上限和超額配置？為什麼 GPU 同步的功率擺盪會讓電網擔心？"
    ],
    "why": [
     "It checks whether you connect workload behavior to electrical infrastructure, from breakers and PDUs up to utility-scale dynamics.",
     "看你能不能把工作負載行為連到電力基礎設施，從斷路器、PDU 一路到電網等級的動態。"
    ],
    "wrap": [
     "Oversubscription works because racks rarely hit nameplate together: if p99 is about 80 percent, a 10 MW hall goes from about 76 to 96 racks of about 130 kW, about 25 percent more compute, with caps to stay under the breaker. AI training breaks the averaging because GPUs run in lockstep: 100k GPUs swinging about 0.7 kW is about 70 MW within 100 ms every step, and caps limit peaks, not swings. Partial caps create stragglers, control loops must beat trip curves, and restarts need staging. I would layer defenses by time scale: GPU smoothing and rack storage, site batteries with job-aware control, and grid-compliant 800 V DC design.",
     "超額配置可行，是因為機櫃很少同時到達銘牌值：若 p99 約 80%，10 MW 機房可以從約 76 櫃增加到 96 櫃 130 kW 機櫃，多約 25% 算力，再用功率上限確保不超過斷路器。AI 訓練打破了平均效應，因為 GPU 步調一致：10 萬顆 GPU 每顆擺盪約 0.7 kW，每一步都在 100 ms 內變動約 70 MW，而上限只能壓峰值、壓不住擺盪。只限制部分節點會產生拖後腿，控制迴路要比跳脫曲線快，重啟要分批。我會依時間尺度分層防禦：GPU 平滑和機櫃儲能、園區電池加感知 job 的控制，以及符合電網要求的 800 V DC 設計。"
    ],
    "layers": [
     {
      "q": [
       "How do you power-cap and oversubscribe AI racks, and why do synchronized GPU power swings worry the grid?",
       "AI 機櫃要怎麼做功率上限和超額配置？為什麼 GPU 同步的功率擺盪會讓電網擔心？"
      ],
      "a": [
       "Facilities provision power by nameplate or measured peak, but real racks rarely draw nameplate at the same time, so oversubscription fits more racks on the same feed and relies on capping, rack or node power limits enforced by the BMC, PDU telemetry and GPU power limits, to stay under the breaker if many peak together. AI training is different from traditional load because thousands of GPUs run in lockstep: they all compute, then all communicate or wait, so power rises and falls together by hundreds of watts per GPU within tens of milliseconds, and at cluster scale that is a swing of tens of megawatts.",
       "機房依銘牌值或實測峰值來配電，但實際上機櫃很少同時吃到銘牌值，所以超額配置可以在同一條饋線上放更多機櫃，靠功率上限，也就是 BMC 執行的機櫃或節點功率限制、PDU 遙測和 GPU 功率限制，確保大家同時衝高時不會超過斷路器。AI 訓練和傳統負載不同，因為幾千顆 GPU 步調一致：大家一起算、再一起通訊或等待，所以功率在幾十毫秒內一起上下擺盪，每顆 GPU 差好幾百瓦，放大到叢集就是幾十 MW 的擺盪。"
      ],
      "key": [
       "Oversubscribe on statistics and enforce with caps; AI breaks the statistics by synchronizing load.",
       "超額配置靠統計，用功率上限來保護；AI 因為負載同步，打破了這個統計假設。"
      ],
      "trap": [
       "Assuming loads average out, which is exactly the assumption synchronized training violates.",
       "假設負載會互相平均掉，而這正是同步訓練會破壞的假設。"
      ]
     },
     {
      "q": [
       "Can't the UPS or the GPU's own power limit just absorb those swings?",
       "UPS 或 GPU 自己的功率限制不就能吸收這些擺盪了？"
      ],
      "a": [
       "Only partly. A GPU power limit caps the peak, but it does not raise the trough, so the swing between compute and communication phases remains. A double-conversion UPS isolates the load somewhat, but many AI halls minimize UPS coverage for cost and efficiency, and repeated deep cycling wears batteries; some UPS designs also pass fast load changes through to the input. Generators and the grid see the ramp, and large synchronized swings at roughly 0.1 to a few Hz can excite generator shaft torsional modes or upset local frequency and voltage. So you need deliberate smoothing, not just a cap.",
       "只能部分做到。GPU 功率限制壓得住峰值，但拉不高谷底，所以運算和通訊階段之間的擺盪還在。雙轉換式 UPS 可以隔離一部分，但很多 AI 機房為了成本和效率盡量減少 UPS 覆蓋，而反覆深度充放電也會傷電池；有些 UPS 設計還會把快速的負載變化直接傳到輸入端。發電機和電網會看到這些斜率，約 0.1 到幾 Hz 的大規模同步擺盪可能激發發電機軸的扭轉模態，或擾動當地的頻率和電壓。所以需要刻意做平滑，而不只是設上限。"
      ],
      "key": [
       "A cap limits peak, not swing; you need to smooth the trough too.",
       "上限只能限制峰值，不能限制擺盪；谷底也要一起平滑。"
      ],
      "trap": [
       "Believing the UPS fully decouples the grid from the load in every design.",
       "以為所有設計的 UPS 都能把電網和負載完全隔開。"
      ]
     },
     {
      "q": [
       "Give me numbers: oversubscription gain and the cluster-level swing.",
       "給我數字：超額配置能多放多少，以及叢集層級的擺盪有多大。"
      ],
      "a": [
       "Illustratively, a 10 MW hall with about 130 kW nameplate racks fits about 76 racks by nameplate. If measured p99 rack power is about 80 percent of nameplate, about 104 kW, and capping guarantees that ceiling, you fit about 96 racks, roughly 25 percent more compute on the same infrastructure, which is worth a lot when power is the scarce resource. For the swing, 100,000 GPUs dropping about 0.7 kW each between compute and communication is about 70 MW changing within about 100 ms, repeating every training step, and a checkpoint stall or job crash can drop the whole cluster load, often more than 100 MW including the rest of the system, in seconds.",
       "舉例：一個 10 MW 的機房，機櫃銘牌約 130 kW，照銘牌只能放約 76 櫃。如果實測 p99 機櫃功率約為銘牌的 80%，約 104 kW，且功率上限保證不超過這個值，就可以放約 96 櫃，同樣的基礎設施多約 25% 的算力，在電力是稀缺資源時非常值錢。至於擺盪，10 萬顆 GPU 在運算和通訊之間每顆掉約 0.7 kW，就是約 70 MW 在約 100 ms 內變化，每個訓練步驟都重複一次；而 checkpoint 停頓或 job 當掉，可能在幾秒內讓整個叢集的負載、連同其他系統往往超過 100 MW，一起掉下來。"
      ],
      "key": [
       "Compute racks by nameplate versus p99, and size the swing as GPUs times delta power over its time scale.",
       "比較照銘牌和照 p99 能放幾櫃，並用 GPU 數乘功率差、加上時間尺度估算擺盪。"
      ],
      "trap": [
       "Giving only a percentage gain without the time scale of the swing, which is what the grid cares about.",
       "只給百分比收益，沒講擺盪的時間尺度，而電網在意的正是這個。"
      ]
     },
     {
      "q": [
       "What are the limits and failure modes of capping in a training cluster?",
       "在訓練叢集裡做功率上限，有哪些限制和失效模式？"
      ],
      "a": [
       "Capping a synchronous job is subtle: if only some nodes are capped, they become stragglers and the whole job slows to their pace, so caps must be uniform or job-aware. Performance per watt is nonlinear, so a 20 percent cap might cost only about 5 to 10 percent throughput, but the exact curve depends on whether the workload is compute- or memory-bound. Control loops must be faster than breaker trip curves, which tolerate modest overload for seconds to minutes, while GPU limiters act in milliseconds and rack controllers in about a second; a slow or failed control loop, or stale BMC telemetry, can let a feed trip. Restarts are dangerous too: after an outage, thousands of GPUs ramping at once create a synchronized inrush, so you stage the restart.",
       "同步 job 的功率上限很微妙：如果只限制部分節點，它們就變成拖後腿的節點，整個 job 都被拖到它們的速度，所以上限必須一致或能感知 job。每瓦效能是非線性的，限制 20% 可能只損失約 5% 到 10% 吞吐量，但實際曲線要看工作負載是受限於運算還是記憶體。控制迴路必須比斷路器的跳脫曲線快；斷路器能容忍輕微過載幾秒到幾分鐘，而 GPU 限制器反應在毫秒級、機櫃控制器約 1 秒；控制迴路太慢或失效，或 BMC 遙測過期，都可能讓饋線跳脫。重新啟動也很危險：停電後幾千顆 GPU 同時拉升會造成同步湧浪，所以要分批重啟。"
      ],
      "key": [
       "Stragglers from non-uniform caps, nonlinear perf per watt, control-loop speed versus trip curves, and restart inrush.",
       "不一致的上限造成拖後腿、每瓦效能非線性、控制迴路速度對比跳脫曲線，以及重啟湧浪。"
      ],
      "trap": [
       "Capping individual nodes without realizing it slows the entire synchronous job.",
       "只限制個別節點，沒意識到這會拖慢整個同步 job。"
      ]
     },
     {
      "q": [
       "As the architect of a gigawatt-class AI campus, how do you handle this?",
       "如果你是 GW 等級 AI 園區的架構師，你會怎麼處理？"
      ],
      "a": [
       "Layer the defenses by time scale. At milliseconds, GPU and rack power smoothing, firmware that sets a power floor and ramp-rate limits, plus rack-level energy storage such as capacitors or battery backup units that fill troughs. At seconds to minutes, site battery storage and job-aware power management that coordinates caps across a job, staggers checkpoints and restarts, and can do demand response. At the facility level, design to utility interconnection requirements on ramp rates and ride-through, and move toward higher-voltage DC distribution, such as 800 V DC, where storage integrates more naturally. I would treat the cluster as a grid-interactive load with a power budget that the scheduler respects, not as an unmanaged consumer.",
       "依時間尺度分層防禦。毫秒級：GPU 和機櫃的功率平滑、設定功率下限和斜率限制的韌體，再加上機櫃層級的儲能，例如電容或 BBU 來填補谷底。秒到分鐘級：園區電池儲能，以及能感知 job 的電源管理，對整個 job 協調上限、錯開 checkpoint 和重啟，並能參與需量反應。機房層級：依電力公司對斜率和低電壓穿越（ride-through）的併網要求來設計，並往 800 V DC 這類高壓直流配電發展，讓儲能更自然地整合進來。我會把叢集當成會跟電網互動、排程器會遵守功率預算的負載，而不是不受管控的用電戶。"
      ],
      "key": [
       "Defense by time scale: smoothing and rack storage, site storage and job-aware control, utility-compliant design.",
       "依時間尺度防禦：平滑和機櫃儲能、園區儲能和感知 job 的控制，以及符合電網要求的設計。"
      ],
      "trap": [
       "Proposing only bigger breakers or more UPS without addressing ramp rate and synchronization.",
       "只提議加大斷路器或多放 UPS，沒處理斜率和同步問題。"
      ]
     }
    ]
   },
   {
    "id": "glasses-split",
    "px": "glasses",
    "part": "g_soc",
    "title": [
     "Why do camera AI glasses split compute between the glasses, the phone and the cloud?",
     "為什麼相機 AI 眼鏡要把運算拆到眼鏡、手機和雲端三個地方？"
    ],
    "why": [
     "It tests whether you start from the binding constraint, heat and energy on the face, and derive the system partition from it instead of from chip marketing.",
     "看你會不會從真正卡住的限制，也就是臉上的散熱和電量出發，推導出系統怎麼切，而不是從晶片規格表出發。"
    ],
    "wrap": [
     "Camera glasses split compute because the face can shed only about 1 W, from h·A·ΔT with 10 W/m²K, 70 cm² and 12 K, and the battery holds well under 1 Wh. A phone-class SoC at 5 W would drain that in 12 minutes and burn the temples. So the glasses capture, encode and run tiny always-on models, the phone relays and handles mid-size work, and the cloud runs large models, at the cost of radio energy, about 1 to 2 s latency, phone-OS dependency and privacy. The direction is milliwatt edge filtering, split models and per-feature energy budgets with graceful offline behavior.",
     "相機眼鏡要拆運算，是因為臉上只能散約 1 W（h·A·ΔT，10 W/m²K、70 cm²、12 K），電池又不到 1 Wh。手機等級 SoC 跑 5 W，12 分鐘就沒電、鏡腳還會燙。所以眼鏡負責拍攝、編碼和極小的 always-on 模型，手機負責中繼和中等運算，雲端跑大模型，代價是無線能耗、約 1 到 2 秒延遲、對手機 OS 的依賴和隱私。方向是 mW 等級的邊緣過濾、跨層拆分模型，以及以功能為單位的能量預算和離線降級。"
    ],
    "layers": [
     {
      "q": [
       "Why do camera AI glasses split compute between the glasses, the phone and the cloud?",
       "為什麼相機 AI 眼鏡要把運算拆到眼鏡、手機和雲端三個地方？"
      ],
      "a": [
       "Glasses weigh around 50 g, carry a battery of roughly 0.5 to 1 Wh, and sit directly on the skin, so sustained dissipation has to stay around 1 W or less to keep the touch surface below about 40 to 43 degrees C. A large multimodal model needs tens of GB of memory and tens to hundreds of watts, which is impossible on the head. So the glasses do sensing, capture, ISP, encoding, wake word and small models; the phone handles connectivity, transcoding and mid-size work; the cloud runs the big models.",
       "眼鏡大約 50 g，電池大約 0.5 到 1 Wh，而且直接貼在皮膚上，持續散熱必須壓在約 1 W 以下，接觸面才能維持在約 40 到 43°C 以下。大型多模態模型需要幾十 GB 記憶體和幾十到幾百瓦，戴在頭上根本不可能。所以眼鏡負責感測、拍攝、ISP、編碼、wake word 和小模型；手機負責連網、轉檔和中等運算；雲端跑大模型。"
      ],
      "key": [
       "The partition is set by skin-temperature heat limit, battery energy and memory, not by chip capability.",
       "切分是由皮膚溫度散熱上限、電池能量和記憶體決定的，不是由晶片算力決定。"
      ],
      "trap": [
       "Saying the glasses chip is just too weak misses that even a strong chip could not run sustained on 1 W and 1 Wh.",
       "只說「眼鏡的晶片太弱」，沒看到就算放強晶片，在 1 W、1 Wh 的限制下也撐不住。"
      ]
     },
     {
      "q": [
       "Phone SoCs already run 7B models locally. Why not put a phone-class SoC in the glasses and drop the phone?",
       "手機 SoC 都已經能在本機跑 7B 模型了，為什麼不直接把手機等級的 SoC 塞進眼鏡、不要手機？"
      ],
      "a": [
       "The premise confuses capability with sustainability. A phone sustains about 3 to 5 W with a 15 to 19 Wh battery and a large back surface to spread heat; the glasses have about one twentieth of the energy and a fraction of the area. At 5 W a 1 Wh battery is empty in 12 minutes and the temples get uncomfortably hot within a minute or two. A 7B model at 4-bit also needs about 4 GB of DRAM, whose refresh and access power alone eat a large share of the glasses budget.",
       "這個前提把「做得到」和「撐得住」混在一起了。手機能持續跑約 3 到 5 W，靠的是 15 到 19 Wh 的電池和一整片背蓋散熱；眼鏡的能量大約只有手機的二十分之一，散熱面積也小很多。5 W 下 1 Wh 電池 12 分鐘就沒電，鏡腳一兩分鐘就燙到不舒服。7B 模型用 4-bit 也要約 4 GB DRAM，光是 refresh 和存取功耗就吃掉眼鏡預算的一大塊。"
      ],
      "key": [
       "Compare energy density and sustained thermal power, not peak TOPS.",
       "比的是能量和持續散熱功率，不是峰值 TOPS。"
      ],
      "trap": [
       "Agreeing that a bigger chip solves it, without computing minutes of battery life or skin temperature.",
       "直接同意「換大晶片就好」，卻沒算電池能撐幾分鐘、皮膚會多燙。"
      ]
     },
     {
      "q": [
       "Give me a back-of-envelope number for how much heat the frame can shed.",
       "那鏡框到底能散多少熱？給個估算。"
      ],
      "a": [
       "Use Q = h·A·ΔT. Natural convection plus radiation gives h around 10 W/m²K, the exposed frame area is maybe 60 to 80 cm², and you can allow about 10 to 12 K above ambient before the skin side gets uncomfortable. That is 10 × 0.007 × 12 ≈ 0.8 W, so roughly 1 W sustained. A 1080p or 4K video pipeline is already near that: sensor about 150 mW, ISP and encoder 300 to 500 mW, Wi-Fi 300 to 500 mW. That is why video capture is time-limited and why anything heavier must be offloaded.",
       "用 Q = h·A·ΔT。自然對流加輻射 h 大約 10 W/m²K，鏡框外露面積大約 60 到 80 cm²，溫升大約只能容許比環境高 10 到 12 K，皮膚那側才不會不舒服。算起來 10 × 0.007 × 12 ≈ 0.8 W，也就是持續約 1 W。1080p 或 4K 錄影光是 pipeline 就快到頂了：sensor 約 150 mW、ISP 加編碼 300 到 500 mW、Wi-Fi 300 到 500 mW。這就是為什麼錄影要限時，更重的運算一定得丟出去。"
      ],
      "key": [
       "Derive about 1 W from h·A·ΔT and show video already consumes it.",
       "用 h·A·ΔT 推出約 1 W，並指出錄影本身就快把它用完。"
      ],
      "trap": [
       "Quoting a chip TDP without any heat transfer estimate or link to skin comfort.",
       "只報晶片 TDP，沒有任何熱傳估算，也沒連到皮膚舒適度。"
      ]
     },
     {
      "q": [
       "So offload everything. What does offloading cost you, and how does it fail?",
       "那就全部丟出去算啊，offload 有什麼代價？會怎麼出問題？"
      ],
      "a": [
       "Offloading spends radio energy and adds latency: a 3 MB photo takes about 24 s over BLE at 1 Mbps but about 0.5 s over Wi-Fi at 50 Mbps, and a cloud visual question still needs roughly 1 to 2 s end to end, while voice interaction starts to feel slow past about 1 s. The phone link is a weak point: mobile OSes throttle or kill background apps, so features silently fail. Connectivity loss, privacy of images leaving the device, and cloud cost per query are the other failure modes. The design must degrade gracefully: wake word and capture work offline, uploads queue, and the user is told what is unavailable.",
       "Offload 要花無線傳輸的能量、還會增加延遲：3 MB 的照片走 BLE 1 Mbps 要約 24 秒，走 Wi-Fi 50 Mbps 只要約 0.5 秒；雲端看圖問答端到端還是要約 1 到 2 秒，而語音互動超過約 1 秒就會覺得卡。手機連線也是弱點：手機 OS 會限制或砍掉背景 app，功能就默默失效。斷線、影像離開裝置的隱私問題、每次查詢的雲端成本，也都是失效模式。設計上要能優雅降級：wake word 和拍照離線也能用，上傳排隊，並清楚告訴使用者哪些功能暫時不能用。"
      ],
      "key": [
       "Offload trades heat for radio energy, latency, phone-OS dependency and privacy; design graceful degradation.",
       "Offload 是拿散熱去換無線能耗、延遲、對手機 OS 的依賴和隱私風險，必須設計降級路徑。"
      ],
      "trap": [
       "Treating the cloud as free and always reachable, ignoring background-app limits on the phone.",
       "把雲端當成免費又永遠連得上，完全忽略手機背景 app 的限制。"
      ]
     },
     {
      "q": [
       "As the architect, where would you take this partition over the next few generations?",
       "如果你是架構師，接下來幾代這個切分你會往哪裡推？"
      ],
      "a": [
       "Push more first-pass intelligence onto the glasses, but only at milliwatts: an always-on island under about 10 mW for wake word, gestures and scene triggers, and an NPU that crops, compresses or embeds images so fewer bits leave the device. Split models naturally, with vision encoding near the sensor and the large language model in the cloud, and use the phone as a relay and mid-tier accelerator. Display glasses add waveguide and projector power, so some designs move heavy compute to a pocket puck. I would set an mWh budget per feature, define a clear contract between glasses, phone and cloud, and test every feature in the no-phone and no-network cases.",
       "把更多「第一手判斷」放到眼鏡上，但只能用 mW 等級：一個約 10 mW 以下的 always-on 區塊處理 wake word、手勢和場景觸發，再用 NPU 先裁切、壓縮或把影像轉成 embedding，讓傳出去的 bit 變少。模型自然拆開：視覺編碼靠近 sensor，大型語言模型留在雲端，手機當中繼和中階加速器。有顯示的眼鏡還要多算光波導和投影的功耗，所以有些設計把重運算移到口袋裡的運算盒。我會為每個功能訂 mWh 預算，明確定義眼鏡、手機、雲端之間的介面，並且每個功能都要測「沒手機」和「沒網路」的情況。"
      ],
      "key": [
       "Move filtering and compression to the edge at milliwatts, split models across tiers, and budget energy per feature.",
       "把過濾與壓縮用 mW 等級放到邊緣、模型跨層拆分，並以功能為單位做能量預算。"
      ],
      "trap": [
       "Predicting that future chips will simply run everything on the glasses ignores that the heat limit does not scale with process nodes.",
       "預測「以後晶片夠強就全部在眼鏡上跑」，忽略了散熱上限不會隨製程進步而變大。"
      ]
     }
    ]
   },
   {
    "id": "glasses-battery",
    "px": "glasses",
    "part": "g_battery",
    "title": [
     "How long will the battery in camera glasses last, and what drains it?",
     "相機眼鏡的電池能撐多久？到底是什麼最耗電？"
    ],
    "why": [
     "It checks whether you can turn mAh into Wh, separate average from peak draw, and build an energy budget per use case.",
     "看你會不會把 mAh 換成 Wh、分清楚平均和峰值電流，並且依使用情境做出能量預算。"
    ],
    "wrap": [
     "A camera-glasses cell is about 160 mAh at 3.85 V, roughly 0.6 Wh, so life is usable Wh over average power: about 14 h at 40 mW, 4 h at 140 mW. Peaks matter too, since a 1.2 W video burst is 2C on that cell and sags about 100 mV. A daily budget of idle floor, photos, audio, queries and ten minutes of video lands near 0.44 Wh, just fitting, with video and the idle floor dominating. Duty cycling the camera, Wi-Fi and BLE and using a low-power DSP cut the average at the cost of latency, and the future is finer power islands, per-feature budgets and the charging case as part of the system.",
     "相機眼鏡的電芯大約 160 mAh、3.85 V，約 0.6 Wh，續航就是可用 Wh 除以平均功耗：40 mW 約 14 小時，140 mW 約 4 小時。峰值也重要，1.2 W 錄影對這顆電芯是 2C，會掉約 100 mV。把待機、拍照、音訊、助理查詢和 10 分鐘錄影列成一天預算約 0.44 Wh，剛好塞得下，大宗是錄影和待機底噪。對相機、Wi-Fi、BLE 做 duty cycling、用低功耗 DSP 能壓低平均，代價是延遲；未來方向是更細的 power island、功能級預算，並把充電盒當成系統的一部分。"
    ],
    "layers": [
     {
      "q": [
       "How long will the battery in camera glasses last, and what drains it?",
       "相機眼鏡的電池能撐多久？到底是什麼最耗電？"
      ],
      "a": [
       "A typical cell is around 150 to 200 mAh at 3.85 V, so about 0.6 to 0.75 Wh, and maybe 90 percent of that is usable. Battery life is usable energy divided by average power: at 40 mW average you get about 14 hours, at 140 mW about 4 hours. The big consumers are camera plus ISP and video encoder, Wi-Fi bursts, speaker audio, and a display if there is one; underneath sits an idle floor from the BLE link, always-on mics and PMIC leakage.",
       "常見電芯大約 150 到 200 mAh、3.85 V，也就是約 0.6 到 0.75 Wh，可用大約 90%。續航就是可用能量除以平均功耗：平均 40 mW 大約 14 小時，平均 140 mW 大約 4 小時。耗電大戶是相機加 ISP 和影像編碼、Wi-Fi 傳輸、喇叭播音，有顯示器的話還有顯示器；底下還有一層待機底噪，來自 BLE 連線、always-on 麥克風和 PMIC 漏電。"
      ],
      "key": [
       "Battery life equals usable Wh divided by average power, and you must name the top consumers.",
       "續航 = 可用 Wh ÷ 平均功耗，而且要說得出耗電大戶是誰。"
      ],
      "trap": [
       "Answering with a single marketing hour number without any power breakdown.",
       "只回一個行銷用的時數，完全沒有功耗拆解。"
      ]
     },
     {
      "q": [
       "Can't we just compare mAh? A 160 mAh cell against a 5000 mAh phone tells you everything.",
       "直接比 mAh 不就好了？160 mAh 對 5000 mAh 的手機，一看就知道。"
      ],
      "a": [
       "Not quite. Energy is Wh, so cells at different voltages or behind different converters must be compared in Wh. More importantly, peak current matters for a tiny cell: a 1.2 W video burst pulls about 0.32 A, which is 2C for 160 mAh. With 200 to 300 mΩ internal resistance that sags the voltage by roughly 80 to 100 mV, can trigger brown-out near low charge or in the cold, heats the cell and delivers less than rated capacity, which is usually specified at about 0.2C.",
       "不完全對。能量要看 Wh，電壓不同或經過不同轉換器的電池要用 Wh 比。更重要的是小電芯的峰值電流：1.2 W 的錄影會拉約 0.32 A，對 160 mAh 來說就是 2C。電芯內阻約 200 到 300 mΩ，電壓會掉約 80 到 100 mV，低電量或低溫時可能觸發 brown-out，電芯還會發熱，實際能放出的容量也比標稱值少，標稱通常是在約 0.2C 下量的。"
      ],
      "key": [
       "Use Wh for energy and C-rate plus internal resistance for peak behavior.",
       "能量用 Wh，峰值行為要看 C-rate 和內阻。"
      ],
      "trap": [
       "Ignoring that a tiny cell at 2C sags, heats and loses usable capacity.",
       "忽略小電芯在 2C 下會壓降、發熱、可用容量變少。"
      ]
     },
     {
      "q": [
       "Build me a daily energy budget and show whether it fits.",
       "幫我做一天的能量預算，看塞不塞得下。"
      ],
      "a": [
       "Take 0.55 Wh usable. Idle floor of 8 mW for 16 h is about 0.13 Wh. Thirty photos at about 1 W for 2 s each is 60 J, about 17 mWh. One hour of music or calls at 100 mW is 0.1 Wh. Thirty assistant queries of 5 s at 400 mW is another 60 J, about 17 mWh. Ten minutes of video at 1.1 W is about 0.18 Wh. The total is about 0.44 Wh, which fits with roughly 20 percent margin, but doubling the video breaks the day, which is why the charging case carrying several extra charges is effectively part of the battery.",
       "假設可用 0.55 Wh。待機底噪 8 mW × 16 小時 ≈ 0.13 Wh。拍 30 張照片，每張約 1 W × 2 秒，共 60 J，約 17 mWh。聽音樂或通話 1 小時 × 100 mW = 0.1 Wh。問 30 次助理，每次 5 秒 × 400 mW，又是 60 J，約 17 mWh。錄影 10 分鐘 × 1.1 W ≈ 0.18 Wh。加總約 0.44 Wh，大約留 20% 餘裕；但錄影時間加倍就撐不過一天，所以能額外充好幾次的充電盒，實際上就是電池的一部分。"
      ],
      "key": [
       "A per-activity budget in mWh shows video and the idle floor dominate.",
       "用 mWh 逐項列出，會看到錄影和待機底噪是大宗。"
      ],
      "trap": [
       "Multiplying peak power by hours, or forgetting the idle floor that runs all day.",
       "拿峰值功耗乘時數，或忘了整天都在跑的待機底噪。"
      ]
     },
     {
      "q": [
       "How do you cut that with duty cycling, and what breaks when you do?",
       "用 duty cycling 怎麼省？這樣做又會壞在哪？"
      ],
      "a": [
       "Power the camera sensor only on capture, keep Wi-Fi off except for batched bursts, stretch the BLE connection interval from about 30 ms to about 500 ms when idle, and run wake word on a 1 to 2 mW DSP instead of the application processor. The costs are latency and overhead: a cold camera start takes about 300 to 500 ms, so you may miss the moment, and every Wi-Fi association burns about 1 to 3 s of power, so tiny transfers are not worth it. Other limits are cell aging to about 80 percent capacity after a few hundred cycles, cold-weather capacity loss, and no charging above about 45 degrees C.",
       "相機 sensor 只在拍照時上電、Wi-Fi 平常關掉只在批次傳輸時打開、閒置時把 BLE connection interval 從約 30 ms 拉長到約 500 ms、wake word 交給 1 到 2 mW 的 DSP 而不是主處理器。代價是延遲和額外開銷：相機冷啟動要約 300 到 500 ms，可能錯過瞬間；每次 Wi-Fi 連線要燒約 1 到 3 秒的電，小檔案不划算。其他限制還有電芯幾百次循環後剩約 80% 容量、低溫容量下降，以及超過約 45°C 不能充電。"
      ],
      "key": [
       "Duty cycling trades wake-up latency and reconnection energy for a lower average.",
       "Duty cycling 是拿喚醒延遲和重連能耗去換更低的平均功耗。"
      ],
      "trap": [
       "Claiming duty cycling is free, without mentioning cold-start latency or Wi-Fi setup cost.",
       "說 duty cycling 沒有代價，沒提冷啟動延遲和 Wi-Fi 建立連線的成本。"
      ]
     },
     {
      "q": [
       "Where is battery tech and power architecture heading for this class of device?",
       "這類裝置的電池和電源架構接下來往哪走？"
      ],
      "a": [
       "Silicon-anode and stacked cells add perhaps 10 to 20 percent energy density, and splitting cells across both temples improves weight balance. The bigger wins are architectural: finer power islands, near-threshold always-on domains, hardware video encode instead of software, and moving transcoding to the phone. I would give every feature an mWh budget, instrument each rail in prototypes, make the OS scheduler energy-aware, and treat the charging case as a first-class part of the battery system.",
       "矽負極和堆疊式電芯大約能多 10% 到 20% 能量密度，兩邊鏡腳各放一顆電芯也能平衡重量。更大的收益在架構：更細的 power island、近閾值電壓的 always-on 區塊、用硬體做影像編碼、把轉檔丟給手機。我會給每個功能訂 mWh 預算，在原型上量每一條電源軌，讓 OS 的排程器具備能耗意識，並把充電盒當成電池系統的正式一環。"
      ],
      "key": [
       "Chemistry gives tens of percent; architecture and per-feature budgeting give more.",
       "電池化學只能多幾十個百分比，架構和功能級預算才是大頭。"
      ],
      "trap": [
       "Waiting for a breakthrough battery instead of designing the power architecture.",
       "只等電池技術突破，不去設計電源架構。"
      ]
     }
    ]
   },
   {
    "id": "glasses-radio",
    "px": "glasses",
    "part": "g_wifi",
    "title": [
     "Should the glasses use BLE or Wi-Fi to send photos, video and audio to the phone?",
     "眼鏡傳照片、影片和聲音給手機，要用 BLE 還是 Wi-Fi？"
    ],
    "why": [
     "It tests whether you reason in energy per bit and fixed setup cost rather than in radio power alone, and whether you know coexistence problems.",
     "看你是用「每 bit 能量」和「固定建立成本」來想，而不是只看射頻功率，以及懂不懂共存問題。"
    ],
    "wrap": [
     "Use both: BLE as an always-on control plane at under 1 mW idle, Wi-Fi as an on-demand data plane. BLE draws less power but at about 1 Mbps with the SoC awake it costs 30 to 40 nJ per bit, versus about 5 to 8 nJ per bit for Wi-Fi. A 3 MB photo is about 1 J over BLE but about 0.6 J over Wi-Fi including association, and the break-even is around 1 MB, so small items and compressed voice go over BLE and media is batched to Wi-Fi. The hard parts are 2.4 GHz coexistence, head detuning, SAR and phone-OS restrictions; the future is TWT, LE Audio, stronger compression and coexistence designed in.",
     "兩個都用：BLE 當閒置不到 1 mW 的 always-on 控制平面，Wi-Fi 當按需開啟的資料平面。BLE 功率雖低，但約 1 Mbps 加上 SoC 醒著，每 bit 約 30 到 40 nJ，Wi-Fi 只要約 5 到 8 nJ。3 MB 照片走 BLE 約 1 J，走 Wi-Fi 連同連線約 0.6 J，損益平衡點約 1 MB，所以小東西和壓縮語音走 BLE，媒體批次走 Wi-Fi。難點是 2.4 GHz 共存、頭部失諧、SAR 和手機 OS 限制；未來方向是 TWT、LE Audio、更強的壓縮，以及一開始就把共存設計進去。"
    ],
    "layers": [
     {
      "q": [
       "Should the glasses use BLE or Wi-Fi to send photos, video and audio to the phone?",
       "眼鏡傳照片、影片和聲音給手機，要用 BLE 還是 Wi-Fi？"
      ],
      "a": [
       "Both, for different jobs. BLE is the always-on control link for commands, notifications, sensor events and compressed voice, idling at tens of microwatts to about 1 mW. Wi-Fi, usually peer-to-peer or joined to the phone, is brought up on demand for bulk media: it draws about 200 to 500 mW active but moves tens of Mbps. Audio for calls and music typically uses Bluetooth audio profiles or LE Audio.",
       "兩個都要，各做不同的事。BLE 是 always-on 的控制通道，負責指令、通知、感測事件和壓縮過的語音，閒置時只要幾十 µW 到約 1 mW。Wi-Fi 通常是 P2P 或連到手機，需要時才開，用來搬大量媒體：工作時約 200 到 500 mW，但能跑到幾十 Mbps。通話和音樂一般走藍牙音訊 profile 或 LE Audio。"
      ],
      "key": [
       "BLE as always-on control plane, Wi-Fi as on-demand data plane.",
       "BLE 當 always-on 控制平面，Wi-Fi 當按需開啟的資料平面。"
      ],
      "trap": [
       "Picking one radio for everything without separating control from bulk data.",
       "只選一種無線，沒有把控制和大量資料分開。"
      ]
     },
     {
      "q": [
       "BLE uses far less power. Isn't it more efficient to send everything over BLE?",
       "BLE 功耗低很多，全部走 BLE 不是更省嗎？"
      ],
      "a": [
       "Lower power is not lower energy. Practical BLE throughput to a phone is about 1 Mbps, and the whole glasses SoC must stay awake for the transfer, so system power is maybe 30 to 40 mW, or about 30 to 40 nJ per bit. Wi-Fi at about 400 mW and 50 to 80 Mbps is about 5 to 8 nJ per bit, several times better, and it finishes quickly so the system can sleep. BLE wins only for small payloads, where Wi-Fi's fixed association cost dominates.",
       "功率低不等於能量低。實際上 BLE 傳到手機大約 1 Mbps，而且整個眼鏡 SoC 在傳輸期間都得醒著，系統功耗大約 30 到 40 mW，也就是每 bit 約 30 到 40 nJ。Wi-Fi 約 400 mW、50 到 80 Mbps，每 bit 約 5 到 8 nJ，好好幾倍，而且很快傳完系統就能睡。BLE 只有在小資料時才贏，因為那時 Wi-Fi 的固定連線成本佔大宗。"
      ],
      "key": [
       "Compare energy per bit including the host staying awake.",
       "比每 bit 能量，而且要算主系統醒著的功耗。"
      ],
      "trap": [
       "Comparing radio power in milliwatts without multiplying by transfer time.",
       "只比射頻幾 mW，沒乘上傳輸時間。"
      ]
     },
     {
      "q": [
       "Put numbers on a photo, a one-minute video and the break-even point.",
       "用數字算一張照片、一分鐘影片，還有兩者的損益平衡點。"
      ],
      "a": [
       "A 3 MB photo is 24 Mbit. Over BLE at 1 Mbps it takes 24 s at about 40 mW, roughly 1 J. Over Wi-Fi, association takes about 1.5 s at 250 mW (0.375 J) plus 0.5 s at 400 mW to transfer (0.2 J), roughly 0.6 J and much faster. A one-minute 1080p clip at 10 Mbps is 600 Mbit: 10 minutes over BLE, impractical, versus about 12 s and 5 J over Wi-Fi. Break-even is where 0.375 J of setup equals 40 nJ per bit, about 9 Mbit or around 1 MB, so small items go over BLE and media is batched for Wi-Fi. Voice at 16 kHz is 256 kbps raw but only 24 to 32 kbps with Opus or LC3, easy for BLE.",
       "3 MB 照片是 24 Mbit。走 BLE 1 Mbps 要 24 秒，約 40 mW，大約 1 J。走 Wi-Fi，連線約 1.5 秒 × 250 mW（0.375 J），再加傳輸 0.5 秒 × 400 mW（0.2 J），約 0.6 J，而且快很多。一分鐘 1080p 影片以 10 Mbps 算是 600 Mbit：BLE 要 10 分鐘，不實際；Wi-Fi 約 12 秒、5 J。損益平衡點是 0.375 J 的建立成本等於每 bit 40 nJ 的時候，約 9 Mbit，也就是 1 MB 左右；所以小東西走 BLE，媒體批次走 Wi-Fi。語音 16 kHz 原始是 256 kbps，用 Opus 或 LC3 壓到 24 到 32 kbps，BLE 輕鬆傳。"
      ],
      "key": [
       "Include Wi-Fi association energy and find the roughly 1 MB crossover.",
       "要算進 Wi-Fi 連線的能量，找出約 1 MB 的交叉點。"
      ],
      "trap": [
       "Ignoring the fixed setup cost, which makes Wi-Fi look better than it is for small payloads.",
       "忽略固定建立成本，讓 Wi-Fi 在小資料時看起來比實際好。"
      ]
     },
     {
      "q": [
       "What goes wrong in practice when both radios run on a frame next to the head?",
       "兩個無線都放在貼著頭的鏡框上，實際會出什麼問題？"
      ],
      "a": [
       "BLE and 2.4 GHz Wi-Fi share the band and often one antenna on a combo chip, so they must time-share through packet traffic arbitration; a Wi-Fi burst can cause audio dropouts. Moving Wi-Fi to 5 GHz separates the bands but loses range and suffers more from head absorption. The head detunes small antennas and SAR limits cap transmit power. On the phone side, joining the glasses' access point can cut the phone's own internet, and mobile OSes restrict background Wi-Fi, which are common user-facing failures. BLE latency is also a trade-off: connection intervals range from 7.5 ms to seconds.",
       "BLE 和 2.4 GHz Wi-Fi 共用頻段，combo 晶片上常常還共用一根天線，所以要靠 PTA 做分時仲裁；Wi-Fi 一爆量，音訊就可能斷。把 Wi-Fi 移到 5 GHz 可以分開頻段，但距離變短、被頭部吸收更嚴重。頭會讓小天線失諧，SAR 限制也壓住發射功率。手機那端，連上眼鏡的 AP 可能讓手機自己斷網，手機 OS 又限制背景 Wi-Fi，這些都是使用者常碰到的問題。BLE 延遲也是取捨：connection interval 從 7.5 ms 到好幾秒都有。"
      ],
      "key": [
       "Coexistence arbitration, body detuning, SAR and phone-OS behavior are the real limits.",
       "共存仲裁、人體失諧、SAR 和手機 OS 行為才是真正的限制。"
      ],
      "trap": [
       "Treating the link as a clean lab channel and ignoring the phone side.",
       "把連線當成實驗室的乾淨通道，忽略手機那一端。"
      ]
     },
     {
      "q": [
       "As architect, how would you design the link for the next generation?",
       "身為架構師，下一代的連線你會怎麼設計？"
      ],
      "a": [
       "Keep BLE as a permanently connected control plane and bring Wi-Fi up as a data plane only for batched transfers, with cached credentials and fast reconnect to shrink the setup cost. Use Wi-Fi 6 or 7 target wake time so the glasses can sleep between scheduled service periods, and LE Audio with LC3 for lower-power voice. Compress harder on device, for example HEVC instead of AVC, to cut bits. Design antenna placement and coexistence from day one, and test with real phones in background states rather than only in the lab.",
       "BLE 維持永遠連著的控制平面，Wi-Fi 只在批次傳輸時才拉起當資料平面，並快取憑證、快速重連，壓低建立成本。用 Wi-Fi 6 或 7 的 TWT 讓眼鏡在排定的服務時段之間睡覺，用 LE Audio 和 LC3 降低語音功耗。在裝置上壓縮得更狠，例如用 HEVC 取代 AVC，減少 bit 數。天線位置和共存從第一天就設計進去，並且要用真實手機在背景狀態下測，而不是只在實驗室測。"
      ],
      "key": [
       "Control plane on BLE, batched data plane on Wi-Fi with TWT, fewer bits, and coexistence designed in.",
       "BLE 控制平面、Wi-Fi 批次資料平面加 TWT、減少 bit 數、共存從一開始就設計。"
      ],
      "trap": [
       "Proposing a newer radio standard as the whole answer without changing traffic patterns.",
       "只說換新的無線標準，卻不改流量模式。"
      ]
     }
    ]
   },
   {
    "id": "glasses-mics",
    "px": "glasses",
    "part": "g_mics",
    "title": [
     "Why do the glasses have several microphones instead of one?",
     "為什麼眼鏡要放好幾顆麥克風，不能一顆就好？"
    ],
    "why": [
     "It probes whether you understand spatial filtering, its physical limits from array size, and why always-on listening needs a separate low-power path.",
     "看你懂不懂空間濾波、陣列尺寸帶來的物理限制，以及為什麼 always-on 聆聽需要獨立的低功耗路徑。"
    ],
    "wrap": [
     "Several mics give spatial information: the mouth sits at a fixed spot about 9 cm away, so you can beamform toward it and reject bystanders, which single-channel ML cannot do because talkers share a spectrum. A 2 cm pair has only 58 µs of delay and aliases above about 8.6 kHz, so low-frequency directivity needs well-matched mics; 4 to 5 mics can give 10 to 15 dB against directional noise. Always-on listening must run on a 1.5 to 2 mW DSP island, about 5 percent of the battery, instead of the application processor. Wind, echo and drift are the failure modes, and the direction is neural spatial filters, VPU fusion and local processing.",
     "多顆麥克風提供空間資訊：嘴巴固定在約 9 cm 外，可以把波束對準它、壓掉旁人，這是單通道 ML 做不到的，因為說話者頻譜都一樣。2 cm 的一對麥克風延遲只有 58 µs，約 8.6 kHz 以上會混疊，低頻指向性需要匹配良好的麥克風；4 到 5 顆對方向性噪音可壓 10 到 15 dB。Always-on 聆聽必須跑在 1.5 到 2 mW 的 DSP 小島上，約佔電池 5%，不能用主處理器。風噪、回音和飄移是失效模式，方向是神經空間濾波、VPU 融合和本機處理。"
    ],
    "layers": [
     {
      "q": [
       "Why do the glasses have several microphones instead of one?",
       "為什麼眼鏡要放好幾顆麥克風，不能一顆就好？"
      ],
      "a": [
       "With four or five MEMS mics on the frame you can beamform toward the wearer's mouth, which sits at a fixed, known position about 8 to 10 cm away, and suppress sound from other directions. Multiple mics also let you tell the wearer's near-field voice from a bystander's far-field voice, detect wind by low coherence between mics, and record spatial audio for video. One mic can only filter by spectrum and timing, not by direction.",
       "鏡框上放四到五顆 MEMS 麥克風，就能把波束對準配戴者的嘴巴；嘴巴的位置固定且已知，大約在 8 到 10 cm 外，其他方向的聲音就能壓下去。多顆麥克風還能分辨配戴者的近場聲音和旁人的遠場聲音、用麥克風間的低相關性偵測風噪，也能為影片錄空間音訊。一顆麥克風只能用頻譜和時間特徵濾，沒辦法用方向濾。"
      ],
      "key": [
       "Multiple mics add spatial information; the mouth is a fixed look direction.",
       "多顆麥克風提供空間資訊，而嘴巴是固定的目標方向。"
      ],
      "trap": [
       "Saying more mics just means louder or redundant pickup.",
       "說多顆麥克風只是收音比較大聲或是備援。"
      ]
     },
     {
      "q": [
       "Modern AI noise suppression is excellent. Isn't one good mic plus a neural network enough?",
       "現在 AI 降噪很強，一顆好麥克風加神經網路不就夠了？"
      ],
      "a": [
       "Single-channel ML suppression works on stationary or spectrally distinct noise, but another person talking next to you has the same spectrum as the wearer, so it cannot reliably tell whose voice it is. It also creates artifacts at low SNR. Spatial cues need at least two mics, so the robust design is a beamformer first, then an ML post-filter, often fused with a bone-conduction or voice-pickup accelerometer that only senses the wearer.",
       "單通道 ML 降噪對穩態或頻譜明顯不同的噪音有效，但旁邊有人講話，頻譜跟配戴者一樣，它沒辦法可靠分辨是誰的聲音，低 SNR 時還會產生失真。空間線索至少要兩顆麥克風，所以穩健的做法是先 beamforming、再接 ML 後處理，常常再融合只感測配戴者本人的骨傳導或加速度計 VPU。"
      ],
      "key": [
       "ML cannot separate same-spectrum talkers without spatial cues; combine beamforming and ML.",
       "沒有空間線索，ML 分不開頻譜相同的說話者；要 beamforming 加 ML。"
      ],
      "trap": [
       "Accepting that software can replace geometry.",
       "接受「軟體可以取代幾何」這個說法。"
      ]
     },
     {
      "q": [
       "Give me the numbers: spacing, delays, gain, and what always-on listening costs.",
       "給數字：麥克風間距、延遲、增益，還有 always-on 聆聽要多少電。"
      ],
      "a": [
       "Two mics 2 cm apart give a maximum delay of 0.02 / 343 ≈ 58 µs, under 3 samples at 48 kHz, and spatial aliasing above c / 2d ≈ 8.6 kHz. At 300 Hz the wavelength is 1.14 m, so a 2 cm array has little directivity at low frequency unless mics are matched within about 1 dB and a few degrees of phase. Simple two-mic delay-and-sum gives about 3 dB in diffuse noise; adaptive beamforming with 4 to 5 mics can reach roughly 10 to 15 dB against directional interferers. For always-on, one low-power digital mic is about 0.3 to 0.5 mW and a DSP with hardware VAD and wake word about 1 mW, so about 1.5 to 2 mW, or about 30 mWh over 16 h, about 5 percent of a 0.6 Wh battery. Doing it on the 50 mW application processor would need 0.8 Wh, more than the whole battery.",
       "兩顆麥克風相距 2 cm，最大延遲是 0.02 / 343 ≈ 58 µs，在 48 kHz 下不到 3 個 sample；空間混疊從 c / 2d ≈ 8.6 kHz 開始。300 Hz 的波長是 1.14 m，2 cm 陣列在低頻幾乎沒有指向性，除非麥克風匹配到約 1 dB、相位幾度以內。兩顆麥克風簡單 delay-and-sum 在擴散噪音下約 3 dB；4 到 5 顆做自適應 beamforming，對方向性干擾大約能壓 10 到 15 dB。Always-on 部分，一顆低功耗數位麥克風約 0.3 到 0.5 mW，DSP 加硬體 VAD 和 wake word 約 1 mW，合計約 1.5 到 2 mW，16 小時約 30 mWh，約 0.6 Wh 電池的 5%。如果交給 50 mW 的主處理器，要 0.8 Wh，比整顆電池還多。"
      ],
      "key": [
       "Array size versus wavelength limits low-frequency directivity; always-on must be milliwatts on a DSP island.",
       "陣列尺寸相對波長限制了低頻指向性；always-on 必須在 DSP 小島上用 mW 等級跑。"
      ],
      "trap": [
       "Claiming large beamforming gains at all frequencies from a centimeter-scale array.",
       "宣稱公分級陣列在所有頻率都有很大的 beamforming 增益。"
      ]
     },
     {
      "q": [
       "What breaks: wind, false wakes, and anything else?",
       "會壞在哪？風噪、誤喚醒，還有什麼？"
      ],
      "a": [
       "Wind is turbulence at each port, uncorrelated between mics and huge at low frequency, and beamformers amplify uncorrelated noise, so in wind you switch to the most sheltered mic or the voice-pickup sensor, reduce bandwidth, and rely on port mesh design. Wake word is a false-accept versus false-reject trade-off, often targeted around one false wake per day of audio. Speakers sit centimeters from the mics, so echo cancellation is mandatory. Sweat, dust and waterproof membranes attenuate or block ports, and mic mismatch drifts with age, which degrades beam nulls.",
       "風噪是每個開孔處的亂流，各麥克風之間不相關、低頻能量超大，而 beamformer 反而會放大不相關噪音；所以有風時要切到最遮蔽的那顆麥克風或 VPU、降低頻寬，並靠開孔網布設計。Wake word 是誤接受和誤拒絕的取捨，常見目標大約是每天一次誤喚醒。喇叭離麥克風只有幾公分，回音消除一定要做。汗水、灰塵和防水膜會衰減甚至堵住開孔，麥克風的匹配度也會隨老化飄移，讓 beam 的零點變差。"
      ],
      "key": [
       "Wind defeats beamforming, so you need detection and fallback; echo and mismatch also matter.",
       "風噪會打敗 beamforming，需要偵測加備援路徑；回音和匹配也很重要。"
      ],
      "trap": [
       "Assuming the beamformer helps in wind, when it usually makes it worse.",
       "以為 beamformer 對風噪有幫助，其實通常更糟。"
      ]
     },
     {
      "q": [
       "Where is this going, and what would you build?",
       "接下來往哪走？你會怎麼做？"
      ],
      "a": [
       "Neural spatial filters that learn from multichannel input, mic plus VPU fusion, on-device ASR on the NPU so audio need not leave the glasses, and hearing-assist modes that use the array to emphasize the person in front. Always-on power keeps falling with analog-domain VAD and sub-100 µW mic modes. I would build a dedicated always-on audio island with its own SRAM and power domain, add per-unit mic calibration in the factory, and keep wake-word audio local by design for privacy.",
       "用多通道輸入訓練的神經空間濾波、麥克風加 VPU 融合、在 NPU 上做本機 ASR 讓音訊不用離開眼鏡，以及利用陣列放大正前方說話者的助聽模式。Always-on 功耗也在持續下降，例如類比域 VAD 和 100 µW 以下的麥克風模式。我會做一個專屬的 always-on 音訊小島，有自己的 SRAM 和電源域；工廠做逐台麥克風校正；wake word 的音訊從設計上就留在本機，保護隱私。"
      ],
      "key": [
       "Dedicated low-power audio island, calibration, neural spatial filtering and local processing.",
       "專屬低功耗音訊小島、校正、神經空間濾波和本機處理。"
      ],
      "trap": [
       "Only saying better AI models, without the power domain or calibration story.",
       "只說「AI 模型更好」，沒提電源域和校正。"
      ]
     }
    ]
   },
   {
    "id": "privacy-led",
    "px": "glasses",
    "part": "g_led",
    "title": [
     "Why must the capture LED on camera glasses be tied to the hardware?",
     "為什麼相機眼鏡的錄影指示燈一定要跟硬體綁死？"
    ],
    "why": [
     "It tests threat modeling: whether you can turn a social trust requirement into a hardware interlock that software cannot override.",
     "考的是威脅建模：你能不能把一個社會信任的需求，轉成軟體無法繞過的硬體互鎖。"
    ],
    "wrap": [
     "The capture LED is a promise to bystanders that no light means no capture, so it must hold even if the main software is compromised. That means a hardware interlock: LED driven from the sensor rail or gated with sensor power by a ROM-based secure controller, sequenced so it lights before the first exposure. It costs only 15 to 30 mW, about 2 to 3 percent of the video pipeline. Physical tampering remains possible, so the threat model targets remote and software attackers, adds cover detection and fails closed if the LED is open. The direction is hardware-wired indicators plus signed content provenance.",
     "錄影 LED 是對旁人的承諾：燈不亮就沒在拍，所以主軟體被攻破時也必須成立。做法是硬體互鎖：LED 直接從 sensor 電源軌取電，或由跑 ROM 的安全控制器和 sensor 電源一起閘控，並安排時序讓燈在第一次曝光前就亮。它只花 15 到 30 mW，約錄影 pipeline 的 2% 到 3%。物理破壞仍然可能，所以威脅模型鎖定遠端和軟體攻擊者，加上遮蔽偵測，LED 開路時 fail-closed。方向是硬體直連指示燈加上簽章的內容來源證明。"
    ],
    "layers": [
     {
      "q": [
       "Why must the capture LED on camera glasses be tied to the hardware?",
       "為什麼相機眼鏡的錄影指示燈一定要跟硬體綁死？"
      ],
      "a": [
       "Bystanders cannot see the glasses being raised the way they see a phone, so the LED is the only signal to people who never consented. The promise has to be absolute: no light means no capture. If firmware alone drives the LED, a bug, a malicious update or a compromised app could record silently and the whole product category loses trust, and data-protection regulators and venues have already questioned whether a small LED is enough.",
       "旁人看得到別人舉起手機，卻看不到眼鏡在拍，所以 LED 是給沒有同意的人唯一的訊號。這個承諾必須是絕對的：燈沒亮就一定沒在拍。如果 LED 只由韌體控制，一個 bug、一次惡意更新或被入侵的 app 就能偷偷錄影，整個產品類別都會失去信任；資料保護主管機關和各種場所也已經在質疑一顆小 LED 夠不夠。"
      ],
      "key": [
       "The LED is a guarantee to non-users, so it must hold even if software is compromised.",
       "LED 是對非使用者的保證，所以軟體被攻破時也必須成立。"
      ],
      "trap": [
       "Describing the LED as a user notification feature rather than a bystander guarantee.",
       "把 LED 說成給使用者看的通知功能，而不是給旁人的保證。"
      ]
     },
     {
      "q": [
       "Why not just have firmware turn the LED on whenever the camera starts? Code review should be enough.",
       "為什麼不讓韌體在相機啟動時把燈打開就好？code review 應該就夠了吧？"
      ],
      "a": [
       "No. The application firmware is large and updatable, and any compromise of the main SoC breaks a software-only rule, which is exactly how older laptop webcam lights were shown to be bypassable. The guarantee has to live in a domain the main processor cannot override: derive the LED drive from the camera sensor's power rail or streaming signal, so powering the sensor physically lights the LED, or gate sensor power and LED together through a small secure controller with immutable ROM code.",
       "不夠。應用韌體很大又能更新，主 SoC 只要被攻破，純軟體的規則就破功了，早期筆電 webcam 指示燈就被證明可以這樣繞過。保證必須放在主處理器無法改寫的地方：讓 LED 的驅動直接來自相機 sensor 的電源軌或串流訊號，sensor 一上電燈就物理性地亮；或用一顆跑不可改 ROM 程式的小型安全控制器，同時控制 sensor 電源和 LED。"
      ],
      "key": [
       "Put the interlock below the main processor: rail-derived or secure-controller gated.",
       "互鎖要放在主處理器之下：從電源軌取電，或由安全控制器閘控。"
      ],
      "trap": [
       "Trusting code review or signed firmware as sufficient protection.",
       "以為 code review 或韌體簽章就足夠保護。"
      ]
     },
     {
      "q": [
       "Give me numbers: what does the LED cost, and how fast must the interlock be?",
       "給數字：LED 要花多少電？互鎖要多快？"
      ],
      "a": [
       "A daylight-visible LED at about 5 to 10 mA and about 2.8 V is 15 to 30 mW, only 2 to 3 percent of a roughly 1 W video pipeline, so there is no power excuse to dim it. Timing is the real requirement: a sensor takes tens of milliseconds from power-up to its first exposure, and a hardware path lights the LED in microseconds, so sequence the rails so the LED is on before sensor reset is released. A cover-detection photodiode sampled at about 10 Hz costs well under 1 mW.",
       "白天看得見的 LED 大約 5 到 10 mA、2.8 V，約 15 到 30 mW，只佔約 1 W 錄影 pipeline 的 2% 到 3%，所以沒有理由為了省電把它調暗。真正的要求在時序：sensor 從上電到第一次曝光要幾十 ms，硬體路徑點亮 LED 只要 µs，所以電源時序要安排成 LED 先亮、再釋放 sensor reset。用光二極體偵測燈有沒有被遮住，以約 10 Hz 取樣，功耗遠低於 1 mW。"
      ],
      "key": [
       "LED power is negligible; the interlock must light it before the first frame.",
       "LED 功耗可忽略；互鎖必須在第一張 frame 之前把燈點亮。"
      ],
      "trap": [
       "Arguing the LED is dimmed or blinked to save battery.",
       "辯稱為了省電把燈調暗或閃爍。"
      ]
     },
     {
      "q": [
       "What are the limits? Can it still be defeated?",
       "這做法的極限在哪？還是能被破解嗎？"
      ],
      "a": [
       "Yes, by physical means: tape or paint over the LED, or modifying the hardware. Cover detection helps but translucent tape can fool it, and anyone with a soldering iron can cut a trace, so the realistic threat model is remote and software attackers, not physical modification. A small LED is hard to see in bright sunlight beyond a few meters, and many people do not know what it means. Audio is often not covered because the assistant listens all the time. The LED itself can fail open, so design fail-closed: sense LED current and block capture if it is missing.",
       "可以，用物理手段：貼膠帶、塗漆，或改硬體。遮蔽偵測有幫助，但半透明膠帶可能騙過它；拿烙鐵割一條線也能破，所以實際的威脅模型是遠端和軟體攻擊者，不是物理改機。小 LED 在大太陽下幾公尺外就很難看到，很多人也不知道它代表什麼。音訊常常沒涵蓋，因為助理一直在聽。LED 本身也可能開路故障，所以要設計成 fail-closed：偵測 LED 電流，沒電流就禁止拍攝。"
      ],
      "key": [
       "State the threat model honestly and make LED failure block capture.",
       "誠實說明威脅模型，並讓 LED 故障時禁止拍攝。"
      ],
      "trap": [
       "Claiming the design is unbreakable, or forgetting the LED-failure case.",
       "宣稱這設計無法破解，或忘了 LED 本身故障的情況。"
      ]
     },
     {
      "q": [
       "Where should this go, and what would you specify as architect?",
       "未來該往哪走？你當架構師會怎麼訂規格？"
      ],
      "a": [
       "Laptops moved to hardware-wired camera indicators, and wearables are heading the same way, with regulators watching. Next steps are provenance, signing captures with content credentials such as C2PA so a file can show it was taken on a device with the indicator interlock, plus clearer indicators for audio-only recording. I would write the threat model first, require a hardware interlock with rail sequencing, open-LED detection and cover detection, keep the logic in ROM or hardware, and have it independently reviewed.",
       "筆電已經改成硬體直連的相機指示燈，穿戴裝置也正在往同一方向走，主管機關也在盯。下一步是來源證明：用 C2PA 之類的 content credentials 為拍攝內容簽章，讓檔案能證明是在有指示燈互鎖的裝置上拍的；另外純錄音也要有更清楚的指示。我會先寫威脅模型，規格要求硬體互鎖加電源時序、LED 開路偵測和遮蔽偵測，邏輯放在 ROM 或硬體裡，並交給獨立團隊審查。"
      ],
      "key": [
       "Hardware interlock plus fail-closed detection plus provenance, driven by an explicit threat model.",
       "硬體互鎖、fail-closed 偵測加內容來源證明，全部由明確的威脅模型驅動。"
      ],
      "trap": [
       "Focusing only on brighter LEDs instead of the trust chain.",
       "只想把燈做更亮，而不是建立整條信任鏈。"
      ]
     }
    ]
   },
   {
    "id": "radar-4d",
    "px": "av",
    "part": "a_radar",
    "title": [
     "Robotaxis already have lidar and cameras. Why do they still carry radar?",
     "Robotaxi 已經有 lidar 和攝影機了，為什麼還要裝雷達？"
    ],
    "why": [
     "It checks whether you see sensors as complementary physics with independent failure modes, and whether you can quantify radar resolution.",
     "看你是否把感測器當成物理特性互補、失效模式獨立的組合，以及能不能把雷達解析度算出來。"
    ],
    "wrap": [
     "Robotaxis keep radar because 77 GHz waves see through rain and fog, measure radial velocity in one frame via Doppler, and fail independently of cameras and lidar. Legacy radar had 12 virtual channels and no elevation, so it ignored stationary targets; 4D imaging radar with about 192 channels reaches about 1 degree azimuth plus elevation. The numbers: range resolution c/2B of 3.75 cm at 4 GHz, angle about 1.3 degrees or 2.3 m at 100 m versus 17 cm for lidar, velocity about 0.1 m/s. Limits are multipath ghosts, low pedestrian RCS and radial-only velocity, so radar is the all-weather velocity sensor inside a cross-checking fusion design.",
     "Robotaxi 保留雷達，是因為 77 GHz 能穿透雨霧、靠 Doppler 單一 frame 量出徑向速度，而且失效模式和攝影機、lidar 獨立。舊雷達只有 12 個虛擬通道、沒有仰角，所以忽略靜止物；4D 成像雷達約 192 個通道，水平約 1 度還有仰角。數字上：距離解析度 c/2B 在 4 GHz 下是 3.75 cm，角度約 1.3 度，100 m 處約 2.3 m，lidar 是 17 cm，速度約 0.1 m/s。極限是多路徑鬼影、行人 RCS 小、只有徑向速度，所以雷達是融合架構中互相驗證的全天候速度感測器。"
    ],
    "layers": [
     {
      "q": [
       "Robotaxis already have lidar and cameras. Why do they still carry radar?",
       "Robotaxi 已經有 lidar 和攝影機了，為什麼還要裝雷達？"
      ],
      "a": [
       "Radar at 76 to 81 GHz has a wavelength of about 4 mm, so it passes through rain, fog, dust and snow far better than 905 or 1550 nm light, and it works in darkness and glare. It measures radial velocity directly from Doppler in a single frame and reaches 200 to 300 m on vehicles. Because the physics differ, its failure modes are largely independent of camera and lidar, which is exactly what a redundant perception stack needs.",
       "76 到 81 GHz 的雷達波長約 4 mm，穿透雨、霧、灰塵和雪的能力遠勝 905 或 1550 nm 的光，而且不怕黑暗和逆光。它用 Doppler 在單一 frame 內直接量出徑向速度，對車輛的偵測距離可達 200 到 300 m。因為物理原理不同，它的失效模式和攝影機、lidar 大致獨立，這正是冗餘感知系統需要的。"
      ],
      "key": [
       "Weather penetration, direct Doppler velocity and independent failure modes.",
       "穿透天候、直接量 Doppler 速度、失效模式獨立。"
      ],
      "trap": [
       "Saying radar is just a cheap legacy sensor for adaptive cruise control.",
       "說雷達只是 ACC 用的便宜舊感測器。"
      ]
     },
     {
      "q": [
       "But radar resolution is poor. Isn't it just a backup? What does 4D imaging radar change?",
       "可是雷達解析度很差，它不就只是備援嗎？4D 成像雷達改變了什麼？"
      ],
      "a": [
       "Conventional automotive radar has about 3 transmit and 4 receive antennas, 12 virtual channels, giving several degrees of azimuth resolution and no real elevation, so it cannot tell a stopped car from an overhead sign, which is why stationary returns were historically filtered. 4D imaging radar adds elevation and far more virtual channels, for example 12 by 16 equals 192 with cascaded chips, reaching about 1 degree azimuth and about 2 degrees elevation with thousands of points per frame. That makes it a primary detector in bad weather, not just a backup, though it is still coarser than lidar.",
       "傳統車用雷達大約 3 發 4 收、12 個虛擬通道，水平解析度好幾度、幾乎沒有仰角，分不出停著的車和頭上的路牌，這也是過去要把靜止目標濾掉的原因。4D 成像雷達加入仰角，虛擬通道多很多，例如串接晶片做到 12 × 16 = 192 個，水平約 1 度、仰角約 2 度，每個 frame 有上千個點。這讓它在壞天氣變成主要偵測器，不只是備援，只是解析度仍比 lidar 粗。"
      ],
      "key": [
       "Elevation and virtual-array size turn radar from a filter-stationary sensor into an imaging sensor.",
       "仰角和虛擬陣列規模讓雷達從「濾掉靜止物」變成能成像的感測器。"
      ],
      "trap": [
       "Not knowing why legacy radar ignored stationary objects.",
       "不知道舊雷達為什麼會忽略靜止物體。"
      ]
     },
     {
      "q": [
       "Give me the resolution arithmetic for range, angle and velocity.",
       "給我距離、角度和速度解析度的算式。"
      ],
      "a": [
       "Range resolution is c / 2B: 4 GHz of bandwidth gives 3.75 cm, a 1 GHz long-range mode gives 15 cm. Angular resolution is about 2 / N radians for N half-wavelength-spaced virtual elements, so about 86 elements in azimuth gives 2 / 86 ≈ 0.023 rad ≈ 1.3 degrees, which is about 2.3 m cross-range at 100 m, roughly a car width, versus about 17 cm for a 0.1 degree lidar. Velocity resolution is λ / 2T: with λ ≈ 3.9 mm and a 20 ms frame, about 0.1 m/s. Heavy rain at 77 GHz costs on the order of 10 dB/km one way, so a 200 m target loses only about 4 dB round trip, while dense fog can blind lidar beyond about 50 m.",
       "距離解析度是 c / 2B：頻寬 4 GHz 是 3.75 cm，1 GHz 的長距模式是 15 cm。角度解析度大約是 2 / N 弧度，N 為半波長間距的虛擬陣元數，水平約 86 個就是 2 / 86 ≈ 0.023 rad ≈ 1.3 度，在 100 m 處約 2.3 m，差不多一台車寬；0.1 度的 lidar 只有約 17 cm。速度解析度是 λ / 2T：λ ≈ 3.9 mm、frame 20 ms，約 0.1 m/s。77 GHz 在大雨下單程約 10 dB/km 等級，200 m 目標來回只損失約 4 dB；濃霧則可能讓 lidar 超過約 50 m 就看不到。"
      ],
      "key": [
       "c/2B, 2/N and λ/2T with numbers, and comparing 2.3 m to 17 cm cross-range at 100 m.",
       "用數字講 c/2B、2/N、λ/2T，並比較 100 m 處 2.3 m 對 17 cm 的橫向解析度。"
      ],
      "trap": [
       "Mixing up range resolution, which is excellent, with angular resolution, which is the weakness.",
       "把很好的距離解析度和真正弱點的角度解析度混為一談。"
      ]
     },
     {
      "q": [
       "What are radar's limits and failure modes in a city?",
       "雷達在都市裡的極限和失效模式是什麼？"
      ],
      "a": [
       "Multipath from guardrails, tunnels and buildings creates ghost targets, and metal plates or manhole covers cause false braking. Pedestrians have a small radar cross section, roughly minus 10 to 0 dBsm against 10 to 20 dBsm for cars, so they are harder to detect near clutter. Doppler gives only the radial component, so a pedestrian crossing perpendicular shows near zero Doppler. Interference grows as more vehicles carry radar, and a bumper fascia with metallic-flake paint can attenuate the signal. Angular resolution remains about ten times worse than lidar, so classification still leans on fusion.",
       "護欄、隧道和建築造成多路徑，產生鬼影目標；鐵板或人孔蓋會造成誤煞。行人的雷達截面積小，大約 -10 到 0 dBsm，車輛是 10 到 20 dBsm，所以在雜波旁邊更難偵測。Doppler 只給徑向分量，垂直橫越的行人 Doppler 幾乎是零。裝雷達的車越多，互相干擾越嚴重；保險桿外殼若是含金屬片的烤漆，也會衰減訊號。角度解析度仍比 lidar 差約十倍，分類還是要靠融合。"
      ],
      "key": [
       "Multipath, low RCS, radial-only velocity and interference; fusion is required.",
       "多路徑、低 RCS、只有徑向速度、互相干擾；一定要融合。"
      ],
      "trap": [
       "Claiming Doppler gives full velocity of every object.",
       "宣稱 Doppler 能給出每個物體的完整速度向量。"
      ]
     },
     {
      "q": [
       "Where is radar heading, and how would you use it as architect?",
       "雷達往哪走？你當架構師會怎麼用它？"
      ],
      "a": [
       "Robotaxi suites increasingly include several imaging radars around the vehicle. Processing is moving from CFAR point lists to learning on richer radar tensors and early fusion with camera, often with raw-ish data sent to central compute. Interference mitigation and better antenna arrays continue to improve resolution. As architect I would treat radar as the all-weather velocity sensor, require it whenever rain or fog is inside the operating domain, and design fusion so each modality can confirm or veto the others, with explicit handling of ghost targets.",
       "Robotaxi 的感測套件越來越常在車身周圍放好幾顆成像雷達。處理方式正從 CFAR 點清單，轉向在更完整的雷達 tensor 上做學習並和攝影機早期融合，常把接近原始的資料送到中央運算。干擾抑制和更好的天線陣列也持續提升解析度。我當架構師會把雷達定位成全天候的速度感測器，只要營運範圍包含雨霧就一定要有，並把融合設計成各模態可以互相確認或否決，且明確處理鬼影目標。"
      ],
      "key": [
       "Radar as the all-weather velocity sensor in a fusion design where modalities cross-check.",
       "把雷達定位為全天候速度感測器，在融合架構中互相交叉檢查。"
      ],
      "trap": [
       "Predicting lidar or cameras will make radar obsolete without addressing weather.",
       "預測 lidar 或攝影機會讓雷達被淘汰，卻沒處理天候問題。"
      ]
     }
    ]
   },
   {
    "id": "av-fallback",
    "px": "avflow",
    "part": "a_fallback",
    "title": [
     "Why does a robotaxi need a separate fallback computer, plus redundant power and actuation?",
     "為什麼 robotaxi 要有獨立的 fallback 電腦，連電源和致動器都要備援？"
    ],
    "why": [
     "It tests whether you think in terms of common-cause failures and minimal risk conditions rather than just adding a second chip.",
     "看你是從共因失效和最小風險狀態來思考，還是只會多放一顆晶片。"
    ],
    "wrap": [
     "With no driver, a robotaxi must reach a minimal risk condition on its own, so the fallback chain of compute, power, sensing and actuation must be independent of the main stack. Two SoCs on one board share power, cooling, harness and software, so they fail together. At 18 m/s a 3 m/s² stop takes 54 m and 6 s; the main stack publishes a safe-stop trajectory every 100 ms and failover is detected in 30 to 50 ms, under a meter. Risks are hidden common causes, MRC choice, split-brain arbitration and latent faults, and the direction is dual power nets, diverse fallback software and regularly exercised failover.",
     "沒有駕駛，robotaxi 必須自己進入最小風險狀態，所以 fallback 的運算、電源、感測和致動要和主系統獨立。同一塊板子上的兩顆 SoC 共用電源、散熱、線束和軟體，會一起壞。18 m/s 以 3 m/s² 停車要 54 m、6 秒；主系統每 100 ms 發布安全停車軌跡，切換在 30 到 50 ms 內偵測到，車只前進不到 1 m。風險在於隱藏共因、MRC 選擇、split-brain 仲裁和潛伏故障，方向是雙電網、異質 fallback 軟體和定期演練切換。"
    ],
    "layers": [
     {
      "q": [
       "Why does a robotaxi need a separate fallback computer, plus redundant power and actuation?",
       "為什麼 robotaxi 要有獨立的 fallback 電腦，連電源和致動器都要備援？"
      ],
      "a": [
       "There is no driver to take over. If the main compute, which may draw several hundred watts to over a kilowatt, crashes at 60 km/h, the vehicle must still reach a minimal risk condition, typically pulling over or stopping safely. That requires an independent chain: separate compute, separate power, enough sensing, and separate actuator channels, because a single-point failure anywhere would otherwise leave an uncontrolled vehicle.",
       "車上沒有駕駛可以接手。如果功耗幾百瓦到一千瓦以上的主運算在時速 60 km 時當機，車子仍然必須進入最小風險狀態（MRC），通常是靠邊或安全停車。這需要一條獨立的鏈：獨立運算、獨立電源、足夠的感測，以及獨立的致動器通道；否則任何一個單點失效，都會變成一台失控的車。"
      ],
      "key": [
       "No human fallback, so the system must reach a minimal risk condition through an independent chain.",
       "沒有人類備援，系統必須靠獨立的鏈進入最小風險狀態。"
      ],
      "trap": [
       "Saying the car just stops when the computer fails, without asking what commands the stop.",
       "說電腦壞了車就停，卻沒想到是誰在下停車指令。"
      ]
     },
     {
      "q": [
       "The main computer already has two SoCs. Isn't that redundancy enough?",
       "主電腦本來就有兩顆 SoC，這樣的冗餘還不夠嗎？"
      ],
      "a": [
       "Not by itself. Two SoCs on one board share the power supply, PCB, connectors, cooling, clock, network and usually the same software and model weights, so a rail fault, a coolant leak, a crash that cuts the harness, or a software bug triggered by the same input takes both down together. Real redundancy needs independence: a physically separate unit, its own power feed, separate network paths, and ideally diverse software such as a simpler, verifiable planner.",
       "光這樣不夠。同一塊板子上的兩顆 SoC 共用電源、PCB、連接器、散熱、時脈、網路，通常還共用同一套軟體和模型權重；一個電源軌故障、冷卻液漏、撞擊切斷線束，或同一個輸入觸發的軟體 bug，都會讓兩顆一起掛。真正的冗餘要獨立：實體分開的單元、自己的電源、分開的網路路徑，最好還有不同的軟體，例如較簡單、可驗證的規劃器。"
      ],
      "key": [
       "Redundancy without independence fails to common-cause faults.",
       "沒有獨立性的冗餘，擋不住共因失效。"
      ],
      "trap": [
       "Counting chips instead of analyzing shared dependencies.",
       "只數晶片數量，不分析共用的相依性。"
      ]
     },
     {
      "q": [
       "Size it: how far does the car travel, how fast must failover happen, and how much backup power?",
       "算算看：車子要跑多遠？切換要多快？備援電源要多大？"
      ],
      "a": [
       "At 65 km/h, about 18 m/s, a comfortable 3 m/s² stop takes 6 s and v² / 2a = 324 / 6 = 54 m, and pulling over may take 10 to 20 s. So the main system continuously publishes a safe-stop trajectory, refreshed around every 100 ms, that the fallback can execute. With a 10 ms heartbeat and a timeout of a few missed beats, detection takes about 30 to 50 ms, under 1 m of travel. The fallback might draw 50 to 100 W versus 500 W or more for the main stack; keeping it, hazard lights and remote-assist comms alive for 10 minutes at 200 W needs about 33 Wh on an independent supply.",
       "時速 65 km 約 18 m/s，以舒適的 3 m/s² 減速停車要 6 秒，距離 v² / 2a = 324 / 6 = 54 m，靠邊停可能要 10 到 20 秒。所以主系統要持續發布一條安全停車軌跡，大約每 100 ms 更新，讓 fallback 可以直接執行。心跳 10 ms、漏掉幾拍就逾時，偵測約 30 到 50 ms，車子只前進不到 1 m。Fallback 大約 50 到 100 W，主系統 500 W 以上；要讓它、警示燈和遠端協助通訊撐 10 分鐘、200 W，獨立電源約需 33 Wh。"
      ],
      "key": [
       "Stopping distance, detection time and a pre-computed safe-stop trajectory sized with numbers.",
       "用數字算停車距離、偵測時間，並預先計算安全停車軌跡。"
      ],
      "trap": [
       "Assuming the fallback must re-plan from scratch, or ignoring detection latency.",
       "以為 fallback 要從頭重新規劃，或忽略偵測延遲。"
      ]
     },
     {
      "q": [
       "What are the limits and failure modes of this architecture?",
       "這種架構的極限和失效模式是什麼？"
      ],
      "a": [
       "Hidden common causes: harnesses routed together, a shared ground, one cooling loop, one time source, or the fallback using the same cameras. The fallback has limited perception, so it can only handle simple stops, and stopping in lane on a highway can itself be dangerous, so the choice of MRC matters. The switchover logic is its own single point: who decides the main is bad, and how do you avoid split-brain where both computers command the actuators? Arbitration usually lives in the actuator ECUs. A backup that is never exercised hides latent faults, so it needs periodic self-tests. And all of it adds cost, weight and power.",
       "隱藏的共因：線束走在一起、共地、同一個冷卻迴路、同一個時間源，或 fallback 用的是同一組攝影機。Fallback 感知能力有限，只能處理簡單的停車；在高速公路車道內停下來本身就可能危險，所以 MRC 怎麼選很重要。切換邏輯本身也是單點：誰判定主系統壞了？怎麼避免兩台電腦同時指揮致動器的 split-brain？仲裁通常放在致動器 ECU。從不啟用的備援會藏著潛伏故障，需要定期自我測試。而且這一切都會增加成本、重量和功耗。"
      ],
      "key": [
       "Hidden common causes, MRC choice, arbitration and latent faults.",
       "隱藏共因、MRC 的選擇、仲裁和潛伏故障。"
      ],
      "trap": [
       "Assuming the switchover itself cannot fail.",
       "以為切換機制本身不會壞。"
      ]
     },
     {
      "q": [
       "Where is the industry going, and what would you do as architect?",
       "業界往哪走？你當架構師會怎麼做？"
      ],
      "a": [
       "Safety cases follow ISO 26262 for functional safety, ISO 21448 for performance limits and UL 4600 for autonomous systems. Architectures are moving to zonal E/E with two independent low-voltage power nets, each with its own DC-DC from the high-voltage pack and its own backup battery, lockstep safety-island cores on the main SoCs, and a diverse fallback stack. I would run FMEA and fault-tree analysis specifically for common causes, route left and right harnesses physically apart, keep the fallback's power, network and software independent, and exercise failover regularly in the fleet.",
       "安全論證遵循 ISO 26262（功能安全）、ISO 21448（性能限制，SOTIF）和 UL 4600（自駕系統）。架構正走向 zonal E/E，兩個獨立的低壓電網，各自有從高壓電池來的 DC-DC 和自己的備援電池；主 SoC 上有 lockstep 的 safety island 核心，再加上異質的 fallback 堆疊。我會針對共因專門做 FMEA 和故障樹分析，左右線束實體分開走，fallback 的電源、網路和軟體都獨立，並在車隊中定期實際演練切換。"
      ],
      "key": [
       "Independent power nets, diverse fallback, common-cause analysis and exercised failover.",
       "獨立電網、異質 fallback、共因分析，並實際演練切換。"
      ],
      "trap": [
       "Answering only more compute or more sensors.",
       "只回答「更多運算或更多感測器」。"
      ]
     }
    ]
   },
   {
    "id": "dbw",
    "px": "av",
    "part": "a_dbw",
    "title": [
     "How do you make drive-by-wire steering and braking safe enough for a car with no driver?",
     "沒有駕駛的車，線控轉向和煞車要怎麼做才夠安全？"
    ],
    "why": [
     "It checks whether you know the difference between fail-safe and fail-operational and can connect fault timing to ISO 26262 metrics.",
     "看你懂不懂 fail-safe 和 fail-operational 的差別，並能把故障時序連到 ISO 26262 的指標。"
    ],
    "wrap": [
     "In a driverless car, shutting a failed actuator off is not safe while moving, so steering and braking must be fail-operational: dual-wound motors, two ECUs, two power feeds, two buses, and a primary plus secondary brake path, rated ASIL D. Timing is set by detection plus reaction under the fault-tolerant time interval, for example 50 plus 50 ms against a 300 to 500 ms lane departure, with every 100 ms being 1.8 m at 18 m/s, and hardware must meet under 10 FIT, 99 percent single-point and 90 percent latent-fault metrics. Remaining risks are mechanical single points, shared software or power, torque fights and latent faults, and the direction is steer-by-wire, dry brakes and zonal designs built from hazard analysis.",
     "無人車行進中把壞掉的致動器關掉並不安全，所以轉向和煞車必須 fail-operational：雙繞組馬達、兩顆 ECU、兩路電源、兩條匯流排，加上主次兩條煞車路徑，等級 ASIL D。時序由「偵測 + 反應 < FTTI」決定，例如 50 + 50 ms 對上 300 到 500 ms 的偏出車道，18 m/s 下每 100 ms 是 1.8 m；硬體要達到低於 10 FIT、單點 99%、潛伏 90%。剩下的風險是機械單點、共用軟體或電源、搶扭力和潛伏故障，方向是 steer-by-wire、乾式煞車和從危害分析出發的 zonal 設計。"
    ],
    "layers": [
     {
      "q": [
       "How do you make drive-by-wire steering and braking safe enough for a car with no driver?",
       "沒有駕駛的車，線控轉向和煞車要怎麼做才夠安全？"
      ],
      "a": [
       "Without a human as mechanical backup, losing steering or braking is catastrophic, so the actuators must be fail-operational: no single fault may remove the function. Typical designs use dual-wound steering motors with two ECUs, two power feeds and two communication buses, each channel able to provide reduced but sufficient function. Braking combines a primary electro-hydraulic booster with a secondary stability-control module, with the electric parking brake as a last resort. Loss of steering or braking is usually rated ASIL D.",
       "沒有人類當機械備援，失去轉向或煞車就是災難，所以致動器必須 fail-operational：任何單一故障都不能讓功能消失。典型設計是雙繞組轉向馬達配兩顆 ECU、兩路電源和兩條通訊匯流排，每個通道都能提供降級但足夠的功能。煞車則是主要的電子液壓助力器，搭配次要的車身穩定模組，電子手煞車當最後手段。失去轉向或煞車通常被評為 ASIL D。"
      ],
      "key": [
       "Fail-operational dual-channel actuation rated ASIL D.",
       "Fail-operational 的雙通道致動，等級 ASIL D。"
      ],
      "trap": [
       "Describing a single ECU with software redundancy.",
       "只講一顆 ECU 加軟體冗餘。"
      ]
     },
     {
      "q": [
       "Isn't fail-safe enough? If something breaks, just shut it off.",
       "Fail-safe 不就夠了？壞了就關掉啊。"
      ],
      "a": [
       "The premise only holds when a human exists. In a conventional car, the safe state for an assist fault is assist off, because the driver can still steer the mechanical column. In a driverless car, off is not a safe state while moving: steering off at 60 km/h means an uncontrolled vehicle. So the system must stay operational, at least in a degraded mode, long enough to reach a minimal risk condition, and with full steer-by-wire and no column this is mandatory.",
       "這個前提只在有人的時候成立。一般車輛輔助系統故障時，安全狀態是「關掉輔助」，因為駕駛還能轉機械轉向柱。無人車在行進中，「關掉」不是安全狀態：時速 60 km 時把轉向關掉就是失控。所以系統必須維持運作，至少在降級模式下撐到進入最小風險狀態；如果是完全沒有轉向柱的 steer-by-wire，這更是必要條件。"
      ],
      "key": [
       "The safe state depends on whether a human fallback exists; driverless needs fail-operational.",
       "安全狀態取決於有沒有人類備援；無人車需要 fail-operational。"
      ],
      "trap": [
       "Agreeing that shutting down is always safe.",
       "同意「關掉永遠是安全的」。"
      ]
     },
     {
      "q": [
       "Give me the timing and reliability numbers.",
       "給我時序和可靠度的數字。"
      ],
      "a": [
       "Commands typically run at about 100 Hz, every 10 ms, on top of a perception and planning loop of around 100 ms. An electro-hydraulic booster can build strong braking pressure in roughly 150 to 200 ms; at 18 m/s every 100 ms is 1.8 m. Safety timing must satisfy detection time plus reaction time under the fault-tolerant time interval: if a wrong steering torque causes a lane departure in about 300 to 500 ms, you might allow about 50 ms to detect and 50 ms to switch channels. Each half of a dual-wound motor gives about 50 percent torque, enough at speed but not for full parking torque. ASIL D hardware targets are under 10 FIT, 1e-8 per hour, single-point fault metric at least 99 percent and latent fault metric at least 90 percent.",
       "指令通常約 100 Hz，每 10 ms 一次，上面是約 100 ms 的感知與規劃迴圈。電子液壓助力器大約 150 到 200 ms 就能建立強煞車壓力；18 m/s 下每 100 ms 就是 1.8 m。安全時序必須滿足「偵測時間 + 反應時間 < FTTI」：如果錯誤的轉向扭力約 300 到 500 ms 就會偏出車道，可能分配約 50 ms 偵測、50 ms 切換通道。雙繞組馬達每一半約提供 50% 扭力，行進中夠用，但不夠原地打方向的全扭力。ASIL D 硬體目標是低於 10 FIT（1e-8 / 小時），單點故障指標至少 99%、潛伏故障指標至少 90%。"
      ],
      "key": [
       "FDTI plus FRTI under FTTI, distance per 100 ms, and the ASIL D metrics.",
       "FDTI + FRTI < FTTI、每 100 ms 的距離，以及 ASIL D 指標。"
      ],
      "trap": [
       "Saying it should be as fast as possible without a fault-tolerant time interval.",
       "只說「越快越好」，沒有 FTTI 的概念。"
      ]
     },
     {
      "q": [
       "Where does dual-channel actuation still fail?",
       "雙通道致動還會在哪裡失效？"
      ],
      "a": [
       "Mechanical single points remain: one steering rack, one gear, a shared brake-fluid reservoir, which are handled by design margin and diagonal split circuits rather than duplication. Both ECUs can run the same buggy software, both channels can sit on one 12 V net, and a babbling node can flood a bus. Two healthy controllers can fight each other in a torque fight unless there is clear master and hot-standby arbitration. Backup channels that never act hide latent faults, so they need start-up tests. ASIL decomposition into two ASIL B(D) channels only works if you can actually argue independence.",
       "機械單點還在：一根轉向齒條、一組齒輪、共用的煞車油壺，這些靠設計餘裕和對角分離迴路處理，而不是複製。兩顆 ECU 可能跑同一套有 bug 的軟體，兩個通道可能接在同一個 12 V 電網，某個節點亂發封包也可能塞爆匯流排。兩個都正常的控制器如果沒有明確的主從和熱備援仲裁，會互相搶扭力。從不動作的備援通道藏著潛伏故障，需要開機自我測試。ASIL D 拆成兩個 ASIL B(D) 通道，只有在真的能論證獨立性時才成立。"
      ],
      "key": [
       "Mechanical single points, common software and power, torque fights, latent faults, and the independence argument.",
       "機械單點、共用軟體與電源、搶扭力、潛伏故障，以及獨立性論證。"
      ],
      "trap": [
       "Believing two channels automatically mean ASIL D.",
       "以為兩個通道就自動等於 ASIL D。"
      ]
     },
     {
      "q": [
       "Where is drive-by-wire heading, and how would you architect it?",
       "線控往哪走？你會怎麼設計架構？"
      ],
      "a": [
       "Steer-by-wire without a mechanical column is entering production, and dry electro-mechanical brakes without hydraulic fluid are emerging, both making fail-operational design mandatory. Zonal architectures, 48 V nets and time-sensitive Ethernet are replacing point-to-point wiring. I would start from hazard analysis to get an FTTI per hazard, then design two channels with power from separate DC-DC converters, separate harness routing, diverse monitoring, defined degraded modes with time limits, and periodic tests of the standby path.",
       "沒有機械轉向柱的 steer-by-wire 正在進入量產，不用煞車油的乾式電子機械煞車也在出現，兩者都讓 fail-operational 設計變成必須。Zonal 架構、48 V 電網和 TSN 乙太網路正在取代點對點配線。我會從 HARA 開始，為每個危害訂出 FTTI，再設計兩個通道：電源來自分開的 DC-DC、線束分開走、異質監控、定義降級模式和時間上限，並定期測試備援路徑。"
      ],
      "key": [
       "Start from hazards and FTTI, then build independent channels with defined degraded modes.",
       "從危害和 FTTI 出發，建立獨立通道並定義降級模式。"
      ],
      "trap": [
       "Listing technologies without tying them to hazards and timing.",
       "只列技術名詞，沒連到危害和時序。"
      ]
     }
    ]
   },
   {
    "id": "fmcw",
    "px": "lidar",
    "part": "l_fmcw",
    "title": [
     "What does FMCW lidar give you that pulsed time-of-flight lidar does not?",
     "FMCW lidar 比脈衝式 ToF lidar 多給了你什麼？"
    ],
    "why": [
     "It tests whether you understand coherent detection physics and can turn chirp parameters into beat frequencies, ADC rates and laser requirements.",
     "看你懂不懂相干偵測的物理，能不能把 chirp 參數換算成拍頻、ADC 速率和雷射規格。"
    ],
    "wrap": [
     "FMCW lidar chirps a narrow-linewidth laser and mixes the echo with a local copy, so the beat gives range and Doppler gives radial velocity per point in one shot, with coherent detection that largely ignores sunlight and other lidars. It saves the 100 to 300 ms of frame differencing, but only radially. The numbers: c/2B is 15 cm at 1 GHz, a 200 m target beats at about 133 MHz with a 1e14 Hz/s slope, 30 m/s is about 39 MHz of Doppler, and a 400 m round trip needs linewidth under about 240 kHz. The costs are lasers, chirp linearity, limited points per channel and ADC power, so it suits long-range highway use today, with silicon photonics as the cost lever.",
     "FMCW lidar 對窄線寬雷射做 chirp，再把回波和本地複本混頻，拍頻給距離、Doppler 給每點徑向速度，一次量到，而且相干偵測幾乎不受陽光和其他 lidar 干擾。它省下前後 frame 相減的 100 到 300 ms，但只有徑向分量。數字上：c/2B 在 1 GHz 是 15 cm，斜率 1e14 Hz/s 時 200 m 目標拍頻約 133 MHz，30 m/s 的 Doppler 約 39 MHz，400 m 來回需要線寬低於約 240 kHz。代價是雷射、chirp 線性度、每通道點數有限和 ADC 功耗，所以目前適合高速公路長距離應用，矽光子是降成本的關鍵。"
    ],
    "layers": [
     {
      "q": [
       "What does FMCW lidar give you that pulsed time-of-flight lidar does not?",
       "FMCW lidar 比脈衝式 ToF lidar 多給了你什麼？"
      ],
      "a": [
       "Pulsed lidar fires a nanosecond pulse and times the echo, R = c·t / 2, so 1 ns is 15 cm. FMCW sweeps the frequency of a narrow-linewidth laser, usually at 1550 nm, and mixes the return with a local copy; the beat frequency gives range, and the Doppler shift gives radial velocity for every point in a single measurement. Coherent detection only responds to light matching the local oscillator, so it largely ignores sunlight and other lidars, and it reaches near shot-noise-limited sensitivity with lower peak power.",
       "脈衝式 lidar 發出 ns 級脈衝、量回波時間，R = c·t / 2，1 ns 就是 15 cm。FMCW 則掃描窄線寬雷射（通常 1550 nm）的頻率，把回波和本地複本混頻；拍頻給出距離，Doppler 頻移給出每個點的徑向速度，一次量測就得到。相干偵測只對和本地振盪器匹配的光有反應，所以幾乎不受陽光和其他 lidar 干擾，而且用較低峰值功率就能接近 shot-noise 極限的靈敏度。"
      ],
      "key": [
       "Per-point radial velocity and interference immunity from coherent detection.",
       "相干偵測帶來每點徑向速度和抗干擾能力。"
      ],
      "trap": [
       "Saying FMCW just has longer range, without explaining coherence or Doppler.",
       "只說 FMCW 距離比較遠，沒解釋相干或 Doppler。"
      ]
     },
     {
      "q": [
       "Pulsed lidar can get velocity by differencing frames. Why do you need per-point Doppler?",
       "脈衝式 lidar 用前後 frame 相減也能算速度，為什麼還要每個點的 Doppler？"
      ],
      "a": [
       "Frame differencing needs segmentation and association across frames at 10 to 20 Hz, so a stable velocity takes two or three frames, about 100 to 300 ms, and differencing doubles the noise. Doppler gives instantaneous radial velocity per point in the first frame, which separates a pedestrian stepping out from static background immediately and even shows moving limbs. The correction is that it is only the radial component, so tracking is still needed for tangential motion; Doppler makes velocity earlier and per-point, not a replacement for tracking.",
       "前後 frame 相減需要分割物體並跨 frame 對應，在 10 到 20 Hz 下要兩三個 frame、約 100 到 300 ms 才有穩定速度，而且相減會讓雜訊加倍。Doppler 在第一個 frame 就給每個點的瞬時徑向速度，行人一踏出來就能跟靜止背景分開，連擺動的手腳都看得出來。要修正的是：它只有徑向分量，切向運動還是要靠追蹤；Doppler 讓速度更早、以點為單位，但不是取代追蹤。"
      ],
      "key": [
       "Doppler saves 100 to 300 ms of latency but only measures the radial component.",
       "Doppler 省下 100 到 300 ms 延遲，但只量得到徑向分量。"
      ],
      "trap": [
       "Claiming FMCW gives full 3D velocity per point.",
       "宣稱 FMCW 每個點都有完整 3D 速度。"
      ]
     },
     {
      "q": [
       "Work through the numbers: range resolution, beat frequency, Doppler, and laser coherence.",
       "算給我看：距離解析度、拍頻、Doppler，以及雷射相干度。"
      ],
      "a": [
       "Range resolution is c / 2B: 1 GHz of sweep gives 15 cm, 3 GHz gives 5 cm. With 1 GHz over 10 µs the slope is 1e14 Hz/s, so a target at 200 m gives a beat of 2 · 200 · 1e14 / 3e8 ≈ 133 MHz, which needs an ADC of a few hundred MS/s per channel. Doppler is 2v / λ: at 1550 nm, 1 m/s is about 1.3 MHz and 30 m/s about 39 MHz, so up and down chirps are needed to separate it from range. Coherence length must exceed the 400 m round trip, and L ≈ c / (π·Δν) gives a linewidth under about 240 kHz, so practical designs use lasers under about 100 kHz. A 10 µs dwell means only about 100,000 points per second per channel, so FMCW needs many parallel channels.",
       "距離解析度是 c / 2B：掃頻 1 GHz 是 15 cm，3 GHz 是 5 cm。1 GHz 在 10 µs 內掃完，斜率是 1e14 Hz/s，200 m 的目標拍頻是 2 · 200 · 1e14 / 3e8 ≈ 133 MHz，每個通道需要幾百 MS/s 的 ADC。Doppler 是 2v / λ：1550 nm 下 1 m/s 約 1.3 MHz、30 m/s 約 39 MHz，所以要用上下 chirp 才能把它和距離分開。相干長度必須大於 400 m 的來回距離，L ≈ c / (π·Δν) 推得線寬要低於約 240 kHz，實務上會用 100 kHz 以下的雷射。每點停留 10 µs，每個通道每秒只有約 10 萬點，所以 FMCW 需要大量平行通道。"
      ],
      "key": [
       "Beat frequency, ADC rate, Doppler scale and coherence-length linewidth from the formulas.",
       "從公式推出拍頻、ADC 速率、Doppler 量級和相干長度對應的線寬。"
      ],
      "trap": [
       "Giving no numbers, or forgetting the coherence-length requirement.",
       "沒有數字，或忘了相干長度的要求。"
      ]
     },
     {
      "q": [
       "So why isn't everyone using FMCW? What are the limits?",
       "那為什麼大家不都用 FMCW？極限在哪？"
      ],
      "a": [
       "Narrow-linewidth, linearly chirped lasers are expensive, and chirp nonlinearity smears the beat, so you need predistortion and calibration. Long dwell per point caps the point rate, forcing parallel channels, each with a coherent receiver, a fast ADC and DSP, which costs power. Up and down chirps to resolve range-Doppler ambiguity spend time, and phase noise and speckle degrade weak returns. The 1550 nm components cost more than 905 nm silicon parts, although 1550 nm allows more eye-safe power. Interference immunity is strong, not absolute.",
       "窄線寬又要線性掃頻的雷射很貴，chirp 的非線性會讓拍頻模糊，需要預失真和校正。每點停留時間長，點速率受限，只好做平行通道，每個通道都要相干接收器、高速 ADC 和 DSP，很耗電。為了分開距離和 Doppler 而做的上下 chirp 也要花時間，相位雜訊和 speckle 會讓弱回波變差。1550 nm 元件比 905 nm 的矽元件貴，不過 1550 nm 能用比較高的人眼安全功率。抗干擾能力很強，但不是絕對免疫。"
      ],
      "key": [
       "Laser cost, chirp linearity, point-rate limits and per-channel ADC/DSP power.",
       "雷射成本、chirp 線性度、點速率限制和每通道 ADC/DSP 功耗。"
      ],
      "trap": [
       "Saying FMCW is strictly better in every dimension.",
       "說 FMCW 在每個面向都比較好。"
      ]
     },
     {
      "q": [
       "Where is FMCW going, and when would you choose it as architect?",
       "FMCW 往哪走？你當架構師什麼時候會選它？"
      ],
      "a": [
       "The path to cost is silicon photonics: coherent receivers, splitters and possibly optical phased arrays integrated on chip to make many parallel channels cheap. FMCW is already used in some long-haul trucking programs, where 300 m plus range and early velocity matter at highway speed, while pulsed 905 and 1550 nm units dominate high-volume ADAS on cost. I would choose by operating domain: highway trucking favors FMCW, a cost-sensitive urban robotaxi may do fine with pulsed lidar plus imaging radar for velocity, and I would track photonic-integration maturity before committing.",
       "降成本的路是矽光子：把相干接收器、分光器，甚至光學相位陣列整合到晶片上，讓大量平行通道變便宜。FMCW 已經用在一些長途卡車自駕計畫，因為高速公路上 300 m 以上的距離和提早知道速度很重要；而大量出貨的 ADAS 因成本仍以 905 和 1550 nm 脈衝式為主。我會依營運範圍選：高速公路卡車偏向 FMCW，成本敏感的都市 robotaxi 用脈衝式 lidar 加成像雷達取得速度可能就夠，並在決定前追蹤光子整合的成熟度。"
      ],
      "key": [
       "Choose by operating domain; silicon photonics is the cost lever.",
       "依營運範圍選擇；矽光子是降成本的槓桿。"
      ],
      "trap": [
       "Declaring one lidar type the winner regardless of use case.",
       "不看應用情境就宣布某種 lidar 勝出。"
      ]
     }
    ]
   },
   {
    "id": "lidar-scan",
    "px": "lidar",
    "part": "l_scan",
    "title": [
     "Spinning, MEMS or solid-state flash: how would you choose a lidar scanning architecture?",
     "機械旋轉、MEMS 還是固態 flash：lidar 的掃描架構要怎麼選？"
    ],
    "why": [
     "It tests whether you can connect scanning mechanism to link budget, field of view and reliability instead of repeating that solid-state is better.",
     "看你能不能把掃描機制連到 link budget、視野和可靠度，而不是只會說固態比較好。"
    ],
    "wrap": [
     "Spinning lidar gives 360 degrees and long range at the cost of moving parts and size; MEMS is compact with about 120 by 25 degrees but still has a moving mirror; flash has no moving parts but spreads its power over the whole field. Matching a 100 W scanned spot across 8192 pixels would need about 820 kW, so a realistic 4 kW flash gets about 1/200 the irradiance and, since range scales with its square root, about 14 m per pulse, or 20 to 50 m with accumulation. A 128-channel spinner at 10 Hz delivers about 2.3 million points per second but needs motion compensation. The practical answer is per-zone requirements: long-range roof units plus short-range blind-spot sensors, moving toward VCSEL-SPAD electronic scanning and eventually FMCW with phased arrays.",
     "旋轉式 lidar 有 360 度和長距離，代價是可動件和體積；MEMS 小巧、視野約 120 × 25 度，但鏡子還是會動；flash 沒有可動件，卻把功率攤到整個視野。要讓 8192 個像素都達到 100 W 掃描光點的照度，需要約 820 kW，實際 4 kW 的 flash 只有約 1/200 照度，距離和平方根成正比，單發約 14 m，累積後約 20 到 50 m。128 通道旋轉式在 10 Hz 下約每秒 230 萬點，但需要運動補償。實務做法是依區域訂需求：車頂長距離加周圍短距補盲，並往 VCSEL-SPAD 電子掃描、最終往 FMCW 加相位陣列發展。"
    ],
    "layers": [
     {
      "q": [
       "Spinning, MEMS or solid-state flash: how would you choose a lidar scanning architecture?",
       "機械旋轉、MEMS 還是固態 flash：lidar 的掃描架構要怎麼選？"
      ],
      "a": [
       "Spinning lidar rotates 32 to 128 laser channels for a 360 degree horizontal view with long range, proven on robotaxi roofs, but it has bearings and motors, is bulky and costly. MEMS steers the beam with a millimeter-scale mirror, giving a compact unit with roughly 120 by 25 degrees of view, but the mirror still moves and is sensitive to shock and temperature. Flash illuminates the whole scene at once with no moving parts, but range is short, so it suits blind-spot sensing. Optical phased arrays steer electronically and are still emerging, and many automotive units use rotating polygon or hybrid designs in a fixed housing.",
       "機械旋轉式讓 32 到 128 個雷射通道一起轉，水平 360 度、距離長，在 robotaxi 車頂上已經驗證過，但有軸承和馬達，體積大又貴。MEMS 用毫米級的微鏡偏轉光束，體積小，視野大約 120 × 25 度，但鏡子還是會動，對衝擊和溫度敏感。Flash 一次照亮整個場景、沒有可動件，但距離短，適合補盲。光學相位陣列（OPA）用電子方式掃描，還在發展中；很多車用產品則是在固定外殼裡用旋轉多面鏡或混合式設計。"
      ],
      "key": [
       "Each architecture trades field of view, range, size and moving parts differently.",
       "每種架構在視野、距離、體積和可動件之間取捨不同。"
      ],
      "trap": [
       "Listing types without the trade-off each one makes.",
       "只列出種類，沒講各自的取捨。"
      ]
     },
     {
      "q": [
       "Solid-state has no moving parts, so isn't it always more reliable? Why not use flash everywhere?",
       "固態沒有可動件，不就一定比較可靠？為什麼不全部用 flash？"
      ],
      "a": [
       "Two corrections. First, solid-state in marketing often includes MEMS, which does have a moving micro-mirror. Second, reliability is not the only requirement: flash must light the entire field of view in every shot, so each pixel gets only a small share of the laser power, limiting range to tens of meters at low reflectivity. That is fine for near-field coverage but not for detecting a dark object at 200 m on a highway. Spinning and polygon units have also accumulated long field life in fleets.",
       "有兩點要修正。第一，行銷上的「固態」常常把 MEMS 也算進去，但 MEMS 其實有會動的微鏡。第二，可靠度不是唯一需求：flash 每一發都要照亮整個視野，每個像素只分到一小部分雷射功率，對低反射率目標的距離只有幾十公尺。這對近場覆蓋沒問題，但在高速公路上偵測 200 m 外的暗色物體就不行。旋轉式和多面鏡式產品在車隊中也已累積很長的實際使用壽命。"
      ],
      "key": [
       "Flash spreads power across the whole field, trading range for no moving parts.",
       "Flash 把功率攤到整個視野，用距離換掉可動件。"
      ],
      "trap": [
       "Equating no moving parts with being better for all jobs.",
       "把「沒有可動件」等同於「什麼都比較好」。"
      ]
     },
     {
      "q": [
       "Quantify the flash range penalty and the point rate of a spinning unit.",
       "量化 flash 的距離損失，再算一下旋轉式的點速率。"
      ],
      "a": [
       "A scanning beam might use about 100 W peak into a 0.1 by 0.1 degree spot. A flash unit with 128 by 64 = 8192 pixels would need 8192 × 100 W ≈ 820 kW of peak power for the same irradiance per pixel, which is impossible. With a realistic peak of about 4 kW it delivers roughly 1/200 of the irradiance per pixel. For extended targets the return falls as 1/R², so range scales with the square root of irradiance: 200 m / √200 ≈ 14 m from a single pulse, and accumulating many pulses brings it to roughly 20 to 50 m. A 128-channel spinning lidar at 0.2 degree horizontal steps has 1800 points per revolution per channel; at 10 Hz that is 128 × 1800 × 10 ≈ 2.3 million points per second.",
       "掃描式光束大約用 100 W 峰值打進 0.1 × 0.1 度的光點。128 × 64 = 8192 像素的 flash 要達到每像素相同照度，需要 8192 × 100 W ≈ 820 kW 峰值功率，不可能。實際約 4 kW 峰值，每像素照度只有約 1/200。對面積型目標，回波隨 1/R² 衰減，所以距離和照度的平方根成正比：200 m / √200 ≈ 14 m（單發），累積多發之後大約到 20 到 50 m。128 通道的旋轉式 lidar 以水平 0.2 度步進，每通道每圈 1800 點；10 Hz 下就是 128 × 1800 × 10 ≈ 230 萬點/秒。"
      ],
      "key": [
       "Peak power per pixel and range scaling with the square root of irradiance.",
       "每像素峰值功率，以及距離隨照度平方根縮放。"
      ],
      "trap": [
       "Claiming flash has the same range if you just use a bigger laser.",
       "說 flash 只要換大雷射就能有一樣的距離。"
      ]
     },
     {
      "q": [
       "What are the failure modes and limits of each approach?",
       "每種做法的失效模式和極限是什麼？"
      ],
      "a": [
       "Spinning: bearing and motor wear, rooftop exposure, size and cost, and a rolling-shutter effect because one rotation takes 100 ms, so points need ego-motion compensation. MEMS: a mirror of a few millimeters limits receive aperture and therefore range, resonant frequency drifts with temperature, and automotive shock and vibration can excite or damage it, while a wider field means larger mirror angles. Flash: short range, sunlight background and crosstalk. OPA: side lobes, optical loss and beam divergence. All of them need window cleaning and heating, because a dirty or iced window blinds any lidar.",
       "旋轉式：軸承和馬達磨耗、車頂曝曬、體積和成本，而且轉一圈要 100 ms，有類似 rolling shutter 的效應，點雲要做自車運動補償。MEMS：幾毫米的鏡子限制了接收孔徑，也就限制了距離；共振頻率隨溫度飄移，車用的衝擊和振動可能激發或損壞它，視野越寬鏡子擺角越大。Flash：距離短、受陽光背景和串擾影響。OPA：旁瓣、光學損耗和光束發散。全部都需要窗口清潔和加熱，因為窗口髒了或結冰，任何 lidar 都會瞎。"
      ],
      "key": [
       "Name the specific failure mechanism per architecture, including motion distortion and window contamination.",
       "說出每種架構具體的失效機制，包括運動失真和窗口髒污。"
      ],
      "trap": [
       "Saying spinning lidar just wears out, without other trade-offs.",
       "只說旋轉式會磨損，沒有其他取捨。"
      ]
     },
     {
      "q": [
       "Where is the industry going, and how would you specify a sensor suite?",
       "業界往哪走？你會怎麼訂感測器套件的規格？"
      ],
      "a": [
       "Robotaxis typically mount a long-range spinning or hybrid unit on the roof plus several short-range blind-spot lidars around the body. Consumer ADAS uses forward-facing hybrid solid-state units with a 1D mechanical axis and many VCSEL-SPAD channels behind the windshield or on the roof. Addressable VCSEL and SPAD arrays are making electronic scanning cheaper, and FMCW with optical phased arrays is the long-term bet. I would specify per zone, range at 10 percent reflectivity, angular resolution, field of view and frame rate, then pick the architecture per zone, validated for automotive vibration, temperature and cleaning.",
       "Robotaxi 一般在車頂放一顆長距離旋轉式或混合式，車身周圍再放幾顆短距補盲 lidar。消費車的 ADAS 則用前向的混合固態式，一個機械軸搭配大量 VCSEL-SPAD 通道，裝在擋風玻璃後或車頂。可定址的 VCSEL 和 SPAD 陣列讓電子掃描變便宜，FMCW 加 OPA 則是長期押注。我會依區域訂規格：10% 反射率下的距離、角解析度、視野和 frame rate，再為每個區域選架構，並通過車規振動、溫度和清潔驗證。"
      ],
      "key": [
       "Specify requirements per zone, then mix architectures.",
       "依區域訂需求，再混搭不同架構。"
      ],
      "trap": [
       "Choosing a single lidar type for the whole vehicle.",
       "整台車只選一種 lidar。"
      ]
     }
    ]
   },
   {
    "id": "hamr",
    "px": "hdd",
    "part": "h_head",
    "title": [
     "Why do hard drives need HAMR or MAMR at all? Why not just keep shrinking the bits?",
     "硬碟為什麼需要 HAMR 或 MAMR？繼續把 bit 做小不就好了？"
    ],
    "why": [
     "Tests whether you understand the magnetic recording trilemma (SNR, thermal stability, writability) and can judge a new technology by its physics and its reliability, not its marketing.",
     "看你懂不懂磁記錄的三難困境（SNR、熱穩定性、可寫性），並能從物理和可靠度判斷新技術，而不是背行銷名詞。"
    ],
    "wrap": [
     "HDDs need energy assist because of the trilemma: smaller grains for SNR fall below the KuV of about 60 kT stability limit, and high-Ku media like FePt need around 7 T to switch while heads top out near 2.4 T. HAMR heats the spot to about 450 degrees C for a nanosecond so it can be written; MAMR helps with a microwave oscillator but with less headroom. At 1.5 Tb per square inch a 3.5-inch platter holds about 3 TB, so ten platters give about 30 TB. The reliability risk is the near-field transducer and head-disk interface, tied to write workload. Long term the limit is IOPS per TB and rebuild time, so HDDs belong in a capacity tier behind flash.",
     "硬碟需要能量輔助是因為三難：為了 SNR 縮小晶粒，就跌破 KuV 約 60 kT 的穩定門檻；改用 FePt 這種高 Ku 介質，又需要約 7 T 才翻得動，但磁頭上限約 2.4 T。HAMR 把寫入點加熱到約 450°C、約 1 ns 讓它可寫；MAMR 用微波振盪器輔助，但天花板比較低。1.5 Tb/in² 時一片 3.5 吋碟約 3 TB，10 片約 30 TB。可靠度風險在 NFT 和磁頭碟片介面，跟寫入量有關。長期的限制是每 TB IOPS 和重建時間，所以 HDD 應該放在快閃後面當容量層。"
    ],
    "layers": [
     {
      "q": [
       "Why do hard drives need HAMR or MAMR at all? Why not just keep shrinking the bits?",
       "硬碟為什麼需要 HAMR 或 MAMR？繼續把 bit 做小不就好了？"
      ],
      "a": [
       "Each bit is stored in a group of magnetic grains, and SNR depends on having enough grains per bit, so smaller bits need smaller grains. But a grain only stays magnetized if its anisotropy energy KuV is about 60 times kT or more; below that, thermal energy flips it within years, which is the superparamagnetic limit. You can keep small grains stable by using a higher-Ku material such as FePt, but then the coercivity is far beyond what any write head can produce. HAMR heats the spot with a laser so the medium becomes writable for a nanosecond, then cools it into a stable state; MAMR uses a microwave field to help switching instead.",
       "每個 bit 是由一群磁性晶粒組成，SNR 取決於每個 bit 有多少晶粒，所以 bit 要變小，晶粒就得變小。但晶粒要保持磁化，異向性能量 KuV 大約要是 kT 的 60 倍以上；低於這個值，熱擾動幾年內就會把它翻掉，這就是超順磁極限（superparamagnetic limit）。可以改用 Ku 很高的材料（例如 FePt）讓小晶粒也穩定，但它的矯頑力遠超過任何寫入磁頭能產生的磁場。HAMR 用雷射把寫入點加熱，讓介質在約 1 ns 內變得可寫，冷卻後就鎖住；MAMR 則是用微波場幫忙翻轉。"
      ],
      "key": [
       "Name the trilemma: small grains for SNR, high Ku for stability, and then the head cannot write; energy assist breaks the deadlock.",
       "講出三難：小晶粒換 SNR、高 Ku 換穩定，結果磁頭寫不動；能量輔助就是用來打破這個僵局。"
      ],
      "trap": [
       "Saying HAMR just makes bits smaller without explaining why plain perpendicular recording cannot.",
       "只說「HAMR 讓 bit 更小」，卻講不出為什麼傳統 PMR 做不到，會被認為只是背名詞。"
      ]
     },
     {
      "q": [
       "Isn't a stronger write head enough? Or isn't MAMR the easier path since it has no laser?",
       "那把寫入磁頭做強一點不行嗎？或者 MAMR 沒有雷射，不是比較簡單？"
      ],
      "a": [
       "A stronger head is capped by materials: the best pole material, FeCo, saturates around 2.4 T, while FePt anisotropy fields are around 7 T or more, so no conventional head can switch it at room temperature. MAMR is easier to manufacture because it adds a spin-torque oscillator in the write gap instead of a laser, and variants like energy-assisted PMR shipped first. But its assist is smaller, a few tens of percent in effective field, so its density headroom is closer to an incremental step. HAMR is harder but can use media with roughly ten times the anisotropy, which is why its roadmap goes much further.",
       "磁頭強度被材料卡住：最好的磁極材料 FeCo 飽和磁通約 2.4 T，而 FePt 的異向性磁場約 7 T 以上，常溫下傳統磁頭根本翻不動。MAMR 在寫入間隙放一顆自旋力矩振盪器（STO），不用雷射，量產比較容易，類似的 energy-assisted PMR 也比較早出貨。但它的輔助比較小，有效磁場大概只提升幾十個百分比，密度空間比較像漸進式改良。HAMR 難做，但可以用異向性大約高 10 倍的介質，所以它的路線圖能走得更遠。"
      ],
      "key": [
       "Quantify the head limit (about 2.4 T) versus media need (about 7 T) and position MAMR as lower risk but lower headroom.",
       "用數字對比磁頭上限（約 2.4 T）與介質需求（約 7 T），並把 MAMR 定位成風險低、但天花板也低。"
      ],
      "trap": [
       "Treating MAMR and HAMR as interchangeable, or claiming a better coil solves it.",
       "把 MAMR 和 HAMR 當成可以互換，或以為線圈做好一點就能解決。"
      ]
     },
     {
      "q": [
       "Give me a number: how does areal density turn into drive capacity?",
       "給個數字：面密度怎麼換算成整顆硬碟的容量？"
      ],
      "a": [
       "A 3.5-inch platter records from roughly 0.8 to 1.8 inch radius, so one surface is about pi times (1.8 squared minus 0.8 squared), about 8 square inches. At 1.5 Tb per square inch that is about 12 Tb, or 1.5 TB raw per surface and 3 TB per platter; after servo, ECC and spare overhead, roughly 2.5 to 3 TB usable. Ten platters gives about 30 TB, which matches current HAMR products. At 1 Tb per square inch each bit is about 645 square nanometers, roughly 25 by 26 nm, holding only about ten 8 nm grains, which shows how little room is left.",
       "3.5 吋碟片的記錄區大約從半徑 0.8 吋到 1.8 吋，單面面積約 π ×（1.8² − 0.8²）≈ 8 平方吋。以 1.5 Tb/in² 計算約 12 Tb，也就是單面原始約 1.5 TB、每片約 3 TB；扣掉 servo、ECC、備用區後大約剩 2.5 到 3 TB 可用。10 片碟就是約 30 TB，跟目前的 HAMR 產品對得上。1 Tb/in² 時每個 bit 約 645 nm²，大約 25 × 26 nm，裡面只放得下約 10 顆 8 nm 晶粒，可見剩下的空間有多小。"
      ],
      "key": [
       "Do the annulus area times density times platter count, and convert bit area into grains per bit.",
       "用環形面積 × 面密度 × 碟片數算出容量，再把 bit 面積換算成每 bit 幾顆晶粒。"
      ],
      "trap": [
       "Quoting a capacity without being able to derive it, or forgetting format overhead.",
       "只報容量數字卻推不出來，或忘了扣格式化 overhead。"
      ]
     },
     {
      "q": [
       "So what is the catch? How reliable is a laser flying a few nanometers over the disk?",
       "那代價是什麼？一顆雷射在離碟片幾奈米的地方飛，可靠度怎麼樣？"
      ],
      "a": [
       "The weak spot is not the laser diode itself but the near-field transducer, a tiny plasmonic antenna that focuses light to a spot of a few tens of nanometers and gets very hot itself. It can deform or recess over time, and the heated medium, around 400 to 450 degrees C at the spot, can outgas or pick up contamination at the head-disk interface. The laser is on only during writes, so reliability is specified by write workload, and vendors now ship HAMR drives with the same MTBF and around 550 TB per year workload ratings as conventional drives. The failure modes to watch are gradual write-quality degradation and head wear rather than sudden laser death, so monitoring and head-level health metrics matter.",
       "弱點其實不是雷射二極體本身，而是近場轉換器（NFT），它是一個把光聚焦到幾十奈米的電漿子天線，自己也會很燙。長時間下它可能變形或後縮，而被加熱到約 400 到 450°C 的介質也可能在磁頭與碟片介面產生出氣或污染。雷射只在寫入時開，所以可靠度跟寫入量綁在一起；廠商現在出貨的 HAMR 硬碟，MTBF 和約 550 TB/年的工作負載規格都跟傳統硬碟一樣。要注意的失效模式是寫入品質慢慢劣化和磁頭磨耗，不是雷射突然掛掉，所以監控與磁頭層級的健康指標很重要。"
      ],
      "key": [
       "Identify the NFT and head-disk interface as the reliability risk, tied to write workload.",
       "指出 NFT 和磁頭碟片介面才是可靠度風險，而且跟寫入量有關。"
      ],
      "trap": [
       "Saying the laser will burn out or, the opposite, that it is no different from a normal drive, without naming the mechanism.",
       "說「雷射會燒掉」或反過來說「跟一般硬碟一樣」，卻講不出實際機制。"
      ]
     },
     {
      "q": [
       "Where does this go next, and how would you position HDDs against QLC SSDs as an architect?",
       "接下來會往哪走？如果你是架構師，HDD 跟 QLC SSD 要怎麼分工？"
      ],
      "a": [
       "HAMR roadmaps target 4 to 5 Tb per square inch, roughly 50 TB and beyond, and heated-dot recording on patterned media is the longer-term path toward around 10 Tb per square inch. The HDD's argument is cost per TB, still several times cheaper than QLC, plus decent TB per watt at idle-heavy duty. Its weakness is IOPS per TB: a drive still does about 150 to 200 random IOPS whether it is 10 TB or 50 TB, so bigger drives get colder per TB and rebuild times stretch to days. As an architect I would put HDDs in a cold and warm capacity tier behind flash, with erasure coding across failure domains, and size for rebuild time and IOPS per TB, not just raw capacity.",
       "HAMR 路線圖目標是 4 到 5 Tb/in²，大約 50 TB 以上；更長期是在圖案化介質上做 heated-dot recording，往約 10 Tb/in² 走。HDD 的優勢是每 TB 成本，仍比 QLC 便宜好幾倍，而且以閒置為主的負載下每瓦 TB 也不錯。弱點是每 TB 的 IOPS：不管 10 TB 還是 50 TB，一顆碟還是只有約 150 到 200 random IOPS，容量越大每 TB 就越「冷」，重建時間也拉長到好幾天。我會把 HDD 放在快閃後面的冷／溫容量層，跨故障域做 erasure coding，規劃時看重建時間和每 TB IOPS，而不是只看原始容量。"
      ],
      "key": [
       "Bring in IOPS per TB and rebuild time as the real limit on ever-larger drives.",
       "提出每 TB IOPS 和重建時間，才是硬碟越做越大的真正限制。"
      ],
      "trap": [
       "Predicting SSDs will simply kill HDDs, ignoring cost per TB, or ignoring that bigger drives get slower per TB.",
       "直接說 SSD 會取代 HDD，忽略每 TB 成本，或沒想到大容量碟每 TB 效能更差。"
      ]
     }
    ]
   },
   {
    "id": "helium",
    "px": "hdd",
    "part": "h_seal",
    "title": [
     "Why are high-capacity hard drives filled with helium?",
     "為什麼大容量硬碟裡面要灌氦氣？"
    ],
    "why": [
     "Checks whether you can connect gas properties to drag, flutter, power and platter count, and whether you think about the seal as a lifetime reliability item.",
     "看你能不能把氣體性質連到阻力、碟片顫動、功耗和碟片數，並且把密封當成整個壽命期的可靠度問題來看。"
    ],
    "wrap": [
     "Helium is about one seventh the density of air, so drag and turbulence drop, cutting spindle power by roughly 20 percent and reducing flutter so platters can be thinner and tracks tighter, going from 5 to 6 platters in air to 10 or more. You cannot use vacuum because the head flies on a gas bearing about 1 to 2 nm high. A laser-welded seal leaking about 1e-8 atm·cc/s loses under 1 percent of gas per year, so normal permeation is not the problem; seal defects are, and they show up as rising errors as fly height changes. Monitor the helium SMART trend, and treat sealing as the platform that makes HAMR and dual actuators work.",
     "氦氣密度約是空氣的 1/7，阻力和亂流下降，主軸功耗省約 20%，碟片顫動變小，所以碟片可以更薄、磁軌更窄，從空氣的 5 到 6 片變成 10 片以上。不能抽真空，因為磁頭是靠約 1 到 2 nm 高的氣墊飛行。雷射焊接密封約 1e-8 atm·cc/s 的洩漏率，一年漏不到 1%，所以正常滲透不是問題，密封缺陷才是，會隨飛行高度改變表現為錯誤增加。要監控氦氣 SMART 趨勢，並把密封當成讓 HAMR 和雙讀寫臂可行的平台。"
    ],
    "layers": [
     {
      "q": [
       "Why are high-capacity hard drives filled with helium?",
       "為什麼大容量硬碟裡面要灌氦氣？"
      ],
      "a": [
       "Helium is about one seventh the density of air, so the spinning platters and the arm see much less aerodynamic drag and turbulence. Less drag means lower spindle power, and less turbulence means less disk flutter and arm buffeting, so the servo can hold tighter tracks. Because flutter is lower, platters can be made thinner and spaced closer, fitting more platters in the same 1-inch-high 3.5-inch form factor. Helium also conducts heat several times better than air, so the drive runs a few degrees cooler.",
       "氦氣密度約只有空氣的 1/7，旋轉的碟片和讀寫臂受到的空氣阻力和亂流都小很多。阻力小，主軸馬達功耗就低；亂流小，碟片顫動（flutter）和讀寫臂晃動就少，servo 可以把磁軌追得更緊。因為顫動變小，碟片可以做得更薄、間距更近，同樣 1 吋高的 3.5 吋外殼裡可以塞更多片。氦氣的導熱也比空氣好好幾倍，所以硬碟溫度會低幾度。"
      ],
      "key": [
       "Low density gives less drag and flutter, which gives power savings, tighter tracks and more, thinner platters.",
       "低密度帶來低阻力、低顫動，進而換到省電、更窄的磁軌，以及更多、更薄的碟片。"
      ],
      "trap": [
       "Saying helium is for cooling only, or that it is just to keep dust out.",
       "只說氦氣是為了散熱，或只是為了防塵，沒抓到重點。"
      ]
     },
     {
      "q": [
       "If less gas is better, why not pull a vacuum instead?",
       "既然氣體越少越好，那為什麼不乾脆抽真空？"
      ],
      "a": [
       "The premise is wrong: the head needs gas. The slider flies on a gas bearing only about 1 to 2 nanometers of clearance at the read element, and that bearing is what keeps it from crashing into the platter at about 100 km/h relative speed. In vacuum there is no lift and also no convection, so heat from the spindle and heads could not leave the stack. Helium is the sweet spot: an inert, low-density gas that still forms a bearing, though the slider's air-bearing surface has to be redesigned because helium's mean free path is about three times longer than air's.",
       "這個前提錯了：磁頭需要氣體。滑塊（slider）是靠氣體軸承飛行的，讀取元件處的間隙只有約 1 到 2 nm，就是這層氣墊讓它在約時速 100 公里的相對速度下不會撞上碟片。真空就沒有升力，也沒有對流，主軸和磁頭的熱散不出去。氦氣剛好是平衡點：惰性、密度低，但仍能形成氣墊；只是因為氦氣的平均自由徑約是空氣的 3 倍，滑塊的氣墊面要重新設計。"
      ],
      "key": [
       "Correct the premise: the flying head depends on a gas bearing, so the goal is a light inert gas, not no gas.",
       "修正前提：飛行磁頭靠氣體軸承，所以要的是輕的惰性氣體，不是沒有氣體。"
      ],
      "trap": [
       "Agreeing that vacuum would be better shows you do not know how the head flies.",
       "附和「真空更好」，代表不知道磁頭是怎麼飛的。"
      ]
     },
     {
      "q": [
       "Put numbers on it: platters, power, and how fast does the helium leak?",
       "給數字：碟片數、功耗，還有氦氣漏得多快？"
      ],
      "a": [
       "Air-filled 3.5-inch drives topped out around 5 to 6 platters; helium drives went to 7, then 8, 9, and now 10 or more with thinner substrates. Early helium drives cut idle power by roughly 20 to 25 percent, for example from about 7.5 W to about 5.5 W, and with more capacity per drive the watts per TB improved far more. For the leak, assume a laser-welded seal with a leak rate around 1e-8 atm·cc/s: over a year of about 3.2e7 seconds that is about 0.3 cc, against roughly 50 cc of internal gas, or under 1 percent per year. That is why vendors can spec helium retention well beyond the 5-year warranty.",
       "充空氣的 3.5 吋硬碟大約只能塞 5 到 6 片；氦氣硬碟從 7 片、8 片、9 片，到現在搭配更薄的基板可以做到 10 片以上。早期氦氣碟的閒置功耗大約降 20% 到 25%，例如從約 7.5 W 降到約 5.5 W；再加上單顆容量變大，每 TB 的瓦數改善更多。漏氣的部分，假設雷射焊接密封的洩漏率約 1e-8 atm·cc/s：一年約 3.2e7 秒，約漏 0.3 cc；內部氣體約 50 cc，一年不到 1%。所以廠商可以把氦氣保持時間規格訂得遠超過 5 年保固。"
      ],
      "key": [
       "Convert leak rate to percent per year and connect platter count and power to watts per TB.",
       "把洩漏率換算成每年百分比，並把碟片數和功耗連到每 TB 瓦數。"
      ],
      "trap": [
       "Saying helium leaks through everything so the drive dies quickly, without estimating it.",
       "說「氦氣什麼都漏得出去，硬碟很快就掛」，卻沒有實際估算。"
      ]
     },
     {
      "q": [
       "What actually fails, and how would you notice in a fleet?",
       "實際上會怎麼壞？在一整個機群裡你怎麼發現？"
      ],
      "a": [
       "The risk is a seal defect or damage, such as a cracked weld or a stressed connector feedthrough, rather than normal permeation. As helium is replaced by air, the gas bearing changes, fly height and flutter go up, and you see rising error rates, retries and eventually head-disk contact. Drives expose a helium level SMART attribute, so fleet monitoring should alert on a falling trend before errors appear. Helium drives also cannot be opened for data recovery outside very specialized labs, and their sealed design makes them insensitive to altitude, unlike air drives that are usually limited to about 3,000 m.",
       "風險在密封缺陷或受損，例如焊道裂開、連接器 feedthrough 受力，而不是正常的滲透。氦氣被空氣取代後，氣墊特性改變，飛行高度和顫動都變大，會看到錯誤率、重試次數上升，最後磁頭碰到碟片。硬碟有氦氣濃度的 SMART 屬性，機群監控應該在錯誤出現前就對下降趨勢告警。氦氣碟也幾乎無法開蓋救資料，除非是很專業的實驗室；另外因為是密封的，它不怕高海拔，不像充空氣的硬碟通常限制在約 3,000 m 以下。"
      ],
      "key": [
       "Link leak to fly-height change and error rate, and use the helium SMART trend as an early warning.",
       "把漏氣連到飛行高度變化和錯誤率，並用氦氣 SMART 趨勢當作早期預警。"
      ],
      "trap": [
       "Only watching reallocated sectors, which react after the damage is already done.",
       "只看 reallocated sector，那是傷害已經發生之後才會動的指標。"
      ]
     },
     {
      "q": [
       "Where does sealed-drive design go from here?",
       "密封硬碟接下來會怎麼發展？"
      ],
      "a": [
       "Helium is now the baseline for every high-capacity drive, so the gains come from combining it with other levers: thinner glass or aluminum substrates for 10 to 11 platters, HAMR or energy-assisted heads for density, and dual actuators to restore IOPS per TB. Sealing also enables tighter control of the internal environment, which matters for HAMR because contamination at the hot head-disk interface is a key wear mechanism. As an architect, I would treat helium drives as standard, buy on TB per watt and cost per TB, and make sure fleet telemetry includes helium level and head health, not only the classic SMART counters.",
       "現在高容量硬碟全都是氦氣，所以進步來自跟其他手段結合：更薄的玻璃或鋁基板做到 10 到 11 片、HAMR 或能量輔助磁頭提升密度、雙讀寫臂（dual actuator）把每 TB IOPS 拉回來。密封也讓內部環境更好控制，這對 HAMR 很重要，因為高溫的磁頭碟片介面上的污染是主要磨耗機制。如果我是架構師，會把氦氣碟當標準配備，採購時看每瓦 TB 和每 TB 成本，並確保機群遙測有收氦氣濃度和磁頭健康度，而不是只有傳統 SMART 計數。"
      ],
      "key": [
       "Helium is a platform that enables HAMR, more platters and dual actuators, not a standalone feature.",
       "氦氣是一個平台，讓 HAMR、更多碟片、雙讀寫臂成為可能，而不是單獨的賣點。"
      ],
      "trap": [
       "Talking about helium as a new feature as if it were still optional in high-capacity drives.",
       "把氦氣講成新功能，好像大容量硬碟還可以選擇不用。"
      ]
     }
    ]
   },
   {
    "id": "hdd-vib",
    "px": "hdd",
    "part": "h_rv",
    "title": [
     "Why do hard drives slow down when you pack 60 or 100 of them into one JBOD?",
     "為什麼一個 JBOD 塞 60 顆或 100 顆硬碟，效能會掉？"
    ],
    "why": [
     "Tests whether you can reason from track pitch and servo bandwidth to real throughput loss, and whether you know that chassis, fans and neighbors are part of the storage system.",
     "看你能不能從磁軌間距和 servo 頻寬推到實際的吞吐量損失，以及知不知道機箱、風扇和隔壁的硬碟都是儲存系統的一部分。"
    ],
    "wrap": [
     "Tracks are about 50 nm apart and the head must stay within a few nanometers, so seek torque from neighboring drives and fan or acoustic energy push heads off track, and each write fault costs a full 8.3 ms revolution. A 20 rad/s² disturbance at 100 Hz moves the head about 2.3 µm, and even 40 dB of servo rejection leaves half a track, so drives need RV accelerometers with feed-forward. The damage shows up as tail latency and RAID timeouts, not averages. Design it as one vibration budget across drives, chassis and fans, qualify RV-rated drives, and monitor per-slot latency.",
     "磁軌間距約 50 nm，磁頭偏差要在幾 nm 內，所以隔壁硬碟的尋軌力矩、風扇或聲波都會把磁頭推離磁軌，每次寫入停寫就損失一整圈 8.3 ms。100 Hz、20 rad/s² 的擾動會讓磁頭移動約 2.3 µm，就算 servo 抑制 40 dB 還剩半條磁軌，所以需要 RV 加速度計加前饋。傷害會表現在尾延遲和 RAID timeout，而不是平均值。要把硬碟、機箱、風扇當成同一份振動預算設計，只用有 RV 規格的硬碟，並按槽位監控延遲。"
    ],
    "layers": [
     {
      "q": [
       "Why do hard drives slow down when you pack 60 or 100 of them into one JBOD?",
       "為什麼一個 JBOD 塞 60 顆或 100 顆硬碟，效能會掉？"
      ],
      "a": [
       "Modern tracks are only about 50 nm apart, and the head must stay within roughly 10 percent of that, a few nanometers, to write safely. In a dense JBOD every drive's actuator seek produces a reaction torque that rocks the chassis, and many drives seeking at once add up to rotational vibration that pushes heads off track. When the off-track error exceeds the write-fault threshold the drive must stop writing and wait for the sector to come around again, about 8.3 ms at 7200 rpm. The famous demo of someone shouting at a disk array and seeing latency spikes is exactly this: acoustic energy coupling into the servo.",
       "現在的磁軌間距只有約 50 nm，磁頭要安全寫入必須偏差在約 10% 以內，也就是幾 nm。在高密度 JBOD 裡，每顆硬碟尋軌時讀寫臂的反作用力矩都會晃動機箱，很多顆同時尋軌就疊加成旋轉振動（RV），把磁頭推離磁軌。偏軌超過寫入保護門檻時，硬碟必須停寫，等那個 sector 轉回來，7200 rpm 下約 8.3 ms。那個有名的「對著磁碟陣列大吼、延遲就飆高」的影片，就是聲波能量耦合進 servo 的結果。"
      ],
      "key": [
       "Connect nanometer track pitch, write-fault inhibit and lost revolutions to throughput.",
       "把奈米級磁軌間距、寫入保護停寫、損失一圈的時間連到吞吐量。"
      ],
      "trap": [
       "Blaming it on heat or on the backplane bandwidth instead of mechanical vibration.",
       "把原因歸咎於溫度或背板頻寬，而不是機械振動。"
      ]
     },
     {
      "q": [
       "Isn't it enough to bolt the drives in tightly, or put them on rubber grommets?",
       "把硬碟鎖緊一點，或墊橡膠減震不就好了？"
      ],
      "a": [
       "Neither alone fixes it. Rigid mounting couples every drive's seek torque straight into its neighbors, and rubber isolation can move the resonance down into the 100 to 500 Hz band where the servo has less gain, sometimes amplifying the problem. The working answer is at three levels: a stiff, damped chassis with tuned drive carriers, fan speeds and blade-pass frequencies kept away from servo-sensitive bands, and drives with RV sensors. Those are a pair of linear accelerometers on the drive PCB whose difference gives rotational acceleration, fed forward into the servo to cancel the disturbance before it shows up as position error.",
       "單靠任何一種都不夠。鎖死會把每顆硬碟的尋軌力矩直接傳給隔壁；橡膠隔振則可能把共振頻率往下移到 100 到 500 Hz，那裡 servo 增益比較小，有時反而放大問題。實際做法分三層：剛性夠、有阻尼的機箱加上調校過的硬碟托架；風扇轉速和葉片通過頻率避開 servo 敏感頻段；以及有 RV sensor 的硬碟。RV sensor 是硬碟 PCB 上的兩顆線性加速度計，相減得到旋轉加速度，以前饋（feed-forward）方式送進 servo，在它變成位置誤差前就抵銷掉。"
      ],
      "key": [
       "Explain RV feed-forward from differential accelerometers and that isolation can shift resonance into a worse band.",
       "講出差動加速度計的 RV 前饋，以及隔振可能把共振移到更糟的頻段。"
      ],
      "trap": [
       "Assuming more damping is always better without thinking about frequency.",
       "以為阻尼越多越好，沒有考慮頻率。"
      ]
     },
     {
      "q": [
       "Estimate how much vibration it takes to knock a head off track.",
       "估算一下，要多大的振動才會把磁頭推離磁軌？"
      ],
      "a": [
       "Displacement from a sinusoidal acceleration is a divided by (2 pi f) squared. For rotational vibration of 20 rad/s² at 100 Hz, the angle is 20 / (628)², about 5e-5 rad, and at a 45 mm arm radius that is about 2.3 µm, roughly 45 track pitches. The servo loop might reject about 40 dB, or 100 times, at 100 Hz, leaving about 23 nm, which is still about half a track, so without feed-forward the drive would write-fault constantly. Enterprise drives are specified to hold throughput at roughly 12 to 21 rad/s², while desktop drives can lose 30 to 50 percent of throughput at a fraction of that. If 20 percent of writes each lose one 8.3 ms revolution, a sequential stream that averaged about 1 ms per operation slows several times over.",
       "正弦加速度造成的位移是 a /（2πf）²。以 100 Hz、20 rad/s² 的旋轉振動計算，角度 = 20 / 628² ≈ 5e-5 rad，乘上約 45 mm 的讀寫臂半徑約 2.3 µm，大約是 45 條磁軌。servo 迴路在 100 Hz 大概只能抑制約 40 dB（100 倍），剩約 23 nm，還是半條磁軌，所以沒有前饋的話硬碟會一直寫入保護停寫。企業級硬碟大約規格在 12 到 21 rad/s² 下維持吞吐量，桌上型硬碟在幾分之一的振動下就可能掉 30% 到 50%。如果 20% 的寫入各損失一圈 8.3 ms，原本每筆約 1 ms 的循序寫入就會慢好幾倍。"
      ],
      "key": [
       "Use a/(2 pi f)² and loop rejection to show why nanometer tracking needs feed-forward.",
       "用 a /（2πf）² 和迴路抑制量說明奈米級追軌為什麼需要前饋。"
      ],
      "trap": [
       "Saying it just slows down a bit without connecting it to revolution time and fault rate.",
       "只說「會慢一點」，沒有連到一圈的時間和停寫比例。"
      ]
     },
     {
      "q": [
       "What are the failure modes in production, and why do they get missed?",
       "在實際環境裡會出什麼問題？為什麼常常沒被發現？"
      ],
      "a": [
       "The first symptom is tail latency, not average throughput: p99 and p99.9 jump while averages look fine, so dashboards miss it. Worse, a drive stuck in long retries can exceed the RAID controller's timeout and get kicked out of the array, triggering a rebuild that adds even more seek load and vibration, which is why NAS and enterprise drives limit error recovery time to about 7 seconds. Common real causes are desktop drives without RV sensors in dense enclosures, fan curve changes after a firmware update, a failed fan making the others spin up, and a loose carrier. Diagnosis needs per-drive latency histograms correlated with slot position and fan RPM.",
       "第一個症狀是尾延遲，不是平均吞吐量：平均看起來正常，但 p99、p99.9 飆高，儀表板看不出來。更糟的是，硬碟卡在長時間重試可能超過 RAID 控制器的 timeout 被踢出陣列，觸發重建，又帶來更多尋軌和振動；這也是 NAS 和企業級硬碟要把錯誤恢復時間限制在約 7 秒的原因。常見的真實原因有：高密度機箱裡用了沒有 RV sensor 的桌上型硬碟、韌體更新後風扇曲線變了、一顆風扇壞掉讓其他風扇拉高轉速、托架鬆脫。診斷要看每顆硬碟的延遲直方圖，並跟槽位和風扇轉速做關聯。"
      ],
      "key": [
       "Point to tail latency, RAID timeouts and rebuild feedback loops, and correlate with slot and fan data.",
       "指出尾延遲、RAID timeout 和重建造成的惡性循環，並跟槽位、風扇資料做關聯。"
      ],
      "trap": [
       "Looking only at SMART or average MB/s and declaring the drives healthy.",
       "只看 SMART 或平均 MB/s 就說硬碟沒問題。"
      ]
     },
     {
      "q": [
       "As drives keep getting denser, what would you design for?",
       "硬碟密度繼續提升，你會怎麼設計？"
      ],
      "a": [
       "Track pitch keeps shrinking, so drives add dual-stage actuation, with piezo micro-actuators at the head that raise servo bandwidth well into the kilohertz range, plus better RV feed-forward. Multi-actuator drives split the stack into two independently moving arms, which also changes the vibration picture inside the drive. At the system level I would co-design chassis stiffness, drive carriers and fan control as one vibration budget, validate with all drives seeking at once plus fans at maximum, and qualify only RV-rated drives for dense enclosures. Operationally, I would monitor tail latency per slot so a vibration problem shows up as a pattern before it shows up as array failures.",
       "磁軌間距持續縮小，所以硬碟加上雙段式致動：在磁頭端放壓電微致動器，把 servo 頻寬拉高到 kHz 等級，並改善 RV 前饋。多讀寫臂硬碟把碟片組分成兩組獨立動作的手臂，也讓硬碟內部的振動狀況不同。系統層面，我會把機箱剛性、硬碟托架和風扇控制當成同一份振動預算一起設計，用「全部硬碟同時尋軌加上風扇全速」做驗證，並且高密度機箱只認證有 RV 規格的硬碟。維運上，按槽位監控尾延遲，讓振動問題在變成陣列故障之前就以模式形式浮現。"
      ],
      "key": [
       "Treat vibration as a system budget across drive, chassis and fans, validated at worst case.",
       "把振動當成橫跨硬碟、機箱、風扇的系統預算，並以最壞情況驗證。"
      ],
      "trap": [
       "Saying SSDs will replace HDDs so it does not matter, which dodges the design question.",
       "說「反正會被 SSD 取代，所以不重要」，等於迴避設計問題。"
      ]
     }
    ]
   },
   {
    "id": "smr",
    "px": "hdd",
    "part": "h_platter",
    "title": [
     "What is SMR, and why do some people refuse to put SMR drives in their arrays?",
     "SMR 是什麼？為什麼有人堅持不把 SMR 硬碟放進陣列？"
    ],
    "why": [
     "Checks whether you understand that density tricks move complexity into the write path, and whether you can match a media type to a workload instead of to a spec sheet.",
     "看你懂不懂密度技巧會把複雜度搬到寫入路徑，以及能不能依工作負載選媒體，而不是只看規格表。"
    ],
    "wrap": [
     "SMR overlaps tracks like roof shingles for about 10 to 20 percent more capacity, but zones of around 256 MB must be written sequentially. A random 4 KB overwrite can mean rewriting about 128 MB, over a second instead of 10 ms, so drive-managed SMR hides it with a media cache that fills in minutes under sustained writes. That makes RAID and ZFS rebuilds the worst case, especially when the host does not even know the drive is shingled. At scale, use host-managed SMR with ZBC zones behind an append-only, log-structured layer, the same model as ZNS SSDs.",
     "SMR 讓磁軌像屋瓦一樣重疊，多出約 10% 到 20% 容量，但約 256 MB 的 zone 必須循序寫入。隨機 4 KB 覆寫可能要重寫約 128 MB，花一秒以上而不是 10 ms，所以 drive-managed SMR 用 media cache 擋，但持續寫入幾分鐘就滿。因此 RAID 和 ZFS 重建是最壞情況，尤其主機根本不知道它是疊瓦式。大規模使用要用 host-managed SMR，透過 ZBC zone 放在 append-only、log-structured 的儲存層後面，跟 ZNS SSD 同一套模型。"
    ],
    "layers": [
     {
      "q": [
       "What is SMR, and why do some people refuse to put SMR drives in their arrays?",
       "SMR 是什麼？為什麼有人堅持不把 SMR 硬碟放進陣列？"
      ],
      "a": [
       "Shingled magnetic recording overlaps each new track partly on top of the previous one, like roof shingles. The write head can stay wide and strong while the read head only needs the narrow remaining strip, which buys roughly 10 to 20 percent more capacity on the same media. The cost is that you cannot rewrite a track in the middle without damaging the next one, so tracks are grouped into bands or zones, typically around 256 MB, that must be written sequentially. Any random overwrite means rewriting the rest of the zone, which is why random-write workloads behave very differently.",
       "疊瓦式磁記錄（SMR）讓每條新磁軌部分疊在上一條上面，就像屋瓦一樣。寫入磁頭可以維持寬而強，讀取磁頭只需要讀剩下的那條窄帶，同樣的碟片大約多 10% 到 20% 容量。代價是不能直接改寫中間某一條磁軌，否則會蓋到下一條，所以磁軌被分成 band 或 zone，通常約 256 MB，必須循序寫入。任何隨機覆寫都代表要把這個 zone 後面的內容全部重寫，所以隨機寫入的行為會差很多。"
      ],
      "key": [
       "Overlapping tracks give capacity but force sequential writes within zones.",
       "磁軌重疊換到容量，但 zone 內必須循序寫入。"
      ],
      "trap": [
       "Saying SMR is just a cheaper, slower drive without explaining the sequential-write constraint.",
       "只說「SMR 就是便宜、比較慢的硬碟」，沒講出循序寫入的限制。"
      ]
     },
     {
      "q": [
       "Isn't that just like SSD write amplification? The firmware hides it with a translation layer, right?",
       "這不就跟 SSD 的寫入放大一樣嗎？韌體用轉換層藏起來不就好了？"
      ],
      "a": [
       "Partly right. Drive-managed SMR does run an SSD-like translation layer: random writes land in a media cache region, often a few tens of GB of conventional tracks, and are later folded into zones during idle time. The difference is that an SSD has dozens of parallel dies and microsecond operations, while an HDD has one actuator and millisecond seeks, so garbage collection costs seconds of mechanical work and competes directly with host I/O. Worse, a drive-managed SMR drive looks like a normal drive to the host, so the software has no idea when it is about to hit the cliff.",
       "對一半。Drive-managed SMR 確實有類似 SSD 的轉換層：隨機寫入先寫進 media cache，通常是幾十 GB 的傳統磁軌，等閒置時再整理進 zone。差別是 SSD 有幾十顆可平行的 die、操作是微秒級，HDD 只有一組讀寫臂、尋軌是毫秒級，所以垃圾回收要花好幾秒的機械動作，而且直接跟主機 I/O 搶資源。更麻煩的是，drive-managed SMR 對主機來說看起來跟一般硬碟一樣，軟體完全不知道什麼時候會撞到懸崖。"
      ],
      "key": [
       "Acknowledge the FTL analogy but point out single-actuator mechanics and the hidden cliff.",
       "承認跟 FTL 類似，但指出單一讀寫臂的機械限制，以及看不見的效能懸崖。"
      ],
      "trap": [
       "Saying it is exactly the same as SSDs, ignoring that HDDs have no parallelism to hide background work.",
       "說「跟 SSD 一模一樣」，忽略 HDD 沒有平行度可以掩蓋背景工作。"
      ]
     },
     {
      "q": [
       "Put a number on the worst case for a random 4 KB overwrite.",
       "用數字講一下，隨機 4 KB 覆寫最壞情況是多少？"
      ],
      "a": [
       "Take a 256 MB zone and a 4 KB update at a random position: on average you must read and rewrite about half the zone, 128 MB. At about 200 MB/s that is roughly 0.6 s to read plus 0.6 s to write, around 1.3 s for one 4 KB write, versus about 10 ms on a conventional drive, so about 100 times slower, and an amplification of 128 MB / 4 KB, about 32,000 times. The media cache hides this until it fills: at a sustained 50 MB/s of random writes, a 20 GB cache fills in under 7 minutes, and then throughput can collapse to a few MB/s while the drive cleans.",
       "假設 zone 是 256 MB，在隨機位置更新 4 KB：平均要讀出並重寫半個 zone，約 128 MB。以約 200 MB/s 計算，讀約 0.6 s、寫約 0.6 s，一筆 4 KB 寫入大約 1.3 s，傳統硬碟約 10 ms，所以慢約 100 倍，放大倍率是 128 MB / 4 KB ≈ 32,000 倍。media cache 可以先擋住，直到它滿：持續 50 MB/s 的隨機寫入，20 GB 的 cache 不到 7 分鐘就滿，之後硬碟一邊清理，吞吐量可能掉到只剩幾 MB/s。"
      ],
      "key": [
       "Compute half-zone rewrite cost and cache fill time to show where the cliff is.",
       "算出半個 zone 的重寫成本和 cache 填滿時間，說明懸崖在哪裡。"
      ],
      "trap": [
       "Giving only a vague slower number without zone size or cache size.",
       "只說「會變慢」，沒有用 zone 大小或 cache 大小去估。"
      ]
     },
     {
      "q": [
       "So when is SMR a really bad idea?",
       "那什麼時候用 SMR 是真的很糟？"
      ],
      "a": [
       "The classic disaster is a RAID or ZFS rebuild with drive-managed SMR: the resilver writes a lot of data in a pattern that is not purely sequential, the cache fills, latency jumps to seconds, and the controller or filesystem times the drive out, so the rebuild takes days or fails. This happened publicly when drive-managed SMR appeared in NAS-branded drives without being disclosed. Databases, VM images and anything with in-place overwrites are also bad fits. The common thread is sustained random or semi-random writes with no idle time for cleaning, and a host that does not know the drive is shingled.",
       "最經典的災難是 RAID 或 ZFS 用 drive-managed SMR 重建：resilver 會寫大量不完全循序的資料，cache 滿了以後延遲跳到好幾秒，控制器或檔案系統把硬碟判定 timeout，重建拖好幾天甚至失敗。曾經就有 NAS 系列硬碟在沒有公開標示的情況下改用 drive-managed SMR，鬧得很大。資料庫、VM 映像檔、任何會原地覆寫的應用也都不適合。共同點是持續的隨機或半隨機寫入、沒有閒置時間可以清理，而且主機不知道硬碟是疊瓦式的。"
      ],
      "key": [
       "Name rebuild and resilver as the killer case and the hidden nature of drive-managed SMR as the root cause.",
       "點出重建和 resilver 是致命情境，根本原因是 drive-managed SMR 對主機隱藏。"
      ],
      "trap": [
       "Saying SMR is fine as long as you have enough cache, ignoring sustained writes.",
       "說「cache 夠大就沒事」，忽略持續寫入的情況。"
      ]
     },
     {
      "q": [
       "Then how do the large cloud providers use SMR at scale?",
       "那大型雲端業者是怎麼大規模用 SMR 的？"
      ],
      "a": [
       "They use host-managed SMR, where the drive exposes zones through the ZBC and ZAC command sets with a write pointer per zone and rejects non-sequential writes. The host software, typically a log-structured object store or a zoned filesystem, appends data and does its own garbage collection with full knowledge of what is live, so the drive never does hidden rewrites. The same zoned model is used by ZNS SSDs, so investing in zone-aware software pays off for both media. As an architect I would use host-managed SMR only behind an append-only storage layer, never expose it as a general block device, and keep drive-managed SMR out of any RAID or rebuild-heavy role.",
       "他們用 host-managed SMR：硬碟透過 ZBC／ZAC 指令集把 zone 暴露出來，每個 zone 有 write pointer，不循序的寫入會被拒絕。主機端的軟體，通常是 log-structured 的物件儲存或 zoned 檔案系統，只做附加寫入，並在完全知道哪些資料還有效的情況下自己做垃圾回收，所以硬碟不會偷偷重寫。ZNS SSD 也是同樣的 zone 模型，所以投資 zone-aware 的軟體，兩種媒體都受益。如果我是架構師，只會把 host-managed SMR 放在 append-only 的儲存層後面，絕不當一般 block device 用，drive-managed SMR 則完全不放在 RAID 或重建頻繁的角色。"
      ],
      "key": [
       "Host-managed zones move the garbage collection to software that knows which data is live; the same model covers ZNS SSDs.",
       "Host-managed zone 把垃圾回收移到知道哪些資料有效的軟體上，而且同一套模型也適用 ZNS SSD。"
      ],
      "trap": [
       "Saying cloud providers just accept the slowdown, without knowing about host-managed zones.",
       "說雲端業者就是忍受變慢，不知道有 host-managed zone 這回事。"
      ]
     }
    ]
   },
   {
    "id": "qlc",
    "px": "ssd",
    "part": "s_nand",
    "title": [
     "TLC or QLC: why would anyone pick QLC flash for a server?",
     "TLC 還是 QLC？為什麼會有人在伺服器上選 QLC？"
    ],
    "why": [
     "Tests whether you can turn P/E cycles into DWPD for a real workload and know the QLC failure modes beyond the endurance headline.",
     "看你能不能把 P/E cycle 換算成實際工作負載的 DWPD，並知道 QLC 在耐久度數字之外的失效模式。"
    ],
    "wrap": [
     "QLC stores 4 bits in 16 voltage levels, so margin halves: about 1,000 P/E cycles versus about 3,000 for TLC, slower writes, and more disturb. But endurance must be compared with real writes: a 30 TB QLC at 1,000 cycles gives about 0.22 DWPD with random writes at WAF 2.5 and about 0.55 sequential, which covers most read-heavy tiers. Watch the SLC cache cliff, read-retry tail latency and large indirection units. QLC wins for object, data lake and AI dataset tiers and replacing warm HDDs, ideally behind a write tier with data placement keeping WAF near 1.",
     "QLC 用 16 個電壓狀態存 4 bit，餘裕減半：P/E 約 1,000 次（TLC 約 3,000）、寫入慢、干擾多。但耐久度要跟實際寫入量比：30 TB QLC、1,000 次 P/E，隨機寫入 WAF 2.5 約 0.22 DWPD，循序約 0.55，已涵蓋大部分讀取為主的層。要注意 SLC cache 懸崖、read-retry 尾延遲和大 IU。QLC 在物件儲存、data lake、AI 資料集和取代溫資料 HDD 上會贏，最好前面放寫入層，再用資料擺放讓 WAF 接近 1。"
    ],
    "layers": [
     {
      "q": [
       "TLC or QLC: why would anyone pick QLC flash for a server?",
       "TLC 還是 QLC？為什麼會有人在伺服器上選 QLC？"
      ],
      "a": [
       "QLC stores 4 bits per cell, so it needs 16 distinguishable voltage levels instead of TLC's 8, giving about 33 percent more bits per cell and the highest capacity per die and per rack unit. The cost is halved voltage margin between states: fewer program/erase cycles, roughly 1,000 versus about 3,000 for TLC, slower programming, and more sensitivity to retention loss and disturb. People pick it for read-heavy, capacity-driven workloads where cost per TB and TB per watt matter more than write endurance.",
       "QLC 每個 cell 存 4 bit，需要分辨 16 個電壓狀態，TLC 是 8 個，所以每個 cell 多約 33% 的 bit，每顆 die、每 U 機架的容量都最高。代價是狀態之間的電壓餘裕減半：P/E cycle 比較少，大約 1,000 次對 TLC 的約 3,000 次，寫入比較慢，對資料保存衰退和干擾也更敏感。會選它的情境是以讀為主、容量導向的工作負載，每 TB 成本和每瓦 TB 比寫入耐久度重要。"
      ],
      "key": [
       "16 levels means half the margin: more capacity, fewer cycles, slower writes.",
       "16 個電壓狀態代表餘裕減半：容量更大、P/E 更少、寫入更慢。"
      ],
      "trap": [
       "Saying QLC is just cheaper and worse, without the voltage-level reasoning or the use case.",
       "只說「QLC 就是便宜但比較爛」，沒有電壓狀態的推理，也沒有使用情境。"
      ]
     },
     {
      "q": [
       "But 1,000 P/E cycles sounds far too low for a datacenter. Isn't QLC going to wear out?",
       "但 1,000 次 P/E 聽起來對資料中心太少了吧？QLC 不會很快寫爛嗎？"
      ],
      "a": [
       "The premise is too strong. Endurance has to be compared with the actual write rate, and fleet data consistently shows most datacenter drives write well under 0.3 drive writes per day; many read-heavy tiers are under 0.1. A large drive also spreads its cycles over many terabytes, so total bytes written can be enormous even at 1,000 cycles. The real question is whether the workload's writes are small and random, which raises write amplification, or large and sequential, which keeps it near 1.",
       "這個前提講得太重了。耐久度要跟實際寫入量比，機群數據一再顯示大部分資料中心的硬碟每天寫入遠低於 0.3 DWPD，很多讀取為主的層甚至低於 0.1。大容量硬碟的 cycle 也分攤在幾十 TB 上，所以就算只有 1,000 次，總寫入量還是非常大。真正的問題是工作負載的寫入是小筆隨機（會拉高寫入放大），還是大筆循序（寫入放大接近 1）。"
      ],
      "key": [
       "Compare endurance with measured DWPD and point to write amplification as the real variable.",
       "把耐久度跟實測 DWPD 比，並指出寫入放大才是真正的變數。"
      ],
      "trap": [
       "Agreeing QLC is unusable for servers without asking what the workload writes.",
       "直接同意 QLC 不能用在伺服器，沒有先問工作負載寫多少。"
      ]
     },
     {
      "q": [
       "Do the math: what DWPD does a 30 TB QLC drive support over five years?",
       "算給我看：一顆 30 TB 的 QLC 五年能撐多少 DWPD？"
      ],
      "a": [
       "Take 30.72 TB at 1,000 P/E cycles. Raw write budget is about 30.72 PB. With random small writes and a write amplification of about 2.5, host writes are about 12.3 PB; five years is about 1,826 days, so 12,288 TB / (1,826 × 30.72 TB) ≈ 0.22 DWPD. With large sequential writes and WAF near 1, the same drive supports about 0.55 DWPD. That is why QLC datasheets often quote a lower random and a much higher sequential endurance, and why 0.2 to 0.5 DWPD covers most read-heavy object and AI dataset tiers.",
       "假設 30.72 TB、1,000 次 P/E。原始寫入預算約 30.72 PB。如果是小筆隨機寫入、寫入放大約 2.5，主機可寫約 12.3 PB；五年約 1,826 天，所以 12,288 TB /（1,826 × 30.72 TB）≈ 0.22 DWPD。如果是大筆循序寫入、WAF 接近 1，同一顆大約可以撐 0.55 DWPD。所以 QLC 的規格書常會分成較低的隨機耐久度和高很多的循序耐久度，而 0.2 到 0.5 DWPD 已經涵蓋大部分讀取為主的物件儲存和 AI 資料集層。"
      ],
      "key": [
       "Capacity times cycles divided by WAF, then divided by days and capacity, showing WAF changes the answer by 2 to 3 times.",
       "容量 × P/E ÷ WAF，再除以天數和容量，並指出 WAF 會讓答案差 2 到 3 倍。"
      ],
      "trap": [
       "Forgetting write amplification and claiming 1 DWPD from raw cycles.",
       "忘了寫入放大，直接用原始 P/E 算出 1 DWPD。"
      ]
     },
     {
      "q": [
       "What else bites you with QLC besides endurance?",
       "除了耐久度，QLC 還有什麼會咬你一口？"
      ],
      "a": [
       "First the SLC cache cliff: client QLC writes into a dynamic SLC cache at several GB/s, and when that cache, perhaps a couple hundred GB on a mostly empty 2 TB drive and much less when full, runs out, direct-to-QLC writes drop to roughly 100 to 300 MB/s, sometimes below a hard drive while it folds data. Second, read disturb and retention: with tight margins, repeated reads of hot data and high temperature shift neighboring cells, so the controller does more read-retry and background refresh, which raises tail latency. Third, large QLC drives often use a 16 KB or larger indirection unit to shrink the mapping table, so 4 KB random writes become read-modify-write and hurt WAF further.",
       "第一是 SLC cache 懸崖：消費級 QLC 先以好幾 GB/s 寫進動態 SLC cache，等 cache 用完（一顆幾乎空的 2 TB 可能有一兩百 GB，快滿時少很多），直寫 QLC 會掉到約 100 到 300 MB/s，在搬資料（folding）時甚至比硬碟還慢。第二是讀取干擾和資料保存：餘裕很窄，熱資料反覆讀取和高溫都會讓鄰近 cell 偏移，控制器要做更多 read-retry 和背景 refresh，尾延遲就變高。第三，大容量 QLC 常用 16 KB 以上的 indirection unit 來縮小對照表，4 KB 隨機寫入就變成 read-modify-write，寫入放大更糟。"
      ],
      "key": [
       "Name the SLC cache cliff, read disturb with read-retry tail latency, and large-IU write penalty.",
       "講出 SLC cache 懸崖、讀取干擾造成 read-retry 尾延遲，以及大 IU 的寫入懲罰。"
      ],
      "trap": [
       "Testing QLC with a short benchmark that never leaves the SLC cache and declaring it fast.",
       "用很短的 benchmark 測，完全沒超出 SLC cache，就宣稱 QLC 很快。"
      ]
     },
     {
      "q": [
       "So where does QLC win, and where is NAND going?",
       "那 QLC 在哪裡會贏？NAND 之後會往哪走？"
      ],
      "a": [
       "QLC wins where reads dominate and density matters: object storage, data lakes, AI training datasets, content delivery, and replacing the warm HDD tier. A 61 or 122 TB drive at about 20 to 25 W replaces several HDDs with far more IOPS and less rack space. The direction is more layers and possibly 5-bit PLC for colder data, plus host cooperation through flexible data placement and zoned namespaces to keep WAF near 1 so endurance stops being the constraint. As an architect I would measure the real DWPD and write size, put a TLC or SCM write tier in front, and let QLC absorb large, sequential, mostly-read data.",
       "QLC 在讀取為主、重視密度的地方會贏：物件儲存、data lake、AI 訓練資料集、內容分發，以及取代溫資料的 HDD 層。一顆 61 或 122 TB、約 20 到 25 W 的 SSD，可以取代好幾顆 HDD，IOPS 高很多、機架空間省很多。發展方向是更多層數、可能用 5 bit 的 PLC 放更冷的資料，再加上主機配合的 FDP（flexible data placement）和 ZNS，讓 WAF 接近 1，耐久度就不再是瓶頸。如果我是架構師，會先量實際 DWPD 和寫入大小，前面放一層 TLC 或 SCM 吸收寫入，讓 QLC 承接大筆、循序、以讀為主的資料。"
      ],
      "key": [
       "Pair QLC with a write-absorbing tier and data placement so WAF stays near 1.",
       "讓 QLC 搭配吸收寫入的前層和資料擺放機制，讓 WAF 接近 1。"
      ],
      "trap": [
       "Recommending QLC everywhere or nowhere instead of tiering by workload.",
       "建議全面用 QLC 或完全不用，而不是依工作負載分層。"
      ]
     }
    ]
   },
   {
    "id": "dramless",
    "px": "ssd",
    "part": "s_dram",
    "title": [
     "Why do some SSDs have a DRAM chip and others do not? What does the DRAM actually do?",
     "為什麼有些 SSD 有 DRAM、有些沒有？那顆 DRAM 到底在做什麼？"
    ],
    "why": [
     "Checks whether you know the flash translation layer's mapping table is the real reason for SSD DRAM, and can size it and predict when a DRAM-less design hurts.",
     "看你知不知道 SSD 的 DRAM 主要是為了 FTL 對照表，能不能估出它的大小，並預測 DRAM-less 設計什麼時候會吃虧。"
    ],
    "wrap": [
     "SSD DRAM mainly caches the FTL map, about 4 bytes per 4 KB page, roughly 1 GB per TB, not user data. DRAM-less drives keep a small map cache in SRAM and use NVMe HMB to borrow about 64 MB of host memory, which covers about 64 GB of span, so small working sets run at full speed while random access across a full 2 TB drive adds a NAND map read and can nearly halve QD1 IOPS. HMB may be unavailable and must be treated as volatile, and enterprise needs DRAM plus power-loss protection. Very large drives shrink the map with 16 KB or larger indirection units, so match the unit to your write size.",
     "SSD 上的 DRAM 主要是快取 FTL 對照表，每 4 KB page 約 4 byte，每 TB 約 1 GB，不是放使用者資料。DRAM-less 在 SRAM 放一小部分對照表，再用 NVMe HMB 借約 64 MB 主機記憶體，涵蓋約 64 GB 範圍，所以小工作集跑全速，但整顆 2 TB 的隨機存取要多一次 NAND 讀對照表，QD1 IOPS 可能砍半。HMB 可能沒有、要當成會消失的記憶體，企業級則要 DRAM 加斷電保護。超大容量 SSD 用 16 KB 以上的 indirection unit 縮小對照表，所以要讓 IU 跟寫入大小匹配。"
    ],
    "layers": [
     {
      "q": [
       "Why do some SSDs have a DRAM chip and others do not? What does the DRAM actually do?",
       "為什麼有些 SSD 有 DRAM、有些沒有？那顆 DRAM 到底在做什麼？"
      ],
      "a": [
       "NAND cannot be overwritten in place, so the controller's flash translation layer keeps a map from every logical block address to its current physical page. Looking up that map on every read and updating it on every write has to be fast, so the main job of SSD DRAM is caching the mapping table, not user data. A DRAM-less SSD keeps only a small part of the map in controller SRAM and fetches the rest from NAND when needed, which saves cost, power and board area. The penalty shows up when accesses jump across a large span of the drive and the needed map entries are not cached.",
       "NAND 不能原地覆寫，所以控制器的 FTL 要維護一張表，記錄每個邏輯區塊位址（LBA）目前對應到哪個實體 page。每次讀都要查表、每次寫都要更新，必須很快，所以 SSD 上 DRAM 的主要工作是快取對照表，不是放使用者資料。DRAM-less SSD 只在控制器的 SRAM 裡放一小部分對照表，其餘需要時再從 NAND 讀，省下成本、功耗和板子面積。代價出現在存取範圍跨越硬碟很大一段、需要的對照表項目又不在快取裡的時候。"
      ],
      "key": [
       "DRAM caches the FTL logical-to-physical map; that is what DRAM-less drives give up.",
       "DRAM 快取的是 FTL 的邏輯對實體對照表，DRAM-less 放棄的就是這個。"
      ],
      "trap": [
       "Saying the DRAM is a write cache for user data like on a RAID card.",
       "說 DRAM 是像 RAID 卡那樣的使用者資料寫入快取。"
      ]
     },
     {
      "q": [
       "So if a DRAM-less drive loses power it does not lose cached data, but isn't it just much slower across the board?",
       "所以 DRAM-less 斷電不會掉快取資料，但它是不是全面都慢很多？"
      ],
      "a": [
       "Not across the board. Sequential transfers and random I/O within a small working set, which is most client use, hit the cached part of the map and run near full speed. NVMe added Host Memory Buffer so a DRAM-less drive can borrow a slice of system memory over PCIe, commonly up to about 64 MB, to cache more of the map. The slowdown is concentrated in random reads and writes spread over the whole drive, where each miss costs an extra NAND read for the map page. Also note that DRAM-based client drives usually do not have power-loss capacitors either, so DRAM itself is not a data-safety feature.",
       "不是全面都慢。循序傳輸，以及工作集不大的隨機 I/O（大多數消費者用途都是），會命中已快取的那部分對照表，速度接近全速。NVMe 加了 Host Memory Buffer（HMB），讓 DRAM-less SSD 可以透過 PCIe 借一塊系統記憶體，常見上限約 64 MB，來快取更多對照表。變慢主要集中在分散在整顆硬碟的隨機讀寫，每次 miss 都要多一次 NAND 讀取去拿對照表那一頁。另外，有 DRAM 的消費級 SSD 通常也沒有斷電保護電容，所以 DRAM 本身不是資料安全功能。"
      ],
      "key": [
       "The penalty depends on working-set span versus cached map, and HMB extends the cache using host memory.",
       "懲罰取決於工作集跨度和已快取的對照表大小，HMB 用主機記憶體擴大快取。"
      ],
      "trap": [
       "Claiming DRAM-less is uniformly slow, or that DRAM protects data on power loss.",
       "說 DRAM-less 全面都慢，或說有 DRAM 就能在斷電時保護資料。"
      ]
     },
     {
      "q": [
       "Size it: how big is the map, and what does HMB cover on a 2 TB drive?",
       "估一下：對照表多大？2 TB 的硬碟 HMB 能涵蓋多少？"
      ],
      "a": [
       "With a 4 KB mapping granularity and a 4-byte entry, the map is 4 / 4096, about 1/1000 of capacity, so roughly 1 GB per 1 TB, and a 2 TB drive needs about 2 GB. A 64 MB HMB caches 64 MB / 4 B × 4 KB ≈ 64 GB of LBA span, about 3 percent of the drive. For uniformly random 4 KB reads across all 2 TB, almost every read misses and adds a map fetch of roughly 50 to 70 µs, so latency goes from about 70 µs to about 120 to 140 µs and queue-depth-1 IOPS nearly halves. For a 30 GB game or OS working set, the hit rate is close to 100 percent and there is little difference.",
       "以 4 KB 對照粒度、每筆 4 byte 計算，對照表是容量的 4 / 4096，約 1/1000，也就是每 1 TB 約 1 GB，2 TB 需要約 2 GB。64 MB 的 HMB 能涵蓋 64 MB / 4 B × 4 KB ≈ 64 GB 的 LBA 範圍，約整顆的 3%。如果是均勻分布在整個 2 TB 的 4 KB 隨機讀，幾乎每筆都 miss，要多一次約 50 到 70 µs 的對照表讀取，延遲從約 70 µs 變成約 120 到 140 µs，QD1 IOPS 差不多砍半。如果工作集只有 30 GB 的遊戲或作業系統，命中率接近 100%，幾乎沒差。"
      ],
      "key": [
       "Derive 1 GB per TB from entry size over page size, then compute HMB coverage and the extra NAND read on a miss.",
       "從每筆大小 ÷ page 大小推出每 TB 約 1 GB，再算 HMB 涵蓋範圍和 miss 時多一次 NAND 讀取。"
      ],
      "trap": [
       "Quoting 1 GB per TB as a rule of thumb without knowing where it comes from.",
       "只會背「每 TB 1 GB」，不知道怎麼來的。"
      ]
     },
     {
      "q": [
       "Where does DRAM-less or HMB break down?",
       "DRAM-less 或 HMB 在哪些情況會出問題？"
      ],
      "a": [
       "HMB depends on the host: some boot environments, older OSes, hypervisors with device passthrough, or power policies do not grant it, and then the drive falls back to its small SRAM cache. The controller must also treat HMB as untrusted, volatile host memory, so it keeps only clean cached map pages there and must survive the host reclaiming it, which adds firmware complexity. Sustained random writes are worse than reads because map updates must be persisted to NAND more often, adding write amplification. And in servers, enterprise drives need DRAM plus power-loss capacitors to flush map and in-flight data, so DRAM-less is a client and boot-drive design, not a datacenter one.",
       "HMB 要靠主機配合：有些開機環境、舊作業系統、做 device passthrough 的 hypervisor，或某些電源策略不會提供 HMB，這時就退回很小的 SRAM 快取。控制器也必須把 HMB 當成不可信、會消失的主機記憶體，只能放乾淨的對照表快取，主機收回時也要能正常運作，韌體因此更複雜。持續隨機寫比讀更糟，因為對照表更新要更頻繁地寫回 NAND，增加寫入放大。伺服器上，企業級 SSD 需要 DRAM 加斷電保護電容來把對照表和進行中的資料寫回，所以 DRAM-less 是消費級和開機碟的設計，不是資料中心的設計。"
      ],
      "key": [
       "HMB availability, volatility and write-path map persistence are the limits; enterprise needs DRAM plus PLP.",
       "限制在於 HMB 是否可用、會消失，以及寫入路徑的對照表持久化；企業級要 DRAM 加 PLP。"
      ],
      "trap": [
       "Assuming HMB is always there and as good as on-board DRAM.",
       "以為 HMB 一定有，而且跟板上 DRAM 一樣好。"
      ]
     },
     {
      "q": [
       "Enterprise drives are now 61 and 122 TB. Do they carry 122 GB of DRAM?",
       "企業級 SSD 現在有 61、122 TB，難道要放 122 GB 的 DRAM？"
      ],
      "a": [
       "No, that would be costly and power hungry, so large drives raise the indirection unit to 16 KB or more, which cuts the map to about 256 MB per TB or less, roughly 30 GB for 122 TB at 16 KB, and less at larger units. The trade-off is that writes smaller than the unit become read-modify-write, so these drives want large, aligned writes, which fits the QLC capacity workloads they target. The longer-term direction is to move placement knowledge to the host through zoned namespaces or flexible data placement so the device map can be coarse. As an architect I would pick DRAM-less with HMB for client and boot devices, and for big enterprise drives check the indirection unit against the application's write size.",
       "不會，那太貴也太耗電。大容量 SSD 會把 indirection unit 拉大到 16 KB 以上，對照表就降到每 TB 約 256 MB 以下，122 TB 用 16 KB 大約 30 GB，用更大的單位還會更少。代價是小於這個單位的寫入會變成 read-modify-write，所以這類硬碟要的是大筆、對齊的寫入，剛好符合它們鎖定的 QLC 容量型工作負載。更長期的方向是透過 ZNS 或 FDP 把資料擺放的知識交給主機，讓裝置端的對照表可以更粗。如果我是架構師，消費端和開機碟選 DRAM-less 加 HMB，大型企業級硬碟則要拿 indirection unit 去對照應用程式的寫入大小。"
      ],
      "key": [
       "Scale the map with a larger indirection unit and match it to write size; move placement to the host long term.",
       "用更大的 indirection unit 縮小對照表，並跟寫入大小匹配；長期把資料擺放交給主機。"
      ],
      "trap": [
       "Assuming DRAM scales linearly with capacity forever, or not knowing the IU trade-off.",
       "以為 DRAM 會跟容量一直線性增加，或不知道 IU 的取捨。"
      ]
     }
    ]
   },
   {
    "id": "ufs-nvme",
    "px": "edge",
    "part": "e_ufs",
    "title": [
     "For an automotive or edge box, why would you choose UFS instead of an NVMe SSD?",
     "車用或邊緣運算盒，為什麼會選 UFS 而不是 NVMe SSD？"
    ],
    "why": [
     "Tests whether you choose storage by environment, boot, power and write profile rather than peak bandwidth, and can estimate wear for continuous logging.",
     "看你是不是依環境、開機、功耗和寫入特性選儲存，而不是只看峰值頻寬，以及能不能估算連續記錄的磨耗。"
    ],
    "wrap": [
     "UFS wins in cars and edge boxes for its soldered BGA package, automotive temperature grades, direct boot support and very low idle power; NVMe wins for multi-VM sharing and very high sustained logging. Wear is the trap: 10 MB/s to 256 GB is about 3.4 drive writes a day, and TLC at 3,000 cycles with WAF 3 lasts about 300 days, so reduce logging, write large blocks, or use pSLC. Heat accelerates retention loss, drives throttle, and power cuts and cold boot must be handled. I would split storage by role and criticality and report wear telemetry to the fleet backend.",
     "UFS 在車用和邊緣盒勝出的原因是焊接 BGA 封裝、車規溫度等級、可直接開機和極低閒置功耗；NVMe 則在多 VM 共用和超高持續記錄量時勝出。磨耗是陷阱：10 MB/s 寫到 256 GB 約每天 3.4 次全碟寫入，TLC 3,000 次 P/E、WAF 3 大約撐 300 天，所以要減少記錄、改大筆寫入或用 pSLC。高溫加速資料流失、硬碟會降速，斷電和冷開機都要處理。我會依角色和關鍵性拆分儲存，並把磨耗遙測回報到車廠後台。"
    ],
    "layers": [
     {
      "q": [
       "For an automotive or edge box, why would you choose UFS instead of an NVMe SSD?",
       "車用或邊緣運算盒，為什麼會選 UFS 而不是 NVMe SSD？"
      ],
      "a": [
       "UFS is a soldered BGA package with a MIPI M-PHY link, built for phones, so it is small, low power, and widely available in automotive temperature grades such as AEC-Q100 Grade 2, about −40 to 105 degrees C ambient. Most automotive and mobile SoCs can boot directly from UFS boot LUNs, and the link drops into a hibernate state at very low power within microseconds. A board with soldered storage also survives vibration better than an M.2 socket. NVMe brings more bandwidth and better multi-queue scaling, but traditionally at higher power and with a socketed form factor.",
       "UFS 是焊在板上的 BGA 封裝，走 MIPI M-PHY 介面，原本為手機設計，所以體積小、功耗低，而且很容易買到車規溫度等級，例如 AEC-Q100 Grade 2，環境溫度約 −40 到 105°C。大部分車用和行動 SoC 都能直接從 UFS 的 boot LUN 開機，介面在微秒級就能進入極低功耗的 hibernate 狀態。焊死的儲存在振動環境下也比 M.2 插槽可靠。NVMe 頻寬更大、多佇列擴展更好，但傳統上功耗較高，而且是插槽式。"
      ],
      "key": [
       "Choose on temperature grade, soldered package, boot support and idle power, not just bandwidth.",
       "依溫度等級、焊接封裝、開機支援和閒置功耗選擇，而不是只看頻寬。"
      ],
      "trap": [
       "Saying UFS is chosen only because it is cheaper.",
       "只說「因為 UFS 比較便宜」。"
      ]
     },
     {
      "q": [
       "But NVMe is much faster. Isn't faster always better for a car's central computer?",
       "可是 NVMe 快很多，車用中央電腦不是越快越好嗎？"
      ],
      "a": [
       "Faster is better only if the workload needs it. UFS 4.0 already reaches around 4 GB/s sequential read over two lanes, while PCIe Gen4 x4 NVMe reaches about 7 GB/s, and an infotainment or ADAS logging box rarely sustains either. Where NVMe genuinely wins is multiple VMs sharing storage, with namespaces and many hardware queues, and very high sustained logging from many cameras and lidar, which is why automotive-grade BGA NVMe parts now exist for central compute. So the decision is per role: UFS for the IVI and boot domain, NVMe for a high-bandwidth data recorder or multi-tenant central computer.",
       "只有工作負載需要時，快才有意義。UFS 4.0 用兩條 lane 就有約 4 GB/s 的循序讀取，PCIe Gen4 x4 的 NVMe 約 7 GB/s，而資訊娛樂或 ADAS 記錄盒很少能長時間吃滿任何一個。NVMe 真正贏的地方是多個 VM 共用儲存（有 namespace 和很多硬體佇列），以及大量攝影機和光達的超高持續記錄量，所以現在也有車規 BGA NVMe 給中央運算用。所以要依角色決定：IVI 和開機域用 UFS，高頻寬資料記錄器或多租戶中央電腦用 NVMe。"
      ],
      "key": [
       "Match the interface to the role: NVMe for multi-VM and very high logging bandwidth, UFS elsewhere.",
       "依角色選介面：多 VM 和超高記錄頻寬用 NVMe，其他用 UFS。"
      ],
      "trap": [
       "Picking by peak benchmark numbers without asking what the workload sustains.",
       "只看峰值 benchmark 選，沒問工作負載持續需要多少。"
      ]
     },
     {
      "q": [
       "Estimate wear: a box logs 10 MB/s continuously to a 256 GB device. How long does it last?",
       "估算磨耗：一台盒子連續以 10 MB/s 記錄到 256 GB 的儲存，能撐多久？"
      ],
      "a": [
       "10 MB/s × 86,400 s is about 864 GB per day, about 3.4 full-drive writes per day. Automotive TLC might be rated around 3,000 P/E cycles; with write amplification of about 3 for a small-write log, effective budget is about 1,000 drive writes, so roughly 1,000 / 3.4 ≈ 300 days. That fails a 10 to 15 year vehicle life by far. The fixes are to log far less (ring buffers in RAM, trigger-based saving), write large sequential chunks to lower WAF, or carve a pseudo-SLC region, which trades about two thirds of the capacity for roughly 10 times or more the cycles.",
       "10 MB/s × 86,400 s ≈ 每天 864 GB，大約每天寫滿 3.4 次。車規 TLC 大約 3,000 次 P/E；記錄檔多是小筆寫入，寫入放大約 3，有效預算約 1,000 次全碟寫入，所以約 1,000 / 3.4 ≈ 300 天。離 10 到 15 年的車輛壽命差太遠。解法是大幅減少記錄量（在 RAM 做 ring buffer、事件觸發才存）、改成大筆循序寫入降低 WAF，或切一塊 pseudo-SLC 區，用約三分之二的容量換大約 10 倍以上的 P/E 次數。"
      ],
      "key": [
       "Convert MB/s to drive writes per day and compare with cycles over WAF against vehicle lifetime.",
       "把 MB/s 換成每天全碟寫入次數，再跟 P/E ÷ WAF 和車輛壽命比較。"
      ],
      "trap": [
       "Assuming flash wear is not an issue because the capacity looks large.",
       "看容量很大就以為不會有磨耗問題。"
      ]
     },
     {
      "q": [
       "What fails at automotive temperatures and power conditions?",
       "在車用的溫度和電源條件下，會怎麼壞？"
      ],
      "a": [
       "Heat attacks retention: charge loss in NAND roughly doubles for every 10 or so degrees C, so data written at 25 degrees and stored in a cabin at 85 degrees can lose margin in months instead of years, which requires background refresh and ECC headroom. At high ambient, NVMe parts in particular throttle, and a throttled drive can stall a logging pipeline. Cranking and sudden power cuts can interrupt writes, so the device needs power-loss handling and the file system must be fail-safe. Cold start at −40 degrees also matters for boot timing, for example a rear camera image is required within about 2 seconds of selecting reverse.",
       "高溫會打擊資料保存：NAND 的電荷流失大約每升高 10°C 左右就加倍，25°C 寫入、放在 85°C 車廂裡的資料，可能幾個月就失去餘裕，而不是幾年，所以需要背景 refresh 和 ECC 餘量。高環境溫度下，尤其是 NVMe，會降速（throttle），降速的硬碟可能卡住記錄管線。發動引擎時的電壓下陷和突然斷電會打斷寫入，所以元件要有斷電處理、檔案系統要能防斷電。−40°C 冷開機也影響開機時間，例如倒車後約 2 秒內就必須出現倒車影像。"
      ],
      "key": [
       "Name retention acceleration with temperature, throttling, power interruptions and cold boot timing.",
       "講出溫度加速資料流失、熱降速、電源中斷，以及冷開機的時間要求。"
      ],
      "trap": [
       "Only checking the operating temperature range and ignoring retention and power-fail behavior.",
       "只看工作溫度範圍，忽略資料保存和斷電行為。"
      ]
     },
     {
      "q": [
       "As cars move to zonal architecture with a central computer, what storage design would you pick?",
       "車子往 zonal 架構和中央電腦走，你會怎麼設計儲存？"
      ],
      "a": [
       "I would split by role and criticality. A small, highly reliable boot and safety image, often in NOR flash or a protected UFS LUN with A/B partitions for over-the-air updates. The main OS and apps on automotive UFS or BGA NVMe, partitioned per VM, with NVMe preferred when several guests share the device. A separate, wear-budgeted data recorder with pSLC or high-endurance media for logs and event data. I would also require health telemetry, such as wear level, spare blocks and temperature, to be reported to the vehicle backend so storage wear-out becomes a predicted maintenance item and not a field recall.",
       "我會依角色和關鍵性拆開。小而高可靠的開機與安全映像，常放在 NOR flash 或受保護的 UFS LUN，用 A/B 分區支援 OTA 更新。主作業系統和應用程式放在車規 UFS 或 BGA NVMe，依 VM 分割，多個 guest 共用時偏好 NVMe。另外放一個有寫入預算的資料記錄器，用 pSLC 或高耐久媒體存 log 和事件資料。我也會要求把健康遙測，例如磨耗程度、剩餘備用區塊、溫度，回報到車廠後台，讓儲存磨耗變成可預測的保養項目，而不是召回。"
      ],
      "key": [
       "Partition storage by criticality and write profile, and make wear a monitored fleet metric.",
       "依關鍵性和寫入特性切分儲存，並把磨耗變成機群監控指標。"
      ],
      "trap": [
       "Proposing a single big NVMe for everything with no wear budget or update strategy.",
       "提出一顆大 NVMe 包辦一切，沒有寫入預算，也沒有更新策略。"
      ]
     }
    ]
   },
   {
    "id": "lockstep",
    "px": "edge",
    "part": "e_safety",
    "title": [
     "Why does an automotive SoC need a separate safety island with lockstep cores?",
     "為什麼車用 SoC 還要另外放一個 lockstep 核心的 safety island？"
    ],
    "why": [
     "Checks whether you understand random hardware faults, diagnostic coverage and ASIL metrics well enough to explain why big compute alone cannot carry the safety case.",
     "看你懂不懂隨機硬體故障、診斷覆蓋率和 ASIL 指標，能不能說明為什麼光靠大顆運算核心撐不起安全論證。"
    ],
    "wrap": [
     "Lockstep runs two cores a couple of cycles apart and compares every cycle, catching random hardware faults within nanoseconds, and the safety island uses it, with its own clock and power, to supervise the big SoC and own the safe state. ASIL decomposition needs proven independence and does not waive the ASIL D metrics of 99 percent single-point and 90 percent latent coverage. The arithmetic: a big SoC at 1,000 to 2,000 FIT leaves 10 to 20 FIT even at 99 percent coverage, above the 10 FIT budget, while a lockstep core leaves under 0.5. Lockstep misses common cause and systematic faults, and at L3 and above you need fail-operational, independent channels.",
     "Lockstep 讓兩顆核心錯開幾個週期執行、每週期比對，在幾奈秒內抓到隨機硬體故障；safety island 用它加上獨立的時脈和電源，監督大 SoC 並負責安全狀態。ASIL decomposition 需要證明獨立性，也不會免除 ASIL D 的 99% single-point 和 90% latent 指標。算一下：大 SoC 1,000 到 2,000 FIT，就算 99% 覆蓋率還剩 10 到 20 FIT，超過 10 FIT 預算；lockstep 核心剩不到 0.5。Lockstep 防不了共因和系統性故障，L3 以上更需要 fail-operational 的獨立通道。"
    ],
    "layers": [
     {
      "q": [
       "Why does an automotive SoC need a separate safety island with lockstep cores?",
       "為什麼車用 SoC 還要另外放一個 lockstep 核心的 safety island？"
      ],
      "a": [
       "ISO 26262 requires that random hardware faults in safety functions be detected and handled within a fault tolerant time interval. Lockstep runs two identical cores on the same instructions, usually offset by a couple of clock cycles, and a checker compares their outputs every cycle, so a transient or permanent fault in one core is caught within nanoseconds. The safety island is a small, lockstep-protected domain with its own clock, power monitoring and watchdogs that supervises the big application cores and GPU, and can drive the system to a safe state if they misbehave. The big cores give performance; the island gives a credible safety argument.",
       "ISO 26262 要求安全功能中的隨機硬體故障，必須在 fault tolerant time interval（FTTI）內被偵測並處理。Lockstep 讓兩顆一樣的核心執行相同指令，通常錯開幾個時脈週期，由比較器每個週期比對輸出，所以一顆核心的暫態或永久故障在幾奈秒內就會被抓到。Safety island 是一個小型、有 lockstep 保護的區域，有自己的時脈、電源監控和看門狗，負責監督大顆應用核心和 GPU，它們異常時能把系統帶到安全狀態。大核心負責效能，safety island 負責一個站得住腳的安全論證。"
      ],
      "key": [
       "Lockstep gives cycle-level detection of random hardware faults; the island supervises the big SoC and owns the safe state.",
       "Lockstep 提供週期級的隨機硬體故障偵測；island 監督大 SoC 並負責安全狀態。"
      ],
      "trap": [
       "Saying lockstep is for redundancy so the car keeps working, which confuses detection with fail-operational.",
       "說 lockstep 是為了備援讓車子繼續跑，把「偵測」和「fail-operational」搞混了。"
      ]
     },
     {
      "q": [
       "Why not just run the safety code on the big SoC and use ASIL decomposition: two ASIL B channels make ASIL D, right?",
       "為什麼不直接把安全程式跑在大 SoC 上，再用 ASIL decomposition：兩個 ASIL B 就等於 ASIL D，不是嗎？"
      ],
      "a": [
       "That premise is only partly right. Decomposition such as ASIL D into B(D) plus B(D) is allowed only for redundant requirements implemented by sufficiently independent elements, with no common cause failures and freedom from interference demonstrated. Two software tasks on the same SoC share clocks, power, caches, interconnect and the OS, so their independence is very hard to argue. The hardware metrics for the item, single-point fault metric of at least 99 percent and latent fault metric of at least 90 percent for ASIL D, still have to be met. A separate, lockstep island with its own clock and supply is the practical way to get that independence.",
       "這個前提只對一部分。像 ASIL D 拆成 B(D) + B(D) 這種 decomposition，只能用在由足夠獨立的元件實作的冗餘需求上，而且要證明沒有共因失效（common cause failure）、有 freedom from interference。同一顆 SoC 上的兩個軟體任務共用時脈、電源、快取、匯流排和作業系統，獨立性非常難論證。而且整個 item 的硬體指標還是要達標：ASIL D 需要 single-point fault metric 至少 99%、latent fault metric 至少 90%。一個有獨立時脈和電源的 lockstep island，才是取得這種獨立性的務實做法。"
      ],
      "key": [
       "Decomposition needs proven independence and does not waive the hardware metrics; shared silicon kills independence.",
       "Decomposition 需要證明獨立性，也不會免除硬體指標；共用同一塊矽就很難獨立。"
      ],
      "trap": [
       "Treating decomposition as arithmetic, B plus B equals D, without independence or common cause analysis.",
       "把 decomposition 當加法，B 加 B 等於 D，沒有談獨立性和共因分析。"
      ]
     },
     {
      "q": [
       "Give me FIT numbers: why can't the big SoC meet ASIL D by itself?",
       "給 FIT 數字：為什麼大 SoC 自己做不到 ASIL D？"
      ],
      "a": [
       "ASIL D targets a probabilistic metric for hardware failure below about 10 FIT, 10 failures per billion hours, for the whole safety goal. A large SoC's safety-relevant logic and SRAM might have a raw failure rate on the order of 1,000 to 2,000 FIT. Even 99 percent diagnostic coverage leaves 10 to 20 FIT, already at or above the whole budget, and software self-test libraries on application cores typically reach well below 99 percent coverage, run only every few tens of milliseconds. A lockstep Cortex-R class core might be around 50 FIT raw with better than 99 percent coverage, leaving under 0.5 FIT, so the safety function fits easily.",
       "ASIL D 要求整個安全目標的硬體失效機率指標（PMHF）低於約 10 FIT，也就是每十億小時 10 次。大 SoC 跟安全相關的邏輯和 SRAM，原始失效率可能在 1,000 到 2,000 FIT 這個等級。就算診斷覆蓋率 99%，還剩 10 到 20 FIT，已經等於或超過整個預算；而應用核心上的軟體自我測試庫（STL）覆蓋率通常遠低於 99%，而且每幾十毫秒才跑一次。一顆 lockstep 的 Cortex-R 等級核心原始大約 50 FIT，覆蓋率超過 99%，剩下不到 0.5 FIT，安全功能就很容易放得下。"
      ],
      "key": [
       "Residual FIT = raw FIT × (1 − coverage); a big SoC's residual alone exceeds the 10 FIT budget.",
       "殘餘 FIT = 原始 FIT ×（1 − 覆蓋率）；大 SoC 光殘餘值就超過 10 FIT 預算。"
      ],
      "trap": [
       "Saying the big SoC is not certified, without being able to explain the coverage arithmetic.",
       "只說「大 SoC 沒認證」，講不出覆蓋率的計算。"
      ]
     },
     {
      "q": [
       "What does lockstep not protect against?",
       "Lockstep 防不到什麼？"
      ],
      "a": [
       "Lockstep catches faults that hit one core and not the other, so common cause faults are its weakness: a clock glitch, a supply droop or a radiation event affecting both cores the same way can produce identical wrong outputs. Designers mitigate this with the cycle delay for time diversity, physical separation, sometimes flipped or rotated layouts, and independent voltage and clock monitors. It also does nothing for systematic faults: a design bug or a software bug runs identically on both cores. And it costs roughly twice the core area and power for no extra throughput, which is why you keep the lockstep domain small.",
       "Lockstep 抓的是只影響一顆核心、不影響另一顆的故障，所以共因故障是它的弱點：時脈突波、電源下陷或輻射事件同時以相同方式影響兩顆核心，就可能產生一模一樣的錯誤輸出。設計上用週期延遲取得時間多樣性、實體分開擺放、有時把佈局翻轉或旋轉，再加上獨立的電壓和時脈監控來降低風險。它對系統性故障也沒用：設計 bug 或軟體 bug 在兩顆核心上會一模一樣地執行。而且它要付出約兩倍的核心面積和功耗，卻沒有多一點效能，所以 lockstep 區域要盡量小。"
      ],
      "key": [
       "Name common cause faults and systematic bugs as the gaps, and the 2x cost with zero throughput gain.",
       "講出共因故障和系統性 bug 是缺口，以及兩倍成本、零效能增益。"
      ],
      "trap": [
       "Claiming lockstep makes the system fully safe, including against software bugs.",
       "說 lockstep 能讓系統完全安全，連軟體 bug 都能防。"
      ]
     },
     {
      "q": [
       "For an L3 or higher system, what would you architect?",
       "如果是 L3 以上的系統，你會怎麼設計架構？"
      ],
      "a": [
       "At L3 and above the driver is not an immediate fallback, so the system must be fail-operational, not just fail-safe: detecting a fault is not enough, something has to keep driving long enough for a minimal risk maneuver. I would use two independent compute channels, potentially different SoCs, with separate power and network paths, each with its own lockstep safety island running monitoring, arbitration and the fallback trajectory. Newer cores support split-lock, so a cluster can run as lockstep for safety tasks or split for performance, which helps mixed-criticality designs under a safety-certified hypervisor. On top of that I would plan for SOTIF and AI-specific safety work, because lockstep only covers hardware faults, not perception errors.",
       "L3 以上駕駛不再是立即的後援，所以系統必須 fail-operational，而不只是 fail-safe：偵測到故障還不夠，必須有東西繼續開，撐到完成最小風險操作（minimal risk maneuver）。我會用兩個獨立的運算通道，可能是不同的 SoC，電源和網路路徑分開，各自有 lockstep safety island 負責監控、仲裁和後備軌跡。新的核心支援 split-lock，一組核心可以在 lockstep 模式跑安全任務，或拆開跑效能任務，搭配通過安全認證的 hypervisor 很適合混合關鍵度設計。此外還要做 SOTIF 和 AI 相關的安全工作，因為 lockstep 只涵蓋硬體故障，不涵蓋感知錯誤。"
      ],
      "key": [
       "Move from fail-safe to fail-operational with independent channels, and remember lockstep does not cover perception or specification errors.",
       "從 fail-safe 走向 fail-operational，用獨立通道；並記得 lockstep 不涵蓋感知或規格錯誤。"
      ],
      "trap": [
       "Simply adding more lockstep cores and calling it L4-ready.",
       "只是多加幾顆 lockstep 核心，就說可以支援 L4。"
      ]
     }
    ]
   },
   {
    "id": "vref",
    "px": "mcu",
    "part": "m_ref",
    "title": [
     "Why put a precision external voltage reference next to a 24-bit ADC? The MCU already has one.",
     "為什麼 24-bit ADC 旁邊要放一顆精密外部參考電壓？MCU 不是已經有內建的嗎？"
    ],
    "why": [
     "Tests whether you separate resolution from accuracy and can budget reference error, tempco and noise into effective bits.",
     "看你能不能分清楚解析度和準確度，並把參考電壓的誤差、溫漂和雜訊換算成有效位元。"
    ],
    "wrap": [
     "An ADC measures relative to its reference, so reference error and drift become gain error, and resolution is not accuracy. An internal reference at 50 ppm per degree C over 30 degrees drifts 0.15 percent, about 10 bits, while a 2 ppm per degree C external one stays near 14 bits; 5 µV rms on 2.5 V limits ENOB to about 18.6 bits at full scale. Factory calibration only removes initial error. Ratiometric bridges cancel reference drift for that sensor, but buffering, filtering, leads and board stress still matter. Build an error budget, go ratiometric where you can, and verify over temperature and after assembly.",
     "ADC 量的是相對參考電壓的比例，所以參考電壓的誤差和漂移就是增益誤差，解析度不等於準確度。內建參考 50 ppm/°C、30°C 變化會漂 0.15%，大約 10 bit；2 ppm/°C 的外部參考約維持在 14 bit；2.5 V 上 5 µV rms 雜訊會讓滿刻度 ENOB 限制在約 18.6 bit。出廠校正只消初始誤差。比例式電橋能抵銷該感測器的參考漂移，但 buffer、濾波、導線和板子應力還是有影響。建立誤差預算、能比例式就比例式，並在溫度變化和組裝後實測驗證。"
    ],
    "layers": [
     {
      "q": [
       "Why put a precision external voltage reference next to a 24-bit ADC? The MCU already has one.",
       "為什麼 24-bit ADC 旁邊要放一顆精密外部參考電壓？MCU 不是已經有內建的嗎？"
      ],
      "a": [
       "An ADC measures the input as a fraction of its reference, so any error or drift in the reference shows up directly as gain error in every reading. A typical MCU internal reference might be specified at around 1 percent initial accuracy and tens of ppm per degree C, with noise of tens of microvolts, which is fine for a 12-bit ADC but nowhere near the scale of a 24-bit converter. A precision external reference offers about 0.02 to 0.05 percent initial accuracy, a few ppm per degree C, and microvolt-level noise. Without it you have 24 bits of resolution but maybe 10 bits of absolute accuracy.",
       "ADC 量的是輸入相對於參考電壓的比例，所以參考電壓的任何誤差或漂移，都會直接變成每次讀值的增益誤差。MCU 內建參考電壓的規格通常是初始誤差約 1%、溫漂幾十 ppm/°C、雜訊幾十 µV，給 12-bit ADC 用沒問題，但跟 24-bit 轉換器的等級差很遠。精密外部參考電壓的初始誤差約 0.02% 到 0.05%、溫漂幾 ppm/°C、雜訊在 µV 等級。沒有它，你有 24 bit 的解析度，但絕對準確度可能只有 10 bit。"
      ],
      "key": [
       "The reference sets gain accuracy directly; its error and drift cap absolute accuracy regardless of ADC bits.",
       "參考電壓直接決定增益準確度；不管 ADC 幾 bit，它的誤差和漂移就是絕對準確度的上限。"
      ],
      "trap": [
       "Assuming 24-bit means 24-bit accurate measurements.",
       "以為 24-bit 就代表量測準到 24 bit。"
      ]
     },
     {
      "q": [
       "Isn't 24 bits precise enough anyway? We can calibrate the internal reference once at the factory.",
       "24 bit 不是已經很精準了嗎？出廠時把內建參考電壓校正一次不就好？"
      ],
      "a": [
       "The premise mixes up resolution and accuracy. A one-time calibration removes the initial error, but not temperature drift, noise, thermal hysteresis or long-term aging, which are exactly where internal references are weak. Also, a 24-bit sigma-delta ADC rarely delivers 24 effective bits; at low data rates you might get 20 to 22 noise-free bits, and the reference noise can be the thing that limits it at full-scale inputs. So calibration helps, but you still need a reference whose drift and noise are smaller than your error budget across the operating temperature range.",
       "這個前提把解析度和準確度搞混了。出廠校正一次可以消掉初始誤差，但消不掉溫漂、雜訊、熱遲滯和長期老化，而這些剛好是內建參考電壓的弱點。另外，24-bit 的 sigma-delta ADC 很少真的有 24 個有效位元；低資料速率下大概有 20 到 22 個 noise-free bit，而在接近滿刻度的輸入時，限制它的往往就是參考電壓雜訊。所以校正有幫助，但還是需要一顆在整個工作溫度範圍內，漂移和雜訊都小於誤差預算的參考電壓。"
      ],
      "key": [
       "Calibration fixes only initial error; drift, noise, hysteresis and aging remain and dominate.",
       "校正只能修初始誤差；溫漂、雜訊、遲滯和老化還在，而且是主要誤差。"
      ],
      "trap": [
       "Believing a single-point calibration solves all reference errors.",
       "以為單點校正就能解決所有參考電壓誤差。"
      ]
     },
     {
      "q": [
       "Put numbers on it: tempco and noise in terms of effective bits.",
       "用數字講：溫漂和雜訊換算成有效位元是多少？"
      ],
      "a": [
       "With a 50 ppm per degree C internal reference over a 30 degree C swing, drift is 1,500 ppm, 0.15 percent, about 1 part in 670, so roughly 9 to 10 bits of absolute accuracy. A 2 ppm per degree C external reference over the same swing drifts 60 ppm, about 1 part in 16,000, or 14 bits. For noise, a 2.5 V reference with 5 µV rms noise is 2 ppm, which at a full-scale input limits SNR to about 20 log(1/2e-6) ≈ 114 dB, and ENOB = (114 − 1.76) / 6.02 ≈ 18.6 bits. For reference, one LSB of a 24-bit ADC over 5 V is about 0.3 µV, which shows how far below the nominal resolution the real limits sit.",
       "內建參考電壓 50 ppm/°C、溫度變化 30°C，漂移 1,500 ppm，也就是 0.15%，約 1/670，絕對準確度大概 9 到 10 bit。外部參考電壓 2 ppm/°C、同樣 30°C，漂移 60 ppm，約 1/16,000，大約 14 bit。雜訊部分，2.5 V 參考電壓有 5 µV rms 雜訊就是 2 ppm，在滿刻度輸入時會把 SNR 限制在約 20 log(1/2e-6) ≈ 114 dB，ENOB =（114 − 1.76）/ 6.02 ≈ 18.6 bit。對照一下，5 V 範圍下 24-bit ADC 的 1 LSB 約 0.3 µV，可見實際限制離標稱解析度有多遠。"
      ],
      "key": [
       "Convert ppm to bits and reference noise to SNR and ENOB with the 6.02N + 1.76 formula.",
       "把 ppm 換成 bit，把參考電壓雜訊換成 SNR 和 ENOB，用 6.02N + 1.76 公式。"
      ],
      "trap": [
       "Not knowing how to convert ppm or microvolts into bits.",
       "不會把 ppm 或 µV 換算成 bit。"
      ]
     },
     {
      "q": [
       "Can't we avoid the reference problem entirely with a ratiometric measurement? What are the limits?",
       "能不能用比例式量測（ratiometric）完全避開參考電壓的問題？有什麼限制？"
      ],
      "a": [
       "For bridge sensors like load cells and RTDs driven by a current or voltage you control, yes, largely: if the same voltage excites the bridge and serves as the ADC reference, drift in that voltage cancels because the bridge output scales with it. A load cell at 2 mV/V with 5 V excitation gives 10 mV full scale, and the ratio stays correct even if the 5 V moves by 1 percent. The limits are that it only cancels for that sensor, not for other absolute signals on the same ADC; excitation noise does not cancel perfectly if the reference input is filtered differently; and lead resistance and thermocouple effects at connections add offsets. Practical issues also bite in non-ratiometric designs: sigma-delta ADCs draw charge from the reference pin, so it needs a low-impedance buffer and decoupling, and PCB stress after reflow can shift a reference by tens of ppm.",
       "對荷重元（load cell）、RTD 這類由你控制的電壓或電流激發的橋式感測器，大致可以：如果同一個電壓既用來激發電橋、又當 ADC 參考，這個電壓的漂移會抵銷，因為電橋輸出跟著它等比例變化。2 mV/V 的荷重元用 5 V 激發，滿刻度 10 mV，就算 5 V 漂了 1%，比例還是對的。限制是：它只對那個感測器抵銷，同一顆 ADC 上的其他絕對量訊號沒用；如果參考輸入和訊號路徑的濾波不同，激發電壓雜訊不會完全抵銷；導線電阻和接點的熱電偶效應會加入 offset。非比例式設計也有實務問題：sigma-delta ADC 會從參考腳抽電荷，需要低阻抗 buffer 和去耦電容；回焊後的 PCB 應力也可能讓參考電壓偏移幾十 ppm。"
      ],
      "key": [
       "Ratiometric cancels reference drift for that sensor only; filtering, leads and thermal EMFs still matter, and reference drive and stress are real issues.",
       "比例式只對該感測器抵銷參考漂移；濾波、導線、熱電動勢仍然有影響，參考驅動和應力也是真問題。"
      ],
      "trap": [
       "Saying ratiometric removes all error sources, or not knowing what it is.",
       "說比例式能消掉所有誤差，或根本不知道什麼是比例式量測。"
      ]
     },
     {
      "q": [
       "If you owned this measurement design, how would you approach it?",
       "如果這個量測設計由你負責，你會怎麼做？"
      ],
      "a": [
       "I would start from the required end accuracy and temperature range and build an error budget: initial error, tempco, noise, hysteresis, long-term drift, ADC gain and offset, and front-end errors, then decide where calibration removes terms. If the sensor can be ratiometric I would do that first, because it removes the largest term for free. For absolute measurements I would choose a reference with drift and noise well under the budget, buffer it properly, place it away from heat sources and board flex, and add on-board temperature sensing for digital compensation. Many newer precision ADCs integrate references around a few ppm per degree C and self-calibration, which can be enough, but I would still verify over temperature and after reflow and burn-in rather than trust the datasheet typicals.",
       "我會從要求的最終準確度和溫度範圍開始，建立誤差預算：初始誤差、溫漂、雜訊、遲滯、長期漂移、ADC 增益和 offset、前端誤差，再決定哪些項目可以靠校正消掉。如果感測器能做比例式，我會先做，因為它免費消掉最大的一項。絕對量測則選漂移和雜訊遠小於預算的參考電壓，好好加 buffer，遠離熱源和板子容易彎曲的地方，再加一顆板上溫度感測器做數位補償。很多新的精密 ADC 已經整合了幾 ppm/°C 的參考電壓和自我校正，可能就夠用，但我還是會在不同溫度、回焊後和 burn-in 後實測驗證，而不是相信規格書的 typical 值。"
      ],
      "key": [
       "Drive it from an error budget, use ratiometric where possible, and verify over temperature and after assembly.",
       "從誤差預算出發，能比例式就比例式，並在不同溫度和組裝後實際驗證。"
      ],
      "trap": [
       "Just picking the most expensive reference without a budget.",
       "沒有誤差預算，直接挑最貴的參考電壓。"
      ]
     }
    ]
   },
   {
    "id": "xtal",
    "px": "mcu",
    "part": "m_xtal",
    "title": [
     "Why does this MCU board have an external crystal when the chip has an internal RC oscillator?",
     "MCU 已經有內建 RC 振盪器，為什麼板子上還要放一顆外部石英晶體？"
    ],
    "why": [
     "Checks whether you can turn clock accuracy in ppm into interface margins and time drift, and know the classic crystal circuit failures.",
     "看你能不能把以 ppm 表示的時脈準確度換算成介面餘裕和時間漂移，並知道石英電路的經典失效。"
    ],
    "wrap": [
     "An internal RC is about ±1 percent and drifts with temperature; a crystal is about ±20 ppm, a thousand times better. UART tolerates about 5 percent total so RC often works, but USB needs ±2,500 ppm full-speed or ±500 ppm high-speed, so you need a crystal or SOF trimming. For time, 20 ppm is about 1.7 s per day while 1 percent is 14 minutes per day, and a 32 kHz crystal adds about 21 ppm at 0 degrees C. The classic failures are wrong load caps, which must include about 4 pF stray, weak start-up margin at cold, and not handling slow start. Write a clock budget per function and discipline time from the network.",
     "內建 RC 約 ±1%，還會隨溫度漂；晶體約 ±20 ppm，好上一千倍。UART 兩端加起來可容忍約 5%，所以 RC 常常可以，但 USB full-speed 要 ±2,500 ppm、high-speed 要 ±500 ppm，就需要晶體或用 SOF 修調。計時方面，20 ppm 每天約 1.7 秒，1% 每天 14 分鐘，32 kHz 晶體在 0°C 還多約 21 ppm。經典失效是負載電容算錯（要含約 4 pF 雜散）、低溫起振餘裕不足，以及沒處理慢起振。依功能寫時脈預算，並用網路校時。"
    ],
    "layers": [
     {
      "q": [
       "Why does this MCU board have an external crystal when the chip has an internal RC oscillator?",
       "MCU 已經有內建 RC 振盪器，為什麼板子上還要放一顆外部石英晶體？"
      ],
      "a": [
       "An internal RC oscillator is factory-trimmed to roughly ±1 percent at room temperature and drifts a further one to a few percent over temperature and supply, while a quartz crystal is typically ±10 to ±20 ppm initial plus some tens of ppm over temperature, about a thousand times better. Some interfaces need that accuracy, notably USB, and anything that keeps time, such as an RTC, logging timestamps or a radio, needs it too. The RC oscillator still has advantages: it starts in microseconds and needs no external parts, so many designs boot on RC and switch to the crystal once it is stable.",
       "內建 RC 振盪器出廠修調後在室溫大約 ±1%，隨溫度和電壓再漂移 1% 到幾 %；石英晶體通常初始 ±10 到 ±20 ppm，加上溫度變化幾十 ppm，大約好上一千倍。有些介面需要這種準確度，特別是 USB；任何要計時的東西，例如 RTC、記錄時間戳、無線電，也都需要。RC 振盪器還是有優點：微秒級就能起振、不需要外部零件，所以很多設計先用 RC 開機，等晶體穩定再切過去。"
      ],
      "key": [
       "Crystal is ppm-level, RC is percent-level; pick by interface and timekeeping needs, often using both.",
       "晶體是 ppm 等級，RC 是 % 等級；依介面和計時需求選，常常兩個都用。"
      ],
      "trap": [
       "Saying the crystal is just more stable without any numbers or use case.",
       "只說「晶體比較穩」，沒有數字也沒有使用情境。"
      ]
     },
     {
      "q": [
       "Our UART works fine on the RC oscillator. Isn't 1 percent good enough for everything?",
       "我們的 UART 用 RC 跑得好好的，1% 不是什麼都夠用了嗎？"
      ],
      "a": [
       "For UART, usually yes at room temperature, but not everywhere. A UART resynchronizes on each start bit and samples mid-bit, so over a 10-bit frame the accumulated error must stay under about half a bit, roughly 5 percent total between both ends; in practice you budget about ±2 percent per side. An RC at 1 percent passes at 25 degrees C but can approach the limit at temperature extremes, especially if the other side is also off or the baud rate divisor adds error. USB is a different league: full-speed needs ±0.25 percent, 2,500 ppm, and high-speed needs ±500 ppm, so plain RC fails unless the chip trims it against the host's 1 ms start-of-frame packets.",
       "UART 在室溫下通常可以，但不是到處都行。UART 每個 start bit 都會重新同步，在 bit 中間取樣，所以一個 10-bit 的 frame 累積誤差要小於約半個 bit，兩端加起來約 5%；實務上每一端抓約 ±2%。RC 1% 在 25°C 沒問題，但在溫度極端時可能逼近極限，尤其對方也有偏差、或 baud rate 除頻本身就有誤差時。USB 是完全不同的等級：full-speed 要 ±0.25%，也就是 2,500 ppm；high-speed 要 ±500 ppm。所以單純的 RC 不行，除非晶片能用主機每 1 ms 的 SOF 封包去修調它。"
      ],
      "key": [
       "Derive the UART half-bit budget and contrast it with USB's 2,500 and 500 ppm limits.",
       "推出 UART 的半個 bit 預算，並對照 USB 的 2,500 ppm 和 500 ppm 限制。"
      ],
      "trap": [
       "Generalizing from it works on my desk at room temperature.",
       "從「在我桌上室溫下可以動」就推論到所有情況。"
      ]
     },
     {
      "q": [
       "How much does a timestamp drift per day with each option?",
       "兩種方案，時間戳每天各會漂多少？"
      ],
      "a": [
       "A day is 86,400 seconds, so 1 ppm is about 0.086 s per day. A 20 ppm crystal drifts about 1.7 s per day, about 10 minutes per year. A 1 percent RC drifts 864 s per day, about 14 minutes every day, useless for timekeeping. A 32.768 kHz tuning-fork watch crystal has a parabolic tempco of about −0.034 ppm per degree C squared around 25 degrees C, so at 0 degrees C it is about −0.034 × 25², about −21 ppm, another 1.8 s per day, which is why outdoor devices need temperature compensation or periodic time sync.",
       "一天 86,400 秒，所以 1 ppm 約每天 0.086 秒。20 ppm 的晶體每天漂約 1.7 秒，一年約 10 分鐘。1% 的 RC 每天漂 864 秒，大約每天 14 分鐘，完全不能拿來計時。32.768 kHz 音叉型手錶晶體的溫度特性是拋物線，以 25°C 為中心約 −0.034 ppm/°C²，所以 0°C 時約 −0.034 × 25² ≈ −21 ppm，每天又多漂約 1.8 秒，這就是戶外裝置需要溫度補償或定期校時的原因。"
      ],
      "key": [
       "ppm times 86,400 gives seconds per day; include the 32 kHz parabolic tempco.",
       "ppm × 86,400 就是每天漂幾秒；別忘了 32 kHz 晶體的拋物線溫度特性。"
      ],
      "trap": [
       "Not being able to convert ppm into seconds per day.",
       "不會把 ppm 換算成每天幾秒。"
      ]
     },
     {
      "q": [
       "What goes wrong with crystal circuits in practice?",
       "實務上石英電路常出什麼問題？"
      ],
      "a": [
       "The classic mistake is load capacitance. The crystal is specified for a load CL, and the circuit sees C1·C2/(C1+C2) plus stray capacitance of about 3 to 5 pF; for CL of 12 pF with 4 pF stray you need about 16 pF on each side, not 12 pF each and not 24 pF. A wrong load pulls the frequency by roughly 10 to 20 ppm per pF. The second failure is start-up margin: the oscillator's gain must comfortably exceed the crystal's loss, a common guideline is at least about five times the critical transconductance, otherwise boards start at room temperature but fail cold, with aging, or when flux residue and humidity add leakage, especially with low-power 32 kHz drivers. Third, crystals start slowly, milliseconds for MHz parts and up to a second or more for 32 kHz, so firmware must wait on a ready flag with a timeout and fall back to RC.",
       "最經典的錯誤是負載電容。晶體規格有指定負載 CL，電路看到的是 C1·C2 /（C1 + C2）再加上約 3 到 5 pF 的雜散電容；CL 12 pF、雜散 4 pF 的話，每邊要約 16 pF，不是各放 12 pF，也不是 24 pF。負載不對，頻率大約每 pF 會被拉 10 到 20 ppm。第二是起振餘裕：振盪器的增益要明顯大於晶體的損耗，常見的準則是至少約 5 倍的臨界轉導；否則板子室溫能起振，但在低溫、老化後，或助焊劑殘留加上濕氣造成漏電時就起不來，低功耗的 32 kHz 驅動特別容易。第三，晶體起振慢，MHz 等級要幾 ms，32 kHz 可能到一秒以上，所以韌體要等 ready flag、設 timeout，並能退回 RC。"
      ],
      "key": [
       "Compute load caps including stray, require gain margin, and handle slow start with timeout and fallback.",
       "算負載電容時要含雜散、要有增益餘裕，並用 timeout 和 fallback 處理慢起振。"
      ],
      "trap": [
       "Copying load capacitor values from another design, or never testing start-up at cold.",
       "從別的設計照抄負載電容值，或從來沒在低溫測過起振。"
      ]
     },
     {
      "q": [
       "Where are clocks heading, and how would you decide for a new product?",
       "時脈元件之後會往哪走？新產品你會怎麼決定？"
      ],
      "a": [
       "Crystal-less designs keep growing: many MCUs trim an internal 48 MHz RC from USB start-of-frame packets, and MEMS oscillators offer shock resistance, small size and guaranteed start-up, though often at higher power and jitter than a good crystal. For timekeeping, the trend is to stop depending on the local oscillator alone and discipline it from the network, through NTP, PTP or GNSS, with the local crystal or TCXO only holding over between syncs. As an architect I would write a clock budget per function: interface tolerances such as USB, CAN or radio, holdover drift for timestamps, start-up time and power. Then I would pick the cheapest source that meets it, often RC for boot, a crystal or MEMS for interfaces, and a 32 kHz crystal plus network sync for time.",
       "無晶體設計越來越多：很多 MCU 用 USB 的 SOF 封包去修調內建 48 MHz RC；MEMS 振盪器則有耐衝擊、體積小、保證起振的優點，不過功耗和 jitter 常比好的晶體高。計時方面，趨勢是不再單靠本地振盪器，而是用網路校準，例如 NTP、PTP 或 GNSS，本地晶體或 TCXO 只負責兩次同步之間的保持（holdover）。如果我是架構師，會依功能寫時脈預算：介面容差（USB、CAN、無線電）、時間戳的保持漂移、起振時間和功耗。然後挑能滿足的最便宜方案：通常開機用 RC、介面用晶體或 MEMS、計時用 32 kHz 晶體加網路校時。"
      ],
      "key": [
       "Write a per-function clock budget and combine RC, crystal or MEMS, and network time discipline.",
       "依功能寫時脈預算，組合 RC、晶體或 MEMS，以及網路校時。"
      ],
      "trap": [
       "Saying always use a crystal to be safe, ignoring cost, start-up and crystal-less options.",
       "說「保險起見一律用晶體」，忽略成本、起振時間和無晶體方案。"
      ]
     }
    ]
   },
   {
    "id": "tlb-shootdown",
    "title": [
     "Why can a simple munmap or mprotect take tens of microseconds on a 64-core server?",
     "為什麼在 64 核心的伺服器上，一個簡單的 munmap 或 mprotect 會花到幾十 us？"
    ],
    "why": [
     "It tests whether you know that page-table changes must be made coherent across every core's TLB, and that on x86 this is done in software with IPIs.",
     "看你知不知道改 page table 之後，每顆核心的 TLB 都要同步失效，而且在 x86 上這是靠軟體發 IPI 完成的。"
    ],
    "wrap": [
     "Changing a mapping forces every core that might cache it to drop the stale TLB entry; on x86 that is IPIs plus waiting for the slowest ack. A 64-thread service doing 100K munmaps a second can burn about 15% of the box. Batch flushes, keep the allocator from unmapping in hot paths, watch the TLB line in /proc/interrupts, and expect hardware broadcast invalidation to take over.",
     "改映射會逼每顆可能快取它的核心丟掉過期 TLB entry；在 x86 上就是發 IPI、等最慢的 ack。64 thread 的服務每秒 munmap 十萬次可以燒掉整台約 15%。要批次 flush、別讓 allocator 在熱路徑 unmap、盯 /proc/interrupts 的 TLB 行，未來會由硬體廣播失效接手。"
    ],
    "layers": [
     {
      "q": [
       "Why can a simple munmap or mprotect take tens of microseconds on a 64-core server?",
       "為什麼在 64 核心的伺服器上，一個簡單的 munmap 或 mprotect 會花到幾十 us？"
      ],
      "a": [
       "Removing or downgrading a mapping means any core that cached the old translation in its TLB could still use it, which is a correctness and security bug. x86 has no hardware broadcast invalidate in most deployed parts, so the kernel sends an IPI to every CPU in the process's mm_cpumask, each target runs INVLPG or a full flush in its interrupt handler, and the initiator spins until all of them acknowledge. One IPI round trip is a few microseconds, and the initiator waits for the slowest responder, so with dozens of targets the munmap call itself becomes 10-50 us.",
       "把映射拿掉或降權限之後，任何還在 TLB 裡快取舊轉換的核心都可能繼續用它，這是正確性兼安全性問題。大多數已部署的 x86 沒有硬體廣播失效，所以 kernel 要對這個 process 的 mm_cpumask 裡每顆 CPU 發 IPI，對方在中斷處理裡做 INVLPG 或整個 flush，發起端要一直 spin 等全部 ack。一次 IPI 來回就要幾 us，而且發起端要等最慢的那顆，目標一多，munmap 本身就變成 10-50 us。"
      ],
      "key": [
       "Stale TLB entries on other cores must be invalidated synchronously; on x86 that means IPIs and waiting for the slowest ack.",
       "其他核心上過期的 TLB entry 必須同步失效；在 x86 上就是發 IPI、等最慢的 ack。"
      ],
      "trap": [
       "Saying munmap is slow because it frees memory or touches the disk misses the cross-core TLB coherence cost entirely.",
       "回答「因為要釋放記憶體或寫磁碟所以慢」，完全沒講到跨核心 TLB 一致性的成本。"
      ]
     },
     {
      "q": [
       "Surely it only interrupts cores running that process? And doesn't PCID make this go away?",
       "應該只會打斷正在跑這個 process 的核心吧？而且有 PCID 不就沒這問題了？"
      ],
      "a": [
       "Partly right: only CPUs in mm_cpumask are targeted, so a single-threaded process causes almost no IPIs, but a 64-thread service has threads on every core, so it hits all of them. PCID actually makes the problem harder, not easier: tagged entries survive context switches, so a CPU that ran the process a while ago may still hold stale translations; Linux handles idle or switched-away CPUs lazily with a per-mm TLB generation counter and flushes them when they next switch in, instead of interrupting them. PCID saves flushes on context switch, but it does not remove the need for shootdowns.",
       "部分正確：只會打 mm_cpumask 裡的 CPU，所以單執行緒的 process 幾乎沒有 IPI，但 64 個 thread 的服務每顆核心上都有它的 thread，就會全部打到。PCID 其實讓問題更麻煩：有標記的 entry 在 context switch 之後還在，所以一顆之前跑過這個 process 的 CPU 可能還留著過期轉換；Linux 用每個 mm 的 TLB generation 計數，對 idle 或已切走的 CPU 延後處理，等它下次切回來再 flush，而不是去打斷它。PCID 省的是 context switch 時的 flush，不會讓 shootdown 消失。"
      ],
      "key": [
       "Shootdown scope is the set of CPUs that may cache the mm; many-threaded processes hit every core, and PCID widens rather than removes the problem.",
       "shootdown 範圍是可能快取這個 mm 的 CPU 集合；多執行緒 process 會打到所有核心，PCID 只是讓範圍更難追，不是解掉問題。"
      ],
      "trap": [
       "Claiming PCID or ASID eliminates shootdowns confuses context-switch flush avoidance with cross-core invalidation.",
       "說 PCID 或 ASID 可以消除 shootdown，是把「避免 context switch flush」跟「跨核心失效」搞混了。"
      ]
     },
     {
      "q": [
       "Give me a number: what does this cost a 64-thread service whose allocator calls munmap 100,000 times a second?",
       "給我個數字：一個 64 thread 的服務，allocator 每秒呼叫 munmap 十萬次，代價是多少？"
      ],
      "a": [
       "Each shootdown interrupts about 63 remote cores, and each interrupt costs roughly 1-2 us of entry, flush, ack and pipeline disruption, call it 1.5 us. That is 100,000 x 63 x 1.5 us = 9.45 core-seconds per second, so about 9-10 of the 64 cores, roughly 15%, are burned servicing IPIs. The initiators add another 100,000 x ~8 us = 0.8 core of waiting, and every flush also forces refill page walks on the victims. You see it as a high TLB line in /proc/interrupts and as tlb:tlb_flush events in perf.",
       "每次 shootdown 大約打斷 63 顆遠端核心，每次中斷含進入、flush、ack 和管線擾動大約 1-2 us，取 1.5 us。算起來 100,000 x 63 x 1.5 us = 每秒 9.45 個核心秒，也就是 64 顆裡有 9-10 顆、約 15% 在處理 IPI。發起端還要再加 100,000 x 約 8 us = 0.8 顆核心在等待，而且每次 flush 都讓被打斷的核心之後要重新 page walk。在 /proc/interrupts 的 TLB 那一行和 perf 的 tlb:tlb_flush event 都看得到。"
      ],
      "key": [
       "Multiplies rate x remote cores x per-IPI cost and lands on a double-digit percentage of the machine.",
       "用頻率 x 遠端核心數 x 每次 IPI 成本算出來，得到佔整台機器兩位數百分比的結論。"
      ],
      "trap": [
       "Only counting the initiator's few microseconds understates the cost by roughly 10x, because the victims pay most of it.",
       "只算發起端那幾 us 會低估大約 10 倍，因為大部分代價是被打斷的核心在付。"
      ]
     },
     {
      "q": [
       "So how do you reduce it, and what are the trade-offs or failure modes?",
       "那要怎麼降低？有什麼取捨或失效模式？"
      ],
      "a": [
       "Batch: the kernel's mmu_gather defers frees and issues one flush per range, and above about 33 pages (tlb_single_page_flush_ceiling) it does one full flush instead of per-page INVLPG. In user space, configure the allocator to retain memory (jemalloc dirty or muzzy decay, tcmalloc release rate) instead of munmap or MADV_DONTNEED on every free, at the cost of higher RSS. Huge pages mean fewer entries, but splitting or compacting a huge page triggers its own shootdown. The nasty failure mode is one slow responder: a CPU with interrupts disabled, or in a VM a descheduled vCPU, can stall the initiator for milliseconds, which is why KVM has paravirtual TLB flush that skips preempted vCPUs.",
       "批次化：kernel 的 mmu_gather 會延後釋放、對整段範圍只發一次 flush，超過約 33 頁（tlb_single_page_flush_ceiling）就直接整個 flush，不逐頁 INVLPG。在 user space，讓 allocator 保留記憶體（jemalloc 的 dirty/muzzy decay、tcmalloc 的 release rate），不要每次 free 都 munmap 或 MADV_DONTNEED，代價是 RSS 變高。huge page 讓 entry 變少，但 split 或 compaction 一個 huge page 本身也會觸發 shootdown。最麻煩的失效模式是單一慢回應者：某顆 CPU 關著中斷，或在 VM 裡某個 vCPU 被排程走，就能讓發起端卡好幾 ms，所以 KVM 才有跳過被搶占 vCPU 的 paravirtual TLB flush。"
      ],
      "key": [
       "Names batching, allocator retention vs RSS, and the slow-responder or preempted-vCPU stall.",
       "講出批次化、allocator 保留記憶體與 RSS 的取捨，以及慢回應者或被搶占 vCPU 造成的卡頓。"
      ],
      "trap": [
       "Answering 'just use huge pages' ignores that the shootdown rate comes from unmapping frequency, not page count.",
       "只回答「用 huge page 就好」，忽略了 shootdown 頻率來自 unmap 的次數，不是頁面數量。"
      ]
     },
     {
      "q": [
       "Where is the hardware going, and what would you do as the architect of a large multithreaded service?",
       "硬體往哪個方向走？如果你是大型多執行緒服務的架構師會怎麼做？"
      ],
      "a": [
       "Hardware is moving invalidation out of software: Arm has long had broadcast TLBI instructions in the inner-shareable domain with no IPIs, AMD added INVLPGB and TLBSYNC from Zen 3, and Intel has announced Remote Action Request for the same purpose, with Linux support landing for these paths. Core counts keep rising, so the IPI fan-out cost grows linearly while broadcast keeps it roughly flat. As an architect I would keep munmap, mprotect and madvise out of hot paths, set allocator retention policies explicitly, use long-lived huge-page buffers for I/O, and add the TLB IPI rate from /proc/interrupts to the standard dashboards so regressions are visible.",
       "硬體正把失效從軟體移走：Arm 早就有 inner-shareable 範圍的廣播 TLBI 指令，不需要 IPI；AMD 從 Zen 3 加了 INVLPGB 和 TLBSYNC；Intel 也公布了 Remote Action Request 做同樣的事，Linux 也陸續支援這些路徑。核心數持續增加，IPI 扇出成本是線性成長，廣播則大致持平。作為架構師，我會把 munmap、mprotect、madvise 移出熱路徑，明確設定 allocator 的保留策略，I/O 用長期存在的 huge page buffer，並把 /proc/interrupts 裡的 TLB IPI 頻率放進標準 dashboard，讓 regression 看得見。"
      ],
      "key": [
       "Knows broadcast invalidation (Arm TLBI IS, AMD INVLPGB, Intel RAR) and turns it into concrete design and monitoring rules.",
       "知道硬體廣播失效（Arm TLBI IS、AMD INVLPGB、Intel RAR），並落實成具體的設計和監控規則。"
      ],
      "trap": [
       "Saying 'buy more cores' makes it worse, because IPI fan-out grows with core count.",
       "說「加更多核心」反而更糟，因為 IPI 扇出會隨核心數成長。"
      ]
     }
    ]
   },
   {
    "id": "numa",
    "title": [
     "We moved a service to a 2-socket server with twice the cores and it got 40% slower per request. What happened?",
     "我們把服務搬到核心數多一倍的雙路伺服器，結果每個 request 慢了 40%，發生什麼事？"
    ],
    "why": [
     "It checks whether you think about where memory physically lives relative to the core and device using it, not just total cores and GB.",
     "看你會不會考慮記憶體實際位在哪，跟使用它的核心和裝置距離多遠，而不是只看總核心數和 GB 數。"
    ],
    "wrap": [
     "On a 2-socket box, remote DRAM is about 1.5x the latency of local and the link has a fraction of the bandwidth, so a memory-bound service with bad first-touch placement can easily lose 40%. Confirm with numastat, fix with first-touch, per-socket sharding or one instance per node, keep NIC, GPU and IRQs on the same node, and expect CXL tiers to make this matter more.",
     "雙路機器上遠端 DRAM 延遲約是本地 1.5 倍，連結頻寬也只有一部分，所以 first-touch 放錯的 memory-bound 服務慢 40% 很正常。用 numastat 驗證，用 first-touch、依 socket 分片或每 node 一個 instance 修正，網卡、GPU、IRQ 放同一個 node，而 CXL 分層會讓這件事更重要。"
    ],
    "layers": [
     {
      "q": [
       "We moved a service to a 2-socket server with twice the cores and it got 40% slower per request. What happened?",
       "我們把服務搬到核心數多一倍的雙路伺服器，結果每個 request 慢了 40%，發生什麼事？"
      ],
      "a": [
       "The prime suspect is NUMA: each socket has its own memory controllers, so a local DRAM access is about 80-90 ns but a remote one over UPI or Infinity Fabric is about 130-150 ns, with less bandwidth. Linux allocates on first touch, so if one init thread on socket 0 allocated and zeroed the big tables, every worker on socket 1 reads them remotely. Shared, frequently written cache lines also bounce between sockets at roughly twice the intra-socket cost. I would confirm with numactl --hardware for the distance matrix and numastat -p for where the process's pages actually are.",
       "頭號嫌疑是 NUMA：每個 socket 有自己的記憶體控制器，本地 DRAM 存取約 80-90 ns，跨 UPI 或 Infinity Fabric 的遠端存取約 130-150 ns，而且頻寬更少。Linux 預設 first-touch 配置，如果是 socket 0 上的某個初始化 thread 把大表配置並清零，socket 1 上的每個 worker 讀它都是遠端存取。頻繁寫入的共享 cache line 在 socket 之間彈跳，代價也大約是 socket 內的兩倍。我會用 numactl --hardware 看距離矩陣，用 numastat -p 看這個 process 的頁面實際落在哪。"
      ],
      "key": [
       "Identifies remote memory latency and bandwidth plus first-touch placement as the cause, and how to confirm it.",
       "指出遠端記憶體延遲與頻寬加上 first-touch 配置是原因，並說明怎麼驗證。"
      ],
      "trap": [
       "Blaming 'more cores means more lock contention' without checking memory placement misses the most common cause.",
       "沒檢查記憶體位置就怪「核心多了 lock 競爭變多」，錯過了最常見的原因。"
      ]
     },
     {
      "q": [
       "Can't we just turn on interleave and be done with it?",
       "那直接開 interleave 不就解決了？"
      ],
      "a": [
       "Interleave spreads pages round-robin across nodes, so each thread sees about 50% remote accesses: it removes the worst case and balances controller bandwidth, which is good for a large shared read-mostly structure with no natural owner. But it is a compromise, worse than proper locality. Better is to make the thread that will use the data touch it first, partition data per socket, or simply run one instance per socket with numactl --cpunodebind=0 --membind=0. Kernel automatic NUMA balancing can migrate pages toward their users, but it works by injecting hinting page faults, which adds overhead and lags behind changing access patterns.",
       "interleave 把頁面輪流放到各個 node，每個 thread 大約一半是遠端存取：它消除最壞情況、平衡各控制器頻寬，適合沒有明確擁有者、以讀為主的大型共享結構。但它是折衷，比真正的本地化差。更好的做法是讓將來使用資料的 thread 先 touch 它、資料依 socket 分區，或乾脆每個 socket 跑一個 instance，用 numactl --cpunodebind=0 --membind=0。kernel 的自動 NUMA balancing 會把頁面搬向使用者，但它是靠注入 hinting page fault 運作，有額外開銷，而且跟不上變動的存取模式。"
      ],
      "key": [
       "Interleave averages to ~50% remote; locality via first-touch, partitioning, or per-socket instances is better.",
       "interleave 平均約 50% 遠端；用 first-touch、資料分區或每 socket 一個 instance 做到本地化更好。"
      ],
      "trap": [
       "Treating interleave as the fix rather than a fallback for data that truly has no owner.",
       "把 interleave 當成解法，而不是只給真正沒有擁有者的資料用的備案。"
      ]
     },
     {
      "q": [
       "Can NUMA alone plausibly explain 40%? Show me the arithmetic.",
       "光是 NUMA 真的能解釋 40% 嗎？算給我看。"
      ],
      "a": [
       "Yes for a memory-bound service. Suppose 70% of request time is stalls on DRAM misses and 30% is compute. Going from 90 ns local to 140 ns remote is 1.55x per miss, so time becomes 0.3 + 0.7 x 1.55 = 1.385, about 39% slower if nearly all misses turn remote. Bandwidth can make it worse: a socket with 8 channels of DDR5-4800 has about 307 GB/s locally, while the inter-socket links carry well under half that, so a bandwidth-heavy job pulling everything across the link can saturate it. If the service were only 20% memory-stall bound, the same placement error would cost about 11%, so the 40% figure itself tells you this workload is memory-bound.",
       "對 memory-bound 的服務來說可以。假設 request 時間 70% 是等 DRAM miss、30% 是運算。本地 90 ns 變遠端 140 ns，每次 miss 是 1.55 倍，所以時間變成 0.3 + 0.7 x 1.55 = 1.385，如果幾乎所有 miss 都變遠端就慢約 39%。頻寬還可能更糟：一個 socket 8 通道 DDR5-4800 本地約 307 GB/s，跨 socket 連結遠低於一半，頻寬重的工作全部跨連結拉資料就會把它塞滿。如果服務只有 20% 是記憶體停頓，同樣的配置錯誤只會慢約 11%，所以 40% 這個數字本身就告訴你這是 memory-bound 的工作。"
      ],
      "key": [
       "Uses stall fraction x remote/local ratio to reproduce ~40%, and notes the result depends on how memory-bound the code is.",
       "用停頓比例 x 遠端本地延遲比算出約 40%，並指出結果取決於程式有多 memory-bound。"
      ],
      "trap": [
       "Saying remote is 1.5x slower so everything is 1.5x slower ignores the compute fraction that does not change.",
       "說「遠端慢 1.5 倍所以整體慢 1.5 倍」，忽略了不受影響的運算部分。"
      ]
     },
     {
      "q": [
       "What about the GPUs and the NIC, and what goes wrong when you pin everything hard?",
       "那 GPU 和網卡呢？把所有東西都硬綁定的話會出什麼問題？"
      ],
      "a": [
       "PCIe devices hang off one socket's root complex, so a NIC on socket 0 DMAing into buffers on socket 1 crosses the interconnect, and if its interrupts land on socket 1 cores the cache lines bounce too; keep the NIC queues, IRQ affinity, worker threads and buffers on the device's node (check /sys/class/net/eth0/device/numa_node, nvidia-smi topo -m). A GPU fed from pinned host memory on the far socket loses a noticeable share of host-to-device bandwidth. Hard binding has its own failure modes: --membind can trigger reclaim or OOM on one node while the other has free memory, pinning removes the scheduler's ability to rebalance, and BIOS options like sub-NUMA clustering or AMD NPS4 split a socket into more nodes, changing the topology you tuned for.",
       "PCIe 裝置掛在某一個 socket 的 root complex 上，socket 0 的網卡 DMA 到 socket 1 的 buffer 就要跨互連，如果中斷又落在 socket 1 的核心，cache line 也會跟著彈跳；要讓網卡 queue、IRQ affinity、worker thread 和 buffer 都在裝置所在的 node（看 /sys/class/net/eth0/device/numa_node、nvidia-smi topo -m）。GPU 從另一個 socket 的 pinned host memory 取資料，host-to-device 頻寬會明顯損失。硬綁定也有自己的失效模式：--membind 可能讓某個 node 開始回收甚至 OOM，而另一個 node 還有空閒記憶體；綁核讓排程器無法重新平衡；BIOS 的 sub-NUMA clustering 或 AMD NPS4 會把一個 socket 再切成多個 node，改掉你當初調校的拓撲。"
      ],
      "key": [
       "Extends locality to device, IRQ and buffer affinity, and names membind OOM and topology-changing BIOS settings as risks.",
       "把本地化延伸到裝置、IRQ 和 buffer 的 affinity，並點出 membind OOM 與會改變拓撲的 BIOS 設定這些風險。"
      ],
      "trap": [
       "Pinning CPUs but forgetting where the NIC or GPU is attached, so the data path still crosses sockets.",
       "只綁 CPU 卻忘了網卡或 GPU 接在哪，資料路徑還是跨 socket。"
      ]
     },
     {
      "q": [
       "Where is this heading, and how would you design for it?",
       "這個問題未來往哪走？你會怎麼設計？"
      ],
      "a": [
       "NUMA is getting deeper, not going away: chiplet CPUs have non-uniform latency inside one socket, and CXL-attached memory adds a far tier at roughly 170-250 ns of extra latency, so the kernel now has memory tiering that promotes hot pages to local DRAM and demotes cold ones. On the orchestration side, Kubernetes Topology Manager and similar schedulers align CPUs, memory, NICs and GPUs on one node. As an architect I would shard state per socket or per NUMA node, run one process per node where possible, treat device and memory affinity as part of the deployment spec, and track remote-access ratios in production so a bad placement shows up as a metric, not as a mystery 40%.",
       "NUMA 只會越來越深，不會消失：chiplet CPU 在單一 socket 內就有不一致的延遲，CXL 接的記憶體又多一層遠端，延遲多大約 170-250 ns，所以 kernel 現在有 memory tiering，把熱頁升到本地 DRAM、冷頁降到遠端。在調度層，Kubernetes Topology Manager 這類排程器會把 CPU、記憶體、網卡、GPU 對齊在同一個 node。作為架構師，我會讓狀態依 socket 或 NUMA node 分片，能的話每個 node 一個 process，把裝置與記憶體 affinity 寫進部署規格，並在線上追蹤遠端存取比例，讓錯誤配置變成一個指標，而不是神秘的 40%。"
      ],
      "key": [
       "Sees chiplets and CXL tiering making NUMA deeper, and makes topology part of the deployment contract and monitoring.",
       "看到 chiplet 和 CXL 分層讓 NUMA 更深，並把拓撲納入部署規格和監控。"
      ],
      "trap": [
       "Assuming bigger interconnects will make NUMA irrelevant, when the trend is more tiers, not fewer.",
       "以為互連變快 NUMA 就不重要了，實際趨勢是層級越來越多。"
      ]
     }
    ]
   },
   {
    "id": "false-sharing",
    "title": [
     "Two threads each increment their own counter, with no shared variables, yet two threads run slower than one. Why?",
     "兩個 thread 各自累加自己的計數器，沒有共享變數，結果兩個 thread 比一個還慢，為什麼？"
    ],
    "why": [
     "It reveals whether you reason about coherence at cache-line granularity rather than at variable granularity.",
     "看你是不是以 cache line 為單位思考一致性，而不是以變數為單位。"
    ],
    "wrap": [
     "Coherence works on 64-byte lines, so two threads writing neighbouring variables bounce one line between cores at tens of nanoseconds each time, which can be 5-100x slower than padded code. Fix the layout, not the synchronization: pad hot per-thread fields, shard counters per core, verify with perf c2c, and make single-writer-per-line a design rule.",
     "一致性以 64-byte line 為單位，兩個 thread 寫相鄰變數會讓同一條 line 在核心間彈跳，每次幾十 ns，可能比 pad 過的版本慢 5-100 倍。要修配置不是修同步：pad 每個 thread 的熱欄位、計數器依核心分片、用 perf c2c 驗證，並把「每條 line 一個寫入者」當作設計規則。"
    ],
    "layers": [
     {
      "q": [
       "Two threads each increment their own counter, with no shared variables, yet two threads run slower than one. Why?",
       "兩個 thread 各自累加自己的計數器，沒有共享變數，結果兩個 thread 比一個還慢，為什麼？"
      ],
      "a": [
       "The counters almost certainly sit in the same 64-byte cache line, for example adjacent fields in a struct or array. Coherence works per line, not per variable: to write, a core needs the line in Modified or Exclusive state, so every increment on core A invalidates core B's copy and vice versa. The line ping-pongs between the two L1 caches at roughly 40-100 ns per transfer within a socket, compared with about 1 ns for an L1 hit. That is false sharing: no logical sharing, but physical sharing of the line.",
       "兩個計數器幾乎可以確定落在同一條 64-byte cache line，例如 struct 裡相鄰的欄位或陣列相鄰元素。一致性是以 line 為單位，不是以變數：要寫入，核心必須讓那條 line 處於 Modified 或 Exclusive 狀態，所以 A 核每次累加都會讓 B 核的副本失效，反之亦然。這條 line 在兩個 L1 之間來回彈跳，socket 內每次轉移約 40-100 ns，相對 L1 hit 大約 1 ns。這就是 false sharing：邏輯上沒共享，物理上共用了同一條 line。"
      ],
      "key": [
       "Coherence is per cache line; adjacent writes from different cores force the line to bounce.",
       "一致性以 cache line 為單位；不同核心寫相鄰資料會逼這條 line 來回彈跳。"
      ],
      "trap": [
       "Saying 'there is no sharing so it must be the OS scheduler' shows no model of cache coherence.",
       "說「沒有共享所以一定是 OS 排程問題」，表示腦中沒有 cache coherence 的模型。"
      ]
     },
     {
      "q": [
       "Would making the counters atomic or volatile fix it?",
       "把計數器改成 atomic 或 volatile 能解決嗎？"
      ],
      "a": [
       "No. volatile only stops the compiler from keeping the value in a register; it does not change memory layout, and it may make things worse by forcing a store on every iteration. Atomics add a locked read-modify-write that still needs exclusive ownership of the same line, so the bouncing stays and each operation gets more expensive. The fix is layout: give each counter its own line with alignas(64) or std::hardware_destructive_interference_size, and some teams pad to 128 bytes because Intel's adjacent-line prefetcher pulls pairs of lines. Even better, accumulate in a local variable and publish once at the end.",
       "不行。volatile 只是讓編譯器不能把值留在暫存器，不會改變記憶體配置，反而可能因為每次迭代都強制 store 而更慢。atomic 加上 lock 的 read-modify-write 仍然需要對同一條 line 的獨佔權，彈跳還在，每次操作還更貴。解法是配置：用 alignas(64) 或 std::hardware_destructive_interference_size 讓每個計數器獨佔一條 line，有些團隊會 pad 到 128 bytes，因為 Intel 的 adjacent-line prefetcher 會成對抓兩條 line。更好的是先累加到區域變數，最後才寫回一次。"
      ],
      "key": [
       "Fix the layout (pad or align, 64 or 128 bytes) or keep the hot value thread-local; atomics and volatile do not help.",
       "修配置（pad 或 align 到 64 或 128 bytes）或讓熱資料留在 thread 本地；atomic 和 volatile 都沒用。"
      ],
      "trap": [
       "Reaching for atomics because 'it is a concurrency bug' makes the code slower and leaves the cause in place.",
       "以為「是並行 bug」就改 atomic，程式更慢，原因還在。"
      ]
     },
     {
      "q": [
       "How big is the slowdown? Estimate it.",
       "會慢多少？估一下。"
      ],
      "a": [
       "A padded counter increment runs at roughly 1 ns or less per iteration, about 1 billion per second per thread, so two threads do about 2 billion per second. In the worst case with false sharing each increment needs a line migration of about 60 ns, and the two threads effectively serialize, giving about 1 / 60 ns = 16 million increments per second in total, a roughly 100x gap. In practice measurements are usually 5-20x, because a core often retires several increments from its store buffer while it holds the line. Either way, adding the second thread makes the total throughput drop below what one thread achieves alone.",
       "pad 過的計數器每次累加約 1 ns 以內，每個 thread 每秒大約 10 億次，兩個 thread 約 20 億次。false sharing 最壞情況下每次累加都要一次約 60 ns 的 line 轉移，兩個 thread 實際上被序列化，總共大約 1 / 60 ns = 每秒 1600 萬次，差距約 100 倍。實測通常是 5-20 倍，因為核心持有 line 的期間常常可以從 store buffer 連續退休好幾次累加。不管哪個數字，加第二個 thread 都會讓總吞吐量低於單一 thread。"
      ],
      "key": [
       "Derives ~100x worst case from the transfer latency and explains why measured numbers are 5-20x.",
       "從 line 轉移延遲推出最壞約 100 倍，並解釋為什麼實測是 5-20 倍。"
      ],
      "trap": [
       "Giving '2x slower' because there are two threads shows no sense of the coherence latency scale.",
       "因為有兩個 thread 就說「慢 2 倍」，表示對一致性延遲的量級沒有概念。"
      ]
     },
     {
      "q": [
       "So should we just pad everything, or use per-CPU counters everywhere? What breaks?",
       "那是不是全部都 pad，或到處用 per-CPU counter？會壞在哪？"
      ],
      "a": [
       "Padding costs memory and cache footprint: a million 8-byte objects padded to 64 bytes go from 8 MB to 64 MB, which can push the working set out of L3 and lose more than you gained, so pad only hot, written-by-different-threads fields. Per-CPU or sharded counters make writes local but reads O(number of CPUs), and Linux's percpu_counter trades accuracy for speed with a batch threshold, so a fast read can be off by roughly batch x nr_cpus. Per-CPU data in user space breaks when a thread migrates mid-update, which is why restartable sequences (rseq) or per-thread slots are used. And if the threads truly share one counter, that is true sharing: padding does nothing, only sharding or reducing update frequency helps. Find the real cases with perf c2c, which reports HITM loads on contended lines.",
       "pad 會增加記憶體和快取佔用：一百萬個 8-byte 物件 pad 到 64 bytes，從 8 MB 變 64 MB，可能把 working set 擠出 L3，得不償失，所以只 pad 會被不同 thread 寫的熱欄位。per-CPU 或分片計數器讓寫入變本地，但讀取變成 O(CPU 數)，Linux 的 percpu_counter 用 batch 門檻拿精確度換速度，快速讀取可能誤差約 batch x nr_cpus。user space 的 per-CPU 資料在 thread 更新到一半被遷移時會出錯，所以才用 restartable sequences（rseq）或 per-thread 槽位。而如果 thread 真的共用同一個計數器，那是 true sharing，pad 沒用，只能分片或降低更新頻率。用 perf c2c 找出實際案例，它會列出競爭 line 上的 HITM load。"
      ],
      "key": [
       "Balances padding footprint, per-CPU read cost and accuracy, migration hazards, and distinguishes true from false sharing; uses perf c2c.",
       "權衡 pad 的佔用、per-CPU 的讀取成本與精確度、遷移風險，區分 true 與 false sharing，並會用 perf c2c。"
      ],
      "trap": [
       "Recommending padding everything blindly, without measuring, trades a coherence problem for a capacity problem.",
       "沒量測就建議全部 pad，只是把一致性問題換成容量問題。"
      ]
     },
     {
      "q": [
       "How would you design a new high-core-count system so this does not keep coming back?",
       "設計一個新的高核心數系統，要怎麼讓這問題不再一直回來？"
      ],
      "a": [
       "Make ownership a layout rule: each cache line has one writer, which is the single-writer principle used in designs like the LMAX disruptor; group fields by which thread writes them, not by topic. Use per-core shards with periodic aggregation for statistics, and make perf c2c part of performance testing on large machines. Be aware hardware is shifting the constants: Apple M-series uses 128-byte lines, Arm LSE far atomics can execute contended updates at the shared cache instead of bouncing lines, and CXL-coherent devices make a cross-link line transfer cost far more than an on-die one. So I would encode the line size as a build-time constant rather than a hard-coded 64.",
       "把擁有權變成配置規則：每條 cache line 只有一個寫入者，也就是 LMAX disruptor 這類設計用的 single-writer principle；欄位依「哪個 thread 寫」分組，不是依主題分組。統計資料用 per-core 分片加定期彙總，並把 perf c2c 納入大機器上的效能測試。也要知道硬體常數在變：Apple M 系列的 line 是 128 bytes，Arm LSE 的 far atomic 可以在共享快取端執行競爭更新而不是讓 line 彈跳，CXL 一致性裝置讓跨連結的 line 轉移比晶片內貴得多。所以我會把 line 大小做成編譯期常數，而不是寫死 64。"
      ],
      "key": [
       "Proposes the single-writer layout rule, per-core sharding, c2c in CI, and a portable line-size constant.",
       "提出 single-writer 配置規則、per-core 分片、把 c2c 放進測試，以及可移植的 line 大小常數。"
      ],
      "trap": [
       "Treating false sharing as a one-off bug to patch, rather than a data layout policy, guarantees it returns.",
       "把 false sharing 當一次性 bug 修，而不是資料配置政策，保證它會再回來。"
      ]
     }
    ]
   },
   {
    "id": "mem-order",
    "title": [
     "This lock-free handoff (write data, then set ready = 1; the reader spins on ready, then reads data) passed every test on x86 but fails on ARM. Why?",
     "這個 lock-free 交接（先寫 data，再設 ready = 1；讀方 spin 等 ready 再讀 data）在 x86 測試全過，到 ARM 就出錯，為什麼？"
    ],
    "why": [
     "It separates candidates who know hardware memory models and language atomics from those who think 'it works on my machine' is proof.",
     "區分懂硬體 memory model 和語言 atomic 的人，以及把「在我機器上可以跑」當證明的人。"
    ],
    "wrap": [
     "x86 TSO hides most reorderings, so a flag handoff with plain variables appears to work, but it is a data race and Arm will reorder it. Use release on the flag store and acquire on the load, which is free on x86 and STLR/LDAR on Arm; reserve seq_cst for store-load cases like Dekker, and test on real Arm hardware because x86 cannot reproduce the bug.",
     "x86 TSO 把大部分重排藏起來，所以用一般變數做 flag 交接看起來能動，但它其實是 data race，Arm 會重排它。flag 的 store 用 release、load 用 acquire，在 x86 沒成本、在 Arm 是 STLR/LDAR；seq_cst 留給 Dekker 這種 store-load 情境，而且要在真的 Arm 硬體上測，因為 x86 重現不了。"
    ],
    "layers": [
     {
      "q": [
       "This lock-free handoff (write data, then set ready = 1; the reader spins on ready, then reads data) passed every test on x86 but fails on ARM. Why?",
       "這個 lock-free 交接（先寫 data，再設 ready = 1；讀方 spin 等 ready 再讀 data）在 x86 測試全過，到 ARM 就出錯，為什麼？"
      ],
      "a": [
       "x86 is TSO: stores become visible in program order and loads are not reordered with other loads, so the only allowed reordering is a later load passing an earlier store, and this pattern happens to survive. Arm is weakly ordered: the store to ready can become visible before the store to data, and the reader's load of data can be satisfied before its load of ready, so the reader sees ready == 1 with stale data. I would also correct the premise: it only works on x86 by luck, because with plain variables this is a data race and undefined behavior in C and C++, and the compiler may reorder the stores or hoist the ready load out of the loop.",
       "x86 是 TSO：store 依程式順序變得可見，load 之間不會互相重排，唯一允許的是後面的 load 超過前面的 store，所以這個模式剛好能活。Arm 是弱序：對 ready 的 store 可能比對 data 的 store 先被看到，讀方對 data 的 load 也可能比對 ready 的 load 先完成，於是讀方看到 ready == 1 卻拿到舊 data。我也要修正前提：它在 x86 上能動只是運氣，因為用一般變數在 C 和 C++ 裡這是 data race、undefined behavior，編譯器可以重排 store，或把 ready 的 load 提到迴圈外。"
      ],
      "key": [
       "Explains TSO vs weak ordering and notes the code is already a data race at the language level.",
       "講清楚 TSO 和弱序的差別，並指出程式在語言層面本來就是 data race。"
      ],
      "trap": [
       "Saying 'ARM has a cache coherence bug' confuses coherence (per address) with ordering (across addresses).",
       "說「ARM 的快取一致性有問題」，是把一致性（單一位址）和順序（跨位址）搞混。"
      ]
     },
     {
      "q": [
       "So I'll just mark both variables volatile. Good enough?",
       "那我把兩個變數都加 volatile，這樣夠嗎？"
      ],
      "a": [
       "No. volatile stops the compiler from caching or eliding accesses, but it does not emit any hardware barrier, so on Arm the CPU can still reorder, and in C++ volatile has no inter-thread semantics at all. The correct fix is std::atomic<int> ready with a release store and an acquire load: ready.store(1, std::memory_order_release); while (!ready.load(std::memory_order_acquire)); then read data. Release guarantees earlier writes are visible before the flag, acquire guarantees later reads happen after it. On Arm64 this compiles to STLR and LDAR; on x86 it compiles to plain MOVs plus a compiler barrier, so it costs nothing there.",
       "不夠。volatile 讓編譯器不能快取或省略存取，但不會產生任何硬體 barrier，Arm 上 CPU 照樣能重排，而且在 C++ 裡 volatile 根本沒有跨 thread 的語意。正確做法是 std::atomic<int> ready，配 release store 和 acquire load：ready.store(1, std::memory_order_release); while (!ready.load(std::memory_order_acquire)); 然後才讀 data。release 保證之前的寫入在 flag 之前可見，acquire 保證之後的讀取發生在它之後。Arm64 上會編成 STLR 和 LDAR；x86 上就是一般 MOV 加 compiler barrier，完全沒成本。"
      ],
      "key": [
       "Uses release/acquire atomics, knows they map to STLR/LDAR on Arm and are free on x86.",
       "用 release/acquire atomic，知道在 Arm 對應 STLR/LDAR、在 x86 沒成本。"
      ],
      "trap": [
       "Defending volatile as a threading primitive is a classic red flag for C/C++ concurrency.",
       "把 volatile 當成 thread 同步原語，是 C/C++ 並行的經典紅旗。"
      ]
     },
     {
      "q": [
       "Why not just use seq_cst or a full fence everywhere to be safe? What does that cost?",
       "那為了保險全部用 seq_cst 或 full fence 不行嗎？代價多少？"
      ],
      "a": [
       "On x86 a seq_cst store becomes XCHG or MOV plus MFENCE, which drains the store buffer and costs roughly 30-100 cycles, versus about zero for a release store; a LOCK-prefixed RMW is around 20 cycles uncontended. On Arm a DMB ISH costs tens of cycles and more if many stores are outstanding, while LDAR and STLR are cheaper. At 10 million handoffs per second, two fences of about 50 cycles each is 10M x 100 = 1 billion cycles per second, a third of a 3 GHz core, compared with nearly nothing for acquire/release. So 'seq_cst everywhere' is correct but can cost a meaningful slice of a core on hot paths.",
       "x86 上 seq_cst store 會變成 XCHG 或 MOV 加 MFENCE，要清空 store buffer，大約 30-100 cycles，release store 則幾乎是 0；沒競爭的 LOCK RMW 大約 20 cycles。Arm 上 DMB ISH 要幾十 cycles，未完成 store 多時更貴，LDAR 和 STLR 比較便宜。每秒交接 1000 萬次、每次兩個約 50 cycles 的 fence，就是 10M x 100 = 每秒 10 億 cycles，等於 3 GHz 核心的三分之一，acquire/release 則幾乎沒成本。所以「全部 seq_cst」是正確的，但在熱路徑上可能吃掉相當比例的核心。"
      ],
      "key": [
       "Quantifies fence cost in cycles and converts it into core fraction at a realistic rate.",
       "用 cycles 量化 fence 成本，並在實際頻率下換算成核心比例。"
      ],
      "trap": [
       "Claiming barriers cost 'a few nanoseconds, negligible' without considering call rate.",
       "不考慮呼叫頻率就說 barrier「幾 ns 而已，可以忽略」。"
      ]
     },
     {
      "q": [
       "When is acquire/release not enough, and how do you even test this?",
       "什麼時候 acquire/release 不夠？這種東西要怎麼測？"
      ],
      "a": [
       "Acquire/release orders a producer-consumer chain, but it does not stop a store from being reordered after a later load to a different address, so Dekker or Peterson style mutual exclusion (each thread writes its flag then reads the other's) needs seq_cst or an explicit full fence even on x86. memory_order_consume is effectively promoted to acquire by compilers, so do not rely on it. Testing is hard because failures can be one in millions of runs and depend on timing: use ThreadSanitizer for races, litmus tests with herd7 or model checkers like CDSChecker for the algorithm, and run stress tests on real Arm hardware in CI, since x86 simply cannot exhibit most of these reorderings.",
       "acquire/release 能排序生產者-消費者鏈，但無法阻止一個 store 被重排到後面對不同位址的 load 之後，所以 Dekker 或 Peterson 這類互斥（各自先寫自己的 flag 再讀對方的）即使在 x86 也需要 seq_cst 或明確的 full fence。memory_order_consume 實際上會被編譯器升級成 acquire，不要依賴它。測試很難，因為錯誤可能百萬次才出現一次、而且跟時序有關：用 ThreadSanitizer 抓 race，用 herd7 的 litmus test 或 CDSChecker 這類 model checker 驗證演算法，並在 CI 裡用真的 Arm 硬體跑壓力測試，因為 x86 根本不會表現出大多數這類重排。"
      ],
      "key": [
       "Knows store-load ordering needs seq_cst (Dekker case) and that x86 testing cannot expose Arm bugs.",
       "知道 store-load 順序需要 seq_cst（Dekker 情境），也知道在 x86 上測不出 Arm 的 bug。"
      ],
      "trap": [
       "Believing that a passing x86 stress test proves a lock-free algorithm correct.",
       "相信 x86 壓力測試通過就能證明 lock-free 演算法正確。"
      ]
     },
     {
      "q": [
       "As an architect for code that ships on x86 servers, Arm servers and Apple laptops, what is your policy?",
       "如果你是架構師，程式要跑在 x86 伺服器、Arm 伺服器和 Apple 筆電上，你的政策是什麼？"
      ],
      "a": [
       "The industry has moved: Graviton, Ampere, Grace and Apple Silicon mean a large share of code now runs on weakly ordered CPUs, and latent x86-only assumptions surface during ports. Apple even added a hardware TSO mode just so Rosetta can run x86 binaries correctly, and Armv8.3 added LDAPR for a cheaper acquire. My policy would be: no hand-written barriers or volatile for synchronization, only language atomics or well-reviewed primitives (mutexes, channels, RCU); every lock-free structure ships with a written ordering argument and a litmus or model-check test; and Arm runners are mandatory in CI, not optional.",
       "產業已經變了：Graviton、Ampere、Grace 和 Apple Silicon 讓相當比例的程式跑在弱序 CPU 上，潛藏的 x86 假設會在移植時爆出來。Apple 甚至為了讓 Rosetta 正確執行 x86 binary 加了硬體 TSO 模式，Armv8.3 也加了 LDAPR 提供更便宜的 acquire。我的政策是：不准手寫 barrier 或用 volatile 做同步，只用語言 atomic 或審查過的原語（mutex、channel、RCU）；每個 lock-free 結構都要附上書面的順序論證和 litmus 或 model-check 測試；CI 一定要有 Arm runner，不是選配。"
      ],
      "key": [
       "Ties the Arm server shift to concrete rules: language atomics only, documented ordering, Arm in CI.",
       "把 Arm 伺服器趨勢連到具體規則：只用語言 atomic、順序要有文件、CI 要跑 Arm。"
      ],
      "trap": [
       "Proposing 'compile with x86 TSO assumptions and fix bugs as they appear' ignores how rare and costly these bugs are.",
       "提議「照 x86 TSO 寫，出 bug 再修」，忽略了這類 bug 有多罕見又多貴。"
      ]
     }
    ]
   },
   {
    "id": "spin-mutex",
    "title": [
     "Spinlock or mutex: how do you decide, and when does spinning actually win?",
     "spinlock 還是 mutex：你怎麼選？什麼時候 spin 真的比較好？"
    ],
    "why": [
     "It tests whether you can compare the cost of waiting against the cost of sleeping and know what modern locks already do for you.",
     "看你能不能比較「等待成本」和「睡眠成本」，並知道現代 lock 已經幫你做了什麼。"
    ],
    "wrap": [
     "Spin only when the expected wait is shorter than a sleep and wake, about 5 us, and the holder is running; otherwise sleep. In practice that means the default futex-based adaptive mutex in user space, queue spinlocks only in no-sleep kernel contexts with irqsave where ISRs share them, and most of the effort spent on removing contention through sharding, RCU and message passing.",
     "只有在預期等待時間短於一次睡眠喚醒（約 5 us）而且持有者正在跑時才 spin，否則就睡。實務上就是 user space 用預設的 futex adaptive mutex，queue spinlock 只用在不能睡的 kernel context，與 ISR 共用時要 irqsave，主要功夫花在用分片、RCU、訊息傳遞來消除競爭。"
    ],
    "layers": [
     {
      "q": [
       "Spinlock or mutex: how do you decide, and when does spinning actually win?",
       "spinlock 還是 mutex：你怎麼選？什麼時候 spin 真的比較好？"
      ],
      "a": [
       "A spinlock burns the CPU while waiting; a blocking mutex puts the waiter to sleep, which costs a syscall, two context switches and wake-up latency, a few microseconds in total. Spinning wins when the expected wait is shorter than that sleep-and-wake cost, which requires a short critical section and a lock holder that is actually running on another core. It loses when the holder is descheduled, when there are more runnable threads than cores, or on a single core, where spinning can never make progress.",
       "spinlock 等待時燒 CPU；會 block 的 mutex 讓等待者睡覺，要付一次 syscall、兩次 context switch 和喚醒延遲，加起來幾 us。預期等待時間比這個睡眠加喚醒成本短的時候 spin 比較好，前提是 critical section 很短、而且持有者正在另一顆核心上執行。如果持有者被排程走、runnable thread 比核心多、或只有單核，spin 就會輸，單核上 spin 永遠等不到進展。"
      ],
      "key": [
       "Frames the choice as expected wait time vs sleep/wake cost, conditional on the holder running.",
       "把選擇框定為預期等待時間對比睡眠喚醒成本，並以持有者正在執行為前提。"
      ],
      "trap": [
       "'Spinlocks are faster' as a blanket rule ignores holder preemption and oversubscription.",
       "把「spinlock 比較快」當通則，忽略持有者被搶占和超額訂閱的情況。"
      ]
     },
     {
      "q": [
       "Then why not spin in user space for every short critical section?",
       "那 user space 裡短的 critical section 為什麼不全部用 spin？"
      ],
      "a": [
       "Because in user space you cannot disable preemption: if the holder's time slice ends inside the critical section, every spinner wastes up to a full slice, milliseconds, spinning on a lock nobody is releasing. That is why the practical answer is an adaptive lock: spin briefly while the owner is running, then sleep. The Linux kernel mutex does optimistic spinning while the owner is on a CPU, glibc offers PTHREAD_MUTEX_ADAPTIVE_NP, and most modern runtime mutexes spin a little before parking. The futex design makes the uncontended path a single atomic in user space with no syscall, so a mutex is already cheap when there is no contention.",
       "因為 user space 不能關閉搶占：持有者的時間片如果在 critical section 裡用完，每個 spin 的人都要白白浪費最多一整個時間片，也就是幾 ms，去等一個沒人會放的 lock。所以實務答案是 adaptive lock：持有者在跑時短暫 spin，然後睡覺。Linux kernel mutex 在持有者在 CPU 上時會做 optimistic spinning，glibc 有 PTHREAD_MUTEX_ADAPTIVE_NP，大多數現代 runtime 的 mutex 也會先 spin 一下再 park。futex 的設計讓沒競爭時只是 user space 裡一個 atomic、不進 syscall，所以沒競爭時 mutex 本來就很便宜。"
      ],
      "key": [
       "Points out user-space spinners cannot prevent holder preemption, so adaptive spin-then-futex is the default answer.",
       "指出 user space 的 spinner 無法阻止持有者被搶占，所以預設答案是先 spin 再 futex 的 adaptive lock。"
      ],
      "trap": [
       "Assuming a mutex always makes a syscall, when futex keeps the uncontended path entirely in user space.",
       "以為 mutex 每次都要 syscall，其實 futex 讓沒競爭的路徑完全在 user space。"
      ]
     },
     {
      "q": [
       "Put numbers on the break-even point.",
       "把損益平衡點用數字講出來。"
      ],
      "a": [
       "An uncontended futex lock and unlock is two atomics, roughly 20-40 ns. A contended handoff through the kernel, futex_wait, context switch and futex_wake, typically costs 2-10 us end to end, call it 5 us. If the critical section is 200 ns, a spinner waits about 100-200 ns on average, so spinning is about 25x cheaper than sleeping. If the critical section is 50 us, each spinner burns 50 us of a core while sleeping would cost 5 us, so the mutex wins by 10x in CPU. The break-even sits around a few microseconds of hold time, which is exactly where adaptive locks set their spin budget.",
       "沒競爭的 futex lock 加 unlock 是兩個 atomic，大約 20-40 ns。有競爭時經過 kernel 交接，也就是 futex_wait、context switch、futex_wake，端到端通常 2-10 us，取 5 us。如果 critical section 是 200 ns，spinner 平均等 100-200 ns，spin 比睡覺便宜約 25 倍。如果 critical section 是 50 us，每個 spinner 燒掉一顆核心 50 us，睡覺只要 5 us，mutex 在 CPU 上贏 10 倍。損益平衡點大約在持有時間幾 us，這正是 adaptive lock 設定 spin 預算的地方。"
      ],
      "key": [
       "Places the break-even at a few microseconds of hold time from ~5 us sleep/wake cost.",
       "從約 5 us 的睡眠喚醒成本，推出損益平衡在持有時間幾 us。"
      ],
      "trap": [
       "Comparing against an uncontended mutex cost and concluding mutexes are always cheaper.",
       "拿沒競爭的 mutex 成本來比，結論說 mutex 永遠比較便宜。"
      ]
     },
     {
      "q": [
       "What goes wrong with spinlocks under heavy contention, with priorities, in VMs, or with interrupts?",
       "spinlock 在高競爭、有優先權、在 VM 裡或碰到中斷時會出什麼問題？"
      ],
      "a": [
       "A naive test-and-set lock has every waiter hammering the same cache line, so handoff time grows with waiter count; test-and-test-and-set, ticket locks and queue locks like MCS or Linux's qspinlock, where each waiter spins on its own line, fix that, and ticket locks also add fairness. With strict priorities, a high-priority thread spinning on the same core as a low-priority holder can livelock forever. In VMs, lock-holder preemption means a vCPU is descheduled while holding the lock, so other vCPUs spin uselessly; hardware PAUSE-loop exiting and paravirtual spinlocks mitigate it. In the kernel, a spinlock also taken in an ISR must use spin_lock_irqsave, or an interrupt on the holding CPU deadlocks against itself.",
       "單純的 test-and-set lock 讓所有等待者猛打同一條 cache line，交接時間隨等待者數量增加；test-and-test-and-set、ticket lock，以及 MCS 或 Linux qspinlock 這類每個等待者 spin 在自己 line 上的 queue lock 能解決，ticket lock 還順便提供公平性。在嚴格優先權下，高優先權 thread 和低優先權持有者在同一顆核心上 spin，可能永遠 livelock。在 VM 裡會有 lock-holder preemption：持有 lock 的 vCPU 被排程走，其他 vCPU 白白 spin；硬體 PAUSE-loop exiting 和 paravirtual spinlock 可以緩解。在 kernel 裡，如果 ISR 也會拿同一個 spinlock，就必須用 spin_lock_irqsave，否則持有者那顆 CPU 來中斷就會自己跟自己 deadlock。"
      ],
      "key": [
       "Covers cache-line contention and queue locks, priority livelock, lock-holder preemption in VMs, and irqsave.",
       "涵蓋 cache line 競爭與 queue lock、優先權 livelock、VM 的 lock-holder preemption 以及 irqsave。"
      ],
      "trap": [
       "Only discussing CPU waste and missing that spinlocks can deadlock or livelock outright.",
       "只講 CPU 浪費，沒提到 spinlock 會直接 deadlock 或 livelock。"
      ]
     },
     {
      "q": [
       "As the architect of a new high-throughput service, what is your locking strategy?",
       "如果你是新高吞吐服務的架構師，你的 lock 策略是什麼？"
      ],
      "a": [
       "Default to the platform mutex, which is already futex-based and adaptive; use raw spinlocks only where sleeping is impossible, such as kernel or interrupt context. Spend effort on avoiding contention rather than tuning the lock: shard state per core, use RCU or seqlocks for read-mostly data, and pass messages through lock-free queues between owner threads. Measure before changing anything with perf lock, lock_stat, or off-CPU profiling. The direction of the industry is the same: futex_waitv and NUMA-aware futex work in Linux, restartable sequences for per-CPU fast paths, and runtimes like Go and Tokio that park lightweight tasks instead of OS threads.",
       "預設用平台的 mutex，它本來就是 futex 加 adaptive；只有在不能睡的地方才用原始 spinlock，例如 kernel 或中斷 context。功夫要花在避免競爭而不是調 lock：狀態依核心分片、讀多寫少用 RCU 或 seqlock、擁有者 thread 之間用 lock-free queue 傳訊息。改之前先量，用 perf lock、lock_stat 或 off-CPU profiling。產業方向也一致：Linux 的 futex_waitv 和 NUMA-aware futex、用 restartable sequences 做 per-CPU 快速路徑，以及 Go、Tokio 這類 park 輕量 task 而不是 OS thread 的 runtime。"
      ],
      "key": [
       "Defaults to adaptive mutex, reserves spinlocks for no-sleep contexts, and focuses on eliminating contention, with measurement first.",
       "預設 adaptive mutex，spinlock 只留給不能睡的 context，重點放在消除競爭，而且先量測。"
      ],
      "trap": [
       "Hand-rolling a custom spinlock for speed without profiling usually loses to the library mutex.",
       "沒 profiling 就為了速度自己寫 spinlock，通常會輸給函式庫的 mutex。"
      ]
     }
    ]
   },
   {
    "id": "prio-inversion",
    "title": [
     "What is priority inversion, and what actually happened on Mars Pathfinder?",
     "什麼是 priority inversion？Mars Pathfinder 實際上發生了什麼事？"
    ],
    "why": [
     "It checks whether you understand that real-time correctness depends on bounding blocking time, not just on assigning priorities.",
     "看你懂不懂即時系統的正確性取決於能否限制 blocking 時間，而不只是分配優先權。"
    ],
    "wrap": [
     "Priority inversion is unbounded blocking: a medium task preempts the low-priority lock holder the high task is waiting for, which is what reset Pathfinder until inheritance was turned on. Inheritance boosts on contention, ceiling boosts on acquire and bounds blocking to one section; budget it as C plus B in response-time analysis, use real mutexes not semaphores, trace on deadline misses, and design to avoid sharing locks across priorities.",
     "priority inversion 是無上限 blocking：中優先權 task 搶占了高優先權 task 在等的低優先權 lock 持有者，這就是 Pathfinder 一直重置、直到打開 inheritance 的原因。inheritance 在競爭時提升，ceiling 在取得時提升並把 blocking 限制在一段；在 response time 分析裡以 C 加 B 預算它，用真正的 mutex 而不是 semaphore，deadline miss 時抓 trace，設計上避免跨優先權共用 lock。"
    ],
    "layers": [
     {
      "q": [
       "What is priority inversion, and what actually happened on Mars Pathfinder?",
       "什麼是 priority inversion？Mars Pathfinder 實際上發生了什麼事？"
      ],
      "a": [
       "Priority inversion is when a high-priority task waits on a resource held by a low-priority task, and a medium-priority task that needs nothing preempts the low one, so the high task is effectively blocked by unrelated medium work for an unbounded time. On Pathfinder in 1997, a high-priority information bus task waited on a mutex held by a low-priority meteorological data task, while medium-priority communications tasks ran. The bus task missed its deadline, a watchdog detected it and reset the whole system, repeatedly. The VxWorks mutex had been created with priority inheritance off; engineers reproduced it on the ground and uploaded a change that enabled it.",
       "priority inversion 是高優先權 task 在等一個被低優先權 task 持有的資源，而一個什麼資源都不需要的中優先權 task 把低優先權 task 搶占掉，結果高優先權 task 實際上被無關的中優先權工作擋住，時間沒有上限。1997 年 Pathfinder 上，一個高優先權的 information bus task 在等低優先權氣象資料 task 持有的 mutex，同時中優先權的通訊 task 一直在跑。bus task 錯過 deadline，watchdog 偵測到後重置整個系統，而且反覆發生。那個 VxWorks mutex 建立時沒開 priority inheritance；工程師在地面重現問題後上傳修改把它打開。"
      ],
      "key": [
       "Defines inversion as unbounded blocking via a medium task and tells the Pathfinder story accurately, including the watchdog resets and the fix.",
       "把 inversion 定義為因中優先權 task 造成的無上限 blocking，並正確描述 Pathfinder：watchdog 重置和修正方式。"
      ],
      "trap": [
       "Describing it as simply 'low priority holds a lock the high one needs' misses that the medium task is what makes it unbounded.",
       "只說「低優先權拿著高優先權要的 lock」，漏掉了是中優先權 task 讓它變成無上限。"
      ]
     },
     {
      "q": [
       "Why not just raise the low-priority task's priority permanently?",
       "那為什麼不乾脆永久提高低優先權 task 的優先權？"
      ],
      "a": [
       "That breaks the schedule you designed, for example a rate-monotonic assignment, and makes that task delay everything below it all the time, not only while it holds the lock. The two standard protocols raise priority only when needed. Priority inheritance boosts the holder to the highest priority of any task waiting on that lock, only while it is held. Priority ceiling, in its immediate form, raises any task that takes the lock to a precomputed ceiling, the highest priority of any task that ever uses it, as soon as it locks; this prevents deadlock among those locks and limits a task to being blocked by at most one lower-priority critical section.",
       "這會破壞你設計的排程，例如 rate-monotonic 的優先權分配，而且讓那個 task 一直延遲比它低的所有工作，不只在持有 lock 的時候。兩種標準協定都只在需要時才提高優先權。priority inheritance 只在持有期間，把持有者提高到所有等待這個 lock 的 task 中最高的優先權。priority ceiling（immediate 形式）則是任何 task 一拿到 lock 就提高到預先算好的 ceiling，也就是所有會用到這個 lock 的 task 中最高的優先權；這可以防止這些 lock 之間的 deadlock，並讓一個 task 最多只會被一段低優先權 critical section 擋住。"
      ],
      "key": [
       "Distinguishes inheritance (boost on contention) from ceiling (boost on acquire, bounds blocking to one section, prevents deadlock).",
       "區分 inheritance（有競爭才提升）和 ceiling（一拿到就提升，blocking 限制為一段、防 deadlock）。"
      ],
      "trap": [
       "Proposing static priority changes shows no understanding of schedulability analysis.",
       "提議靜態改優先權，表示不懂可排程性分析。"
      ]
     },
     {
      "q": [
       "Show me with numbers why inheritance matters for a deadline.",
       "用數字說明為什麼 inheritance 對 deadline 很重要。"
      ],
      "a": [
       "Take a high task with 1 ms of execution and a 10 ms deadline, a low task whose critical section is 200 us, and a medium task that can run a 50 ms burst. With inheritance, the worst-case blocking is the 200 us critical section, so response time is about 1 + 0.2 = 1.2 ms, well inside 10 ms. Without it, the medium burst slots in while the low task is preempted, so response time can be 1 + 0.2 + 50 = 51.2 ms, a deadline miss by 5x, which is exactly the kind of overrun a watchdog turns into a reset. With plain inheritance and several locks, blocking can chain to the sum of several critical sections; under the ceiling protocol it is bounded by the single longest one.",
       "假設高優先權 task 執行 1 ms、deadline 10 ms，低優先權 task 的 critical section 是 200 us，中優先權 task 可能跑 50 ms 的 burst。有 inheritance 時最壞 blocking 就是 200 us 的 critical section，response time 約 1 + 0.2 = 1.2 ms，遠在 10 ms 內。沒有的話，中優先權 burst 會在低優先權被搶占時插進來，response time 可能是 1 + 0.2 + 50 = 51.2 ms，超過 deadline 5 倍，正是 watchdog 會變成重置的那種超時。單純 inheritance 遇到多個 lock 時，blocking 可能串成好幾段 critical section 的總和；ceiling 協定下則以最長的那一段為上限。"
      ],
      "key": [
       "Uses response time = C + B to show bounded vs unbounded blocking, and contrasts chained blocking with ceiling's single-section bound.",
       "用 response time = C + B 顯示有界與無界 blocking 的差別，並比較 chained blocking 和 ceiling 的單段上限。"
      ],
      "trap": [
       "Giving no deadline arithmetic and just saying 'it would be late'.",
       "沒有 deadline 算式，只說「會遲到」。"
      ]
     },
     {
      "q": [
       "What are the costs and pitfalls of these protocols, and how do you detect inversion in a real system?",
       "這些協定有什麼成本和陷阱？實際系統裡怎麼偵測 inversion？"
      ],
      "a": [
       "Inheritance adds work on every contended lock to propagate boosts through chains, does not prevent deadlock, and still allows chained blocking. Ceiling needs a static map of which tasks use which lock, and it boosts even without contention, so it can delay medium tasks unnecessarily. A classic pitfall in FreeRTOS is using a binary semaphore as a lock: mutexes have inheritance, semaphores do not. On Linux, you need PTHREAD_PRIO_INHERIT explicitly, and PREEMPT_RT turns most kernel spinlocks into rt_mutexes with inheritance. To detect it, trace the scheduler, with ftrace sched_switch or a tool like Tracealyzer, and look for a high-priority task in the blocked state on a lock while a medium task runs, and alarm on deadline misses with a trace snapshot rather than just resetting.",
       "inheritance 在每個有競爭的 lock 上都要沿著鏈傳遞提升，有額外成本，不能防 deadlock，也還是會 chained blocking。ceiling 需要靜態知道哪些 task 用哪個 lock，而且沒競爭也會提升，可能不必要地延遲中優先權 task。FreeRTOS 的經典陷阱是拿 binary semaphore 當 lock：mutex 有 inheritance，semaphore 沒有。Linux 上要明確設 PTHREAD_PRIO_INHERIT，PREEMPT_RT 則把大部分 kernel spinlock 變成有 inheritance 的 rt_mutex。偵測方面，用 ftrace sched_switch 或 Tracealyzer 這類工具追排程，找出高優先權 task 卡在 lock 上、而中優先權 task 在跑的區段，並在 deadline miss 時觸發告警加 trace 快照，而不只是重置。"
      ],
      "key": [
       "Knows the semaphore-vs-mutex pitfall, explicit PI attributes, and trace-based detection triggered on deadline misses.",
       "知道 semaphore 和 mutex 的陷阱、要明確設定 PI 屬性，以及在 deadline miss 時觸發的 trace 偵測。"
      ],
      "trap": [
       "Saying 'just enable inheritance and you are done' ignores deadlock, chaining and the semaphore trap.",
       "說「打開 inheritance 就好」，忽略了 deadlock、chaining 和 semaphore 陷阱。"
      ]
     },
     {
      "q": [
       "How does this change on multicore and modern Linux, and how would you architect a new real-time system?",
       "在多核心和現代 Linux 上這件事有什麼變化？你會怎麼設計新的即時系統？"
      ],
      "a": [
       "Multicore makes it harder: a waiter on one core may be blocked by a holder on another core that is preempted locally, so uniprocessor protocols are not enough, and multiprocessor variants such as MPCP or MrsP, or simply partitioning tasks so shared locks stay on one core, are used. On Linux, PREEMPT_RT was merged into mainline in 6.12, and proxy execution is being developed so a blocked high-priority task can lend its scheduling context to the lock holder. As an architect I would minimise locks shared across priority levels, prefer message queues owned by one task, mandate a mutex type with inheritance or ceiling through a code rule, analyse worst-case blocking as part of the schedulability review, and keep a deadline watchdog that captures a trace before it resets.",
       "多核心更難：一顆核心上的等待者，可能被另一顆核心上被本地搶占的持有者擋住，單核協定不夠用，所以會用 MPCP、MrsP 這類多處理器協定，或乾脆分割 task，讓共用 lock 留在同一顆核心。Linux 方面，PREEMPT_RT 在 6.12 併入主線，proxy execution 也在開發中，讓被擋住的高優先權 task 把排程 context 借給 lock 持有者。作為架構師，我會盡量減少跨優先權層級共用的 lock，偏好由單一 task 擁有的 message queue，用程式規範強制使用有 inheritance 或 ceiling 的 mutex 型別，把最壞 blocking 分析納入可排程性審查，並保留在重置前會先擷取 trace 的 deadline watchdog。"
      ],
      "key": [
       "Mentions multiprocessor protocols, PREEMPT_RT in mainline and proxy execution, and designs to avoid cross-priority sharing.",
       "提到多處理器協定、PREEMPT_RT 進主線和 proxy execution，並以避免跨優先權共享為設計原則。"
      ],
      "trap": [
       "Assuming uniprocessor inheritance automatically carries over to multicore scheduling.",
       "以為單核的 inheritance 會自動適用到多核排程。"
      ]
     }
    ]
   },
   {
    "id": "io-uring",
    "title": [
     "We need millions of 4K random reads per second from NVMe. Would you use epoll, io_uring, or SPDK?",
     "我們需要每秒從 NVMe 做數百萬次 4K 隨機讀取。你會用 epoll、io_uring 還是 SPDK？"
    ],
    "why": [
     "It checks whether you understand where per-I/O CPU cost comes from once the device is faster than the software stack.",
     "看你懂不懂當裝置比軟體堆疊還快時，每次 I/O 的 CPU 成本從哪裡來。"
    ],
    "wrap": [
     "At a million IOPS per core you have about 1 us per I/O, so syscalls and the block layer become the bottleneck. epoll does not apply to files; io_uring batches submissions through shared rings and reaches millions of IOPS per core; SPDK bypasses the kernel for roughly 10M at the cost of dedicated cores and lost tooling. Use io_uring with restrictions in multi-tenant hosts, given its attack surface, and SPDK only on boxes you fully own.",
     "每核 100 萬 IOPS 等於每次 I/O 只有約 1 us，syscall 和 block layer 就成了瓶頸。epoll 不適用於檔案；io_uring 透過共享 ring 批次送出，可達每核數百萬 IOPS；SPDK 繞過 kernel 到約千萬，代價是專用核心和失去工具鏈。考量攻擊面，多租戶主機用加限制的 io_uring，SPDK 只用在完全自有的機器上。"
    ],
    "layers": [
     {
      "q": [
       "We need millions of 4K random reads per second from NVMe. Would you use epoll, io_uring, or SPDK?",
       "我們需要每秒從 NVMe 做數百萬次 4K 隨機讀取。你會用 epoll、io_uring 還是 SPDK？"
      ],
      "a": [
       "A single PCIe Gen4 NVMe drive does around 1 million 4K random reads per second and Gen5 drives go well beyond that, so the bottleneck moves to the CPU cost per I/O. I would start with io_uring: submission and completion queues are rings shared between user space and the kernel, so one io_uring_enter can submit and reap dozens of I/Os, and with registered files and buffers and polled completion the per-I/O overhead drops sharply. SPDK goes further by unbinding the drive from the kernel and driving it from a user-space polling driver, which is the fastest option but gives up a lot. epoll is not really a candidate for this, which I can explain.",
       "一顆 PCIe Gen4 NVMe 大約每秒 100 萬次 4K 隨機讀取，Gen5 遠超過這個數字，所以瓶頸轉移到每次 I/O 的 CPU 成本。我會從 io_uring 開始：submission 和 completion queue 是 user space 和 kernel 共享的 ring，一次 io_uring_enter 就能送出並收割幾十個 I/O，再加上 registered file、registered buffer 和 polled completion，每次 I/O 的開銷大幅下降。SPDK 更進一步，把硬碟從 kernel 解綁，用 user space 的 polling driver 直接驅動，是最快的選項但放棄很多東西。epoll 其實不在候選名單上，理由我可以說明。"
      ],
      "key": [
       "Recognises the device out-runs the syscall path and picks io_uring first, SPDK as the extreme.",
       "看出裝置比 syscall 路徑還快，先選 io_uring，SPDK 當極端選項。"
      ],
      "trap": [
       "Picking the fastest-sounding option (SPDK) without discussing what it costs operationally.",
       "直接選聽起來最快的 SPDK，沒討論它的維運代價。"
      ]
     },
     {
      "q": [
       "Why not epoll? It handles a million connections fine.",
       "為什麼不用 epoll？它處理百萬連線都沒問題啊。"
      ],
      "a": [
       "epoll is readiness notification, which suits sockets, but regular files are always reported as ready, so epoll tells you nothing and the read still blocks on a page-cache miss. Even for sockets, epoll costs one syscall to wait plus one read or write syscall per operation after readiness. io_uring is completion-based, like Windows IOCP: you hand the kernel the operation and the buffer, and it tells you when the data is there, for files and sockets alike. Before io_uring the file answer on Linux was libaio, which only worked asynchronously with O_DIRECT and could still block in submission.",
       "epoll 是 readiness 通知，適合 socket，但一般檔案永遠被回報為 ready，所以 epoll 什麼都沒告訴你，read 遇到 page cache miss 照樣 block。即使是 socket，epoll 也要一次 syscall 等待，ready 之後每個操作再一次 read 或 write syscall。io_uring 是 completion-based，跟 Windows 的 IOCP 類似：你把操作和 buffer 交給 kernel，資料到了它再通知你，檔案和 socket 都一樣。在 io_uring 之前，Linux 上檔案的答案是 libaio，只有搭配 O_DIRECT 才是真的非同步，而且 submission 時還是可能 block。"
      ],
      "key": [
       "Corrects the premise: readiness does not apply to files; completion-based I/O does.",
       "修正前提：readiness 模型不適用檔案，completion-based I/O 才適用。"
      ],
      "trap": [
       "Assuming epoll's socket scalability transfers to disk I/O.",
       "以為 epoll 在 socket 上的擴展性可以套用到磁碟 I/O。"
      ]
     },
     {
      "q": [
       "Estimate the per-I/O CPU budget and how each approach fits.",
       "估算每次 I/O 的 CPU 預算，看各方案能不能塞得進去。"
      ],
      "a": [
       "To do 1 million IOPS on one core, you have 1 us of CPU per I/O, about 3,000 cycles at 3 GHz, for everything. A plain pread costs a syscall entry and exit, roughly 0.1-0.5 us depending on mitigations, plus filesystem and block-layer work, so a synchronous thread-per-I/O design lands around 300-400K IOPS per core and needs many threads. With io_uring submitting 32 I/Os per enter, the syscall cost amortises to about 10-15 ns each, and with registered buffers and polled completion kernel developers have shown several million IOPS per core. SPDK removes the kernel entirely and published benchmarks reach on the order of 10 million IOPS per core, at the price of a core spinning at 100% even when idle.",
       "要單核做到每秒 100 萬 IOPS，每次 I/O 只有 1 us 的 CPU，3 GHz 下約 3,000 cycles，全部包含在內。普通 pread 要一次 syscall 進出，依 mitigation 大約 0.1-0.5 us，再加上檔案系統和 block layer 的工作，所以同步、一個 I/O 一個 thread 的設計大約每核 30-40 萬 IOPS，需要很多 thread。io_uring 每次 enter 送 32 個 I/O，syscall 成本攤到每個約 10-15 ns，加上 registered buffer 和 polled completion，kernel 開發者已經展示過每核數百萬 IOPS。SPDK 完全繞過 kernel，公開 benchmark 大約每核千萬 IOPS 等級，代價是一顆核心即使沒事也 100% 在 spin。"
      ],
      "key": [
       "Converts the IOPS target into a cycles-per-I/O budget and shows batching amortises the syscall cost.",
       "把 IOPS 目標換算成每次 I/O 的 cycle 預算，並說明 batching 如何攤平 syscall 成本。"
      ],
      "trap": [
       "Quoting a vendor IOPS number without a CPU-per-I/O budget gives no basis for a design choice.",
       "只引用廠商 IOPS 數字、沒有每次 I/O 的 CPU 預算，無法支撐設計決策。"
      ]
     },
     {
      "q": [
       "What do you give up with SPDK, and what are the security concerns with io_uring?",
       "SPDK 會犧牲什麼？io_uring 的安全疑慮是什麼？"
      ],
      "a": [
       "SPDK takes the device away from the kernel through vfio, so there is no filesystem, no page cache, no standard tools like iostat, it needs huge pages and dedicated polling cores, and you must build your own isolation, recovery and multi-tenant sharing. io_uring's issue is attack surface: it is a large, fast-moving kernel subsystem with a long CVE history; Google reported that about 60% of kernel exploits submitted to its bug bounty in 2022 targeted io_uring and disabled it on ChromeOS, Android apps and production servers, and Docker's default seccomp profile blocks it. Since Linux 6.6 there is a kernel.io_uring_disabled sysctl. It also weakens syscall-based observability and filtering, because operations inside the ring are not individual syscalls that seccomp or strace can see; SQPOLL additionally burns a kernel thread polling.",
       "SPDK 透過 vfio 把裝置從 kernel 拿走，所以沒有檔案系統、沒有 page cache、沒有 iostat 這類標準工具，需要 huge page 和專用的 polling 核心，隔離、復原和多租戶共享都要自己做。io_uring 的問題是攻擊面：它是一個龐大、變動快的 kernel 子系統，CVE 紀錄很長；Google 說 2022 年提交到其漏洞獎勵計畫的 kernel exploit 約 60% 針對 io_uring，並在 ChromeOS、Android app 和正式環境伺服器上停用它，Docker 預設的 seccomp profile 也擋掉它。Linux 6.6 起有 kernel.io_uring_disabled sysctl。它也削弱以 syscall 為基礎的觀測和過濾，因為 ring 裡的操作不是 seccomp 或 strace 看得到的個別 syscall；SQPOLL 還會多燒一個 kernel thread 在 polling。"
      ],
      "key": [
       "Lists SPDK's operational losses and io_uring's attack surface, seccomp blind spot and the disable knobs.",
       "列出 SPDK 的維運損失，以及 io_uring 的攻擊面、seccomp 盲點和停用開關。"
      ],
      "trap": [
       "Treating io_uring as purely a performance feature with no security trade-off.",
       "把 io_uring 當成純效能功能，沒有任何安全取捨。"
      ]
     },
     {
      "q": [
       "Where is this going, and what would you choose for a multi-tenant cloud storage node versus a dedicated appliance?",
       "這個領域往哪走？多租戶雲端儲存節點和專用儲存設備，你各會怎麼選？"
      ],
      "a": [
       "io_uring keeps absorbing more: NVMe passthrough via uring_cmd, zero-copy receive for networking, and ublk for user-space block devices, so the gap to full bypass keeps narrowing while keeping the kernel's tooling. On a multi-tenant node I would use io_uring in the storage daemon only, with batching, registered files and buffers, IORING_REGISTER_RESTRICTIONS to limit allowed ops, and keep it blocked for tenant workloads via seccomp. On a dedicated appliance where we own every core and need several million IOPS per core, SPDK is justified, with the device and polling cores fully dedicated. Either way I would decide from a measured cycles-per-I/O budget, not from peak benchmark numbers.",
       "io_uring 持續吸收更多功能：透過 uring_cmd 做 NVMe passthrough、網路 zero-copy receive、用 ublk 做 user space block device，所以和完全 bypass 的差距一直縮小，同時保留 kernel 的工具鏈。多租戶節點上，我只在儲存 daemon 裡用 io_uring，搭配 batching、registered file 和 buffer，用 IORING_REGISTER_RESTRICTIONS 限制可用操作，並用 seccomp 對租戶工作負載封鎖它。專用設備上我們擁有所有核心、需要每核數百萬 IOPS，SPDK 就值得，裝置和 polling 核心全部專用。不論哪種，我都會依量測出的每次 I/O cycle 預算決定，而不是看峰值 benchmark。"
      ],
      "key": [
       "Chooses by deployment context: io_uring with restrictions for multi-tenant, SPDK for owned appliances.",
       "依部署情境選擇：多租戶用加限制的 io_uring，自有設備用 SPDK。"
      ],
      "trap": [
       "One answer for every environment ignores that security and operability constraints differ.",
       "所有環境同一個答案，忽略了安全和維運限制的差異。"
      ]
     }
    ]
   },
   {
    "id": "tail-latency",
    "title": [
     "Our service has a p50 of 2 ms but a p99 of 80 ms. Where would you look, and why should we care?",
     "我們服務的 p50 是 2 ms，p99 卻是 80 ms。你會從哪裡查？為什麼要在意？"
    ],
    "why": [
     "It tests whether you understand that tails come from rare system events and get amplified by fan-out, rather than being averages gone wrong.",
     "看你懂不懂尾端延遲來自罕見的系統事件、會被 fan-out 放大，而不是平均值算錯。"
    ],
    "wrap": [
     "A 40x gap between p50 and p99 comes from rare events: GC, throttling, queueing bursts, neighbours, C-states, retransmits. Fan-out makes it matter: with 100 backends, 63% of user requests hit someone's p99, so backends need p99.99. Keep utilisation headroom, fix throttling and GC, hedge carefully with a budget, propagate deadlines, and measure with open-loop tools to avoid coordinated omission.",
     "p50 和 p99 差 40 倍來自罕見事件：GC、throttling、排隊爆量、鄰居、C-state、重傳。fan-out 讓它變重要：100 個後端時 63% 的使用者請求會碰到某個 p99，所以後端要做到 p99.99。保留使用率餘裕，修好 throttling 和 GC，有預算地謹慎 hedge，傳遞 deadline，並用 open-loop 工具量測以避免 coordinated omission。"
    ],
    "layers": [
     {
      "q": [
       "Our service has a p50 of 2 ms but a p99 of 80 ms. Where would you look, and why should we care?",
       "我們服務的 p50 是 2 ms，p99 卻是 80 ms。你會從哪裡查？為什麼要在意？"
      ],
      "a": [
       "A 40x gap means the tail is driven by occasional events, not by the normal code path. My checklist: garbage collection pauses; queueing bursts when arrivals cluster; lock contention; background work like compaction or log rotation; cgroup CPU quota throttling, which with the default 100 ms CFS period can freeze a container for tens of milliseconds, a classic cause of exactly this 80 ms shape; noisy neighbours on shared cores, caches or disks; deep C-states and frequency ramps; page faults or swap; and TCP retransmits, where the minimum retransmission timeout is about 200 ms. I would correlate slow requests with those events using tracing and off-CPU profiling rather than guess.",
       "差 40 倍表示尾端是由偶發事件決定，不是正常程式路徑。我的清單：GC 停頓；請求集中抵達造成的排隊爆量；lock 競爭；compaction 或 log rotation 這類背景工作；cgroup CPU quota throttling，預設 100 ms 的 CFS 週期可以讓容器凍結幾十 ms，正是這種 80 ms 形狀的經典原因；共用核心、快取或磁碟的 noisy neighbor；深層 C-state 和頻率爬升；page fault 或 swap；還有 TCP 重傳，最小重傳逾時約 200 ms。我會用 tracing 和 off-CPU profiling 把慢請求和這些事件對起來，而不是用猜的。"
      ],
      "key": [
       "Lists concrete tail sources including cgroup throttling and retransmits, and proposes correlating slow requests with events.",
       "列出具體尾端來源，包含 cgroup throttling 和重傳，並提議把慢請求和事件對照。"
      ],
      "trap": [
       "Optimising the average code path (the 2 ms) when the problem lives in rare events.",
       "去優化平均路徑（那 2 ms），但問題其實出在罕見事件。"
      ]
     },
     {
      "q": [
       "But p99 is only 1% of requests. Isn't it fine to ignore it?",
       "可是 p99 只有 1% 的請求，忽略它不行嗎？"
      ],
      "a": [
       "Only if every user request touches exactly one backend call, which is rarely true. If a page fans out to 100 backends and waits for all of them, the chance none of them hits its p99 is 0.99^100, about 0.366, so roughly 63% of user requests experience at least one 80 ms backend. The backend p99 becomes the user's median. Users also make many requests per session, so nearly every user sees the tail regularly.",
       "只有在每個使用者請求只打一個後端時才可以，而這很少成立。如果一個頁面 fan-out 到 100 個後端並等全部回來，全部都沒碰到 p99 的機率是 0.99^100，約 0.366，所以大約 63% 的使用者請求至少會遇到一個 80 ms 的後端。後端的 p99 變成了使用者的中位數。使用者一個 session 又會發很多請求，幾乎每個人都會經常碰到尾端。"
      ],
      "key": [
       "Uses 1 - 0.99^100 = 63% to show fan-out turns a backend p99 into the user-facing median.",
       "用 1 - 0.99^100 = 63% 說明 fan-out 會把後端 p99 變成使用者看到的中位數。"
      ],
      "trap": [
       "Agreeing that 1% can be ignored shows no awareness of fan-out amplification.",
       "同意 1% 可以忽略，表示不知道 fan-out 放大效應。"
      ]
     },
     {
      "q": [
       "So what backend percentile do we need, and how much does load contribute? Give me the math.",
       "那後端要做到哪個百分位？負載又貢獻多少？算給我看。"
      ],
      "a": [
       "For the user request at fan-out 100 to meet p99, each backend needs p such that p^100 = 0.99, so p = 0.99^(1/100), about 0.9999: the backend must hit its latency target at p99.99. Queueing alone also inflates tails fast: in an M/M/1 model with 1 ms service time, mean response is S / (1 - rho), and the p99 response is about ln(100) = 4.6 times the mean. At 80% utilisation the mean is 5 ms and p99 about 23 ms; at 90% the mean is 10 ms and p99 about 46 ms. So pushing utilisation from 80% to 90% roughly doubles the tail before any GC or throttling is added.",
       "要讓 fan-out 100 的使用者請求達到 p99，每個後端需要 p 滿足 p^100 = 0.99，所以 p = 0.99^(1/100)，約 0.9999：後端要在 p99.99 達到延遲目標。光是排隊也會讓尾端快速膨脹：M/M/1 模型、服務時間 1 ms，平均回應時間是 S / (1 - rho)，p99 回應時間約是平均的 ln(100) = 4.6 倍。使用率 80% 時平均 5 ms、p99 約 23 ms；90% 時平均 10 ms、p99 約 46 ms。所以使用率從 80% 推到 90%，在還沒算 GC 或 throttling 之前尾端就大約翻倍。"
      ],
      "key": [
       "Derives the p99.99 backend requirement and uses M/M/1 to show how utilisation inflates p99.",
       "推導出後端要 p99.99，並用 M/M/1 說明使用率如何膨脹 p99。"
      ],
      "trap": [
       "Assuming latency grows linearly with load misses the 1 / (1 - rho) blow-up near saturation.",
       "以為延遲隨負載線性成長，忽略了接近飽和時 1 / (1 - rho) 的爆增。"
      ]
     },
     {
      "q": [
       "Can hedged requests fix it? What are the risks?",
       "hedged request 能解決嗎？有什麼風險？"
      ],
      "a": [
       "Hedging sends a second copy of a request to another replica if the first has not answered by about the p95 latency, and takes whichever returns first; it costs only around 5% extra load. Dean and Barroso's 'The Tail at Scale' reported a Bigtable benchmark where hedging after 10 ms cut p99.9 from about 1,800 ms to 74 ms with roughly 2% more requests. The risks: it only helps if slowness is independent across replicas, it does nothing for requests that are slow everywhere, non-idempotent operations cannot be hedged safely, and under overload hedges add load exactly when the system can least afford it, so you need cancellation, a hedge budget and a cap. It also hides root causes like throttling, which you should still fix.",
       "hedging 是第一個請求在約 p95 延遲還沒回應時，送第二份到另一個 replica，取先回來的那個；只多大約 5% 的負載。Dean 和 Barroso 的〈The Tail at Scale〉報告一個 Bigtable benchmark，10 ms 後 hedge，讓 p99.9 從約 1,800 ms 降到 74 ms，只多約 2% 的請求。風險是：只有在各 replica 的慢是互相獨立時才有用，對到處都慢的請求沒幫助；非冪等操作不能安全地 hedge；系統過載時 hedge 正好在最承受不起的時候加負載，所以需要取消機制、hedge 預算和上限。它也會掩蓋 throttling 這類根本原因，那些還是要修。"
      ],
      "key": [
       "Explains hedging at ~p95 delay for ~5% load, cites the Tail at Scale result, and names overload, idempotency and correlation limits.",
       "說明在約 p95 延遲時 hedge、多約 5% 負載，引用 Tail at Scale 結果，並指出過載、冪等性和相關性限制。"
      ],
      "trap": [
       "Proposing 'just retry with a short timeout' without a budget creates retry storms under load.",
       "提議「短 timeout 重試就好」而沒有預算，負載高時會造成重試風暴。"
      ]
     },
     {
      "q": [
       "As the architect, how do you build a system with good tails from the start?",
       "作為架構師，你會怎麼從一開始就設計出尾端延遲好的系統？"
      ],
      "a": [
       "Set SLOs on the user-facing p99 and derive per-tier budgets from the fan-out, then keep fan-out small through replication and coarser partitions. Run below about 70% utilisation on latency-critical tiers, use cpusets instead of tight CFS quotas, low-pause GCs like ZGC, and isolate background work. Propagate deadlines so downstream services drop work nobody is waiting for, shed load early, and balance with least-outstanding-requests or power-of-two-choices instead of round-robin. Measure correctly: closed-loop load generators suffer coordinated omission and understate tails, so use open-loop tools like wrk2 and HdrHistogram, plus per-request tracing and eBPF off-CPU analysis in production.",
       "以使用者端 p99 設 SLO，依 fan-out 推出各層預算，再用 replication 和較粗的分區把 fan-out 壓小。延遲關鍵層的使用率維持在約 70% 以下，用 cpuset 取代緊的 CFS quota，用 ZGC 這類低停頓 GC，並隔離背景工作。傳遞 deadline，讓下游丟掉沒人在等的工作，及早 load shedding，負載平衡用 least-outstanding-requests 或 power-of-two-choices，不用 round-robin。量測要正確：closed-loop 壓測工具有 coordinated omission 問題，會低估尾端，所以要用 wrk2 這類 open-loop 工具和 HdrHistogram，正式環境再加上 per-request tracing 和 eBPF off-CPU 分析。"
      ],
      "key": [
       "Combines fan-out-derived budgets, utilisation headroom, deadline propagation, smart load balancing and correct measurement (coordinated omission).",
       "結合依 fan-out 推出的預算、使用率餘裕、deadline 傳遞、聰明的負載平衡和正確量測（coordinated omission）。"
      ],
      "trap": [
       "Relying only on more hardware without changing utilisation targets, balancing or measurement.",
       "只靠加硬體，不改使用率目標、負載平衡或量測方式。"
      ]
     }
    ]
   },
   {
    "id": "ota-ab",
    "title": [
     "Design a firmware OTA update for a million field devices that can never brick, even if power is cut mid-update.",
     "為一百萬台現場裝置設計韌體 OTA 更新，就算更新到一半斷電也絕對不能變磚。"
    ],
    "why": [
     "It tests whether you think in terms of an always-valid boot path, atomic state transitions and trust, rather than just downloading and flashing.",
     "看你是否以「永遠有可開機路徑」、原子狀態轉換和信任鏈來思考，而不只是下載再燒錄。"
    ],
    "wrap": [
     "Never-brick means there is always a valid image to boot: write to the inactive slot, verify a signature anchored in ROM, flip an atomic dual-copy pointer, boot in trial mode, and fall back after three failed boots. Only confirm when the new image can reach the update server, only bump anti-rollback after confirmation, and roll out 1%, 10%, 100% with an automatic halt.",
     "不變磚的意思是永遠有一個可開機的有效映像：寫到非使用中的 slot、驗證錨定在 ROM 的簽章、原子地切換雙份 metadata 指標、以試用模式開機、三次失敗就回退。只有新映像能連上更新伺服器才確認，確認後才遞增 anti-rollback，並以 1%、10%、100% 搭配自動暫停 rollout。"
    ],
    "layers": [
     {
      "q": [
       "Design a firmware OTA update for a million field devices that can never brick, even if power is cut mid-update.",
       "為一百萬台現場裝置設計韌體 OTA 更新，就算更新到一半斷電也絕對不能變磚。"
      ],
      "a": [
       "The invariant is that a known-good bootable image exists at every instant. With A/B slots, the device runs from slot A while the new image is written to slot B; power loss during the write leaves A untouched. After the write, the image is verified by hash and signature, then a single small metadata update marks B as 'try next boot'. The bootloader boots B in trial mode with a boot counter; the application must confirm health and mark B successful, otherwise after N failed attempts, typically 3, the bootloader falls back to A.",
       "不變式是任何時刻都存在一個已知可開機的映像。用 A/B slot 時，裝置從 A 執行，新映像寫入 B；寫入中斷電，A 完全不受影響。寫完後用 hash 和簽章驗證映像，再做一次很小的 metadata 更新把 B 標成「下次開機嘗試」。bootloader 以試用模式開 B 並帶 boot counter；應用程式必須確認健康狀態並把 B 標記為成功，否則嘗試 N 次（通常 3 次）失敗後，bootloader 回退到 A。"
      ],
      "key": [
       "States the always-bootable invariant and the try, confirm, fallback state machine.",
       "說出「永遠可開機」的不變式，以及試用、確認、回退的狀態機。"
      ],
      "trap": [
       "Describing only download, verify, flash, reboot, with no plan for failure after the reboot.",
       "只描述下載、驗證、燒錄、重開，沒有重開後失敗的處理。"
      ]
     },
     {
      "q": [
       "A/B doubles flash cost. Isn't a single partition with a CRC check and a recovery mode enough?",
       "A/B 讓 flash 成本加倍。單一分區加 CRC 檢查和 recovery mode 不夠嗎？"
      ],
      "a": [
       "It can work, but it is weaker in two ways. During the update window the main image is invalid, so you depend entirely on the recovery image being intact and capable of re-downloading, and recovery images are rarely updated and poorly tested. Second, a CRC only detects corruption; it is not authentication, so anyone can produce a matching CRC. You need a signature, such as ECDSA P-256 or Ed25519, verified by a bootloader whose public key hash is anchored in ROM or OTP. On small MCUs where doubling flash is too expensive, MCUboot's swap mode with a scratch area or an overwrite-with-staging scheme are the usual compromises, but they lengthen the vulnerable window and need careful power-loss handling.",
       "可以運作，但有兩個弱點。更新期間主映像是無效的，你完全依賴 recovery 映像完好而且能重新下載，而 recovery 映像很少更新、也很少被測試。第二，CRC 只能偵測損壞，不是認證，任何人都能做出相符的 CRC。你需要簽章，例如 ECDSA P-256 或 Ed25519，由 bootloader 驗證，而它的公鑰 hash 錨定在 ROM 或 OTP。在 flash 加倍太貴的小型 MCU 上，常見折衷是 MCUboot 的 swap 模式搭配 scratch 區，或先暫存再覆寫的方案，但這會拉長脆弱窗口，需要小心處理斷電。"
      ],
      "key": [
       "Corrects CRC as integrity-only, requires signatures anchored in ROM, and names MCUboot swap as the flash-constrained alternative.",
       "指出 CRC 只有完整性、沒有認證，要求錨定 ROM 的簽章，並提出 MCUboot swap 作為 flash 受限時的替代方案。"
      ],
      "trap": [
       "Accepting CRC as a security check.",
       "把 CRC 當成安全檢查。"
      ]
     },
     {
      "q": [
       "Give me the numbers: flash size, update time, and what a staged rollout looks like for a million devices.",
       "給我數字：flash 大小、更新時間，以及一百萬台裝置的分階段 rollout 長什麼樣。"
      ],
      "a": [
       "With an 8 MB image, A/B needs 16 MB plus a bootloader and two copies of metadata, so a 32 MB QSPI NOR part is comfortable. Downloading 8 MB over a 1 Mbit/s cellular link takes about 64 s. Writing NOR: 128 sectors of 64 KB at about 0.3 s erase each is roughly 38 s, plus programming at around 0.5 MB/s is 16 s, so about one minute of flash work in the background. For rollout, a 0.1% failure rate on a million devices is 1,000 truck rolls, so go 1% (10,000 devices), then 10%, then 100%, with automatic halt if health check failure or rollback rate exceeds a threshold such as 0.05%.",
       "映像 8 MB 時，A/B 需要 16 MB，加上 bootloader 和兩份 metadata，用 32 MB 的 QSPI NOR 綽綽有餘。用 1 Mbit/s 行動網路下載 8 MB 大約 64 秒。寫 NOR：128 個 64 KB sector、每個抹除約 0.3 秒，約 38 秒，再加上約 0.5 MB/s 的寫入 16 秒，背景大約一分鐘的 flash 工作。rollout 方面，一百萬台裝置 0.1% 失敗率就是 1,000 次到場維修，所以先 1%（1 萬台），再 10%，再 100%，若健康檢查失敗或回退率超過門檻（例如 0.05%）就自動暫停。"
      ],
      "key": [
       "Sizes flash and update time with arithmetic and turns failure rate into a staged rollout with a halt threshold.",
       "用算式估算 flash 和更新時間，並把失敗率轉成有暫停門檻的分階段 rollout。"
      ],
      "trap": [
       "Pushing to the whole fleet at once because the update was tested in the lab.",
       "因為在實驗室測過就一次推給整個 fleet。"
      ]
     },
     {
      "q": [
       "What are the subtle failure modes that still brick devices or open security holes?",
       "還有哪些細微的失效模式會讓裝置變磚或產生安全漏洞？"
      ],
      "a": [
       "The slot-switch metadata must itself be atomic: keep two copies with a sequence number and CRC and write the new copy before invalidating the old, so a torn write leaves a valid older record. Rollback attacks: an attacker reinstalls an old signed but vulnerable image, so use an anti-rollback counter in eFuse, OTP or RPMB, but only bump it after the new image is confirmed, or you lose the ability to fall back to A. Confirming too early is a soft brick: if the app marks success before proving it can reach the update server, a bug that kills networking leaves a device that boots but can never be fixed. Data migrations must be backward compatible so the old image can still read user data after rollback. And refuse to start flashing on low battery, for example below 30%, to avoid brownout writes.",
       "切換 slot 的 metadata 本身必須是原子的：保留兩份、各帶序號和 CRC，先寫新的再讓舊的失效，寫到一半斷電還會留下一份有效的舊紀錄。rollback 攻擊：攻擊者重裝一個有簽章但有漏洞的舊映像，所以要用 eFuse、OTP 或 RPMB 的 anti-rollback counter，但只能在新映像確認成功後才遞增，否則就失去回退到 A 的能力。太早確認會變成軟磚：如果應用程式在證明能連上更新伺服器之前就標記成功，一個讓網路掛掉的 bug 會讓裝置能開機卻永遠修不好。資料遷移必須向後相容，回退後舊映像仍能讀使用者資料。另外電量低時（例如低於 30%）拒絕開始燒錄，避免 brownout 寫入。"
      ],
      "key": [
       "Covers atomic metadata, deferred anti-rollback bump, health check that includes update reachability, and reversible data migrations.",
       "涵蓋原子 metadata、延後遞增 anti-rollback、包含更新可達性的健康檢查，以及可逆的資料遷移。"
      ],
      "trap": [
       "Burning the anti-rollback fuse at install time, which removes the safety net A/B was supposed to provide.",
       "安裝時就燒 anti-rollback fuse，等於拆掉 A/B 原本要提供的安全網。"
      ]
     },
     {
      "q": [
       "Where is the industry going, and what does your final architecture look like?",
       "產業往哪裡走？你最終的架構長什麼樣？"
      ],
      "a": [
       "Android moved to Virtual A/B, using snapshots and compressed copy-on-write to get A/B safety without doubling every partition, and delta updates cut download size substantially. Embedded Linux has RAUC, SWUpdate and Mender; MCUs have MCUboot; automotive uses Uptane with separate signing roles, and regulations like UN R156 and the EU Cyber Resilience Act make secure, maintained update channels mandatory. My architecture: immutable ROM stage verifying a signed bootloader, A/B or Virtual A/B application slots, signatures from an HSM-held key with a rotation plan, a health check defined as 'can fetch the next update', deferred anti-rollback, staged rollout with automatic halt, and telemetry on boot attempts and fallbacks.",
       "Android 改用 Virtual A/B，用 snapshot 和壓縮的 copy-on-write，在不加倍每個分區的情況下得到 A/B 的安全性，delta 更新也大幅縮小下載量。Embedded Linux 有 RAUC、SWUpdate、Mender；MCU 有 MCUboot；車用則用 Uptane，簽章角色分離，而 UN R156 和歐盟 Cyber Resilience Act 等法規讓安全、持續維護的更新管道成為強制要求。我的架構：不可變的 ROM 階段驗證有簽章的 bootloader，A/B 或 Virtual A/B 應用程式 slot，由 HSM 保管金鑰簽章並有輪替計畫，健康檢查定義為「能抓到下一個更新」，延後的 anti-rollback，有自動暫停的分階段 rollout，以及開機嘗試和回退的遙測。"
      ],
      "key": [
       "Names Virtual A/B, delta updates, Uptane and regulation, and assembles a full chain from ROM to fleet telemetry.",
       "提到 Virtual A/B、delta 更新、Uptane 和法規，並組出從 ROM 到 fleet 遙測的完整鏈。"
      ],
      "trap": [
       "Focusing only on the device side and ignoring key management, rollout control and telemetry.",
       "只看裝置端，忽略金鑰管理、rollout 控制和遙測。"
      ]
     }
    ]
   },
   {
    "id": "zero-copy",
    "title": [
     "Why does zero-copy matter, and what does sendfile actually save compared with read plus write?",
     "zero-copy 為什麼重要？sendfile 和 read 加 write 比起來到底省了什麼？"
    ],
    "why": [
     "It checks whether you count memory bandwidth and CPU per byte, and whether you know when avoiding a copy costs more than the copy.",
     "看你會不會計算每個 byte 的記憶體頻寬和 CPU 成本，以及知不知道什麼時候避免複製反而比複製更貴。"
    ],
    "wrap": [
     "Each copy costs CPU and twice its size in DRAM bandwidth; at 100 Gb/s two copies burn about 2 cores and 50 GB/s, and at 400 Gb/s memory bandwidth becomes the wall, which is why sendfile and TLS offload matter. mmap is not automatically better, and below roughly 10 KB copying beats zero-copy's pinning and completion overhead. Use zero-copy, up to GPUDirect, on the bulk path and plain copies on the control path.",
     "每次複製都要花 CPU 和兩倍資料量的 DRAM 頻寬；100 Gb/s 下兩次複製燒掉約 2 顆核心和 50 GB/s，400 Gb/s 時記憶體頻寬就是瓶頸，所以 sendfile 和 TLS offload 才重要。mmap 不會自動比較好，大約 10 KB 以下複製勝過 zero-copy 的 pin 和完成通知成本。大量路徑用 zero-copy（一路到 GPUDirect），控制路徑用一般複製。"
    ],
    "layers": [
     {
      "q": [
       "Why does zero-copy matter, and what does sendfile actually save compared with read plus write?",
       "zero-copy 為什麼重要？sendfile 和 read 加 write 比起來到底省了什麼？"
      ],
      "a": [
       "Serving a file with read then write moves the data four times: the disk DMAs into the page cache, the CPU copies it into the user buffer, the CPU copies it again into the socket buffer, and the NIC DMAs it out, with two syscalls per chunk. sendfile keeps the data in the kernel and, with a scatter-gather NIC, the NIC DMAs straight from the page cache, so both CPU copies disappear. What you save is CPU cycles, memory bandwidth, since each copy both reads and writes DRAM, and cache pollution from streaming data that you never look at.",
       "用 read 再 write 送一個檔案，資料要搬四次：磁碟 DMA 到 page cache、CPU 複製到 user buffer、CPU 再複製到 socket buffer、網卡 DMA 送出，每一塊還要兩次 syscall。sendfile 讓資料留在 kernel，配合支援 scatter-gather 的網卡，網卡直接從 page cache DMA，兩次 CPU 複製都不見了。省下的是 CPU cycle、記憶體頻寬（每次複製都要讀一次又寫一次 DRAM），以及串流資料對快取的污染，而那些資料你根本不會看。"
      ],
      "key": [
       "Counts the copies and names bandwidth and cache pollution, not just CPU, as the savings.",
       "數出複製次數，並指出省下的不只 CPU，還有頻寬和快取污染。"
      ],
      "trap": [
       "Saying zero-copy means 'no data movement at all', ignoring that DMA still moves the bytes.",
       "說 zero-copy 是「完全沒有資料搬移」，忽略了 DMA 仍然在搬 byte。"
      ]
     },
     {
      "q": [
       "So mmap is zero-copy too. Should we just mmap everything?",
       "那 mmap 也是 zero-copy，是不是全部都 mmap 就好？"
      ],
      "a": [
       "Not as a rule. mmap avoids the copy into a user buffer, but each first touch of a 4 KB page is a page fault costing around a microsecond, unmapping triggers TLB shootdowns on multithreaded processes, I/O stalls happen invisibly inside ordinary loads, and a file truncated by someone else raises SIGBUS. For sequential streaming, read with a large buffer and readahead is often just as fast and more predictable. And if the goal is sending a file to a socket, mmap then write still does one CPU copy into the socket buffer, so sendfile or splice is better.",
       "不能當通則。mmap 省掉複製到 user buffer，但每個 4 KB 頁第一次存取就是一次 page fault，約 1 us；多執行緒 process unmap 時會觸發 TLB shootdown；I/O 停頓隱藏在一般的 load 裡看不到；檔案被別人截斷會收到 SIGBUS。循序串流時，用大 buffer 的 read 配合 readahead 通常一樣快而且更可預測。如果目的是把檔案送到 socket，mmap 再 write 仍然有一次複製到 socket buffer 的 CPU copy，所以 sendfile 或 splice 比較好。"
      ],
      "key": [
       "Corrects 'mmap is always better', listing faults, shootdowns, hidden stalls, SIGBUS and the remaining socket copy.",
       "修正「mmap 一定比較好」，列出 page fault、shootdown、隱藏停頓、SIGBUS 和仍存在的 socket 複製。"
      ],
      "trap": [
       "Equating mmap with free I/O without considering page fault and unmap cost.",
       "把 mmap 當成免費 I/O，沒考慮 page fault 和 unmap 成本。"
      ]
     },
     {
      "q": [
       "Quantify it: what does copying cost a server pushing 100 Gb/s, and at 400 Gb/s?",
       "量化一下：一台推 100 Gb/s 的伺服器，複製要花多少？400 Gb/s 呢？"
      ],
      "a": [
       "100 Gb/s is 12.5 GB/s of payload. Two CPU copies is 25 GB/s of memcpy, and a single core copies roughly 10-20 GB/s when data is not cache-resident, so about 2 cores do nothing but copy. Each copy reads and writes DRAM, so DRAM traffic is about 2 x 2 x 12.5 = 50 GB/s on top of the DMA traffic, a significant slice of a socket's roughly 300 GB/s. At 400 Gb/s the payload is 50 GB/s and the copies alone generate about 200 GB/s of DRAM traffic, which with DMA would saturate memory bandwidth. That is why Netflix's FreeBSD CDN boxes reached around 400 Gb/s and later 800 Gb/s per server only with sendfile plus kernel or NIC TLS offload.",
       "100 Gb/s 是每秒 12.5 GB 的資料。兩次 CPU 複製就是每秒 25 GB 的 memcpy，資料不在快取時單核大約每秒 10-20 GB，所以約 2 顆核心什麼都不做、只在複製。每次複製都要讀寫 DRAM，所以 DRAM 流量約 2 x 2 x 12.5 = 每秒 50 GB，再加上 DMA 的流量，佔一個 socket 約 300 GB/s 的相當比例。400 Gb/s 時資料是每秒 50 GB，光複製就產生約每秒 200 GB 的 DRAM 流量，再加 DMA 就會把記憶體頻寬吃滿。這就是為什麼 Netflix 的 FreeBSD CDN 機器要靠 sendfile 加 kernel 或網卡 TLS offload，才做到每台約 400 Gb/s、後來 800 Gb/s。"
      ],
      "key": [
       "Computes cores and DRAM bandwidth per copy, and shows memory bandwidth becomes the wall at 400 Gb/s.",
       "算出每次複製需要的核心數和 DRAM 頻寬，並說明在 400 Gb/s 時記憶體頻寬成為瓶頸。"
      ],
      "trap": [
       "Counting only CPU cycles and forgetting each copy also consumes double its size in DRAM bandwidth.",
       "只算 CPU cycle，忘了每次複製還會消耗兩倍資料量的 DRAM 頻寬。"
      ]
     },
     {
      "q": [
       "When is copying actually cheaper than zero-copy?",
       "什麼時候複製其實比 zero-copy 更便宜？"
      ],
      "a": [
       "For small messages. Zero-copy send must pin pages, take references, possibly program IOMMU mappings, and deliver a completion so you know when the buffer can be reused; with MSG_ZEROCOPY that is an error-queue notification. A memcpy of 1 KB from cache costs tens of nanoseconds, so below roughly 10 KB, the threshold the Linux MSG_ZEROCOPY documentation itself suggests, copying usually wins. Zero-copy also complicates buffer lifetimes, since you cannot reuse or free the buffer until the completion arrives, and shared buffers open time-of-check to time-of-use bugs if another party can modify data after validation. And if you must touch every byte anyway, for TLS encryption without offload, checksums or parsing, the copy can be folded into that pass almost for free.",
       "小訊息的時候。zero-copy 發送要 pin 頁面、取參考、可能還要設定 IOMMU 映射，並且要有完成通知讓你知道 buffer 何時可以重用；MSG_ZEROCOPY 是透過 error queue 通知。從快取 memcpy 1 KB 只要幾十 ns，所以大約 10 KB 以下（這也是 Linux MSG_ZEROCOPY 文件本身建議的門檻）通常是複製比較划算。zero-copy 也讓 buffer 生命週期變複雜，完成通知來之前不能重用或釋放，而且共享 buffer 會帶來 TOCTOU 問題：驗證完之後別人還能改資料。如果你本來就得碰每個 byte，例如沒有 offload 的 TLS 加密、checksum 或解析，複製幾乎可以免費併進那一趟。"
      ],
      "key": [
       "Gives the ~10 KB crossover with the pinning and completion costs, plus lifetime, TOCTOU and touch-anyway cases.",
       "給出約 10 KB 的交叉點和 pin、完成通知成本，以及生命週期、TOCTOU 和本來就要碰資料的情況。"
      ],
      "trap": [
       "Claiming zero-copy is always faster regardless of message size.",
       "不管訊息大小都說 zero-copy 一定比較快。"
      ]
     },
     {
      "q": [
       "Where is this going with GPUs and accelerators, and how would you decide as an architect?",
       "在 GPU 和加速器這邊會往哪走？作為架構師你會怎麼決定？"
      ],
      "a": [
       "The frontier is removing the host CPU and host DRAM from the data path entirely: GPUDirect RDMA lets the NIC DMA straight into GPU memory, GPUDirect Storage lets NVMe DMA into GPU memory without a bounce buffer, and Linux added device-memory TCP and io_uring zero-copy receive so payloads land directly where they will be consumed. DPUs and CXL push further by placing data movement in smart devices. As an architect I would use zero-copy on the bulk data path, large transfers, file serving, training data loading, and plain copies on the control path and small messages, and I would decide with measurements of memory bandwidth and CPU per byte, not just throughput, keeping NIC, GPU and buffers on the same NUMA node and PCIe switch.",
       "前沿是把 host CPU 和 host DRAM 完全移出資料路徑：GPUDirect RDMA 讓網卡直接 DMA 到 GPU 記憶體，GPUDirect Storage 讓 NVMe 不經 bounce buffer 直接 DMA 到 GPU 記憶體，Linux 也加入 device-memory TCP 和 io_uring zero-copy receive，讓資料直接落在要使用它的地方。DPU 和 CXL 更進一步，把資料搬移放到智慧裝置裡。作為架構師，我會在大量資料路徑（大型傳輸、檔案服務、訓練資料載入）用 zero-copy，在控制路徑和小訊息用一般複製，並用每 byte 的記憶體頻寬和 CPU 量測來決定，而不只看吞吐量，同時讓網卡、GPU 和 buffer 在同一個 NUMA node 和 PCIe switch 下。"
      ],
      "key": [
       "Knows GPUDirect, devmem TCP and zero-copy receive, and splits the design into zero-copy bulk path and copy-based control path.",
       "知道 GPUDirect、devmem TCP 和 zero-copy receive，並把設計切成 zero-copy 的大量路徑和使用複製的控制路徑。"
      ],
      "trap": [
       "Mandating zero-copy everywhere as a principle, which adds complexity where it loses performance.",
       "把全面 zero-copy 當原則，在效能反而變差的地方徒增複雜度。"
      ]
     }
    ]
   }
  ];
})();
