// 王熙凤 · 90 天作息（格式同黛玉样板）
// 游戏里凤姐住在园内“蓼风轩”（GEV0102：“整个大观园里唯一依山傍水的厢房”），3D 无此处，映射到暖香坞 nuanxiang。
// 她的剧情阶段就是主线 flag01（冷却 flag02）；游戏没有她的好感值（2026-12-20 更正：flag92 是袭人好感——原文 SLEEP 与袭人聊天、GEV05021 加 flag92，CHECKHIGH 袭人条件 flag92>85——已移到 xiren.js）。白天到园门议事厅理家（原著第55回议事厅在园门口南边三间小花厅），
// 陪贾母（贾母处已搬进园中省亲别墅），夜里在蓼风轩。2026-12-18：原写“回荣府”的全部改到园中，理由见各条 note。

export const xifeng = {
  id: 'xifeng', name: '王熙凤', short: '凤姐', home: 'nuanxiang', color: '#C2185B',
  stageFlag: 'flag01', cooldownFlag: 'flag02', favorFlag: null, defaultStage: 0,

  stages: [
    { v: 0,  label: '开场前', ev: ['GEV0107'], src: '★' },
    { v: 1,  label: '约宝玉未时来蓼风轩', ev: ['GEV0101', 'GEV0102', 'GEV01021'], src: '★' },
    { v: 2,  label: '在荣府大殿/园门/蓼风轩找宝玉', ev: ['GEV0102', 'GEV0103'], src: '★' },
    { v: 3,  label: '约在怡红院后院交宝物', ev: ['GEV0103', 'GEV0104', 'GEV01041'], src: '★' },
    { v: 4,  label: '风月宝鉴（凤姐不出场）', ev: ['GEV0104', 'GEV0105'], src: '★' },
    { v: 5,  label: '太虚幻境之梦', ev: ['GEV0105', 'GEV0106'], src: '★' },
    { v: 6,  label: '夜约蓼风轩（凤姐不在家）', ev: ['GEV0107', 'GEV0108', 'GEV01081'], src: '★' },
    { v: 71, label: '凤姐夜访缀锦阁', ev: ['GEV01081', 'GEV0109'], src: '★' },
    { v: 8,  label: '园门相遇', ev: ['GEV0109', 'GEV0110'], src: '★' },
    { v: 9,  label: '蓼风轩请安', ev: ['GEV0110', 'GEV01101'], src: '★' },
    { v: 10, label: '荣府缺钱，托付宝玉', ev: ['GEV01101', 'GEV0111', 'GEV0112'], src: '★' },
    { v: 11, label: '缀锦阁书房相候', ev: ['GEV0111', 'GEV0112'], src: '★' },
    { v: 12, label: '问包勇', ev: ['GEV0112', 'GEV0113'], src: '★' },
    { v: 13, label: '问迎春', ev: ['GEV0113', 'GEV01131'], src: '★' },
    { v: 14, label: '聚宝阁盗宝', ev: ['GEV01131', 'GEV0114'], src: '★' },
    { v: 15, label: '献宝', ev: ['GEV0114', 'GEV0115', 'GEV01151'], src: '★' },
    { v: 16, label: '府中出大事', ev: ['GEV0115', 'GEV0116'], src: '★' },
    { v: 17, label: '识破凤姐阴谋', ev: ['GEV0116', 'GEV0117', 'GEV01173'], src: '★' },
    { v: 18, label: '尤二姐投井', ev: ['GEV0117', 'GEV01171'], src: '★' },
    { v: 20, label: '不盗宝线·尤二姐不见', ev: ['GEV0114', 'GEV0120', 'GEV01201'], src: '★' },
    { v: 21, label: '不盗宝线·午时凤姐外出', ev: ['GEV0120', 'GEV0121', 'GEV0122'], src: '★' },
    { v: 22, label: '捉贾琏', ev: ['GEV0122', 'GEV0123', 'GEV01273'], src: '★' },
    { v: 24, label: '贾母处对质', ev: ['GEV0125', 'GEV0126'], src: '★' },
    { v: 30, label: '质问凤姐', ev: ['GEV01291'], src: '★' },
    { v: 90, label: '质问之后', ev: ['GEV01291'], src: '★' },
    { v: 99, label: '贾母处对质之后（失势）', ev: ['GEV0126'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'nuanxiang', room: '东厢', act: 'sleep', src: '☆', note: '在自己屋里安歇（原著第13回凤姐夜里“方觉星眼微朦”时可卿托梦）' },
    { from: 3, to: 3, at: 'nuanxiang', room: '东厢', act: 'dress', src: '★', ev: ['GEV01031'], note: '东厢随时可见' },
    { from: 4, to: 5, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', src: '☆', note: '理家（原在荣府议事厅，改到园中正门南的议事厅：原著第55回“园门口南边的三间小花厅”即议事厅，探春理家也在此）' },
    { from: 6, to: 7, at: 'nuanxiang', room: '大厅', act: 'receive', src: '★', ev: ['GEV0102'], note: '午–未在蓼风轩待客' },
    { from: 8, to: 8, at: 'xingqin', room: '贾母处', act: 'serve', host: 'jiamu', src: '☆', note: '陪贾母说笑（原著第38、40回凤姐在贾母跟前凑趣；原在荣府贾母处，改到园中省亲别墅，贾母已搬进园）',
      alt: { at: 'nuanxiang', room: '大厅', act: 'account', note: '贾母不在屋里，凤姐回蓼风轩算账（原著第14回凤姐理事）' } },
    { from: 9, to: 11, at: 'nuanxiang', room: '大厅', act: 'account', src: '★', ev: ['GEV0107', 'GEV0111'], note: '酉–亥在蓼风轩' },
  ],

  season: {
    winter: [{ from: 6, to: 7, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', cond: { dayMin: 80 }, src: '☆', note: '腊月置办年事，午后也在议事厅（原著第53回年下各处送年礼、发压岁钱，凤姐最忙）' }],
  },
  weather: {
    rain: [{ from: 4, to: 5, at: 'nuanxiang', room: '大厅', act: 'manage', src: '☆', note: '雨天不去议事厅，在蓼风轩理事（原著第14回凤姐在自己院里点卯发对牌）' }],
  },

  stage: [
    // 2026-12-18 NEV 整合（主管决定8）：元宵（第86天）后凤姐小月卧病第87–89天，探春、李纨代理家务（NEV-tanchun-04，原著第55回）。
    // 只在凤姐处于“没有外出戏”的阶段时成立：这些阶段里游戏原事件里凤姐要么不出场，要么就在蓼风轩本处（卧病在自己住处可以）。
    // 阶段 0–8、10、11、15、24 有凤姐在别处出场的原事件（GEV0107 园门、0103/0104/0110/0109/0112/01151 缀锦阁等、0126 贾母处），这些阶段不卧病，以免与原事件矛盾。
    { when: 's in [9,12,13,14,16,17,18,20,21,22,23,30,90,99]', cond: { dayMin: 87, dayMax: 89 }, status: 'sick', rule: '元宵后小月卧病（原著第55回“凤姐儿小月了，在家一月不能理事”）',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '东厢（小月卧病）', act: 'sick', status: 'sick', src: '☆',
                   note: '元宵后凤姐小月，卧床不能理事，家务交探春、李纨，平儿在屋里伺候（原著第55回“辱亲女愚妾争闲气”）' }] },
    { when: 's=1', override: [{ from: 6, to: 7, at: 'nuanxiang', room: '大厅', act: 'wait', src: '★', ev: ['GEV0102'], note: '等宝玉赴约' }] },
    { when: 's=2', override: [{ from: 7, to: 9, act: 'seek', src: '★', ev: ['GEV0103'], cyclePeriod: 1,
        atCycle: [{ at: 'xingqin' }, { at: 'zhengmen' }, { at: 'nuanxiang' }],
        note: '原作未–酉在荣府大殿/园门/蓼风轩三处之一；荣府大殿已改到园中省亲别墅（大观楼正殿）；按天轮换' }] },
    { when: 's=3', override: [{ from: 9, to: 11, at: 'yihong', room: '后院', act: 'meet', src: '★', ev: ['GEV0104'], note: '酉–亥到怡红院后院交宝物' }] },
    { when: 's=6', override: [
        { from: 9, to: 9, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', src: '★', ref: ['GEV0108'], note: '夜约时蓼风轩空无一人（原写“在荣府”，改为在园门议事厅料理事务，原著第55回议事厅）' },
        { from: 10, to: 11, at: 'yihong', room: '缀锦阁', act: 'night_visit', src: '★', ev: ['GEV0109'], note: '戌–亥夜访宝玉住处' },
      ] },
    { when: 's=71', override: [{ from: 10, to: 11, at: 'yihong', room: '缀锦阁', act: 'night_visit', src: '★', ev: ['GEV0109'] }] },
    { when: 's=8', override: [{ from: 4, to: 8, at: 'zhengmen', act: 'stand', src: '★', ev: ['GEV0110'], note: '原作任意时辰在园门；☆收在辰–申' }] },
    { when: 's=11', override: [{ from: 6, to: 8, at: 'yihong', room: '缀锦阁书房', act: 'wait', src: '★', ev: ['GEV0112'], note: '在宝玉书房等候（原作任意时辰，☆取午–申）' }] },
    { when: 's=15', override: [{ from: 6, to: 7, at: 'yihong', room: '缀锦阁', act: 'wait', src: '★', ev: ['GEV01151'], note: '冷却为 0 时到缀锦阁等宝玉（☆取午–未）' }] },
    { when: 's=17', override: [{ from: 4, to: 8, at: 'nuanxiang', room: '大厅', act: 'scheme', src: '★', ev: ['GEV0117'], note: '在蓼风轩密谋，不回荣府' }] },
    { when: 's=20', rule: '基础作息（东厢可见）', ref: ['GEV01201'] },
    { when: 's=21', override: [{ from: 6, to: 6, at: 'zhengmen', room: '园门南·议事厅', act: 'manage', src: '★', ref: ['GEV0122'], note: '午时蓼风轩大厅不见凤姐（原写“在荣府”，改为在园门议事厅，原著第55回）' }] },
    { when: 's in 22..23', override: [{ from: 4, to: 8, at: 'nuanxiang', room: '大厅', act: 'watch', src: '★', ev: ['GEV0123'], note: '守在蓼风轩捉贾琏' }] },
    { when: 's=24', override: [
        { from: 3, to: 9, at: 'xingqin', room: '贾母处', act: 'confront', src: '★', ev: ['GEV0126'], note: '卯–酉在贾母处对质（原在荣府忘秦舍，改到园中省亲别墅；园内当天事件由各事件的 requires 排除阶段 24）' },
        { from: 0, to: 2, at: 'xingqin', room: '贾母处', act: 'confront', src: '★', ev: ['GEV0126'], nightOk: '游戏 GEV0126 规定子–酉都在贾母处对质（剧情当夜未回）',
          note: '子–寅也在贾母处（原作子–酉）' },
      ] },
    { when: 's=30', override: [{ from: 3, to: 9, at: 'nuanxiang', room: '大厅', act: 'receive', src: '★', ev: ['GEV01291'], note: '子–酉在蓼风轩大厅' }] },
    { when: 's=90', rule: '质问之后，基础作息' },
    { when: 's=99', override: [{ from: 3, to: 11, at: 'nuanxiang', room: '东厢', act: 'confined', src: '☆', ref: ['GEV0126'], note: '对质失势后闭门不出（借原著第106回抄家后凤姐失势卧病）' }] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [24, 99] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 4, to: 4, at: 'qinfangting', room: '山坡上', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: { stageNotIn: [24] },
      note: '芒种饯花日，在园里山坡上招手叫小红传话（原著第27回）' },
    { day: 36, from: 6, to: 7, at: 'yihong', act: 'comfort', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉',
      requires: { stageNotIn: [24] }, note: '随贾母到怡红院看宝玉伤（原著第35回）' },
    { day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月',
      requires: { stageNotIn: [24] }, note: '中秋凸碧山庄陪贾母赏月（原著第75–76回）' },
    { day: 64, from: 10, to: 10, at: 'yihong', act: 'search', src: '☆', requires: { stageNotIn: [24, 99] },
      note: '抄检大观园，先到怡红院（原著第74回“惑奸谗抄检大观园”，夜里掌灯后）' },
    { day: 64, from: 11, to: 11, at: 'qiushuang', act: 'search', host: 'tanchun', src: '☆', requires: { stageNotIn: [24, 99] },
      note: '抄检到秋爽斋，探春秉烛开门相待（原著第74回）' },
    { day: 74, from: 5, to: 5, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚',
      requires: { stageNotIn: [24, 99] }, note: '芦雪庵起句“一夜北风紧”（原著第50回）' },
    { day: 74, from: 9, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜',
      requires: { stageNotIn: [24, 99] }, note: '到惜春处接贾母、凑趣（原著第50回凤姐来暖香坞）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚',
      requires: { stageNotIn: [24, 99] }, note: '元宵夜宴“效戏彩斑衣”说笑话（原著第54回；原在荣府大花厅，改到园中省亲别墅）' },
  ],
};
