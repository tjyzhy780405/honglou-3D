// 代演表（2026-12-18 用户批准方案 A，2026-12-19 落实）
// 袭人第77天省母（NEV-xiren-08），母亲病故，第78–85天在家奔丧、不在园中（xiren.js 阶段层 offstage）。
// 原游戏 GEV 一字不改，只在运行时（呈现层 / 触发时机）处理：
//   1) 代演：下列场次若落在第78–85天，原文里“袭人”的台词由麝月（sheyue）代说——只换说话人显示（名字、立绘、音色），台词不动。
//      依据：原著第51回袭人回家省母，麝月、晴雯在怡红院上夜，就寝服侍正是麝月。
//   2) 顺延：GEV1301–1304（袭人晨起四场私戏）若在第78–85天满足触发条件，则这一次跳过不演、不执行其中任何语句，flag21/flag33 不变；
//      第86天起条件仍成立，就寝后自然触发（内容一字不动）。
// “某天”指那几句台词实际说出的那一天（游戏 day 变量当时的值）；SLEEP 里袭人就寝前的几句在 INCDAY 之前，取就寝当天，
// 醒来后的普通叫起（“宝二爷，该起床啰！”）在 INCDAY 之后，取醒来那天（2026-12-19 fix3 明确：第77天夜就寝、第78天早上叫起的是麝月）；
// SICK 里袭人的台词在 INCDAY 之后，取醒来那天。
//   3) 补演（2026-12-19 fix3，用户授权按最佳判断落实原“第九节新发现2·方案B”）：被顺延过的场次，第86天起只要袭人 flag21 仍停在
//      顺延时那一步，就补演一次，不看 flag33（第78–85天这几夜可卿梦照常推进 flag33，原条件常已不再成立）。
//      时机：就寝醒来（SLEEP 里 INCDAY 之后）原文的晨起戏 GEV04121 / GEV1301–1304 / GEV1117 都没触发、本该是“宝二爷，该起床啰！”
//      那句普通叫起时，改演补演的那场，演完照原文一样 EXIT（与原文各晨起戏 CALL 后 EXIT 同）。内容一字不动，场内 flag21 照原文推进。
//      只补一次：补演过、或原文条件自己成立先演了（flag21 已前进），就不再补；flag21 被别处改走也不补。
//      依据：四场都是“晨起袭人服侍更衣”，前提（警幻/宝鉴之梦）只会随 flag33 增加而更成立，晚演不与 flag33 矛盾；
//      flag21 只在这四场与 GEV1304 选项里被写，补演不会跳步、不会重复。
// 另：运行时规则 RUNTIME_RULES（不涉代演，同放此处，都是“原文一字不动、只在运行时多一条判断”的规则）——见文件末尾。

