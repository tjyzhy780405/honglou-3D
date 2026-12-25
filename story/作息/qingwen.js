// 晴雯 · 90 天作息（格式同黛玉样板）
// 游戏里晴雯守在宝玉住处（缀锦阁→怡红院 yihong），几乎每条“有人来找宝玉”的剧情都由她通报。
// 阶段 flag29，冷却 flag30；游戏没有她的好感值。

export const qingwen = {
  id: 'qingwen', name: '晴雯', short: '晴雯', home: 'yihong', color: '#29B6F6',
  stageFlag: 'flag29', cooldownFlag: 'flag30', favorFlag: null, defaultStage: 0,

  stages: [
    { v: 0, label: '初见', ev: ['GEV1503'], src: '★' },
    { v: 1, label: '相熟之后', ev: ['GEV1503'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'yihong', room: '缀锦阁', act: 'sleep', src: '☆', note: '在怡红院安歇（原著第51回晴雯睡在宝玉外边熏笼上）' },
    { from: 3, to: 8, at: 'yihong', room: '缀锦阁', act: 'tidy', src: '★', ev: ['GEV1502', 'GEV01021'], note: '缀锦阁四处随时可见' },
    { from: 9, to: 9, at: 'qinfangting', act: 'play', src: '☆', note: '黄昏到沁芳亭顽（原著第31回晴雯爱顽爱笑；3D 黄昏作息）' },
    { from: 10, to: 11, at: 'yihong', room: '缀锦阁', act: 'chat', src: '☆', note: '夜里在屋里与麝月等说笑（原著第51、52回）' },
  ],

  season: {
    spring: [{ from: 9, to: 9, at: 'yihong', room: '院门', act: 'guard', cond: { dayMod: [4, 0] }, src: '☆', note: '黄昏在院里，跟碧痕拌嘴、不肯开门（原著第26回黛玉叩门晴雯不开）' }],
    winter: [
      { from: 3, to: 11, at: 'yihong', room: '缀锦阁·暖阁', act: 'sick', status: 'sick', cond: { dayMin: 78, dayMax: 81 }, src: '☆', note: '夜里只穿小袄出去吓麝月，着了凉，病了几天（原著第51回“胡庸医乱用虎狼药”）' },
      { from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'warm', src: '☆', note: '冬日黄昏围着熏笼不出门（原著第51回晴雯“围着熏笼”）' },
    ],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'tidy', src: '☆', note: '雨天不出门（原著第30回大雨，怡红院关着院门）' }],
  },

  stage: [
    { when: 's in 0..1', rule: '作息相同' , ref: ['GEV1503'] },
  ],

  events: [
    { day: 35, from: 9, to: 9, at: 'yihong', act: 'tear_fan', src: '☆', requires: {}, note: '撕扇子作千金一笑（3D 园事 sishan，原著第31回端阳）' },
    { day: 45, from: 4, to: 10, at: 'yihong', room: '缀锦阁', act: 'good_news', src: '★', ev: ['GEV1501'], requires: {}, note: '原作：天数=45，晴雯报“龙头寺今天晚上有庙会”' },
    { day: 64, from: 10, to: 10, at: 'yihong', act: 'confront', src: '☆', requires: {}, note: '抄检大观园，晴雯挽着头发闯进来，豁啷一声将箱子掀开倒出（原著第74回）' },
    { day: 80, from: 10, to: 11, at: 'yihong', room: '缀锦阁·暖阁', act: 'mend_fur', src: '☆', requires: {}, note: '病中连夜补雀金裘（原著第52回“勇晴雯病补雀金裘”，补到四更）' },
  ],
};
