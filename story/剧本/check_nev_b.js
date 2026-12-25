// ⚠ 已废弃（2026-12-18 NEV 整合）：请改用 剧本/check_all.js（统一规则：卧病只在自己住处、梦境放行、hang、上学日 cond、主管13条决定专项）。本文件只作留档，不再维护。
// NEV 补写事件检查（秦可卿/李纨/元春/迎春/妙玉 + 司棋/贾兰 这一批）  2026-12-18
// 用法：cd 剧本 && node check_nev_b.js          （只读作息包与其他 nev 文件，不改动任何东西）
//       node check_nev_b.js --all                （把目录里全部 nev_*.js 都按本规则检查）
// 字段约定与 check_nev.js 一致（season 为数组、bridge:true 写 bridgeNote、配角写 hang），另外：
//   dream:true + offstageOk  梦境事件：当事人全程 offstage 也允许（可卿只在宝玉梦中出现）
//   baoyuPresent:false + cutscene  宝玉不在场的过场：子–寅在姑娘住处只要求 cast 里没有男子
//   when.dayMod: [m, r]       只在 day mod m = r 的日子触发（逐时段检查时按此过滤）
//   requires.gameFlags        只读游戏原 flag（键须为 flagNN），不写入
// 检查：字段齐全、编号格式、owner/cast/hang、地点合法、天 1–90/时辰 0–11、季节合时节、回目、bridgeNote、
//       命名 flag（nf_<owner>_*，不写 flagNN）、requires.flags 有来源、after 存在/无环/时间可先发生、
//       requires.stage 取值、全文无 outside、对白 6–14、choice ≤2、子–寅不在姑娘住处、
//       当事人 offstage/sick/pending（whereIs 逐天逐时辰）、元春第60天后、撞已有当天事件、本批 NEV 之间同人撞时。
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { PEOPLE, PLACE_IDS, GIRL_HOMES, whereIs, seasonOf } from '../作息/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const MINE = ['qinkeqing', 'liwan', 'yuanchun', 'yingchun', 'miaoyu', 'siqi', 'jialan'];
const SUPPORT_HANG = { siqi: 'yingchun', jialan: 'liwan' };
const MALE = new Set(['baoyu', 'jialan', 'qinzhong', 'jiazheng', 'jiashe', 'jiajing', 'jialian', 'jiadairu', 'jiayucun', 'jiarui',
  'xuepan', 'sunshaozu', 'liuxianglian', 'baoyong', 'miaomiao', 'mingyan']);
// 可卿 flag33 在游戏里按 1、2、3… 递增（GEV1103–1111 都是 flag33+1），作息阶段表只列代表值，这里放宽到 0–8 与 99
const STAGE_EXTRA = { qinkeqing: [0, 1, 2, 3, 4, 5, 6, 7, 8, 99] };
const BLOCK = new Set(['offstage', 'sick', 'pending']);
const HZ = '子丑寅卯辰巳午未申酉戌亥';
const all = process.argv.includes('--all');

const allFiles = readdirSync(here).filter(f => /^nev_\w+\.js$/.test(f));
const errors = [], warns = [], infos = [];
const E = (id, m) => errors.push(`${id}: ${m}`);
const W = (id, m) => warns.push(`${id}: ${m}`);

const ALLEVS = [];
for (const f of allFiles) {
  const who = f.slice(4, -3);
  let mod;
  try { mod = await import(pathToFileURL(path.join(here, f)).href); } catch (e) { if (all || MINE.includes(who)) E(f, `载入失败：${e.message}`); continue; }
  const arr = mod['NEV_' + who];
  if (!Array.isArray(arr)) { if (all || MINE.includes(who)) E(f, `没有导出 NEV_${who}`); continue; }
  if ((all || MINE.includes(who)) && JSON.stringify(arr).includes('outside')) E(f, '出现 outside');
  for (const ev of arr) ALLEVS.push({ ...ev, _file: f, _who: who });
}
const EVS = ALLEVS.filter(e => all || MINE.includes(e._who));
const BYID = Object.fromEntries(ALLEVS.map(e => [e.id, e]));
const flagSetters = {};
for (const ev of ALLEVS) {
  for (const k of Object.keys(ev.sets || {})) (flagSetters[k] ||= []).push(ev.id);
  for (const o of ev.choice?.options || []) for (const k of Object.keys(o.sets || {})) (flagSetters[k] ||= []).push(ev.id);
}

