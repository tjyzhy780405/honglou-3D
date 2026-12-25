// 大观园全员 90 天作息 · 总入口
// whereIs(name, { day, hour, weather, stage, favor }) → { place, room, action, layer, note, ... }
// 优先级：当天事件 > 剧情阶段 > 天气 > 季节 > 基础（丫鬟：自己的事件 > 例外 > 跟随主子）
// 季节（2026-12-18 定稿）：春 1–23、夏 24–45、秋 46–68、冬 69–90。
// 地点只有园中 22 处（没有“园外”）；不在任何场景的人 status='offstage'、visible=false，at 只是锚点。
// day 1–90；hour 0–11（子…亥）；weather 'clear' | 'rain'；
// stage = { daiyu: 10, 宝钗: 4, ... }（键可用 id、全名或简称；没给的人用其 defaultStage）
// favor = 数字（只对被查询的人）或 { daiyu: 50, ... }
// nev（2026-12-18 加，NEV 补写事件层，事件在 剧本/nev_*.js）：
//   省略或 'standard' → 标准路线：每条 NEV 视为在它最早可触发的时刻触发（nevStandardRoute() 可查），
//                        若调用者在 stage 里明确给了某人的阶段而不满足该 NEV 的 requires.stage，则这条不显示
//   false            → 只看作息，不叠加 NEV
//   ['NEV-x-01', …] / Set → 这些 NEV 已触发（时刻取标准路线的时刻）
//   { 'NEV-x-01': { day, hour }, … } → 这些 NEV 在给定时刻触发
//   NEV 触发的那个时辰，出场人物（cast，梦境事件除外）被放到事件地点（layer='nev'）；带 aftermath 的 NEV 触发次日起把指定人物设为不在场等。
// 代演（2026-12-19）：standinFor(scene, day) / isDeferred(scene, day)；whereIs 对袭人、麝月第78–85天加 standin / standinFor 字段；snapshot 另带 .standin。
// 元春（2026-12-19）：在园直到告别戏 GEV1008；没明确给元春阶段时按标准路线（GEV1008 第61天子时）算“已回去”，明确给了 GEV1008 前的阶段则仍在园。
// 卧病规则（2026-12-18 统一）：当事人卧病时，在她自己住处的事件照常触发，其他地点不触发。
// 结局向（2026-12-20）：NEV 可写 requires.ending（见 剧本/ending_rule.js，照原 CHECKHIGH 只读求值“此刻若结算会是哪个结局”）；
//   这类 NEV 按预测结局互斥，不进标准路线（nevStandardExcluded 记“结局向”），各自单独排一个时刻（nevEndingSlots），
//   whereIs 的 nev 参数显式点名时按那个时刻显示。运行时判断用 nevEndingOk(ev, get)（get 读游戏变量 flagNN/skillN）。
// 回响（2026-12-20）：NEV 可写 echo: [{ ifNev | ifFlag, after, lines }]——前面演过某 NEV / 写过某命名 flag 时在第 after 句后插入回响台词；
//   nevLines(ev, { nev, flags }) 返回拼好的对白（nev 为已演 NEV 的 id 集合/数组/对象，flags 为命名 flag 表）。

import { PLACE_IDS, PLACE_CN, SPOTS_IDS, GAME_PLACE_MAP, HOME_OF, PLACE_XZ, SPOTS_3D, NEW_PLACES, GIRL_HOMES } from './places.js';
import { xifeng } from './xifeng.js';
import { daiyu } from './daiyu.js';
import { miaoyu } from './miaoyu.js';
import { baochai } from './baochai.js';
import { yingchun } from './yingchun.js';
import { liwan } from './liwan.js';
import { yuanyang } from './yuanyang.js';
import { xiangyun } from './xiangyun.js';
import { youerjie } from './youerjie.js';
import { yuanchun, GEV1008_STD } from './yuanchun.js';
import { xiren } from './xiren.js';
import { qingwen } from './qingwen.js';
import { qinkeqing } from './qinkeqing.js';
import { MAIDS } from './maids.js';
import { OTHERS } from './others.js';
import { NEV_ALL, NEV_FILES } from './nev.js';
import { evalEnding, matchEnding, endingKey, endingSpecErrors, endingSpecPossible, GIRL_RULES, GIRL_OF_F31, F31_OF_GIRL, GIRL_CN, ENDING_KINDS, KIND_CN } from '../剧本/ending_rule.js';
import { STANDIN_RULES, standinFor, standinsFor, isDeferred, standinInfoOf, recordDeferral, makeupDue, markMadeUp, RUNTIME_RULES, extraAreaClosed } from './standin.js';

