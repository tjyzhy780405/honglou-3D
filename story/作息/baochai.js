// 薛宝钗 · 90 天作息（格式同黛玉样板）
// 游戏依据：蘅芜院大厅 AREA30（子–巳等出游 GEV0406、午–申弹琴 GEV0407/0408、阶段12 午后大厅 GEV0413），
// 蘅芜院厢房 AREA31（午–申在厢房 GEV0402–0404；酉以后“不要闯入宝钗姊姊的闺房”）。阶段 flag07，冷却 flag08，好感 flag91。

export const baochai = {
  id: 'baochai', name: '薛宝钗', short: '宝钗', home: 'hengwu', color: '#D4A017',
  stageFlag: 'flag07', cooldownFlag: 'flag08', favorFlag: 'flag91', defaultStage: 1,

  stages: [
    { v: 0,  label: '未拜访（薛蟠在）', ev: ['GEV0401'], src: '★' },
    { v: 1,  label: '厢房相见', ev: ['GEV0401', 'GEV0402', 'GEV0403'], src: '★' },
    { v: 2,  label: '劝他多陪黛玉、催回去准备考试', ev: ['GEV0403', 'GEV0404', 'GEV0405'], src: '★' },
    { v: 3,  label: '约出游', ev: ['GEV0404', 'GEV0406', 'GEV04061'], src: '★' },
    { v: 4,  label: '弹琴（一）', ev: ['GEV0406', 'GEV0407'], src: '★' },
    { v: 5,  label: '弹琴（二）、赠琴谱', ev: ['GEV0407', 'GEV0408', 'GEV0409'], src: '★' },
    { v: 10, minDay: 45, label: '庙会之后（第45天晚上龙头寺）', ev: ['GEV02101', 'GEV0410', 'GEV0411'], src: '★' },
    { v: 11, label: '沁芳源戏水（被黛玉撞见）', ev: ['GEV0412', 'GEV04121'], src: '★' },
    { v: 12, label: '定情', ev: ['GEV0412', 'GEV04121', 'GEV0413', 'GEV0414'], src: '★' },
    { v: 15, label: '弃救之后（落水由薛蟠救回，宝钗线停住）', ev: ['GEV0412'], src: '★' },   // 2026-12-20 收官：GEV0412 沁芳源戏水被黛玉撞见→选“追上去”→宝钗失足落水→再选“继续追黛玉”（宝钗好感 −10−20），宝玉叫薛蟠去救、自己追到潇湘馆被紫鹃挡回；置 flag07=15（黛玉 30 赌气）。原文无任何条件判断 flag07=15，宝钗线不再推进；仍 <90，故 ENDTHEME 照常送行、GEV2402 日常串门照常，CHECKHIGH 宝钗结局在好感>85 等条件下理论上仍可
  ],

  base: [
    { from: 0, to: 2, at: 'hengwu', room: '厢房', act: 'sleep', src: '☆', note: '蘅芜苑安歇（原著第40回蘅芜苑屋里“雪洞一般”，宝钗起居俭素）' },
    { from: 3, to: 5, at: 'hengwu', room: '大厅', act: 'needlework', src: '★', ev: ['GEV0406'], note: '上午在大厅' },
    { from: 6, to: 8, at: 'hengwu', room: '厢房', act: 'read', src: '★', ev: ['GEV0402', 'GEV0404'], note: '午–申在厢房' },
    { from: 9, to: 9, at: 'daoxiang', act: 'chat', host: 'liwan', src: '☆', note: '黄昏到稻香村闲话（原著第45回众人常聚稻香村商议诗社；3D 黄昏作息）',
      alt: { at: 'hengwu', room: '大厅', act: 'needlework', note: '李纨不在稻香村，宝钗留在蘅芜苑做针线（原著第8回宝钗在家做针线）' } },
    { from: 10, to: 11, at: 'hengwu', room: '厢房', act: 'rest', src: '☆', note: '夜里在闺房（游戏 AREA31：酉以后宝玉不宜闯入；原著第42回宝钗夜里与黛玉“兰言解疑癖”前也是在自己屋里）' },
  ],

  season: {
    summer: [{ from: 9, to: 9, at: 'yihong', act: 'visit', cond: { dayMod: [5, 2] }, src: '☆', note: '傍晚到怡红院坐坐，叫莺儿替宝玉打络子（原著第35回“黄金莺巧结梅花络”）' }],
    winter: [{ from: 9, to: 9, at: 'hengwu', room: '大厅', act: 'warm', src: '☆', note: '冬日黄昏在家围炉做针线（原著第8回雪天宝玉来探，宝钗坐在炕上做针线）' }],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'hengwu', room: '大厅', act: 'needlework', src: '☆', note: '雨天不出门，做针线（原著第8回宝钗在家做针线）' }],
  },

  stage: [
    { when: 's in 4..5', override: [{ from: 6, to: 8, at: 'hengwu', room: '大厅', act: 'music', src: '★', ev: ['GEV0407', 'GEV0408'], note: '午–申在大厅弹琴' }] },
    { when: 's=10', override: [{ from: 3, to: 6, at: 'yihong', act: 'visit', src: '★', ev: ['GEV0411'], note: '来怡红院找宝玉（原作子–午，☆去掉深夜）' }] },
    { when: 's=12', override: [{ from: 6, to: 11, at: 'hengwu', room: '大厅', act: 'wait', src: '★', ev: ['GEV0413'], note: '午–亥在大厅' }] },
    { when: 's=15', rule: '弃救之后：原文再无 flag07=15 的事件（宝钗线停住），按基础作息；GEV2402 串门（flag07 3–89）、ENDTHEME 送行照常（2026-12-20 收官定）', ref: ['GEV0412', 'GEV2402'] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: {},
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 22, from: 4, to: 5, at: 'dicui', act: 'butterfly', src: '☆', requires: {}, note: '滴翠亭扑蝶（3D 园事 pudie，原著第27回芒种饯花日“杨妃戏彩蝶”）' },
    { day: 28, from: 8, to: 10, at: 'yihong', room: '缀锦阁', act: 'visit', src: '★', ev: ['GEV0420'],
      cond: { stageNotIn: [0], stageOf: { who: 'yuanchun', in: [1] } }, requires: {},
      note: '原作：天数=28 且 宝钗阶段>0 且 元春阶段=1，申–戌来宝玉处' },
    { day: 36, from: 6, to: 7, at: 'yihong', act: 'comfort', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉', requires: {},
      note: '随贾母来看宝玉伤（原著第34回宝钗托丸药来、第35回又随贾母来）' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: {},
      note: '红香圃寿宴（原著第62回）' },
    { day: 45, from: 8, to: 10, at: 'miaohui', room: '龙头寺庙集', act: 'fair', with: 'baoyu', cond: { stageIn: [10] }, src: '★', ref: ['GEV1501', 'GEV0410'],
      note: '游戏 GEV0410：“今天晚上有庙会”，黄昏（hour=8）在怡红院集合，同宝玉、薛蟠去，玩了两个时辰（inctime 2）；之后 flag07=10。龙头寺已搬进园中' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆', requires: {}, note: '海棠诗社（原著第37回）' },
    { day: 66, from: 7, to: 8, at: 'luxue', act: 'reed_view', host: 'liwan', src: '☆', requires: {}, note: '芦雪庵赏秋芦（借原著第49回芦雪庵“四面都是芦苇掩覆”）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: {},
      note: '芦雪庵即景联句（原著第49–50回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: {},
      note: '制春灯谜（原著第50回宝钗作灯谜）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: {},
      note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
    { day: 90, from: 3, to: 11, at: 'hengwu', room: '大厅', act: 'farewell', cond: { stageIn: [12] }, src: '★', ev: ['GEV0414'], requires: {},
      note: '送考：原作 天数≥90 且 阶段=12' },
  ],
};
