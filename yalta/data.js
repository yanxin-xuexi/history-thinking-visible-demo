/* =====================================================================
 * 「雅尔塔现场」完整版 · 内容数据（改文字只改这里）
 *
 * 每一条文字都标了来源（字段 s / src）。一共七种：
 *   官方材料原文   2026年山东卷第18题材料，逐字
 *   官方解析       《现代教育》2026·08 参考答案／考查目标／试题解析／答题分析
 *   协定原文译文   会议公报、《关于日本的协定》：逐字引自《国际条约集》（世界知识出版社）中译本
 *                  （经维基文库录文核对）；议定书赔偿部分未找到权威中译，仍为本游戏自译，待核
 *                  —— 超出官方材料
 *   史料意译       FRUS 会议记录的意译，不是逐字引文 —— 超出官方材料
 *   教材史实       统编教材通行史实 —— 超出官方材料
 *   通用史实·待核  通用二战史，请老师对照教材 —— 超出官方材料
 *   虚构           人物、道具、对白、结局
 *
 * 规则：
 *   - 只有虚构人物开口说话；真实领导人只以背影出现，台词一律是「史料意译」。
 *   - 真实译员（波伦、巴甫洛夫）不说话。
 *   - 剧本里标⚠的史实不用；实在要用的，改成泛述并标出。
 *   - 括号里的 F 编号对应《雅尔塔现场-剧本初稿.md》第6节的史实核查表。
 * ===================================================================== */