export { PLACE_IDS, PLACE_CN, SPOTS_IDS, GAME_PLACE_MAP, HOME_OF, PLACE_XZ, SPOTS_3D, NEW_PLACES, GIRL_HOMES };
// 代演（2026-12-19，见 standin.js）：袭人第78–85天离园，原 GEV 里她的台词由麝月代说；GEV1301–1304 这几天顺延到第86天后
export { STANDIN_RULES, standinFor, isDeferred, standinInfoOf, GEV1008_STD };
// 2026-12-19 fix4：条件代演（鸳鸯失踪 flag13=90 时 GEV1002 里她的台词由琥珀代说）——standinFor(scene, day, getFlag) 第三参传 flag 读取函数；
// standinsFor 返回全部命中的代演（一场里可能不止一人被代）。whereIs 按 stage 判断条件代演（stage 里鸳鸯=90 时鸳鸯带 standin、琥珀带 standinFor）。
export { standinsFor };
// 2026-12-19 fix3：顺延场次第86天起补演（recordDeferral / makeupDue / markMadeUp）；运行时规则（RUNTIME_RULES / extraAreaClosed：flag19=98 天仙宝境关闭）
export { recordDeferral, makeupDue, markMadeUp, RUNTIME_RULES, extraAreaClosed };
// 2026-12-20 结局判定（只读复刻 CHECKHIGH）
export { evalEnding, matchEnding, endingKey, endingSpecErrors, endingSpecPossible, GIRL_RULES, GIRL_OF_F31, F31_OF_GIRL, GIRL_CN, ENDING_KINDS, KIND_CN };

// 13 位有剧情线的女角（顺序即查看器默认顺序）
export const HEROINES = [xifeng, daiyu, miaoyu, baochai, yingchun, liwan, yuanyang, xiangyun, youerjie, yuanchun, xiren, qingwen, qinkeqing];
export const ALL = [...HEROINES, ...MAIDS, ...OTHERS];
export const PEOPLE = Object.fromEntries(ALL.map(p => [p.id, p]));

const NAME_INDEX = {};
for (const p of ALL) for (const k of [p.id, p.name, p.short]) if (k) NAME_INDEX[k] = p.id;
NAME_INDEX['凤姐'] = 'xifeng'; NAME_INDEX['熙凤'] = 'xifeng'; NAME_INDEX['可卿'] = 'qinkeqing';
export function idOf(name) { return NAME_INDEX[name] || null; }

export const HOURS_CN = '子丑寅卯辰巳午未申酉戌亥'.split('');
export const ACT_CN = {
  sleep: '睡', read: '读书', tea: '喝茶', poem: '吟诗', rest: '歇息', gaze: '临水', burial: '葬花', write: '题诗', indoor: '雨天在屋',
  travel: '在途', stay: '暂住', sick: '卧病', nap: '小睡', wait: '等候', visit: '串门', weep: '低泣', sulk: '赌气', mourn: '祭奠',
  read_xixiang: '共读西厢', poetry_club: '诗社', moon: '赏月', linked_verse: '联诗', farewell: '送行', dress: '梳妆', manage: '理家',
  receive: '待客', serve: '伺候', account: '算账', seek: '找人', meet: '相会', away: '外出', night_visit: '夜访', stand: '站着',
  scheme: '密谋', watch: '守候', confront: '对质', confined: '闭门', pray: '诵经', zen: '参禅', listen_verse: '听诗', needlework: '针线',
  chat: '闲话', music: '弹琴', butterfly: '扑蝶', reed_view: '赏芦', chess: '下棋', sigh: '叹气', rescued: '获救', captive: '被困',
  married: '出嫁', spin: '纺绩', teach: '教书', sew: '做针线', escort: '送学', harassed: '受欺', seek_help: '求助', missing: '失踪',
  bring_news: '报信', sword: '练剑', drink: '饮酒', night_walk: '夜游', drunk_nap: '醉眠', held: '被看守', plead: '诉苦', embroider: '刺绣',
  gone: '远走', deceased: '已故', social: '应酬', talk: '谈天', inspect: '查看', return_home: '回府', night_watch: '上夜',
  wake_master: '叫起', make_bed: '铺床', witness: '在场', tidy: '收拾', play: '顽笑', tear_fan: '撕扇', good_news: '报喜',
  apparition: '显形', block: '拦门', guard: '挡驾', keep_house: '看家', weave: '打络子', off_duty: '歇班', report: '报信', follow: '跟随',
  paint: '作画', read_poems: '读诗', learn_poetry: '学诗', chant: '念佛', patrol: '巡园', office: '公务', quiz: '考问', study: '读书',
  stroll: '闲步', drink_tea: '喝茶', harass: '纠缠', hold: '扣人', offstage: '不在场', alchemy: '炼丹', riddle: '出谜', fallback: '（无规则）',
  warm: '围炉', plum: '赏梅', snow_verse: '雪中联句', lantern_riddle: '猜灯谜', lantern_feast: '元宵夜宴', mend_fur: '补裘', fair: '逛庙会',
  snow_play: '踏雪', beg_plum: '乞红梅', birthday: '寿宴', farewell_flowers: '饯花', search: '抄检', comfort: '探伤', exam: '应试', pending: '待引见',
};

