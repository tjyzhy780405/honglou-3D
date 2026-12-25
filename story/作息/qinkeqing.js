// 秦可卿 · 90 天作息（格式同黛玉样板）
// 游戏里可卿已故：只在宝玉梦中（警幻/太虚幻境，GEV1102–1111）出现（2026-12-18 起记作“不在场”，锚点凸碧山庄）；蓉珍丛（映射凸碧山庄 tubi）是她的冥诞祭处（GEV11011，第20天）。
// 结局 GEV1117：集齐女娲石等后“下凡来与你再续一日之缘”，在宝玉就寝时出现（flag33=99）。阶段 flag33，冷却 flag34。3D 底座没有她的模型。

export const qinkeqing = {
  id: 'qinkeqing', name: '秦可卿', short: '可卿', home: 'tubi', color: '#B0BEC5', in3D: false,
  stageFlag: 'flag33', cooldownFlag: 'flag34', favorFlag: null, defaultStage: 1,

  stages: [
    { v: 0,  label: '未入梦', ev: ['GEV0106'], src: '★' },
    { v: 1,  label: '初梦', ev: ['GEV0106', 'GEV1102'], src: '★' },
    { v: 2,  label: '梦（二）', ev: ['GEV1102', 'GEV1103'], src: '★' },
    // 2026-12-18 NEV 整合（主管决定9）：flag33 在游戏里是计数器——GEV1102 置 2，DREAM 里 GEV1103–1106、1108–1111 共 8 个梦每个 flag33+1，
    // 所以实际取值是 0、1、2…10 与 99（GEV1117）。原表只列代表值 0/1/2/5/8/99，现按游戏实际值补全 3、4、6、7、9、10。
    { v: 3,  label: '梦（三）', ev: ['GEV1103', 'GEV1104', 'GEV1302'], src: '★' },
    { v: 4,  label: '梦（四）', ev: ['GEV1104', 'GEV1105', 'GEV1303'], src: '★' },
    { v: 5,  label: '梦（若干次之后）', ev: ['GEV1103', 'GEV1304'], src: '★' },
    { v: 6,  label: '梦（六）', ev: ['GEV1106', 'GEV1108'], src: '★' },
    { v: 7,  label: '梦（七）', ev: ['GEV1108', 'GEV1109'], src: '★' },
    { v: 8,  label: '梦满七次以上', ev: ['GEV1112'], src: '★' },
    { v: 9,  label: '梦（九）', ev: ['GEV1110', 'GEV1112'], src: '★' },
    { v: 10, label: '八梦俱全', ev: ['GEV1111', 'GEV1112'], src: '★' },
    { v: 99, label: '下凡再续一日之缘', ev: ['GEV1117'], src: '★' },
  ],

  base: [
    { from: 0, to: 11, at: 'tubi', room: '（已故，只在梦中，不在场）', act: 'deceased', status: 'offstage', src: '★', ref: ['GEV1102', 'GEV1105'], note: '已故，只在宝玉梦中出现，不在任何场景（锚点：凸碧山庄蓉珍丛，她的冥诞祭处 GEV11011）' },
  ],

  season: {},
  weather: {},

  stage: [
    { when: 's in 0..98', status: 'offstage', rule: '已故，不在园中；梦境事件不占地点' },
    { when: 's=99', status: 'offstage',
      override: [{ from: 10, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'apparition', status: 'apparition', src: '★', ref: ['GEV1117'],
                   note: '“下凡来与你再续一日之缘”，宝玉就寝时出现在他房中（☆取戌–亥）' }] },
  ],

  events: [],
};
