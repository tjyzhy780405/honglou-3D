// 妙玉 · 90 天作息（格式同黛玉样板）
// 游戏依据：栊翠庵 AREA47 卯–午（hour 3–6）在庵中出题；其余时辰庵前无人应（GEV03032）；
// 禅房 AREA48 子–申可见、酉以后“大家都在休息”。阶段 flag05，冷却 flag06，好感 flag93。

export const miaoyu = {
  id: 'miaoyu', name: '妙玉', short: '妙玉', home: 'longcui', color: '#455A64',
  stageFlag: 'flag05', cooldownFlag: 'flag06', favorFlag: 'flag93', defaultStage: 0,

  stages: [
    { v: 0,  label: '未相识', ev: ['GEV0301'], src: '★' },
    { v: 1,  label: '初遇', ev: ['GEV0301', 'GEV03011', 'GEV0302'], src: '★' },
    { v: 2,  label: '藕香榭再遇', ev: ['GEV0302', 'GEV0303'], src: '★' },
    { v: 3,  label: '出上联', ev: ['GEV0303', 'GEV0304', 'GEV03033'], src: '★' },
    { v: 4,  label: '对句（一）', ev: ['GEV0304', 'GEV0305'], src: '★' },
    { v: 5,  label: '对句（二）', ev: ['GEV0305', 'GEV1108'], src: '★' },
    { v: 6,  label: '梦中得句', ev: ['GEV1108', 'GEV0306'], src: '★' },
    { v: 7,  label: '对出下联', ev: ['GEV0306', 'GEV0307'], src: '★' },
    { v: 8,  label: '禅房叙谈', ev: ['GEV0307', 'GEV0308', 'GEV03081'], src: '★' },
    { v: 9,  label: '风动叶动', ev: ['GEV03081', 'GEV0308'], src: '★' },
    { v: 10, label: '修禅', ev: ['GEV0308', 'GEV0309', 'GEV0310'], src: '★' },
    { v: 11, label: '心事', ev: ['GEV0310', 'GEV0311'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'longcui', room: '禅房', act: 'sleep', src: '☆', note: '禅房安歇（原著第87回妙玉夜里在禅房打坐、听屋上猫儿叫春，借其意）' },
    { from: 3, to: 6, at: 'longcui', room: '庵中', act: 'pray', src: '★', ev: ['GEV0301', 'GEV0303'], note: '卯–午在庵中，宝玉可遇' },
    { from: 7, to: 8, at: 'longcui', room: '禅房', act: 'zen', src: '★', ev: ['GEV0307'], note: '未–申在禅房' },
    { from: 9, to: 11, at: 'longcui', room: '禅房', act: 'rest', src: '★', ref: ['GEV03032'], note: '酉后禅房歇息，不见客' },
  ],

  season: {
    autumn: [{ from: 6, to: 6, at: 'longcui', room: '庵中', act: 'tea', src: '☆', note: '烹茶（原著第41回品茶栊翠庵）' }],
    winter: [{ from: 6, to: 6, at: 'longcui', room: '庵前梅林', act: 'plum', src: '☆', note: '照看庵中红梅（原著第49–50回“栊翠庵中有十数株红梅”，宝玉雪中乞梅）' }],
  },
  weather: {},

  stage: [
    { when: 's=1', override: [{ from: 6, to: 8, at: 'ouxiang', room: '藕香榭大厅', act: 'visit', host: 'xichun', src: '★', ev: ['GEV0302'],
        note: '午–申在藕香榭找惜春（原作阶段 1 且冷却 0）' }] },
  ],

  // 条件串门 GEV0312（引用黛玉阶段）按日期条件放在事件层

  events: [
    { days: '1..90', from: 6, to: 8, at: 'ouxiang', room: '藕香榭', act: 'visit', host: 'xichun', src: '★', ev: ['GEV0312'],
      cond: { dayMod: [3, 0], stageOf: { who: 'daiyu', in: ['0..4'] } }, requires: {},
      note: '原作：黛玉阶段≤4 且 day mod 3=0 且 午–申（hour 6–8），在藕香榭与惜春别过' },
    { day: 58, from: 11, to: 11, at: 'aojing', act: 'listen_verse', src: '☆', requires: {},
      note: '中秋夜听黛玉湘云联诗，邀二人回庵续完（原著第76回）' },
  ],
};