// 阻挡状态：不在场 offstage、卧病 sick、未入园待引见 pending —— 这时园内当天事件一律不触发
export const BLOCKING = new Set(['offstage', 'sick', 'pending']);

export const SEASONS = { spring: [1, 23], summer: [24, 45], autumn: [46, 68], winter: [69, 90] };
export const SEASON_CN = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
export function seasonOf(day) { return day <= 23 ? 'spring' : day <= 45 ? 'summer' : day <= 68 ? 'autumn' : 'winter'; }

// 结局：游戏 ENDGAME 在第90天夜里，“隔日清晨”（第91天巳时，hour=5）宝玉赴考 —— 在 90 天范围之外，单独给出
export const ENDING = { day: 91, hour: 5, place: 'kaochang', who: ['baoyu'], src: '★', ref: ['GEV0215', 'GEV0414'], note: '游戏 ENDGAME：第90天夜里“明天即将赴考”，隔日清晨（hour=5 巳时）出门应试；考场设在园中试院' };

// ---------- 小工具 ----------
export function inList(v, list) {
  if (v === undefined || v === null) return false;
  for (const it of list) {
    if (typeof it === 'number' && it === v) return true;
    if (typeof it === 'string') {
      const m = it.match(/^(\d+)\.\.(\d+)$/);
      if (m && v >= +m[1] && v <= +m[2]) return true;
      if (/^\d+$/.test(it) && +it === v) return true;
    }
  }
  return false;
}

export function parseWhen(w) {
  const s = String(w).replace(/\s+/g, '');
  let m;
  if ((m = s.match(/^s=(\d+)$/))) return v => v === +m[1];
  if ((m = s.match(/^sin(\d+)\.\.(\d+)$/))) return v => v >= +m[1] && v <= +m[2];
  if ((m = s.match(/^sin\[([\d,]+)\]$/))) { const set = m[1].split(',').map(Number); return v => set.includes(v); }
  if ((m = s.match(/^s>=(\d+)$/))) return v => v >= +m[1];
  if ((m = s.match(/^s<=(\d+)$/))) return v => v <= +m[1];
  throw new Error('无法解析的阶段条件 when=' + w);
}

function dayMatch(ev, day) {
  if (ev.day !== undefined) return ev.day === day;
  if (ev.days !== undefined) return Array.isArray(ev.days) ? inList(day, ev.days) : inList(day, [ev.days]);
  return false;
}

export function stageOf(ctx, id) {
  const p = PEOPLE[id];
  const st = ctx.stage || {};
  let v = st[id];
  if (v === undefined && p) v = st[p.name] ?? st[p.short];
  if (v === undefined) v = p?.defaultStage ?? 0;
  return v;
}
export function favorOf(ctx, id) {
  const f = ctx.favor;
  if (typeof f === 'number') return id === ctx._self ? f : 0;
  if (!f) return 0;
  const p = PEOPLE[id];
  return f[id] ?? (p && (f[p.name] ?? f[p.short])) ?? 0;
}

function pairs(x) { return Array.isArray(x[0]) ? x : [x]; }

export function condOk(c, ctx, selfId, extra = {}) {
  if (!c) return true;
  const { day, hour } = ctx;
  if (c.dayMin != null && day < c.dayMin) return false;
  if (c.dayMax != null && day > c.dayMax) return false;
  if (c.days && !inList(day, c.days)) return false;
  // fromDayHour：从第 d 天第 h 时辰起成立（2026-12-19 加，元春“已回去”以 GEV1008 标准时刻为界）
  if (c.fromDayHour && (day < c.fromDayHour[0] || (day === c.fromDayHour[0] && hour < c.fromDayHour[1]))) return false;
  // unlessStageIn：调用者明确给了本人阶段且落在这些值里时不成立（例：明确给元春 GEV1008 前的阶段＝告别戏还没演，她仍在园）。
  // 阶段对象可带不可枚举标记 _defaults（true＝全是默认值；或 id 数组＝这些人取的是默认值），校验脚本用它表示“没明确给”。
  if (c.unlessStageIn && ctx.stage) {
    const d = ctx.stage._defaults; const isDef = d === true || (Array.isArray(d) && d.includes(selfId));
    const v = isDef ? undefined : explicitStage(ctx.stage, selfId);
    if (v !== undefined && inList(v, c.unlessStageIn)) return false;
  }
  if (c.dayMod) for (const [m, r] of pairs(c.dayMod)) if (day % m !== r) return false;
  if (c.notDayMod) for (const [m, r] of pairs(c.notDayMod)) if (day % m === r) return false;
  if (c.dayHourMod && day % c.dayHourMod !== hour % c.dayHourMod) return false;
  if (c.everyNDays && day % c.everyNDays !== 0) return false;
  if (c.weather && (ctx.weather || 'clear') !== c.weather) return false;
  if (c.season && seasonOf(day) !== c.season) return false;
  if (c.favorMin != null && favorOf(ctx, selfId) < c.favorMin) return false;
  if (c.favorOf && favorOf(ctx, idOf(c.favorOf.who)) < c.favorOf.min) return false;
  const my = stageOf(ctx, selfId);
  if (c.stageIn && !inList(my, c.stageIn)) return false;
  if (c.stageNotIn && inList(my, c.stageNotIn)) return false;
  if (c.stageOf) for (const so of [].concat(c.stageOf)) {
    const v = stageOf(ctx, idOf(so.who));
    if (so.in && !inList(v, so.in)) return false;
    if (so.not && inList(v, so.not)) return false;
  }
  if (c.masterAct && !(extra.masterAct && c.masterAct.includes(extra.masterAct))) return false;
  return true;
}

