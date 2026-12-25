// 袭人 · 90 天作息（格式同黛玉样板）
// 游戏里袭人在宝玉住处（缀锦阁→映射怡红院 yihong），剧情都发生在“就寝时/起床时”（GEV1301–1304，跟秦可卿梦境阶段挂钩）。
// 阶段 flag21，冷却 flag22，好感 flag92（2026-12-20 更正：原写在 xifeng.js；依据原文 SLEEP 聊天 flag92=flag92+skill2/75+skill7/80+1、GEV05021 +5、gev0708 −10，CHECKHIGH 袭人结局 flag92>85）。

export const xiren = {
  id: 'xiren', name: '袭人', short: '袭人', home: 'yihong', color: '#5C6BC0',
  stageFlag: 'flag21', cooldownFlag: 'flag22', favorFlag: 'flag92', defaultStage: 0,

  stages: [
    { v: 0,  label: '日常服侍', ev: ['GEV1301'], src: '★' },
    { v: 1,  label: '晨起（一）', ev: ['GEV1301', 'GEV1302'], src: '★' },
    { v: 2,  label: '晨起（二）', ev: ['GEV1302'], src: '★' },
    { v: 3,  label: '晨起（三）', ev: ['GEV1302', 'GEV1303'], src: '★' },
    { v: 4,  label: '晨起（四）', ev: ['GEV1303', 'GEV1304'], src: '★' },
    { v: 10, label: '定情', ev: ['GEV1304'], src: '★' },
  ],

  base: [
    { from: 0, to: 2, at: 'yihong', room: '外间', act: 'night_watch', src: '☆', note: '在外间上夜（原著第6回、第21回袭人睡在宝玉外床伺候）' },
    { from: 3, to: 3, at: 'yihong', room: '缀锦阁厢房', act: 'wake_master', src: '★', ref: ['GEV1301', 'GEV1302'], note: '叫宝玉起床（剧情在“就寝/起床时”）' },
    { from: 4, to: 8, at: 'yihong', room: '缀锦阁', act: 'sew', src: '★', ev: ['GEV1001', 'GEV0706'], note: '白天在宝玉住处，常是她来报信' },
    { from: 9, to: 9, at: 'daoxiang', act: 'chat', host: 'liwan', src: '☆', note: '黄昏到稻香村走动（原著第39回袭人等常往李纨处送东西、说话；3D 黄昏作息）',
      alt: { at: 'yihong', room: '缀锦阁', act: 'sew', note: '李纨不在稻香村，袭人留在怡红院做针线（原著第36回袭人做针线）' } },
    { from: 10, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'make_bed', src: '☆', note: '铺床、伺候宝玉就寝（原著第21回袭人服侍宝玉就寝；游戏 ENDGAME 袭人为宝玉更衣）' },
  ],

  season: {
    spring: [{ from: 6, to: 6, at: 'hengwu', act: 'weave', host: 'baochai', cond: { dayMod: [5, 0] }, src: '☆', note: '被宝钗请去蘅芜苑帮着打结子（原著第24回“袭人被宝钗烦了去打结子”）',
      alt: { at: 'yihong', room: '缀锦阁', act: 'sew', note: '宝钗不在蘅芜苑，袭人留在怡红院（原著第36回袭人做针线）' } }],
    winter: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'sew', src: '☆', note: '冬日天短，黄昏不出门，在屋里做针线（原著第51回冬夜怡红院众丫鬟围着熏笼）' }],
  },
  weather: {
    rain: [{ from: 9, to: 9, at: 'yihong', room: '缀锦阁', act: 'sew', src: '☆', note: '雨天不出门（原著第30回大雨，袭人等在院内顽、关着院门）' }],
  },

  stage: [
    // 2026-12-18 NEV 整合（主管决定2）：第77天省母（NEV-xiren-08），母亲病故，第78–85天在家奔丧不在园中；第86天回园守孝（元宵夜不上席，见 events）
    { when: 's in 0..10', cond: { dayMin: 78, dayMax: 85 }, status: 'offstage', rule: '第78–85天省母奔丧，不在园中（原著第51回袭人回家省母、第54回袭人母丧守孝）',
      override: [{ from: 0, to: 11, at: 'yihong', room: '（回家省母奔丧，不在场）', act: 'offstage', status: 'offstage', src: '☆',
                   note: '袭人之母病故，袭人在家料理丧事，第78–85天不在园中（原著第51回“袭人之母病重回家”、第54回袭人母丧守孝；不在场）' }] },
    { when: 's in 0..10', rule: '各阶段作息相同，剧情只在宝玉起床时触发（GEV1301–1304）', ref: ['GEV1304'] },
  ],

  events: [
    { day: 35, from: 9, to: 9, at: 'yihong', act: 'witness', src: '☆', requires: {}, note: '晴雯撕扇那晚在场（3D 园事 sishan，原著第31回端阳）' },
    { day: 86, from: 9, to: 11, at: 'yihong', room: '缀锦阁外间', act: 'chat', src: '☆', requires: {}, note: '元宵夜守孝不上席，看屋子，鸳鸯来作伴说话（原著第54回）' },
    { day: 64, from: 10, to: 10, at: 'yihong', act: 'witness', src: '☆', requires: {}, note: '抄检大观园，袭人在怡红院陪着开箱（原著第74回）' },
  ],
};
