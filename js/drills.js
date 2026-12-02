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
   }
  ];
})();
