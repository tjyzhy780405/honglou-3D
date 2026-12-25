// ⚠ 已废弃（2026-12-18 NEV 整合）：请改用 剧本/check_all.js（统一规则：卧病只在自己住处、梦境放行、hang、上学日 cond、主管13条决定专项）。本文件只作留档，不再维护。
// NEV 补写事件检查（宝钗/鸳鸯 + 紫鹃/莺儿/香菱/平儿/探春/惜春 这一批）  2026-12-18
// 用法：cd 剧本 && node check_nev.js            （只读作息包，不改动）
//       node check_nev.js --all                 （把目录里全部 nev_*.js 都纳入，便于整合阶段复用）
// 检查：字段齐全、编号格式、owner/cast/hang 合法、地点合法、天 1–90 / 时辰 0–11、季节合时节、
//       回目格式、bridge 写理由、命名 flag（nf_<owner>_*，不写 flag00–99）、requires.flags 有来源、
//       requires.after 存在且无环且时间上可先发生、requires.stage 取值见于作息阶段表、
//       全文无 outside、对白 6–14 句、choice ≤2 项、子–寅不在姑娘住处、
//       当事人在窗口内不处于 offstage/sick/pending（用 作息/index.js 的 whereIs 逐天逐时辰算）、
//       与当事人已有当天事件（作息 events）撞时撞地、NEV 之间同人撞时。
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { PEOPLE, PLACE_IDS, GIRL_HOMES, whereIs, seasonOf } from '../作息/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const MINE = ['baochai', 'yuanyang', 'zijuan', 'yinger', 'xiangling', 'pinger', 'tanchun', 'xichun'];
const SUPPORT_HANG = { zijuan: 'daiyu', yinger: 'baochai', xiangling: 'baochai', pinger: 'xifeng', tanchun: null, xichun: null };
const BLOCK = new Set(['offstage', 'sick', 'pending']);
const all = process.argv.includes('--all');

const files = readdirSync(here).filter(f => /^nev_\w+\.js$/.test(f))
  .filter(f => all || MINE.includes(f.slice(4, -3)));

const errors = [], warns = [], infos = [];
const E = (id, m) => errors.push(`${id}: ${m}`);
const W = (id, m) => warns.push(`${id}: ${m}`);

const EVS = [];
for (const f of files) {
  const who = f.slice(4, -3);
  const mod = await import(pathToFileURL(path.join(here, f)).href);
  const arr = mod['NEV_' + who];
  if (!Array.isArray(arr)) { E(f, `没有导出 NEV_${who}`); continue; }
  if (JSON.stringify(arr).includes('outside')) E(f, '出现 outside');
  for (const ev of arr) EVS.push({ ...ev, _file: f, _who: who });
}
const BYID = Object.fromEntries(EVS.map(e => [e.id, e]));

const REQ = ['id', 'owner', 'cast', 'title', 'ref', 'bridge', 'season', 'when', 'at', 'room', 'requires', 'sets', 'summary', 'lines', 'choice', 'video'];
const stageVals = id => (PEOPLE[id]?.stages || []).map(s => s.v);
const daysOf = ev => { const a = []; for (let d = ev.when.dayMin; d <= ev.when.dayMax; d++) a.push(d); return a; };
const flagSetters = {};
for (const ev of EVS) {
  for (const k of Object.keys(ev.sets || {})) (flagSetters[k] ||= []).push(ev.id);
  for (const o of ev.choice?.options || []) for (const k of Object.keys(o.sets || {})) (flagSetters[k] ||= []).push(ev.id);
}

