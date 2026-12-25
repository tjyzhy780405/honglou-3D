// 作息校验脚本：node check.js            → 打印摘要，写 check_result.json
//               node check.js --verbose  → 打印每条错误/警告
// 一、硬校验：90 天 × 12 时辰 × 晴/雨 × 每人各剧情阶段（其他人取默认阶段；被引用者的阶段也逐个轮一遍）× 好感 0/40/80
// 二、合理性审校（2026-12-18 加）：
//   ① 每位女角每季至少 1 处与基础作息不同（全季不在场者豁免，记警告）
//   ② 子–寅时除当天事件外都在自己住处睡觉（不在场、跟随者除外；规则写了 nightOk 理由的记“保留”警告）
//   ③ 长辈、男子子–寅时不在姑娘住处（写了 nightOk 理由的记“保留”警告，否则报错）
//   ④ 同一时辰一处人数 >8：在场者的规则须写 crowd 理由（记“保留”警告），否则报错
//   ⑤ 每条 ☆ 补充的 note 都要写原著回目（“第N回”），否则报错
//   ⑥ 阶段标签抽查：每位女角 ≥3 条，对照 GAME_SCR_简体.txt 原文关键词，并核对该事件确实设定/判断这个阶段值
//   ⑦ NEV 事件层（2026-12-18 加）：每条 NEV 在标准路线上有触发时刻；那一刻出场者都被放到事件地点；出场者不得不在场/在别处卧病；
//      袭人第78–85天不得出场、元春告别戏 GEV1008（标准路线第61天子时）后不得出场、元春 NEV 仍须在第60天前（规格6）、
//      入画在惜春送走她之后不得出场；NEV 时主人被叫走导致访客扑空的次数记警告
//   ⑧ 代演表（2026-12-19 加，standin.js；fix4 加条件代演 when：条件值须是原文写入的阶段值，条件不满足/没给时不代演）：场次都是 GAME_SCR 里真有、且原文有袭人台词的过程；代演者在名册、那几天在场且就在被代演者的住处；
//      被代演者那几天不在场；顺延场次在那几天 isDeferred、第 resumeDay 天起不再顺延
//      2026-12-19 fix3 加：补演 makeup.steps 与 GAME_SCR SLEEP 里各场的 flag21 条件逐一相符、只含顺延场次；makeupDue 抽查（第85天不补、
//      第86天补、flag21 已前进不补、只补一次）；运行时规则 RUNTIME_RULES：地点号在 BEFOREMOVE 里有、原文确实没关这个值、这个值原文有写入、
//      写入它的场次后元春作息为不在场
//   卧病规则（2026-12-18 统一）：卧病者在自己住处的事件照常触发，其他地点不触发
//   另：数据里出现 'outside' 即报错；新增地点与现有地点相距 ≥20、在园墙内；前 20 处坐标与 3D layout.js 一致
// 退出码：有错误时为 1

import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  ALL, HEROINES, PEOPLE, PLACE_IDS, PLACE_CN, SPOTS_IDS, GAME_PLACE_MAP, HOME_OF, BLOCKING, GIRL_HOMES, PLACE_XZ, SPOTS_3D, NEW_PLACES,
  whereIs, idOf, stageOf, blockStatus, parseWhen, inList, HOURS_CN, seasonOf, SEASONS, SEASON_CN,
  NEV_ALL, NEV_BY_ID, nevStandardRoute, nevStandardExcluded, nevAssumedStage, nevCastOk, nevStatusOk, nevEndingSlots, endingSpecErrors, endingSpecPossible, nevLines,
  STANDIN_RULES, standinFor, isDeferred, recordDeferral, makeupDue, markMadeUp, RUNTIME_RULES, extraAreaClosed,
} from './index.js';
import { GEV1008_STD } from './yuanchun.js';
import { mapGamePlace } from './places.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VERBOSE = process.argv.includes('--verbose');
const EVENTS_JSON = new URL('../data/events.json', import.meta.url);
const ROWS_JSON = new URL('../data/timeline_rows.json', import.meta.url);
const SCR_TXT = new URL('../data/GAME_SCR_简体.txt', import.meta.url);
const LAYOUT_JS = new URL('../data/dgy_layout.js', import.meta.url);
const PEOPLE_JS = new URL('../data/dgy_people.js', import.meta.url);

const errors = []; const warnings = [];
const errKeys = new Set(); const warnKeys = new Set();
function err(kind, msg) { const k = kind + '|' + msg; if (!errKeys.has(k)) { errKeys.add(k); errors.push({ kind, msg }); } }
function warn(kind, msg) { const k = kind + '|' + msg; if (!warnKeys.has(k)) { warnKeys.add(k); warnings.push({ kind, msg }); } }

// ---------- 游戏数据 ----------
const EV = JSON.parse(fs.readFileSync(EVENTS_JSON, 'utf8'))['事件'];
const EVMAP = Object.fromEntries(EV.map(e => [e.id.toUpperCase(), e]));
const ROWS = JSON.parse(fs.readFileSync(ROWS_JSON, 'utf8'));
const SHI = '子丑寅卯辰巳午未申酉戌亥';
function hoursOf(str) {
  if (!str || str === '任意' || str === '—') return null; // null = 不限
  const set = new Set();
  for (const part of str.replace(/时/g, '').split('、')) {
    const m = part.split('–');
    const a = SHI.indexOf(m[0]); const b = m[1] ? SHI.indexOf(m[1]) : a;
    if (a < 0 || b < 0) return null;
    for (let h = a; h <= b; h++) set.add(h);
  }
  return set;
}
const EV_TRIG = {};
for (const r of ROWS) {
  const id = r['事件'].toUpperCase();
  const at = mapGamePlace(r['地点']);
  (EV_TRIG[id] ||= []).push({ at, raw: r['地点'], hours: hoursOf(r['时辰']) });
}
for (const e of EV) {
  const id = e.id.toUpperCase();
  if (!EV_TRIG[id]) EV_TRIG[id] = (e['触发'] || []).map(t => ({ at: mapGamePlace(t['地点']), raw: t['地点'], hours: null }));
}
// GAME_SCR 原文：PROC 名 → 正文
const PROC = {};
{
  let cur = null;
  for (const line of fs.readFileSync(SCR_TXT, 'utf8').split('\n')) {
    const m = line.match(/^\s*PROC\s+(\S+)/i);
    if (m) { cur = m[1].toUpperCase(); PROC[cur] = []; continue; }
    if (/^\s*ENDP/i.test(line)) { cur = null; continue; }
    if (cur) PROC[cur].push(line);
  }
  for (const k of Object.keys(PROC)) PROC[k] = PROC[k].join('\n');
}