function hits(slot, hour) { return hour >= slot.from && hour <= slot.to; }

function slotPlace(slot, ctx, p) {
  if (slot.atCycle) {
    const per = slot.cyclePeriod || 1;
    const item = slot.atCycle[Math.floor(ctx.day / per) % slot.atCycle.length];
    return { at: item.at, host: item.host };
  }
  return { at: slot.at === 'home' ? p.home : slot.at, host: slot.host };
}

// 阶段层：返回匹配的阶段条目
export function stageEntry(p, ctx) {
  const v = stageOf(ctx, p.id);
  for (const e of p.stage || []) {
    if (parseWhen(e.when)(v) && condOk(e.cond, ctx, p.id)) return e;
  }
  return null;
}

// 此刻的阻挡状态（未入园/卧病/失踪/外出）：来自阶段条目或命中的阶段槽
export function blockStatus(p, ctx) {
  const e = stageEntry(p, ctx);
  if (!e) return null;
  for (const s of e.override || []) {
    if (hits(s, ctx.hour) && condOk(s.cond, ctx, p.id)) return s.status !== undefined ? s.status : (e.status || null);
  }
  return e.status || null;
}

function mk(p, slot, place, host, layer, notes, extra = {}) {
  return {
    id: p.id, name: p.name,
    place,
    room: slot.room || PLACE_CN[place] || '',
    action: slot.act || 'stand',
    layer,
    note: [slot.note, ...notes].filter(Boolean).join('；'),
    src: slot.src || '',
    ev: slot.ev || [], ref: slot.ref || [],
    host: host || null,
    with: slot.with || null,
    crowd: slot.crowd || null,
    nightOk: slot.nightOk || null,
    status: extra.status ?? null,
    ...extra,
  };
}

// 试一组槽（同层第一个命中的生效；带 host 的槽要主人确实在场，否则跳过）
function trySlots(p, slots, ctx, layer, depth, notes, extra = {}) {
  for (const slot of slots || []) {
    if (!hits(slot, ctx.hour) || !condOk(slot.cond, ctx, p.id, extra)) continue;
    const { at, host } = slotPlace(slot, ctx, p);
    if (host && depth < 3) {
      const h = resolve(PEOPLE[host], ctx, depth + 1);
      if (!h || h.place !== at || h.status === 'offstage') {
        notes.push(`${PLACE_CN[at]}主人${PEOPLE[host]?.short || host}不在（${h?.status === 'offstage' ? '不在场' : '在' + (PLACE_CN[h?.place] || '?')}），改去别处`);
        if (slot.alt) {
          const a = slot.alt;
          return mk(p, { ...slot, ...a, src: a.src || '☆', ev: [], ref: slot.ev || slot.ref || [] }, a.at === 'home' ? p.home : a.at, null, layer, notes, { status: slot.status ?? null, altUsed: true });
        }
        continue;
      }
    }
    return mk(p, slot, at, host, layer, notes, { status: slot.status ?? null, hostChecked: !!host });
  }
  return null;
}

