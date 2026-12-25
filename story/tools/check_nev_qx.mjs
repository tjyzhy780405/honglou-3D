// ⚠ 已废弃（2026-12-18 NEV 整合）：请改用 剧本/check_all.js（统一规则：卧病只在自己住处、梦境放行、hang、上学日 cond、主管13条决定专项）。本文件只作留档，不再维护。
// 晴雯/袭人/茗烟 NEV 事件检查：node work/check_nev_qx.mjs
// 检查：字段齐全、id/owner、地点合法、天/时辰范围、季节合原著时节、requires.after 存在且无环且可达、
// 命名 flag（不得写 flagNN）、阶段值合法、cast 在场（作息 whereIs 不得 offstage/pending；sick 只能在其住处）、
// 夜里子–寅不在姑娘住处、与 cast 已有作息事件撞时辰、元春第60天后、全文无 outside。
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const Z = await import(pathToFileURL(path.join(ROOT, '作息/index.js')).href);
const FILES = [
  ['qingwen', 'nev_qingwen.js', 'NEV_qingwen'],
  ['xiren', 'nev_xiren.js', 'NEV_xiren'],
  ['mingyan', 'nev_mingyan.js', 'NEV_mingyan'],
];
const SCR = fs.readFileSync(new URL('../data/GAME_SCR_简体.txt', import.meta.url), 'utf8');
const GEV = new Set([...SCR.matchAll(/^\s*PROC\s+(\S+)/gim)].map(m => m[1].toUpperCase()));

// 原著回目 → 原著时节（按本作季节换算；正月按项目惯例归冬，见元宵第86天）
const CH_SEASON = {
  8: 'winter', 19: 'winter', 20: 'winter', 21: 'winter', 23: 'spring', 26: 'spring', 28: 'summer',
  30: 'summer', 31: 'summer', 32: 'summer', 34: 'summer', 36: 'summer', 37: 'autumn', 43: 'autumn',
  51: 'winter', 52: 'winter', 63: 'summer', 70: 'spring', 74: 'autumn',
};

const errors = [], warns = [];
const E = (id, m) => errors.push(`${id}: ${m}`);
const W = (id, m) => warns.push(`${id}: ${m}`);

const all = [];
for (const [owner, file, exp] of FILES) {
  const p = path.join(ROOT, '剧本', file);
  const txt = fs.readFileSync(p, 'utf8');
  if (/outside/i.test(txt)) E(file, '出现 outside');
  const mod = await import(pathToFileURL(p).href);
  if (!Array.isArray(mod[exp])) { E(file, `没有导出数组 ${exp}`); continue; }
  for (const ev of mod[exp]) all.push({ ...ev, _file: file, _owner: owner });
}

const byId = new Map();
const REQ = ['id', 'owner', 'cast', 'title', 'ref', 'bridge', 'when', 'at', 'room', 'requires', 'sets', 'summary', 'lines', 'choice', 'video'];
const NF = /^nf_[a-z]+_[a-z0-9_]+$/;
const NUMFLAG = /^flag\d+$/i;
const setFlags = new Set();

