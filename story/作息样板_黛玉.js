// 黛玉 · 90 天作息样板（四层叠加，后层盖前层）
// 时辰 0–11 = 子丑寅卯辰巳午未申酉戌亥；地点用 3D 底座 sites.js 的 id，括号里是游戏原地名
// 依据：游戏脚本 GEV02xx 黛玉线条件 + 原著；★ = 游戏原有，☆ = 补充（原著或 3D 借来）

export const daiyu = {
  id: 'daiyu',

  // ① 基础作息：没有剧情、没有特殊天气时的一天
  base: [
    { from: 0,  to: 2,  at: 'xiaoxiang', room: '卧房', act: 'sleep' },            // 子–寅 睡（浅眠易醒）
    { from: 3,  to: 4,  at: 'xiaoxiang', room: '大厅', act: 'read' },             // ★卯–辰 潇湘馆大厅（游戏事件多在子–未时）
    { from: 5,  to: 5,  at: 'xiaoxiang', room: '大厅', act: 'tea', with: 'zijuan' },// 巳 吃药、喝茶
    { from: 6,  to: 7,  at: 'qinfangting', act: 'poem' },                        // ★午–未 沁芳亭吟诗（GEV0205–0207）
    { from: 8,  to: 8,  at: 'xiaoxiang', room: '厢房', act: 'nap' },              // ★申 厢房小睡（GEV0203 未–申时）
    { from: 9,  to: 9,  at: 'qinfangting', act: 'gaze' },                        // ☆酉 黄昏看水（借 3D dusk）
    { from: 10, to: 11, at: 'xiaoxiang', room: '大厅', act: 'read' },             // 戌–亥 灯下读书
  ],

  // ② 季节 / 天气覆写（游戏没有，借 3D 的季节系统；90 天按 春30·夏30·秋30 分）
  season: {
    spring: [{ from: 9, to: 9, at: 'qinfangzha', act: 'burial', note: '花冢葬花（第10集葬花对应）' }],
    autumn: [{ from: 9, to: 11, at: 'xiaoxiang', room: '大厅', act: 'write', note: '秋窗风雨夕' }],
  },
  weather: {
    rain: [{ from: 3, to: 11, at: 'xiaoxiang', act: 'indoor', note: '雨天不出门' }],
  },

  // ③ 剧情阶段覆写（flag03 = 黛玉线阶段，直接沿用游戏数值）
  stage: [
    { when: 's=0',        rule: '天数≤3 不在园里；第4天起贾母处引见（★GEV0200）' },
    { when: 's in 1..2',  override: [{ from: 0, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick' }],
                          note: '★刚进府病倒，紫鹃挡驾（GEV02001）' },
    { when: 's in 3..5',  rule: '恢复基础作息；好感≥40 时申时可在厢房撞见（★GEV0203）' },
    { when: 's=6',        rule: '约好出游，次日巳时前在大厅等（★GEV0204）' },
    { when: 's in 10..12', override: [{ from: 0, to: 7, at: 'qinfangting', act: 'poem', everyNDays: 2 }],
                          wander: { from: 0, to: 8, at: ['zilingzhou', 'hengwu', 'daoxiang', 'longcui'], pick: 'day%4' },
                          note: '★隔天在沁芳亭，其余日子去别处串门（GEV0206、GEV0216）' },
    { when: 's in 30..39', override: [{ from: 6, to: 8, at: 'xiaoxiang', room: '门外', act: 'blocked', npc: 'zijuan' }],
                          note: '★赌气，紫鹃拦门（GEV0212）' },
    { when: 's=40',       rule: '定情后基础作息，随时可在大厅谈诗谈心（★GEV0213）；同样会去别处串门' },
    { when: 's=50',       override: [{ from: 0, to: 7, at: 'qinfangzha', room: '（沁芳源）', act: 'weep' }],
                          note: '★伤心，独自在沁芳源（GEV0214）' },
  ],

  // ④ 当天一次性事件（盖过一切）
  events: [
    { day: 20, from: 0, to: 11, at: 'tubi', room: '（蓉珍丛）', act: 'mourn', note: '★可卿冥诞（GEV11011）' },
    { day: 90, from: 0, to: 11, at: 'xiaoxiang', room: '大厅', act: 'farewell', note: '★送考（GEV0215）' },
    { season: 'spring', day: 'any', time: 'day', at: 'qinfangting', act: 'read_xixiang', with: 'baoyu', note: '☆共读西厢（借 3D 园事）' },
  ],
};

// 取某天某时辰的位置：事件 > 剧情阶段 > 天气 > 季节 > 基础
export function whereIs(p, { day, hour, season, weather, stage }) { /* 引擎实现时补 */ }