function resolve(p, ctx0, depth = 0) {
  if (!p) return null;
  const ctx = { ...ctx0, weather: ctx0.weather || 'clear', _self: ctx0._self };
  const notes = [];
  const status = blockStatus(p, ctx);

  // ① 当天事件
  for (const ev of p.events || []) {
    if (!dayMatch(ev, ctx.day) || !hits(ev, ctx.hour)) continue;
    if (!condOk(ev.cond, ctx, p.id) || !condOk(ev.requires, ctx, p.id)) continue;
    if (BLOCKING.has(status) && !ev.allowBlocked && !(status === 'sick' && (ev.at === 'home' || ev.at === p.home))) { notes.push(`事件因${status}不触发`); continue; }
    const r = trySlots(p, [ev], ctx, 'event', depth, notes);
    // 2026-12-19 fix3：allowBlocked 的事件（原文就让她这时出来，如卧病的黛玉第20天来蓉珍丛祭可卿 GEV11011）照演，
    // 结果标 allowBlocked:true，卧病时 status 仍为 'sick'（查看器可显示“抱病”）；校验脚本据此放行
    if (r && BLOCKING.has(status) && ev.allowBlocked) { r.allowBlocked = true; if (status === 'sick' && r.status == null) r.status = 'sick'; }
    if (r) return r;
  }
  // ② 剧情阶段
  const e = stageEntry(p, ctx);
  if (e) {
    const r = trySlots(p, e.override, ctx, 'stage', depth, notes);
    if (r) { if (r.status == null && e.status) r.status = e.status; if (e.rule) r.note = [r.note, e.rule].filter(Boolean).join('；'); return r; }
    if (e.rule) notes.push(e.rule);
  }
  // ②' 跟随（丫鬟）
  if (p.follow) {
    const m = resolve(PEOPLE[p.follow], ctx, depth + 1);
    const r = trySlots(p, p.except, ctx, 'follow-except', depth, notes, { masterAct: m?.action });
    if (r) return r;
    if (m) return { id: p.id, name: p.name, place: m.place, room: m.room, action: 'follow', layer: 'follow',
      note: m.status === 'offstage' ? `跟随${PEOPLE[p.follow].short}（不在场）` : m.status === 'sick' ? `跟随${PEOPLE[p.follow].short}（主子卧病，在旁伺候）` : `跟随${PEOPLE[p.follow].short}（${ACT_CN[m.action] || m.action}）`, src: '☆', ev: [], ref: [], host: null, with: p.follow,
      status: m.status === 'sick' ? null : (m.status ?? null) };  // 2026-12-18：主子卧病时丫鬟在旁伺候，自己不算卧病
  }
  // ③ 天气
  const w = trySlots(p, p.weather?.[ctx.weather], ctx, 'weather', depth, notes);
  if (w) return w;
  // ④ 季节
  const s = trySlots(p, p.season?.[seasonOf(ctx.day)], ctx, 'season', depth, notes);
  if (s) return s;
  // ⑤ 基础
  const b = trySlots(p, p.base, ctx, 'base', depth, notes);
  if (b) return b;
  // 兜底（校验时算错误）
  return { id: p.id, name: p.name, place: p.home, room: '', action: 'fallback', layer: 'fallback', note: '无规则覆盖：' + notes.join('；'), src: '', ev: [], ref: [], host: null, with: null, status: null };
}

export function whereIs(name, { day, hour, weather = 'clear', stage = {}, favor = {}, nev = 'standard' } = {}) {
  const id = idOf(name);
  if (!id) throw new Error('查无此人：' + name);
  if (!(day >= 1 && day <= 90)) throw new Error('day 须为 1–90');
  if (!(hour >= 0 && hour <= 11)) throw new Error('hour 须为 0–11');
  if (nev !== false) {
    const n = nevLayer(id, { day, hour, weather, stage, favor }, nev);
    if (n) { n.season = seasonOf(day); return withStandin(n, id, day, { day, hour, stage }); }
  }
  const r = resolve(PEOPLE[id], { day, hour, weather, stage, favor, _self: id });
  r.visible = r.status !== 'offstage';
  r.season = seasonOf(day);
  return withStandin(r, id, day, { day, hour, stage });
}
// 代演字段：被代演者（袭人第78–85天）加 r.standin = { by, byName, scenes, deferred, resumeDay, days, rule }；
// 代演者（麝月第78–85天）加 r.standinFor = { who, whoName, scenes, days, rule }。其余情况不加。
// fix4：条件代演（rule.when）按 ctx.stage 判断——鸳鸯阶段 90 时，鸳鸯加 standin（by 琥珀）、琥珀加 standinFor（who 鸳鸯），字段多一个 when。
function withStandin(r, id, day, ctx) { const x = standinInfoOf(id, day, who => stageOf(ctx || { stage: {} }, who)); return x ? Object.assign(r, x) : r; }

// ================= NEV 事件层（2026-12-18） =================
export { NEV_ALL, NEV_FILES };
export const NEV_BY_ID = Object.fromEntries(NEV_ALL.map(e => [e.id, e]));
const HZ = '子丑寅卯辰巳午未申酉戌亥';