window.DATA = {
SOURCE: "2026年山东卷第18题（材料与官方解析见《现代教育》2026·08）",
SAVE_KEY: "yalta-full-v1",

/* ---------------- 章节 ---------------- */
CHAPTERS: [
  { id:"pro", no:"序幕", name:"旧照片", when:"2026年 · 高三历史课", first:"pro_class", date:"2026年11月", mins:2,
    goals:[ {f:"pro_chen", t:"听陈老师说完"}, {f:"pro_photo", t:"看清那张老照片"} ] },
  { id:"a1", no:"第一幕", name:"抵达里瓦几亚", when:"1945年2月3日—4日 · 克里米亚", first:"a1_out", date:"1945年2月4日", mins:8,
    clip:"assets/clip-arrival.mp4",
    goals:[ {f:"a1_klein", t:"在门廊找文书组长克莱恩报到"}, {f:"a1_brief", t:"去地图室，读前线简报"}, {f:"a1_pins", t:"把军旗钉钉到战局图上"} ],
    conclusion:"c1" },
  { id:"a2", no:"第二幕", name:"一条线，一个词", when:"1945年2月6日—10日 · 里瓦几亚宫", first:"a2_hall", date:"1945年2月6日", mins:10,
    goals:[ {f:"a2_ch", t:"在会议厅听丘吉尔谈波兰"}, {f:"a2_st", t:"听斯大林谈波兰"}, {f:"a2_trace", t:"在草图上描出波兰边界"}, {f:"a2_drafts", t:"去翻译工作室，看三份草稿"}, {f:"a2_word", t:"给 reorganized 选一个译法"} ],
    conclusion:"c2" },
  { id:"a3", no:"第三幕", name:"不在场的人", when:"1945年2月8日—11日 · 深夜", first:"a3_corr", date:"1945年2月8日 深夜", mins:12,
    goals:[ {f:"a3_listen", t:"在书房门外听"}, {f:"a3_trans", t:"誊写那份协定"}, {f:"a3_cal", t:"拨日历：两个月或三个月"}, {f:"a3_seal", t:"封缄"} ],
    conclusion:"c3", clip:"assets/clip-seal.mp4", clipAt:"end" },
  { id:"a4", no:"第四幕", name:"各写各的雅尔塔", when:"1945 → 1955 · 档案室", first:"a4_rec", date:"1945—1955", mins:7,
    goals:[ {f:"a4_gray", t:"找档案员格雷太太"}, {f:"a4_time", t:"拉开抽屉，把档案钉上时间墙"} ],
    conclusion:"c4", clip:"assets/clip-years.mp4", clipAt:"end" },
  { id:"a5", no:"第五幕", name:"1955年的讲义", when:"1955年 · 学院 · 一个晚上", first:"classroom", date:"1955年", mins:15,
    goals:[] },
  { id:"epi", no:"尾声", name:"交卷", when:"2026年 · 高三历史课", first:"epi_class", date:"2026年11月", mins:3, goals:[] }
],

/* ---------------- 人物 ---------------- */
// por：剪影的样式。fic:true 表示虚构人物（开口说话的都是虚构人物）
CHARS: {
  me:      { name:"", title:"" },
  wei:     { name:"魏安德", title:"你 · 美国代表团初级俄语译员（虚构）", por:"wei", fic:true },
  chen:    { name:"陈老师", title:"高三历史老师（虚构）", por:"chen", fic:true },
  klein:   { name:"克莱恩", title:"美方文书组长（虚构）", por:"klein", fic:true },
  nina:    { name:"尼娜", title:"宫里的苏方服务员（虚构）", por:"nina", fic:true },
  misha:   { name:"米沙", title:"苏方初级译员（虚构）", por:"misha", fic:true },
  dorothy: { name:"多萝西", title:"美方打字员（虚构）", por:"dorothy", fic:true },
  gray:    { name:"格雷太太", title:"档案员（虚构）", por:"gray", fic:true },
  zhou:    { name:"老周", title:"学院教务处（虚构）", por:"zhou", fic:true },
  lin:     { name:"小林", title:"同学（虚构）", por:"lin", fic:true },
  fdr:     { name:"罗斯福", title:"背影", por:"back" },
  stalin:  { name:"斯大林", title:"背影", por:"back" },
  churchill:{ name:"丘吉尔", title:"背影", por:"back" }
},

/* ---------------- 魏安德的笔记本（证据卡） ----------------
 * 字段：
 *   text    卡面内容（史实），src 为它的来源
 *   inf     「这是我的推断」：玩家挑一个站得住的；挑错不扣分，看 why 后重挑（措辞虚构）
 *   a5      第五幕可作批注依据：fit 填 背景 bg ／ 决议内容 res ／ 影响 eff
 *   dim     第五幕线索板可连到的钉子
 */
NB: {
  /* 第一幕 */
  n_tel1:{ act:"a1", title:"电报抄件 · 1月6日", text:"丘吉尔1945年1月6日致电斯大林，询问1月间能否在东线发动大规模攻势。", src:"通用史实（F05：《斯大林与罗斯福、丘吉尔等通信集》第383号）",
    inf:[ {t:"西线吃紧时，英方希望苏军在东线出力。", ok:true},
          {t:"英美军队已经到了覆灭的边缘。", ok:false, why:"电报只是“询问能否发动攻势”。“覆灭”是你加进去的词。"} ],
    a5:{ fit:["bg"] } },
  n_tel2:{ act:"a1", title:"电报抄件 · 1月7日", text:"斯大林1月7日复电：苏军最迟于1月下半月发动大规模攻势。", src:"通用史实（F05：同上，第384号）",
    inf:[ {t:"苏方答应了，时间上和英方的询问接得上。", ok:true},
          {t:"苏军发动攻势，就是为了拯救英美军队。", ok:false, why:"复电只说了时间，没说动机。“应盟国请求提前”是一种说法，史学界有争议（F06）。"} ],
    a5:{ fit:["bg"] } },
  n_ardennes:{ act:"a1", title:"前线简报 · 西线", text:"阿登战役1944年12月16日开始，到1月下旬，西线战线基本恢复。", src:"通用史实·待核（F07，建议以教材表述为准）",
    inf:[ {t:"西线确实吃紧过，但到1月下旬已经稳住。", ok:true},
          {t:"西线盟军全靠苏军才没垮。", ok:false, why:"简报里没有这层因果。把“同时发生”说成“因为……所以……”，就是加了观点。"} ],
    a5:{ fit:["bg"] } },
  n_offensive:{ act:"a1", title:"前线简报 · 东线", text:"1945年1月12日，苏军发动维斯瓦河—奥得河攻势，2月初推进到奥得河一线。", src:"通用史实（F06；不采用“距柏林约70公里”这一待核数字）",
    inf:[ {t:"开会时，苏军是离柏林最近的一方。", ok:true},
          {t:"战争已经打完了，开会只是走个形式。", ok:false, why:"简报写的是“推进到奥得河一线”，战争还没有结束。"} ],
    a5:{ fit:["bg"] } },
  c1:{ act:"a1", concl:true, title:"第一幕结论（这是我的推断）", text:"三国带着各自的筹码来到雅尔塔：谁的军队在哪里，谁在谈判桌上的分量就重。这是一场讨价还价。", src:"我的推断（由本幕证据得出）" },

  /* 第二幕 */
  n_speech:{ act:"a2", title:"会议厅 · 两段发言（史料意译）", text:"丘吉尔：波兰对英国是荣誉问题。斯大林：对苏联来说，不只是荣誉，也是安全问题，敌人两次经由波兰走廊进攻俄国。", src:"史料意译（F09：FRUS 第三次全体会议，2月6日；非逐字）",
    inf:[ {t:"两国看波兰，用的是不同的尺子：荣誉与安全。", ok:true},
          {t:"英国根本不在乎波兰。", ok:false, why:"发言里英方明确说了“荣誉问题”。说他“不在乎”，是你的评价。"} ] },
  n_border:{ act:"a2", title:"公报 · 波兰边界", text:"公报写明：“波兰的东疆，当依照寇松线，而在若干区域应作出对波兰有利的自五公里到八公里的逸出。”又写明：“关于波兰西疆的最后定界，应待和会解决。”", src:"协定原文译文（F08：《苏英美三国克里米亚（雅尔塔）会议公报》，载《国际条约集（1945—1947）》，世界知识出版社，1959；据维基文库录文，页码待核；“波兰”部分，议定书第七部分同文）" },
  n_poland:{ act:"a2", title:"公报 · 波兰政府", text:"公报写明：现今在波兰执行职权的临时政府，“应该在更广大的基础上实行改组，以容纳波兰国内外民主领袖”；新政府“应当保证：尽速根据普遍选举与秘密投票方式举行自由的不受限制的选举”。", src:"协定原文译文（F08：《苏英美三国克里米亚（雅尔塔）会议公报》，载《国际条约集（1945—1947）》，世界知识出版社，1959；据维基文库录文，页码待核；“波兰”部分，议定书第七部分同文）",
    a5:{ fit:["res"] } },
  n_germany:{ act:"a2", title:"草稿一 · 德国", text:"公报写明：“三国部队将各自占领德国的一个区域。”法兰西如果愿意，“三国当邀请它承受一个占领区，并参与管制委员会，作为第四委员”。", src:"协定原文译文（F10：《苏英美三国克里米亚（雅尔塔）会议公报》，载《国际条约集（1945—1947）》，世界知识出版社，1959；据维基文库录文，页码待核；“德国的占领与管制”部分）",
    a5:{ fit:["res"] } },
  n_repar:{ act:"a2", title:"草稿二 · 赔偿", text:"赔偿：以总额200亿美元、其中50%归苏联，作为莫斯科赔偿委员会的讨论基础；英国认为不应提出任何数字。", src:"协定原文译文（F11：议定书第五部分；本游戏自译，待以《国际条约集》核对）",
    inf:[ {t:"赔偿只是“讨论基础”，三国意见并不一致。", ok:true},
          {t:"赔偿数字已经定死了。", ok:false, why:"原文写的是“作为讨论基础”，英国还保留了意见。"} ],
    a5:{ fit:["res"] } },
  n_communique:{ act:"a2", title:"草稿三 · 公报", text:"公报写道：“我们不屈不挠的宗旨，就是要消灭德国的军国主义和纳粹主义，要确保德国决不能够再扰乱世界的和平。”", src:"协定原文译文（F12：《苏英美三国克里米亚（雅尔塔）会议公报》，载《国际条约集（1945—1947）》，世界知识出版社，1959；据维基文库录文，页码待核；1945年2月11日签署，2月12日发表）",
    a5:{ fit:["res"] } },
  n_two:{ act:"a2", title:"一个词，两种读法", text:"同一句“改组”，苏方读作在现有临时政府基础上扩大，英美读作重新组建政府。战后，美苏双方围绕波兰等问题相互指责对方违背协议。", src:"虚构情节＋泛述（剧本E2-6，原为⚠，已改为泛述，请老师审核）",
    inf:[ {t:"措辞模糊，给了双方各自解读的空间。", ok:true},
          {t:"一定是某一方故意撒谎。", ok:false, why:"纸上的同一个词，确实可以读出两种意思。认定“谁撒谎”，已经是立场了。"} ] },
  c2:{ act:"a2", concl:true, title:"第二幕结论（这是我的推断）", text:"条文写得越模糊，双方越都能说自己守约、对方违约。会议的决议是三方妥协出来的。", src:"我的推断（由本幕证据得出）" },

  /* 第三幕 */
  n_talk:{ act:"a3", title:"书房门外（史料意译）", text:"2月8日：斯大林说，不满足这些条件，他难以向苏联人民解释；罗斯福说，他还没有同蒋介石谈过，不能代表中国人说话；斯大林认为，暂时不必告诉中国人。", src:"史料意译（F18：FRUS 第393号文件，波伦记录；非逐字）",
    inf:[ {t:"关于中国的条件，是在中国不在场时谈的。", ok:true},
          {t:"罗斯福已经代表中国同意了。", ok:false, why:"罗斯福自己说“不能代表中国人说话”。"} ] },
  n_terms:{ act:"a3", title:"《关于日本的协定》· 条件", text:"“1．外蒙古（蒙古人民共和国）的现状须予维持。”……“乙、大连商港须国际化，苏联在该港的优越权益须予保证，苏联之租用旅顺港为海军基地须予恢复；丙、对担任通往大连之出路的中东铁路和南满铁路应设立一苏中合办的公司以共同经营之；经谅解，苏联的优越权益须予保证而中国须保持在满洲的全部主权。”", src:"协定原文译文（F15：《苏美英三国关于日本的协定》，载《国际条约集（1934—1944）》，世界知识出版社，1961；据维基文库录文，与中国人民抗日战争纪念馆网刊本一致，页码待核）",
    a5:{ fit:["res","eff"] } },
  n_consent:{ act:"a3", title:"《关于日本的协定》· 同意", text:"协定写明：“经谅解，有关外蒙古及上述港口铁路的协定尚须征得蒋介石委员长的同意。”又写明：“三强领袖同意，苏联之此项要求须在击败日本后毫无问题地予以实现。”", src:"协定原文译文（F16：同上）",
    inf:[ {t:"“须征得……同意”和“毫无问题地予以实现”写在同一份文件里，中国的同意被预设了。", ok:true},
          {t:"中国当场同意了。", ok:false, why:"签名栏里没有中国。"} ],
    a5:{ fit:["res"] } },
  n_signers:{ act:"a3", title:"签名栏", text:"协定于1945年2月11日由斯大林、罗斯福、丘吉尔签署。中国代表：无。", src:"协定原文（F17）＋虚构道具（空椅子）",
    a5:{ fit:["res","eff"] } },
  n_war:{ act:"a3", title:"公平卡 · 数日子", text:"协定写：“在德国投降及欧洲战争结束后两个月或三个月内苏联将参加同盟国方面对日作战。”德国1945年5月8日投降；苏联8月8日对日宣战，8月9日出兵中国东北。", src:"协定原文译文（F14：《苏美英三国关于日本的协定》，载《国际条约集（1934—1944）》，世界知识出版社，1961；据维基文库录文，与中国人民抗日战争纪念馆网刊本一致，页码待核）＋教材史实（F22，以教材日期为准）",
    inf:[ {t:"苏联按协定期限对日参战，这一点也要写公道。", ok:true},
          {t:"苏联没有履行对日参战的约定。", ok:false, why:"日子数下来，正好三个月。批评要建立在史实上，不能只挑一边。"} ],
    a5:{ fit:["res","eff"] } },
  n_un:{ act:"a3", title:"公报 · 联合国", text:"公报写明：“当于1945年4月25日在美利坚合众国旧金山召开联合国会议，以便依照在顿巴敦橡园非正式会议中建议的方针准备这一个组织的宪章。”", src:"协定原文译文（F13：《苏英美三国克里米亚（雅尔塔）会议公报》，载《国际条约集（1945—1947）》，世界知识出版社，1959；据维基文库录文，页码待核；“联合国会议”部分）",
    a5:{ fit:["res","eff"] } },
  c3:{ act:"a3", concl:true, title:"第三幕结论（这是我的推断）", text:"中国的事，是在中国缺席时被决定的，而且被封存了起来。同一份协定里，苏联对日参战的承诺后来也确实兑现了。", src:"我的推断（由本幕证据得出）" },

  /* 第四幕（档案） */
  d1:{ act:"a4", title:"1945年2月12日 · 会议公报", year:"1945", text:"会议公报发表，里面没有远东问题的协定。", src:"史实（F20：FRUS 第503号文件注1）" },
  d2:{ act:"a4", title:"1945年6月15日 · 通报", year:"1945", text:"美国驻华大使赫尔利向蒋介石正式通报协定内容。", src:"史实（F21）" },
  d3:{ act:"a4", title:"1946年2月11日 · 公布", year:"1946", text:"美、英、苏三国公布《关于日本的协定》。", src:"史实（F20）" },
  d4:{ act:"a4", title:"1947年 · 冷战", year:"1947", text:"杜鲁门主义出台，美苏冷战开始；以美国为首和以苏联为首的两大阵营逐渐形成。", src:"教材史实", dim:"cold" },
  d5:{ act:"a4", title:"1950年2月14日 · 条约", year:"1950", text:"《中苏友好同盟互助条约》及关于中国长春铁路、旅顺口和大连的协定签订。", src:"史实（F25：中华人民共和国条约数据库）", dim:"china",
    a5:{ fit:["eff"] } },
  d6:{ act:"a4", title:"1952年12月31日 · 移交", year:"1952", text:"苏联将中国长春铁路移交中国。", src:"史实（F26，二手来源，建议以教材为准）", dim:"china",
    a5:{ fit:["eff"] } },
  d7:{ act:"a4", title:"1953年 · 讲学", year:"1953", text:"苏联历史学者弗·尼·尼基甫洛夫应聘来中国讲学，在某学院讲授世界史课程。", src:"官方材料原文", dim:"time" },
  d8:{ act:"a4", title:"1955年 · 旅顺口", year:"1955", text:"苏联军队撤出旅顺口。", src:"史实（F27，只写年份，具体日期待核）", dim:"china",
    a5:{ fit:["eff"] } },
  d9:{ act:"a4", title:"1955年 · 讲义", year:"1955", text:"学院教务处根据他的讲义增订而成《世界通史讲义》一书，供中国学员使用。", src:"官方材料原文" },
  c4:{ act:"a4", concl:true, title:"第四幕结论（这是我的推断）", text:"同一场会，不同的时间、不同立场的人，会写成不同的样子。1955年的讲义，就写在“美苏对抗、中苏结盟”的那个节点上。", src:"我的推断（与官方解析“历史解释受时代影响”一致）" }
},

/* ---------------- 场景 ----------------
 * img 是图片候选列表：按顺序探测，第一张存在的就用；都不存在时用 css 画的占位场景。
 * floor：人物脚底所在的高度（%）；roam：可以走动的横向范围（%）；ph：人物高度（%）
 * 热点坐标为舞台百分比（舞台 16:9）。need / until 是出现条件（flag，前缀 ! 表示取反）
 */
SCENES: {
  pro_class:{ ch:"pro", name:"高三（3）班教室 · 2026", img:["assets/bg-2026-classroom.jpg"], css:"c2026", floor:93, roam:[54,62], spawn:58, ph:44, focus:.4, hero:"student",
    persp:[48,1.3], grade:"saturate(.55) sepia(.35) brightness(.87) contrast(.92)", light:{dir:"left"}, shadow:.6,
    npcs:[ {id:"chen", x:71, y:65, kind:"chen"} ],
    hotspots:[
      { id:"screen", label:"投影上的老照片", x:57,y:13,w:30,h:39, act:"photo", need:"pro_chen" },
      { id:"chen", label:"陈老师", x:85,y:42,w:12,h:54, act:"talk", talk:"chen" },
      { id:"win", label:"窗外", x:1,y:4,w:28,h:50, act:"look", lines:[["me","窗外的梧桐叶黄了一半，风一吹，落在操场的跑道上。","虚构"]] },
      { id:"count", label:"黑板角", x:40,y:22,w:7.5,h:20, act:"look", lines:[["me","黑板角上写着“距高考 207 天”，数字是今早值日生改的。","虚构"]] },
      { id:"note", label:"同桌的纸条", x:20,y:72,w:13,h:14, act:"look", lines:[["me","同桌在桌下塞过来一张纸条：“这题我选不出来。”你把纸条翻过去，没回。","虚构"]] },
      { id:"fan", label:"投影仪", x:63,y:0,w:10,h:6, act:"look", lines:[["me","投影仪的风扇嗡嗡响，灯泡烤得前排同学直扇风。","虚构"]] }
    ] },

  a1_out:{ ch:"a1", name:"里瓦几亚宫 · 门廊外", img:["assets/bg-livadia-snow.jpg"], css:"snow", floor:93, roam:[5,66], spawn:14, ph:44, focus:.3, snow:true,
    persp:[50,.65], grade:"saturate(.7) brightness(.97) contrast(.9)", light:{dir:"left", f:"brightness(1.22) saturate(.85)", o:.6}, shadow:.38,
    npcs:[ {id:"klein", x:52, y:82, kind:"klein"}, {id:"nina", x:60, y:86, kind:"nina"} ],
    hotspots:[
      { id:"klein", label:"克莱恩", x:70,y:50,w:12,h:46, act:"talk", talk:"klein1" },
      { id:"nina", label:"尼娜", x:83,y:50,w:12,h:46, act:"talk", talk:"nina1" },
      { id:"car", label:"车门", x:27,y:62,w:17,h:16, act:"look", lines:[["me","车门上结了一层冰花。你用指甲划了一道，冰屑落进袖口，凉得你一哆嗦。","虚构"]] },
      { id:"sweep", label:"扫雪的人", x:46,y:61,w:11,h:9, act:"look", lines:[["me","远处有人在扫台阶上的雪，扫一阵，停下来往手心里哈口气，再接着扫。","虚构"]] },
      { id:"sea", label:"海", x:68,y:40,w:32,h:10, act:"look", lines:[["me","山坡下面是灰色的海，看不出哪里是浪、哪里是天。","虚构"]] },
      { id:"pocket", label:"口袋", x:8,y:84,w:10,h:12, act:"look", lines:[["me","你摸了摸大衣口袋。那张明信片还在：天津的老保姆托人寄来的，邮戳已经模糊了。","虚构"],["me","正面印着海河上的桥。背面只有一行字：“少爷，天冷，多穿衣。”","虚构"]] },
      { id:"door", label:"宫门 → 地图室", x:47,y:38,w:20,h:23, act:"go", to:"a1_map", need:"a1_klein", lock:"先去找克莱恩报到。" }
    ] },
  a1_map:{ ch:"a1", name:"里瓦几亚宫 · 地图室", img:["assets/bg-maproom.jpg"], css:"maproom", floor:95, roam:[6,92], spawn:10, ph:44, focus:.45,
    persp:[43,1.0], grade:"saturate(.7) sepia(.18) brightness(.82) contrast(.95)", light:{dir:"left", f:"brightness(1.3) saturate(.9)", o:.75}, shadow:.6,
    hotspots:[
      { id:"map", label:"战局图", x:20,y:57,w:46,h:22, act:"mini", mini:"pins", need:"a1_brief", lock:"先读一读前线简报（右边桌上的夹子）。" },
      { id:"brief", label:"前线简报", x:72,y:54,w:13,h:12, act:"look", give:["n_ardennes","n_offensive"], set:"a1_brief",
        lines:[["me","简报夹的铁扣冰凉，里面是两页打字稿，边角上有铅笔改过的痕迹。","虚构"],["me","一页写西线，一页写东线。你把要点抄进笔记本。","虚构"]] },
      { id:"samovar", label:"茶炊", x:79,y:31,w:9,h:22, act:"look", lines:[["me","铜茶炊咕嘟咕嘟响。尼娜刚添过水，壶嘴上挂着一串水珠。","虚构"]] },
      { id:"win", label:"窗", x:3,y:2,w:19,h:48, act:"look", lines:[["me","雪停了。院子里停着一排黑色的车，司机们靠在车边跺脚。","虚构"]] },
      { id:"back", label:"← 回门廊", x:0,y:60,w:5,h:36, act:"go", to:"a1_out" }
    ] },

  a2_hall:{ ch:"a2", name:"里瓦几亚宫 · 全体会议厅", img:["assets/bg-conference-hall.jpg","assets/yalta-table.jpg"], css:"hall", floor:99, roam:[14,86], spawn:50, ph:38, focus:.5,
    persp:[19,.4], grade:"saturate(.75) sepia(.12) brightness(.95) contrast(.95)", light:{dir:"left", f:"brightness(1.2) saturate(.9)", o:.6}, shadow:.5,
    npcs:[ {id:"churchill", x:23, kind:"back", seat:true}, {id:"fdr", x:36, kind:"back", seat:true}, {id:"stalin", x:66, kind:"back", seat:true} ],
    hotspots:[
      { id:"churchill", label:"丘吉尔（背影）", x:15,y:58,w:14,h:41, act:"talk", talk:"d_ch" },
      { id:"stalin", label:"斯大林（背影）", x:58,y:68,w:15,h:31, act:"talk", talk:"d_st" },
      { id:"fdr", label:"罗斯福（背影）", x:30,y:68,w:13,h:31, act:"look", lines:[["me","罗斯福坐在正对你的那把椅子上，你只看得见他的肩膀和椅背。他今天话不多。","虚构（对在场情形的描写，不作史实断言）"]] },
      { id:"map", label:"桌上的草图", x:43,y:56,w:15,h:16, act:"mini", mini:"trace", need:"a2_ch", need2:"a2_st", lock:"先听完两个人对波兰怎么说。" },
      { id:"pencil", label:"铅笔", x:70,y:55,w:9,h:10, act:"look", lines:[["me","每个座位前都有一排削好的铅笔。会开到一半，有一支已经被咬出了牙印。","虚构"]] },
      { id:"flags", label:"三面小旗", x:45,y:34,w:14,h:22, act:"look", lines:[["me","桌上只有三面小旗。","虚构"]] },
      { id:"sea", label:"窗外", x:2,y:3,w:20,h:48, act:"look", lines:[["me","窗外是黑海，灰得像一块没擦干净的石板。","虚构"]] },
      { id:"door", label:"→ 翻译工作室", x:88,y:20,w:11,h:34, act:"go", to:"a2_type" }
    ] },
  a2_type:{ ch:"a2", name:"美方翻译工作室", img:["assets/bg-typing-room.jpg"], css:"typeroom", floor:80, roam:[37,51], spawn:40, ph:44, focus:.45,
    persp:[10,.9], grade:"saturate(.7) sepia(.3) brightness(.78) contrast(.95)", light:{dir:"right"}, shadow:.6,
    occ:["0% 52%, 10% 52%, 10% 58%, 18% 58%, 27% 58.5%, 32% 60%, 34.5% 61.5%, 34% 87%, 33% 89%, 25.5% 98%, 25.5% 100%, 0% 100%",
         "55.5% 63%, 60% 61%, 63% 58%, 72% 58%, 76% 59%, 78% 55%, 87% 55%, 88% 63%, 93% 64%, 100% 62%, 100% 100%, 57% 100%, 56.5% 70%"],
    npcs:[ {id:"dorothy", x:15, y:76, h:52, kind:"dorothy"}, {id:"misha", x:61, y:80, h:52, kind:"misha"} ],
    hotspots:[
      { id:"dorothy", label:"多萝西", x:34,y:44,w:12,h:52, act:"talk", talk:"dorothy2" },
      { id:"misha", label:"米沙", x:49,y:44,w:12,h:52, act:"talk", talk:"misha2" },
      { id:"tw", label:"打字机（波兰声明）", x:7,y:51,w:12,h:13, act:"mini", mini:"word", need:"a2_trace", need2:"a2_drafts", lock:"先把会议厅的草图和桌上的三份草稿处理完。" },
      { id:"drafts", label:"三份草稿", x:19,y:57,w:13,h:9, act:"look", give:["n_germany","n_repar","n_communique"], set:"a2_drafts",
        lines:[["me","桌上摊着三份草稿，一份比一份改得厉害。复写纸的蓝印蹭到了你的手腕上。","虚构"]] },
      { id:"cig", label:"烟盒", x:63,y:57,w:9,h:10, act:"look", lines:[["misha","这个“骆驼”的盒子，我还没有。你们下次来，能带一个吗？我不抽，只是收着。","虚构"]] },
      { id:"plaque", label:"墙上的木牌", x:46,y:14,w:27,h:28, act:"look", lines:[["me","墙上挂着一排空白的小木牌，不知道原来是做什么用的。","虚构"]] },
      { id:"chair", label:"角落的椅子", x:71,y:42,w:8,h:18, act:"look", lines:[["me","角落里有一把空椅子。没人坐，也没人搬走。","虚构"]] },
      { id:"back", label:"← 回会议厅", x:0,y:56,w:5,h:40, act:"go", to:"a2_hall" }
    ] },

  a3_corr:{ ch:"a3", name:"书房外的走廊 · 深夜", img:["assets/bg-study-corridor.jpg"], css:"studydoor", floor:92, roam:[5,68], spawn:12, ph:44, focus:.45, dark:.25,
    persp:[32,1.0], grade:"saturate(.6) sepia(.35) brightness(.72) contrast(.95)", light:{x:51}, shadow:.65,
    npcs:[ {id:"nina", x:28, y:84, kind:"nina"} ],
    hotspots:[
      { id:"door", label:"半掩的书房门", x:43,y:8,w:16,h:76, act:"talk", talk:"d_listen" },
      { id:"clock", label:"落地钟", x:61,y:15,w:8,h:55, act:"look", lines:[["me","落地钟走得很响。你数到第六十下，门里的声音还没停。","虚构"]] },
      { id:"tray", label:"托盘", x:76,y:59,w:14,h:10, act:"look", lines:[["me","托盘上的茶早凉了，杯沿上有一圈淡淡的柠檬印。","虚构"]] },
      { id:"nina", label:"尼娜", x:22,y:44,w:12,h:52, act:"talk", talk:"nina3" },
      { id:"go", label:"→ 翻译工作室", x:93,y:20,w:7,h:60, act:"go", to:"a3_type", need:"a3_listen", lock:"门里还在说话。" }
    ] },
  a3_type:{ ch:"a3", name:"美方翻译工作室 · 深夜", img:["assets/bg-typing-room.jpg"], css:"typeroom", floor:80, roam:[37,51], spawn:40, ph:44, focus:.5, dark:.3, chair:true,
    persp:[10,.9], grade:"saturate(.65) sepia(.32) brightness(.75) contrast(.95)", light:{dir:"right"}, shadow:.65,
    occ:["0% 52%, 10% 52%, 10% 58%, 18% 58%, 27% 58.5%, 32% 60%, 34.5% 61.5%, 34% 87%, 33% 89%, 25.5% 98%, 25.5% 100%, 0% 100%",
         "55.5% 63%, 60% 61%, 63% 58%, 72% 58%, 76% 59%, 78% 55%, 87% 55%, 88% 63%, 93% 64%, 100% 62%, 100% 100%, 57% 100%, 56.5% 70%"],
    npcs:[ {id:"klein", x:61, y:80, h:54, kind:"klein"} ],
    hotspots:[
      { id:"klein", label:"克莱恩", x:38,y:44,w:12,h:52, act:"talk", talk:"klein3" },
      { id:"agree", label:"协定草稿", x:19,y:57,w:13,h:9, act:"mini", mini:"transcribe" },
      { id:"cal", label:"墙上的日历", x:6,y:16,w:10,h:20, act:"mini", mini:"calendar", need:"a3_trans", lock:"先把协定誊完。" },
      { id:"env", label:"信封和火漆", x:63,y:57,w:9,h:10, act:"mini", mini:"seal", need:"a3_cal", lock:"还没誊完、核完。" },
      { id:"un", label:"公报草稿", x:89,y:63,w:9,h:9, act:"look", give:["n_un"], lines:[["me","压在下面的是一份公报草稿，讲联合国的事。你抄了一行。","虚构"]] },
      { id:"plaque", label:"墙上的木牌", x:46,y:14,w:27,h:28, act:"look", lines:[["me","那排空白木牌，今晚好像有了用处。","虚构"]] },
      { id:"chair", label:"空椅子", x:71,y:42,w:8,h:18, act:"look", lines:[["me","空椅子还在角落里。你忽然想在椅背上贴一张纸：“中国——未出席”。","虚构（象征道具）"]] }
    ] },

  a4_rec:{ ch:"a4", name:"档案室 · 1945—1955", img:["assets/bg-records-room.jpg"], css:"records", floor:92, roam:[8,52], spawn:40, ph:44, focus:.45,
    persp:[45,1.4], grade:"saturate(.65) sepia(.3) brightness(.8) contrast(.95)", light:{dir:"left"}, shadow:.6,
    npcs:[ {id:"gray", x:22, y:84, kind:"gray"} ],
    hotspots:[
      { id:"gray", label:"格雷太太", x:16,y:44,w:12,h:52, act:"talk", talk:"gray4" },
      { id:"cab", label:"档案柜与时间墙", x:34,y:14,w:40,h:62, act:"mini", mini:"drawers", need:"a4_gray", lock:"先找档案员登记。" },
      { id:"cal", label:"台历", x:71,y:51,w:7,h:9, act:"look", lines:[["me","台历停在某一页，没人再撕。","虚构"]] },
      { id:"clip", label:"回形针", x:60,y:88,w:6,h:6, act:"look", lines:[["me","地上有一枚回形针。你捡起来，别在了笔记本的封皮上。","虚构"]] },
      { id:"glass", label:"老花镜", x:88,y:58,w:8,h:9, act:"look", lines:[["me","格雷太太的老花镜搁在一摞登记簿上，镜腿用胶布缠过。","虚构"]] }
    ] },

  /* 第五幕：沿用 v2 的场景和坐标 */
  classroom:{ ch:"a5", name:"学院教室 · 1955", img:["assets/bg-classroom.jpg"], css:"c1955", floor:80, roam:[38,64], spawn:46, ph:36, focus:.62, night:true,
    persp:[60,1.4], grade:"saturate(.62) sepia(.32) brightness(.88) contrast(.94)", light:{dir:"left"}, shadow:.5,
    occ:["32% 79%, 40% 77.5%, 50% 76.5%, 55% 76%, 72% 74%, 73% 70%, 80% 70%, 82% 75%, 86% 74%, 100% 72%, 100% 100%, 32% 100%"],
    lamps:[{x:60,y:84,r:34}],
    exits:[{to:"corridor",label:"出门 → 走廊"},{to:"archive",label:"→ 资料室"}],
    hotspots:[
      { id:"lecture", label:"讲义", x:43.5,y:75,w:32,h:20, act:"lecture" },
      { id:"script", label:"一摞油印稿", x:85,y:77,w:15,h:18, act:"look", give5:["K1"], lines:[["me","一摞油印讲稿，纸边卷起来了，油墨蹭了你一手。","虚构"],["me","扉页上印着几行字：“1953年，苏联历史学者弗·尼·尼基甫洛夫应聘来中国讲学……”","官方材料原文（扉页为虚构道具）"]] },
      { id:"drawer", label:"课桌抽屉", x:1,y:70,w:23,h:16, act:"look", give5:["K4"], lines:[["me","抽屉有点卡，拽了两下才开。","虚构"],["me","里面压着一张旧报纸，头版大字是“中苏友好”，下面的小字被茶渍洇开了，看不清。","教材史实（报纸为示意道具）"],["me","报纸里还夹着半张食堂饭票，不知道是谁的。","虚构"]] },
      { id:"mug", label:"搪瓷缸", x:76.5,y:75,w:8.5,h:13, act:"look", lines:[["me","搪瓷缸上印着一朵大红花，边上磕掉了一块瓷。茶早凉了，你还是喝了一口。","虚构"]] },
      { id:"board", label:"黑板", x:59.5,y:23,w:40,h:34, act:"look", lines:[["me","白天的板书没擦干净。角落里不知谁写了四个字：“明早付印”，下面画了个圈。","虚构"]] },
      { id:"window", label:"窗", x:1,y:2,w:28,h:56, act:"look", lines:[["me","窗外黑透了。远处偶尔有自行车铃响一声，又没了。","虚构"]] }
    ] },
  archive:{ ch:"a5", name:"资料室 · 1955", img:["assets/bg-1955-archive.jpg"], css:"archive", floor:93, roam:[10,50], spawn:20, ph:42, focus:.55, night:true, nightScale:.45,
    persp:[28,1.05], grade:"saturate(.6) sepia(.35) brightness(.8) contrast(.95)", light:{dir:"right"}, shadow:.6,
    lamps:[{x:79,y:62,r:26}],
    npcs:[ {id:"lin", x:37, y:82, kind:"lin"} ],
    exits:[{to:"classroom",label:"← 回教室"},{to:"corridor",label:"→ 走廊"}],
    hotspots:[
      { id:"shelf1", label:"书架·战史", x:1,y:4,w:24,h:64, act:"look", give5:["E1","E2"], lines:[["me","书架上一排战史资料，书脊磨得发白。你把两条用得上的记在资料卡上。","虚构"]] },
      { id:"shelf3", label:"书架·战后国际", x:72,y:18,w:16,h:34, act:"look", give5:["E6"], lines:[["me","讲战后国际关系的几本，有一本缺了封面。你记下一句。","虚构"]] },
      { id:"lin", label:"小林", x:38,y:50,w:12,h:46, act:"talk", talk:"lin" },
      { id:"cork", label:"线索板", x:28,y:17,w:24,h:39, act:"board" },
      { id:"clip", label:"剪报夹", x:76,y:64,w:13,h:11, act:"look", give5:["K6"], lines:[["me","一夹国际时事剪报，夹子都生锈了。最上面一张讲的是两大阵营冷战对峙。","教材史实（剪报为示意道具）"]] },
      { id:"cabinet", label:"卡片目录柜", x:52,y:38,w:18,h:40, act:"look", lines:[["me","卡片目录柜。第三个抽屉卡住了，怎么也拉不开。","虚构"]] }
    ] },
  corridor:{ ch:"a5", name:"教务处走廊 · 1955", img:["assets/bg-1955-corridor.jpg"], css:"corridor", floor:88, roam:[10,50], spawn:30, ph:40, focus:.6, night:true, nightScale:.6,
    persp:[42,1.4], grade:"saturate(.6) sepia(.3) brightness(.86) contrast(.94)", light:{x:67}, shadow:.55,
    lamps:[{x:74,y:86,r:22}],
    npcs:[ {id:"zhou", x:67, y:84, kind:"zhou"} ],
    exits:[{to:"classroom",label:"← 回教室"},{to:"archive",label:"→ 资料室"}],
    hotspots:[
      { id:"notice", label:"公告栏", x:40,y:15,w:17,h:37, act:"look", give5:["K2"], lines:[["me","公告栏上钉着一张油印通知，四个角只钉了三个。","虚构"],["me","“1955年，学院教务处根据他的讲义增订而成《世界通史讲义》……明日付印。”","官方材料原文（通知为虚构道具）"]] },
      { id:"zhou", label:"教务处·老周", x:66,y:40,w:13,h:56, act:"talk", talk:"zhou" },
      { id:"wclock", label:"挂钟", x:78,y:4,w:10,h:16, act:"look", lines:[["me","走廊的挂钟比你的表快五分钟。也可能是你的表慢了。","虚构"]] },
      { id:"flask", label:"暖水瓶", x:53,y:65,w:6,h:21, act:"look", lines:[["me","教务处门口的暖水瓶还是热的。老周今晚也不打算走。","虚构"]] }
    ] },

  epi_class:{ ch:"epi", name:"高三（3）班教室 · 2026", img:["assets/bg-2026-classroom.jpg"], css:"c2026", floor:93, roam:[54,62], spawn:58, ph:44, focus:.5, hero:"student",
    persp:[48,1.3], grade:"saturate(.55) sepia(.35) brightness(.87) contrast(.92)", light:{dir:"left"}, shadow:.6,
    npcs:[ {id:"chen", x:71, y:65, kind:"chen"} ],
    hotspots:[ { id:"chen", label:"把答卷交给陈老师", x:85,y:42,w:12,h:54, act:"talk", talk:"epi" } ] }
},

/* ---------------- 对话 ----------------
 * 每一步：{w:说话人, t:文字, s:来源} ／ {give:[卡]} ／ {set:flag} ／ {choice:[{t,score,go,give,set}]} ／ {need, need2} 条件
 * w:"me" 是旁白（虚构）。真实领导人只出现在 d_ch / d_st / d_listen 里，全部是史料意译。
 */
DIALOGUES: {
  chen:[
    { need:"!pro_chen", w:"chen", t:"上课。今天这道题，先别急着下结论。", s:"虚构" },
    { need:"!pro_chen", w:"chen", t:"发下去的复印件，是1955年一本《世界通史讲义》里讲雅尔塔会议的一页。", s:"官方材料原文（转述）" },
    { need:"!pro_chen", w:"chen", t:"三个问题：哪些是史实、哪些是观点；为什么这样写；你会怎么改。", s:"官方材料原文（题目转述）" },
    { need:"!pro_chen", w:"chen", t:"答题之前，先看看屏幕上这张照片。照片边上站着的那个年轻人，你们注意到了吗？", s:"虚构" },
    { need:"!pro_chen", w:"chen", t:"他叫魏安德，美国代表团里一个年轻的译员。屋里的话他句句都听得见，可没有一句由他做主。", s:"虚构（设计说明：为什么从他的视角看）" },
    { need:"!pro_chen", w:"chen", t:"那张圆桌边上，也没有中国的座位。和中国有关的条件，是在中国不在场的时候写下的。", s:"虚构（设计说明）；“中国未参加”为史实（F17）" },
    { need:"!pro_chen", w:"chen", t:"所以我们先借他的眼睛看1945年。后面你们会遇到1955年的学员，最后回到2026年的你们自己，从中国的角度，再读这一页。", s:"虚构（设计说明：视角安排）" },
    { need:"!pro_chen", set:"pro_chen" },
    { need:"pro_chen", w:"chen", t:"去看照片吧。看清楚了，再回来答题。", s:"虚构" }
  ],
  klein1:[
    { w:"klein", t:"魏？你可算到了。字是字，意见是意见，记住这句，你就能在这儿活下去。", s:"虚构" },
    { w:"me", t:"克莱恩手里攥着一沓复写纸，嘴里在数：“四十七、四十八……”", s:"虚构" },
    { w:"klein", t:"这两封电报抄件，你先读熟。开会时有人问起前线，你得知道大家手里各有什么牌。", s:"虚构" },
    { give:["n_tel1","n_tel2"] },
    { choice:[ { t:"“牌”？这是打仗，还是打牌？", go:"klein1_a" }, { t:"我只管翻译，别的不管。", go:"klein1_b" } ] },
    { w:"klein", t:"地图室在里面，左手第二间。你先去看看前线简报。", s:"虚构" },
    { set:"a1_klein" }
  ],
  klein1_a:[ { w:"klein", t:"打仗打到最后，就是坐下来谈。谈的时候，谁的兵站得近，谁说话就响。", s:"虚构" } ],
  klein1_b:[ { w:"klein", t:"很好。不过，不知道他们为什么这么说，你连一个词都翻不准。", s:"虚构" } ],
  nina1:[
    { w:"nina", t:"再来一杯茶？", s:"虚构" },
    { w:"me", t:"她递过来一杯红茶，杯里搁了一片柠檬。宫里飘着一股新油漆味，她好像早就闻惯了。", s:"虚构（氛围描写，不作史实断言）" },
    { w:"nina", t:"你俄语说得好。在哪儿学的？", s:"虚构" },
    { choice:[ { t:"在天津，一个白俄邻居教的。", go:"nina1_a" }, { t:"学校里。", go:"nina1_b" } ] }
  ],
  nina1_a:[ { w:"nina", t:"天津……很远吧。比这儿还冷吗？", s:"虚构" }, { w:"me", t:"你想了想：“差不多。不过那里的冬天，人多。”", s:"虚构" } ],
  nina1_b:[ { w:"nina", t:"学校里的俄语，没有这么多“嗯”。", s:"虚构" } ],
  nina3:[ { w:"nina", t:"再来一杯茶？……这么晚了，你也不睡。", s:"虚构" }, { w:"nina", t:"门里的茶，我已经换了两次。没有人喝。", s:"虚构" } ],

  d_ch:[
    { w:"me", t:"丘吉尔侧着身子，雪茄的烟在灯下打转。你在笔记本上飞快地记。", s:"虚构" },
    { w:"churchill", t:"对英国来说，波兰是一个荣誉问题。我们希望波兰成为自己家里的主人。", s:"史料意译（F09：FRUS 第三次全体会议，2月6日）" },
    { set:"a2_ch" }
  ],
  d_st:[
    { w:"me", t:"斯大林说话很慢，每说一句，都停下来等翻译。", s:"虚构" },
    { w:"stalin", t:"对苏联来说，波兰不只是荣誉问题，也是安全问题。历史上，敌人两次经过波兰这条走廊进攻俄国。", s:"史料意译（F09：同上）" },
    { give:["n_speech"] }, { set:"a2_st" }
  ],
  dorothy2:[
    { w:"dorothy", t:"色带又干了。我今天敲了一万两千下，有一半是敲给这个“z”的。", s:"虚构" },
    { need:"!a2_word", w:"dorothy", t:"波兰那份声明，最后一个词还空着，等你填。打字机上卡着呢。", s:"虚构" },
    { need:"a2_word", w:"dorothy", t:"你填的那个词，米沙念出来和我念出来，好像不是一个意思。", s:"虚构" }
  ],
  misha2:[
    { w:"misha", t:"至少这个词，我们没有分歧。……我是说，大部分词。", s:"虚构" },
    { w:"me", t:"米沙的桌上摆着一排美国烟盒，擦得锃亮。他自己不抽。", s:"虚构" }
  ],
  d_listen:[
    { need:"!a3_listen", w:"me", t:"门没关严，一线灯光落在地板上。你端着托盘，站住了。里面在用俄语和英语轮流说话，波伦先生在里面翻译。", s:"虚构（F04：罗斯福的译员是波伦，已核；“端着托盘站住”为虚构）" },
    { need:"!a3_listen", w:"stalin", t:"如果这些条件得不到满足，我很难向苏联人民解释，为什么要对日本开战。", s:"史料意译（F18：FRUS 第393号文件）" },
    { need:"!a3_listen", w:"fdr", t:"我还没有机会同蒋介石委员长谈过，所以不能代表中国人说话。", s:"史料意译（F18：同上）" },
    { need:"!a3_listen", w:"fdr", t:"同中国人谈有一个难处：对他们说的任何事，二十四小时之内全世界都会知道。", s:"史料意译（F18：同上）" },
    { need:"!a3_listen", w:"stalin", t:"我认为现在还没有必要告诉中国人。最好在离开克里米亚之前，把这些条件写成三国同意的书面文件。", s:"史料意译（F18：同上）" },
    { need:"!a3_listen", w:"me", t:"托盘上的茶杯轻轻碰了一下。你屏住呼吸，往后退了一步。", s:"虚构" },
    { need:"!a3_listen", give:["n_talk"] }, { need:"!a3_listen", set:"a3_listen" },
    { need:"a3_listen", w:"me", t:"门已经关上了。门缝里的灯光还亮着。", s:"虚构" }
  ],
  klein3:[
    { need:"!a3_seal", w:"klein", t:"字是字，意见是意见。今晚这份，你一个字一个字誊，誊完了封起来。", s:"虚构" },
    { need:"!a3_seal", w:"klein", t:"这份不进公报。", s:"虚构对白；“未写入公报”为史实（F20）" },
    { need:"!a3_seal", choice:[ { t:"中国那边……会有人告诉他们吗？", go:"klein3_a" }, { t:"明白。", go:"klein3_b" } ] },
    { need:"a3_seal", w:"klein", t:"睡吧。明天还要誊公报。", s:"虚构" }
  ],
  klein3_a:[ { w:"klein", t:"那不是我们这一层的人该问的。……不过，你问得没错。", s:"虚构" } ],
  klein3_b:[ { w:"klein", t:"嗯。手别抖。", s:"虚构" } ],
  gray4:[
    { need:"!a4_gray", w:"gray", t:"签名，日期，别折角。", s:"虚构" },
    { need:"!a4_gray", w:"me", t:"十年过去了。你还是那个习惯，进门先摸一摸口袋里的明信片。", s:"虚构" },
    { need:"!a4_gray", w:"gray", t:"雅尔塔？那一柜子都是。按年份钉到那面墙上去，我好登记。", s:"虚构" },
    { need:"!a4_gray", set:"a4_gray" },
    { need:"a4_gray", w:"gray", t:"抽屉推回去的时候轻一点，滑轨老了。", s:"虚构" }
  ],

  /* 第五幕（沿用 v2，人物均为虚构） */
  open:[
    { w:"zhou", t:"这么晚还在？正好，省得我去宿舍找你。", s:"虚构" },
    { w:"me", t:"老周把一串钥匙搁在讲桌上，钥匙上拴着一截红头绳。", s:"虚构" },
    { w:"zhou", t:"《世界通史讲义》明早付印。“雅尔塔会议”这一节，教务处让你最后校一遍。", s:"虚构" },
    { w:"zhou", t:"底子是1953年苏联学者来讲课时的讲义，今年教务处增订成书，给咱们中国学员用。", s:"官方材料原文（转述）" },
    { choice:[ { t:"校什么？错别字吗？", go:"open_a" }, { t:"讲义……还能改？", go:"open_b" } ] },
    { w:"zhou", t:"红笔划观点，蓝铅笔划史实。划完了，有意见写在纸条上，贴在页边，盖上校对章。", s:"虚构" },
    { give5:["T1","T2"] },
    { w:"zhou", t:"资料室钥匙在这儿，灯绳拉两下才亮。天亮前交到教务处来，我等你。", s:"虚构" },
    { w:"me", t:"你摸了摸口袋：魏安德的笔记本还在。1945年的那些字，是“你”亲手写下的。", s:"虚构" },
    { set:"met" }
  ],
  open_a:[ { w:"zhou", t:"错字是印刷厂的事。你校的是说法：哪句是史实，哪句是观点，心里要有数。", s:"虚构" } ],
  open_b:[ { w:"zhou", t:"能提意见。采不采纳，明早我定。意见要有依据，空口说不行。", s:"虚构" } ],
  lin:[
    { need:"!linMet", w:"lin", t:"你也被抓来校稿了？我在这儿找一本俄文字典，找了一晚上。", s:"虚构" },
    { need:"!linMet", w:"lin", t:"要我说，这一节通篇一个口气。干脆全用红笔划了，当观点处理，省事。", s:"虚构" },
    { need:"!linMet", choice:[ { t:"省事。全划成观点算了。", score:-1, go:"lin_lazy" }, { t:"不行。时间、地点、决议，这些是能查证的。", score:1, go:"lin_good" } ] },
    { need:"!linMet", set:"linMet" },
    { need:"!linGuess", w:"lin", t:"那你说，它为什么非这么写？我倒有几个猜测。", s:"虚构" },
    { need:"!linGuess", choice:[ { t:"说来听听，我记下来。", go:"lin_guess" }, { t:"先不用，我自己找。", go:"lin_noguess" } ] },
    { need:"linGuess", need2:"!linEX", w:"lin", t:"对了，我记得雅尔塔会议还划了三八线？你要不要也记上，当个依据。", s:"虚构（错误说法，用作干扰）" },
    { need:"linGuess", need2:"!linEX", choice:[ { t:"记上吧。", give5:["EX"], set:"linEX" }, { t:"这个我得先查查。", set:"linEX", go:"lin_check" } ] },
    { need:"linEX", w:"lin", t:"线索板是空的，你随便用。你那本旧笔记本里的东西，也可以往上钉。", s:"虚构" }
  ],
  lin_lazy:[ { w:"lin", t:"嘿，我就随口一说。真全划了，老周肯定给你退回来。", s:"虚构" } ],
  lin_good:[ { w:"lin", t:"也对。划错了，比不划还麻烦。", s:"虚构" } ],
  lin_guess:[ { w:"lin", t:"一是作者压根不知道会上谈了什么；二是这一节都是编的；三是……雅尔塔会议本来也没那么要紧，随便写写。", s:"虚构（错误说法，用作干扰）" }, { give5:["D1","D2","D3"] }, { set:"linGuess" } ],
  lin_noguess:[ { w:"lin", t:"行，那我不添乱了。想听了再来问我。", s:"虚构" } ],
  lin_check:[ { w:"lin", t:"也是，我这记性。上回把食堂开饭时间都记错了。", s:"虚构" } ],
  zhou:[
    { need:"!zhouAsk", w:"zhou", t:"进度怎么样？有什么要问的？", s:"虚构" },
    { need:"!zhouAsk", choice:[
      { t:"这讲义是给谁用的？", go:"zhou_who" }, { t:"什么时候增订的？", go:"zhou_when" },
      { t:"我能把苏联写的那几句都删了吗？", score:-1, go:"zhou_del" },
      { t:"我想补上讲义没写的事实，把看法写得客观些。", score:1, go:"zhou_add" } ] },
    { need:"zhouAsk", w:"zhou", t:"去吧。灯别忘了关。", s:"虚构" }
  ],
  zhou_who:[ { w:"zhou", t:"给咱们中国学员。封面上不是印着嘛。", s:"官方材料原文（转述）" }, { give5:["K3"] } ],
  zhou_when:[ { w:"zhou", t:"今年，1955年。在他讲义的基础上增订的，通知贴在公告栏上。", s:"官方材料原文（转述）" }, { give5:["K2"] } ],
  zhou_del:[ { w:"zhou", t:"删不是校对。哪句是事实，留着；哪句是看法，标清楚。", s:"虚构" } ],
  zhou_add:[ { w:"zhou", t:"嗯。这才叫校对。", s:"虚构" }, { set:"zhouAsk" } ],

  epi:[
    { w:"chen", t:"回来了？照片看清楚了吗？", s:"虚构" },
    { w:"me", t:"你把答卷放在讲台上。三道题，每一道下面都有你自己的字。", s:"虚构" },
    { w:"chen", t:"所有历史叙述在本质上都是对历史的解释，即便是对基本事实的陈述，也包含了陈述者的主观认识。", s:"官方解析" },
    { w:"chen", t:"要剥离历史叙述中的“事实”与“立场”。把问题放回它的年代里看，多维度地看。", s:"官方解析" },
    { w:"me", t:"你想起那把空椅子，又想起1955年那页讲义。你亲眼看见了，可那一页上没有写。", s:"虚构" },
    { set:"epi_done" }
  ]
},

/* ---------------- 小游戏数据 ---------------- */
MINI: {
  // 第一幕 插图钉：示意图上只有河流和城市，不画任何国界（虚构示意图）
  pins:{
    title:"战局图 · 1945年2月初", note:"示意图，只画河流与城市，不画国界（虚构道具）",
    pins:[ { id:"red", text:"苏军（东线）", color:"#b0261c", ok:"oder" },
           { id:"blue", text:"美英军（西线）", color:"#2c4f86", ok:"rhine" } ],
    zones:[ { id:"oder", label:"奥得河一线", x:63, y:46, r:7 },
            { id:"vistula", label:"维斯瓦河", x:80, y:52, r:7, wrong:"那是1月12日攻势开始前的位置。简报说，2月初已经推进到奥得河一线。" },
            { id:"rhine", label:"莱茵河以西", x:24, y:50, r:7 },
            { id:"berlin", label:"柏林", x:55, y:42, r:4, wrong:"2月初，还没有谁打进柏林。" },
            { id:"ardennes", label:"阿登", x:18, y:62, r:6, wrong:"阿登战役到1月下旬已经结束，西线战线基本恢复，盟军也继续往前推进了。" } ]
  },
  // 第二幕 选词：英文为议定书原文（F08），三个译法为虚构的“候选译法”
  word:{
    en:"The Provisional Government which is now functioning in Poland should therefore be ▢ on a broader democratic basis…",
    enSrc:"协定原文（F08：议定书第七部分／会议公报“波兰”部分，英文同文）",
    tiles:["改组","扩大","重新组建"],
    readings:{ misha:"在现有的临时政府基础上，吸收一些人进来。", dorothy:"重新组建一个新的政府。" },
    readSrc:"虚构情节；“双方解读不同、战后相互指责”为泛述（剧本E2-6）"
  },
  // 第三幕 誊写：英文为《关于日本的协定》原文片段（F15–F17），中文词语取自《国际条约集》中译本
  transcribe:{
    src:"协定原文（F15—F17：FRUS 第503号文件）；中文词语据《苏美英三国关于日本的协定》，载《国际条约集（1934—1944）》，世界知识出版社，1961；据维基文库录文，与中国人民抗日战争纪念馆网刊本一致，页码待核",
    parts:[
      "1. The status quo in ", {k:"Outer-Mongolia", zh:"外蒙古"}, " shall be preserved; 2. … the commercial port of ", {k:"Dairen", zh:"大连"},
      " shall be internationalized … the lease of ", {k:"Port Arthur", zh:"旅顺港"}, " as a naval base of the USSR restored; the ",
      {k:"Chinese-Eastern Railroad", zh:"中东铁路"}, " and the ", {k:"South-Manchurian Railroad", zh:"南满铁路"},
      " … shall be jointly operated … it being understood that China shall retain full sovereignty in ", {k:"Manchuria", zh:"满洲"},
      "; … will require ", {k:"concurrence of Generalissimo Chiang Kai-Shek", zh:"蒋介石委员长的同意"},
      " … these claims of the Soviet Union shall be unquestionably fulfilled after Japan has been defeated."
    ],
    signers:["J. Stalin","Franklin D. Roosevelt","Winston S. Churchill"],
    chair:"中国——未出席"
  },
  // 第三幕 数日子
  calendar:{ start:"1945-05-08", startText:"德国投降：1945年5月8日", rule:"“在德国投降及欧洲战争结束后两个月或三个月内”", ruleSrc:"协定原文译文（F14：《国际条约集（1934—1944）》中译本）", target:3, targetText:"8月8日：苏联对日宣战；8月9日：苏联出兵中国东北", targetSrc:"教材史实（F22）" },
  // 第三幕 封缄
  seal:{ caption:[ ["这份协定没有写进1945年2月12日发表的会议公报。","史实（F20）"], ["1945年6月15日，赫尔利向蒋介石正式通报。","史实（F21）"], ["1946年2月11日，美、英、苏三国才把它公布。","史实（F20）"] ] },
  // 第四幕 时间墙：年份槽与两条关系线（关系线的高低为示意，属“我的推断”）
  drawers:{
    years:["1945","1946","1947","1950","1952","1953","1955"],
    docs:["d1","d2","d3","d4","d5","d6","d7","d8","d9"],
    drawerLabels:{ d1:"公报", d2:"通报", d3:"公布", d4:"冷战", d5:"条约", d6:"移交", d7:"讲学", d8:"旅顺口", d9:"讲义" },
    // 0=敌对 … 4=同盟（示意，不是量化史实）
    usSov:{ "1945":4, "1946":2.6, "1947":1, "1950":.5, "1952":.5, "1953":.6, "1955":.8 },
    sinoSov:{ "1945":2.4, "1946":2.2, "1947":2.2, "1950":4, "1952":4, "1953":4, "1955":4 },
    note:"两条线的高低只是示意，是“我的推断”，不是量化的史实。"
  }
},

/* ======================= 第五幕数据（沿用 v2，已核） ======================= */
MATERIAL_INTRO: "1953年，苏联历史学者弗·尼·尼基甫洛夫应聘来中国讲学，在某学院讲授世界史课程。1955年，学院教务处根据他的讲义增订而成《世界通史讲义》一书，供中国学员使用。",
QUESTIONS: ["(1)上述解释中哪些是史实？哪些是观点？各举一例。","(2)说明上述解释形成的原因。","(3)对上述解释提出一项修改或补充建议。"],
CLOCK: { start: 21*60, dawn: 5*60+30, cost: { look:15, talk:20, mark:8, link:10, note:30, stamp:5, walk:5 } },
// 讲义句子：逐字取自【官方材料原文】
CARDS: [
  { id:"L1", text:"一九四五年一月，苏军在波兰展开了攻势", answer:"fact", why:"时间、地点、事件是事实性知识的叙述，是客观的。" },
  { id:"L2", text:"把英美军队从覆灭的威胁中拯救了出来", answer:"opinion", flash:["n_tel1","n_tel2","n_ardennes"], why:"“拯救”“覆灭”是对苏军作用的强调、对美英的弱化，带有强烈的主观色彩。" },
  { id:"L3", text:"苏军先头部队粉碎了德国法西斯军队的反抗，在东普鲁士和西里西亚攻入了德国领土", answer:"gray", factPart:"在东普鲁士和西里西亚攻入了德国领土", subjPart:"“粉碎”一词带有陈述者的评价色彩" },
  { id:"L4", text:"苏联伟大卫国战争进入了第四个阶段即结束阶段", answer:"gray", factPart:"战争进入结束阶段", subjPart:"“第四个阶段”是陈述者对战争的分期，是一种解释" },
  { id:"L5", text:"一九四五年二月，当情况表明对德战争的结束只是最近几个月的问题的时候", answer:"gray", factPart:"一九四五年二月（时间）", subjPart:"“情况表明……”是陈述者对形势的判断" },
  { id:"L6", text:"在克里米亚半岛的雅尔达(雅尔塔)举行了三强首脑的第二次会谈", answer:"fact", why:"会议召开的地点等事实性知识的叙述是客观的。" },
  { id:"L7", text:"克里米亚会议通过了肃清德国军国主义并使德国民主化的决议", answer:"fact", flash:["n_communique"], why:"会议的决议属于事实性知识，叙述是客观的。" },
  { id:"L8", text:"以及由德国赔偿其他国家由于德国侵略而遭到的损失的决议", answer:"fact", flash:["n_repar"], why:"会议的决议属于事实性知识，叙述是客观的。" },
  { id:"L9", text:"美英两国政府在第二次世界大战行将胜利结束时本国人民特别强大的压力下，通过了克里米亚会议的决议", answer:"opinion", why:"把美英通过决议说成“在本国人民特别强大的压力下”，是对美英两国的弱化，带有强烈的主观色彩。" },
  { id:"L10", text:"实际上，美国和英国并不准备履行它们所签署的决议", answer:"opinion", flash:["n_two"], why:"“并不准备履行”是对美英的判断，带有强烈的主观色彩。" },
  { id:"L11", text:"只有苏联准确地、始终不渝地履行了在克里米亚所达成的各项协议", answer:"opinion", flash:["n_war","n_two"], why:"“只有”“始终不渝”是对苏联作用的强调，带有强烈的主观色彩。" }
],
LAYOUT: ["L1","，","L2","。","L3","。","L4","。","L5","，","L6","。","L7","，","L8","。……","L9","。","L10","。","L11","。"],
// 闪回【虚构情节；所引卡面见 NB】
FLASH: {
  L2:"你想起地图室里的那两封电报：1月6日的询问，1月7日的复电。还有西线简报：1月下旬，战线基本恢复。电报里没有“覆灭”这两个字。",
  L7:"公报那句话，是你在翻译工作室里亲眼看着打出来的：“消灭德国军国主义和纳粹主义……”。这一句，讲义写的是会议的决议。",
  L8:"赔偿那份草稿你记得：200亿美元只是“讨论基础”，英国还保留了意见。讲义只写了“决议”，没写这些分歧。",
  L10:"你想起米沙和多萝西把同一个词念成了两个意思。战后双方互相指责，谁都说是对方违约。",
  L11:"“只有苏联”？你数过日子：苏联确实按期对日参战了，这一点要写公道。可旅顺、大连那一页，也是你亲手誊的。"
},
GRAY_REASONS: [
  { t:"能查证的事实里，夹着陈述者的主观认识。", ok:true },
  { t:"作者是苏联学者，他写的一定都是观点。", ok:false, hint:"不能因为讲义“有立场”，就把每一句都当成观点。要剥离“事实”与“立场”：先找出能查证的部分。" },
  { t:"有时间、有地点，那就是纯客观的史实。", ok:false, hint:"所有历史叙述在本质上都是对历史的解释，即便是对基本事实的陈述也包含了陈述者的主观认识。看看这句的用词。" }
],
HINTS: { // 【官方解析】
  definition:"史实是“经过确认的历史事实”，是一种客观存在；观点是“怎么看这件事”，是一种主观判断。",
  factRule:"对雅尔塔会议召开时间、地点、决议等事实性知识的叙述是客观的，是史实。",
  opinionRule:"对于苏联和苏军作用的强调，对美英两国的弱化或忽视，带有强烈的主观色彩，是观点。",
  l1Confused:"有部分考生不理解“史实”与“观点”的概念，第(1)题作答混乱。",
  l1Done:"所有历史叙述在本质上都是对历史的解释，即便是对基本事实的陈述也包含了陈述者的主观认识。要剥离历史叙述中的“事实”与“立场”。",
  l2Incomplete:"部分考生不能多维度思考问题，分析不够全面。要结合当时国际关系的总体特征，以及中国与苏联、中国与英美、苏联与英美的关系。",
  l2Done:"把问题放在20世纪50年代的时代背景中，结合当时国际关系的总体特征，以及中国与苏联、中国与英美、苏联与英美的关系，进行历史语境还原，多维度分析。",
  l3Narrow:"第(3)题作答普遍不够理想，反映知识面窄、基础知识掌握不够扎实。",
  l3Rule:"可以针对解释中的史实，也可以针对观点，目的都是使历史解释最大程度地逼近历史真实；所列举史实要准确，体现正确的价值观念。"
},
PINS: [ // 【官方解析】参考答案的三个角度
  { id:"time",  text:"历史解释受时代影响、具有主观性" },
  { id:"cold",  text:"冷战、意识形态对抗" },
  { id:"china", text:"中苏关系、中国外交政策" }
],
CLUES: {
  K1:{ dim:"time",  from:"油印讲稿扉页", text:"1953年，苏联历史学者弗·尼·尼基甫洛夫应聘来中国讲学。", src:"官方材料原文（扉页为虚构道具）" },
  K2:{ dim:"time",  from:"走廊公告栏·付印通知", text:"1955年，学院教务处根据他的讲义增订而成《世界通史讲义》。", src:"官方材料原文（通知为虚构道具）" },
  K3:{ dim:"china", from:"讲义封面", text:"供中国学员使用。", src:"官方材料原文（印在封面上为虚构）" },
  K4:{ dim:"china", from:"抽屉里的旧报纸", text:"头版大字：“中苏友好”。下面的小字被茶渍洇开了。", src:"教材史实：20世纪50年代中苏结盟、关系密切（报纸为示意道具）" },
  K5:{ dim:"cold",  from:"讲义原句", text:"“美国和英国并不准备履行……只有苏联准确地、始终不渝地履行……”", src:"官方材料原文" },
  K6:{ dim:"cold",  from:"资料室剪报夹", text:"国际时事剪报：以美国为首和以苏联为首的两大阵营冷战对峙。", src:"教材史实（剪报为示意道具）" },
  K7:{ dim:["time","china"], from:"你翻遍这一页", text:"这一页上，没有一个字提到远东的那份协定（旅顺、大连、外蒙古……）。", src:"我的推断（材料为节选，原书其他页是否提及无从得知；游戏只看这一页）" },
  D1:{ dim:null, from:"小林的猜测", text:"作者根本不知道雅尔塔会议开了些什么。", hint:"讲义对会议时间、地点、决议的叙述是客观的史实。问题不在“知不知道”，而在“怎么看”：要从来源、性质和目的理解不同的历史解释。" },
  D2:{ dim:null, from:"小林的猜测", text:"这一节都是编出来的。", hint:"讲义里有史实，也有观点。它不是编造，而是带有强烈主观色彩的解释。所有历史叙述在本质上都是对历史的解释。" },
  D3:{ dim:null, from:"小林的猜测", text:"雅尔塔会议没那么重要，作者随便写写。", hint:"官方解析：雅尔塔会议与开罗会议、德黑兰会议、波茨坦会议共同构建了战后国际秩序。" }
},
EVIDENCE: {
  E1:{ fit:["bg"], text:"1944年6月，美英盟军在诺曼底登陆，开辟了欧洲第二战场。", src:"教材史实" },
  E2:{ fit:["bg","res"], text:"雅尔塔会议由苏、美、英三国首脑斯大林、罗斯福、丘吉尔参加。", src:"教材史实" },
  E6:{ fit:["eff"], text:"雅尔塔会议与开罗会议、德黑兰会议、波茨坦会议共同构建了战后国际秩序。", src:"官方解析原话" },
  EX:{ bad:true, fit:[], text:"（小林记得的）雅尔塔会议决定以北纬38度线划分朝鲜。", src:"小林的记忆（错误）",
       hint:"北纬38度线是1945年8月美苏为对日受降临时划定的，不是雅尔塔会议的决定。官方要求“所列举史实准确”。" } // 纠错内容为教材史实（F29）
},
TARGETS: [ { id:"bg", text:"背景" }, { id:"res", text:"决议内容" }, { id:"eff", text:"影响" } ],
TOOLS: { T1:{ text:"红蓝铅笔：红的划观点，蓝的划史实" }, T2:{ text:"教务处校对章" } },
TASKS: [
  { id:"t1", text:"在讲义上划出史实（蓝）与观点（红）", q:0 },
  { id:"t2", text:"弄清讲义为什么这样写：在线索板上把线索连到原因", q:1 },
  { id:"t3", text:"写一张批注贴在页边，盖校对章", q:2 },
  { id:"t4", text:"天亮前把讲义交给教务处的老周" }
],
ENDINGS: { // 【虚构】
  adopt:  { title:"批注被采纳", min:10, text:"天蒙蒙亮，印刷厂的车停在楼下。老周把你的纸条夹进付印稿：“有依据，说得也在理。照这个改。”" },
  partial:{ title:"部分采纳", min:5, text:"老周看了很久：“依据是对的，话还可以说得更周全些。先作为附注印在页边吧。”" },
  reject: { title:"批注被退回", min:-99, text:"老周把纸条退了回来：“意见要有依据，史实要准确。再想想。”" }
},
GOALS:"本题围绕20世纪50年代我国某学院《世界通史讲义》教材中对雅尔塔会议的叙述创设情境，考查了考生对历史学科基本技能、基本方法以及二战后国际关系特征等必备知识的掌握情况。要求考生能够提取材料中有效信息，辨析其内容，理解其意义；能够分辨不同的历史解释，从来源、性质和目的等多个方面理解导致这些不同的原因；能将历史现象定位在特定时空环境中，迁移运用所学知识分析解决问题；要求考生能够全面、客观地认识历史问题，理解空间和环境因素对认识历史与现实的重要性；能运用批判性思维和科学的方法分析和探讨问题，尝试验证以往的说法或提出新的解释。",
ANSWER2:"从历史解释受时代影响、具有主观性角度作答；从冷战、意识形态对抗角度作答；从中苏关系、中国外交政策角度作答。",
ANSWER3:"针对雅尔塔会议的背景、决议内容、影响等，提出一项修改或补充建议，所作修改或补充符合史实，解释合理，即可得分。",
ASSETS: { intro:"assets/intro.mp4", unlock:"assets/unlock.mp4",
  // 人物立绘（绿幕抠像 PNG）。s1955 = 第五幕的“你”（1955年学员）。领导人（罗斯福/斯大林/丘吉尔）不设立绘，只用背影剪影。
  sprites:{ wei:"assets/sprite-wei.png", student:"assets/sprite-student.png", chen:"assets/sprite-chen.png", klein:"assets/sprite-klein.png",
    nina:"assets/sprite-nina.png", misha:"assets/sprite-misha.png", dorothy:"assets/sprite-dorothy.png", gray:"assets/sprite-gray.png",
    zhou:"assets/sprite-zhou.png", lin:"assets/sprite-lin.png", s1955:"assets/sprite-s1955.png" },
  // 头像裁切用：[头部中心横向位置(0-1), 宽/高]
  spriteHead:{"wei":[0.511,0.338],"chen":[0.433,0.335],"student":[0.427,0.4],"lin":[0.454,0.316],"zhou":[0.415,0.338],"klein":[0.448,0.406],"nina":[0.624,0.407],"misha":[0.42,0.354],"dorothy":[0.541,0.313],"gray":[0.452,0.329],"s1955":[0.452,0.316]},
  photo:"assets/prop-old-photo.jpg" }
};