const LINE_OF_FLAG = {};
function flagValueEvidence(flag, v) {
  const out = new Set();
  const n = parseInt(flag.slice(4), 10);
  // 计数器式 flag（如可卿 flag33：GEV1102 置 2，八个梦各 +1）：显式置值的最大者（<90）之上、加上“+1”事件个数之内的值，都以那些“+1”事件为依据
  {
    const incRe = new RegExp(`^flag0*${n}\\s*=\\s*flag0*${n}\\s*\\+\\s*1$`, 'i');
    const setRe = new RegExp(`^flag0*${n}\\s*=\\s*(\\d+)$`, 'i');
    const inc = EV.filter(e => (e['设定'] || []).some(t => incRe.test(String(t).trim())));
    const sets = EV.flatMap(e => (e['设定'] || []).map(t => setRe.exec(String(t).trim())).filter(Boolean).map(m => +m[1])).filter(x => x < 90);
    if (inc.length && sets.length) { const base = Math.max(...sets); if (v > base && v <= base + inc.length) inc.forEach(e => out.add(e.id.toUpperCase())); }
  }
  const re = new RegExp(`flag0*${n}\\s*(=|<>|<=|>=|<|>)\\s*(\\d+)`, 'ig');
  for (const e of EV) {
    const texts = [...(e['设定'] || []), ...(e['触发'] || []).flatMap(t => t['条件'] || [])];
    for (const t of texts) {
      let m; re.lastIndex = 0;
      while ((m = re.exec(t))) {
        const op = m[1], x = +m[2];
        if ((op === '=' && x === v) || (op === '>=' && v >= x && v - x < 10) || (op === '<=' && v <= x && x - v < 10) || (op === '>' && v > x && v - x < 10) || (op === '<' && v < x && x - v < 10)) out.add(e.id.toUpperCase());
      }
      const r2 = new RegExp(`flag0*${n}\\s*=\\s*0-(\\d+)`, 'i').exec(t);
      if (r2 && v <= +r2[1]) out.add(e.id.toUpperCase());
    }
  }
  for (const r of ROWS) {
    const pre = String(r['前置阶段']), post = String(r['之后阶段']);
    const line = LINE_OF_FLAG[flag];
    if (!line || r['线'] !== line) continue;
    if (pre === String(v) || post === String(v) || pre === '>' + v) out.add(r['事件'].toUpperCase());
  }
  return [...out];
}
Object.assign(LINE_OF_FLAG, { flag01: '王熙凤', flag03: '林黛玉', flag05: '妙玉', flag07: '薛宝钗', flag09: '贾迎春', flag11: '李纨', flag13: '鸳鸯',
  flag15: '史湘云', flag17: '尤二姐', flag19: '贾元春', flag21: '袭人', flag27: '渺渺真人', flag29: '晴雯', flag33: '秦可卿' });

// ---------- 静态检查 ----------
function allSlots(p) {
  const out = [];
  const push = (list, layer, extra = {}) => (list || []).forEach((s, i) => out.push({ s, layer, i, ...extra }));
  push(p.base, 'base');
  for (const [k, v] of Object.entries(p.season || {})) push(v, 'season:' + k);
  for (const [k, v] of Object.entries(p.weather || {})) push(v, 'weather:' + k);
  (p.stage || []).forEach((e, j) => push(e.override, 'stage:' + e.when, { entry: e }));
  push(p.events, 'event');
  push(p.except, 'except');
  return out;
}
function placesOfSlot(s, p) {
  if (s.atCycle) return s.atCycle.map(x => x.at);
  if (s.at === 'home') return [p.home];
  return [s.at];
}
const HUI = /第\d+(?:[–、]\d+)*回/;

// 数据文件里不得出现 'outside'
for (const f of fs.readdirSync(HERE)) {
  if (!f.endsWith('.js') || f === 'check.js' || f === 'selftest.js') continue;
  const src = fs.readFileSync(path.join(HERE, f), 'utf8');
  src.split('\n').forEach((line, i) => { if (/outside/i.test(line)) err('出现outside', `${f}:${i + 1} ${line.trim().slice(0, 80)}`); });
}
for (const p of ALL) for (const { s, layer, i } of allSlots(p)) for (const at of placesOfSlot(s, p)) if (at === 'outside') err('出现outside', `${p.short} [${layer}#${i}]`);

// 坐标：前 20 处与 3D layout.js 一致；新增两处在园墙内、与现有各处相距 ≥20
{
  const lay = fs.readFileSync(LAYOUT_JS, 'utf8');
  for (const id of SPOTS_IDS) {
    if (NEW_PLACES[id]) continue;
    const m = lay.match(new RegExp(`\\b${id}:\\s*\\{\\s*x:\\s*(-?[\\d.]+),\\s*z:\\s*(-?[\\d.]+)`));
    if (!m) { err('坐标', `${id} 在 layout.js 里找不到`); continue; }
    if (+m[1] !== PLACE_XZ[id][0] || +m[2] !== PLACE_XZ[id][1]) err('坐标', `${id} PLACE_XZ=${PLACE_XZ[id]} 与 layout.js (${m[1]},${m[2]}) 不一致`);
  }
  const ppl = fs.readFileSync(PEOPLE_JS, 'utf8');
  for (const id of SPOTS_IDS) {
    if (NEW_PLACES[id]) continue;
    const m = ppl.match(new RegExp(`\\b${id}:\\s*\\[(-?[\\d.]+),\\s*(-?[\\d.]+)\\]`));
    if (!m || +m[1] !== SPOTS_3D[id][0] || +m[2] !== SPOTS_3D[id][1]) err('坐标', `${id} SPOTS_3D 与 people.js 不一致`);
  }
  for (const id of Object.keys(NEW_PLACES)) {
    if (!SPOTS_IDS.includes(id)) err('坐标', `新增地点 ${id} 不在 SPOTS_IDS`);
    const [x, z] = PLACE_XZ[id];
    if (!(x > -140 && x < 140 && z > -170 && z < 170)) err('坐标', `${id} (${x},${z}) 不在园墙内`);
    for (const [tab, T] of [['layout', PLACE_XZ], ['spots', SPOTS_3D]]) for (const o of SPOTS_IDS) {
      if (o === id) continue;
      const d = Math.hypot(T[o][0] - x, T[o][1] - z);
      if (d < 20) err('坐标', `${id} 与 ${o} 相距 ${d.toFixed(1)}（${tab}）< 20`);
    }
  }
}

const stageEvidence = [];
const evCount = {};
const starNotes = []; // ⑤ 统计