const REQ = ['id', 'owner', 'cast', 'title', 'ref', 'bridge', 'season', 'when', 'at', 'room', 'requires', 'sets', 'summary', 'lines', 'choice', 'video'];
const stageVals = id => STAGE_EXTRA[id] || (PEOPLE[id]?.stages || []).map(s => s.v);
const daysOf = ev => { const a = []; for (let d = ev.when.dayMin; d <= ev.when.dayMax; d++) if (!ev.when.dayMod || d % ev.when.dayMod[0] === ev.when.dayMod[1]) a.push(d); return a; };
const validWhen = ev => { const w = ev.when || {}; return Number.isInteger(w.dayMin) && Number.isInteger(w.dayMax) && w.dayMin >= 1 && w.dayMax <= 90 && w.dayMin <= w.dayMax
  && Array.isArray(w.hours) && w.hours.length && w.hours.every(h => Number.isInteger(h) && h >= 0 && h <= 11); };

const seen = new Set();
for (const ev of EVS) {
  const id = ev.id || '(无id)';
  for (const k of REQ) if (!(k in ev)) E(id, `缺字段 ${k}`);
  if (seen.has(id)) E(id, '编号重复'); seen.add(id);
  if (ALLEVS.filter(e => e.id === id).length > 1) E(id, '与其他 nev 文件编号重复');
  if (!/^NEV-[a-z]+-\d{2}$/.test(id)) E(id, '编号格式应为 NEV-<人物id>-NN');
  if (ev.owner !== ev._who) E(id, `owner=${ev.owner} 与文件 ${ev._file} 不符`);
  if (!id.startsWith(`NEV-${ev.owner}-`)) E(id, '编号里的人物 id 与 owner 不符');
  if (!PEOPLE[ev.owner]) E(id, `owner ${ev.owner} 不在作息名册`);
  if (!Array.isArray(ev.cast) || !ev.cast.length) E(id, 'cast 为空');
  for (const c of ev.cast || []) if (!PEOPLE[c]) E(id, `cast ${c} 不在作息名册`);
  if (!(ev.cast || []).includes(ev.owner)) E(id, 'cast 不含 owner');
  if (ev.owner in SUPPORT_HANG) {
    if (ev.hang !== SUPPORT_HANG[ev.owner]) E(id, `配角事件 hang 应为 ${SUPPORT_HANG[ev.owner]}`);
    if (!(ev.cast || []).includes(SUPPORT_HANG[ev.owner])) E(id, `配角事件 cast 应含其姑娘 ${SUPPORT_HANG[ev.owner]}`);
  }
  const w = ev.when || {};
  if (!(Number.isInteger(w.dayMin) && Number.isInteger(w.dayMax) && w.dayMin >= 1 && w.dayMax <= 90 && w.dayMin <= w.dayMax)) E(id, '天数窗口不合法（1–90）');
  if (!Array.isArray(w.hours) || !w.hours.length || w.hours.some(h => !Number.isInteger(h) || h < 0 || h > 11)) E(id, '时辰不合法（0–11）');
  if (w.weather != null && !['clear', 'rain'].includes(w.weather)) E(id, `weather ${w.weather} 只能是 null/clear/rain`);
  if (w.dayMod && !(Array.isArray(w.dayMod) && w.dayMod.length === 2)) E(id, 'when.dayMod 应为 [m, r]');
  if (!PLACE_IDS.includes(ev.at)) E(id, `地点 ${ev.at} 不在园中 22 处`);
  if (!ev.room) E(id, 'room 为空');
  if (validWhen(ev) && !daysOf(ev).length) E(id, '窗口内没有符合 dayMod 的日子');
  if (!Array.isArray(ev.season) || !ev.season.length) E(id, '未写 season（原著时节，数组）');
  else if (validWhen(ev)) for (const d of daysOf(ev)) if (!ev.season.includes(seasonOf(d))) { E(id, `第${d}天是${seasonOf(d)}，不合原著时节 ${ev.season.join('/')}`); break; }
  if (!/第\d+回/.test(ev.ref || '')) E(id, 'ref 未写“第N回”');
  if (typeof ev.bridge !== 'boolean') E(id, 'bridge 须为 true/false');
  if (ev.bridge && !ev.bridgeNote) E(id, 'bridge:true 但未写理由 bridgeNote');
  if (ev.dream && !ev.offstageOk) E(id, 'dream:true 须写 offstageOk 理由');
  if (ev.baoyuPresent === false && !ev.cutscene) E(id, 'baoyuPresent:false 须写 cutscene 说明');
  // flag
  const flagKeys = [...Object.keys(ev.sets || {}), ...(ev.choice?.options || []).flatMap(o => Object.keys(o.sets || {}))];
  for (const k of flagKeys) {
    if (/^flag\d+$/i.test(k)) E(id, `写入数字 flag ${k}`);
    else if (!new RegExp(`^nf_${ev.owner}_[a-z0-9_]+$`).test(k)) E(id, `flag ${k} 应为 nf_${ev.owner}_<名>`);
  }
  const allSetVals = [...Object.values(ev.sets || {}), ...(ev.choice?.options || []).flatMap(o => Object.values(o.sets || {}))];
  if (allSetVals.some(v => !(typeof v === 'boolean' || typeof v === 'number'))) E(id, '命名 flag 的值须为数值或布尔');
  if (!Object.keys(ev.sets || {}).length) W(id, 'sets 为空');
  const rq = ev.requires || {};
  for (const k of ['stage', 'favor', 'flags', 'after']) if (!(k in rq)) E(id, `requires 缺 ${k}`);
  for (const k of Object.keys(rq.flags || {})) {
    if (!/^nf_[a-z]+_[a-z0-9_]+$/.test(k)) E(id, `requires.flags ${k} 不是命名 flag`);
    else if (!flagSetters[k]) E(id, `requires.flags ${k} 没有任何事件会写它`);
  }
  for (const k of Object.keys(rq.gameFlags || {})) if (!/^flag\d\d$/.test(k)) E(id, `requires.gameFlags 键 ${k} 应为 flagNN`);
  for (const [who, vals] of Object.entries(rq.stage || {})) {
    if (!PEOPLE[who]?.stageFlag) { E(id, `requires.stage 的 ${who} 没有阶段 flag`); continue; }
    const ok = stageVals(who);
    if (!Array.isArray(vals) || !vals.length) E(id, `requires.stage.${who} 应为非空取值列表`);
    else for (const v of vals) if (!ok.includes(v)) E(id, `requires.stage.${who} 取值 ${v} 不在作息阶段表 [${ok}]`);
  }
  for (const a of rq.after || []) {
    if (!BYID[a]) E(id, `requires.after ${a} 不存在`);
    else if (BYID[a].when?.dayMin > ev.when.dayMax) E(id, `requires.after ${a} 最早第${BYID[a].when.dayMin}天，晚于本事件最晚第${ev.when.dayMax}天`);
  }
  if (!Array.isArray(ev.lines) || ev.lines.length < 6 || ev.lines.length > 14) E(id, `对白 ${ev.lines?.length} 句，应 6–14`);
  for (const l of ev.lines || []) if (!Array.isArray(l) || l.length !== 2 || !l[0] || !l[1]) { E(id, '对白格式应为 [说话人, 句子]'); break; }
  if (ev.choice && (!ev.choice.prompt || !Array.isArray(ev.choice.options) || !ev.choice.options.length || ev.choice.options.length > 2)) E(id, 'choice 须有 prompt 与 1–2 个选项');
  // 夜里（子–寅）男子不在姑娘住处
  if (GIRL_HOMES.includes(ev.at) && (w.hours || []).some(h => h <= 2)) {
    const men = (ev.cast || []).filter(c => MALE.has(c));
    if (ev.baoyuPresent !== false) E(id, `子–寅时在姑娘住处 ${ev.at}（宝玉在场）`);
    if (men.length) E(id, `子–寅时男子 ${men.join('、')} 在姑娘住处 ${ev.at}`);
  }
  // 元春第60天后不在场
  if ((ev.cast || []).includes('yuanchun') && w.dayMax > 60) E(id, '元春第60天后不在场');
}

