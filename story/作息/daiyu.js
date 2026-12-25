// 林黛玉 · 90 天作息（修正版样板，原文件 ../作息样板_黛玉.js 保留不动）
// 四层：base 基础 / season+weather 季节天气 / stage 剧情阶段 / events 当天事件；解析优先级 事件 > 阶段 > 天气 > 季节 > 基础
// 时辰 0–11 = 子丑寅卯辰巳午未申酉戌亥；at 一律用 places.js 的园中 22 处 id（没有“园外”）
// src：★ = 游戏原作有依据（ev = 地点+时辰依据，ref = 仅作旁证）；☆ = 按原著补充（note 里写回目）
// 季节（2026-12-18 定稿）：春 1–23、夏 24–45、秋 46–68、冬 69–90
// 相对原样板的修正：
//  1. 所有当天事件加“已入园且未卧病”前提（requires.stageNotIn），阶段 0（含 day≤3 未入府）不触发；
//     冥诞 GEV11011 原作条件本就是 黛玉阶段>0（flag03>0）。
//  2. 阶段 3–5 的申时厢房规则改为阶段 3–4、未–申时（GEV0203 原条件 flag03=3 或 4、hour 7–8、好感 flag90≥40）；
//     厢房在潇湘馆内，阶段层优先于天气层，雨天照样成立（已确认）。阶段 5 另按 GEV02031。
//  3. 送考 GEV0215 加条件 阶段=40；GEV0216 串门只在阶段 10 和 40（原作），阶段 11–12 不串门。
//  4. 共读西厢的 3D 园事地点是沁芳闸（qinfangzha），不是沁芳亭；第 16 天一次性事件。
//  5. 春季黄昏葬花收窄为暮春第 19–23 天。
//  6. 2026-12-18：贾母处（游戏忘秦舍，荣府）搬进园中省亲别墅；阶段 0 第 4 天起在那里待引见（status 'pending'）。
//     第 45 天晚上龙头寺庙会（GEV1501/GEV02101）在园中新建的龙头寺 miaohui。