for (const p of ALL) {
  const who = `${p.short}(${p.id})`;
  for (const k of ['id', 'name', 'short', 'home', 'color']) if (p[k] === undefined) err('字段缺失', `${who} 缺 ${k}`);
  if (p.home && !PLACE_IDS.includes(p.home)) err('地点不存在', `${who} home=${p.home}`);
  if (p.follow && !PEOPLE[p.follow]) err('跟随对象不存在', `${who} follow=${p.follow}`);
  if (p.follow && PEOPLE[p.follow]?.follow) warn('跟随链', `${who} 跟随的 ${p.follow} 自己也在跟随别人`);
  for (const e of p.stage || []) {
    try { parseWhen(e.when); } catch (x) { err('阶段条件', `${who} ${x.message}`); }
  }
  for (const st of p.stages || []) {
    if (!p.stageFlag) break;
    const evid = flagValueEvidence(p.stageFlag, st.v);
    const listed = st.ev || [];
    for (const id of listed) if (!EVMAP[id.toUpperCase()]) err('事件编号不存在', `${who} 阶段${st.v} 引用 ${id}`);
    const ok = listed.some(id => evid.includes(id.toUpperCase()));
    if (!ok && st.v !== 0) err('阶段值无依据', `${who} ${p.stageFlag}=${st.v}（${st.label}）在所列事件 ${listed.join(',')} 中找不到该取值；游戏里出现该值的事件：${evid.join(',') || '无'}`);
    stageEvidence.push({ who: p.short, flag: p.stageFlag, v: st.v, label: st.label, listed: listed.join('、'), game: evid.slice(0, 8).join('、') });
  }
  if (p.stages && p.stage) {
    const vs = p.stages.map(s => s.v);
    for (const e of p.stage) if (!vs.some(parseWhen(e.when))) warn('阶段条件无对应阶段', `${who} when=${e.when} 不匹配任何已列阶段`);
  }
  let star = 0, plus = 0;
  for (const { s, layer, i } of allSlots(p)) {
    const tag = `${who} [${layer}#${i}]`;
    if (!(Number.isInteger(s.from) && Number.isInteger(s.to) && s.from >= 0 && s.to <= 11 && s.from <= s.to)) err('时辰非法', `${tag} from=${s.from} to=${s.to}`);
    for (const at of placesOfSlot(s, p)) if (!PLACE_IDS.includes(at)) err('地点不存在', `${tag} at=${at}`);
    if (!s.atCycle && !s.at) err('地点缺失', `${tag}`);
    if (s.host && !PEOPLE[s.host]) err('主人不存在', `${tag} host=${s.host}`);
    for (const x of s.atCycle || []) if (x.host && !PEOPLE[x.host]) err('主人不存在', `${tag} host=${x.host}`);
    if (s.cond?.stageOf) for (const so of [].concat(s.cond.stageOf)) if (!idOf(so.who)) err('引用人物不存在', `${tag} stageOf.who=${so.who}`);
    if (s.src === '★') star++; else if (s.src === '☆') plus++; else err('缺来源标记', `${tag} src 应为 ★ 或 ☆`);
    if (s.src === '★' && !(s.ev?.length || s.ref?.length)) err('★无事件编号', `${tag}`);
    for (const id of [...(s.ev || []), ...(s.ref || [])]) if (!EVMAP[id.toUpperCase()]) err('事件编号不存在', `${tag} ${id}`);
    // ⑤ ☆ 要写原著回目
    if (s.src === '☆') { const ok = HUI.test(s.note || ''); starNotes.push(ok); if (!ok) err('⑤☆缺原著依据', `${tag} note=「${s.note || ''}」没有“第N回”`); }
    if (s.alt) { const ok = HUI.test(s.alt.note || ''); starNotes.push(ok); if (!ok) err('⑤☆缺原著依据', `${tag} 的 alt note=「${s.alt.note || ''}」没有“第N回”`); if (!PLACE_IDS.includes(s.alt.at === 'home' ? p.home : s.alt.at)) err('地点不存在', `${tag} alt.at=${s.alt.at}`); }
    if (s.status && !['offstage', 'sick', 'pending', 'held', 'apparition'].includes(s.status)) err('状态非法', `${tag} status=${s.status}`);
    for (const id of s.ev || []) {
      const trig = (EV_TRIG[id.toUpperCase()] || []).filter(t => t.at);
      if (!trig.length) { warn('事件无地点可比对', `${tag} ${id} 是梦中/就寝类事件，只核对存在性`); continue; }
      for (const at of placesOfSlot(s, p)) {
        const same = trig.filter(t => t.at === at);
        if (!same.length) { err('地点与事件不符', `${tag} ${id} 触发地点为 ${[...new Set(trig.map(t => t.raw))].join('/')}，作息写的是 ${PLACE_CN[at]}`); continue; }
        const okH = same.some(t => !t.hours || [...Array(s.to - s.from + 1)].every((_, k) => t.hours.has(s.from + k)));
        if (!okH) err('时辰与事件不符', `${tag} ${id} 允许时辰 ${same.map(t => t.hours ? [...t.hours].map(h => SHI[h]).join('') : '任意').join('/')}，作息写 ${SHI[s.from]}–${SHI[s.to]}`);
      }
    }
    if (layer === 'event' && s.src === '★') (evCount[p.id] ||= new Set()).add((s.ev?.length ? s.ev : s.ref).join('+'));
  }
  for (const e of p.stage || []) if (e.status && !['offstage', 'sick', 'pending'].includes(e.status)) err('状态非法', `${who} stage ${e.when} status=${e.status}`);
  const groups = {};
  for (const x of allSlots(p)) (groups[x.layer] ||= []).push(x);
  for (const [layer, xs] of Object.entries(groups)) {
    if (layer === 'event') continue;
    for (let a = 0; a < xs.length; a++) for (let b = a + 1; b < xs.length; b++) {
      const A = xs[a].s, B = xs[b].s;
      if (A.cond || B.cond) continue;
      if (A.from <= B.to && B.from <= A.to) err('同层时辰重叠', `${who} [${layer}] #${xs[a].i} 与 #${xs[b].i} 时辰重叠（同一时辰会有两处）`);
    }
  }
  if (!p.follow) {
    const cov = new Set();
    for (const s of p.base || []) if (!s.cond) for (let h = s.from; h <= s.to; h++) cov.add(h);
    for (let h = 0; h < 12; h++) if (!cov.has(h)) err('基础作息缺时辰', `${who} 基础作息没有覆盖 ${HOURS_CN[h]}时`);
  }
  p._count = { star, plus };
}
for (const [k, v] of Object.entries(GAME_PLACE_MAP)) if (!PLACE_IDS.includes(v.at)) err('映射地点不存在', `${k} → ${v.at}`);
for (const [k, v] of Object.entries(HOME_OF)) { if (!SPOTS_IDS.includes(k)) err('地点不存在', `HOME_OF ${k}`); if (!PEOPLE[v]) err('人物不存在', `HOME_OF ${v}`); }

// ---------- 组合遍历 ----------
function minDayMap(p) {
  const m = {}; let cur = 1;
  for (const s of p.stages || []) { if (s.minDay) cur = Math.max(cur, s.minDay); m[s.v] = s.minDay ?? cur; }
  if (m[0] !== undefined) m[0] = 1;
  return m;
}
const MINDAY = Object.fromEntries(ALL.map(p => [p.id, minDayMap(p)]));
function reachable(stage, day) {
  for (const [id, v] of Object.entries(stage)) { const md = MINDAY[id]?.[v]; if (md && day < md) return false; }
  return true;
}
// 默认阶段对象带不可枚举标记 _defaults（2026-12-19）：表示这些阶段是“默认”而非调用者明确给的（元春“已回去”按标准路线 GEV1008 时刻算）
function markDefaults(st, ids) { Object.defineProperty(st, '_defaults', { value: ids, enumerable: false }); return st; }
function defaultsFor(day) {
  const st = {};
  for (const p of ALL) if (p.stageFlag) {
    let v = p.defaultStage ?? 0;
    if ((MINDAY[p.id]?.[v] || 1) > day) v = (p.stages?.[0]?.v ?? 0);
    st[p.id] = v;
  }
  return markDefaults(st, true);
}
function refsOf(p) {
  const s = new Set();
  const walk = o => { if (!o || typeof o !== 'object') return; if (o.stageOf) for (const so of [].concat(o.stageOf)) s.add(idOf(so.who)); if (o.host) s.add(o.host); for (const v of Object.values(o)) walk(v); };
  walk(p);
  if (p.follow && PEOPLE[p.follow]) { s.add(p.follow); for (const r of refsOf(PEOPLE[p.follow])) s.add(r); }
  s.delete(p.id);
  return [...s].filter(x => PEOPLE[x]?.stages);
}

