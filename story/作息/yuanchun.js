// 贾元春 · 90 天作息（格式同黛玉样板）
// 何时在园：第 1–30 天未回府（游戏里不出场）；第 15–30 天茗烟报信省亲（GEV1000）；第 31 天起回府，住天仙宝境（=省亲别墅 xingqin，GEV1001）；
// 在园直到告别戏 GEV1008（第60天后首次进怡红院后院；标准路线第61天子时）为止（2026-12-19 改，原为“第61天起回去”）。白天常被各家邀去（GEV10021“看来又被哪一家给邀过去了”）。
// 2026-12-18：游戏里皇宫从不作为场景出现，作息里不写“在宫中”；不在园的日子 status 'offstage'（不在场），锚点定在省亲别墅。
// 被各家邀去应酬的时辰同样是“不在场”。阶段 flag19，冷却 flag20；游戏没有她的好感值。

// 告别戏 GEV1008 在标准路线上的最早触发时刻：第61天子时（原文 AREA41：Day>60 即可，不限时辰；模拟 5000 局辞行分支最早第61天子时）
export const GEV1008_STD = { day: 61, hour: 0 };

const AWAY = [
  { from: 0, to: 11, at: 'xingqin', room: '（尚未回府，不在场）', act: 'offstage', cond: { dayMax: 30 }, status: 'offstage', src: '★', ref: ['GEV1000', 'GEV1001'], note: '第30天前未回府，游戏里不出场（锚点：省亲别墅）' },
  // 2026-12-19 用户批准（12-18）：“已回去”以告别戏 GEV1008 为界。GEV1008 = 第60天后宝玉进怡红院后院即演（不限时辰），
  // 标准路线最早第61天子时（模拟 剧本/simulate.js 5000 局 GEV1008 辞行分支最早触发时刻）。没明确给元春阶段时按这个时刻算；
  // 明确给了 GEV1008 之前的阶段（0–22）表示告别戏还没演，她仍在园（unlessStageIn）；阶段 98/99（演过 GEV1008）见下面阶段层。
  { from: 0, to: 11, at: 'xingqin', room: '（已回去，不在场）', act: 'offstage', cond: { fromDayHour: [GEV1008_STD.day, GEV1008_STD.hour], dayMax: 68, unlessStageIn: ['0..22'] }, status: 'offstage', src: '★', ref: ['GEV1008'], note: '告别戏 GEV1008（标准路线第61天子时）后“今天要回去了”，游戏里不再出场（锚点：省亲别墅）' },
  { from: 0, to: 11, at: 'xingqin', room: '（已回去，不在场）', act: 'offstage', cond: { fromDayHour: [GEV1008_STD.day, GEV1008_STD.hour], dayMin: 69, unlessStageIn: ['0..22'] }, status: 'offstage', src: '★', ref: ['GEV1008'],
    note: '冬季仍不在场（告别戏 GEV1008 后回去）；原著第22回元宵元春只是差人送出灯谜给众人猜、本人不在，正合“不在场”。3D 的冬季园事“元妃省亲”因此不用' },
];

// 第60天后、告别戏 GEV1008 之前（明确给了 0–22 阶段时才会走到这里）：不再出门应酬，午–申在天仙宝境收拾行装、等着辞行。
// 依据：GEV1008 元春亲到怡红院辞行（原文任意时辰，“回去的行列你不能来送行，所以我先到这里跟你说一声”），不会是“被邀出去不在”。
const PRE1008 = [
  { from: 6, to: 8, at: 'xingqin', room: '天仙宝境大厅', act: 'farewell', cond: { dayMin: 61 }, src: '★', ref: ['GEV1008'],
    note: '第60天后、告别前不再出门应酬，在天仙宝境收拾行装、等着向宝玉辞行（GEV1008 她亲到怡红院辞行，任意时辰）' },
];