/* ---------------- 章节开场旁白（虚构，除标注外） ---------------- */
window.DATA.INTROS = {
  pro:[ ["me","2026年11月，周五下午第二节，历史课。","虚构"], ["me","投影上是一张发黄的黑白照片：一张圆桌，三个背影。","虚构"] ],
  a1:[ ["me","照片上的雪落到了你的肩上。","虚构"],
       ["me","1945年2月，克里米亚。你叫魏安德，二十七岁，美国国务院的初级俄语译员，在天津长大。","虚构人物"],
       ["me","苏、美、英三国首脑要在这里开会。会议于2月4日开始。","史实（F01）"],
       ["me","点一下地面就能走过去，点发光的地方可以查看或说话。","操作提示"] ],
  a2:[ ["me","2月6日，下午。全体会议厅里烟雾缭绕。","史实（F09 第三次全体会议在2月6日）＋虚构描写"],
       ["me","今天谈波兰。你坐在第二排，膝盖上摊着笔记本。","虚构"] ],
  a3:[ ["me","2月8日，深夜。走廊里只开着一盏壁灯。","虚构描写（F18 会谈日期为2月8日）"],
       ["me","有人让你把一壶新茶送到书房门口。","虚构"] ],
  a4:[ ["me","很多年后，你又一次推开档案室的门。","虚构"],
       ["me","笔记本的纸已经发黄了。你想知道：后来，大家是怎么写雅尔塔的。","虚构"] ],
  a5:[ ["me","笔记本最后一页夹着一张复印件：1955年《世界通史讲义》里的一页。你的指尖刚碰到它——","虚构"],
       ["me","1955年。夜里九点，学院的教室里只剩你一个人。桌上摊着一本刚装订好的讲义。","虚构"] ],
  epi:[ ["me","粉笔灰落在你的手背上。投影仪还在嗡嗡响，照片还停在屏幕上。","虚构"] ]
};