const VISIT_ACTS = new Set(['visit', 'chat', 'poetry_club', 'learn_poetry', 'reed_view', 'read_poems']);
const NIGHT_ACTS = new Set(['sleep', 'night_watch', 'sick']);
const NIGHT_GUARD = p => p.role === 'elder' || p.role === 'male' || p.role === 'player';
const visitedBy = Object.fromEntries(SPOTS_IDS.map(s => [s, new Set()]));
const visitedDefault = Object.fromEntries(SPOTS_IDS.map(s => [s, new Set()]));
let combos = 0, fallbacks = 0, hostSkips = 0, gev0216 = { hit: 0, hostOk: 0 };
const hostSkipSamples = [];
const FAVORS = [0, 40, 80];
const kept = { night2: new Map(), night3: new Map() }; // 保留的夜间例外：理由 → 次数/样例

function keep(map, key, sample) { const x = map.get(key) || { n: 0, sample }; x.n++; map.set(key, x); }

function checkOne(p, ctx, label, isDefault) {
  combos++;
  let r;
  try { r = whereIs(p.id, ctx); } catch (x) { err('解析异常', `${p.short} ${label} ${x.message}`); return; }
  for (const k of ['place', 'room', 'action', 'layer', 'note']) if (r[k] === undefined || r[k] === null || r[k] === 'undefined') err('结果含 undefined', `${p.short} ${label} 字段 ${k}`);
  if (!PLACE_IDS.includes(r.place)) err('地点非法', `${p.short} ${label} → ${r.place}`);
  if (r.layer === 'fallback') { fallbacks++; err('无规则覆盖', `${p.short} ${label} ${r.note}`); }
  if (r.visible && visitedBy[r.place]) { visitedBy[r.place].add(p.short); if (isDefault) visitedDefault[r.place].add(p.short); }
  if (/主人.*不在/.test(r.note) && r.note.includes('改去别处')) { hostSkips++; if (hostSkipSamples.length < 5) hostSkipSamples.push(`${p.short} ${label}：${r.note}`); }
  if (r.host) {
    const h = whereIs(r.host, { ...ctx, nev: false });
    if (h.place !== r.place || !h.visible) err('被拜访者不在', `${p.short} ${label} 到${PLACE_CN[r.place]}找${PEOPLE[r.host].short}，但对方在${PLACE_CN[h.place]}${h.visible ? '' : '（不在场）'}`);
  }
  if (r.visible && VISIT_ACTS.has(r.action) && HOME_OF[r.place] && HOME_OF[r.place] !== p.id && p.home !== r.place && !r.host && r.layer !== 'follow') {
    const res = HOME_OF[r.place];
    const h = whereIs(res, { ...ctx, nev: false });
    if (h.place !== r.place || !h.visible) err('串门主人不在家', `${p.short} ${label} 在${PLACE_CN[r.place]}${r.action}，主人${PEOPLE[res].short}在${PLACE_CN[h.place]}（且规则未写 host）`);
  }
  if ((r.ev || []).includes('GEV0216')) { gev0216.hit++; if (r.host && whereIs(r.host, { ...ctx, nev: false }).place === r.place) gev0216.hostOk++; else err('GEV0216 主人不在场', `${p.short} ${label} ${PLACE_CN[r.place]}`); }
  // 剧情冲突
  const st = blockStatus(p, ctx);
  // allowBlocked（fix3）：事件本身是原游戏 GEV 让她此刻出场（★ 且 ev 有 GEV），卧病照来——放行；没有原文依据的 allowBlocked 仍报错
  const abOk = r.allowBlocked && r.layer === 'event' && r.src === '★' && (r.ev || []).some(e => /^GEV/.test(e));
  if (r.allowBlocked && !abOk) err('剧情冲突', `${p.short} ${label} allowBlocked 事件没有原文 GEV 依据`);
  if (BLOCKING.has(st) && r.layer === 'event' && !abOk && !(st === 'sick' && r.place === p.home)) err('剧情冲突', `${p.short} ${label} 状态${st}却触发园内事件（${r.note}）`);
  if (r.status === 'offstage' && r.layer === 'event') err('剧情冲突', `${p.short} ${label} 不在场却在事件里`);
  if (r.status === 'offstage' && !/不在场/.test(r.room + r.note)) err('不在场未注明', `${p.short} ${label} status=offstage 但 room/note 没写“不在场”`);
  if (st === 'sick' && r.place !== p.home && !abOk) err('剧情冲突', `${p.short} ${label} 卧病却在${PLACE_CN[r.place]}`);
  if (p.follow && r.layer === 'follow-except') {
    const ms = blockStatus(PEOPLE[p.follow], ctx);
    if (ms === 'offstage' && r.visible && r.action !== 'keep_house') warn('丫鬟例外', `${p.short} ${label} 主子不在场，丫鬟却在${PLACE_CN[r.place]}`);
  }
  if (r.with && PEOPLE[r.with] && r.with !== 'baoyu' && r.layer === 'event') {
    const w = whereIs(r.with, { ...ctx, nev: false });
    if (w.place !== r.place) err('同行者不在', `${p.short} ${label} 与${PEOPLE[r.with].short}同在${PLACE_CN[r.place]}，但对方在${PLACE_CN[w.place]}`);
  }
  // ② 夜里在自己住处睡觉
  if (ctx.hour <= 2 && r.visible && !p.follow && r.layer !== 'event' && r.layer !== 'nev') {
    const away = r.place !== p.home, awake = !NIGHT_ACTS.has(r.action);
    if (away || awake) {
      const what = `${p.short} ${HOURS_CN[ctx.hour]}时在${PLACE_CN[r.place]}${away ? '（不是住处）' : ''}·${r.action}`;
      if (r.nightOk) keep(kept.night2, `${p.short}：${r.nightOk}`, `${label} ${what}`);
      else err('②夜里不在住处睡', `${label} ${what}`);
    }
  }
  // ③b 男子夜里不宿省亲别墅（元春、贾母夜宿于此）—2026-12-18 抽查补
  if (ctx.hour <= 2 && r.visible && p.role === 'male' && r.place === 'xingqin') {
    if (r.nightOk) keep(kept.night3, `${p.short}：${r.nightOk}`, `${label} 在省亲别墅`);
    else err('③b男子夜宿省亲别墅', `${p.short} ${label}`);
  }
  // ③ 长辈、男子夜里不在姑娘住处
  if (ctx.hour <= 2 && r.visible && (NIGHT_GUARD(p)) && GIRL_HOMES.includes(r.place) && HOME_OF[r.place] !== p.id) {
    if (r.nightOk) keep(kept.night3, `${p.short}：${r.nightOk}`, `${label} 在${PLACE_CN[r.place]}`);
    else err('③长辈男子夜在姑娘住处', `${p.short} ${label} 在${PLACE_CN[r.place]}`);
  }
}

for (const p of ALL) {
  const myStages = p.stages ? p.stages.map(s => s.v) : [null];
  const refs = refsOf(p);
  for (let day = 1; day <= 90; day++) {
    const base = defaultsFor(day);
    const variants = [];
    for (const v of myStages) variants.push(v === null ? {} : { [p.id]: v });
    for (const rid of refs) for (const s of PEOPLE[rid].stages) variants.push({ [rid]: s.v });
    for (const vv of variants) {
      const stage = markDefaults({ ...base, ...vv }, Object.keys(base).filter(k => !(k in vv)));
      if (!reachable(stage, day)) continue;
      for (const weather of ['clear', 'rain']) for (let hour = 0; hour < 12; hour++) {
        for (const favor of (p.favorFlag ? FAVORS : [0])) {
          const label = `第${day}天${HOURS_CN[hour]}时${weather === 'rain' ? '雨' : '晴'} 阶段${JSON.stringify(vv)} 好感${favor}`;
          checkOne(p, { day, hour, weather, stage, favor: { [p.id]: favor } }, label, Object.entries(vv).every(([k, v]) => base[k] === v));
        }
      }
    }
  }
}