export const yuanchun = {
  id: 'yuanchun', name: '贾元春', short: '元春', home: 'xingqin', color: '#6A1B9A',
  stageFlag: 'flag19', cooldownFlag: 'flag20', favorFlag: null, defaultStage: 2,

  stages: [
    { v: 0,  label: '未回府（游戏中不出场）', ev: ['GEV1000', 'GEV1001'], src: '★' },
    { v: 1,  minDay: 15, label: '得知将省亲', ev: ['GEV1000', 'GEV1001', 'GEV0420'], src: '★' },
    { v: 2,  minDay: 31, label: '回府相见', ev: ['GEV1001', 'GEV1002'], src: '★' },
    { v: 3,  label: '讲宫中事（一）', ev: ['GEV1002', 'GEV1003'], src: '★' },
    { v: 4,  label: '讲宫中事（二）', ev: ['GEV1003', 'GEV1004'], src: '★' },
    { v: 5,  label: '督宝玉读书', ev: ['GEV1004', 'GEV1005'], src: '★' },
    { v: 11, label: '撞见秦钟（一）', ev: ['GEV1005', 'GEV1008'], src: '★' },
    { v: 21, label: '撞见秦钟（二）', ev: ['GEV1005', 'GEV1007'], src: '★' },
    { v: 22, label: '姐弟谈心', ev: ['GEV1007'], src: '★' },
    { v: 98, label: '已回去（秦钟线）', ev: ['GEV1008', 'GEV2401'], src: '★' },
    { v: 99, label: '已回去', ev: ['GEV1008', 'GEV2401'], src: '★' },
  ],

  // 基础作息＝在园那 30 天（第 31–60 天）的一天；不在园的日子由阶段层的 AWAY 盖掉
  base: [
    { from: 0, to: 2, at: 'xingqin', room: '寝殿', act: 'sleep', src: '☆', note: '省亲别墅寝殿安歇（原著第18回元妃在省亲别墅更衣、受礼，本作游戏让她回府住天仙宝境）' },
    { from: 3, to: 5, at: 'xingqin', room: '天仙宝境大厅', act: 'read', src: '★', ev: ['GEV1005'], note: '上午在大厅' },
    { from: 6, to: 8, at: 'xingqin', room: '（被各家邀去应酬，不在场）', act: 'social', status: 'offstage', src: '★', ref: ['GEV10021'], note: '白天常被各家邀去（GEV10021），这时不在任何场景（锚点：省亲别墅）' },
    { from: 9, to: 11, at: 'xingqin', room: '天仙宝境大厅', act: 'talk', src: '★', ev: ['GEV1002', 'GEV1003'], note: '酉–亥在大厅讲宫中事' },
  ],

  season: {},
  weather: {
    rain: [{ from: 6, to: 8, at: 'xingqin', room: '天仙宝境大厅', act: 'rest', src: '☆', note: '雨天不出门应酬，在大厅歇着（原著第18回元妃在大观楼正殿与家人叙话）' }],
  },

  stage: [
    // 2026-12-19 fix3：阶段 0–1（第31天起已回府、还没与宝玉相见）午–申不算“被各家邀去”：GEV1001 原文 Day>30 且阶段0/1、宝玉一进缀锦阁
    // 袭人就领她来（任意时辰，“早啊！宝玉”“我还没去给娘请安，我得过去了”）——见宝玉之前还没开始出门应酬；
    // “白天几乎都得探访家里的那些奶奶、姨姑”是相见后 GEV1002 才说的。
    { when: 's in 0..1', override: [...AWAY,
        { from: 6, to: 8, at: 'xingqin', room: '天仙宝境大厅', act: 'just_back', cond: { dayMin: 31, dayMax: 60 }, src: '★', ref: ['GEV1001'],
          note: '刚回府、还没与宝玉相见，先不出门应酬（GEV1001 宝玉一回缀锦阁，袭人就领她来，任意时辰；“我还没去给娘请安”）' },
        ...PRE1008], rule: '第31天起已回府（GEV1001 在缀锦阁与宝玉相见）' },
    { when: 's in 2..3', override: [...AWAY, ...PRE1008] },
    { when: 's=4', override: [...AWAY,
        { from: 6, to: 8, at: 'yihong', room: '缀锦阁书房', act: 'inspect', src: '★', ev: ['GEV1004'], note: '来书房看宝玉读书（原作任意时辰，☆取午–申；2026-12-19 由午–未扩到申，免得申时 GEV1004 撞上“被邀出去”）' }, ...PRE1008] },
    // 2026-12-19：阶段5（督宝玉读书）GEV1005 在天仙宝境、原文 Hour<=6，午时也在大厅，不出门应酬
    { when: 's=5', override: [...AWAY,
        { from: 6, to: 6, at: 'xingqin', room: '天仙宝境大厅', act: 'read', src: '★', ev: ['GEV1005'], note: '督宝玉读书期间午时仍在大厅（GEV1005 原文 Hour<=6）' }, ...PRE1008] },
    { when: 's in [11,21,22]', override: [...AWAY, ...PRE1008] },
    { when: 's in 98..99', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'xingqin', room: '（已回去，不在场）', act: 'offstage', src: '★', ref: ['GEV1008'], note: '已回去，游戏里不再出场（锚点：省亲别墅）' }] },
  ],

  events: [
    { day: 35, from: 3, to: 4, at: 'xingqin', room: '天仙宝境大厅', act: 'receive', src: '☆', requires: { stageNotIn: ['98..99'] },
      note: '端午分赏节礼给众姊妹，宝玉与宝钗的一样（原著第28回元春赐端午节礼）' },
    { day: 58, from: 9, to: 10, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: { stageNotIn: ['98..99'] },
      note: '中秋在园，随贾母凸碧山庄赏月（借原著第75–76回中秋家宴；元春按游戏第31–60天在园）' },
    { day: 31, from: 6, to: 8, at: 'yihong', room: '缀锦阁', act: 'return_home', cond: { stageIn: [0, 1] }, src: '★', ev: ['GEV1001'],
      requires: { stageNotIn: ['98..99'] }, note: '原作：天数>30 且阶段 0/1，袭人领元春到缀锦阁' },
  ],
};