// NEV 的日子（含 when.dayMod / when.cond，如“上学日”）
export function nevDays(ev) {
  const w = ev.when || {}; const out = [];
  for (let d = w.dayMin; d <= w.dayMax; d++) {
    if (w.dayMod && d % w.dayMod[0] !== w.dayMod[1]) continue;
    if (w.cond && !condOk(w.cond, { day: d, hour: (w.hours || [0])[0], weather: w.weather || 'clear', stage: {} }, ev.owner)) continue;
    out.push(d);
  }
  return out;
}
// 阶段条件：requires.stage（每人取值列表）、requires.stageNot、requires.anyOf（任一组满足）
function stageGroupOk(q, getStage) {
  for (const [who, vals] of Object.entries(q.stage || {})) { const v = getStage(who); if (v !== undefined && !vals.includes(v)) return false; }
  for (const [who, vals] of Object.entries(q.stageNot || {})) { const v = getStage(who); if (v !== undefined && vals.includes(v)) return false; }
  return true;
}
export function nevStageOk(ev, getStage) {
  const r = ev.requires || {};
  if (!stageGroupOk(r, getStage)) return false;
  if (r.anyOf && r.anyOf.length && !r.anyOf.some(q => stageGroupOk(q, getStage))) return false;
  return true;
}
// 标准路线假定的阶段：requires.stage 每人取第一个允许值；anyOf 取第一组
export function nevAssumedStage(ev) {
  const r = ev.requires || {}; const st = {};
  const take = q => { for (const [who, vals] of Object.entries(q.stage || {})) if (st[who] === undefined && vals.length) st[who] = vals[0]; };
  take(r); if (r.anyOf && r.anyOf.length) take(r.anyOf[0]);
  return st;
}
// 某人此刻能否出场参加 NEV（只看作息，不叠加 NEV）：不在场/待引见不行；卧病只能在自己住处；正在别处的当天园事里也不行
export function nevCastOk(id, ev, ctx) {
  const p = PEOPLE[id];
  const r = whereIs(id, { ...ctx, nev: false });
  if (ctx._after && ctx._after[id] != null && ctx.day > ctx._after[id].day) return { ok: false, why: 'aftermath', r };
  if (r.status === 'offstage' || r.status === 'pending') return { ok: false, why: r.status, r };
  if (r.status === 'sick' && ev.at !== p.home) return { ok: false, why: 'sick', r };
  if (r.layer === 'event' && r.place !== ev.at && !ev.withGardenEvent) return { ok: false, why: 'event', r };
  return { ok: true, r };
}
// requires.status：要求某人此刻处于某状态（如探春理家要求凤姐卧病）
export function nevStatusOk(ev, ctx) {
  for (const [who, want] of Object.entries(ev.requires?.status || {})) {
    const r = whereIs(who, { ...ctx, nev: false });
    if ((r.status || 'normal') !== want) return false;
  }
  return true;
}
function topoOrder(list) {
  const by = Object.fromEntries(list.map(e => [e.id, e])); const out = []; const seen = new Set();
  const visit = e => { if (seen.has(e.id)) return; seen.add(e.id); for (const a of e.requires?.after || []) if (by[a]) visit(by[a]); out.push(e); };
  [...list].sort((a, b) => a.when.dayMin - b.when.dayMin || a.when.dayMax - b.when.dayMax || (b.owner === 'cross') - (a.owner === 'cross')).forEach(visit);   // 同窗口时交叉戏（人多的那版）在前
  return out;
}
let _std = null; const _stdExcluded = {};
// 命名 flag 条件：false = 还没写过；true = 写过；数值 = 相等
export function nevFlagsOk(ev, flags) {
  for (const [k, v] of Object.entries(ev.requires?.flags || {})) {
    const cur = flags[k];
    if (v === false) { if (cur !== undefined && cur !== false) return false; }
    else if (v === true) { if (cur === undefined || cur === false) return false; }
    else if (cur !== v) return false;
  }
  return true;
}
// 被同场另一版挤掉的 NEV（标准路线上不演）：{ id: '挤掉它的 NEV' }
export function nevStandardExcluded() { nevStandardRoute(); return _stdExcluded; }
// 标准路线：按前置顺序，每条 NEV 取最早可触发时刻（宝玉同一时辰只赶一场，梦境/过场除外；同一人同一时辰只在一处；出场者须在场；
// 命名 flag 按顺序累积（选项取第一个），requires.flags 不满足的——多是同一场戏的另一版——记入 nevStandardExcluded()）
export function nevStandardRoute() {
  if (_std) return _std;
  const std = {}; const busyPlayer = new Set(); const busy = new Set(); const after = {}; const flags = {}; const setBy = {};
  for (const ev of topoOrder(NEV_ALL)) {
    std[ev.id] = null;
    if (ev.requires?.ending) { _stdExcluded[ev.id] = '结局向（requires.ending，按预测结局互斥）'; _endingPending.push(ev); continue; }
    const preds = (ev.requires?.after || []).map(a => std[a]);
    if (preds.some(x => x === null)) continue;
    if (!nevFlagsOk(ev, flags)) {
      const k = Object.keys(ev.requires?.flags || {}).find(k => !nevFlagsOk({ requires: { flags: { [k]: ev.requires.flags[k] } } }, flags));
      _stdExcluded[ev.id] = setBy[k] || '(flag ' + k + ')';
      continue;
    }
    const t0 = preds.reduce((m, x) => Math.max(m, x.day * 12 + x.hour), -1);
    const stage = nevAssumedStage(ev);
    const usesPlayer = ev.baoyuPresent !== false;
    daysL: for (const d of nevDays(ev)) hoursL: for (const h of [...ev.when.hours].sort((a, b) => a - b)) {
      if (d * 12 + h <= t0) continue;
      if (usesPlayer && busyPlayer.has(d * 12 + h)) continue;
      const ctx = { day: d, hour: h, weather: ev.when.weather || 'clear', stage, _after: after };
      if (!nevStatusOk(ev, ctx)) continue;
      for (const c of ev.cast) {
        if (busy.has(`${c}|${d}|${h}`)) continue hoursL;
        if (ev.dream && ev.offstageOk) continue;
        if (!nevCastOk(c, ev, ctx).ok) continue hoursL;
      }
      std[ev.id] = { day: d, hour: h };
      for (const [k, v] of Object.entries({ ...(ev.sets || {}), ...(ev.choice?.options?.[0]?.sets || {}) })) { flags[k] = v; setBy[k] ||= ev.id; }
      if (usesPlayer) busyPlayer.add(d * 12 + h);
      for (const c of ev.cast) busy.add(`${c}|${d}|${h}`);
      for (const a of ev.aftermath || []) after[a.who] = { day: d, ev: ev.id, ...a };
      break daysL;
    }
  }
  // 结局向 NEV：各自单独排（不占宝玉/出场者的时段，彼此不互相挤——它们按预测结局本就只演其中几条），其余规则同上
  for (const ev of _endingPending) {
    _stdEnding[ev.id] = null;
    const preds = (ev.requires?.after || []).map(a => std[a] || _stdEnding[a]);
    if (preds.some(x => !x)) continue;
    const t0 = preds.reduce((m, x) => Math.max(m, x.day * 12 + x.hour), -1);
    const stage = nevAssumedStage(ev);
    const usesPlayer = ev.baoyuPresent !== false;
    daysE: for (const d of nevDays(ev)) hoursE: for (const h of [...ev.when.hours].sort((a, b) => a - b)) {
      if (d * 12 + h <= t0) continue;
      if (usesPlayer && busyPlayer.has(d * 12 + h)) continue;
      const ctx = { day: d, hour: h, weather: ev.when.weather || 'clear', stage, _after: after };
      if (!nevStatusOk(ev, ctx)) continue;
      for (const c of ev.cast) {
        if (busy.has(`${c}|${d}|${h}`)) continue hoursE;
        if (ev.dream && ev.offstageOk) continue;
        if (!nevCastOk(c, ev, ctx).ok) continue hoursE;
      }
      _stdEnding[ev.id] = { day: d, hour: h };
      break daysE;
    }
  }
  _std = std;
  return std;
}
const _endingPending = []; const _stdEnding = {};
// 结局向 NEV 各自的时刻（不在标准路线上；whereIs 的 nev 参数显式点名时用这个时刻）
export function nevEndingSlots() { nevStandardRoute(); return _stdEnding; }
// 运行时：结局向 NEV 此刻是否成立（get 读游戏变量；没有 requires.ending 的 NEV 恒为 true）
export function nevEndingOk(ev, get) { const sp = ev.requires?.ending; return !sp || matchEnding(sp, evalEnding(get)); }
// 回响台词：按已演 NEV / 已写命名 flag 拼对白（echo 每条 { ifNev: id|[ids]（任一演过）, ifFlag: {nf: 值}（同 requires.flags 语义）, after: 第几句后插（默认末尾）, lines }）
export function nevEchoActive(ev, { nev = [], flags = {} } = {}) {
  const fired = nev instanceof Set ? nev : nev instanceof Map ? new Set(nev.keys()) : Array.isArray(nev) ? new Set(nev) : new Set(Object.keys(nev || {}));
  return (ev.echo || []).map((e, i) => {
    let ok = true;
    if (e.ifNev) ok = ok && [].concat(e.ifNev).some(id => fired.has(id));
    if (e.ifFlag) ok = ok && nevFlagsOk({ requires: { flags: e.ifFlag } }, flags);
    return ok ? i : -1;
  }).filter(i => i >= 0);
}
export function nevLines(ev, state = {}, season) {
  const base = (season && ev.linesBySeason?.[season]) || ev.lines || [];
  const act = nevEchoActive(ev, state).map(i => ev.echo[i]);
  if (!act.length) return base.slice();
  const out = []; const at = e => (e.after == null || e.after > base.length ? base.length : e.after);
  for (let k = 0; k <= base.length; k++) {
    if (k > 0) out.push(base[k - 1]);
    for (const e of act) if (at(e) === k) out.push(...e.lines);
  }
  return out;
}
// 把调用者给的 nev 选项化成 { id: {day,hour} }；standard 返回 null（表示按标准路线并检查阶段）
function firedMap(nev) {
  if (nev === 'standard' || nev === undefined || nev === true) return null;
  const std = nevStandardRoute(); const out = {};
  if (Array.isArray(nev) || nev instanceof Set) { for (const id of nev) { const t = std[id] || _stdEnding[id]; if (t) out[id] = t; } return out; }
  if (typeof nev === 'object') { for (const [id, t] of Object.entries(nev)) { const tt = (t && t.day) ? t : (std[id] || _stdEnding[id]); if (tt) out[id] = { day: tt.day, hour: tt.hour ?? tt.h }; } return out; }
  return {};
}
// 某时刻正在发生的 NEV
export function nevAt({ day, hour, weather = 'clear', stage = {}, favor = {}, nev = 'standard' } = {}) {
  const fm = firedMap(nev); const std = nevStandardRoute(); const out = [];
  for (const ev of NEV_ALL) {
    const t = fm ? fm[ev.id] : std[ev.id];
    if (!t || t.day !== day || t.hour !== hour) continue;
    if (!fm && !nevStageOk(ev, who => explicitStage(stage, who))) continue;
    out.push(ev);
  }
  return out;
}
function explicitStage(stage, who) {
  const p = PEOPLE[who]; if (!stage) return undefined;
  return stage[who] ?? (p ? (stage[p.name] ?? stage[p.short]) : undefined);
}
function nevLayer(id, ctx, nev) {
  const fm = firedMap(nev); const std = nevStandardRoute();
  const p = PEOPLE[id];
  // aftermath：触发次日起
  for (const ev of NEV_ALL) {
    if (!ev.aftermath) continue;
    const t = fm ? fm[ev.id] : std[ev.id];
    if (!t || ctx.day <= t.day) continue;
    if (!fm && !nevStageOk(ev, who => explicitStage(ctx.stage, who))) continue;
    for (const a of ev.aftermath) if (a.who === id) {
      return { id, name: p.name, place: a.at || p.home, room: a.room || '（不在场）', action: a.status === 'offstage' ? 'offstage' : (a.act || 'stand'), layer: 'nev-after',
        note: `${a.note || ''}（${ev.id}「${ev.title}」第${t.day}天后）`, src: 'NEV', ev: [ev.id], ref: [], host: null, with: null, crowd: null, nightOk: null,
        status: a.status || null, visible: a.status !== 'offstage', nev: ev.id };
    }
  }
  for (const ev of NEV_ALL) {
    if (!ev.cast.includes(id)) continue;
    if (ev.dream && ev.offstageOk) continue;
    const t = fm ? fm[ev.id] : std[ev.id];
    if (!t || t.day !== ctx.day || t.hour !== ctx.hour) continue;
    if (!fm) {
      if (!nevStageOk(ev, who => explicitStage(ctx.stage, who))) continue;
      const st = { ...nevAssumedStage(ev), ...(ctx.stage || {}) };
      if (!ev.cast.every(c => nevCastOk(c, ev, { ...ctx, stage: st }).ok)) continue;
      if (!nevStatusOk(ev, { ...ctx, stage: st })) continue;
    }
    return { id, name: p.name, place: ev.at, room: ev.room || PLACE_CN[ev.at], action: 'nev', layer: 'nev',
      note: `${ev.title}（${ev.ref}；${ev.id}）`, src: 'NEV', ev: [ev.id], ref: [], host: null, with: null, crowd: ev.crowd || null,
      nightOk: ev.baoyuPresent === false ? (ev.cutscene || null) : null, status: null, visible: true, nev: ev.id };
  }
  return null;
}