// ---------- ① 每季与基础不同 ----------
const seasonVariety = {};
for (const p of HEROINES) {
  seasonVariety[p.id] = {};
  for (const [sn, [d0, d1]] of Object.entries(SEASONS)) {
    let nonBase = 0, visible = 0; const sigs = new Set(); const sample = [];
    for (let day = d0; day <= d1; day++) {
      const stage = defaultsFor(day); let sig = '';
      for (let hour = 0; hour < 12; hour++) {
        const r = whereIs(p.id, { day, hour, weather: 'clear', stage, favor: {}, nev: false });   // ① 只看作息本身（NEV 层不算）
        sig += r.place + ':' + r.action + '|';
        if (r.visible) visible++;
        if (r.layer !== 'base' && r.visible) { nonBase++; if (sample.length < 2) sample.push(`第${day}天${HOURS_CN[hour]}时${PLACE_CN[r.place]}${r.action}(${r.layer})`); }
      }
      sigs.add(sig);
    }
    seasonVariety[p.id][sn] = { nonBase, distinctDays: sigs.size, sample };
    if (visible === 0) warn('①全季不在场', `${p.short} ${SEASON_CN[sn]}季（默认阶段）全季不在场，豁免“与基础不同”`);
    else if (nonBase === 0) err('①季节无变化', `${p.short} ${SEASON_CN[sn]}季（默认阶段、晴天）每天都和基础作息一样`);
  }
}

// ---------- ④ 人数 ----------
const crowdKept = new Map();
for (let day = 1; day <= 90; day++) {
  const stage = defaultsFor(day);
  for (const weather of ['clear', 'rain']) for (let hour = 0; hour < 12; hour++) {
    const at = {};
    for (const p of ALL) { const r = whereIs(p.id, { day, hour, weather, stage, favor: {} }); if (r.visible) (at[r.place] ||= []).push(r); }
    for (const [pl, rs] of Object.entries(at)) {
      if (rs.length <= 8) continue;
      const reasons = [...new Set(rs.map(r => r.crowd).filter(Boolean))];
      const key = `${PLACE_CN[pl]}：${reasons.join('；') || '（无理由）'}`;
      if (!reasons.length) err('④人数过多', `第${day}天${HOURS_CN[hour]}时${weather === 'rain' ? '雨' : '晴'} ${PLACE_CN[pl]} ${rs.length} 人：${rs.map(r => PEOPLE[r.id].short).join('、')}`);
      else { const x = crowdKept.get(key) || { n: 0, max: 0, days: new Set(), who: '' }; x.n++; x.days.add(day); if (rs.length > x.max) { x.max = rs.length; x.who = rs.map(r => PEOPLE[r.id].short).join('、'); } crowdKept.set(key, x); }
    }
  }
}

// ---------- ⑥ 阶段标签抽查（对照 GAME_SCR 原文） ----------
// [人物, 阶段值（'event'＝当天事件）, 事件, 原文须含的关键词]
const AUDIT = [
  ['xifeng', 1, 'GEV0101', ['蓼风轩', '未时']], ['xifeng', 3, 'GEV0103', ['怡红院后院', '护身符']], ['xifeng', 14, 'GEV0114', ['库房', '宝物']], ['xifeng', 99, 'GEV0126', ['老奶奶', '蓼风轩']],
  ['daiyu', 2, 'GEV02002', ['人参养容丸']], ['daiyu', 6, 'GEV02031', ['明天一早']], ['daiyu', 20, 'GEV02101', ['庙会']], ['daiyu', 30, 'GEV0212', ['紫鹃', '休息']], ['daiyu', 91, 'GEV0214', ['葬花', '哽咽']], ['daiyu', 92, 'GEV0211', ['还病著呢', 'flag03=92']],
  ['miaoyu', 1, 'GEV0301', ['修行']], ['miaoyu', 3, 'GEV0303', ['惜春']], ['miaoyu', 7, 'GEV0306', ['对句']], ['miaoyu', 10, 'GEV0309', ['修禅']],
  ['baochai', 2, 'GEV0403', ['多陪陪她']], ['baochai', 2, 'GEV0404', ['准备考试']], ['baochai', 5, 'GEV0407', ['琴']], ['baochai', 10, 'GEV0410', ['庙会']], ['baochai', 11, 'GEV0412', ['玩水', '黛玉']], ['baochai', 15, 'GEV0412', ['薛大哥', 'flag07=15']],
  ['yingchun', 1, 'GEV05011', ['孙绍组']], ['yingchun', 7, 'GEV0508', ['地窖', '折磨']], ['yingchun', 10, 'GEV0510', ['湘云']], ['yingchun', 99, 'GEV0513', ['薛蟠', '考试']],
  ['liwan', 0, 'GEV0601', ['贾兰']], ['liwan', 3, 'GEV0603', ['教']], ['liwan', 5, 'GEV0605', ['欧阳询', '大花猫']], ['liwan', 10, 'GEV0610', ['李纨']],
  ['yuanyang', 0, 'GEV0700', ['哭']], ['yuanyang', 4, 'GEV0703', ['贾赦', '大伯']], ['yuanyang', 9, 'GEV0708', ['就寝', '鸳鸯']], ['yuanyang', 90, 'GEV0706', ['不见']],
  ['xiangyun', 2, 'GEV0803', ['剑']], ['xiangyun', 11, 'GEV0814', ['钟南山境', '晚']], ['xiangyun', 13, 'GEV0813', ['剑谱']], ['xiangyun', 14, 'GEV0815', ['上哪']],
  ['youerjie', 0, 'GEV0904', ['尤二姐', '房间']], ['youerjie', 10, 'GEV0907', ['老奶奶']], ['youerjie', 80, 'GEV09091', ['留恋']], ['youerjie', 95, 'GEV01171', ['井']],
  ['yuanchun', 1, 'GEV1000', ['省亲']], ['yuanchun', 2, 'GEV1001', ['元春']], ['yuanchun', 5, 'GEV1004', ['读书']], ['yuanchun', 99, 'GEV1008', ['回去']],
  ['xiren', 0, 'GEV1301', ['起床']], ['xiren', 1, 'GEV1301', ['起床']], ['xiren', 4, 'GEV1304', ['袭人']], ['xiren', 10, 'GEV1304', ['袭人']],
  ['qingwen', 0, 'GEV1503', ['晴雯']], ['qingwen', 1, 'GEV1503', ['晴雯']], ['qingwen', 'event', 'GEV1501', ['龙头寺', '庙会']], ['qingwen', 'event', 'GEV1502', ['晴雯']],
  ['qinkeqing', 1, 'GEV1102', ['仙子']], ['qinkeqing', 6, 'GEV1106', ['警幻']], ['qinkeqing', 8, 'GEV1112', ['可卿']], ['qinkeqing', 99, 'GEV1117', ['一日之缘']],
];
const auditRows = [];
for (const [pid, v, ev, kws] of AUDIT) {
  const p = PEOPLE[pid]; const body = PROC[ev.toUpperCase()];
  const label = v === 'event' ? ((p.events || []).find(e => (e.ev || []).includes(ev))?.note || '') : (p.stages.find(s => s.v === v)?.label || '（阶段不存在）');
  let ok = true; const why = [];
  if (!body) { ok = false; why.push('GAME_SCR 里没有这个 PROC'); }
  const miss = body ? kws.filter(k => !body.includes(k)) : kws;
  if (miss.length) { ok = false; why.push('原文缺关键词 ' + miss.join('、')); }
  if (v !== 'event') {
    if (!p.stages.some(s => s.v === v)) { ok = false; why.push('作息里没有这个阶段'); }
    else if (v !== 0) {
      const evid = flagValueEvidence(p.stageFlag, v).includes(ev.toUpperCase()) || new RegExp(`flag0*${parseInt(p.stageFlag.slice(4), 10)}\\s*=\\s*${v}\\b`, 'i').test(body || '');
      if (!evid) { ok = false; why.push(`${ev} 既不设定也不判断 ${p.stageFlag}=${v}`); }
    }
  }
  if (!ok) err('⑥阶段标签与原文不符', `${p.short} ${v === 'event' ? '事件' : '阶段' + v}「${label}」对照 ${ev}：${why.join('；')}`);
  auditRows.push({ who: p.short, v, label, ev, kws: kws.join('、'), ok, why: why.join('；') });
}
for (const p of HEROINES) { const n = AUDIT.filter(a => a[0] === p.id).length; if (n < 3) err('⑥抽查不足', `${p.short} 只抽查了 ${n} 条`); }