const seen = new Set();
for (const ev of EVS) {
  const id = ev.id || '(无id)';
  for (const k of REQ) if (!(k in ev)) E(id, `缺字段 ${k}`);
  if (seen.has(id)) E(id, '编号重复'); seen.add(id);
  if (!/^NEV-[a-z]+-\d{2}$/.test(id)) E(id, '编号格式应为 NEV-<人物id>-NN');
  if (ev.owner !== ev._who) E(id, `owner=${ev.owner} 与文件 ${ev._file} 不符`);
  if (!id.startsWith(`NEV-${ev.owner}-`)) E(id, '编号里的人物 id 与 owner 不符');
  if (!PEOPLE[ev.owner]) E(id, `owner ${ev.owner} 不在作息名册`);
  // cast / hang
  if (!Array.isArray(ev.cast) || !ev.cast.length) E(id, 'cast 为空');
  for (const c of ev.cast || []) if (!PEOPLE[c]) E(id, `cast ${c} 不在作息名册`);
  if (!(ev.cast || []).includes(ev.owner)) E(id, 'cast 不含 owner');
  if (ev.owner in SUPPORT_HANG) {
    if (!('hang' in ev)) E(id, '配角事件缺 hang（挂在哪位姑娘线上）');
    else if (ev.hang !== SUPPORT_HANG[ev.owner]) E(id, `hang 应为 ${SUPPORT_HANG[ev.owner]}`);
    else if (ev.hang && !ev.cast.includes(ev.hang)) W(id, `姑娘 ${ev.hang} 本场不出场（cast 未列，靠 hang 挂线）`);
  }
  // 时间地点
  const w = ev.when || {};
  if (!(Number.isInteger(w.dayMin) && Number.isInteger(w.dayMax) && w.dayMin >= 1 && w.dayMax <= 90 && w.dayMin <= w.dayMax)) E(id, '天数窗口不合法（1–90）');
  if (!Array.isArray(w.hours) || !w.hours.length || w.hours.some(h => !Number.isInteger(h) || h < 0 || h > 11)) E(id, '时辰不合法（0–11）');
  if (!PLACE_IDS.includes(ev.at)) E(id, `地点 ${ev.at} 不在园中 22 处`);
  if (!ev.room) E(id, 'room 为空');
  // 季节
  if (!Array.isArray(ev.season) || !ev.season.length) E(id, '未写 season（原著时节）');
  else for (const d of daysOf(ev)) if (!ev.season.includes(seasonOf(d))) { E(id, `第${d}天是${seasonOf(d)}，不合原著时节 ${ev.season.join('/')}`); break; }
  // 回目、桥段
  if (!/第\d+回/.test(ev.ref || '')) E(id, 'ref 未写“第N回”');
  if (typeof ev.bridge !== 'boolean') E(id, 'bridge 须为 true/false');
  if (ev.bridge && !ev.bridgeNote) E(id, 'bridge:true 但未写理由 bridgeNote');
  // flag
  const flagKeys = [...Object.keys(ev.sets || {}), ...(ev.choice?.options || []).flatMap(o => Object.keys(o.sets || {}))];
  for (const k of flagKeys) {
    if (/^flag\d+$/i.test(k)) E(id, `写入数字 flag ${k}`);
    else if (!k.startsWith(`nf_${ev.owner}_`)) E(id, `flag ${k} 应以 nf_${ev.owner}_ 开头`);
  }
  if (!Object.keys(ev.sets || {}).length) W(id, 'sets 为空（没有留下任何命名 flag）');
  const rq = ev.requires || {};
  for (const k of ['stage', 'favor', 'flags', 'after']) if (!(k in rq)) E(id, `requires 缺 ${k}`);
  for (const k of Object.keys(rq.flags || {})) {
    if (!/^nf_\w+$/.test(k)) E(id, `requires.flags ${k} 不是命名 flag`);
    else if (!flagSetters[k]) E(id, `requires.flags ${k} 没有任何事件会写它`);
  }
  for (const [who, vals] of Object.entries(rq.stage || {})) {
    if (!PEOPLE[who]?.stageFlag) { E(id, `requires.stage 的 ${who} 没有阶段 flag`); continue; }
    const ok = stageVals(who);
    if (!Array.isArray(vals) || !vals.length) E(id, `requires.stage.${who} 应为非空取值列表`);
    else for (const v of vals) if (!ok.includes(v)) E(id, `requires.stage.${who} 取值 ${v} 不在作息阶段表 [${ok}]`);
  }
  for (const a of rq.after || []) {
    if (!BYID[a]) E(id, `requires.after ${a} 不存在`);
    else if (BYID[a].when.dayMin > ev.when.dayMax) E(id, `requires.after ${a} 最早第${BYID[a].when.dayMin}天，晚于本事件最晚第${ev.when.dayMax}天`);
  }
  // 对白、选项
  if (!Array.isArray(ev.lines) || ev.lines.length < 6 || ev.lines.length > 14) E(id, `对白 ${ev.lines?.length} 句，应 6–14`);
  for (const l of ev.lines || []) if (!Array.isArray(l) || l.length !== 2 || !l[0] || !l[1]) { E(id, '对白格式应为 [说话人, 句子]'); break; }
  if (ev.choice) {
    if (!ev.choice.prompt || !Array.isArray(ev.choice.options) || !ev.choice.options.length || ev.choice.options.length > 2) E(id, 'choice 须有 prompt 与 1–2 个选项');
  }
  // 夜里不在姑娘住处（宝玉是玩家，事件默认在场）
  if (GIRL_HOMES.includes(ev.at) && (w.hours || []).some(h => h <= 2)) E(id, `子–寅时在姑娘住处 ${ev.at}`);
  for (const c of ev.cast || []) {
    const r = PEOPLE[c]?.role;
    if ((r === 'male' || r === 'elder' && ['jiashe', 'jiazheng', 'jiajing', 'jiadairu'].includes(c)) && GIRL_HOMES.includes(ev.at) && (w.hours || []).some(h => h <= 2)) E(id, `男子 ${c} 子–寅时在姑娘住处`);
  }
}