export const STANDIN_RULES = [
  {
    id: 'xiren-sheyue-78-85',
    who: 'xiren', whoName: '袭人', by: 'sheyue', byName: '麝月',
    dayMin: 78, dayMax: 85,
    scenes: ['SLEEP', 'SICK', 'GEV0101', 'GEV0108', 'GEV04121', 'GEV05021', 'GEV0706', 'GEV1001'],
    defer: ['GEV1301', 'GEV1302', 'GEV1303', 'GEV1304'],
    resumeDay: 86,
    // 补演：flag21 在顺延时停在哪一步（取自 GAME_SCR SLEEP：1301 要 flag21=0；1302 要 1 或 2；1303 要 3；1304 要 4）
    makeup: { fromDay: 86, flag: 21, once: true, slot: 'SLEEP醒来、原文晨起戏都不触发时（替代普通叫起）',
      steps: { GEV1301: [0], GEV1302: [1, 2], GEV1303: [3], GEV1304: [4] } },
    src: '☆',
    note: '袭人第78–85天回家奔丧，原游戏里袭人的台词由麝月代说、袭人晨起四场私戏顺延到第86天后（原著第51回袭人回家省母、麝月上夜；第54回袭人母丧守孝）',
  },
  // 2026-12-19 fix4（用户授权按最佳判断）：鸳鸯失踪（GEV0706 置 flag13=90，此后原文再不让她露面，GEV0709 也按 ≥90 走“不在”分支），
  // 但 GEV1002 结尾“鸳鸯：元春姑娘，老夫人叫我来找妳过去呢！”“宝二爷！我告退了！”不看 flag13。
  // 处理同袭人：flag13=90 时这 2 句由贾母处另一个大丫鬟琥珀代说——只换说话人显示（名字、立绘、音色），台词不动。
  // 依据：原著琥珀是贾母屋里的大丫鬟，常被贾母差去传话叫人（第49回琥珀来传贾母的话“叫宝姑娘别管紧了琴姑娘”；第38回螃蟹宴随侍贾母）。
  // 已知残留（原文不改就改不了）：同场元春那句“好吧！鸳鸯我们走吧！”仍叫“鸳鸯”——元春的台词，不在代演之列；呈现层如需可在字幕处理，台词本身不动。
  {
    id: 'yuanyang-hupo-gone',
    who: 'yuanyang', whoName: '鸳鸯', by: 'hupo', byName: '琥珀',
    dayMin: 1, dayMax: 90,
    when: { stageOf: 'yuanyang', in: [90], flag: 13 },        // 鸳鸯阶段 flag13=90（失踪）时才代演；运行时传 getFlag，作息查询传阶段
    scenes: ['GEV1002'],
    defer: [],
    resumeDay: null,
    src: '☆',
    note: '鸳鸯失踪（flag13=90）后，GEV1002 里她来请元春的 2 句由琥珀代说（原著第49回琥珀替贾母传话叫人；第38回随侍贾母）',
  },
];

const norm = s => String(s || '').toUpperCase();

// 条件代演（fix4）：rule.when = { stageOf, in, flag } —— 运行时用 getFlag(flag)，作息查询用 getStage(stageOf)；两者都没给时这类规则不成立。
function whenOk(r, getFlag, getStage) {
  const w = r.when; if (!w) return true;
  let v;
  if (typeof getFlag === 'function' && w.flag != null) v = getFlag(w.flag);
  else if (typeof getStage === 'function' && w.stageOf) v = getStage(w.stageOf);
  else return false;
  return w.in.includes(v);
}
const inDays = (r, day) => day >= r.dayMin && day <= r.dayMax;

// 某场（原 GEV 过程名，如 'SLEEP'、'GEV0706'）在某天由谁代说：返回 { who, whoName, by, byName, rule } 或 null。
// getFlag(n)（可选）：游戏 flag 读取函数；条件代演（鸳鸯→琥珀，flag13=90）要它才成立。opts.getStage(id) 作息查询时代替 getFlag。
export function standinsFor(scene, day, getFlag, opts = {}) {
  const s = norm(scene); const out = [];
  for (const r of STANDIN_RULES) if (inDays(r, day) && r.scenes.includes(s) && whenOk(r, getFlag, opts.getStage)) {
    out.push({ who: r.who, whoName: r.whoName, by: r.by, byName: r.byName, rule: r.id, note: r.note, when: r.when ? { ...r.when } : null });
  }
  return out;
}
export function standinFor(scene, day, getFlag, opts = {}) {
  const a = standinsFor(scene, day, getFlag, opts);
  if (opts.who) return a.find(x => x.who === opts.who) || null;
  return a[0] || null;
}

// 某场在某天是否顺延（跳过不演、flag 不动）：返回 { who, resumeDay, rule } 或 null
export function isDeferred(scene, day) {
  const s = norm(scene);
  for (const r of STANDIN_RULES) if (inDays(r, day) && r.defer.includes(s)) {
    return { who: r.who, resumeDay: r.resumeDay, rule: r.id, note: r.note };
  }
  return null;
}