// ---------- ⑦ NEV 事件层 ----------
const nevStats = { total: NEV_ALL.length, scheduled: 0, hostMiss: 0 };
{
  const std = nevStandardRoute();
  const ruhuaGone = std['NEV-xichun-03'];
  const endSlots = nevEndingSlots();
  for (const ev of NEV_ALL) {
    // 2026-12-20 回响：ifNev 指向的 NEV 要存在；拼出的对白每句格式完整
    for (const [k, e] of (ev.echo || []).entries()) {
      for (const a of [].concat(e.ifNev || [])) if (!NEV_BY_ID[a]) err('⑦NEV回响', `${ev.id} echo[${k}].ifNev ${a} 不存在`);
      if (!e.ifNev && !e.ifFlag) err('⑦NEV回响', `${ev.id} echo[${k}] 没写 ifNev/ifFlag`);
    }
    if (ev.echo?.length) { const all = nevLines(ev, { nev: ev.echo.flatMap(e => [].concat(e.ifNev || [])), flags: Object.assign({}, ...ev.echo.map(e => e.ifFlag || {})) }); if (all.some(l => !Array.isArray(l) || !l[0] || !l[1])) err('⑦NEV回响', `${ev.id} 拼出的对白有残句`); }
    // 2026-12-20 结局向：requires.ending 取值合法、原判定下可能成立；不进标准路线，按单独排的时刻查出场者
    if (ev.requires?.ending) {
      const es = endingSpecErrors(ev.requires.ending);
      if (es.length) err('⑦NEV结局条件', `${ev.id} ${es.join('；')}`);
      else if (!endingSpecPossible(ev.requires.ending)) err('⑦NEV结局条件', `${ev.id} requires.ending ${JSON.stringify(ev.requires.ending)} 在原判定下不可能成立`);
      const t = endSlots[ev.id];
      if (!t) { err('⑦NEV无标准时刻', `${ev.id}「${ev.title}」（结局向）在窗口第${ev.when.dayMin}–${ev.when.dayMax}天找不到出场者都在场的时刻`); continue; }
      nevStats.ending = (nevStats.ending || 0) + 1;
      const ctx = { day: t.day, hour: t.hour, weather: ev.when.weather || 'clear', stage: nevAssumedStage(ev), favor: {} };
      for (const c of ev.cast) { const ok = nevCastOk(c, ev, ctx); if (!ok.ok) err('⑦NEV出场者不在', `${ev.id} 第${t.day}天${HOURS_CN[t.hour]}时 ${PEOPLE[c].short} ${ok.why}`); if (c === 'xiren' && t.day >= 78 && t.day <= 85) err('⑦袭人离园期间出场', ev.id); }
      continue;
    }
    const t = std[ev.id];
    if (!t && nevStandardExcluded()[ev.id]) { nevStats.alt = (nevStats.alt || 0) + 1; warn('⑦NEV另一版', `${ev.id}「${ev.title}」与 ${nevStandardExcluded()[ev.id]} 是同一场戏的两版（flag 互斥），标准路线只演后者`); continue; }
    if (!t) { err('⑦NEV无标准时刻', `${ev.id}「${ev.title}」在窗口第${ev.when.dayMin}–${ev.when.dayMax}天找不到出场者都在场的时刻`); continue; }
    nevStats.scheduled++;
    const stage = nevAssumedStage(ev);
    const ctx = { day: t.day, hour: t.hour, weather: ev.when.weather || 'clear', stage, favor: {} };
    const tag = `${ev.id} 第${t.day}天${HOURS_CN[t.hour]}时`;
    if (!PLACE_IDS.includes(ev.at)) err('⑦NEV地点', `${tag} at=${ev.at}`);
    if (!nevStatusOk(ev, ctx)) err('⑦NEV前提状态', `${tag} requires.status 不成立`);
    for (const c of ev.cast) {
      if (!PEOPLE[c]) { err('⑦NEV人物', `${tag} cast ${c} 不在名册`); continue; }
      if (ev.dream && ev.offstageOk) continue;
      const ok = nevCastOk(c, ev, ctx);
      if (!ok.ok) err('⑦NEV出场者不在', `${tag} ${PEOPLE[c].short} ${ok.why}（${ok.r.note.slice(0, 40)}）`);
      const r = whereIs(c, ctx);
      if (r.layer !== 'nev' || r.place !== ev.at) err('⑦NEV未放到事件地点', `${tag} ${PEOPLE[c].short} → ${PLACE_CN[r.place]}（${r.layer}）`);
      if (c === 'xiren' && t.day >= 78 && t.day <= 85) err('⑦袭人离园期间出场', tag);
      if (c === 'yuanchun' && (t.day > GEV1008_STD.day || (t.day === GEV1008_STD.day && t.hour >= GEV1008_STD.hour))) err('⑦元春GEV1008后出场', tag);
      if (c === 'yuanchun' && t.day > 60) err('⑦元春NEV超出第60天', tag);   // 规格6：NEV 里的元春仍限第60天前
      if (c === 'ruhua' && ruhuaGone && ev.id !== 'NEV-xichun-03' && t.day > ruhuaGone.day) err('⑦入画送走后出场', tag);
      // 访客扑空：此刻有人（作息）正到 c 的住处找 c
      for (const q of ALL) {
        if (q.id === c || ev.cast.includes(q.id)) continue;
        const v = whereIs(q.id, { ...ctx, nev: false });
        if (v.host === c && v.place !== ev.at) nevStats.hostMiss++;
      }
    }
  }
  if (nevStats.hostMiss) warn('⑦NEV时访客扑空', `标准路线上有 ${nevStats.hostMiss} 处：某人按作息去找的主人此刻在 NEV 里（作息引擎的主人校验只看作息层，NEV 层叠加后访客原地等候，游戏里可让访客改道）`);
}

