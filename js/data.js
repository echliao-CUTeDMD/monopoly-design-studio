/* ==========================================================================
   data.js — 8 大教學章節、3 套完整主題大富翁範本、檢核清單與參考影音
   ========================================================================== */

window.STUDIO_DATA = (() => {
  // 顏色群組色碼表
  const GROUP_COLORS = {
    corner: "#f3c95f",
    brown: "#a47148",
    sky: "#56a8c7",
    pink: "#d4739a",
    orange: "#e88d3a",
    red: "#d6514b",
    yellow: "#e5be3b",
    green: "#3e9668",
    navy: "#3d5a99",
    event: "#8b6cc1",
    tax: "#7a8691"
  };

  // ==================== 三套完整主題大富翁範本 ====================
  const THEME_PRESETS = {
    campus: {
      id: "campus",
      badge: "🏫 校園主題範本",
      accent: "#25708a",
      name: "《學分大作戰：畢業不延畢》",
      tagline: "把大學四年濃縮成 25 分鐘：搶選熱門教室、撐過期中補考、用社團人脈制霸校園！",
      targetAudience: "高中／大學新生破冰、設計系專題課程（2–4 人，25–35 分鐘）",
      currency: "學分幣",
      currencyUnit: "CP",
      startCash: 1500,
      passGoReward: 300,
      houseCostBase: 150,
      winCondition: "採「12 回合定時結算制」：第 12 回合結束時，總資產（現金＋校舍地產＋升級設備）最高者獲頒榮譽畢業證書！若有人中途破產，改領「助學貸款 400 CP」繼續遊玩（不淘汰出局）。",
      modernRules: [
        "【防拖戲】固定 12 回合結算，絕不打 3 小時延長賽。",
        "【降運氣】每回合擲「兩顆 6 面骰」任選其中一顆步數前進（雙骰擇一）。",
        "【角色差異】每位玩家擁有 1 個每場可用 2 次的「校園主動技能」。",
        "【無淘汰】破產者領取助學金 400 CP 並交出 1 棟建築，全程參與不無聊！"
      ],
      characters: [
        { name: "學霸班代", icon: "🎓", color: "#25708a", skill: "【重點筆記】抽到機會／命運卡不滿意時，可重抽一次（每場 2 次）。", promptRole: "cute stylized college honor student wearing graduation cap and oversized thick glasses holding a chunky notebook" },
        { name: "社團社長", icon: "🎸", color: "#d6514b", skill: "【社費贊助】升級校園設施（蓋房子）費用享 8 折優惠。", promptRole: "stylized energetic college club president wearing hoodie holding a chunky thick acoustic guitar tucked close to chest" },
        { name: "系隊隊長", icon: "🏀", color: "#e88d3a", skill: "【衝刺體力】擲完骰子後，可選擇前進步數 +1 或 -1（每場 3 次）。", promptRole: "chunky heroic college varsity captain wearing letterman jacket holding a basketball firmly against hip" },
        { name: "創客宅神", icon: "🤖", color: "#3e9668", skill: "【接案打工】每次踩到免費園遊會或經過起點，額外獲得 100 CP。", promptRole: "stylized college maker student wearing chunky headphones and holding a cute mini boxy robot figurine" }
      ],
      tiles: [
        { idx: 0, type: "go", group: "corner", icon: "🚩", name: "新生報到處", price: 0, rent: 0, desc: "起點！每次經過領取學期補助金 300 CP。" },
        { idx: 1, type: "prop", group: "brown", icon: "🍱", name: "學生餐廳", price: 120, rent: 40, desc: "高 CP 值熱食部，新生最常報到的起家地。" },
        { idx: 2, type: "prop", group: "brown", icon: "🖨️", name: "校門口影印店", price: 140, rent: 45, desc: "期末印簡報大排長龍，穩定收租。" },
        { idx: 3, type: "chance", group: "event", icon: "📢", name: "系辦公告", price: 0, rent: 0, desc: "抽取一張「機會卡」！可能獲得獎學金或加分任務。" },
        { idx: 4, type: "prop", group: "sky", icon: "📚", name: "通識演講廳", price: 180, rent: 60, desc: "熱門搶手涼課，佔領整區可升級冷氣設備。" },
        { idx: 5, type: "jail", group: "corner", icon: "📝", name: "期中補考室", price: 0, rent: 0, desc: "探視不罰錢；若被送來補考，需暫停 1 回合或付 100 CP 衝刺複習！" },
        { idx: 6, type: "prop", group: "sky", icon: "🎵", name: "熱音社團辦", price: 200, rent: 70, desc: "成發前夕人氣爆棚的音樂基地。" },
        { idx: 7, type: "prop", group: "pink", icon: "💻", name: "多媒體實習室", price: 240, rent: 85, desc: "高階電腦與繪圖板，設計系學生必爭之地。" },
        { idx: 8, type: "fate", group: "event", icon: "⚡", name: "教授點名", price: 0, rent: 0, desc: "抽取一張「命運卡」！考驗平常出缺席人品。" },
        { idx: 9, type: "prop", group: "pink", icon: "📖", name: "圖書館自習區", price: 260, rent: 95, desc: "考前一位難求的黃金唸書寶座。" },
        { idx: 10, type: "free", group: "corner", icon: "🎪", name: "校慶園遊會", price: 0, rent: 0, desc: "免費休息格！喘口氣並領取園遊券獎勵 +100 CP。" },
        { idx: 11, type: "prop", group: "orange", icon: "🏀", name: "風雨籃球場", price: 280, rent: 105, desc: "下課後最熱血的系際盃主場。" },
        { idx: 12, type: "prop", group: "orange", icon: "🖨️", name: "3D列印創客中心", price: 320, rent: 120, desc: "擁有高速多色機與光固化機，專案必訪地標！" },
        { idx: 13, type: "chance", group: "event", icon: "📢", name: "社團評鑑", price: 0, rent: 0, desc: "抽取一張「機會卡」！展現團隊合作成果。" },
        { idx: 14, type: "prop", group: "red", icon: "🧋", name: "校門手搖飲街", price: 340, rent: 130, desc: "每天一杯珍奶的甜蜜現金流。" },
        { idx: 15, type: "gotojail", group: "corner", icon: "🚨", name: "早八睡過頭", price: 0, rent: 0, desc: "直奔「期中補考室」，本回合不領起點補助金！" },
        { idx: 16, type: "prop", group: "red", icon: "🏛️", name: "設計學院大樓", price: 380, rent: 150, desc: "期末評圖聖地，過路費驚人。" },
        { idx: 17, type: "prop", group: "green", icon: "🎮", name: "電競實訓教室", price: 420, rent: 170, desc: "頂級配備與直播牆，校園最潮地段。" },
        { idx: 18, type: "tax", group: "tax", icon: "🧾", name: "印畢展專刊費", price: 150, rent: 150, desc: "全組平攤印刷費，繳交 150 CP 給銀行。" },
        { idx: 19, type: "prop", group: "navy", icon: "🏙️", name: "景觀雙人宿舍", price: 480, rent: 210, desc: "校園傳說級地王！抽中即人生勝利組。" }
      ],
      events: [
        { deck: "機會", title: "獲得書卷獎學金！", effect: "成績名列前茅，銀行發放 +250 CP。", delta: 250 },
        { deck: "機會", title: "3D 列印比賽奪冠", effect: "作品獲評審青睞，獲得獎金 +200 CP。", delta: 200 },
        { deck: "機會", title: "學長請客宵夜", effect: "省下一週餐費，獲得 +120 CP。", delta: 120 },
        { deck: "機會", title: "跨系合作專案", effect: "可選擇花 100 CP 立即在任一自有地免費升級 1 棟建築，或不付錢直接領 +80 CP。", delta: 80 },
        { deck: "命運", title: "期末檔案忘記存檔！", effect: "趕工買咖啡提神，支出 -120 CP。", delta: -120 },
        { deck: "命運", title: "3D 列印半夜炒麵", effect: "重買一捲 PLA 線材重印，支出 -100 CP。", delta: -100 },
        { deck: "命運", title: "全校停電提早放假", effect: "全員心情大好，你獲得 +100 CP。", delta: 100 },
        { deck: "命運", title: "教授突襲點名你在場！", effect: "平時成績加分，銀行獎勵 +150 CP。", delta: 150 }
      ],
      aiPrompts: [
        { piece: "玩家角色棋子（32mm）", style: "校園 Q 版 3 頭身灰模", prompt: "3D printable 32mm tabletop board game miniature of a cute college maker student wearing chunky headphones and holding a small boxy robot tucked close to chest, 3-head-tall stylized heroic proportions, compact support-free stance, standing firmly on a flat circular beveled 25mm base, matte light-gray ZBrush clay sculpt render, deeply carved details, pure solid white background, even soft studio lighting", neg: "thin wires, floating parts, dark shadows, realistic fine hair" },
        { piece: "升級建築標記（房子/大樓）", style: "18mm 免支撐校園校舍", prompt: "3D printable 18mm miniature board game building token shaped as a cute chunky university campus lecture hall with pitched roof, bold recessed windows and thick clock tower, flat solid bottom, support-free geometric form, matte neutral-gray clay 3D render, pure white background, soft even lighting", neg: "thin antennas, hollow windows, fragile spire, background" },
        { piece: "學分幣代幣（Ø26mm 雙色浮雕）", style: "兩階浮雕圓幣（AMS 換色 1 次）", prompt: "3D printable circular board game coin token, top-down flat orthographic view, thick raised outer rim and bold deeply embossed graduation cap icon in the center, 2-level stepped relief design for crisp 3D printing, smooth matte gray clay render, pure white background", neg: "thin filigree, perspective angle, metallic glare" }
      ]
    },

    taiwan: {
      id: "taiwan",
      badge: "🇹🇼 台灣在地範本",
      accent: "#25644a",
      name: "《台灣環島：夜市美食王》",
      tagline: "從台北車站逆時針環島！攻略各地夜市小吃、收集必比登地標，打造你的觀光帝國！",
      targetAudience: "親子同樂、在地文化推廣、文創伴手禮設計（2–4 人，30 分鐘）",
      currency: "環島幣",
      currencyUnit: "NT$",
      startCash: 1800,
      passGoReward: 350,
      houseCostBase: 180,
      winCondition: "採「12 回合環島積分制」或「率先蓋出 2 座夜市旗艦館＋現金 1500 NT$」立即獲勝！融合台灣觀光景點與夜市美食故事。",
      modernRules: [
        "【交通加速】經過車站與高鐵格可選擇付 50 NT$ 多走 2 格，模擬環島轉乘策略。",
        "【雙骰擇一】兩顆骰子任選一顆走，大幅提升玩家規劃想逛夜市的掌控感。",
        "【美食連鎖】收集同色兩格（例：基隆廟口＋淡水老街）即達成「連鎖攤位」，過路費翻倍！",
        "【親切不淘汰】現金歸零可向「夜市管委會」週轉 500 NT$ 繼續玩。"
      ],
      characters: [
        { name: "美食部落客", icon: "🧋", color: "#d6514b", skill: "【業配試吃】購買夜市或美食格時直接折抵 50 NT$。", promptRole: "cute stylized Taiwanese food blogger chibi character holding a chunky oversized bubble tea cup and thick smartphone" },
        { name: "環島背包客", icon: "🎒", color: "#25708a", skill: "【青年旅舍】每次經過起點台北車站，額外多領 100 NT$。", promptRole: "stylized traveler backpacker wearing a chunky baseball cap and thick hiking backpack fused to torso, holding a walking pole planted on base" },
        { name: "鐵道攝影師", icon: "🚆", color: "#3e9668", skill: "【特快車票】擲骰後可選擇改走另一顆骰子點數，或前進 +1 步（每場 3 次）。", promptRole: "chunky stylized train photographer holding a boxy vintage camera against chest, sturdy boots on circular base" },
        { name: "夜市總舖師", icon: "🍜", color: "#e88d3a", skill: "【五星口碑】對手踩到你的地段時，過路費額外 +30 NT$。", promptRole: "jolly stylized Taiwanese night market chef wearing thick apron and headband, holding a chunky wok ladle tucked close" }
      ],
      tiles: [
        { idx: 0, type: "go", group: "corner", icon: "🚉", name: "台北車站出發", price: 0, rent: 0, desc: "環島起點！每次繞完台灣一圈領取旅費補給 +350 NT$。" },
        { idx: 1, type: "prop", group: "brown", icon: "🏮", name: "基隆廟口夜市", price: 140, rent: 45, desc: "鼎邊趖與泡泡冰，北台灣美食第一站。" },
        { idx: 2, type: "prop", group: "brown", icon: "🌅", name: "淡水老街阿給", price: 160, rent: 55, desc: "夕陽配魚丸湯，浪漫必訪老街。" },
        { idx: 3, type: "chance", group: "event", icon: "🌦️", name: "氣象預報", price: 0, rent: 0, desc: "抽取一張「機會卡」！晴天爆滿或午後雷陣雨？" },
        { idx: 4, type: "prop", group: "sky", icon: "🛍️", name: "台中逢甲夜市", price: 220, rent: 75, desc: "創意小吃發源地，人潮川流不息。" },
        { idx: 5, type: "jail", group: "corner", icon: "🚗", name: "國道五號塞車", price: 0, rent: 0, desc: "路過沒事；若遇連假大塞車，暫停 1 回合或付 100 NT$ 改搭火車！" },
        { idx: 6, type: "prop", group: "sky", icon: "🚠", name: "日月潭纜車", price: 240, rent: 85, desc: "絕美湖光山色，觀光客必搭地標。" },
        { idx: 7, type: "prop", group: "pink", icon: "🏮", name: "鹿港百年老街", price: 260, rent: 95, desc: "紅磚古厝與麵茶香，文化魅力滿點。" },
        { idx: 8, type: "fate", group: "event", icon: "🎫", name: "台鐵彩蛋", price: 0, rent: 0, desc: "抽取一張「命運卡」！鐵路便當太香還是誤點？" },
        { idx: 9, type: "prop", group: "pink", icon: "🍗", name: "嘉義文化路", price: 280, rent: 105, desc: "火雞肉飯＋砂鍋魚頭，吃貨天堂。" },
        { idx: 10, type: "free", group: "corner", icon: "♨️", name: "知本溫泉泡湯", price: 0, rent: 0, desc: "免費休息補血！舒緩旅途疲勞並獲得觀光券 +120 NT$。" },
        { idx: 11, type: "prop", group: "orange", icon: "🍡", name: "台南花園夜市", price: 320, rent: 120, desc: "美食之都超人氣王者夜市！" },
        { idx: 12, type: "prop", group: "orange", icon: "🎨", name: "高雄駁二特區", price: 340, rent: 130, desc: "港邊倉庫文創與巨型藝術裝置。" },
        { idx: 13, type: "chance", group: "event", icon: "⭐", name: "必比登推薦", price: 0, rent: 0, desc: "抽取一張「機會卡」！你的攤位會上榜嗎？" },
        { idx: 14, type: "prop", group: "red", icon: "🏖️", name: "墾丁陽光大街", price: 380, rent: 145, desc: "南台灣夏日度假熱點。" },
        { idx: 15, type: "gotojail", group: "corner", icon: "🚦", name: "連假北返車潮", price: 0, rent: 0, desc: "直奔「國道五號塞車」，本回合無法領起點旅費！" },
        { idx: 16, type: "prop", group: "red", icon: "🌊", name: "花蓮東大門", price: 400, rent: 160, desc: "山海美景配原住民風味烤肉。" },
        { idx: 17, type: "prop", group: "green", icon: "🌲", name: "阿里山神木雲海", price: 440, rent: 180, desc: "森林小火車與世界級日出奇景。" },
        { idx: 18, type: "tax", group: "tax", icon: "🚄", name: "高鐵商務艙票", price: 150, rent: 150, desc: "趕行程買高鐵票，支付 150 NT$。" },
        { idx: 19, type: "prop", group: "navy", icon: "🗼", name: "台北 101 商圈", price: 520, rent: 230, desc: "台灣最高地標！跨年煙火收租無敵。" }
      ],
      events: [
        { deck: "機會", title: "獲選必比登美食推薦！", effect: "排隊人潮爆棚，立即進帳 +300 NT$！", delta: 300 },
        { deck: "機會", title: "搶到早鳥高鐵 65 折票", effect: "省下交通費，獲得 +150 NT$。", delta: 150 },
        { deck: "機會", title: "夜市射氣球神準滿分", effect: "贏得巨型娃娃變現，獲得 +180 NT$。", delta: 180 },
        { deck: "機會", title: "發票對中四獎！", effect: "幸運女神眷顧，立即領取 +250 NT$。", delta: 250 },
        { deck: "命運", title: "突如其來午後大雷雨", effect: "買輕便雨衣與熱薑茶，花費 -100 NT$。", delta: -100 },
        { deck: "命運", title: "失手買太多伴手禮！", effect: "鳳梨酥太陽餅塞爆行李，支出 -160 NT$。", delta: -160 },
        { deck: "命運", title: "熱情老闆多送一份臭豆腐", effect: "超值人情味，賺到 +120 NT$。", delta: 120 },
        { deck: "命運", title: "忘記帶悠遊卡重買一張", effect: "補票支出 -80 NT$。", delta: -80 }
      ],
      aiPrompts: [
        { piece: "台灣黑熊起始玩家公仔（55mm）", style: "盲盒潮玩免支撐造型", prompt: "3D printable 55mm stylized chibi figurine of a cute Formosan black bear mascot with bold white V-shaped chest mark, wearing a chunky red scarf and holding a thick bubble tea cup against belly, Pop Mart vinyl toy proportions, support-free compact silhouette, standing firmly on a flat round beveled display base, matte light-gray ZBrush clay sculpt render, pure solid white background, even soft studio lighting", neg: "realistic fur, thin straw, transparent cup, dark shadows" },
        { piece: "特色地標房子（台北101 / 紅燈籠攤位）", style: "22mm 微縮台灣建築標記", prompt: "3D printable 22mm board game building piece shaped as a stylized chunky Taipei 101 pagoda skyscraper with 4 bold stacked tiered sections, thick sturdy walls and blunt rounded top spire for safe FDM printing, flat solid square base, matte gray clay 3D model, pure white background", neg: "needle thin antenna, delicate filigree, hollow gaps" },
        { piece: "夜市美食資源米寶（18mm）", style: "胖胖立體珍奶代幣", prompt: "3D printable 18mm chunky board game resource token shaped as a cute chubby Taiwanese bubble tea cup with thick short straw and deeply embossed tapioca pearls pattern on front, flat solid bottom, support-free design, matte gray clay render on pure white background", neg: "transparent plastic, thin bent straw, liquid reflection" }
      ]
    },

    fantasy: {
      id: "fantasy",
      badge: "🐉 奇幻冒險範本",
      accent: "#6d4c9c",
      name: "《龍域建城：勇者商會》",
      tagline: "收購精靈樹屋、矮人鍛造爐與魔法塔！用英雄主動技能與魔晶經濟爭奪王國大商會寶座！",
      targetAudience: "桌遊核心玩家、奇幻微縮模型塗裝愛好者（2–4 人，30–40 分鐘）",
      currency: "魔晶金幣",
      currencyUnit: "G",
      startCash: 1600,
      passGoReward: 300,
      houseCostBase: 160,
      winCondition: "12 回合結束總財富最高者登基為「龍域大領主」；或任一玩家同時擁有「兩座魔導城塞（Lv.3 旅館）」直接勝利！",
      modernRules: [
        "【英雄技能】每位勇者開局即帶專屬技能，搭配光固化 32mm 英雄微縮棋子沉浸感爆棚！",
        "【建築外觀進化】Lv.1 營地 → Lv.2 箭塔 → Lv.3 城堡，可用 3D 列印做出三種不同造型建築！",
        "【雙骰抉擇】擲兩顆骰子擇一前進，巧妙閃避對手高價龍巢或精準踩上懸賞格。",
        "【公會保底】破產時公會發放 400 G 緊急救援金，換取 1 塊領地抵押。"
      ],
      characters: [
        { name: "聖殿騎士", icon: "🛡️", color: "#25708a", skill: "【神聖護盾】抵免一次王國徵稅或對手過路費（每場 2 次）。", promptRole: "heroic scale fantasy paladin knight wearing bold simplified plate armor, holding a thick broadsword and sturdy kite shield tucked close to torso" },
        { name: "矮人鐵匠", icon: "⚒️", color: "#e88d3a", skill: "【工藝折扣】建造箭塔與城堡費用直接減免 25%。", promptRole: "chunky heroic dwarf blacksmith wearing heavy leather apron and thick sculpted beard, holding an oversized sturdy warhammer planted on base" },
        { name: "精靈遊俠", icon: "🏹", color: "#3e9668", skill: "【疾風步伐】擲骰移動時可選擇額外前進 +1 格（每場 3 次）。", promptRole: "stylized woodland elf ranger wearing thick sculpted cloak and hood, holding a sturdy recurve bow vertically with no bowstring" },
        { name: "星辰法師", icon: "🔮", color: "#6d4c9c", skill: "【預言水晶】抽取機會／命運卡時可一次看 2 張選 1 張執行。", promptRole: "heroic chunky fantasy wizard wearing wide pointed hat and heavy robe fused to base, holding a thick sturdy wooden staff close to body" }
      ],
      tiles: [
        { idx: 0, type: "go", group: "corner", icon: "⚔️", name: "冒險者公會", price: 0, rent: 0, desc: "冒險起點！每次回到公會領取王室補給 +300 G。" },
        { idx: 1, type: "prop", group: "brown", icon: "🏕️", name: "哥布林營地", price: 120, rent: 40, desc: "新手村外圍據點，收購門檻最低。" },
        { idx: 2, type: "prop", group: "brown", icon: "🌲", name: "精靈樹屋村", price: 150, rent: 50, desc: "林間藥草交易重鎮。" },
        { idx: 3, type: "chance", group: "event", icon: "📜", name: "公會懸賞板", price: 0, rent: 0, desc: "抽取一張「機會卡」！接下高報酬討伐任務。" },
        { idx: 4, type: "prop", group: "sky", icon: "🧪", name: "煉金魔藥坊", price: 190, rent: 65, desc: "紅藍藥水批發中心，穩健獲利。" },
        { idx: 5, type: "jail", group: "corner", icon: "⛓️", name: "地精地牢", price: 0, rent: 0, desc: "路過安全；被關押時需暫停 1 回合或支付 100 G 贖金脫逃。" },
        { idx: 6, type: "prop", group: "sky", icon: "⚒️", name: "矮人鍛造爐", price: 220, rent: 75, desc: "打造傳說神兵的炙熱地底城。" },
        { idx: 7, type: "prop", group: "pink", icon: "💎", name: "秘銀水晶礦脈", price: 250, rent: 90, desc: "高純度魔導礦石產區。" },
        { idx: 8, type: "fate", group: "event", icon: "🐉", name: "龍族降臨", price: 0, rent: 0, desc: "抽取一張「命運卡」！巨龍帶來寶藏還是考驗？" },
        { idx: 9, type: "prop", group: "pink", icon: "🗼", name: "魔法學院高塔", price: 280, rent: 100, desc: "大魔導師雲集的知識殿堂。" },
        { idx: 10, type: "free", group: "corner", icon: "⛲", name: "治癒聖泉", price: 0, rent: 0, desc: "免費休整！恢復體力並拾獲旅人許願幣 +100 G。" },
        { idx: 11, type: "prop", group: "orange", icon: "⛵", name: "浮空島飛艇港", price: 310, rent: 115, desc: "跨大陸商隊必經的天空門戶。" },
        { idx: 12, type: "prop", group: "orange", icon: "🏚️", name: "幽暗森林遺跡", price: 340, rent: 130, desc: "藏有上古符文的神秘廢墟。" },
        { idx: 13, type: "chance", group: "event", icon: "📖", name: "上古密卷", price: 0, rent: 0, desc: "抽取一張「機會卡」！發掘失落魔法。" },
        { idx: 14, type: "prop", group: "red", icon: "⚖️", name: "翡翠商會市集", price: 370, rent: 145, desc: "萬國商旅齊聚的黃金交易場。" },
        { idx: 15, type: "gotojail", group: "corner", icon: "🕳️", name: "觸發地城陷阱", price: 0, rent: 0, desc: "直接墜入「地精地牢」，本回合不領公會補給！" },
        { idx: 16, type: "prop", group: "red", icon: "🏰", name: "白銀騎士堡壘", price: 410, rent: 165, desc: "易守難攻的王國要塞。" },
        { idx: 17, type: "prop", group: "green", icon: "🔭", name: "星辰觀測聖殿", price: 450, rent: 185, desc: "窺探命運軌跡的古老高塔。" },
        { idx: 18, type: "tax", group: "tax", icon: "👑", name: "王國魔晶徵稅", price: 150, rent: 150, desc: "維護城牆防衛，向王庫上繳 150 G。" },
        { idx: 19, type: "prop", group: "navy", icon: "🔥", name: "龍巢黃金王座", price: 500, rent: 220, desc: "傳說級終極領地！踏入者必付鉅額過路費。" }
      ],
      events: [
        { deck: "機會", title: "完成 S 級討伐懸賞！", effect: "公會頒發重金獎勵 +280 G。", delta: 280 },
        { deck: "機會", title: "發現隱藏寶箱", effect: "開出一袋古金幣，獲得 +200 G。", delta: 200 },
        { deck: "機會", title: "商隊順風滿載歸來", effect: "貨物搶購一空，進帳 +150 G。", delta: 150 },
        { deck: "機會", title: "精靈長老賜福", effect: "獲得幸運護符與旅費 +120 G。", delta: 120 },
        { deck: "命運", title: "哥布林半夜偷竊糧草", effect: "重新採買物資，損失 -120 G。", delta: -120 },
        { deck: "命運", title: "魔藥調配爆炸！", effect: "賠償工坊修理費 -150 G。", delta: -150 },
        { deck: "命運", title: "龍息掠過留下一枚龍鱗", effect: "高價賣給鐵匠鋪，進帳 +180 G！", delta: 180 },
        { deck: "命運", title: "橋樑斷裂繞遠路", effect: "多付馬車渡河費 -90 G。", delta: -90 }
      ],
      aiPrompts: [
        { piece: "32mm 勇者玩家棋子", style: "英雄比例灰模微縮（光固化 / 0.2mm FDM）", prompt: "3D printable 32mm tabletop board game miniature of a heroic fantasy paladin knight, chunky heroic scale proportions, wearing bold simplified plate armor and heavy shoulder pauldrons, holding a thick oversized broadsword and sturdy kite shield tucked close to torso, standing firmly on a flat circular beveled 25mm gaming base, front 3/4 view, matte light-gray ZBrush clay sculpt render, deeply carved details, pure solid white background, even soft studio lighting", neg: "thin sword, floating cape, magic glow, smoke, dark shadows" },
        { piece: "Lv.3 魔導城堡旅館（24mm）", style: "免支撐微縮奇幻塔樓", prompt: "3D printable 24mm tabletop board game hotel piece shaped as a chunky miniature medieval fantasy stone castle keep with four thick corner turrets, deeply carved stone brick battlements and arched gate, flat solid bottom, support-free FDM design, matte neutral-gray clay 3D sculpt, pure white background", neg: "thin flags, delicate spires, hollow interior, dramatic lighting" },
        { piece: "龍族首領起始玩家公仔（65mm）", style: "緊湊盤踞免支撐雕像", prompt: "3D printable 65mm tabletop boss figurine of an armored baby dragon coiled firmly on a thick round rocky pedestal base, chunky wings folded tightly back against torso, heavy tail wrapped solidly around the base, deeply carved scales, matte light-gray ZBrush resin sculpt render, pure solid white studio background", neg: "wide spread thin wings, fire breath, smoke, fragile teeth" }
      ]
    },

    dmd: {
      id: "dmd",
      badge: "🎬 數位多媒體設計系專屬",
      accent: "#ac4f29",
      name: "《數媒畢製大富翁：算圖不當機》",
      tagline: "把數媒系四年創作日常變成 25 分鐘策略戰！搶佔 XR 實驗室、3D 列印坊與算圖農場，避開藍屏當機，直攻新一代設計展！",
      targetAudience: "數位多媒體設計系（DMD）系課專題、新生迎新、畢製工作坊（2–4 人，25–35 分鐘）",
      currency: "創意點數",
      currencyUnit: "DMD$",
      startCash: 1600,
      passGoReward: 320,
      houseCostBase: 160,
      winCondition: "採「12 回合畢展結算制」：第 12 回合結束時總資產（現金＋系館實驗室地段＋升級設備）最高者榮獲「金點畢製大獎」！中途資金歸零可領「系友緊急贊助 400 DMD$」繼續完賽。",
      modernRules: [
        "【12 回合定時結算】一堂專題課就能完整跑完試玩與檢討，絕不拖戲！",
        "【雙骰擇一（Roll 2, Pick 1）】擲兩顆骰子任選一顆步數走，策略避開藍屏當機格或精準搶佔 XR 實驗室。",
        "【數媒四大職務技能】動畫算圖師、遊戲企劃師、概念美術師、XR 工程師各帶 1 招專屬主動技！",
        "【3D 升級實體化】Lv.1 繪圖板 → Lv.2 工作站主機 → Lv.3 次世代旗艦展館，皆可用 3D 列印製作專屬升級標記！"
      ],
      characters: [
        { name: "動畫算圖師", icon: "🎞️", color: "#6d4c9c", skill: "【背景批次算圖】升級實驗室設備（蓋房子）享 8 折優惠，作品產能翻倍！", promptRole: "cute stylized digital animation student wearing thick chunky headphones and hoodie, holding a chunky film clapperboard tucked close to chest" },
        { name: "遊戲企劃師", icon: "🎮", color: "#25708a", skill: "【機制微調】擲完雙骰後可選擇前進步數 +1 或 -1（每場 3 次），精準控場！", promptRole: "stylized game designer student wearing oversized square glasses holding a thick chunky game controller and notebook against torso" },
        { name: "概念美術師", icon: "🎨", color: "#d6514b", skill: "【吸睛視覺】對手踩到你的展館地段時，過路費額外 +35 DMD$！", promptRole: "cute stylized concept artist student wearing a thick beret hat holding a chunky drawing tablet and oversized thick stylus pen" },
        { name: "XR 互動工程師", icon: "🥽", color: "#3e9668", skill: "【Ctrl+Z 復原】抽到不滿意的機會／命運卡可立即作廢重抽一次（每場 2 次）！", promptRole: "chunky stylized XR developer student wearing a bold VR headset pushed up on forehead, holding a thick mini 3D cube sensor" }
      ],
      tiles: [
        { idx: 0, type: "go", group: "corner", icon: "🚩", name: "數媒系辦出發", price: 0, rent: 0, desc: "起點！每次繞完學期一圈領取專題補助＋接案尾款 +320 DMD$。" },
        { idx: 1, type: "prop", group: "brown", icon: "✏️", name: "基礎素描教室", price: 120, rent: 40, desc: "大一必修造型起點，打好光影與透視基本功。" },
        { idx: 2, type: "prop", group: "brown", icon: "📷", name: "數位攝影棚", price: 140, rent: 45, desc: "棚燈、綠幕與腳架齊全，拍片與商品攝影必爭之地。" },
        { idx: 3, type: "chance", group: "event", icon: "📢", name: "業界業師講座", price: 0, rent: 0, desc: "抽取一張「機會卡」！可能獲得實習內推或業師指點加分。" },
        { idx: 4, type: "prop", group: "sky", icon: "🖌️", name: "電繪板創作教室", price: 180, rent: 60, desc: "滿桌高階液晶繪圖螢幕，角色設定與貼圖繪製主力。" },
        { idx: 5, type: "jail", group: "corner", icon: "💾", name: "當機救檔室", price: 0, rent: 0, desc: "路過沒事；若忘記按 Ctrl+S 被送來，暫停 1 回合重做或付 100 DMD$ 請神人救援！" },
        { idx: 6, type: "prop", group: "sky", icon: "🎬", name: "剪輯特效工坊", price: 210, rent: 70, desc: "後期調色、合成與動態圖像（Motion Graphics）基地。" },
        { idx: 7, type: "prop", group: "pink", icon: "🧊", name: "3D 建模雕刻室", price: 240, rent: 85, desc: "Blender / Maya / ZBrush 全開，打造角色與場景核心。" },
        { idx: 8, type: "fate", group: "event", icon: "⚡", name: "教授突襲評圖", price: 0, rent: 0, desc: "抽取一張「命運卡」！進度超前獲讚賞，還是當場被退件？" },
        { idx: 9, type: "prop", group: "pink", icon: "🖨️", name: "3D列印創客實驗室", price: 270, rent: 95, desc: "FDM 多色機與光固化樹脂機全天候運轉，桌遊與公仔實體化聖地！" },
        { idx: 10, type: "free", group: "corner", icon: "☕", name: "系館咖啡充電站", price: 0, rent: 0, desc: "免費休息續命！喝杯冰美式靈感大爆發，領取獎勵 +120 DMD$。" },
        { idx: 11, type: "prop", group: "orange", icon: "🕹️", name: "Unity/Unreal 教室", price: 300, rent: 110, desc: "互動遊戲引擎開發重鎮，Shader 與關卡實作搖籃。" },
        { idx: 12, type: "prop", group: "orange", icon: "🎙️", name: "動捕與音效錄音室", price: 330, rent: 125, desc: "Motion Capture 動作捕捉與遊戲配樂混音專業空間。" },
        { idx: 13, type: "chance", group: "event", icon: "🏅", name: "全國數位競賽", price: 0, rent: 0, desc: "抽取一張「機會卡」！放視大賞、巴哈姆特創作大賽捷報？" },
        { idx: 14, type: "prop", group: "red", icon: "🥽", name: "XR / VR 沉浸實驗室", price: 360, rent: 140, desc: "虛擬實境與混合實境互動體驗最前線！" },
        { idx: 15, type: "gotojail", group: "corner", icon: "💥", name: "算圖 99% 藍屏！", price: 0, rent: 0, desc: "渲染到最後一秒閃退！直奔「當機救檔室」，本回合不領起點補助！" },
        { idx: 16, type: "prop", group: "red", icon: "🤖", name: "AI 生成算圖農場", price: 400, rent: 160, desc: "滿櫃高階 GPU 與 AI 3D 管線，算圖速度稱霸全系！" },
        { idx: 17, type: "prop", group: "green", icon: "🏛️", name: "校內畢展主展場", price: 440, rent: 180, desc: "人潮爆滿的系上成果展，家長與廠商搶先體驗。" },
        { idx: 18, type: "tax", group: "tax", icon: "🧾", name: "畢展場租印製費", price: 150, rent: 150, desc: "分攤木作展櫃、海報與專刊印刷費，支付 150 DMD$。" },
        { idx: 19, type: "prop", group: "navy", icon: "🏆", name: "新一代設計展主區", price: 520, rent: 230, desc: "數媒系傳說級終極地王！登上全國舞台吸睛無數、收租破表！" }
      ],
      events: [
        { deck: "機會", title: "作品入圍放視大賞決賽！", effect: "系上頒發榮譽獎金，立即進帳 +280 DMD$！", delta: 280 },
        { deck: "機會", title: "AI 提示詞一次生出完美灰模", effect: "省下三天重雕時間並接下小案，獲得 +200 DMD$。", delta: 200 },
        { deck: "機會", title: "業師讚賞簽下接案合約", effect: "順利收到訂金，獲得 +240 DMD$。", delta: 240 },
        { deck: "機會", title: "養成隨手 Ctrl+S 好習慣", effect: "系館瞬斷完全沒丟檔，全組請喝飲料賺進 +120 DMD$！", delta: 120 },
        { deck: "命運", title: "輸出 4K 動畫忘開抗鋸齒", effect: "通宵重算買宵夜咖啡，支出 -110 DMD$。", delta: -110 },
        { deck: "命運", title: "3D 列印半夜變炒麵怪獸", effect: "補買一捲啞光 PLA 線材重印，支出 -100 DMD$。", delta: -100 },
        { deck: "命運", title: "畢展前夕外接硬碟讀不到！", effect: "緊急資料救援，忍痛支出 -160 DMD$。", delta: -160 },
        { deck: "命運", title: "神隊友連夜修好遊戲 Bug", effect: "評圖大獲好評，獲得加分獎勵 +160 DMD$！", delta: 160 }
      ],
      aiPrompts: [
        { piece: "32mm 數媒系 XR 工程師棋子", style: "Q 版 3 頭身灰模微縮（光固化 / 0.2mm FDM）", prompt: "3D printable 32mm tabletop board game miniature of a cute stylized digital multimedia design student wearing a chunky VR headset resting on forehead and oversized hoodie, holding a thick solid geometric 3D cube prop close to chest, 3-head-tall heroic chibi proportions, compact support-free stance, standing firmly on a flat circular beveled 25mm base, matte light-gray ZBrush clay sculpt render, deeply carved details, pure solid white studio background, even soft lighting", neg: "thin wires, glass transparency, glowing neon screen, floating parts, dark shadows" },
        { piece: "20mm 迷你 3D 列印機造型升級建築", style: "免支撐微縮機台房子（替代傳統綠房子）", prompt: "3D printable 20mm miniature board game building piece shaped as a cute chunky desktop CoreXY 3D printer box cube with thick bold frame, tiny sculpted print head inside and oversized filament spool mounted solidly on top, flat solid bottom, support-free geometric form, matte neutral-gray clay 3D model, pure white background, even studio lighting", neg: "thin cables, hollow fragile rods, delicate strings, dramatic shadows" },
        { piece: "Ø26mm 數媒創意幣（VR 頭盔浮雕）", style: "兩階浮雕圓幣（平放 1 次換色印雙色幣）", prompt: "3D printable circular board game coin token, top-down flat orthographic view, thick raised outer rim and bold deeply embossed VR headset and play-button emblem in the center, 2-level stepped flat relief design for crisp layer-swap multicolor 3D printing, completely flat back, matte gray clay sculpt render, pure solid white background", neg: "thin lines, text letters, perspective tilt, metallic glare" },
        { piece: "55mm 數媒吉祥物：算圖不當機小貓公仔", style: "盲盒潮玩免支撐起始玩家公仔", prompt: "3D printable 55mm stylized chibi figurine of an adorable sleepy studio cat mascot wearing chunky oversized headphones sitting firmly on a thick chunky laptop keyboard base, Pop Mart vinyl toy proportions, deeply sculpted smiling eyes and paw pads, compact support-free silhouette, standing solidly on a flat circular beveled display base, smooth matte light-gray clay sculpt render, pure white studio background", neg: "realistic fur, thin whiskers, glowing screen light, fragile ears" }
      ]
    }
  };

  // ==================== 8 大教學章節 ====================
  const CHAPTERS = [
    {
      id: "theme",
      num: "01",
      title: "主題世界觀與轉譯",
      short: "把傳統地產變成你的故事",
      summary: "別只換地名！學會把『金錢、房子、監獄、過路費』整套系統重新翻譯成貼合主題的敘事體驗。",
      formula: "🎯 黃金公式：把【傳統術語】全部換成【主題詞彙】＝（貨幣 × 地段升級 × 懲罰格 × 勝利目標），讓玩家唸出規則就會心一笑！",
      principles: [
        "【名詞一致化】校園版的「現金」改成「學分幣 CP」，「監獄」改成「期中補考室」，「蓋房子」變成「升級冷氣／添購設備」。",
        "【空間動線有故事】20 格不是亂排！建議由「便宜日常 → 進階熱門 → 終極地王」順時針遞增，像校園版從學生餐廳一路走到景觀宿舍。",
        "【目標族群決定複雜度】親子／破冰局重趣味事件與視覺可愛；核心奇幻局可加強角色技能與建築升級連段。"
      ],
      ng: "「我們做一個校園大富翁，把台北改成教室 A、高雄改成教室 B，其他規則跟傳統大富翁完全一樣。」（換皮不換魂，玩家三分鐘就膩）",
      ok: "「《學分大作戰》：把監獄改成『期中補考室』、把機會格改成『系辦公告』，玩家扮演學霸/社長/系隊/創客，在 12 回合內用雙骰擇一搶佔 3D 列印中心與景觀宿舍！」",
      media: { img: "./assets/ex_tokens_meeples.jpg", cap: "主題一旦明確，連米寶、金幣、城堡與魔藥標記都能瞬間長出獨特造型！" },
      quiz: {
        q: "要把傳統大富翁改造成「台灣環島美食版」，下列哪一種「監獄格」轉譯最能強化主題沉浸感？",
        opts: [
          "照原本寫『監獄』，大家比較看得懂",
          "改成『國道五號連假大塞車（暫停 1 回合或付高鐵票價脫困）』",
          "把監獄格刪掉，全部換成空白格"
        ],
        ans: 1,
        explain: "答對了！把核心機制『限制行動＋付費脫困』轉譯成台灣人超有共鳴的『國道五號連假塞車』，規則零學習成本卻笑果滿分！"
      }
    },
    {
      id: "mechanics",
      num: "02",
      title: "核心循環與現代改良",
      short: "根治大富翁三大古老痛點",
      summary: "為什麼大家對傳統大富翁又愛又恨？因為它容易「玩 3 小時結束不了、破產的人坐旁邊滑手機、擲骰全靠運氣」。用 4 個現代桌遊機制瞬間升級！",
      formula: "🔄 改良核心循環：選擇角色技能 → 雙骰擇一移動（有決策！）→ 觸發地格（買地/升級/抽兩難事件）→ 12 回合定時結算（不拖戲！）",
      principles: [
        "【改良 1：12 回合定時結算制】固定玩 12 輪就結算總資產，把遊戲時間穩穩控制在 25–35 分鐘，教室一節課就能完整開完一局！",
        "【改良 2：雙骰擇一（Roll 2, Pick 1）】每次擲兩顆骰子，玩家「任選其中一顆」的點數前進！立刻從純運氣變成「要踩安全補血格，還是冒險搶地王？」的策略選擇。",
        "【改良 3：破產不淘汰（紓困機制）】現金歸零時改領銀行紓困金（並交還 1 棟建築或降級），確保每位朋友全程參與到最後一刻。",
        "【改良 4：非對稱角色技能】4 位玩家各有 1 個每場限用 2–3 次的主動技，讓每局重玩價值大增！"
      ],
      ng: "「照傳統規則玩到其他三個人全部破產為止，而且每次只能擲兩顆骰子相加不能選。」（常常卡關兩小時，先淘汰的人超無聊）",
      ok: "「改採 20 格圖板＋12 回合結算＋雙骰擇一移動＋4 位角色專屬技能，25 分鐘內節奏緊湊、全程全員參與且每步都有思考樂趣！」",
      media: { img: "./assets/wiki_dice_1sided.jpg", cap: "從骰子規則與技能出發，小小微調就能讓老遊戲煥發現代策略靈魂。" },
      quiz: {
        q: "哪一項改良機制最能直接解決傳統大富翁「完全看運氣、玩家沒得選」的痛點？",
        opts: [
          "把起始資金從 1500 改成 15000",
          "改用『雙骰擇一（擲兩顆骰子任選一顆步數前進）』搭配限量角色技能",
          "把圖板從 40 格拉長到 80 格"
        ],
        ans: 1,
        explain: "完全正確！雙骰擇一讓玩家每回合都有 2 個落點可挑，大幅增加策略感與主動權，而且規則一句話就懂！"
      }
    },
    {
      id: "board",
      num: "03",
      title: "20 格環狀圖板規劃",
      short: "4 角落＋6 色系地段黃金比例",
      summary: "商業大富翁有 40 格，但客製化教學／獨立創作強烈建議採「20 格（6×6 外框）」：桌面好收納、每圈 3–4 回合就能繞完、玩家更容易湊齊同色套地！",
      formula: "🗺️ 20 格黃金配方 ＝ 4 個角落機能格（起點／休息／監獄／直入監獄）＋ 12–13 格可購地產（分 6 組色系）＋ 3–4 格機會命運與稅金格",
      principles: [
        "【4 大角落是視覺錨點】索引 0 起點、5 監獄/塞車、10 免費休息（給小獎勵提升爽感）、15 強制送往監獄（製造戲劇轉折）。",
        "【2 格成套最容易觸發升級】20 格版每種顏色放「2 個同色地段」，玩家不必等到天荒地老就能湊成套地開始蓋 3D 房子與旅館！",
        "【價格階梯平滑遞增】第 1 邊（120–180）→ 第 2 邊（200–280）→ 第 3 邊（300–380）→ 第 4 邊（400–520），讓整圈張力步步升高。"
      ],
      ng: "「20 格裡面塞了 10 種不同顏色、每種顏色只放 1 格，還把最貴地王放在起點隔壁第 1 格。」（湊不成套、開局走 1 步就買不起）",
      ok: "「6 組鮮明色系、每組 2 格成套，價格沿順時針從 120 漸進到 500；每邊穿插 1 個機會或命運格，每回合都有驚喜！」",
      media: { img: "./assets/wiki_boardgame_camp.jpg", cap: "為不同地段配上專屬 3D 立體地標標記，整張圖板立刻從平面變身立體沙盤！" },
      quiz: {
        q: "為什麼客製化專題（課堂／獨立原型）推薦採用 20 格環狀圖板而非傳統 40 格？",
        opts: [
          "因為 20 格繞一圈只需 3–4 回合，更容易湊齊同色套地蓋房子，節奏快且 A3/A4 紙張即可輕鬆打樣",
          "因為 3D 列印機不能印超過 20 顆房子",
          "因為 20 格就不需要設計事件卡"
        ],
        ans: 0,
        explain: "沒錯！20 格（6×6 外框）完美兼顧「繞圈節奏快、容易成套互動、紙本與 3D 製作量可控」三大優點。"
      }
    },
    {
      id: "economy",
      num: "04",
      title: "經濟數值平衡計算機",
      short: "別讓一踩就破產或永遠花不完",
      summary: "大富翁本質是「現金流管理遊戲」！過路費太低會變成和平散步，過路費太高會讓一顆骰子決定勝負。直接用下方互動計算機試算你的最佳倍數！",
      formula: "💰 平衡鐵則：空地過路費 ≈ 地價的 30–35%（踩 3 次回本）；蓋 1 棟房 ≈ 2 倍；蓋成旅館 ≈ 4–5 倍；經過起點獎勵 ≈ 起始資金的 20%！",
      principles: [
        "【起始資金（Start Cash）】建議設為「最貴地王價格的 3–3.5 倍」（例：地王 500，起始 1500–1800），讓玩家前兩圈能安心買 3–4 塊地。",
        "【過路費回本率（ROI）】若對手踩 3 次你的空地就能回本（33%），購地動機最強；若要踩 10 次才回本（10%），大家會寧願留現金不買地。",
        "【升級槓桿】蓋 1 棟 3D 房子約花地價 50–60%，過路費應明顯翻倍，才能獎勵投資並推動終局勝負！"
      ],
      ng: "「起點給 1000 元、買地要 500 元、但過路費只收 15 元！」（永遠收不回成本，玩家完全不想買地也不會破產）",
      ok: "「起始 1500、過起點 +300、中段地價 260、空地過路費 90（3 次回本）、蓋 1 房 150 後過路費升至 190——投資超有感！」",
      interactive: "roi",
      quiz: {
        q: "如果一塊地的買價是 300 元，你希望對手踩到約 3 次左右就能回收購地成本，空地過路費設在多少最合理？",
        opts: [
          "15 元（要踩 20 次才回本）",
          "90 – 105 元（約地價 30–35%，踩 3 次回本）",
          "600 元（踩 1 次就翻倍賺）"
        ],
        ans: 1,
        explain: "精準！30–35% 的空地回報率（搭配蓋房翻倍）是 20 格快節奏大富翁最爽快的黃金甜區。"
      }
    },
    {
      id: "events",
      num: "05",
      title: "機會與命運事件卡設計",
      short: "用主題梗與兩難抉擇炒熱全場",
      summary: "事件卡是客製化大富翁的靈魂！少寫冷冰冰的「銀行退稅 50 元」，多寫「讓全桌笑出來的主題梗」與「二選一兩難決策」！",
      formula: "🃏 好事件卡公式 ＝【主題情境梗（1 句有畫面）】＋【清楚可執行的數值或二選一效果】，正負事件建議維持 60% 正面／40% 考驗！",
      principles: [
        "【6:4 爽感比例】太多扣錢卡會讓玩家挫折感太重；維持約 6 成獎勵/機會＋4 成小挫折，玩起來最歡樂。",
        "【加入「兩難抉擇卡」】例如：「跨系專案邀約：付 100 CP 立即免費升級任一自有建築，或拒絕邀約直接領 80 CP」，比純粹加減錢好玩十倍！",
        "【微互動卡】偶爾加入「所有玩家各請你喝一杯珍奶（每人給你 50）」或「與左邊玩家交換 100 現金」，立刻炒熱桌面互動。"
      ],
      ng: "「命運卡：你做壞事了，罰款 200 元。」（缺乏主題畫面感，純粹讓抽到的人不爽）",
      ok: "「命運卡：3D 列印半夜變成義大利麵怪獸！緊急重買一捲 PLA 線材，支出 100 CP（若你擁有『創客中心』免賠！）」",
      quiz: {
        q: "下列哪一張「機會卡」最能提升桌遊的策略抉擇與主題樂趣？",
        opts: [
          "獲得 50 元。",
          "必比登密探來訪：可選「花 100 NT$ 升級任一自有夜市攤位」，或「穩賺 120 NT$ 現金」！",
          "什麼事都沒發生，換下一位。"
        ],
        ans: 1,
        explain: "太棒了！二選一讓玩家依據當下現金與場上局勢做出有意義的決策，這就是現代桌遊設計的精髓！"
      }
    },
    {
      id: "ai-prompts",
      num: "06",
      title: "AI 提示詞：角色、公仔與代表物",
      short: "7 要素「可列印導向」Prompt 實驗室",
      summary: "想把大富翁的 4 位角色、特色房子/旅館與金幣印成實體 3D 配件？切記：不要寫「電影暗黑插畫」，要寫「純白底 ZBrush 灰模雕塑＋加粗武器＋平圓底座」！",
      formula: "🤖 7 要素公式 ＝ 物件尺寸類別 ＋ 角色與加粗道具 ＋ 英雄/Q版比例 ＋ 緊湊免支撐姿態 ＋ 25mm 平圓底座 ＋ 白底灰模均光 ＋ 負面防雷詞",
      principles: [
        "【黃金兩段式管線】先用 Gemini / Midjourney / ChatGPT 生出「純白底灰模圖」確認粗細與剪影，再丟進 Tripo3D / Meshy / MakerLab 轉成 .STL！",
        "【防斷核心】32mm 棋子的細劍、細珍奶吸管、飄逸披風一定會斷！提示詞必寫 chunky thick（加粗）、tucked close to torso（貼身收攏）。",
        "【系列統一畫風】4 位玩家角色共用的後半段「比例＋底座＋灰模材質＋白底」一字不改（Style Anchor），印出來就像精品套裝！"
      ],
      ng: "「Epic dark glowing anime character holding razor-thin sword with swirling purple smoke and dramatic dungeon lighting」（轉 3D 必長塑膠瘤、細劍一拆就斷！）",
      ok: "「3D printable 32mm tabletop miniature, heroic chunky proportions, thick weapon tucked close, standing on flat circular beveled 25mm base, matte light-gray ZBrush clay sculpt, pure white background, even soft lighting」",
      media: { img: "./assets/ex_ng_vs_ok.jpg", cap: "左：NG 電影插畫風（煙霧變腫瘤、細杖必斷） ｜ 右：OK 3D 列印灰模風（純白底、粗壯比例、平圓底座）" },
      interactive: "promptlab",
      video: { id: "g83bHGvGlfg", title: "會打字就能做 3D 模型！用 Tripo 從圖片生成到列印 10 多個公仔", ch: "阿文菌 · 4:32" },
      quiz: {
        q: "為什麼在生成準備轉 3D 列印的角色概念圖時，要指定「純白背景＋均勻柔光＋霧面淺灰黏土（Matte Gray Clay）」？",
        opts: [
          "因為圖生 3D AI 是靠光影明暗推算立體形狀，暗黑陰影與背景雜物會被誤判成凹凸洞與黏在身上的塑膠塊",
          "因為 3D 列印機只能印灰色的塑膠",
          "只是為了省電"
        ],
        ans: 0,
        explain: "完全掌握核心原理！純白底＋均光灰模能讓 AI 100% 專注重建乾淨正確的 3D 幾何形狀。"
      }
    },
    {
      id: "printing",
      num: "07",
      title: "3D 列印製作與配件規格",
      short: "FDM 多色米寶 × 光固化精細角色",
      summary: "不同大富翁配件適合不同列印策略：玩家角色要細緻、房子旅館要快印大量、金幣代幣最適合平放換層雙色印！",
      formula: "🖨️ 黃金分工：32mm 玩家角色（MSLA 韌性樹脂 或 FDM 0.2mm 噴嘴）｜ 18mm 房子旅館＆金幣（FDM 0.4mm 多色啞光 PLA 滿盤批量印）",
      principles: [
        "【AI 模型切片前 3 分鐘健檢】① 右鍵修復非流形破面 ② 底部往下切 0.5mm 確保 100% 平貼熱床 ③ 鎖定標準身高（玩家 32mm、房子 16mm、旅館 24mm）。",
        "【平放 1 次換色印雙色金幣】把兩階浮雕代幣平放熱床，在高度 2.4mm 處設定換色，整盤 30 顆金幣只要換料 1 次，無 AMS 也能手動暫停換線！",
        "【底座硬幣配重術】玩家棋子太輕容易倒？在 Ø25mm 底座下方留 2mm 圓槽黏 1 元硬幣，或套上四色卡扣環 1 秒區分 1P–4P！"
      ],
      ng: "「直接把網路或 AI 下載的檔案丟進切片機、不看尺寸也不修平底，印完變 12 公分大還全盤炒麵。」",
      ok: "「先統一底座 Ø25mm、底部切平、開樹狀支撐（Z 間距 0.16mm）並用啞光 PLA 印製房子與代幣，1.5 小時就能印出整套豪華配件！」",
      media: { img: "./assets/wiki_bambu_ams.jpg", cap: "FDM 多色系統（AMS）滿盤批量印製 4 色房子、旅館與代幣效率最高！" },
      video: { id: "k-_aVLLnSXI", title: "The SECRET to printing ANY miniature in PLA（FDM 0.2mm 印微縮秘訣）", ch: "Once in a Six Side · 25:12" },
      quiz: {
        q: "想用家用 FDM 印出 30 枚「底面深藍、凸起皇冠金黃」的雙色大富翁代幣，哪種作法最省料又最快？",
        opts: [
          "把代幣垂直立起來印，讓機器每層換色 200 次",
          "設計兩階平坦浮雕並平放熱床，在 2.4mm 層高處設定換色，整盤 30 顆只需換料 1 次！",
          "印完後全部自己拿牙籤塗色"
        ],
        ans: 1,
        explain: "行家思維！『平放＋分層換色（Filament Swap at Layer）』整盤只換料 1 次，幾乎零廢料，效果堪比開模商品！"
      }
    },
    {
      id: "playtest",
      num: "08",
      title: "快速打樣與桌遊測試（Playtest）",
      short: "紙本先跑通 → 再印 3D 豪華版",
      summary: "千萬別還沒試玩就先花 20 小時印完所有 3D 零件！專業桌遊設計師永遠遵守「先 PnP 紙本／網頁試玩改平衡 → 確認好玩再印 3D 終版」。",
      formula: "🧪 迭代三部曲：本網站「互動圖板擲骰盲測（10 分鐘）」→ 列印 A4 紙本圖板＋測試棋子（30 分鐘）→ 修正數值後正式 3D 列印全套！",
      principles: [
        "【不口頭補充原則】請同學試玩時作者封口只做筆記——凡是玩家發問「這格要付多少？技能什麼時候用？」代表規則書或地格資訊不夠清楚。",
        "【記錄三個關鍵指標】① 第 1 棟房子在第幾回合出現？ ② 單局總時間是否落在 25–35 分鐘？ ③ 第 1 名與第 4 名差距是否過於懸殊？",
        "【3D 測試件先印 1 顆】正式滿盤開印前，先單獨印「1 隻玩家棋子＋1 棟房子＋1 顆代幣」，實際擺上圖板確認格子放得下、手指好拿取再量產！"
      ],
      ng: "「規則都還沒試玩，先把 40 個地標跟 60 棟房子全印好，試玩第一局才發現圖板格子畫太小放不下！」",
      ok: "「先在工作坊互動圖板擲骰跑 10 回合驗證經濟平衡，再印出 1 組 3D 測試件放上 A4 PnP 紙板量測手感，確認滿分再批量出件！」",
      media: { img: "./assets/wiki_boardgame_minis.jpg", cap: "先試玩定版、再精細 3D 列印與塗裝，每一步都把時間花在刀口上！" },
      quiz: {
        q: "在正式耗時 10 小時滿盤 3D 列印全套大富翁角色與 30 棟房子前，最聰明的前置步驟是什麼？",
        opts: [
          "一次把 100% 填充打開直接開印，比較堅固",
          "先完成紙本／數位試玩確認數值好玩，並先單印 1 隻棋子＋1 棟房子擺上圖板實測比例與手感",
          "把所有檔案放大 200% 避免太小"
        ],
        ans: 1,
        explain: "專業！『先驗證玩法、再印單組尺寸測試件、最後量產』是所有成功桌遊設計師與 3D 列印老手的共通鐵律！"
      }
    }
  ];

  // ==================== 10 項定稿檢核清單 ====================
  const REVIEW_CHECKLIST = [
    { id: "c1", text: "主題世界觀一致：貨幣名稱、監獄格、起點與事件卡都已轉譯成專屬主題用語（沒有殘留生硬的傳統用語）。" },
    { id: "c2", text: "防拖戲與無淘汰設計：已明確寫出勝利／結算條件（如 12 回合結算）與破產紓困規則，整局控制在 25–40 分鐘。" },
    { id: "c3", text: "玩家決策感：已加入「雙骰擇一」或 4 位玩家差異化主動技能，避免純靠擲骰運氣。" },
    { id: "c4", text: "20 格環狀圖板完整：4 個角落格功能清楚，6 組同色地段價格沿順時針平滑遞增。" },
    { id: "c5", text: "經濟數值已試算：空地過路費約地價 30–35%（踩 3 次回本），且已在互動圖板實際擲骰測試至少 8 回合。" },
    { id: "c6", text: "事件卡好玩有梗：至少完成 8 張機會／命運卡，包含主題笑點與至少 1 張「二選一兩難抉擇卡」。" },
    { id: "c7", text: "AI 3D 提示詞符合可列印規範：已寫明灰模白底（matte gray clay, white background）、加粗道具、平圓底座與負面防雷詞。" },
    { id: "c8", text: "剪影與無障礙識別：4 位玩家角色就算全印成單色灰模，也能從 30 公分桌距一眼分辨職業。" },
    { id: "c9", text: "3D 列印尺寸與製程確認：已規劃好角色（32mm）、房子（16–24mm）與代幣（20–26mm）的物理尺寸，確保圖板格子放得下。" },
    { id: "c10", text: "授權與同儕盲測：不使用未授權商業 IP 販售，並完成一次「不口頭補充」同儕試玩回饋修正。" }
  ];

  return { GROUP_COLORS, THEME_PRESETS, CHAPTERS, REVIEW_CHECKLIST };
})();