// after 无环
const color = {};
function dfs(id, stack) {
  color[id] = 1;
  for (const a of BYID[id]?.requires?.after || []) {
    if (!BYID[a]) continue;
    if (color[a] === 1) { E(id, `requires.after 成环：${[...stack, id, a].join(' → ')}`); continue; }
    if (!color[a]) dfs(a, [...stack, id]);
  }
  color[id] = 2;
}
for (const ev of EVS) if (!color[ev.id]) dfs(ev.id, []);

// 逐天逐时辰：当事人是否被挡（offstage/sick/pending）、是否撞已有当天事件
const validWhen = ev => { const w = ev.when || {}; return Number.isInteger(w.dayMin) && Number.isInteger(w.dayMax) && w.dayMin >= 1 && w.dayMax <= 90 && w.dayMin <= w.dayMax
  && Array.isArray(w.hours) && w.hours.length && w.hours.every(h => Number.isInteger(h) && h >= 0 && h <= 11); };
for (const ev of EVS) {
  if (!validWhen(ev) || !Array.isArray(ev.cast) || ev.cast.some(c => !PEOPLE[c])) continue;   // 已报错，跳过逐时段计算
  const rqs = Object.fromEntries(Object.entries(ev.requires?.stage || {}).filter(([k, v]) => Array.isArray(v) && v.length));
  // 阶段组合：每个有要求的人轮流取遍自己的允许值，其他人取各自第一个允许值
  const base = Object.fromEntries(Object.entries(rqs).map(([k, v]) => [k, v[0]]));
  const combos = [base];
  for (const [k, vals] of Object.entries(rqs)) for (const v of vals.slice(1)) combos.push({ ...base, [k]: v });
  const slots = [];
  for (const d of daysOf(ev)) for (const h of ev.when.hours) slots.push([d, h]);
  for (const c of ev.cast) {
    let blockedAll = 0, blockedSome = 0, evClash = 0, clashNote = '';
    for (const [d, h] of slots) {
      let blockedHere = 0;
      for (const st of combos) {
        const r = whereIs(c, { day: d, hour: h, weather: ev.when.weather || 'clear', stage: st });
        if (BLOCK.has(r.status)) blockedHere++;
      }
      if (blockedHere === combos.length) blockedAll++; else if (blockedHere) blockedSome++;
      const r0 = whereIs(c, { day: d, hour: h, weather: ev.when.weather || 'clear', stage: base });
      if (r0.layer === 'event' && r0.place !== ev.at) { evClash++; clashNote = `第${d}天${'子丑寅卯辰巳午未申酉戌亥'[h]}时已有当天事件在${r0.place}（${(r0.note || '').slice(0, 30)}）`; }
    }
    if (blockedAll === slots.length) E(ev.id, `${c} 在整个窗口都处于不在场/卧病/待引见`);
    else if (blockedAll || blockedSome) W(ev.id, `${c} 在 ${blockedAll + blockedSome}/${slots.length} 个时段可能不在场/卧病（requires 已限定，可接受时请确认）`);
    if (evClash === slots.length) E(ev.id, `${c} 整个窗口都撞已有当天事件：${clashNote}`);
    else if (evClash) W(ev.id, `${c} 有 ${evClash}/${slots.length} 个时段撞已有当天事件：${clashNote}`);
  }
}

// NEV 之间：同一人同一时段在两处
const occ = {};
for (const ev of EVS.filter(validWhen)) for (const d of daysOf(ev)) for (const h of ev.when.hours) for (const c of ev.cast) (occ[`${c}|${d}|${h}`] ||= []).push(ev);
const pairSeen = new Set();
for (const [k, list] of Object.entries(occ)) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.at === b.at) continue;
    const key = [a.id, b.id, k.split('|')[0]].join('~');
    if (pairSeen.has(key)) continue; pairSeen.add(key);
    const span = (e) => daysOf(e).length * e.when.hours.length;
    const msg = `${k.split('|')[0]} 与 ${b.id} 时段重叠（如第${k.split('|')[1]}天时辰${k.split('|')[2]}），地点不同`;
    if (span(a) === 1 && span(b) === 1) E(a.id, msg); else W(a.id, msg);
  }
}

// 汇总
const byOwner = {};
for (const ev of EVS) (byOwner[ev.owner] ||= []).push(ev);
for (const [o, list] of Object.entries(byOwner)) infos.push(`${o}: ${list.length} 条`);
console.log(`NEV 检查：${files.length} 个文件，${EVS.length} 条事件（${infos.join('，')}）`);
console.log(`错误 ${errors.length}`); for (const e of errors) console.log('  ✗ ' + e);
console.log(`提示 ${warns.length}`); for (const w of warns) console.log('  · ' + w);
process.exitCode = errors.length ? 1 : 0;
