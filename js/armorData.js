export const ARMOR_PROFILES = {
  'm1a2-sepv3': {
    scheme: '第三代貧鈾網格複合裝甲＋NGAP 模組化套件',
    crossSectionNote:
      'M1A2 SEPv3 以高硬度裝甲鋼外殼包覆多層「貧鈾（DU）合金網格—陶瓷—彈性夾層」複合陣列（類似演化版 Burlington / Chobham 架構），透過高密度貧鈾與異質介面使高速翼穩脫殼穿甲彈（APFSDS）產生劇烈偏轉與斷裂，並於車首與砲塔側面整合 NGAP 新世代裝甲包與 ARAT 反應裝甲掛點。',
    layers: [
      {
        title: '外層抗衝擊硬化鋼板',
        material: '高硬度軋壓裝甲鋼（RHA / HHS）',
        thicknessLabel: '45–60 mm',
        role: '使來襲穿甲彈尖端產生初期鈍化或碎裂，並保護內部複合模組不受輕兵器與破片破壞。',
        kind: 'outer'
      },
      {
        title: '高密度複合吸能核心',
        material: '貧鈾（DU）夾層＋氧化鋁陶瓷＋彈性體（NERA）',
        thicknessLabel: '480–620 mm（物理夾層總深）',
        role: '利用極高密度貧鈾與陶瓷衝擊波阻斷動能穿甲桿，同時透過 NERA 膨脹效應剪斷聚能破甲金屬射流。',
        kind: 'core'
      },
      {
        title: '重型背板與模組接口',
        material: '高韌性均質鋼背板＋NGAP 外掛基座',
        thicknessLabel: '90–120 mm',
        role: '承受剩餘衝擊動量，確保複合層不致整塊剝落，並可快速抽換升級裝甲模組。',
        kind: 'backing'
      },
      {
        title: '防崩落內襯與隔艙結構',
        material: '凱夫勒／芳綸複合防崩落襯墊（Spall Liner）',
        thicknessLabel: '18–25 mm',
        role: '截留裝甲背面可能產生的二次高熱金屬破片，保護車組員與尾艙隔離門結構完整。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（主弧面）',
        config: '第三代貧鈾複合夾層＋NGAP 強化模組',
        keMin: 900,
        keMax: 1020,
        ceMin: 1350,
        ceMax: 1620,
        note: '美軍現役頂級抗穿深水準'
      },
      {
        zone: '車體首上（大傾角斜板）',
        config: '大傾角硬化鋼＋下首複合裝甲盒',
        keMin: 600,
        keMax: 720,
        ceMin: 950,
        ceMax: 1150,
        note: '依靠 82° 首上大傾角跳彈與下首複合箱防護'
      },
      {
        zone: '砲塔側面與車側裙板',
        config: '複合側甲＋選配 ARAT-1/2 城鎮反應裝甲瓦片',
        keMin: 220,
        keMax: 340,
        ceMin: 550,
        ceMax: 850,
        note: '加掛 TUSK / ARAT 後可抵禦重型 RPG 串聯彈頭'
      },
      {
        zone: '砲塔頂部與車底防雷',
        config: '強化頂蓋＋車底 V 型附加防雷腹板',
        keMin: 55,
        keMax: 85,
        ceMin: 180,
        ceMax: 260,
        note: '底盤可抗 10+ kg TNT 級地雷與 IED 爆震'
      },
      {
        zone: '彈藥隔艙防護',
        config: '尾艙防爆裝甲門＋頂部 3 片式洩壓板',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '受彈擊殉爆時向車外上方洩壓，乘員艙維持隔離'
      }
    ]
  },
  'm60a3-patton': {
    scheme: '高厚度均質鑄造鋼砲塔＋軋壓焊接車體',
    crossSectionNote:
      'M60A3 屬於第二代傳統均質鋼裝甲架構，未採用現代陶瓷或 NERA 複合夾層，而以大厚度變截面鑄造砲塔與弧形車體首上構成物理防護。部分國家（如土耳其 Sabra、以色列 Magach）透過外掛爆炸反應裝甲（ERA）進行模組化防護延壽。',
    layers: [
      {
        title: '選配外掛反應／附加套件',
        material: '（改良型加掛）Blazer / 雙防 ERA 裝甲塊',
        thicknessLabel: '0–75 mm（視改裝構型）',
        role: '原廠基本構型無外掛；現代化延壽構型藉由外掛爆炸反應裝甲干擾破甲射流。',
        kind: 'outer'
      },
      {
        title: '主體單層均質鑄造裝甲',
        material: '高強度鎳鉻鉬合金鑄造裝甲鋼',
        thicknessLabel: '109–254 mm（依部位與傾角變化）',
        role: '依賴鋼材自身屈服強度與弧形傾角吸收動能與低階破甲彈衝擊。',
        kind: 'backing'
      },
      {
        title: '車底防雷結構',
        material: '弧形船底式均質軋壓鋼底板',
        thicknessLabel: '13–19 mm',
        role: '提供基本地雷抗爆剛性與車體結構支撐。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面與砲盾',
        config: '變截面弧形鑄造鋼（砲盾局部雙層）',
        keMin: 250,
        keMax: 330,
        ceMin: 280,
        ceMax: 360,
        note: '可防冷戰早期 100mm 穿甲彈，面對現代 120/125mm APFSDS 防護不足'
      },
      {
        zone: '車體首上（65° 傾斜）',
        config: '109 mm 鑄造鋼板（65° 傾角等效約 255 mm）',
        keMin: 240,
        keMax: 270,
        ceMin: 250,
        ceMax: 290,
        note: '以大傾角提高實體等效路徑長度'
      },
      {
        zone: '砲塔與車體側面',
        config: '70–76 mm 鑄造／軋壓鋼＋鋁質側裙',
        keMin: 75,
        keMax: 110,
        ceMin: 120,
        ceMax: 220,
        note: '外掛 ERA 套件可顯著改善抗 RPG 能力'
      },
      {
        zone: '車頂與底盤',
        config: '25 mm 砲塔頂甲＋19 mm 船底鋼板',
        keMin: 25,
        keMax: 35,
        ceMin: 40,
        ceMax: 65,
        note: '僅能防中小口徑破片與輕型反步兵雷'
      },
      {
        zone: '彈藥儲存配置',
        config: '車體前側與砲塔內非隔離彈藥架',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '缺乏現代洩壓隔艙，全車防火抑爆依賴海龍滅火系統'
      }
    ]
  },
  'leopard-2a7v': {
    scheme: '空心楔形附加模組＋第四代多層複合基甲',
    crossSectionNote:
      '豹 2A7V 最具辨識度的防護設計為砲塔正面的「空心楔形附加裝甲模組」搭配車體首上全新加厚的複合裝甲塊。當高初速穿甲彈擊中楔形外甲時，先在雙層硬化鋼與空腔內受不對稱應力偏折與斷裂，再由後方極厚的高密度 NERA 陶瓷複合主裝甲徹底吸收殘餘動能。',
    layers: [
      {
        title: '外置楔形／車首模組化裝甲',
        material: '雙層高硬度鋼板＋空心膨脹間隙（Spaced NERA Wedge）',
        thicknessLabel: '320–420 mm（楔形空間深度）',
        role: '迫使長桿穿甲彈頭在接觸主裝甲前即產生側向彎折與斷裂，並大幅消散 HEAT 聚能射流。',
        kind: 'outer'
      },
      {
        title: '砲塔與車首複合主裝甲',
        material: '多層硬化鋼—鎢合金／陶瓷—合成彈性體夾層',
        thicknessLabel: '440–520 mm（基甲物理厚度）',
        role: '承接斷裂後之彈芯殘餘動能，形成北約標準極限正面抗穿深屏障。',
        kind: 'core'
      },
      {
        title: '結構背板與底盤防雷套件',
        material: '高韌性軋壓裝甲鋼＋底盤可拆式防雷附加板',
        thicknessLabel: '80–110 mm',
        role: '維持砲塔結構穩定並補強豹 2 早期車首下半部與車底防雷弱點。',
        kind: 'backing'
      },
      {
        title: '全艙芳綸防崩落襯墊',
        material: '多層複合纖維 Spall Liner',
        thicknessLabel: '20 mm',
        role: '吸收內壁震波與高熱破片，確保 4 人乘員存活。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（含楔形尖端）',
        config: '楔形 NERA 附加模組＋多層複合主裝甲',
        keMin: 920,
        keMax: 1050,
        ceMin: 1450,
        ceMax: 1700,
        note: '楔形角設計兼具高抗破甲與斷桿效果'
      },
      {
        zone: '車體首上與首下',
        config: '2A7V 新增重型前裝甲模組＋內部複合夾層',
        keMin: 680,
        keMax: 780,
        ceMin: 1050,
        ceMax: 1250,
        note: '較豹 2A4/2A6 大幅強化車體正面防線'
      },
      {
        zone: '砲塔與車體側面',
        config: '前部重型複合側甲＋中後部強化複合側裙',
        keMin: 240,
        keMax: 360,
        ceMin: 650,
        ceMax: 900,
        note: '可選配城鎮戰加強側甲模組'
      },
      {
        zone: '頂部與車底防雷',
        config: '頂部附加複合襯板＋底盤一體防雷套件',
        keMin: 60,
        keMax: 95,
        ceMin: 220,
        ceMax: 320,
        note: '具備高強度反地雷與反攻頂基礎防護'
      },
      {
        zone: '彈藥儲存防護',
        config: '砲塔尾艙 15 發洩壓隔艙＋車體前部防火彈藥櫃',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '尾艙採完全隔離防爆設計，車體備彈配有防火隔套'
      }
    ]
  },
  'kf51-panther': {
    scheme: 'StrikeShield 主被動混合裝甲＋TAPS 頂部反攻頂套件',
    crossSectionNote:
      'KF51 黑豹放棄傳統單靠堆疊極厚被動裝甲的做法，改以「主動攔截（StrikeShield）＋反應裝甲＋輕量化陶瓷複合基甲」三層協同運作，在 59 噸級較輕車重下達成等同甚至超越 66 噸級重戰車的防護水準，並專為無人機與攻頂飛彈配備 TAPS 頂部防護。',
    layers: [
      {
        title: '最外層分散式主動攔截瓦片',
        material: 'StrikeShield 感測器整合反應／硬殺傷模組',
        thicknessLabel: '40–70 mm（貼附式模組）',
        role: '於來襲穿甲彈或反戰車飛彈距離車體數公分前擊發定向爆炸能量，破壞彈頭完整性。',
        kind: 'outer'
      },
      {
        title: '輕量化複合裝甲核心',
        material: '氮化矽／碳化矽先進陶瓷＋鈦鋁合金 NERA',
        thicknessLabel: '380–460 mm',
        role: '在減重條件下吸收經主動防護削弱後之殘餘射流或斷裂穿甲彈芯。',
        kind: 'core'
      },
      {
        title: '車頂反攻頂與數位感測層',
        material: 'TAPS 反攻頂模組（Top Attack Protection System）',
        thicknessLabel: '65–90 mm',
        role: '直接應對巡飛彈藥、FPV 無人機與標槍型攻頂飛彈垂直貫穿威脅。',
        kind: 'backing'
      },
      {
        title: '乘員安全膠囊內襯',
        material: '新世代低煙無毒防崩落纖維層',
        thicknessLabel: '20 mm',
        role: '隔絕衝擊波與高熱碎片，配合尾艙自動裝彈機確保 3 人車組安全。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（低投影設計）',
        config: '主動整合複合甲＋傾斜主砲護盾',
        keMin: 880,
        keMax: 980,
        ceMin: 1400,
        ceMax: 1650,
        note: '加上 StrikeShield 主動削弱後抗穿效果顯著提升'
      },
      {
        zone: '車體首上（改自豹 2 加強架構）',
        config: '先進輕量化複合模組＋前端感測攔截單元',
        keMin: 700,
        keMax: 800,
        ceMin: 1150,
        ceMax: 1350,
        note: '兼具高機動噸位控制與重裝抗擊力'
      },
      {
        zone: '車側與砲塔側翼',
        config: '分散式 APS 模組＋複合側甲',
        keMin: 260,
        keMax: 380,
        ceMin: 850,
        ceMax: 1100,
        note: '側翼主動反應模組抗串聯破甲極強'
      },
      {
        zone: '砲塔頂蓋與車底',
        config: 'TAPS 頂部反攻頂系統＋強化防雷底板',
        keMin: 90,
        keMax: 140,
        ceMin: 450,
        ceMax: 650,
        note: '大幅強化過往戰車最脆弱的垂直頂部防線'
      },
      {
        zone: '彈藥隔離設計',
        config: '全自動尾艙隔離彈倉（20 發）＋雙洩壓頂蓋',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '130mm 砲彈全數置於砲塔後方與乘員完全隔離'
      }
    ]
  },
  'challenger-2': {
    scheme: '第二代喬巴姆（Dorchester）高厚重複合裝甲',
    crossSectionNote:
      '挑戰者 2 採用英國機密研製的第二代「多徹斯特」（Dorchester）複合裝甲，其核心為多層特殊陶瓷塊嵌入金屬彈性矩陣並置於極厚重的大斜角焊接鋼箱中，雖然犧牲部分戰略機動力，但賦予車體極高的正面與側面耐打擊能力。',
    layers: [
      {
        title: '外層模組化反應／格柵套件',
        material: '（TES 戰區套件）Dorchester 外掛塊＋Romor-A 反應裝甲',
        thicknessLabel: '80–130 mm（加掛套件時）',
        role: '先期引爆聚能破甲彈與串聯彈頭，並加強車體下半部與側裙防護。',
        kind: 'outer'
      },
      {
        title: '多徹斯特（Dorchester）複合核心',
        material: '高密度氧化鋁陶瓷陣列＋合金彈性吸能夾層',
        thicknessLabel: '520–620 mm',
        role: '透過陶瓷極高抗壓硬度粉碎穿甲桿與分散衝擊能量。',
        kind: 'core'
      },
      {
        title: '焊接裝甲鋼主體艙壁',
        material: '英國高韌性軋壓焊接鋼結構',
        thicknessLabel: '95–125 mm',
        role: '提供極佳結構剛性，歷史實戰中多次承受數十發反戰車武器仍未遭擊毀。',
        kind: 'backing'
      },
      {
        title: '內部防崩落內襯',
        material: '複合纖維 Spall Liner',
        thicknessLabel: '22 mm',
        role: '保護車組員免受二次崩落破片傷及。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '大傾斜多徹斯特第二代複合裝甲箱',
        keMin: 820,
        keMax: 930,
        ceMin: 1350,
        ceMax: 1550,
        note: '長期被公認為西方砲塔抗擊壽命最強設計之一'
      },
      {
        zone: '車體首上／首下',
        config: '首上多徹斯特複合甲＋首下可加掛厚重複合箱',
        keMin: 580,
        keMax: 680,
        ceMin: 950,
        ceMax: 1200,
        note: '加裝 TES 戰區下首模組後消除了早期首下脆弱區'
      },
      {
        zone: '側面防護',
        config: '重型多徹斯特側翼塊＋複合側裙',
        keMin: 230,
        keMax: 330,
        ceMin: 700,
        ceMax: 950,
        note: '搭配 TES 套件對側面 RPG 防護極強'
      },
      {
        zone: '頂部與車底',
        config: '強化頂蓋與可加裝防地雷腹板',
        keMin: 55,
        keMax: 85,
        ceMin: 200,
        ceMax: 280,
        note: '車重負擔雖高但乘員生存性佳'
      },
      {
        zone: '彈藥儲存防護',
        config: '車體低位水套／防火隔離分裝彈藥桶',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '發射藥置於車體下方防火隔艙，缺乏砲塔尾艙全自動洩壓（挑戰者 3 已改進）'
      }
    ]
  },
  'challenger-3': {
    scheme: 'Epsilon 次世代複合裝甲＋Farnham 模組＋Trophy MV',
    crossSectionNote:
      '挑戰者 3 徹底重新設計全新焊接砲塔結構，採用英國國防科學技術實驗室（DSTL）開發的最新 Epsilon 複合裝甲與 Farnham 外掛模組化系統，結合以色列戰利品（Trophy MV）主動防禦系統與全隔離砲塔尾艙彈藥架，全面消除過去分裝彈藥殉爆風險。',
    layers: [
      {
        title: 'Farnham 可抽換模組化外甲',
        material: '新世代模組化複合與反應防護塊',
        thicknessLabel: '110–160 mm',
        role: '可依作戰區域快速更換或升級損傷裝甲塊，無需返廠切割焊接。',
        kind: 'outer'
      },
      {
        title: 'Epsilon 次世代複合核心',
        material: '多層奈米陶瓷＋高強複合夾層＋NERA 陣列',
        thicknessLabel: '500–600 mm',
        role: '大幅提升抗現代 125mm/130mm 尾翼穩定穿甲彈與串聯彈頭能力。',
        kind: 'core'
      },
      {
        title: '全新數位化焊接砲塔主體',
        material: '高強度焊接裝甲鋼＋Trophy APS 雷達基座',
        thicknessLabel: '95–120 mm',
        role: '結合四面主動防禦雷達預先攔截反戰車飛彈，將被動穿甲負荷降至最低。',
        kind: 'backing'
      },
      {
        title: '尾艙防爆隔板與防崩落襯墊',
        material: '全覆蓋芳綸襯墊＋雙向洩壓安全門',
        thicknessLabel: '22 mm',
        role: '確保整裝 120mm 彈藥完全密封於尾艙，保障乘員零接觸殉爆威脅。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: 'Epsilon 新型複合裝甲＋Farnham 強化模塊',
        keMin: 950,
        keMax: 1080,
        ceMin: 1500,
        ceMax: 1750,
        note: '結合 Trophy 主動攔截系統構成雙重保險'
      },
      {
        zone: '車體首上與首下',
        config: '強化複合首上＋全新升級下首防彈模組',
        keMin: 680,
        keMax: 780,
        ceMin: 1100,
        ceMax: 1320,
        note: '相較挑戰者 2 全面翻新前部結構'
      },
      {
        zone: '側面與戰區擴充甲',
        config: 'Farnham 側翼複合模塊＋Trophy 側面覆蓋',
        keMin: 260,
        keMax: 380,
        ceMin: 850,
        ceMax: 1150,
        note: '主動雷達提供 360 度對飛彈早期攔截'
      },
      {
        zone: '頂部與底盤',
        config: '頂部附加複合襯板＋升級防雷腹板',
        keMin: 65,
        keMax: 100,
        ceMin: 260,
        ceMax: 380,
        note: '頂部加強應對攻頂威脅'
      },
      {
        zone: '彈藥儲存防護',
        config: '全隔離尾艙整裝彈倉（31 發）＋上方洩壓門',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '徹底根除挑戰者 2 分裝藥包置於車體內之結構弱點'
      }
    ]
  },
  'leclerc-xlr': {
    scheme: '鈦鋁陶瓷模組化裝甲＋Scorpion 城市強化套件',
    crossSectionNote:
      '勒克萊爾是西方率先全面採用「快速可拆換式模組化裝甲盒」的主力戰車。其裝甲盒內部結合硬化鋼、鈦合金、高強度陶瓷與半反應性聚合物，使總重量能精準維持在 57 噸級高機動力區間，戰損時可於野戰單位直接拆換單一裝甲模組。',
    layers: [
      {
        title: 'Scorpion 強化外掛／格柵模組',
        material: '高硬鋼＋附加反應／反 RPG 格柵套件',
        thicknessLabel: '60–110 mm',
        role: '針對城市與不對稱戰場加掛，阻止 RPG 彈頭觸發或偏轉破甲射流。',
        kind: 'outer'
      },
      {
        title: '可抽換式鈦陶瓷複合裝甲盒',
        material: '鈦合金夾層＋碳化矽陶瓷塊＋膨脹複合層',
        thicknessLabel: '420–500 mm',
        role: '利用鈦合金與陶瓷輕質高強度特性，在較小體積下維持高抗穿深效率。',
        kind: 'core'
      },
      {
        title: '高強度焊接鋼砲塔框架',
        material: '軋壓高強度裝甲鋼',
        thicknessLabel: '70–95 mm',
        role: '支撐 52 倍徑自動裝彈機砲塔並提供全車基礎密封防護。',
        kind: 'backing'
      },
      {
        title: '底盤防雷加強板與防崩落層',
        material: 'XLR 新增防雷底板＋內部芳綸襯墊',
        thicknessLabel: '25–40 mm',
        role: 'XLR 升級重點補強了車底應對簡易爆炸裝置（IED）之耐爆結構。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '鈦陶瓷複合模組化裝甲箱（左右對稱可換）',
        keMin: 780,
        keMax: 890,
        ceMin: 1250,
        ceMax: 1480,
        note: '緊湊型 3 人砲塔降低正面受彈面積'
      },
      {
        zone: '車體首上',
        config: '傾斜複合裝甲盒＋前端防彈蓋板',
        keMin: 580,
        keMax: 680,
        ceMin: 950,
        ceMax: 1150,
        note: '兼顧 57 噸級極致推重比與正面抗打擊'
      },
      {
        zone: '側面與車尾保護',
        config: 'Scorpion 複合側裙＋後方網格防禦套件',
        keMin: 200,
        keMax: 300,
        ceMin: 680,
        ceMax: 920,
        note: 'XLR 明顯改善過去側面與引擎後方防護不足'
      },
      {
        zone: '頂部與底盤',
        config: 'XLR 車底防雷板＋頂部雷射壓制套件',
        keMin: 50,
        keMax: 75,
        ceMin: 200,
        ceMax: 290,
        note: '配備 BARAGE 干擾系統應對遙控炸彈'
      },
      {
        zone: '彈藥儲存防護',
        config: '尾艙 22 發隔離彈帶自動裝彈機＋洩壓蓋',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '待發彈置於後方隔離艙，車體前備彈架另配有防爆外筒'
      }
    ]
  },
  't90m-proryv': {
    scheme: '多層複合基甲＋Relikt（化石）雙層反應裝甲',
    crossSectionNote:
      'T-90M 在焊接砲塔複合基甲外全面披掛俄軍最新一代「Relikt（化石）」模組化爆炸反應裝甲（ERA），結合內置高密度金屬—聚合物「反射板」複合層與車體外側「軟包式反應裝甲袋」及格柵網，可同時對抗動能 APFSDS 與串聯破甲彈頭。',
    layers: [
      {
        title: 'Relikt（化石）爆炸反應裝甲',
        material: '雙向拋板 4S23 爆炸反應裝甲磚',
        thicknessLabel: '75–110 mm',
        role: '面對穿甲彈與串聯彈頭時以雙向高速金屬飛板切割彈桿、打散金屬射流，可降低穿甲彈 30–40% 穿深。',
        kind: 'outer'
      },
      {
        title: '焊接砲塔反射板複合夾層',
        material: '多層硬鋼—高分子彈性體—鋁板膨脹陣列',
        thicknessLabel: '360–440 mm',
        role: '進一步磨蝕並消耗通過反應裝甲後的殘餘穿甲桿動能。',
        kind: 'core'
      },
      {
        title: '高強度焊接裝甲鋼內壁',
        material: '高硬度焊接裝甲鋼',
        thicknessLabel: '80–110 mm',
        role: '構成低矮砲塔本體與抗碎裂結構支撐。',
        kind: 'backing'
      },
      {
        title: '車內全包覆芳綸襯墊與彈藥防護罩',
        material: '複合防崩落襯墊＋轉盤裝甲遮罩',
        thicknessLabel: '20 mm',
        role: 'T-90M 新增轉盤裝甲罩並將非待發彈移入砲塔後方外置隔艙，降低殉爆率。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（焊接結構）',
        config: '複合基甲＋楔形 Relikt 反應裝甲模組',
        keMin: 800,
        keMax: 920,
        ceMin: 1300,
        ceMax: 1520,
        note: '對穿甲彈與破甲彈均具高度複合消減效果'
      },
      {
        zone: '車體首上（68° 大斜角）',
        config: '5 層複合首上甲＋Relikt 雙層反應磚',
        keMin: 720,
        keMax: 840,
        ceMin: 1150,
        ceMax: 1380,
        note: '大傾角與反應磚配合使首上防護極為堅實'
      },
      {
        zone: '側面與引擎艙格柵',
        config: 'Relikt 軟包側甲＋尾部格柵籠裝甲',
        keMin: 180,
        keMax: 280,
        ceMin: 650,
        ceMax: 900,
        note: '軟包反應裝甲大幅涵蓋車體側翼面積'
      },
      {
        zone: '頂部與車底',
        config: '砲塔頂部 Relikt 磚塊＋車底加強防雷',
        keMin: 55,
        keMax: 90,
        ceMin: 260,
        ceMax: 400,
        note: '近期量產型多加裝原廠頂部防無人機傘棚'
      },
      {
        zone: '彈藥隔離設計',
        config: '車底轉盤裝甲罩（22 發）＋砲塔後外置尾艙（10 發）',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '相較 T-72/T-90A 顯著減少散落於乘員室的裸露備彈'
      }
    ]
  },
  't14-armata': {
    scheme: '無人砲塔＋獨立裝甲乘員膠囊＋Malachit 反應裝甲',
    crossSectionNote:
      'T-14 阿瑪塔採用劃時代的「無人砲塔＋前部乘員裝甲膠囊艙」分離構型。3 名乘員坐在車體前端由厚重複合甲與雙重鋼艙壁保護的獨立膠囊中，砲塔則專注容納火砲、感測器與下置彈藥艙，搭配 Malachit（孔雀石）電控反應裝甲與 Afghanit 硬殺傷主動防禦系統。',
    layers: [
      {
        title: 'Malachit（孔雀石）次世代反應裝甲',
        material: '電磁／感應強化雙層反應裝甲模組',
        thicknessLabel: '85–120 mm',
        role: '搭配 Afghanit 主動相控陣雷達攔截，於接觸瞬間破壞高速長桿穿甲彈頭。',
        kind: 'outer'
      },
      {
        title: '前部乘員膠囊複合裝甲壁',
        material: '新世代 44S-SV-Sh 超低溫高強度鋼＋陶瓷複合夾層',
        thicknessLabel: '480–580 mm',
        role: '將全車最厚重的被動防護集中於前部 3 人乘員膠囊艙，確保乘員極限生存。',
        kind: 'core'
      },
      {
        title: '無人砲塔隱身外殼與內部防盾',
        material: '輕量化防彈外罩＋砲尾核心複合裝甲盒',
        thicknessLabel: '60–180 mm',
        role: '縮減砲塔無乘員部位之鋼鐵重量，僅重點保護自動裝彈機與供彈通道。',
        kind: 'backing'
      },
      {
        title: '多層防火隔離內壁',
        material: '雙層裝甲隔艙＋全自動抑爆系統',
        thicknessLabel: '35–50 mm',
        role: '徹底將乘員膠囊與砲彈艙、燃料箱進行物理隔絕。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '前部乘員膠囊車首',
        config: '44S-SV-Sh 多層複合主裝甲＋Malachit 反應磚',
        keMin: 950,
        keMax: 1100,
        ceMin: 1400,
        ceMax: 1700,
        note: '因取消砲塔乘員空間而獲得極厚車首防護餘裕'
      },
      {
        zone: '無人砲塔正面',
        config: '低投影防彈外罩＋火砲核心複合結構',
        keMin: 550,
        keMax: 700,
        ceMin: 900,
        ceMax: 1150,
        note: '外殼遭擊穿不致立即造成乘員傷亡，著重核心設備冗餘'
      },
      {
        zone: '側面防護',
        config: 'Malachit 側翼反應模塊＋Afghanit 攔截涵蓋',
        keMin: 240,
        keMax: 350,
        ceMin: 800,
        ceMax: 1100,
        note: '側翼可抵抗多數輕型與中型反戰車彈藥'
      },
      {
        zone: '頂部與車底',
        config: '雙層防雷底甲＋主動雷達頂部俯仰攔截潛力',
        keMin: 70,
        keMax: 100,
        ceMin: 300,
        ceMax: 450,
        note: '乘員膠囊底部具備獨立緩衝吸能懸吊座椅'
      },
      {
        zone: '彈藥隔離結構',
        config: '無人砲塔下方獨立隔離彈倉（32 發待發）',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '乘員膠囊與彈藥室之間設有重型裝甲防火隔牆'
      }
    ]
  },
  't72b3m': {
    scheme: '冷戰鑄造複合基甲＋Kontakt-5 / Relikt 外掛反應磚',
    crossSectionNote:
      'T-72B3M 延續冷戰晚期 T-72B 的半圓形「多層膨脹反射板」鑄造砲塔，並在砲塔正面與車體周圍加裝楔形 Kontakt-5 重型反應裝甲，2016 年版（B3M）進一步於砲塔側後與車側換裝 Relikt 軟包反應模組與尾部防 RPG 格柵。',
    layers: [
      {
        title: 'Kontakt-5 / Relikt 反應裝甲磚',
        material: '4S22 / 4S23 爆炸反應裝甲層',
        thicknessLabel: '65–90 mm',
        role: '賦予傳統冷戰鑄造砲塔對抗現代穿甲彈與串聯彈頭之基本抵禦能力。',
        kind: 'outer'
      },
      {
        title: '砲塔內部反射板複合夾層',
        material: '鑄造鋼外殼＋交錯超硬鋼片—橡膠膨脹夾層',
        thicknessLabel: '300–360 mm',
        role: '藉由金屬板在受壓後微膨脹切斷進入砲塔腔室的穿甲桿。',
        kind: 'core'
      },
      {
        title: '鑄造鋼內殼與車體背板',
        material: '高強度鑄造／軋壓鋼',
        thicknessLabel: '90–120 mm',
        role: '構成戰車緊湊低矮的車體基本抗彈外框。',
        kind: 'backing'
      },
      {
        title: '車內防崩落基礎襯墊',
        material: '抗輻射／防破片聚乙烯合成內襯（Podboi）',
        thicknessLabel: '15–20 mm',
        role: '兼顧核生化中子屏蔽與內壁基礎防碎裂效果。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '半圓複合鑄造砲塔＋Kontakt-5 楔形磚',
        keMin: 680,
        keMax: 780,
        ceMin: 1050,
        ceMax: 1250,
        note: '反應裝甲磚之間仍有部分無反應空隙（砲盾附近）'
      },
      {
        zone: '車體首上',
        config: '多層鋼—玻璃纖維複合板＋Kontakt-5 磚',
        keMin: 620,
        keMax: 720,
        ceMin: 980,
        ceMax: 1180,
        note: '首上大角度傾角提供穩定基礎等效'
      },
      {
        zone: '車體側面與砲塔側翼',
        config: 'B3M 升級 Relikt 軟包側甲＋後部格柵',
        keMin: 140,
        keMax: 220,
        ceMin: 550,
        ceMax: 800,
        note: '大幅改善早期 T-72 側裙薄弱問題'
      },
      {
        zone: '頂部與車底',
        config: '砲塔頂部 Kontakt-1/5 覆蓋＋20 mm 車底',
        keMin: 40,
        keMax: 60,
        ceMin: 180,
        ceMax: 280,
        note: '面臨攻頂與重型反戰車地雷仍較脆弱'
      },
      {
        zone: '彈藥儲存',
        config: '車底水平轉盤裝彈機（22 發）＋無隔離備彈',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '備彈分散於引擎防火牆前與乘員室，受貫穿後風險較高'
      }
    ]
  },
  'ztz-99a': {
    scheme: '箭鏃楔形複合裝甲＋FY-4 / FY-5 雙防爆炸反應裝甲',
    crossSectionNote:
      '99A 式採用高度模組化的方形焊接砲塔搭配獨特的「箭鏃型」楔形雙防爆炸反應裝甲，在維持 55 噸重量的同時讓正面等效厚度躍升至重裝級水準；車頂更配備極為罕見的「主動雷射壓制系統」，在敵方雷射測距或導引武器鎖定瞬間直接反向發射高能雷射致盲敵方光電系統。',
    layers: [
      {
        title: 'FY-4 / FY-5 雙防爆炸反應裝甲',
        material: '高能雙向飛板模組化反應裝甲塊',
        thicknessLabel: '80–115 mm',
        role: '外置楔形包覆，對穿甲彈動能桿與串聯破甲彈頭均有明顯剪斷與引偏效應。',
        kind: 'outer'
      },
      {
        title: '複合基甲多層吸能核心',
        material: '特種陶瓷矩陣＋多層非金屬複合夾層（NERA）',
        thicknessLabel: '420–500 mm',
        role: '承接反應裝甲削弱後之殘餘穿深能量，確保正面極高防禦餘裕。',
        kind: 'core'
      },
      {
        title: '全焊接高強度砲塔與車首背板',
        material: '高硬度軋壓裝甲鋼結構',
        thicknessLabel: '85–110 mm',
        role: '將早期 99 式鑄造／焊接混合結構進化為一體化模組焊接砲塔。',
        kind: 'backing'
      },
      {
        title: '複合防崩落襯墊與主動光電干擾',
        material: '芳綸防崩落襯墊＋車頂雷射壓制轉塔',
        thicknessLabel: '20 mm',
        role: '兼顧被動破片防護與主動光電反制防禦。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（箭鏃楔形）',
        config: '多層陶瓷複合基甲＋FY-5 楔形反應模組',
        keMin: 860,
        keMax: 980,
        ceMin: 1350,
        ceMax: 1580,
        note: '55 噸級車體中正面防護密度極高'
      },
      {
        zone: '車體首上',
        config: '大傾角複合甲＋FY 系列重型反應裝甲',
        keMin: 700,
        keMax: 820,
        ceMin: 1100,
        ceMax: 1320,
        note: '車首具備快速拆換維修能力'
      },
      {
        zone: '砲塔與車體側面',
        config: '砲塔側面儲物籃與複合板＋車側反應裝甲裙板',
        keMin: 190,
        keMax: 290,
        ceMin: 620,
        ceMax: 880,
        note: '側裙前段大幅加厚以保護駕駛與彈藥區'
      },
      {
        zone: '頂部與車底',
        config: '砲塔頂部局部反應磚＋強化底盤',
        keMin: 55,
        keMax: 85,
        ceMin: 240,
        ceMax: 360,
        note: '搭配毫米波雷達預警與主動煙霧遮蔽'
      },
      {
        zone: '彈藥儲存',
        config: '轉盤自動裝彈機（22 發）＋部分砲塔尾艙結構優化',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '仍採車體下置自動轉盤裝填，配有快速自動抑爆裝置'
      }
    ]
  },
  'ztq-15': {
    scheme: '輕量化鋁／複合基甲＋雙模式可拆裝反應裝甲套件',
    crossSectionNote:
      '15 式為因應海拔 4,500 公尺高原道路與軟土橋樑限重，設計了「基礎型（33 噸）與強化型（36 噸）」模組化防護概念。基礎架構使用高強度鋼、鋁合金與輕質陶瓷複合甲控制車重，進入高威脅裝甲戰場前再於數小時內外掛全套反應裝甲塊與側裙。',
    layers: [
      {
        title: '可快速拆裝之反應／附加模組',
        material: '輕量化雙防爆炸反應裝甲（任務選配掛載）',
        thicknessLabel: '50–80 mm（加掛重裝型時）',
        role: '依戰區公路承重與敵情威脅彈性裝卸，兼顧戰略空運與山地突擊防護。',
        kind: 'outer'
      },
      {
        title: '輕質陶瓷複合裝甲陣列',
        material: '碳化硼／氧化鋁陶瓷瓦片＋複合纖維背層',
        thicknessLabel: '220–290 mm',
        role: '在輕量化約束下攔截中小口徑機砲（30mm）穿甲彈與肩射反戰車火箭。',
        kind: 'core'
      },
      {
        title: '高強度鋼／鋁合金焊接底盤',
        material: '焊接均質鋼＋特種鋁合金結構件',
        thicknessLabel: '45–70 mm',
        role: '保持車體整體剛性與極端崎嶇山地扭轉耐用度。',
        kind: 'backing'
      },
      {
        title: '高原增壓與防崩落內襯',
        material: '三防加壓內襯＋芳綸防崩落層',
        thicknessLabel: '16 mm',
        role: '確保高原低氧環境乘員戰鬥力及內壁破片防護。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（加掛反應甲狀態）',
        config: '楔形輕量化陶瓷複合甲＋反應裝甲塊',
        keMin: 460,
        keMax: 560,
        ceMin: 800,
        ceMax: 1020,
        note: '足以免疫 30–57mm 機砲與常見單兵反裝甲火箭'
      },
      {
        zone: '車體首上',
        config: '大傾角焊接首上＋模組化反應磚',
        keMin: 400,
        keMax: 490,
        ceMin: 720,
        ceMax: 920,
        note: '重裝狀態抗穿深優於早期二代戰車'
      },
      {
        zone: '側面與戰區裙板',
        config: '可加掛側翼反應裝甲塊＋格柵防護',
        keMin: 110,
        keMax: 165,
        ceMin: 450,
        ceMax: 680,
        note: '針對山地伏擊之肩射火箭強化側面防護'
      },
      {
        zone: '頂部與車底',
        config: '輕量化頂甲＋底盤強化鋼板',
        keMin: 35,
        keMax: 55,
        ceMin: 140,
        ceMax: 220,
        note: '配備全方位雷射告警自動連動煙霧彈'
      },
      {
        zone: '彈藥儲存防護',
        config: '砲塔尾艙隔離式自動裝彈機',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '採尾艙隔離裝彈設計，乘員與主要待發彈藥實體分離'
      }
    ]
  },
  'm1a2t-abrams': {
    scheme: 'FMS 先進外銷型非貧鈾複合裝甲＋外掛防護擴充架構',
    crossSectionNote:
      'M1A2T 採用美國對外軍售（FMS）最新一代「先進非貧鈾複合裝甲」（FMS Composite Armor Package），以鎢合金、高密度特種陶瓷與多層聚合物／鋼材取代美軍自用之貧鈾夾層，在完全遵守美國核材料出口法規的同時維持與美軍 M1A2 SEPv2/v3 同等級的抗彈標準。',
    layers: [
      {
        title: '外層高硬度裝甲鋼板',
        material: '多層硬化軋壓鋼板＋選配反應裝甲掛點',
        thicknessLabel: '45–60 mm',
        role: '使來襲高速穿甲彈尖變形並保護內部陶瓷—鎢合金矩陣。',
        kind: 'outer'
      },
      {
        title: 'FMS 非貧鈾重型複合核心',
        material: '高密度鎢合金網格＋特種陶瓷＋NERA 彈性夾層',
        thicknessLabel: '470–590 mm',
        role: '利用鎢合金高質量密度與陶瓷硬度達成接近貧鈾裝甲之正面抗穿深能力。',
        kind: 'core'
      },
      {
        title: '高韌性結構背板',
        material: '均質裝甲鋼背板',
        thicknessLabel: '85–115 mm',
        role: '支撐重型複合裝甲箱並確保整體不崩解。',
        kind: 'backing'
      },
      {
        title: '防崩落內襯與尾艙隔艙門',
        material: '芳綸複合內襯＋電動／氣壓隔離防爆門',
        thicknessLabel: '20 mm',
        role: '保留 M1 系列經典尾艙洩壓安全架構，大幅提升臺灣裝甲兵生存率。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: 'FMS 先進鎢合金／陶瓷複合裝甲',
        keMin: 830,
        keMax: 940,
        ceMin: 1300,
        ceMax: 1550,
        note: '正面可有效抵禦當代多數 125mm APFSDS 射擊'
      },
      {
        zone: '車體首上／首下',
        config: '82° 大傾角首上鋼甲＋下首先進複合裝甲箱',
        keMin: 580,
        keMax: 690,
        ceMin: 920,
        ceMax: 1120,
        note: '因應城鎮與海灘反登陸作戰預留附加反應裝甲接口'
      },
      {
        zone: '側面與重型側裙',
        config: '前段重型彈道側裙＋砲塔側面複合夾層',
        keMin: 210,
        keMax: 320,
        ceMin: 520,
        ceMax: 780,
        note: '可擴充加裝 TUSK 型側面反應瓦片'
      },
      {
        zone: '頂部與車底',
        config: '強化鋼質頂板＋標準厚重底盤',
        keMin: 50,
        keMax: 80,
        ceMin: 170,
        ceMax: 240,
        note: '頂部低姿態 CROWS-LP 遙控站降低車長暴露風險'
      },
      {
        zone: '彈藥儲存防護',
        config: '尾艙隔離彈藥庫＋3 片式上方洩壓裝甲板',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '完整承襲艾布蘭戰車最高規格抗殉爆隔艙保護'
      }
    ]
  },
  'cm11-brave-tiger': {
    scheme: '傳統均質鑄造鋼砲塔＋M60A3 底盤架構',
    crossSectionNote:
      'CM-11 勇虎式結合 M48A5 鑄造砲塔與 M60A3 鑄造／焊接底盤，本質上為第二代全均質鋼裝甲架構，並未內置複合陶瓷層。1990 年代曾測試加裝法製 GIAT 爆炸反應裝甲（ERA）套件以強化正面與側面抗破甲彈能力，但後續因懸吊負荷與成本考量未全面列裝。',
    layers: [
      {
        title: '無固定外掛複合模組（曾測試 ERA）',
        material: '全車基礎均質裝甲鋼（部分試驗車曾掛載法製 ERA 磚）',
        thicknessLabel: '0 mm（量產構型）',
        role: '量產型未配屬固定外掛反應裝甲，維持 50 噸總重與良好河橋通行能力。',
        kind: 'outer'
      },
      {
        title: '主體變截面鑄造鋼裝甲',
        material: '美規高強度鎳鉻鉬鑄造裝甲鋼',
        thicknessLabel: '108–178 mm（砲塔與砲盾弧面）',
        role: '以大弧面鑄造造型促進早期穿甲彈跳彈並提供基本防護。',
        kind: 'backing'
      },
      {
        title: '車底結構鋼板',
        material: '船型軋壓裝甲鋼底板',
        thicknessLabel: '13–19 mm',
        role: '防禦破片與輕型反人員地雷。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面與砲盾',
        config: 'M48A5 圓弧鑄造鋼砲塔（約 178 mm 實體甲）',
        keMin: 210,
        keMax: 270,
        ceMin: 240,
        ceMax: 310,
        note: '可防 30mm 機砲與早期 100mm 砲彈，對現代 125mm 砲彈防護力有限'
      },
      {
        zone: '車體首上（65° 傾斜）',
        config: 'M60A3 109 mm 傾斜鑄造首上（等效約 255 mm）',
        keMin: 235,
        keMax: 265,
        ceMin: 250,
        ceMax: 290,
        note: '首上防護略優於砲塔正面弧面'
      },
      {
        zone: '側面防護',
        config: '51–76 mm 鑄造／軋壓側甲',
        keMin: 70,
        keMax: 105,
        ceMin: 110,
        ceMax: 160,
        note: '無複合側裙，應對單兵反裝甲武器仰賴戰術掩體'
      },
      {
        zone: '頂部與車底',
        config: '25 mm 砲塔頂甲＋19 mm 底盤',
        keMin: 25,
        keMax: 35,
        ceMin: 35,
        ceMax: 55,
        note: '傳統二代戰車標準頂底厚度'
      },
      {
        zone: '彈藥儲存',
        config: '車體前部與砲塔座圈周邊傳統彈架',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '無隔離洩壓艙設計，倚賴 M1A2T 接替一線高威脅突擊任務'
      }
    ]
  },
  'type-10': {
    scheme: '奈米結晶鋼＋輕量化模組化陶瓷複合裝甲',
    crossSectionNote:
      '10 式在 44 噸極致輕量化限制下達成高防護的關鍵，在於日本自主研發的「高硬度奈米結晶鋼」與「可拆式模組化陶瓷複合裝甲」。標準運輸狀態（40–44 噸）可拆除部分側裙與外掛模組輕鬆通過日本橋樑，進入戰備狀態（48 噸）則裝回全套陶瓷附加塊並配備主動雷射預警反制。',
    layers: [
      {
        title: '可拆式模組化外掛裝甲箱',
        material: '輕質高強奈米鋼外殼＋陶瓷附加模組（44t → 48t 擴充）',
        thicknessLabel: '70–110 mm',
        role: '於車體兩側與砲塔外圍提供快速抽換之彈道擴充能力。',
        kind: 'outer'
      },
      {
        title: '先進複合陶瓷裝甲核心',
        material: '碳化矽陶瓷＋輕質複合高分子夾層（NERA）',
        thicknessLabel: '350–430 mm',
        role: '重點集中於砲塔與車首 60 度正前方弧面，確保抵禦 120mm 級主砲威脅。',
        kind: 'core'
      },
      {
        title: '奈米結晶鋼結構基體',
        material: '日本三菱特種高硬度奈米級均質裝甲鋼',
        thicknessLabel: '65–90 mm',
        role: '較傳統 RHA 裝甲鋼減重約 15–20% 卻擁有更高抗穿深與抗脆裂表現。',
        kind: 'backing'
      },
      {
        title: '自動防崩落與全向液壓避彈姿態',
        material: '複合纖維防崩落內襯＋全方位雷射警告聯動煙霧',
        thicknessLabel: '18 mm',
        role: '結合主動液壓懸吊「低姿態隱蔽」減少受彈面積並截留內部碎屑。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（緊湊型配置）',
        config: '奈米結晶鋼＋先進陶瓷複合模組',
        keMin: 780,
        keMax: 880,
        ceMin: 1200,
        ceMax: 1420,
        note: '體積緊湊且正面集中防護效率極高'
      },
      {
        zone: '車體首上',
        config: '大傾角奈米鋼＋前部複合插槽',
        keMin: 600,
        keMax: 700,
        ceMin: 950,
        ceMax: 1150,
        note: '結合懸吊俯仰可進一步加大入射角度'
      },
      {
        zone: '側面與儲物箱防護',
        config: '48 噸重裝模式可加掛強化複合側裙與砲塔側甲',
        keMin: 170,
        keMax: 250,
        ceMin: 560,
        ceMax: 820,
        note: '標準 44 噸型側面以抗機砲與破片為主'
      },
      {
        zone: '頂部與底盤',
        config: '奈米鋼頂甲＋防雷強化底盤',
        keMin: 45,
        keMax: 70,
        ceMin: 180,
        ceMax: 260,
        note: '全周雷射預警系統可於 0.2 秒內發射紅外遮蔽煙幕'
      },
      {
        zone: '彈藥儲存防護',
        config: '砲塔尾艙 14 發自動裝彈機隔離艙＋洩壓板',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '待發彈置於後方具洩壓設計之獨立隔艙'
      }
    ]
  },
  'type-90': {
    scheme: '垂直空間複合陶瓷甲＋北方重防禦構型',
    crossSectionNote:
      '90 式針對冷戰末期蘇聯 T-80 / 125mm 主砲威脅設計，其砲塔正面外廓雖接近垂直平面（近似早期豹 2A4 構型），但內部嵌入厚實的日本京瓷（Kyocera）氧化鋁／碳化矽陶瓷複合模組與雙層高硬度鋼板空間裝甲，著重於正面決戰抗穿能力。',
    layers: [
      {
        title: '前部硬化鋼空間外層',
        material: '高硬度裝甲鋼外殼',
        thicknessLabel: '45–55 mm',
        role: '使敵方長桿穿甲彈觸發初期偏斜與衝擊消能。',
        kind: 'outer'
      },
      {
        title: '日本國產陶瓷複合核心',
        material: '高純度特種陶瓷塊＋金屬膨脹吸能空間層',
        thicknessLabel: '400–470 mm',
        role: '針對冷戰 125mm 穿甲彈設計的高密度垂直複合陣列。',
        kind: 'core'
      },
      {
        title: '焊接鋼結構主背板',
        material: '高韌性軋壓裝甲鋼',
        thicknessLabel: '80–100 mm',
        role: '支撐垂直平面砲塔與砲盾機械結構。',
        kind: 'backing'
      },
      {
        title: '乘員隔離與防崩落內襯',
        material: '防崩落內襯＋尾艙自動裝彈隔門',
        thicknessLabel: '18 mm',
        role: '隔離待發砲彈並截留內部金屬碎片。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '垂直空間鋼＋高密度陶瓷複合甲',
        keMin: 700,
        keMax: 800,
        ceMin: 1100,
        ceMax: 1300,
        note: '服役初期即具備正面抵禦 120mm 級穿甲彈實測紀錄'
      },
      {
        zone: '車體首上',
        config: '大角度傾斜焊接鋼＋前段複合模組',
        keMin: 560,
        keMax: 650,
        ceMin: 880,
        ceMax: 1050,
        note: '首上表現優異但下首空間較薄弱'
      },
      {
        zone: '側面防護',
        config: '基礎均質側甲＋橡膠／鋼複合側裙',
        keMin: 140,
        keMax: 210,
        ceMin: 420,
        ceMax: 620,
        note: '重量集中於正面，側面不如西方後期三代半厚重'
      },
      {
        zone: '頂部與底盤',
        config: '標準三代鋼質頂蓋與底盤',
        keMin: 40,
        keMax: 65,
        ceMin: 140,
        ceMax: 210,
        note: '缺乏主動防禦或大規模現代化頂部附加甲'
      },
      {
        zone: '彈藥儲存防護',
        config: '尾艙 18 發機械自動裝彈機隔離艙＋洩壓頂蓋',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '日本早於 1990 年即標準配置尾艙防爆隔艙'
      }
    ]
  },
  'k2-black-panther': {
    scheme: '國產 NERA 複合甲＋可選配 ERA 反應與 KAPS 主動防禦',
    crossSectionNote:
      'K2 黑豹採用韓國國防科學研究所（ADD）研製的先進非爆炸反應裝甲（NERA）與碳化矽複合模組，在 55 噸重量限制內將正面防護力極大化；砲塔與車體側面可依戰區需要外掛模組化爆炸反應裝甲（ERA），波蘭版 K2PL 更將進一步加厚車側與車底防雷配置。',
    layers: [
      {
        title: '外掛 ERA／軟殺傷干擾預警層',
        material: '高硬鋼外層＋側面／頂部選配爆炸反應裝甲磚',
        thicknessLabel: '55–90 mm',
        role: '搭配毫米波雷達告警自動射出干擾煙霧彈，並可加掛 ERA 抗串聯彈頭。',
        kind: 'outer'
      },
      {
        title: 'ADD 特種陶瓷＋NERA 複合核心',
        material: '碳化矽陶瓷陣列＋高韌性聚合物膨脹夾層',
        thicknessLabel: '430–520 mm',
        role: '針對高初速 120/125mm 長桿穿甲彈設計的多層傾斜剪斷結構。',
        kind: 'core'
      },
      {
        title: '高強度焊接裝甲鋼背板',
        material: 'POSCO 特種均質高強度鋼',
        thicknessLabel: '80–105 mm',
        role: '支撐緊湊型 3 人自動裝彈機砲塔。',
        kind: 'backing'
      },
      {
        title: '芳綸防崩落襯墊與防雷強化',
        material: '全艙纖維內襯＋底盤防雷結構',
        thicknessLabel: '20 mm',
        role: '保護 3 名車組員免受內壁碎裂與底部爆震波威脅。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '楔形碳化矽陶瓷＋NERA 複合裝甲',
        keMin: 860,
        keMax: 960,
        ceMin: 1380,
        ceMax: 1580,
        note: '測試指標可正面抗衡 120mm L/55 穿甲彈'
      },
      {
        zone: '車體首上',
        config: '大傾角複合裝甲箱',
        keMin: 670,
        keMax: 760,
        ceMin: 1050,
        ceMax: 1260,
        note: '配合液氣壓懸吊可進一步縮小低姿態正投影'
      },
      {
        zone: '側面與戰區擴充甲',
        config: '前段複合側裙＋中後段可掛裝 ERA 模塊',
        keMin: 190,
        keMax: 290,
        ceMin: 680,
        ceMax: 920,
        note: 'K2PL 型計畫再行加厚側面與加長車體'
      },
      {
        zone: '頂部與車底',
        config: '砲塔頂部附加 ERA 模組＋底盤防雷板',
        keMin: 55,
        keMax: 85,
        ceMin: 260,
        ceMax: 380,
        note: '具備選配 KAPS 硬殺傷主動防禦之整合能力'
      },
      {
        zone: '彈藥儲存防護',
        config: '尾艙 16 發隔離式自動裝彈機＋上方洩壓門',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '尾艙採防爆隔離，車體備彈設有阻燃隔離套'
      }
    ]
  },
  'merkava-mk4m': {
    scheme: '前置引擎物理防護＋高傾斜模組複合甲＋Trophy 硬殺傷 APS',
    crossSectionNote:
      '梅卡瓦 Mk.4M 擁有全球最獨特的「生存力優先」結構剖面：砲塔頂部與側翼幾乎全由數十塊可單獨更換的球面／楔形模組化複合裝甲包覆，而車體正面更破格將 1,500 馬力柴油引擎與變速箱置於車頭充當厚實的多層物理緩衝盾，外加實戰驗證率最高之「戰利品（Trophy）」硬殺傷主動防禦系統。',
    layers: [
      {
        title: '戰利品（Trophy）主動硬殺傷防線',
        material: '4 面 EL/M-2133 相控陣雷達＋雙向 MEFP 攔截彈',
        thicknessLabel: '360° 主動攔截半徑（車外數公尺）',
        role: '在反戰車火箭與導引飛彈命中裝甲前即以爆炸成型破片將其凌空攔截摧毀。',
        kind: 'outer'
      },
      {
        title: '全包覆斜角模組化複合裝甲',
        material: '多層硬化鋼—橡膠—特殊複合填充物（含頂蓋特厚模組）',
        thicknessLabel: '450–560 mm（楔形模組深度）',
        role: '任何單一模組戰損後可直接以螺絲拆卸替換，並針對城鎮頂部與側面提供極大包覆率。',
        kind: 'core'
      },
      {
        title: '前置動力艙物理盾牌（車首獨特結構）',
        material: '複合首上外甲＋1500hp 發動機／變速箱＋雙層防火隔離牆',
        thicknessLabel: '相當於額外 900+ mm 物理吸能緩衝',
        role: '即使車首遭高威力穿甲彈貫穿，引擎本體與重型隔牆也能徹底阻絕彈芯進入乘員室。',
        kind: 'backing'
      },
      {
        title: '高強度防雷腹板與乘員保護襯墊',
        material: '獨立 V 型／多層鋼板底盤＋減震吊掛座椅',
        thicknessLabel: '60–110 mm（底盤防雷結構）',
        role: '有效承受高當量戰車雷與 IED 爆震，車尾雙門可協助緊急撤離與傷患運輸。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面與楔形頂蓋',
        config: '大傾斜厚重模組化複合裝甲＋Trophy 主動防護',
        keMin: 880,
        keMax: 1000,
        ceMin: 1450,
        ceMax: 1750,
        note: '楔形砲塔面積寬闊，極度強化防攻頂與高射角抗擊'
      },
      {
        zone: '車體首上（前置引擎架構）',
        config: '複合前裝甲＋前置 1500hp 動力艙＋隔離防火牆',
        keMin: 780,
        keMax: 920,
        ceMin: 1200,
        ceMax: 1450,
        note: '乘員存活率考量極高，車首被貫穿時引擎吸收致命殺傷力'
      },
      {
        zone: '砲塔與車體側面',
        config: '厚重模組化側甲＋重型彈道側裙＋鐵球鏈幕',
        keMin: 240,
        keMax: 350,
        ceMin: 900,
        ceMax: 1250,
        note: '加上 Trophy 硬殺傷系統對側面 ATGMs / RPG 防禦極強'
      },
      {
        zone: '砲塔頂部與車底防雷',
        config: '特厚頂部模組化裝甲＋附加 V 型防雷底板',
        keMin: 80,
        keMax: 120,
        ceMin: 350,
        ceMax: 520,
        note: '頂部裝甲厚度為全球現役重型戰車中之佼佼者'
      },
      {
        zone: '彈藥儲存防護',
        config: '個別防火阻燃裝甲容器（置於砲塔尾及低位安全區）',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '每發砲彈均有獨立阻燃外筒，降低連鎖殉爆機率'
      }
    ]
  },
  'c1-ariete-c2': {
    scheme: '中等重量傾斜複合甲＋PSO / WAR 模組化雙套件',
    crossSectionNote:
      '公羊主力戰車為了滿足義大利山岳橋樑 54 噸級運輸限制，本體採用較精簡的傾斜陶瓷複合裝甲；當進入高強度戰區或城市作戰時，可分別掛載側重反 RPG 的 PSO（和平維持）厚重側甲套件，或側重正面抗動能穿甲彈的 WAR（戰爭型）前置複合附加模組。',
    layers: [
      {
        title: 'PSO / WAR 任務外掛模組',
        material: '可拆式高強鋼複合側裙與砲塔楔形外掛塊',
        thicknessLabel: '65–110 mm（掛載模組時）',
        role: '將 54 噸基礎車體擴充至近 62 噸重裝水準，補強側面與正面。',
        kind: 'outer'
      },
      {
        title: '斜角複合主裝甲層',
        material: '高硬度鋼＋陶瓷—聚合物夾層（NERA）',
        thicknessLabel: '370–440 mm',
        role: '吸收正面穿甲桿與破甲彈射流。',
        kind: 'core'
      },
      {
        title: '焊接裝甲鋼主體結構',
        material: '義製高韌性軋壓裝甲鋼',
        thicknessLabel: '75–95 mm',
        role: '維持砲塔框架與車首整體抗彈性。',
        kind: 'backing'
      },
      {
        title: 'C2 升級底盤防雷與內襯',
        material: '防崩落纖維內襯＋C2 新增防雷加固結構',
        thicknessLabel: '18–25 mm',
        role: 'C2 計畫強化了內壁保護並將原本脆弱的動力與履帶系統全面汰新。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（含 WAR 套件）',
        config: '傾斜複合裝甲＋WAR 戰爭附加模組',
        keMin: 720,
        keMax: 840,
        ceMin: 1120,
        ceMax: 1360,
        note: '裸車防護較薄弱，加裝 WAR 後達主流三代半水準'
      },
      {
        zone: '車體首上',
        config: '大角度焊接鋼＋複合前甲板',
        keMin: 560,
        keMax: 660,
        ceMin: 880,
        ceMax: 1080,
        note: 'C2 升級維持既有輪廓並增強耐衝擊性'
      },
      {
        zone: '側面防護（含 PSO 套件）',
        config: '基礎側裙＋PSO 厚重側面複合模組',
        keMin: 180,
        keMax: 270,
        ceMin: 600,
        ceMax: 850,
        note: 'PSO 套件大幅降低側面 RPG 貫穿風險'
      },
      {
        zone: '頂部與底盤',
        config: '標準頂蓋＋C2 底盤附加抗爆強化',
        keMin: 45,
        keMax: 70,
        ceMin: 180,
        ceMax: 260,
        note: '搭配四組煙霧發射器與雷射告警'
      },
      {
        zone: '彈藥儲存',
        config: '砲塔尾艙隔離架（15 發）＋車體低位備彈',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '保有尾艙洩壓概念，C2 進一步優化內部防火系統'
      }
    ]
  },
  'arjun-mk1a': {
    scheme: '印度自研坎昌（Kanchan）重型陶瓷複合甲＋ERA',
    crossSectionNote:
      '阿瓊 Mk.1A 之所以重達 68.5 噸，主因在於印度國防冶金研究實驗室（DMRL）打造的「坎昌（Kanchan）」超厚重模組化複合裝甲，其內部將蜂巢狀氧化鋁陶瓷磚夾於鋼板、碳纖維與橡膠彈性層之間，Mk.1A 並追加了前緣與砲塔側面爆炸反應裝甲塊及 ALWCS 雷射預警系統。',
    layers: [
      {
        title: 'Mk.1A 外掛爆炸反應裝甲層',
        material: '印度自製雙防 ERA 反應裝甲塊',
        thicknessLabel: '70–95 mm',
        role: '覆蓋砲塔正面側緣與車首易受彈區域，抑制聚能破甲與削弱動能桿。',
        kind: 'outer'
      },
      {
        title: '坎昌（Kanchan）複合裝甲核心',
        material: '蜂巢陶瓷磚＋強化玻纖／芳綸夾層＋多層鋼板',
        thicknessLabel: '480–580 mm',
        role: '實測可多次承受 120mm / 125mm 穿甲彈近距離直擊而不崩塌。',
        kind: 'core'
      },
      {
        title: '極厚重軋壓焊接鋼框架',
        material: '印度特種高硬度裝甲鋼',
        thicknessLabel: '90–120 mm',
        role: '賦予阿瓊龐大寬體砲塔堅固的背板支撐。',
        kind: 'backing'
      },
      {
        title: '全車防崩落內襯與沙漠隔熱層',
        material: '複合防碎裂內襯＋車內導航空調保溫結構',
        thicknessLabel: '22 mm',
        role: '在塔爾沙漠 50°C 高溫下同時保障電子儀器壽命與內壁抗震碎。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面（寬大垂直構型）',
        config: '坎昌複合裝甲模組＋Mk.1A 附加反應磚',
        keMin: 800,
        keMax: 920,
        ceMin: 1250,
        ceMax: 1500,
        note: '砲手主瞄準鏡凹槽區面積較大，Mk.1A 透過幾何調整減小弱點'
      },
      {
        zone: '車體首上',
        config: '大傾角焊接首上＋坎昌複合盒＋ERA',
        keMin: 640,
        keMax: 750,
        ceMin: 1000,
        ceMax: 1220,
        note: '配合寬履帶與重甲設計適應邊境對峙'
      },
      {
        zone: '側面與裙板',
        config: '重型複合側裙＋砲塔側邊儲物／ERA 保護',
        keMin: 200,
        keMax: 300,
        ceMin: 650,
        ceMax: 900,
        note: '極端車寬（3.86m）使側翼空間充裕但受限鐵路運輸'
      },
      {
        zone: '頂部與車底',
        config: 'Mk.1A 強化砲塔頂部裝甲＋防地雷底板',
        keMin: 55,
        keMax: 85,
        ceMin: 220,
        ceMax: 320,
        note: '結合 ALWCS 雷射告警自動施放多頻譜煙幕'
      },
      {
        zone: '彈藥儲存防護',
        config: '砲塔尾艙隔離彈藥櫃＋自動滅火與洩壓板',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '採用西方風格的隔離儲彈安全設計'
      }
    ]
  },
  'altay-t1': {
    scheme: 'Roketsan 複合裝甲＋ERA＋AKKOR 360° 硬殺傷主動防禦',
    crossSectionNote:
      '土耳其阿勒泰由國防大廠 Roketsan 專責打造複合與反應混合防護體系，砲塔輪廓明顯較其參考藍本 K2 更為寬厚，以容納更大厚度的非金屬陶瓷複合層與側翼防 RPG 反應裝甲；量產 T1/T2 構型更全面標準配備土耳其自研之 AKKOR 主動防禦系統應對中東實戰高威脅。',
    layers: [
      {
        title: 'AKKOR 主動攔截＋Roketsan ERA 雙重外層',
        material: 'AKKOR 360° 雷達硬殺傷系統＋Roketsan 雙防反應磚',
        thicknessLabel: '80–120 mm（被動外掛層）',
        role: '先由 AKKOR 發射爆破攔截彈凌空摧毀來襲飛彈，漏網威脅再由反應磚抵銷。',
        kind: 'outer'
      },
      {
        title: 'Roketsan 陶瓷—碳硼複合核心',
        material: '氧化鋁／碳化矽陶瓷＋金屬聚合物 NERA 夾層',
        thicknessLabel: '460–550 mm',
        role: '深厚的前部複合模組提供抗高穿深動能穿甲彈能力。',
        kind: 'core'
      },
      {
        title: '加厚型焊接裝甲鋼主體',
        material: '土耳其特種高韌性均質鋼',
        thicknessLabel: '85–110 mm',
        role: '支撐 4 人寬敞砲塔與尾艙隔艙安全空間。',
        kind: 'backing'
      },
      {
        title: '全方位防崩落與三防內襯',
        material: '複合纖維防崩落內襯＋加強防雷底盤',
        thicknessLabel: '22 mm',
        role: '針對中東敘利亞／伊拉克邊境 IED 與反戰車伏擊教訓強化底盤與內壁。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: 'Roketsan 厚重複合甲＋AKKOR APS 覆蓋',
        keMin: 880,
        keMax: 990,
        ceMin: 1420,
        ceMax: 1680,
        note: '正面複合模組比 K2 更厚實以彌補非自動裝彈之寬體輪廓'
      },
      {
        zone: '車體首上與首下',
        config: '複合裝甲首上＋下首附加反應裝甲塊',
        keMin: 680,
        keMax: 780,
        ceMin: 1100,
        ceMax: 1320,
        note: '特別強化車首下部抵禦地雷與低彈道飛彈'
      },
      {
        zone: '側面與側翼延伸',
        config: '大面積 Roketsan ERA 側裙＋後部防 RPG 格柵',
        keMin: 220,
        keMax: 330,
        ceMin: 820,
        ceMax: 1100,
        note: '吸取豹 2A4 在敘利亞實戰教訓，側翼防護密度極高'
      },
      {
        zone: '頂部與車底',
        config: 'AKKOR 頂向雷達涵蓋＋加強防雷底板',
        keMin: 65,
        keMax: 95,
        ceMin: 300,
        ceMax: 440,
        note: '具備一定抗攻頂與高強度抗地雷能力'
      },
      {
        zone: '彈藥儲存防護',
        config: '尾艙隔離彈藥庫＋自動洩壓頂板',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '40 發彈藥主要配置於隔離與防火結構中'
      }
    ]
  },
  'strv-122': {
    scheme: '豹 2A5 強化版＋瑞典全頂部／車首加厚複合套件＋Barracuda 匿蹤',
    crossSectionNote:
      'Strv 122 雖然外觀接近德國豹 2A5/A6，但瑞典軍方在採購時額外斥資針對「北歐森林近距離攻頂伏擊」進行深度結構增甲：不僅在車首安裝大面積厚實複合裝甲塊，更替換了砲塔頂蓋，全面加厚乘員艙頂板與外覆 SAAB Barracuda 多頻譜熱偽裝系統。',
    layers: [
      {
        title: '空心楔形外甲＋Barracuda 多頻譜外衣',
        material: '雙層空間鋼楔形塊＋熱紅外／雷達吸收偽裝覆層',
        thicknessLabel: '320–400 mm（楔形空間深度）',
        role: '既透過空間斜甲折斷來襲穿甲桿，亦將熱成像特徵壓低至與背景森林融合。',
        kind: 'outer'
      },
      {
        title: '加強型車首／砲塔複合主裝甲',
        material: '德國 MEXAS / 複合陶瓷—彈性體陣列',
        thicknessLabel: '440–510 mm',
        role: '瑞典專屬加厚的車首正面與砲塔核心保護層。',
        kind: 'core'
      },
      {
        title: '頂部專屬加厚複合頂蓋（Strv 122 特色）',
        material: '高強度鋼—複合抗攻頂襯層（覆蓋車長／砲手艙蓋周圍）',
        thicknessLabel: '75–110 mm',
        role: '遠厚於原版豹 2A5 的頂部裝甲，可直接抵禦集束炸彈子彈藥與輕型攻頂火箭。',
        kind: 'backing'
      },
      {
        title: '122B 防雷腹板與內壁防崩落層',
        material: 'Strv 122B 附加 AMAP-M 防雷底板＋內部防碎裂襯墊',
        thicknessLabel: '25–45 mm',
        role: '有效強化北歐林道地雷抗爆性與乘員內壁安全。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '豹 2A5 楔形空間模組＋複合主甲',
        keMin: 860,
        keMax: 960,
        ceMin: 1380,
        ceMax: 1620,
        note: 'Strv 123A 計畫正同步升級至長倍徑 L/55 與新式防禦'
      },
      {
        zone: '車體首上（瑞典專屬強化）',
        config: '大面積附加複合裝甲模組（較原廠 2A5 更厚）',
        keMin: 700,
        keMax: 800,
        ceMin: 1100,
        ceMax: 1320,
        note: '早在 1990 年代末即領先德軍 2A7 完成車首補強'
      },
      {
        zone: '側面與車頂防攻頂',
        config: '複合側裙＋全車特厚頂蓋防護套件',
        keMin: 220,
        keMax: 320,
        ceMin: 620,
        ceMax: 880,
        note: '砲塔頂部針對攻頂彈藥之防護在同代車中極為突出'
      },
      {
        zone: '車底防雷（122B 構型）',
        config: '附加防雷腹板＋乘員懸吊隔離腳踏',
        keMin: 65,
        keMax: 100,
        ceMin: 240,
        ceMax: 350,
        note: '在烏克蘭戰場承受多次反戰車地雷與無人機擊中仍保全乘員'
      },
      {
        zone: '彈藥儲存防護',
        config: '尾艙 15 發洩壓隔離倉＋車體防火隔套',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '標準德國豹 2 尾艙洩壓安全機構'
      }
    ]
  },
  't84-oplot': {
    scheme: 'Duplet（雙重）雙層切割式 ERA＋全焊接砲塔＋Varta 光電干擾',
    crossSectionNote:
      'T-84M 堡壘捨棄蘇聯傳統鑄造砲塔，改用強度更均勻的「全焊接鋼—陶瓷複合砲塔」，並在外層披掛烏克蘭原創的「Duplet（雙重）」雙層反應裝甲模組。Duplet 內部並非單層爆炸拋板，而是將複數微型線性聚能切割裝藥錯位堆疊，能將高速穿甲彈桿剪碎成數段，大幅提升對串聯彈頭與 APFSDS 的雙重克制能力。',
    layers: [
      {
        title: 'Duplet（雙重）雙層聚能切割反應裝甲',
        material: '烏克蘭微電子防禦中心雙層 Nozh（利刃）線性聚能模組',
        thicknessLabel: '110–145 mm',
        role: '觸發時產生精確交錯的微型聚能切割刀片，同時擊碎串聯彈頭前級／主級與 APFSDS 長桿。',
        kind: 'outer'
      },
      {
        title: '全焊接砲塔陶瓷複合夾層',
        material: '高強度鋼—氧化鋁陶瓷球／聚氨酯複合填充',
        thicknessLabel: '360–430 mm',
        role: '承接經 Duplet 切割斷裂後之殘餘彈體碎片。',
        kind: 'core'
      },
      {
        title: '高強度焊接裝甲鋼內壁',
        material: '電渣重熔（ESR）高純度裝甲鋼',
        thicknessLabel: '80–105 mm',
        role: '利用電渣重熔鋼極低雜質特性提供優異抗衝擊韌性。',
        kind: 'backing'
      },
      {
        title: 'Varta 光電干擾與防崩落內襯',
        material: '芳綸防崩落襯墊＋Varta 紅外干擾燈／雷射告警',
        thicknessLabel: '20 mm',
        role: '結合被動內襯保護與主動致盲反戰車飛彈導引頭。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: '焊接陶瓷複合基甲＋Duplet 雙層反應模組',
        keMin: 820,
        keMax: 940,
        ceMin: 1320,
        ceMax: 1560,
        note: '雙層 Nozh 切割設計對長桿穿甲彈削弱率極高'
      },
      {
        zone: '車體首上',
        config: '複合首上基甲＋Duplet 重型前裝甲模組',
        keMin: 740,
        keMax: 860,
        ceMin: 1200,
        ceMax: 1420,
        note: '車首防護在蘇系衍生車型中名列前茅'
      },
      {
        zone: '側面防護',
        config: '全覆蓋 Duplet 厚重側裙＋砲塔側面反應磚',
        keMin: 210,
        keMax: 310,
        ceMin: 760,
        ceMax: 1050,
        note: '厚實側裙涵蓋履帶上方極大面積'
      },
      {
        zone: '頂部與車底',
        config: '砲塔頂部 Nozh 反應甲覆蓋＋防雷底盤',
        keMin: 50,
        keMax: 80,
        ceMin: 240,
        ceMax: 350,
        note: 'Varta 系統可自動向來襲雷射方位發射遮蔽氣溶膠'
      },
      {
        zone: '彈藥儲存設計',
        config: '6ETs 轉盤自動裝彈機（28 發）＋後方裝甲備彈箱',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '延續 T-80UD 垂直立式彈藥轉盤構型'
      }
    ]
  },
  'pt91-twardy': {
    scheme: '蘇系基甲＋394 塊 ERAWA-1 / ERAWA-2 無縫反應裝甲',
    crossSectionNote:
      '波蘭 PT-91 堅韌式在授權生產的 T-72M1 鑄造複合基甲外，鋪設了高達 394 塊由波蘭軍工科技研究院（WITU）自主開發的「ERAWA」反應裝甲磚。相較於俄製 Kontakt-1 磚塊之間存在較大縫隙，ERAWA 磚設計極為緊密幾乎零間隙，並於 ERAWA-2 中採用雙層裝藥與防雷達吸波塗層。',
    layers: [
      {
        title: 'ERAWA-1 / ERAWA-2 無縫反應裝甲陣列',
        material: '394 塊高密度貼合式雙層爆炸反應磚＋吸波塗層',
        thicknessLabel: '55–85 mm',
        role: '幾乎消除反應磚之間的物理接縫漏洞，可抵抗單級與部分串聯破甲彈頭。',
        kind: 'outer'
      },
      {
        title: 'T-72M1 砲塔石英砂／複合基甲',
        material: '鑄造鋼外殼＋內部燒結石英砂／複合夾層',
        thicknessLabel: '260–320 mm',
        role: '冷戰經典低成本複合填充結構，提供基礎抗破甲與動能緩衝。',
        kind: 'core'
      },
      {
        title: '鑄造／軋壓鋼內殼',
        material: '高強度裝甲鋼結構',
        thicknessLabel: '80–105 mm',
        role: '承受反應磚引爆衝擊與保持低矮車身剛性。',
        kind: 'backing'
      },
      {
        title: 'Obra-3 預警系統與輻射內襯',
        material: 'Podboi 合成內襯＋Obra-3 雷射告警煙霧陣列',
        thicknessLabel: '16 mm',
        role: '被雷射瞄準時在數百毫秒內自動釋放多光譜煙霧阻斷導引。',
        kind: 'spall'
      }
    ],
    zones: [
      {
        zone: '砲塔正面',
        config: 'T-72M1 石英砂基甲＋ERAWA-2 無縫反應磚',
        keMin: 520,
        keMax: 610,
        ceMin: 860,
        ceMax: 1050,
        note: '相較原版 T-72M1 抗破甲彈能力提升約 50–70%'
      },
      {
        zone: '車體首上',
        config: '鋼—玻璃纖維複合首上＋ERAWA-2 反應磚',
        keMin: 500,
        keMax: 590,
        ceMin: 820,
        ceMax: 1000,
        note: '可有效抵禦常見單兵反裝甲飛彈與早期 125mm 砲彈'
      },
      {
        zone: '側面與裙板',
        config: '加厚鋼質側裙＋ERAWA 側翼模組',
        keMin: 120,
        keMax: 185,
        ceMin: 460,
        ceMax: 680,
        note: '前段側裙掛載反應磚改善側前方伏擊生存率'
      },
      {
        zone: '頂部與車底',
        config: '砲塔頂部局部 ERAWA 覆蓋＋傳統 20 mm 車底',
        keMin: 35,
        keMax: 55,
        ceMin: 160,
        ceMax: 250,
        note: '防雷與防重型攻頂能力受限於冷戰原始底盤'
      },
      {
        zone: '彈藥儲存',
        config: '轉盤自動裝彈機（22 發）＋車體備彈架',
        keMin: 0,
        keMax: 0,
        ceMin: 0,
        ceMax: 0,
        note: '保留原 T-72 轉盤結構，現由 K2 與 M1A2 SEPv3 逐步接替'
      }
    ]
  }
};