// whereIs 用：某人某天是“被代演者”还是“代演者”。getStage(id)：此刻阶段（条件代演要它；不给则条件规则不算）
export function standinInfoOf(id, day, getStage) {
  const res = {};
  for (const r of STANDIN_RULES) {
    if (!inDays(r, day) || !whenOk(r, null, getStage)) continue;
    const w = r.when ? { ...r.when } : null;
    if (id === r.who && !res.standin) res.standin = { by: r.by, byName: r.byName, scenes: [...r.scenes], deferred: [...r.defer], resumeDay: r.resumeDay, makeupFromDay: r.makeup?.fromDay ?? null, days: [r.dayMin, r.dayMax], when: w, rule: r.id };
    if (id === r.by && !res.standinFor) res.standinFor = { who: r.who, whoName: r.whoName, scenes: [...r.scenes], days: [r.dayMin, r.dayMax], when: w, rule: r.id };
  }
  return Object.keys(res).length ? res : null;
}

// ---------- 补演（2026-12-19 fix3） ----------
// 记录一次顺延：deferLog 是调用方保存的数组（存档里要带上），scene 被顺延时 flag21 的值为 flagVal。同一 (scene, flagVal) 只记一条。
export function recordDeferral(deferLog, scene, day, flagVal) {
  const s = norm(scene);
  const r = STANDIN_RULES.find(x => x.defer.includes(s)); if (!r) return deferLog;
  if (!deferLog.some(e => e.scene === s && e.flagVal === flagVal)) deferLog.push({ scene: s, day, flagVal, rule: r.id, done: false });
  return deferLog;
}
// 醒来那天 day、当前 flag 读取函数 getFlag(n)：有该补演的场次就返回 { scene, entry, rule }，否则 null。
// 调用方须在“原文晨起戏都没触发”时才问；演完把 entry.done 设为 true（markMadeUp）。
export function makeupDue(deferLog, day, getFlag) {
  for (const e of deferLog || []) {
    if (e.done) continue;
    const r = STANDIN_RULES.find(x => x.id === e.rule); const m = r?.makeup; if (!m || day < m.fromDay) continue;
    const cur = getFlag(m.flag);
    if (cur !== e.flagVal || !(m.steps[e.scene] || []).includes(cur)) { e.done = true; e.void = true; continue; }   // flag21 已前进（原文先演了）或被改走：不再补
    return { scene: e.scene, entry: e, rule: r.id, note: '补演：第78–85天顺延过，flag21 仍停在这一步，不看 flag33' };
  }
  return null;
}
export function markMadeUp(entry, day) { if (entry) { entry.done = true; entry.madeUpDay = day; } }

// ---------- 运行时规则（原文一字不动，只多一条判断） ----------
export const RUNTIME_RULES = [
  {
    id: 'tianxian-closed-98', area: 40, areaName: '天仙宝境', flag: 19, closedAlso: [98],
    msg: '天仙宝境是关闭著的。', say: ['宝玉', '这是元春姊姊的行宫，若元春姊姊不在，是不开放的。'],
    src: '★',
    note: '原文 BEFOREMOVE 只在 flag19≤1、=99、=12 时关天仙宝境；秦钟分支 GEV1008 置 flag19=98（晴雯报“元春皇妃今天一早就回去了”）却漏了 98，'
      + '之后戌–亥时进去 GEV10021 元春又露面。运行时把 98 也当关闭，提示语照抄原文关闭时那两句（2026-12-19 fix3）',
  },
];
// BEFOREMOVE 跑完、areaNo 仍是 area 时再问：返回 { closed: true, rule, msg, say } 或 null（调用方照原文把 areaNo 置 0）
export function extraAreaClosed(areaNo, getFlag) {
  for (const r of RUNTIME_RULES) if (r.area === areaNo && r.closedAlso.includes(getFlag(r.flag))) return { closed: true, rule: r.id, msg: r.msg, say: r.say, note: r.note };
  return null;
}
