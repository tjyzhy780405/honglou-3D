// 李纨 · 90 天作息（格式同黛玉样板）
// 游戏依据：稻香村 AREA33/34/35（子–申在村中、午–酉大厅教贾兰、戌–亥大厅仍可见 GEV0608）；
// 终南仙境 GEV0612（带贾兰去东阳塾）、天然庄 GEV0613（陪王夫人）。阶段 flag11，冷却 flag12，好感 flag94。
// 2026-12-18：终南仙境→园中凹晶馆、东阳塾→园中试院（兼家塾）、天然庄（荣府）→园中凸碧山庄，理由见 places.js。

export const liwan = {
  id: 'liwan', name: '李纨', short: '李纨', home: 'daoxiang', color: '#8D6E63',
  stageFlag: 'flag11', cooldownFlag: 'flag12', favorFlag: 'flag94', defaultStage: 0,

  stages: [
    { v: 0,  label: '贾兰顽皮', ev: ['GEV0601'], src: '★' },
    { v: 1,  label: '帮嫂子的忙', ev: ['GEV0601', 'GEV0602', 'GEV0612'], src: '★' },
    { v: 2,  label: '答应照顾贾兰', ev: ['GEV0602', 'GEV0603'], src: '★' },
    { v: 3,  label: '教贾兰', ev: ['GEV0603', 'GEV0604', 'GEV1111'], src: '★' },
    { v: 4,  label: '天天来教', ev: ['GEV0604', 'GEV06041', 'GEV0605', 'GEV0606', 'GEV0613'], src: '★' },
    { v: 5,  label: '教贾兰临帖（被画花脸）', ev: ['GEV0605'], src: '★' },
    { v: 10, label: '定情', ev: ['GEV0606', 'GEV0610', 'GEV0611'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'daoxiang', room: '厢房', act: 'sleep', src: '☆', ref: ['GEV0609'], note: '稻香村安歇（原著第4回李纨“竟如槁木死灰一般”，守节静居）' },
    { from: 3, to: 5, at: 'daoxiang', room: '院中', act: 'spin', src: '★', ev: ['GEV0601'], note: '子–申在稻香村' },
    { from: 6, to: 9, at: 'daoxiang', room: '大厅', act: 'teach', src: '★', ev: ['GEV0603'], note: '午–酉在大厅督贾兰读书' },
    { from: 10, to: 11, at: 'daoxiang', room: '大厅', act: 'sew', src: '★', ev: ['GEV0608'], note: '戌–亥灯下做针线' },
  ],

  season: {
    winter: [{ from: 3, to: 5, at: 'daoxiang', room: '大厅', act: 'spin', src: '☆', note: '冬日在屋里围炉纺绩、针黹（原著第4回李纨“惟知侍亲养子，外则陪侍小姑等针黹诵读”；第49回雪天李纨张罗众人）' }],
  },
  weather: {
    rain: [{ from: 3, to: 5, at: 'daoxiang', room: '大厅', act: 'spin', src: '☆', note: '雨天在屋里纺绩（原著第4回李纨针黹纺绩）' }],
  },

  stage: [
    { when: 's in 1..3', override: [{ from: 3, to: 5, at: 'aojing', room: '终南仙境（去试院的路上）', act: 'escort', cond: { dayMod: [4, 2] }, src: '★', ev: ['GEV0612'],
        note: '原作：day mod 4=2 且 hour<6，在终南仙境带贾兰去东阳塾（终南仙境改到园中凹晶馆，东阳塾改到园中试院；子–寅不出门）' }] },
    { when: 's=4', override: [{ from: 3, to: 5, at: 'tubi', room: '嘉荫堂（王夫人处）', act: 'serve', cond: { dayMod: [3, 1] }, src: '★', ev: ['GEV0613'],
        note: '原作：day mod 3=1 且 hour<6，陪王夫人（原在荣府天然庄，改到园中凸碧山庄）' }] },
    { when: 's=10', rule: '定情后照常（GEV0610 大厅随时可见）', ref: ['GEV0610'] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 3, to: 3, at: 'qinfangting', act: 'farewell_flowers', crowd: '原著第27回芒种饯花会，“满园里绣带飘飖”，姊妹丫鬟都在园里', src: '☆', requires: { stageNotIn: [1, 2, 3] },
      note: '芒种饯花会（原著第27回）；阶段 1–3 逢送贾兰上学的日子不来' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {},
      note: '红香圃寿宴（原著第62回）' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆', requires: {}, note: '海棠诗社，李纨自荐掌坛（原著第37回）' },
    { day: 66, from: 7, to: 8, at: 'luxue', act: 'reed_view', src: '☆', requires: {}, note: '芦雪庵赏秋芦（借原著第49回芦雪庵“四面都是芦苇掩覆”，李纨张罗）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {},
      note: '芦雪庵即景联句，李纨作东、罚宝玉去栊翠庵乞红梅（原著第49–50回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {},
      note: '制春灯谜（原著第50回李纨编灯谜）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {},
      note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
  ],
};