// 某人某天 12 个时辰
export function dayPlan(name, ctx) {
  return HOURS_CN.map((_, hour) => whereIs(name, { ...ctx, hour }));
}

// 某时刻全员位置（ctx.nev 同 whereIs；返回数组另带 .nev = 此刻正在发生的 NEV 列表）
export function snapshot(ctx) {
  const out = ALL.map(p => whereIs(p.id, { ...ctx }));
  out.nev = nevAt(ctx).map(e => ({ id: e.id, title: e.title, at: e.at, room: e.room, cast: e.cast, ref: e.ref }));
  // 2026-12-19：当天生效的代演规则（袭人第78–85天由麝月代说、GEV1301–1304 顺延）
  // fix4：条件代演（when）只在条件成立时列出（按 ctx.stage）
  out.standin = STANDIN_RULES.filter(r => ctx.day >= r.dayMin && ctx.day <= r.dayMax && (!r.when || r.when.in.includes(stageOf(ctx, r.when.stageOf))))
    .map(r => ({ rule: r.id, when: r.when ? { ...r.when } : null, who: r.who, whoName: r.whoName, by: r.by, byName: r.byName, scenes: [...r.scenes], deferred: [...r.defer], resumeDay: r.resumeDay, makeup: r.makeup ? { fromDay: r.makeup.fromDay, flag: r.makeup.flag, steps: JSON.parse(JSON.stringify(r.makeup.steps)) } : null }));
  return out;
}

// 给查看器：角色列表与阶段选项
export function roster() {
  return ALL.map(p => ({
    id: p.id, name: p.name, short: p.short, home: p.home, color: p.color,
    group: HEROINES.includes(p) ? 'heroine' : p.follow ? 'maid' : (p.role || 'other'), role: p.role || null,
    follow: p.follow || null, in3D: p.in3D !== false,
    stageFlag: p.stageFlag || null, favorFlag: p.favorFlag || null, defaultStage: p.defaultStage ?? null,
    stages: (p.stages || []).map(s => ({ v: s.v, label: s.label })),
  }));
}