for (const ev of all) {
  const id = ev.id || '(无id)';
  for (const k of REQ) if (!(k in ev)) E(id, `缺字段 ${k}`);
  if (byId.has(id)) E(id, 'id 重复'); byId.set(id, ev);
  const m = /^NEV-([a-z]+)-(\d{2})$/.exec(id);
  if (!m) E(id, 'id 格式应为 NEV-<人物id>-NN');
  else if (m[1] !== ev._owner || ev.owner !== ev._owner) E(id, `owner/编号与文件不符（${ev.owner}）`);
  if (!Array.isArray(ev.cast) || !ev.cast.includes(ev.owner)) E(id, 'cast 须含 owner');
  for (const c of ev.cast || []) if (!Z.PEOPLE[c]) E(id, `cast 未知人物 ${c}`);
  if (typeof ev.bridge !== 'boolean') E(id, 'bridge 须为布尔');
  if (ev.bridge && !(ev.bridgeNote && ev.bridgeNote.length > 10)) E(id, 'bridge:true 须写 bridgeNote 理由');
  if (!Array.isArray(ev.season) || !ev.season.length) E(id, '缺 season（原著时节，与另一批 check_nev.js 对齐）');
  const chm = /第(\d+)回/.exec(ev.ref || '');
  if (!chm) E(id, 'ref 须写“第N回”');
  if (!Z.PLACE_IDS.includes(ev.at)) E(id, `地点不合法 ${ev.at}`);
  const w = ev.when || {};
  const okDay = d => Number.isInteger(d) && d >= 1 && d <= 90;
  if (!okDay(w.dayMin) || !okDay(w.dayMax) || w.dayMin > w.dayMax) E(id, `天数不合法 ${w.dayMin}–${w.dayMax}`);
  if (!Array.isArray(w.hours) || !w.hours.length || w.hours.some(h => !Number.isInteger(h) || h < 0 || h > 11)) E(id, `时辰不合法 ${w.hours}`);
  if (!('weather' in w)) E(id, 'when.weather 缺');
  // 季节
  if (chm && okDay(w.dayMin) && okDay(w.dayMax)) {
    const want = CH_SEASON[+chm[1]];
    if (!want) E(id, `第${chm[1]}回 未登记原著时节（检查表需补）`);
    else if (Array.isArray(ev.season) && !ev.season.includes(want)) E(id, `season 字段 ${ev.season} 与第${chm[1]}回时节 ${want} 不符`);
    else for (let d = w.dayMin; d <= w.dayMax; d++) if (Z.seasonOf(d) !== want) { E(id, `第${d}天是${Z.SEASON_CN[Z.seasonOf(d)]}，原著第${chm[1]}回是${Z.SEASON_CN[want]}`); break; }
  }
  // 对白
  if (!Array.isArray(ev.lines) || ev.lines.length < 6 || ev.lines.length > 14) E(id, `对白 ${ev.lines?.length} 句，应 6–14`);
  for (const l of ev.lines || []) if (!Array.isArray(l) || l.length !== 2 || !l[0] || !l[1]) E(id, `对白格式错 ${JSON.stringify(l)}`);
  // 选项
  if (ev.choice !== null) {
    const c = ev.choice;
    if (!c || !c.prompt || !Array.isArray(c.options) || c.options.length < 1 || c.options.length > 2) E(id, 'choice 须有 prompt 与 1–2 个选项');
    for (const o of c?.options || []) { if (!o.text) E(id, '选项缺 text'); for (const k of Object.keys(o.sets || {})) { checkSetKey(id, ev, k); setFlags.add(k); } }
  }
  for (const k of Object.keys(ev.sets || {})) { checkSetKey(id, ev, k); setFlags.add(k); }
  // requires
  const r = ev.requires || {};
  for (const k of ['stage', 'favor', 'flags', 'after']) if (!(k in r)) E(id, `requires 缺 ${k}`);
  for (const [who, vals] of Object.entries(r.stage || {})) {
    const p = Z.PEOPLE[who];
    if (!p?.stageFlag) { E(id, `requires.stage ${who} 没有阶段 flag`); continue; }
    const legal = new Set((p.stages || []).map(s => s.v));
    for (const v of vals) if (!legal.has(v)) E(id, `requires.stage ${who}=${v} 不在作息阶段表`);
  }
  for (const k of Object.keys(r.flags || {})) if (NUMFLAG.test(k)) W(id, `requires.flags 读数字 flag ${k}（允许只读，确认含义）`); else if (!NF.test(k)) E(id, `requires.flags 名不合规 ${k}`);
  // 夜里
  if (w.hours?.some(h => h <= 2) && Z.GIRL_HOMES.includes(ev.at)) E(id, '子–寅在姑娘住处（宝玉/男子在场）');
  if (ev.cast?.includes('yuanchun') && w.dayMax > 60) E(id, '元春第60天后不在场');
  // cast 在场
  for (const c of ev.cast || []) {
    if (c === 'baoyu') continue;
    const p = Z.PEOPLE[c]; if (!p) continue;
    for (let d = Math.max(1, w.dayMin); d <= Math.min(90, w.dayMax); d++) for (const h of w.hours || []) {
      if (!Number.isInteger(h) || h < 0 || h > 11) continue;
      const r2 = Z.whereIs(c, { day: d, hour: h });
      if (r2.status === 'offstage' || r2.status === 'pending') E(id, `${p.short} 第${d}天${Z.HOURS_CN[h]}时 ${r2.status}`);
      if (r2.status === 'sick' && ev.at !== p.home) E(id, `${p.short} 第${d}天卧病，事件却不在其住处`);
      if (h <= 2 && (p.role === 'male' || p.role === 'elder') && Z.GIRL_HOMES.includes(ev.at)) E(id, `${p.short} 子–寅在姑娘住处`);
    }
    // 与已有作息事件撞时辰
    for (const x of p.events || []) {
      let d0, d1; if (x.day) d0 = d1 = x.day; else if (x.days) [d0, d1] = String(x.days).split('..').map(Number); else continue;
      if (x.cond && Object.keys(x.cond).length) continue; // 有条件的原作事件（如阶段限定）只提示
      const dayHit = !(d1 < w.dayMin || d0 > w.dayMax);
      const hourHit = (w.hours || []).some(h => h >= x.from && h <= x.to);
      if (dayHit && hourHit && w.dayMin === w.dayMax) E(id, `与 ${p.short} 已有作息事件（第${x.day ?? x.days}天 ${x.act}）同时辰`);
      else if (dayHit && hourHit) W(id, `窗口内有 ${p.short} 已有作息事件（第${x.day ?? x.days}天 ${x.act}），该天该时辰需避开`);
    }
  }
}
function checkSetKey(id, ev, k) {
  if (NUMFLAG.test(k)) E(id, `写入数字 flag ${k}（禁止）`);
  else if (!NF.test(k)) E(id, `命名 flag 不合规 ${k}`);
  else if (!k.startsWith(`nf_${ev.owner}_`)) E(id, `写入别人的命名 flag ${k}（应 nf_${ev.owner}_*）`);
}
// requires.flags 必须有人写
for (const ev of all) for (const k of Object.keys(ev.requires?.flags || {})) if (NF.test(k) && !setFlags.has(k)) E(ev.id, `requires.flags ${k} 没有任何事件写入`);
// after：存在、可达、无环
for (const ev of all) for (const a of ev.requires?.after || []) {
  if (byId.has(a)) { const b = byId.get(a); if (b.when.dayMin > ev.when.dayMax) E(ev.id, `after ${a} 最早第${b.when.dayMin}天，晚于本事件最晚第${ev.when.dayMax}天`); }
  else if (/^GEV/i.test(a)) { if (!GEV.has(a.toUpperCase())) E(ev.id, `after ${a} 在 GAME_SCR 中不存在`); }
  else E(ev.id, `after ${a} 不存在`);
}
const state = new Map();
function dfs(id, stack) {
  if (state.get(id) === 1) { E(id, `after 成环：${[...stack, id].join(' → ')}`); return; }
  if (state.get(id) === 2) return;
  state.set(id, 1);
  for (const a of byId.get(id)?.requires?.after || []) if (byId.has(a)) dfs(a, [...stack, id]);
  state.set(id, 2);
}
for (const id of byId.keys()) dfs(id, []);
// 同一人同一天时辰两条 NEV 撞车
for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
  const a = all[i], b = all[j];
  const common = a.cast.filter(c => b.cast.includes(c)); if (!common.length) continue;
  const dayHit = !(a.when.dayMax < b.when.dayMin || b.when.dayMax < a.when.dayMin);
  const hourHit = a.when.hours.some(h => b.when.hours.includes(h));
  if (dayHit && hourHit) W(`${a.id}×${b.id}`, `同为 ${common.join(',')} 的窗口有重叠（运行时按先后触发即可）`);
}

const count = {}; for (const ev of all) count[ev._owner] = (count[ev._owner] || 0) + 1;
const out = { errors, warns, count, total: all.length };
fs.writeFileSync(path.join(ROOT, 'work/check_nev_qx_result.json'), JSON.stringify(out, null, 2));
console.log(`事件 ${all.length} 条`, count);
console.log(`错误 ${errors.length}`); errors.forEach(e => console.log('  ✗', e));
console.log(`提示 ${warns.length}`); warns.forEach(e => console.log('  ·', e));
process.exitCode = errors.length ? 1 : 0;