export const daiyu = {
  id: 'daiyu', name: '林黛玉', short: '黛玉', home: 'xiaoxiang', color: '#4F8A6B',
  stageFlag: 'flag03', cooldownFlag: 'flag04', favorFlag: 'flag90', defaultStage: 3,

  // 剧情阶段（flag03 的取值），ev 为设定/判断该值的游戏事件
  stages: [
    { v: 0,  label: '未入园（day≤3 未到府；之后暂住贾母处待引见）', ev: ['GEV0200'], src: '★' },
    { v: 1,  minDay: 4, label: '初进园病倒', ev: ['GEV0200', 'GEV02001', 'GEV0201'], src: '★' },
    { v: 2,  label: '病中（紫鹃挡驾）', ev: ['GEV02001', 'GEV02002'], src: '★' },
    { v: 3,  label: '病愈', ev: ['GEV0201', 'GEV0203'], src: '★' },
    { v: 4,  label: '问“伴”之后', ev: ['GEV02021', 'GEV0203'], src: '★' },
    { v: 5,  label: '厢房相见后', ev: ['GEV0203', 'GEV02031'], src: '★' },
    { v: 6,  label: '约好出游', ev: ['GEV0202', 'GEV02031', 'GEV0204'], src: '★' },
    { v: 10, label: '出游之后（沁芳亭/串门）', ev: ['GEV0204', 'GEV0205', 'GEV0216'], src: '★' },
    { v: 11, label: '沁芳亭再遇', ev: ['GEV0205', 'GEV0206'], src: '★' },
    { v: 12, label: '沁芳亭论诗', ev: ['GEV02071', 'GEV0206'], src: '★' },
    { v: 20, minDay: 45, label: '同游庙会（第45天晚上龙头寺）', ev: ['GEV02101'], src: '★' },
    { v: 30, label: '赌气（初）', ev: ['GEV0412', 'GEV0212'], src: '★' },
    { v: 37, label: '赌气（将和好）', ev: ['GEV02121'], src: '★' },
    { v: 40, label: '定情', ev: ['GEV02121', 'GEV0213', 'GEV0215'], src: '★' },
    { v: 50, label: '伤心（宝玉选了宝钗）', ev: ['GEV0412', 'GEV0214'], src: '★' },
    { v: 91, label: '沁芳源别后（结局向，卧病）', ev: ['GEV0214'], src: '★' },
    { v: 92, label: '别后仍卧病（紫鹃挡驾，线已终）', ev: ['GEV0211'], src: '★' },   // 2026-12-20 收官：GEV0211 原文——阶段91 时首次到潇湘馆，紫鹃说“闷出病来，正在休养”并置 92；此后再来只说“我家小姐还病著呢，您不要来骚扰她吧！”。≥90 故 ENDTHEME 不送行、CHECKHIGH 无黛玉结局，原文再无推进
  ],

  // ① 基础作息
  base: [
    { from: 0,  to: 2,  at: 'xiaoxiang', room: '卧房', act: 'sleep', src: '☆', note: '浅眠易醒（原著第45回“黛玉每岁至春分秋分之后……夜间不得安睡”）' },
    { from: 3,  to: 4,  at: 'xiaoxiang', room: '大厅', act: 'read', src: '☆', ref: ['GEV0201'], note: '上午在屋里读书（原著第26回宝玉到潇湘馆，黛玉在屋里“情思睡昏昏”；游戏里大厅随时可见）' },
    { from: 5,  to: 5,  at: 'xiaoxiang', room: '大厅', act: 'tea', with: 'zijuan', src: '☆', note: '吃药、喝茶（原著第3回“我自来是如此……如今还是吃人参养荣丸”）' },
    { from: 6,  to: 7,  at: 'qinfangting', act: 'poem', src: '☆', ref: ['GEV0205', 'GEV0206'], note: '沁芳亭吟诗（原著第23回黛玉在沁芳闸桥边一带葬花读书；游戏里是阶段 10–12 的去处，日常借用）' },
    { from: 8,  to: 8,  at: 'xiaoxiang', room: '厢房', act: 'rest', src: '☆', ref: ['GEV0203'], note: '厢房歇午（原著第19回“黛玉在床上歇午”）' },
    { from: 9,  to: 9,  at: 'qinfangting', act: 'gaze', src: '☆', note: '黄昏看水（原著第27回黛玉独立花阴、第35回倚栏看雀；3D 黄昏作息）' },
    { from: 10, to: 11, at: 'xiaoxiang', room: '大厅', act: 'read', src: '☆', note: '灯下读书（原著第45回秋夜灯下读《乐府杂稿》）' },
  ],

  // ② 季节 / 天气（游戏没有，借 3D 季节系统；春 1–23、夏 24–45、秋 46–68、冬 69–90）
  season: {
    spring: [{ from: 9, to: 9, at: 'qinfangzha', room: '花冢', act: 'burial', cond: { dayMin: 19, dayMax: 23 }, src: '☆', note: '暮春葬花（3D 园事 zanghua，原著第23回桃花、第27回芒种葬花吟）' }],
    autumn: [{ from: 9, to: 11, at: 'xiaoxiang', room: '大厅', act: 'write', src: '☆', note: '秋窗风雨夕（原著第45回，秋分后秋霖脉脉，灯下拟《代别离》）' }],
    winter: [
      { from: 6, to: 7, at: 'xiaoxiang', room: '大厅', act: 'warm', src: '☆', note: '冬日畏寒不出门，抱手炉看书（原著第8回雪雁送小手炉来；第49回黛玉披白狐皮鹤氅才出门赏雪）' },
      { from: 9, to: 9, at: 'xiaoxiang', room: '大厅', act: 'warm', src: '☆', note: '冬日天短，黄昏不再去沁芳亭（原著第8回、第49回黛玉冬日畏寒）' },
    ],
  },
  weather: {
    rain: [{ from: 3, to: 11, at: 'xiaoxiang', room: '大厅', act: 'indoor', src: '☆', note: '雨天不出门（原著第45回秋雨夜宝玉披蓑戴笠来探，黛玉在屋里）' }],
  },

  // ③ 剧情阶段覆写（flag03）
  stage: [
    { when: 's=0', status: 'pending', src: '★', ref: ['GEV0200'],
      override: [
        { from: 0, to: 11, at: 'xingqin', room: '（尚未到府，在途）', act: 'travel', status: 'offstage', cond: { dayMax: 3 }, src: '★', ref: ['GEV0200'], note: '天数≤3 还没到府，不在场（锚点：将要暂住的贾母处）' },
        { from: 0, to: 2, at: 'xingqin', room: '贾母处·碧纱橱', act: 'sleep', cond: { dayMin: 4 }, src: '★', ref: ['GEV0200'],
          nightOk: '尚未入园，暂住贾母处碧纱橱（原著第3回），这时贾母处就是她的住处',
          note: '原在荣府忘秦舍（贾母处），改到园中省亲别墅缀锦阁一带（贾母住处已搬进园）；原著第3回黛玉初来住贾母房中碧纱橱' },
        { from: 3, to: 11, at: 'xingqin', room: '贾母处', act: 'pending', cond: { dayMin: 4 }, src: '★', ref: ['GEV0200'],
          note: '第4天起在贾母处，宝玉回缀锦阁即触发引见（原在荣府忘秦舍，改到园中省亲别墅，理由同 places.js“忘秦舍”）' },
      ],
      note: '★未入园：阶段 0 时一切园内事件不触发' },
    { when: 's in 1..2', status: 'sick',
      override: [
        { from: 3, to: 8, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '★', ev: ['GEV02001'], note: '刚进府病倒，子–申紫鹃挡驾；冷却为 0 时可在大厅见（GEV0201）' },
        { from: 0, to: 2, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '☆', ref: ['GEV02001'], note: '卧病（原著第3回“身体面庞虽怯弱不胜”，GEV02002 王夫人说她回乡办后事心力交瘁）' },
        { from: 9, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '☆', ref: ['GEV02001'], note: '卧病（同上，原著第3回）' },
      ],
      note: '★卧病：不出潇湘馆，园内其他事件不触发' },
    { when: 's in 3..4',
      override: [{ from: 7, to: 8, at: 'xiaoxiang', room: '厢房', act: 'nap', cond: { favorMin: 40 }, src: '★', ev: ['GEV0203'],
                   note: '好感≥40 时未–申在厢房小睡；厢房在潇湘馆内，雨天同样成立（阶段层优先于天气层）' }],
      rule: '其余时辰按基础作息' },
    { when: 's=5',
      override: [{ from: 3, to: 7, at: 'xiaoxiang', room: '大厅', act: 'wait', src: '★', ev: ['GEV02031'], note: '原作子–未；子–寅仍在睡' }] },
    { when: 's=6',
      override: [{ from: 3, to: 5, at: 'xiaoxiang', room: '大厅', act: 'wait', src: '★', ev: ['GEV0204'], note: '约好出游，巳时前在大厅等' }] },
    { when: 's=10',
      override: [
        { from: 3, to: 8, cond: { dayHourMod: 4 }, act: 'visit', src: '★', ev: ['GEV0216'], cyclePeriod: 4,
          atCycle: [ { at: 'zilingzhou', host: 'yingchun' }, { at: 'hengwu', host: 'baochai' }, { at: 'daoxiang', host: 'liwan' }, { at: 'longcui', host: 'miaoyu' } ],
          note: '原作：hour<9 且 day mod 4 = hour mod 4 时在四处之一；每 4 天轮换一处、子–寅不串门；主人不在家则改回别的去处' },
        { from: 3, to: 7, at: 'qinfangting', act: 'poem', src: '★', ev: ['GEV0205'], note: '沁芳亭（原作子–未，去掉深夜）' },
      ] },
    { when: 's in 11..12',
      override: [{ from: 3, to: 7, at: 'qinfangting', act: 'poem', cond: { dayMod: [2, 0] }, src: '★', ev: ['GEV0206'], ref: ['GEV0207'], note: '隔天（偶数日）在沁芳亭；午–未时好感>60 且才华+人缘>550 时接 GEV0207 论诗（2026-12-20 收官：事件表时辰更正后 GEV0207 只在午–未，改挂 ref）' }] },
    { when: 's=20', rule: '同游庙会后，基础作息（第45天当晚在龙头寺，见事件层）', src: '★', ref: ['GEV02101'] },
    { when: 's in 30..39',
      override: [
        { from: 3, to: 5, at: 'xiaoxiang', room: '卧房', act: 'sulk', src: '☆', ref: ['GEV0212'], note: '赌气不出门（原著第29–30回宝黛口角后黛玉闭门不见）' },
        { from: 6, to: 8, at: 'xiaoxiang', room: '卧房', act: 'sulk', src: '★', ev: ['GEV0212'], note: '午–申 紫鹃在门外拦宝玉' },
        { from: 9, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sulk', src: '☆', ref: ['GEV0212'], note: '赌气不出门（原著第29–30回）' },
      ] },
    { when: 's=40',
      override: [
        { from: 3, to: 8, cond: { dayHourMod: 4 }, act: 'visit', src: '★', ev: ['GEV0216'], cyclePeriod: 4,
          atCycle: [ { at: 'zilingzhou', host: 'yingchun' }, { at: 'hengwu', host: 'baochai' }, { at: 'daoxiang', host: 'liwan' }, { at: 'longcui', host: 'miaoyu' } ],
          note: '定情后同样去四处串门（GEV0216 条件含阶段 40）' },
      ],
      rule: '其余按基础作息，大厅可谈诗（GEV0213）', ref: ['GEV0213'] },
    { when: 's=50',
      override: [{ from: 3, to: 7, at: 'qinfangzha', room: '沁芳源', act: 'weep', src: '★', ev: ['GEV0214'], note: '独自在沁芳源低泣（原作子–未）' }] },
    { when: 's=91', status: 'sick',
      override: [{ from: 0, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '☆', ref: ['GEV0214'], note: '沁芳源一别后卧病（原著第97–98回黛玉焚稿、泪尽，借其意补充）' }] },
    { when: 's=92', status: 'sick',
      override: [{ from: 0, to: 11, at: 'xiaoxiang', room: '卧房', act: 'sick', src: '★', ev: ['GEV0211'], note: '别后仍卧病：GEV0211 紫鹃“我家小姐还病著呢，您不要来骚扰她吧！”（阶段91 首访后置 92，此后每次都这样挡驾）；同 91 卧病，原文再无推进（2026-12-20 收官定）' }] },
  ],

  // ④ 当天一次性事件（盖过一切；requires 写明不能触发的阶段）
  events: [
    { day: 12, from: 5, to: 6, at: 'xingqin', room: '贾母处·内院戏台', act: 'birthday', host: 'jiamu', src: '☆', crowd: '原著第22回宝钗十五岁生日，贾母在自己院中摆酒唱戏，阖家都来', requires: { stageNotIn: [0, 1, 2, 91, 92] },
      note: '宝钗生日，贾母院里摆酒唱戏（原著第22回“听曲文宝玉悟禅机”；原在荣府贾母院，改到园中省亲别墅）' },
    { day: 16, from: 4, to: 5, at: 'qinfangzha', room: '桃花树下', act: 'read_xixiang', with: 'baoyu', src: '☆',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '共读西厢（3D 园事 xixiang，原著第23回“那一日正当三月中浣”，沁芳闸桥边桃花底下）' },
    { day: 20, from: 3, to: 8, at: 'tubi', room: '蓉珍丛', act: 'mourn', src: '★', ev: ['GEV11011'], allowBlocked: true,
      requires: { stageNotIn: [0] }, note: '可卿冥诞。原作条件 黛玉阶段>0（AREA51：day=20 且 flag03>0），卧病阶段也来——原文宝玉正说她“弄了一身病……这病也不会一日重似一日”，是抱病来的（2026-12-19 fix3 改：原先卧病阶段 1–2、91 不来，与原文冲突）；时辰收在卯–申' },
    { day: 42, from: 5, to: 6, at: 'hongxiang', room: '红香圃三间小敞厅', act: 'birthday', host: 'xiangyun', src: '☆',
      crowd: '原著第62回宝玉生日，红香圃摆寿宴，姊妹丫鬟齐聚',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '红香圃寿宴（原著第62回“憨湘云醉眠芍药裀”前的寿宴）' },
    { day: 45, from: 8, to: 10, at: 'miaohui', room: '龙头寺庙集', act: 'fair', with: 'baoyu', cond: { stageIn: [20] }, src: '★', ref: ['GEV1501', 'GEV02101'],
      note: '游戏：第45天晴雯报“龙头寺今天晚上有庙会”（GEV1501），宝玉邀黛玉同去，hour=8 出发（GEV02101，之后 flag03=20）；龙头寺已搬进园中' },
    { day: 50, from: 7, to: 8, at: 'qiushuang', act: 'poetry_club', crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', host: 'tanchun', src: '☆',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '海棠诗社（3D 园事 haitang，原著第37回秋爽斋结社）' },
    { day: 58, from: 9, to: 9, at: 'tubi', act: 'moon', host: 'jiamu', src: '☆', crowd: '原著第75–76回中秋凸碧山庄阖家赏月',
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '中秋凸碧山庄赏月（原著第75–76回）' },
    { day: 58, from: 10, to: 11, at: 'aojing', act: 'linked_verse', host: 'xiangyun', src: '☆',
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '凹晶馆联诗（3D 园事 aojing，原著第76回“凹晶馆联诗悲寂寞”）' },
    { day: 74, from: 4, to: 7, at: 'luxue', act: 'snow_verse', host: 'liwan', src: '☆',
      crowd: '原著第49–50回芦雪庵即景联句，园中姊妹齐聚、丫鬟随侍',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '芦雪庵即景联句（原著第49–50回“琉璃世界白雪红梅”“芦雪庵争联即景诗”，3D 园事 luxue）' },
    { day: 74, from: 8, to: 9, at: 'ouxiang', act: 'lantern_riddle', host: 'xichun', src: '☆',
      crowd: '原著第50回贾母带众人到惜春处制灯谜',
      requires: { stageNotIn: [0, 1, 2, '30..39', 91, 92] }, note: '暖香坞雅制春灯谜（原著第50回；原著暖香坞是惜春住处，本作惜春按游戏住藕香榭，故在藕香榭）' },
    { day: 86, from: 9, to: 11, at: 'xingqin', act: 'lantern_feast', host: 'jiamu', src: '☆',
      crowd: '原著第53–54回荣国府元宵开夜宴，阖家团聚',
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '元宵夜宴（原著第53–54回，原在荣府大花厅，改到园中省亲别墅：贾母住处已搬进园，大观楼是园中最大的厅）' },
    { day: 90, from: 3, to: 11, at: 'xiaoxiang', room: '大厅', act: 'farewell', cond: { stageIn: [40] }, src: '★', ev: ['GEV0215'],
      requires: { stageNotIn: [0, 1, 2, 91, 92] }, note: '送考：原作 天数≥90 且 阶段=40' },
  ],
};