// ---------- ⑧ 代演表 ----------
const standinStats = { rules: STANDIN_RULES.length, scenes: 0, defer: 0 };
for (const r of STANDIN_RULES) {
  const tag = `代演 ${r.id}`;
  if (!PEOPLE[r.who]) err('⑧代演人物', `${tag} who=${r.who} 不在名册`);
  if (!PEOPLE[r.by]) { err('⑧代演人物', `${tag} by=${r.by} 不在名册`); continue; }
  const sayRe = new RegExp(`SAY\\s+\\d+\\s*,\\s*'${r.whoName}'`);
  for (const sc of [...r.scenes, ...r.defer]) {
    if (!PROC[sc]) { err('⑧代演场次不存在', `${tag} ${sc} 不是 GAME_SCR 里的过程`); continue; }
    if (!sayRe.test(PROC[sc])) err('⑧代演场次无此人台词', `${tag} ${sc} 原文没有${r.whoName}的台词`);
  }
  standinStats.scenes += r.scenes.length; standinStats.defer += r.defer.length;
  // 条件代演（fix4，rule.when = { stageOf, in, flag }）：条件值须是原文真会写入的值、且就是该人的阶段 flag；被代演者在该阶段须不在场
  const W = r.when;
  if (W) {
    standinStats.conditional = (standinStats.conditional || 0) + 1;
    const sp = PEOPLE[W.stageOf];
    if (!sp || sp.stageFlag !== `flag${String(W.flag).padStart(2, '0')}`) err('⑧代演条件', `${tag} when.flag=${W.flag} 不是 ${W.stageOf} 的阶段 flag`);
    for (const v of W.in) {
      const wrote = Object.values(PROC).some(t => new RegExp(`^\\s*flag0?${W.flag}\\s*=\\s*${v}\\s*$`, 'im').test(t));
      if (!wrote) err('⑧代演条件无原文依据', `${tag} 原文没有写入 flag${W.flag}=${v}`);
    }
  }
  const getF = W ? (n => (n === W.flag ? W.in[0] : 0)) : undefined;
  const stageFor = day => { const st = defaultsFor(day); if (W) { const t = { ...st, [W.stageOf]: W.in[0] }; return markDefaults(t, (st._defaults === true ? ALL.filter(p => p.stageFlag).map(p => p.id) : []).filter(id => id !== W.stageOf)); } return st; };
  for (let day = r.dayMin; day <= r.dayMax; day++) {
    const stage = stageFor(day);
    for (const sc of r.scenes) if (standinFor(sc, day, getF, { who: r.who })?.by !== r.by) err('⑧代演查询', `${tag} standinFor(${sc}, ${day}) 不是 ${r.by}`);
    if (W) for (const sc of r.scenes) {
      if (standinFor(sc, day, n => (n === W.flag ? -1 : 0), { who: r.who })) err('⑧代演条件越界', `${tag} flag${W.flag} 不满足时 standinFor(${sc}, ${day}) 仍有代演`);
      if (standinFor(sc, day, undefined, { who: r.who })) err('⑧代演条件越界', `${tag} 没给 flag 时 standinFor(${sc}, ${day}) 仍有代演`);
    }
    for (const sc of r.defer) if (!isDeferred(sc, day)) err('⑧顺延查询', `${tag} isDeferred(${sc}, ${day}) 为假`);
    for (const hour of [0, 3, 10, 11]) {
      const a = whereIs(r.who, { day, hour, stage, nev: false }), b = whereIs(r.by, { day, hour, stage, nev: false });
      if (a.visible) err('⑧被代演者仍在场', `${tag} 第${day}天${HOURS_CN[hour]}时 ${PEOPLE[r.who].short} 在${PLACE_CN[a.place]}`);
      // 无条件代演（袭人上夜）：代演者须在被代演者住处；条件代演（琥珀传话）：代演者在场即可（随贾母走动）
      if (!b.visible || (!W && b.place !== PEOPLE[r.who].home)) err('⑧代演者不在', `${tag} 第${day}天${HOURS_CN[hour]}时 ${PEOPLE[r.by].short} 在${PLACE_CN[b.place]}${b.visible ? '' : '（不在场）'}`);
      if (!a.standin || !b.standinFor) err('⑧whereIs缺代演字段', `${tag} 第${day}天${HOURS_CN[hour]}时`);
      if (W) { const a0 = whereIs(r.who, { day, hour, nev: false }); if (a0.standin?.rule === r.id) err('⑧代演条件越界', `${tag} 没给阶段时 whereIs 仍带代演字段`); }
    }
  }
  for (const d of [r.dayMin - 1, r.resumeDay]) {
    if (!(d >= 1 && d <= 90)) continue;
    for (const sc of r.defer) if (isDeferred(sc, d)) err('⑧顺延越界', `${tag} isDeferred(${sc}, ${d}) 应为假`);
    for (const sc of r.scenes) if (standinFor(sc, d, getF, { who: r.who })) err('⑧代演越界', `${tag} standinFor(${sc}, ${d}) 应为空`);
  }
}

