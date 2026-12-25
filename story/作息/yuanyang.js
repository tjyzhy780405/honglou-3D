// 鸳鸯 · 90 天作息（格式同黛玉样板）
// 贾母的大丫鬟：3D 里 follow 贾母；游戏里贾母住忘秦舍（荣府），鸳鸯平日在那里（GEV0709/0710）。
// 2026-12-18：忘秦舍搬进园中省亲别墅（大观楼东侧缀锦阁一带），鸳鸯随贾母住那里；剧情里去沁芳亭哭泣、蓼风轩被纠缠、夜入缀锦阁。
// 阶段 flag13，冷却 flag14，好感 flag97。

export const yuanyang = {
  id: 'yuanyang', name: '鸳鸯', short: '鸳鸯', home: 'xingqin', color: '#00897B', follow3D: 'jiamu',
  stageFlag: 'flag13', cooldownFlag: 'flag14', favorFlag: 'flag97', defaultStage: 0,

  stages: [
    { v: 0,  label: '沁芳亭独泣', ev: ['GEV0700'], src: '★' },
    { v: 1,  label: '聚宝阁之后', ev: ['GEV0114', 'GEV0701'], src: '★' },
    { v: 2,  label: '蓼风轩撞见之后', ev: ['GEV0701', 'GEV0702'], src: '★' },
    { v: 3,  label: '求宝玉相助', ev: ['GEV0702', 'GEV0703', 'GEV0704'], src: '★' },
    { v: 4,  label: '找贾赦说情', ev: ['GEV0703', 'GEV07031', 'GEV0704'], src: '★' },
    { v: 5,  label: '仍被欺负', ev: ['GEV07031', 'GEV0704', 'GEV0705'], src: '★' },
    { v: 6,  label: '贾赦训斥贾琏', ev: ['GEV0705', 'GEV07051', 'GEV0706'], src: '★' },
    { v: 7,  label: '稍安', ev: ['GEV07051', 'GEV0706'], src: '★' },
    { v: 8,  label: '沁芳亭再泣之后', ev: ['GEV0704', 'GEV0706', 'GEV0707'], src: '★' },
    { v: 9,  label: '夜访缀锦阁', ev: ['GEV0707', 'GEV0708'], src: '★' },
    { v: 10, label: '定情', ev: ['GEV0708', 'GEV0710', 'GEV0123'], src: '★' },
    { v: 90, label: '鸳鸯出走（下落不明至终局）', ev: ['GEV0706'], src: '★' },   // 2026-12-20 收官定：GEV0706 袭人报“昨儿晚上跟我聊说她再也不能承受琏二爷的轻薄了，今天就已经找不到人了”，置 flag13=90、好感 flag97=0；原文此后再无任何事件让她回来（GEV0709 只剩宝玉自己去见贾母、ENDTHEME 无鸳鸯、CHECKHIGH 要 flag13<90）。原著鸳鸯并未出走（第46回誓绝鸳鸯偶后仍守在贾母身边，第111回贾母死后自缢殉主）——本作依原脚本“出走、下落不明”，不补回园戏、不写死讯；贾母身边由琥珀接替（原著第46回起贾母处另有琥珀、珍珠），GEV1002 元春那两句按 standin.js 由琥珀代说
  ],

  base: [
    { from: 0, to: 2, at: 'xingqin', room: '贾母处·暖阁外间', act: 'sleep', src: '☆', note: '在贾母屋里外间上夜安歇（原著第46回鸳鸯是贾母离不得的人，第40回贾母处诸事都由她）；原在荣府忘秦舍，改到园中省亲别墅' },
    { from: 3, to: 11, at: 'xingqin', room: '贾母处', act: 'serve', src: '★', ev: ['GEV0709'], note: '伺候贾母，随时在忘秦舍（原在荣府，改到园中省亲别墅，贾母住处已搬进园）' },
  ],

  season: {
    winter: [{ from: 3, to: 5, at: 'xingqin', room: '贾母处·暖阁', act: 'warm', src: '☆', note: '冬日上午贾母在暖阁里，鸳鸯伺候手炉茶水（原著第50回贾母雪天出门要围大斗篷、戴灰鼠暖兜、坐小竹轿，平日畏寒）' }],
  },
  weather: {},

  stage: [
    { when: 's=0', override: [{ from: 9, to: 10, at: 'qinfangting', act: 'weep', cond: { dayMin: 16, dayMod: [3, 1] }, src: '★', ev: ['GEV0700'],
        note: '原作：天数>15 且 day mod 3=1 且 酉以后在沁芳亭哭泣（☆亥时回去）' }] },
    { when: 's=1', override: [{ from: 6, to: 9, at: 'nuanxiang', room: '蓼风轩', act: 'harassed', src: '★', ev: ['GEV0701'], note: '午–酉在蓼风轩被贾琏纠缠（含蓄处理）' }] },
    { when: 's=2', override: [{ from: 7, to: 8, act: 'seek_help', src: '★', ev: ['GEV0702'], cyclePeriod: 1,
        atCycle: [{ at: 'xingqin' }, { at: 'liaoting' }, { at: 'xingqin' }, { at: 'yihong' }],
        note: '原作未–申在荣府大殿/蓼汀花溆/天仙宝境/怡红院后院之一；荣府大殿已改到园中省亲别墅（与天仙宝境同在一处）；按天轮换' }] },
    { when: 's in 3..5', override: [{ from: 9, to: 10, at: 'qinfangting', act: 'weep', src: '★', ev: ['GEV0704'], note: '酉–戌沁芳亭哭泣' }] },
    { when: 's in 6..8', rule: '回忘秦舍伺候贾母（GEV07051/GEV0707）', ref: ['GEV07051', 'GEV0707'] },
    { when: 's=9', override: [{ from: 9, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'night_visit', src: '★', ev: ['GEV0708'], note: '酉–亥在宝玉卧房等他' }] },
    { when: 's=10', rule: '照常伺候贾母（GEV0710）', ref: ['GEV0710'] },
    { when: 's=90', status: 'offstage',
      override: [{ from: 0, to: 11, at: 'xingqin', room: '（出走，下落不明，不在场）', act: 'missing', src: '★', ref: ['GEV0706'], note: '鸳鸯出走后直到第90天终局都不在任何场景（锚点：贾母处；贾母身边由琥珀接替）。原文无回园戏，原著第111回殉主的结局不搬进来（2026-12-20 收官定）' }] },
  ],

  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [90] },
      note: '宝钗生日，伺候贾母看戏（原著第22回）' },
    { day: 36, from: 6, to: 7, at: 'yihong', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第35回贾母、王夫人带众人到怡红院看挨打的宝玉', requires: { stageNotIn: [90] },
      note: '随贾母到怡红院看宝玉（原著第35回）' },
    { day: 58, from: 9, to: 10, at: 'tubi', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月', requires: { stageNotIn: [90] }, note: '中秋陪贾母在凸碧山庄赏月（原著第75–76回）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'serve', host: 'jiamu', src: '☆', crowd: '原著第50回贾母带众人到惜春处制灯谜', requires: { stageNotIn: [90] },
      note: '雪天随贾母到惜春处看画、制灯谜（原著第50回）' },
    { day: 86, from: 9, to: 11, at: 'yihong', room: '缀锦阁外间', act: 'chat', src: '☆', requires: { stageNotIn: [90] },
      note: '元宵夜因母丧不上席，与守孝的袭人在怡红院灯下对面说话（原著第54回宝玉回园看见袭人、鸳鸯“二人对面歪着”）' },
  ],
};
