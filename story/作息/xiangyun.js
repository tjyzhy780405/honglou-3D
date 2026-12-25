// 史湘云 · 90 天作息（格式同黛玉样板）
// 游戏里湘云奔丧三年后回府，住“枕霞居”（3D 无，映射到湘云在 3D 的住处红香圃 hongxiang）。
// 阶段 0–1 尚未回府（GEV0801 设 10 天冷却，冷却完 GEV0803 才见到她）。早晨练剑（GEV0805–0812），
// 阶段≥8 起黄昏常去终南仙境（GEV0819；游戏虚构去处，2026-12-18 改到园中凹晶馆，理由见 places.js）。阶段 flag15，冷却 flag16，好感 flag95。

const ZN_EVENING = { from: 9, to: 10, at: 'aojing', room: '终南仙境', act: 'stroll', cond: { dayMod: [9, 3] }, src: '★', ev: ['GEV0819'],
  note: '原作：阶段≥8 且（flag72=0 或 day mod 9=3）且 酉–戌；不追踪 flag72，统一按 day mod 9=3（终南仙境改到园中凹晶馆）' };

export const xiangyun = {
  id: 'xiangyun', name: '史湘云', short: '湘云', home: 'hongxiang', color: '#F4511E',
  stageFlag: 'flag15', cooldownFlag: 'flag16', favorFlag: 'flag95', defaultStage: 2,

  stages: [
    { v: 0,  label: '奔丧未归', ev: ['GEV0801'], src: '★' },
    { v: 1,  label: '等她回府（冷却10天）', ev: ['GEV0801', 'GEV0802', 'GEV0803'], src: '★' },
    { v: 2,  minDay: 11, label: '回府·舞剑', ev: ['GEV0803', 'GEV0804'], src: '★' },
    { v: 3,  label: '再看练剑', ev: ['GEV0804', 'GEV0805'], src: '★' },
    { v: 4,  label: '约每天早来', ev: ['GEV0805', 'GEV0806'], src: '★' },
    { v: 5,  label: '晨练（一）', ev: ['GEV0806', 'GEV0807'], src: '★' },
    { v: 6,  label: '晨练（二）', ev: ['GEV0807', 'GEV0808'], src: '★' },
    { v: 7,  label: '晨练（三）', ev: ['GEV0808', 'GEV0809'], src: '★' },
    { v: 8,  label: '晨练（四）', ev: ['GEV0809', 'GEV0810', 'GEV0819'], src: '★' },
    { v: 9,  label: '晨练（五）', ev: ['GEV0810', 'GEV0811'], src: '★' },
    { v: 10, label: '晨练（六）', ev: ['GEV0811', 'GEV0812'], src: '★' },
    { v: 11, label: '夜遇终南仙境', ev: ['GEV0812', 'GEV0814', 'GEV1109'], src: '★' },
    { v: 12, label: '寻剑谱', ev: ['GEV0814', 'GEV0813', 'GEV08131', 'GEV08132'], src: '★' },
    { v: 13, label: '得剑谱', ev: ['GEV0813', 'GEV0817'], src: '★' },
    { v: 14, label: '湘云外出不见', ev: ['GEV0813', 'GEV0815', 'GEV0816'], src: '★' },
    { v: 15, label: '定情', ev: ['GEV0816', 'GEV0817', 'GEV0818', 'GEV0510'], src: '★' },
  ],

  base: [
    { from: 6, to: 7, at: 'yihong', act: 'bring_news', cond: { stageOf: { who: 'youerjie', in: [52] } }, src: '★', ev: ['GEV01271'],
      note: '尤二姐阶段 52 时来怡红院报信（原作任意时辰，☆取午–未）' },
    { from: 8, to: 9, at: 'yihong', room: '缀锦阁', act: 'bring_news', cond: { stageOf: { who: 'youerjie', in: [54] } }, src: '★', ev: ['GEV01273'],
      note: '尤二姐阶段 54 时申–戌来缀锦阁找宝玉' },
    { from: 0, to: 2, at: 'hongxiang', room: '卧房', act: 'sleep', src: '☆', note: '安歇（原著第21回湘云睡相“一把青丝拖于枕畔”）' },
    { from: 3, to: 4, at: 'hongxiang', room: '院中', act: 'sword', src: '★', ev: ['GEV0807', 'GEV0810'], note: '早晨练剑' },
    { from: 5, to: 7, at: 'hongxiang', room: '大厅', act: 'chat', src: '★', ev: ['GEV0127'], note: '子–申在枕霞居大厅' },
    { from: 8, to: 8, at: 'yihong', act: 'visit', src: '☆', note: '申时到怡红院找宝玉说笑（原著第31–32回湘云一来就找“爱哥哥”说笑；3D 黄昏作息）' },
    { from: 9, to: 11, at: 'hongxiang', room: '大厅', act: 'drink', src: '★', ev: ['GEV0510', 'GEV0818'], note: '酉–亥在枕霞居大厅' },
  ],

  season: {
    winter: [{ from: 8, to: 8, at: 'luxue', room: '雪地', act: 'snow_play', cond: { dayMod: [2, 0] }, src: '☆', note: '隔天到芦雪庵一带踏雪顽（原著第49回湘云扮作“小骚达子”，雪天最是高兴）' }],
  },
  weather: {
    rain: [
      { from: 3, to: 4, at: 'hongxiang', room: '石室', act: 'sword', src: '☆', ref: ['GEV0813'], note: '雨天在石室练功（游戏枕霞居有石室；原著第49回湘云爱作男装、好动）' },
      { from: 8, to: 8, at: 'hongxiang', room: '大厅', act: 'chat', src: '☆', note: '雨天不出门（原著第37回湘云在屋里与宝钗拟菊花题）' },
    ],
  },

  stage: [
    { when: 's in 0..1', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'hongxiang', room: '（奔丧未归，不在场）', act: 'away', src: '★', ref: ['GEV0801', 'GEV0802'], note: '尚未回府，不在任何场景（锚点：红香圃）；阶段1冷却到0那天回到枕霞居（GEV0803）' }] },
    { when: 's in 8..10', override: [ZN_EVENING] },
    { when: 's=11', override: [
        { from: 10, to: 11, at: 'aojing', room: '终南仙境', act: 'night_walk', src: '★', ev: ['GEV0814'], note: '戌–亥在终南仙境（改到园中凹晶馆）' },
        { ...ZN_EVENING, from: 9, to: 9 },
      ] },
    { when: 's=12', override: [
        { from: 5, to: 7, at: 'hongxiang', room: '石室', act: 'sword', src: '☆', ref: ['GEV0813'], note: '大厅不见人，“可能去练剑了”（游戏 GEV0813；原著第49回湘云好武装）' },
        ZN_EVENING,
      ] },
    { when: 's=13', override: [ZN_EVENING] },
    { when: 's=14',   // 2026-12-20 收尾：不在场改写在各槽上（不写在阶段上），好让黄昏终南仙境那一槽不算不在场
      override: [{ ...ZN_EVENING, note: ZN_EVENING.note + '；2026-12-20 收尾：阶段14（外出不见）原文 GEV0819 条件 flag15>=8 仍成立，黄昏照样会在终南仙境遇见她，此槽不算不在场' },
                 { from: 3, to: 11, at: 'hongxiang', room: '（外出去向不明，不在场）', act: 'away', status: 'offstage', src: '★', ref: ['GEV0815', 'GEV0816'], note: '“妳在家吗？……会上哪儿去”：不在任何场景（锚点：红香圃）' },
                 { from: 0, to: 2, at: 'hongxiang', room: '（外出去向不明，不在场）', act: 'away', status: 'offstage', src: '★', ref: ['GEV0815', 'GEV0816'], note: '同上' }] },
    { when: 's=15', override: [ZN_EVENING] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [0, 1, 14] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 42, from: 5, to: 5, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: { stageNotIn: [0, 1, 14] },
      note: '红香圃寿宴，湘云划拳行令（原著第62回）' },
    { day: 42, from: 6, to: 7, at: 'hongxiang', room: '芍药裀', act: 'drunk_nap', src: '☆', crowd: '原著第62回宝玉生日，红香圃摆寿宴', requires: { stageNotIn: [0, 1, 14] },
      note: '醉眠芍药裀（3D 园事 xiangyun，原著第62回）' },
    { day: 58, from: 9, to: 9, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: { stageNotIn: [0, 1, 14] }, note: '中秋赏月（原著第75–76回）' },
    { day: 58, from: 10, to: 11, at: 'aojing', act: 'linked_verse', src: '☆', requires: { stageNotIn: [0, 1, 14] }, note: '凹晶馆联诗（原著第76回，湘云提议）' },
    { day: 66, from: 7, to: 8, at: 'luxue', act: 'reed_view', host: 'liwan', src: '☆', requires: { stageNotIn: [0, 1, 14] }, note: '芦雪庵赏秋芦（借原著第49回芦雪庵芦苇）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆', crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚', requires: { stageNotIn: [0, 1, 14] },
      note: '割腥啖膻、芦雪庵联句，湘云联得最多（原著第49–50回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: { stageNotIn: [0, 1, 14] },
      note: '制春灯谜（原著第50回湘云编《点绛唇》谜）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆', crowd: '原著第53–54回元宵夜宴，阖家团聚', requires: { stageNotIn: [0, 1, 14] },
      note: '元宵夜宴（原著第53–54回，原在荣府，改到园中省亲别墅）' },
  ],
};