// after 无环（含其他文件里的事件）
const color = {};
function dfs(id, stack) {
  color[id] = 1;
  for (const a of BYID[id]?.requires?.after || []) {
    if (!BYID[a]) continue;
    if (color[a] === 1) { if (EVS.some(e => e.id === id)) E(id, `requires.after 成环：${[...stack, id, a].join(' → ')}`); continue; }
    if (!color[a]) dfs(a, [...stack, id]);
  }
  color[id] = 2;
}
for (const ev of ALLEVS) if (!color[ev.id]) dfs(ev.id, []);

// 逐天逐时辰
for (const ev of EVS) {
  if (!validWhen(ev) || !Array.isArray(ev.cast) || ev.cast.some(c => !PEOPLE[c])) continue;
  const rqs = Object.fromEntries(Object.entries(ev.requires?.stage || {}).filter(([, v]) => Array.isArray(v) && v.length));
  const base = Object.fromEntries(Object.entries(rqs).map(([k, v]) => [k, v[0]]));
  const combos = [base];
  for (const [k, vals] of Object.entries(rqs)) for (const v of vals.slice(1)) combos.push({ ...base, [k]: v });
  const slots = [];
  for (const d of daysOf(ev)) for (const h of ev.when.hours) slots.push([d, h]);
  for (const c of ev.cast) {
    let blockedAll = 0, blockedSome = 0, evClash = 0, clashNote = '', blockNote = '';
    for (const [d, h] of slots) {
      let blockedHere = 0;
      for (const st of combos) {
        const r = whereIs(c, { day: d, hour: h, weather: ev.when.weather || 'clear', stage: st });
        if (BLOCK.has(r.status)) { blockedHere++; blockNote = `第${d}天${HZ[h]}时 ${r.status}（阶段 ${JSON.stringify(st)}）`; }
      }
      if (blockedHere === combos.length) blockedAll++; else if (blockedHere) blockedSome++;
      const r0 = whereIs(c, { day: d, hour: h, weather: ev.when.weather || 'clear', stage: base });
      if (r0.layer === 'event' && r0.place !== ev.at) { evClash++; clashNote = `第${d}天${HZ[h]}时已有当天事件在${r0.place}（${(r0.note || '').slice(0, 30)}）`; }
    }
    const excused = ev.dream && ev.offstageOk;
    if (blockedAll || blockedSome) {
      if (excused) infos.push(`${ev.id}: ${c} 全程不在场，按梦境放行（${ev.offstageOk.slice(0, 24)}…）`);
      else if (blockedAll) E(ev.id, `${c} 在 ${blockedAll}/${slots.length} 个时段一定不在场/卧病：${blockNote}`);
      else W(ev.id, `${c} 在 ${blockedSome}/${slots.length} 个时段、部分阶段组合下不在场：${blockNote}`);
    }
    if (evClash === slots.length) E(ev.id, `${c} 整个窗口都撞已有当天事件：${clashNote}`);
    else if (evClash) W(ev.id, `${c} 有 ${evClash}/${slots.length} 个时段撞已有当天事件（触发时自然让开）：${clashNote}`);
  }
}

