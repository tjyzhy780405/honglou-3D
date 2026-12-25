// 尤二姐 · 90 天作息（格式同黛玉样板）
// 游戏里住凤姐的蓼风轩西厢（映射 nuanxiang）。她的命运跟凤姐主线（flag01）缠在一起：
// 盗宝线 → 投井（95）/冤魂（96）；不盗宝线 → 失踪（51–55）→ 死讯（99）；救出线 → 随柳湘莲离府（80）。
// 阶段 flag17，冷却 flag18；游戏没有她的好感值。3D 底座没有她的模型。
// 2026-12-18：贾母处（忘秦舍，荣府）改到园中省亲别墅；失踪、远走、已故改为“不在场”（锚点：西厢）。

export const youerjie = {
  id: 'youerjie', name: '尤二姐', short: '尤二姐', home: 'nuanxiang', color: '#EC407A', in3D: false,
  stageFlag: 'flag17', cooldownFlag: 'flag18', favorFlag: null, defaultStage: 0,

  stages: [
    { v: 0,  label: '住蓼风轩西厢', ev: ['GEV0904', 'GEV0901'], src: '★' },
    { v: 2,  label: '与宝玉相识', ev: ['GEV0903'], src: '★' },
    { v: 10, label: '从贾母处救出，藏身西厢', ev: ['GEV0907', 'GEV0908', 'GEV0910'], src: '★' },
    { v: 11, label: '柳湘莲得知', ev: ['GEV0908', 'GEV0909', 'GEV09101'], src: '★' },
    { v: 12, label: '决意随柳湘莲', ev: ['GEV0909', 'GEV09091'], src: '★' },
    { v: 50, label: '凤姐盗宝时', ev: ['GEV0114'], src: '★' },
    { v: 51, label: '不盗宝线·西厢不见人', ev: ['GEV0120', 'GEV0127'], src: '★' },
    { v: 52, label: '湘云打听（一）', ev: ['GEV0127', 'GEV01271'], src: '★' },
    { v: 53, label: '湘云打听（二）', ev: ['GEV01271', 'GEV01272'], src: '★' },
    { v: 54, label: '湘云打听（三）', ev: ['GEV01272', 'GEV01273'], src: '★' },
    { v: 55, label: '仍无消息', ev: ['GEV0122', 'GEV01273'], src: '★' },
    { v: 80, label: '随柳湘莲离府', ev: ['GEV09091'], src: '★' },
    { v: 90, label: '夜见宝玉之后', ev: ['GEV01173'], src: '★' },
    { v: 95, label: '投井身亡', ev: ['GEV01171', 'GEV01172'], src: '★' },
    { v: 96, label: '冤魂入梦之后', ev: ['GEV01172'], src: '★' },
    { v: 99, label: '死讯（不盗宝线）', ev: ['GEV0129'], src: '★' },
  ],

  base: [
    { from: 0, to: 9, at: 'xingqin', room: '贾母处', act: 'held', cond: { stageOf: { who: 'xifeng', in: [24] } }, src: '★', ev: ['GEV0907'],
      nightOk: '游戏 GEV0907 规定凤姐对质期间子–酉都被留在贾母处',
      note: '凤姐阶段 24（贾母处对质）时，子–酉在忘秦舍等宝玉（原在荣府忘秦舍，改到园中省亲别墅）' },
    { from: 6, to: 8, at: 'yihong', act: 'plead', cond: { stageOf: { who: 'xifeng', in: [17] }, stageNotIn: [90] }, src: '★', ev: ['GEV01173'],
      note: '凤姐阶段 17 且自己阶段≠90 时去怡红院见宝玉（原作任意时辰，☆取午–申）' },
    { from: 0, to: 2, at: 'nuanxiang', room: '西厢', act: 'sleep', src: '☆', note: '西厢安歇（原著第68回尤二姐被凤姐接来，安置在厢房）' },
    { from: 3, to: 11, at: 'nuanxiang', room: '西厢', act: 'embroider', src: '★', ev: ['GEV0904'], note: '西厢随时可见' },
  ],

  season: {
    winter: [{ from: 9, to: 11, at: 'nuanxiang', room: '西厢', act: 'warm', src: '☆', note: '冬夜独坐西厢围炉（原著第68–69回尤二姐入府后孤处厢房、受冷遇，“恹恹得了一病”）' }],
  },
  weather: {},

  stage: [
    { when: 's in 10..12', rule: '藏身西厢（GEV0910）', ref: ['GEV0910'] },
    // 2026-12-19 fix4（用户授权按最佳判断）：“下落不明 / 关在酒窖”只在凤姐仍在不盗宝线（flag01 不在 15–19）时成立。
    // 凤姐回到盗宝线（GEV0125 宝玉没拿库房清单就把四宝交给凤姐 → flag01=15 → GEV0116 迎春说“恐怕尤二姐脱不了关系”→ 17）后，
    // 原文接下来的 GEV01173（她到怡红院“宝二爷……”）、GEV0117（凤姐“这事情就让尤二姐扛吧”）、GEV01171（投井）都默认她在西厢——
    // 凤姐既已拿到四宝、要她顶罪，便把她放回西厢（原文没演放人这一步，作息按此补定；原 GEV 一字不动）。
    { when: 's in 51..55', cond: { stageOf: { who: 'xifeng', in: ['15..19'] } },
      rule: '凤姐回到盗宝线（flag01=15–19）：已被放回西厢顶罪，照常在西厢（GEV0116/GEV01173/GEV01171 原文都默认她在西厢）', ref: ['GEV0116', 'GEV01173'] },
    { when: 's in 51..55', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '（下落不明，不在场）', act: 'missing', src: '★', ref: ['GEV0120'], note: '西厢“尤二姐怎会不在”，湘云四处打听：不在任何场景（锚点：西厢）' }] },
    { when: 's=80', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '（随柳湘莲远走，不在场）', act: 'gone', src: '★', ref: ['GEV09091'], note: '“她对这边已不再有任何留恋了”：不在任何场景（锚点：西厢）' }] },
    { when: 's in [95,96,99]', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'nuanxiang', room: '（已故，不在场）', act: 'deceased', src: '★', ref: ['GEV01171', 'GEV0129'], note: '已故，只在梦里出现（GEV01172）：不在任何场景（锚点：西厢）' }] },
  ],

  events: [
    { days: '1..90', from: 9, to: 10, at: 'nuanxiang', room: '西厢', act: 'receive', cond: { dayMod: [7, 1], stageOf: { who: 'xifeng', in: ['0..9'] } }, src: '★', ev: ['GEV3104'], requires: {},
      note: '柳湘莲来蓼风轩探望的晚上（GEV3104：凤姐阶段<10 且 day mod 7=1 且 酉以后），在西厢待客' },
  ],
};