// ---------- ⑧b 补演与运行时规则（2026-12-19 fix3） ----------
{
  const sleep = PROC.SLEEP || '';
  for (const r of STANDIN_RULES) {
    const m = r.makeup; if (!m) continue; const tag = `补演 ${r.id}`;
    standinStats.makeup = (standinStats.makeup || 0) + Object.keys(m.steps).length;
    if (m.fromDay !== r.resumeDay) err('⑧补演起始日', `${tag} fromDay=${m.fromDay} 与 resumeDay=${r.resumeDay} 不同`);
    for (const sc of Object.keys(m.steps)) if (!r.defer.includes(sc)) err('⑧补演场次', `${tag} ${sc} 不在顺延表里`);
    for (const sc of r.defer) {
      if (!m.steps[sc]) { err('⑧补演场次', `${tag} 顺延场次 ${sc} 没写补演步`); continue; }
      // SLEEP 原文：IF (...flagNN=v...) 下一行 call sc —— 取该 IF 行里 flag21 的所有取值
      const lines = sleep.split('\n'); const i = lines.findIndex(l => new RegExp(`^\\s*call\\s+${sc}\\s*$`, 'i').test(l));
      if (i < 1) { err('⑧补演原文', `${tag} SLEEP 里找不到 call ${sc}`); continue; }
      const fl = String(m.flag).padStart(2, '0');
      const vals = [...lines[i - 1].matchAll(new RegExp(`flag0?${+fl}\\s*=\\s*(\\d+)`, 'gi'))].map(x => +x[1]).sort((a, b) => a - b);
      const want = [...m.steps[sc]].sort((a, b) => a - b);
      if (JSON.stringify(vals) !== JSON.stringify(want)) err('⑧补演步与原文不符', `${tag} ${sc} 原文 flag${m.flag}∈[${vals}]，表里 [${want}]`);
    }
    // makeupDue 抽查
    for (const sc of r.defer) {
      const v = m.steps[sc]?.[0]; if (v == null) continue;
      const log = recordDeferral([], sc, r.dayMax, v); recordDeferral(log, sc, r.dayMax, v);
      if (log.length !== 1) err('⑧补演记录', `${tag} 同一 (${sc}, ${v}) 记了 ${log.length} 条`);
      if (makeupDue(log, r.dayMax, () => v)) err('⑧补演越界', `${tag} ${sc} 第${r.dayMax}天就补演`);
      const d = makeupDue(log, m.fromDay, () => v);
      if (d?.scene !== sc) err('⑧补演查询', `${tag} ${sc} 第${m.fromDay}天 flag${m.flag}=${v} 应补演`);
      markMadeUp(d?.entry, m.fromDay);
      if (makeupDue(log, m.fromDay + 1, () => v)) err('⑧补演重复', `${tag} ${sc} 补过一次后又要补`);
      const log2 = recordDeferral([], sc, r.dayMax, v);
      if (makeupDue(log2, m.fromDay, () => v + 1)) err('⑧补演查询', `${tag} ${sc} flag${m.flag} 已前进仍要补`);
    }
  }
  const bm = PROC.BEFOREMOVE || '';
  standinStats.runtime = RUNTIME_RULES.length;
  for (const r of RUNTIME_RULES) {
    const tag = `运行时规则 ${r.id}`;
    const blk = bm.split(/\n(?=\s*IF\s+areano\s*=)/i).find(b => new RegExp(`^\\s*IF\\s+areano\\s*=\\s*${r.area}\\b`, 'i').test(b));
    if (!blk) { err('⑧运行时规则地点', `${tag} BEFOREMOVE 里没有 areaNo=${r.area} 的判断`); continue; }
    if (!blk.includes(r.msg)) err('⑧运行时规则提示语', `${tag} 提示语不是原文关闭时的那句`);
    for (const v of r.closedAlso) {
      // 原文这一块对 v 是否已关：逐条 IF 用简单求值（只认 flagNN 比较与 or/and）
      const fl = `flag${String(r.flag).padStart(2, '0')}`;
      const bl = blk.split('\n'); const ifs = [];
      for (let k = 1; k < bl.length; k++) { const mm = /^\s*IF\s+(.+)$/i.exec(bl[k]); if (!mm) continue; let shut = false; for (let j = k + 1; j < bl.length && !/^\s*(IF|ENDIF)\b/i.test(bl[j]); j++) if (/areano\s*=\s*0/i.test(bl[j])) shut = true; if (shut) ifs.push(mm[1]); }
      const closedByScr = ifs.some(c0 => {
        const cond = c0.replace(new RegExp(`flag0?${r.flag}\\b`, 'gi'), String(v)).replace(/flag\d+/gi, '-1').replace(/\band\b/gi, '&&').replace(/\bor\b/gi, '||').replace(/<>/g, '!=').replace(/(^|[^<>!=])=(?!=)/g, '$1==');
        try { return Function(`return (${cond})`)(); } catch { return false; }
      });
      if (closedByScr) warn('⑧运行时规则多余', `${tag} 原文已在 ${fl}=${v} 时关闭，规则多余`);
      const setters = Object.entries(PROC).filter(([, body]) => new RegExp(`flag0?${r.flag}\\s*=\\s*${v}\\b`, 'i').test(body)).map(([k]) => k);
      if (!setters.length) err('⑧运行时规则取值', `${tag} 原文没有任何地方把 flag${r.flag} 设成 ${v}`);
      if (!extraAreaClosed(r.area, n => (n === r.flag ? v : 0))) err('⑧运行时规则查询', `${tag} extraAreaClosed(${r.area}, flag${r.flag}=${v}) 应为关闭`);
      if (extraAreaClosed(r.area, n => (n === r.flag ? 2 : 0))) err('⑧运行时规则查询', `${tag} flag${r.flag}=2 时不应关闭`);
      if (r.area === 40) for (const day of [45, 70]) { const w = whereIs('yuanchun', { day, hour: 10, stage: { yuanchun: v }, nev: false }); if (w.visible) err('⑧运行时规则与作息', `${tag} 元春阶段${v} 第${day}天作息仍在场`); }
    }
  }
}

// ---------- 覆盖 ----------
for (const s of SPOTS_IDS) if (visitedBy[s].size === 0) err('全园覆盖', `${PLACE_CN[s]}(${s}) 90 天里没人去过`);
for (const s of SPOTS_IDS) if (visitedBy[s].size === 1) warn('全园覆盖', `${PLACE_CN[s]}(${s}) 只有 ${[...visitedBy[s]][0]} 去过`);
for (const s of SPOTS_IDS) if (visitedDefault[s].size === 0) warn('默认阶段覆盖', `${PLACE_CN[s]}(${s}) 在各人默认阶段下 90 天没人去（只有特定剧情阶段才有人去：${[...visitedBy[s]].join('、')}）`);
if (hostSkips) warn('串门改道', `串门时主人不在而改道 ${hostSkips} 次（引擎自动改去别处），例：${hostSkipSamples.join(' | ')}`);
for (const [k, x] of kept.night2) warn('②夜间例外（保留）', `${k}（${x.n} 个组合，例：${x.sample}）`);
for (const [k, x] of kept.night3) warn('③夜间例外（保留）', `${k}（${x.n} 个组合，例：${x.sample}）`);
for (const [k, x] of crowdKept) warn('④人多（保留）', `${k}（第${[...x.days].join('、')}天，共 ${x.n} 个时辰，最多 ${x.max} 人：${x.who}）`);

// ---------- 汇总 ----------
const summary = HEROINES.map(p => ({
  id: p.id, name: p.name, home: PLACE_CN[p.home], stageFlag: p.stageFlag, stages: (p.stages || []).map(s => s.v).join('/'),
  events: (p.events || []).length, star: p._count.star, plus: p._count.plus, winter: (p.season?.winter || []).length,
}));
const result = {
  time: new Date().toISOString(), combos, errors: errors.length, warnings: warnings.length,
  errorList: errors, warningList: warnings,
  coverage: Object.fromEntries(SPOTS_IDS.map(s => [s, [...visitedBy[s]]])),
  coverageDefault: Object.fromEntries(SPOTS_IDS.map(s => [s, [...visitedDefault[s]]])),
  gev0216, summary, stageEvidence, seasonVariety, audit: auditRows, nev: nevStats, standin: standinStats,
  starNotes: { total: starNotes.length, withHui: starNotes.filter(Boolean).length },
  people: ALL.map(p => ({ id: p.id, name: p.name, star: p._count.star, plus: p._count.plus })),
};
fs.writeFileSync(path.join(HERE, 'check_result.json'), JSON.stringify(result, null, 1));

console.log(`组合数：${combos}`);
console.log(`错误：${errors.length}　警告：${warnings.length}`);
const byKind = (list) => Object.entries(list.reduce((a, x) => (a[x.kind] = (a[x.kind] || 0) + 1, a), {})).map(([k, n]) => `${k}×${n}`).join('，');
if (errors.length) console.log('错误分类：' + byKind(errors));
if (warnings.length) console.log('警告分类：' + byKind(warnings));
console.log(`NEV ${nevStats.scheduled}/${nevStats.total} 条在标准路线上有触发时刻（另 ${nevStats.ending || 0} 条结局向按预测结局单独排时刻）；代演表 ${standinStats.rules} 条（条件代演 ${standinStats.conditional || 0} 条；代说 ${standinStats.scenes} 场、顺延 ${standinStats.defer} 场、补演步 ${standinStats.makeup || 0} 场）；运行时规则 ${standinStats.runtime || 0} 条`);
console.log(`GEV0216 串门命中 ${gev0216.hit} 次，主人在场 ${gev0216.hostOk} 次；☆ 注释带回目 ${result.starNotes.withHui}/${result.starNotes.total}；阶段抽查 ${auditRows.filter(a => a.ok).length}/${auditRows.length}`);
const show = VERBOSE ? Infinity : 40;
errors.slice(0, show).forEach(e => console.log('  ✗', e.kind, e.msg));
if (VERBOSE) warnings.forEach(w => console.log('  △', w.kind, w.msg));
process.exit(errors.length ? 1 : 0);