// NEV 之间（本批 + 已存在的其他批）：同一人同一时段在两处
const occ = {};
for (const ev of ALLEVS.filter(e => validWhen(e) && Array.isArray(e.cast))) for (const d of daysOf(ev)) for (const h of ev.when.hours) for (const c of ev.cast) (occ[`${c}|${d}|${h}`] ||= []).push(ev);
const pairSeen = new Set();
for (const [k, list] of Object.entries(occ)) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.at === b.at && !(a.dream || b.dream)) continue;
    if (!EVS.includes(a) && !EVS.includes(b)) continue;
    const [who, d, h] = k.split('|');
    const key = [a.id, b.id, who].sort().join('~');
    if (pairSeen.has(key)) continue; pairSeen.add(key);
    const span = e => daysOf(e).length * e.when.hours.length;
    const msg = `${who} 与 ${b.id} 时段重叠（如第${d}天${HZ[h]}时），${a.at === b.at ? '同地' : '地点不同'}`;
    const mine = EVS.includes(a) ? a : b;
    if (span(a) === 1 && span(b) === 1) E(mine.id, `${a.id} ${msg}`); else W(mine.id, `${a.id} ${msg}`);
  }
}

const byOwner = {};
for (const ev of EVS) (byOwner[ev.owner] ||= []).push(ev);
console.log(`NEV 检查（本批）：${Object.keys(byOwner).length} 人，${EVS.length} 条事件（${Object.entries(byOwner).map(([o, l]) => `${o} ${l.length}`).join('，')}）`);
console.log(`错误 ${errors.length}`); for (const e of errors) console.log('  ✗ ' + e);
console.log(`提示 ${warns.length}`); for (const x of warns) console.log('  · ' + x);
console.log(`说明 ${infos.length}`); for (const x of infos) console.log('  i ' + x);
process.exitCode = errors.length ? 1 : 0;
