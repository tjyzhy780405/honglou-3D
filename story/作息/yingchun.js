// 贾迎春 · 90 天作息（格式同黛玉样板）
// 游戏依据：紫菱州 AREA14/15/17；天然庄 GEV0516、蓼汀花溆 GEV0517 两条日期轮换规则；孙绍祖线 GEV0502–0511。
// 2026-12-18：天然庄（王夫人处，荣府）改到园中凸碧山庄。
// 对照 GAME_SCR 原文更正：游戏里迎春已嫁孙绍祖、夫妇住紫菱洲（GEV0501“自从迎春姊姊结婚之后”、GEV05011 孙绍祖“你来我家”）；
// 阶段 7 不是“被带走”，而是 GEV0508 她领宝玉看紫菱洲密室（AREA16，对白称“含芳阁地窖”），孙绍祖“几乎每晚折磨到天亮”；
// GEV0509/0510 的触发地（梨香院/枕霞居）是宝玉去找薛蟠、湘云帮忙的地方，不是迎春所在。阶段 99 是 GEV0513 被薛蟠欺负后哭诉，不是出嫁。
// 阶段 flag09，冷却 flag10，好感 flag96。

export const yingchun = {
  id: 'yingchun', name: '贾迎春', short: '迎春', home: 'zilingzhou', color: '#9575CD',
  stageFlag: 'flag09', cooldownFlag: 'flag10', favorFlag: 'flag96', defaultStage: 0,

  stages: [
    { v: 0,  label: '未探望', ev: ['GEV0501'], src: '★' },
    { v: 1,  label: '孙绍祖初现', ev: ['GEV0501', 'GEV05011', 'GEV0502'], src: '★' },
    { v: 2,  label: '孙绍祖纠缠', ev: ['GEV0502', 'GEV0503', 'GEV0504'], src: '★' },
    { v: 3,  label: '宝玉被打', ev: ['GEV0502', 'GEV05021'], src: '★' },
    { v: 4,  label: '再探', ev: ['GEV05021', 'GEV0505'], src: '★' },
    { v: 5,  label: '哭泣', ev: ['GEV0505', 'GEV0506'], src: '★' },
    { v: 6,  label: '诉苦', ev: ['GEV0506', 'GEV0507', 'GEV0508'], src: '★' },
    { v: 7,  label: '揭出紫菱洲密室（孙绍祖夜夜折磨）', ev: ['GEV0508', 'GEV0509', 'GEV0510', 'GEV0511'], src: '★' },
    { v: 10, label: '湘云相助救回', ev: ['GEV0510', 'GEV0512', 'GEV0513'], src: '★' },
    { v: 20, label: '薛蟠相助救回', ev: ['GEV0509', 'GEV0512', 'GEV0513'], src: '★' },
    { v: 99, label: '薛蟠线·第90天被薛蟠欺负后哭诉', ev: ['GEV0513'], src: '★' },
  ],

  base: [
    { from: 9, to: 11, at: 'tubi', room: '嘉荫堂（王夫人处）', act: 'serve', cond: { dayMod: [5, 3], stageIn: ['0..6'] }, src: '★', ev: ['GEV0516'],
      note: '原作：day mod 5=3 且 酉–亥 且 阶段≤6（原在荣府天然庄，改到园中凸碧山庄，王夫人已搬进园）' },
    { from: 9, to: 11, at: 'liaoting', act: 'sigh', cond: { dayMod: [4, 2], notDayMod: [5, 3], stageIn: ['0..6'], weather: 'clear' }, src: '★', ev: ['GEV0517'],
      note: '原作：day mod 4=2 且 酉–亥 且 阶段≤6；与天然庄同日时让给天然庄、雨天不去' },
    { from: 0, to: 2, at: 'zilingzhou', room: '厢房', act: 'sleep', src: '☆', note: '紫菱洲安歇（原著第73回迎春住紫菱洲缀锦楼）' },
    { from: 3, to: 8, at: 'zilingzhou', room: '大厅', act: 'chess', src: '★', ev: ['GEV0501', 'GEV0514'], note: '子–申在紫菱洲，大厅随时可见' },
    { from: 9, to: 9, at: 'xiaoxiang', act: 'chat', host: 'daiyu', src: '☆', note: '黄昏去潇湘馆闲话（原著第73回黛玉等来紫菱洲看迎春，姊妹常相往来；3D 黄昏作息）',
      alt: { at: 'zilingzhou', room: '大厅', act: 'chess', note: '黛玉不在潇湘馆，迎春留在紫菱洲下棋（原著第5回迎春好弈）' } },
    { from: 10, to: 11, at: 'zilingzhou', room: '厢房', act: 'read', src: '☆', note: '灯下看《太上感应篇》（原著第73回迎春“倚在床上看《太上感应篇》”）' },
  ],

  season: {
    autumn: [{ from: 6, to: 6, at: 'ouxiang', room: '花阴下', act: 'needlework', host: 'xichun', cond: { dayMod: [6, 4] }, src: '☆', note: '在藕香榭花阴下拿花针穿茉莉花（原著第38回）',
      alt: { at: 'zilingzhou', room: '大厅', act: 'chess', note: '惜春不在藕香榭，迎春留在紫菱洲（原著第5回迎春好弈）' } }],
    winter: [{ from: 9, to: 9, at: 'zilingzhou', room: '厢房', act: 'warm', cond: { notDayMod: [[5, 3], [4, 2]] }, src: '☆',
      note: '冬日天短，黄昏在屋里围炉，不再去潇湘馆（原著第49–50回雪天众人各披斗篷、围炉；迎春性懦好静，第73回）；逢游戏 GEV0516/0517 的日子照原作' }],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'zilingzhou', room: '大厅', act: 'chess', src: '☆', note: '雨天不出门，在家下棋（原著第5回迎春好弈）' }],
  },

  stage: [
    { when: 's in 2..4', rule: '孙绍祖常在紫菱洲大厅（GEV0503），迎春照常', ref: ['GEV0503'] },
    { when: 's in 5..6', override: [{ from: 3, to: 6, at: 'zilingzhou', room: '大厅', act: 'weep', src: '★', ev: ['GEV0506', 'GEV0507'], note: '子–午在大厅垂泪' }] },
    { when: 's=7',
      override: [
        { from: 9, to: 11, at: 'zilingzhou', room: '密室', act: 'captive', status: 'held', src: '★', ref: ['GEV0508'], nightOk: '游戏 GEV0508：孙绍祖“几乎每晚折磨到天亮”，夜里被关在自家密室（仍在紫菱洲）',
          note: '夜里在紫菱洲密室受孙绍祖折磨（GEV0508，含蓄处理）；宝玉找薛蟠（GEV0509）或湘云（GEV0510）来救' },
        { from: 0, to: 2, at: 'zilingzhou', room: '密室', act: 'captive', status: 'held', src: '★', ref: ['GEV0508'], nightOk: '游戏 GEV0508：孙绍祖“几乎每晚折磨到天亮”，子–寅仍被关在自家密室（在紫菱洲，不算离开住处）', note: '子–寅仍在密室（GEV0508“折磨到天亮”）' },
      ],
      rule: '白天照常在紫菱洲（GEV0508 在大厅子–午触发）' },
    { when: 's in [10,20]', rule: '救回后照常住紫菱洲（GEV0512）', ref: ['GEV0512'] },
    { when: 's=99', override: [{ from: 3, to: 11, at: 'zilingzhou', room: '厢房', act: 'weep', src: '★', ref: ['GEV0513'], note: 'GEV0513：被薛蟠欺负后在厢房哭，“明天你就要出发去考试了”' }] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [7] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: { stageNotIn: [7] },
      note: '芒种饯花会，与姊妹在园中顽耍（原著第27回“迎春、探春、宝钗、黛玉……与众丫鬟们在园内顽耍”）' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴',
      requires: { stageNotIn: [7] }, note: '红香圃寿宴（原著第62回）' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆',
      requires: { stageNotIn: [7] }, note: '海棠诗社，迎春限韵（原著第37回）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚',
      requires: { stageNotIn: [7] }, note: '芦雪庵即景联句（原著第50回迎春也联了句）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚',
      requires: { stageNotIn: [7] }, note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    { day: 90, from: 3, to: 11, at: 'zilingzhou', room: '厢房', act: 'weep', cond: { stageIn: [10, 20] }, src: '★', ev: ['GEV0513'],
      requires: { stageNotIn: [7] }, note: '原作：天数≥90 且 阶段 10/20，闻将出嫁哭泣' },
  ],
};
