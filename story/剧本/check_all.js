// NEV 补写事件 · 统一检查脚本（2026-12-18 整合，取代 check_nev.js、check_nev_b.js、work/check_nev_qx.mjs）
// 用法：cd 剧本 && node check_all.js            → 检查 剧本/ 下全部 nev_*.js（含交叉戏 nev_cross.js），只读，不改任何文件
//       node check_all.js --json               → 另写 check_all_result.json
// 规则来源：剧本/规格.md + 主管 2026-12-18 拍板的 13 条决定。
//
// 一、字段与格式：必填字段；编号 NEV-<人物id>-NN（交叉戏 NEV-X-NN，owner:'cross'，leads 列主角）；owner 与文件一致；
//     cast 只列真正出场者且都在作息名册；配角事件必须有 hang（挂在谁线上，见 SUPPORT_HANG），hang 不要求出场；
//     地点在园中 22 处；天 1–90、时辰 0–11；when.weather 只能 null/clear/rain；when.dayMod=[m,r]、when.cond（如“上学日”）可选；
//     season 为数组且窗口内每天的季节都在其中；ref 写“第N回”；bridge:true 须写 bridgeNote；dream:true 须写 offstageOk；
//     baoyuPresent:false 须写 cutscene；对白 6–14 句（linesBySeason 里每一版同样要求）；choice ≤2 个选项；全文无 outside。
// 二、flag：只写命名 flag nf_<owner>_*（交叉戏 nf_x_*），值为数值或布尔，不写 flagNN；requires.flags 每个都要有事件写它；
//     requires.gameFlags 只读、键为 flagNN；requires.stage / stageNot / anyOf 里的取值须在作息阶段表；requires.status 的状态合法。
// 三、前置：requires.after 存在、无环、前置的最早时刻早于本条最晚时刻。
// 四、在场（逐天逐时辰，用作息 whereIs，nev:false 只看作息层）：
//     不在场/待引见不能出场；卧病规则（决定3）：卧病者只在自己住处的事件里出场；梦境事件 dream+offstageOk 放行；
//     出场者在别处的当天园事里算撞车（withGardenEvent 声明为园事对白展开的除外）。整个窗口都不行→错误，部分时段→提示。
// 五、夜里：子–寅（0–2）在姑娘住处的事件，宝玉在场（默认）即错误；baoyuPresent:false 过场只要求 cast 里没有男子。
// 六、NEV 之间：同一人同一时段两处（两条都是单一时段→错误，否则提示）；两条单一时段的事件同时要宝玉→错误。
// 七、主管决定专项：①不写晴雯被逐/夭亡；②袭人第78–85天不出场；④第36天顺序、第42天香菱01与袭人06错开；
//     ⑤hang；⑥鸳鸯誓绝只在安全阶段、与不发誓版互斥；⑦入画送走后不出场；⑧探春04要凤姐卧病且在卧病窗口内、不碰元宵第86天；
//     ⑨可卿阶段按游戏实际值（作息阶段表含3、4、6、7）；⑩司棋03为过场；⑪可卿05不点明通灵玉；⑫迎春02窗口第55–85天、对白按季节；
//     ⑬李纨05宝玉一人赴考；元春第60天后不出场。
// 八、结局分支（2026-12-20）：requires.ending 只认 ending_rule.js 的键、取值合法且在原判定下能成立；带 requires.ending 的女主收束戏
//     八位女主各一条、以 nf_x_endgirl 互斥；echo 回响（ifNev 存在且能早于本条、ifFlag 有事件写、after 在范围内、1–3 句、季节字眼）；
//     bridgeLines 为合法下标、bridge:false 时不得有。
// 退出码：有错误为 1。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { PEOPLE, PLACE_IDS, GIRL_HOMES, whereIs, seasonOf } from '../作息/index.js';
import { endingSpecErrors, endingSpecPossible, GIRL_OF_F31 } from './ending_rule.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const HZ = '子丑寅卯辰巳午未申酉戌亥';
const SUPPORT_HANG = { zijuan: 'daiyu', yinger: 'baochai', xiangling: 'baochai', pinger: 'xifeng', siqi: 'yingchun', jialan: 'liwan', tanchun: null, xichun: null, mingyan: null };
const MALE = new Set(Object.values(PEOPLE).filter(p => p.role === 'male' || p.role === 'player').map(p => p.id)
  .concat(['jiazheng', 'jiashe', 'jiajing', 'jiadairu']));
const REQ = ['id', 'owner', 'cast', 'title', 'ref', 'bridge', 'season', 'when', 'at', 'room', 'requires', 'sets', 'summary', 'lines', 'choice', 'video'];
const STATUS_OK = new Set(['sick', 'offstage', 'pending', 'normal']);
const SEASON_WORDS = { spring: ['春天', '春日', '春光', '暮春'], summer: ['盛夏', '暑热', '炎夏', '夏天'], autumn: ['秋风', '秋深', '秋天', '深秋', '秋夜', '秋色', '秋雨'], winter: ['下雪', '雪天', '冬天', '寒冬', '腊月', '结冰', '薄冰'] };

const errors = [], warns = [], infos = [];
const E = (id, m) => errors.push(`${id}: ${m}`);
const W = (id, m) => warns.push(`${id}: ${m}`);
const I = (id, m) => infos.push(`${id}: ${m}`);

// ---------- 载入 ----------
const files = readdirSync(here).filter(f => /^nev_\w+\.js$/.test(f)).sort();
const EVS = [];
for (const f of files) {
  const who = f.slice(4, -3);
  if (/outside/i.test(readFileSync(path.join(here, f), 'utf8'))) E(f, '出现 outside');
  let mod; try { mod = await import(pathToFileURL(path.join(here, f)).href); } catch (e) { E(f, `载入失败：${e.message}`); continue; }
  const arr = mod['NEV_' + who];
  if (!Array.isArray(arr)) { E(f, `没有导出数组 NEV_${who}`); continue; }
  for (const ev of arr) EVS.push({ ...ev, _file: f, _who: who });
}
const BYID = {};
for (const ev of EVS) { if (BYID[ev.id]) E(ev.id, '编号重复'); BYID[ev.id] = ev; }

const validWhen = ev => { const w = ev.when || {}; return Number.isInteger(w.dayMin) && Number.isInteger(w.dayMax) && w.dayMin >= 1 && w.dayMax <= 90 && w.dayMin <= w.dayMax
  && Array.isArray(w.hours) && w.hours.length && w.hours.every(h => Number.isInteger(h) && h >= 0 && h <= 11); };
function condOkSimple(c, d) {
  if (!c) return true;
  if (c.dayMod) { const ps = Array.isArray(c.dayMod[0]) ? c.dayMod : [c.dayMod]; for (const [m, r] of ps) if (d % m !== r) return false; }
  if (c.notDayMod) { const ps = Array.isArray(c.notDayMod[0]) ? c.notDayMod : [c.notDayMod]; for (const [m, r] of ps) if (d % m === r) return false; }
  if (c.season && seasonOf(d) !== c.season) return false;
  if (c.dayMin != null && d < c.dayMin) return false;
  if (c.dayMax != null && d > c.dayMax) return false;
  return true;
}
const daysOf = ev => { const a = []; for (let d = ev.when.dayMin; d <= ev.when.dayMax; d++) { if (ev.when.dayMod && d % ev.when.dayMod[0] !== ev.when.dayMod[1]) continue; if (!condOkSimple(ev.when.cond, d)) continue; a.push(d); } return a; };
const stageVals = id => (PEOPLE[id]?.stages || []).map(s => s.v);
const allSetKeys = ev => [...Object.keys(ev.sets || {}), ...(ev.choice?.options || []).flatMap(o => Object.keys(o.sets || {}))];
const allSetVals = ev => [...Object.values(ev.sets || {}), ...(ev.choice?.options || []).flatMap(o => Object.values(o.sets || {}))];
const allSetValsOf = (ev, k) => [ev?.sets?.[k], ...(ev?.choice?.options || []).map(o => o.sets?.[k])].filter(v => v !== undefined);
const flagSetters = {};
for (const ev of EVS) for (const k of allSetKeys(ev)) (flagSetters[k] ||= []).push(ev.id);
const stageGroups = rq => { const g = [{ stage: rq.stage || {}, stageNot: rq.stageNot || {} }]; return rq.anyOf?.length ? rq.anyOf.map(q => ({ stage: { ...(rq.stage || {}), ...(q.stage || {}) }, stageNot: { ...(rq.stageNot || {}), ...(q.stageNot || {}) } })) : g; };

// ---------- 一、二、三、五：逐条静态检查 ----------
for (const ev of EVS) {
  const id = ev.id || '(无id)';
  for (const k of REQ) if (!(k in ev)) E(id, `缺字段 ${k}`);
  const cross = ev._who === 'cross';
  if (cross) {
    if (!/^NEV-X-\d{2}$/.test(id)) E(id, '交叉戏编号应为 NEV-X-NN');
    if (ev.owner !== 'cross') E(id, "交叉戏 owner 应为 'cross'");
    if (!Array.isArray(ev.leads) || ev.leads.length < 2) E(id, '交叉戏须写 leads（至少两位主角）');
    for (const l of ev.leads || []) if (!(ev.cast || []).includes(l)) E(id, `leads ${l} 不在 cast`);
  } else {
    if (!/^NEV-[a-z]+-\d{2}$/.test(id)) E(id, '编号格式应为 NEV-<人物id>-NN');
    if (ev.owner !== ev._who) E(id, `owner=${ev.owner} 与文件 ${ev._file} 不符`);
    if (!id.startsWith(`NEV-${ev.owner}-`)) E(id, '编号里的人物 id 与 owner 不符');
    if (!PEOPLE[ev.owner]) E(id, `owner ${ev.owner} 不在作息名册`);
    if (!(ev.cast || []).includes(ev.owner)) E(id, 'cast 不含 owner');
  }
  if (!Array.isArray(ev.cast) || !ev.cast.length) E(id, 'cast 为空');
  for (const c of ev.cast || []) if (!PEOPLE[c]) E(id, `cast ${c} 不在作息名册`);
  if (new Set(ev.cast || []).size !== (ev.cast || []).length) E(id, 'cast 有重复');
  // hang（决定5）
  if (ev.owner in SUPPORT_HANG) {
    if (!('hang' in ev)) E(id, `配角事件缺 hang（应为 ${SUPPORT_HANG[ev.owner]}）`);
    else if (ev.hang !== SUPPORT_HANG[ev.owner]) E(id, `hang 应为 ${SUPPORT_HANG[ev.owner]}，现为 ${ev.hang}`);
    else if (ev.hang && !ev.cast.includes(ev.hang)) I(id, `挂在 ${ev.hang} 线上，她本场不出场（cast 只列真正出场者）`);
  } else if ('hang' in ev && ev.hang != null && !PEOPLE[ev.hang]) E(id, `hang ${ev.hang} 不在名册`);
  // 时间、地点
  const w = ev.when || {};
  if (!validWhen(ev)) E(id, '天数/时辰窗口不合法（天 1–90，时辰 0–11）');
  if (w.weather != null && !['clear', 'rain'].includes(w.weather)) E(id, `weather ${w.weather} 只能是 null/clear/rain`);
  if (w.dayMod && !(Array.isArray(w.dayMod) && w.dayMod.length === 2)) E(id, 'when.dayMod 应为 [m, r]');
  if (validWhen(ev) && !daysOf(ev).length) E(id, '窗口内没有符合 dayMod/cond 的日子');
  if (!PLACE_IDS.includes(ev.at)) E(id, `地点 ${ev.at} 不在园中 22 处`);
  if (!ev.room) E(id, 'room 为空');
  // 季节
  if (!Array.isArray(ev.season) || !ev.season.length) E(id, 'season 应为非空数组（原著时节）');
  else if (validWhen(ev)) {
    const seen = new Set(daysOf(ev).map(seasonOf));
    for (const s of seen) if (!ev.season.includes(s)) { E(id, `窗口里有${s}天，不合原著时节 ${ev.season.join('/')}`); break; }
    // 对白的季节字眼：每个可能的季节用的那一版对白不得含别的季节的专属字眼
    for (const s of seen) {
      const ls = ev.linesBySeason?.[s] || ev.lines || [];
      const txt = ls.map(l => l[1]).join('');
      for (const [s2, words] of Object.entries(SEASON_WORDS)) if (s2 !== s) for (const wd of words) if (txt.includes(wd)) {
        (seen.size > 1 ? E : W)(id, `${s}天触发时对白里有“${wd}”（${s2}的字眼）${seen.size > 1 ? '，跨季事件须用 linesBySeason 分版或去掉' : ''}`);
      }
    }
  }
  if (ev.linesBySeason) for (const [s, ls] of Object.entries(ev.linesBySeason)) {
    if (!['spring', 'summer', 'autumn', 'winter'].includes(s)) E(id, `linesBySeason 键 ${s} 不合法`);
    if (!(ev.season || []).includes(s)) E(id, `linesBySeason.${s} 不在 season 里`);
    if (!Array.isArray(ls) || ls.length < 6 || ls.length > 14) E(id, `linesBySeason.${s} 对白 ${ls?.length} 句，应 6–14`);
  }
  // 回目、桥段、梦境、过场
  if (!/第\d+回/.test(ev.ref || '')) E(id, 'ref 未写“第N回”');
  if (typeof ev.bridge !== 'boolean') E(id, 'bridge 须为 true/false');
  if (ev.bridge && !(ev.bridgeNote && ev.bridgeNote.length > 10)) E(id, 'bridge:true 但未写理由 bridgeNote');
  if (ev.dream && !ev.offstageOk) E(id, 'dream:true 须写 offstageOk 理由');
  if (ev.baoyuPresent === false && !ev.cutscene) E(id, 'baoyuPresent:false 须写 cutscene 说明');
  // flag
  const nfPrefix = cross ? 'nf_x_' : `nf_${ev.owner}_`;
  for (const k of allSetKeys(ev)) {
    if (/^flag\d+$/i.test(k)) E(id, `写入数字 flag ${k}`);
    else if (!k.startsWith(nfPrefix) || !/^nf_[a-z]+_[a-z0-9_]+$/.test(k)) E(id, `flag ${k} 应为 ${nfPrefix}<名>`);
  }
  if (allSetVals(ev).some(v => !(typeof v === 'boolean' || typeof v === 'number'))) E(id, '命名 flag 的值须为数值或布尔');
  if (!Object.keys(ev.sets || {}).length) W(id, 'sets 为空');
  const rq = ev.requires || {};
  for (const k of ['stage', 'favor', 'flags', 'after']) if (!(k in rq)) E(id, `requires 缺 ${k}`);
  for (const k of Object.keys(rq.flags || {})) {
    if (!/^nf_[a-z]+_[a-z0-9_]+$/.test(k)) E(id, `requires.flags ${k} 不是命名 flag`);
    else if (!flagSetters[k]) E(id, `requires.flags ${k} 没有任何事件会写它`);
  }
  for (const k of Object.keys(rq.gameFlags || {})) if (!/^flag\d\d$/.test(k)) E(id, `requires.gameFlags 键 ${k} 应为 flagNN`);
  for (const [who, min] of Object.entries(rq.favor || {})) { if (!PEOPLE[who]?.favorFlag) E(id, `requires.favor ${who} 没有好感 flag`); if (typeof min !== 'number') E(id, `requires.favor.${who} 应为数值下限`); }
  for (const [who, st] of Object.entries(rq.status || {})) { if (!PEOPLE[who]) E(id, `requires.status ${who} 不在名册`); if (!STATUS_OK.has(st)) E(id, `requires.status.${who}=${st} 不合法`); }
  const chkStage = (obj, label) => {
    for (const [who, vals] of Object.entries(obj || {})) {
      if (!PEOPLE[who]?.stageFlag) { E(id, `${label} 的 ${who} 没有阶段 flag`); continue; }
      const ok = stageVals(who);
      if (!Array.isArray(vals) || !vals.length) E(id, `${label}.${who} 应为非空取值列表`);
      else for (const v of vals) if (!ok.includes(v)) E(id, `${label}.${who} 取值 ${v} 不在作息阶段表 [${ok}]`);
    }
  };
  chkStage(rq.stage, 'requires.stage'); chkStage(rq.stageNot, 'requires.stageNot');
  (rq.anyOf || []).forEach((q, i) => { chkStage(q.stage, `requires.anyOf[${i}].stage`); chkStage(q.stageNot, `requires.anyOf[${i}].stageNot`); });
  for (const a of rq.after || []) {
    if (!BYID[a]) E(id, `requires.after ${a} 不存在`);
    else if (validWhen(BYID[a]) && validWhen(ev) && BYID[a].when.dayMin * 12 + Math.min(...BYID[a].when.hours) >= ev.when.dayMax * 12 + Math.max(...ev.when.hours))
      E(id, `requires.after ${a} 最早第${BYID[a].when.dayMin}天，不早于本事件最晚时刻`);
  }
  // 结局向（2026-12-20）
  if (rq.ending !== undefined) {
    for (const m of endingSpecErrors(rq.ending)) E(id, m);
    if (!endingSpecErrors(rq.ending).length && !endingSpecPossible(rq.ending)) E(id, `requires.ending ${JSON.stringify(rq.ending)} 在原判定下不可能成立`);
  }
  // 回响（2026-12-20）
  if (ev.echo !== undefined) {
    if (!Array.isArray(ev.echo) || !ev.echo.length) E(id, 'echo 应为非空数组');
    else ev.echo.forEach((e, k) => {
      const tag = `echo[${k}]`;
      if (!e.ifNev && !e.ifFlag) E(id, `${tag} 须写 ifNev 或 ifFlag`);
      for (const a of [].concat(e.ifNev || [])) {
        if (!BYID[a]) E(id, `${tag}.ifNev ${a} 不存在`);
        else if (a === id) E(id, `${tag}.ifNev 不能指自己`);
        else if (validWhen(BYID[a]) && validWhen(ev) && BYID[a].when.dayMin * 12 + Math.min(...BYID[a].when.hours) >= ev.when.dayMax * 12 + Math.max(...ev.when.hours)) E(id, `${tag}.ifNev ${a} 不可能早于本条`);
      }
      for (const [k2, v] of Object.entries(e.ifFlag || {})) { if (!/^nf_[a-z]+_[a-z0-9_]+$/.test(k2)) E(id, `${tag}.ifFlag ${k2} 不是命名 flag`); else if (!flagSetters[k2]) E(id, `${tag}.ifFlag ${k2} 没有任何事件会写它`); else if (typeof v === 'number' && !flagSetters[k2].some(sid => allSetValsOf(BYID[sid], k2).includes(v))) E(id, `${tag}.ifFlag ${k2}=${v} 没有事件写这个值`); }
      if (e.after != null && !(Number.isInteger(e.after) && e.after >= 0 && e.after <= (ev.lines || []).length)) E(id, `${tag}.after=${e.after} 超出对白范围`);
      if (!Array.isArray(e.lines) || e.lines.length < 1 || e.lines.length > 3 || e.lines.some(l => !Array.isArray(l) || l.length !== 2 || !l[0] || !l[1])) E(id, `${tag}.lines 应为 1–3 句 [说话人, 句子]`);
      else if (validWhen(ev)) { const seen = new Set(daysOf(ev).map(seasonOf)); const txt = e.lines.map(l => l[1]).join(''); for (const s0 of seen) for (const [s2, words] of Object.entries(SEASON_WORDS)) if (s2 !== s0) for (const wd of words) if (txt.includes(wd)) E(id, `${tag} 对白有“${wd}”（${s2}的字眼）`); }
      if (!e.note) W(id, `${tag} 没写 note（回响的由来）`);
    });
  }
  if (ev.bridgeLines !== undefined) {
    if (!ev.bridge && ev.bridgeLines.length) E(id, 'bridge:false 却列了 bridgeLines');
    if (!Array.isArray(ev.bridgeLines) || ev.bridgeLines.some(k => !Number.isInteger(k) || k < 0 || k >= (ev.lines || []).length)) E(id, 'bridgeLines 应为对白下标数组');
  }
  // 对白、选项
  if (!Array.isArray(ev.lines) || ev.lines.length < 6 || ev.lines.length > 14) E(id, `对白 ${ev.lines?.length} 句，应 6–14`);
  for (const l of [...(ev.lines || []), ...Object.values(ev.linesBySeason || {}).flat()]) if (!Array.isArray(l) || l.length !== 2 || !l[0] || !l[1]) { E(id, '对白格式应为 [说话人, 句子]'); break; }
  if (ev.choice != null && (!ev.choice.prompt || !Array.isArray(ev.choice.options) || !ev.choice.options.length || ev.choice.options.length > 2 || ev.choice.options.some(o => !o.text))) E(id, 'choice 须有 prompt 与 1–2 个带 text 的选项');
  // 五、夜里
  if (validWhen(ev) && GIRL_HOMES.includes(ev.at) && w.hours.some(h => h <= 2)) {
    const men = (ev.cast || []).filter(c => MALE.has(c));
    if (ev.baoyuPresent !== false) E(id, `子–寅时在姑娘住处 ${ev.at}（宝玉在场）`);
    if (men.length) E(id, `子–寅时男子 ${men.join('、')} 在姑娘住处 ${ev.at}`);
  }
  // 元春第60天后
  if ((ev.cast || []).includes('yuanchun') && w.dayMax > 60) E(id, '元春第60天后不在场');
  // aftermath
  for (const a of ev.aftermath || []) { if (!PEOPLE[a.who]) E(id, `aftermath.who ${a.who} 不在名册`); if (a.status === 'offstage' && !/不在场/.test((a.room || '') + (a.note || ''))) E(id, 'aftermath 不在场须在 room/note 注明“不在场”'); }
}

// 三、after 无环
{
  const color = {};
  const dfs = (id, stack) => {
    color[id] = 1;
    for (const a of BYID[id]?.requires?.after || []) {
      if (!BYID[a]) continue;
      if (color[a] === 1) { E(id, `requires.after 成环：${[...stack, id, a].join(' → ')}`); continue; }
      if (!color[a]) dfs(a, [...stack, id]);
    }
    color[id] = 2;
  };
  for (const ev of EVS) if (!color[ev.id]) dfs(ev.id, []);
}

// ---------- 四、逐天逐时辰在场 ----------
const slotOK = {};   // id → 可用时段 [d,h]
for (const ev of EVS) {
  if (!validWhen(ev) || !Array.isArray(ev.cast) || ev.cast.some(c => !PEOPLE[c])) continue;
  const groups = stageGroups(ev.requires || {});
  const combos = [];
  for (const g of groups) {
    const base = Object.fromEntries(Object.entries(g.stage).map(([k, v]) => [k, v[0]]));
    combos.push(base);
    for (const [k, vals] of Object.entries(g.stage)) for (const v of vals.slice(1)) combos.push({ ...base, [k]: v });
  }
  const slots = [];
  for (const d of daysOf(ev)) for (const h of ev.when.hours) slots.push([d, h]);
  const good = [];
  const perCast = Object.fromEntries(ev.cast.map(c => [c, { blockedAll: 0, blockedSome: 0, clash: 0, note: '', cnote: '' }]));
  for (const [d, h] of slots) {
    let slotGood = false;
    for (const st of combos) {
      const ctx = { day: d, hour: h, weather: ev.when.weather || 'clear', stage: st, nev: false };
      let ok = true;
      for (const [who, want] of Object.entries(ev.requires?.status || {})) if ((whereIs(who, ctx).status || 'normal') !== want) ok = false;
      for (const c of ev.cast) {
        const r = whereIs(c, ctx);
        const home = PEOPLE[c].home;
        let bad = false;
        if (r.status === 'offstage' || r.status === 'pending') bad = !(ev.dream && ev.offstageOk);
        if (r.status === 'sick' && ev.at !== home) bad = true;
        if (bad) { perCast[c].note = `第${d}天${HZ[h]}时 ${r.status}${r.status === 'sick' ? '（不在自己住处）' : ''}`; perCast[c]._b = (perCast[c]._b || 0) + 1; ok = false; }
        if (r.layer === 'event' && r.place !== ev.at && !ev.withGardenEvent) { perCast[c].cnote = `第${d}天${HZ[h]}时已有当天园事在${r.place}（${(r.note || '').slice(0, 24)}）`; perCast[c]._c = (perCast[c]._c || 0) + 1; ok = false; }
      }
      if (ok) slotGood = true;
    }
    for (const c of ev.cast) {
      const b = perCast[c]._b || 0, cl = perCast[c]._c || 0;
      if (b === combos.length) perCast[c].blockedAll++; else if (b) perCast[c].blockedSome++;
      if (cl === combos.length) perCast[c].clash++;
      perCast[c]._b = 0; perCast[c]._c = 0;
    }
    if (slotGood) good.push([d, h]);
  }
  slotOK[ev.id] = good;
  if (!good.length) E(ev.id, `整个窗口没有一个时段所有出场者都在场且不撞园事：${ev.cast.map(c => perCast[c].note || perCast[c].cnote).filter(Boolean).join('；')}`);
  for (const c of ev.cast) {
    const x = perCast[c];
    if (ev.dream && ev.offstageOk && x.blockedAll) { I(ev.id, `${c} 不在场，按梦境放行`); continue; }
    if (x.blockedAll || x.blockedSome) W(ev.id, `${c} 在 ${x.blockedAll}/${slots.length} 个时段一定、${x.blockedSome} 个时段部分阶段下不能出场：${x.note}（运行时自然跳过这些时段）`);
    if (x.clash) W(ev.id, `${c} 有 ${x.clash}/${slots.length} 个时段撞园事：${x.cnote}（运行时让开）`);
  }
}

// ---------- 六、NEV 之间 ----------
{
  const occ = {}; const player = {};
  for (const ev of EVS.filter(validWhen)) for (const d of daysOf(ev)) for (const h of ev.when.hours) {
    for (const c of ev.cast || []) (occ[`${c}|${d}|${h}`] ||= []).push(ev);
    if (ev.baoyuPresent !== false) (player[`${d}|${h}`] ||= []).push(ev);
  }
  const span = e => daysOf(e).length * e.when.hours.length;
  const seen = new Set();
  for (const [k, list] of Object.entries(occ)) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.at === b.at && !(a.dream || b.dream)) continue;
    const [who, d, h] = k.split('|');
    const key = [a.id, b.id, who].sort().join('~'); if (seen.has(key)) continue; seen.add(key);
    const msg = `${who} 与 ${b.id} 时段重叠（如第${d}天${HZ[h]}时），${a.at === b.at ? '同地' : '地点不同'}`;
    if (span(a) === 1 && span(b) === 1) E(a.id, msg); else W(a.id, msg + '（运行时先到先得）');
  }
  for (const [k, list] of Object.entries(player)) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (span(a) === 1 && span(b) === 1) E(a.id, `与 ${b.id} 都只在第${k.split('|')[0]}天${HZ[k.split('|')[1]]}时，宝玉分身不得`);
  }
}

// ---------- 七、主管决定专项 ----------
const D = {};   // 决定 → [结论]
const mark = (n, ok, msg) => { (D[n] ||= []).push(`${ok ? '✓' : '✗'} ${msg}`); if (!ok) E(`决定${n}`, msg); };
{
  // 1 晴雯被逐/夭亡不写
  const qw = EVS.filter(e => e.cast?.includes('qingwen'));
  const bad1 = qw.filter(e => /晴雯被(逐|撵)|撵(了)?晴雯|晴雯(病逝|夭亡|死了|没了)|芙蓉诔|抱屈夭风流/.test(e.title + e.summary + e.ref + (e.lines || []).map(l => l[1]).join('')));
  mark(1, !bad1.length, `晴雯出场的 ${qw.length} 条里没有被逐/夭亡情节${bad1.length ? '：' + bad1.map(e => e.id).join(',') : ''}`);
  // 2 袭人 78–85
  const bad2 = EVS.filter(e => e.cast?.includes('xiren') && validWhen(e) && e.when.dayMin <= 85 && e.when.dayMax >= 78);
  mark(2, !bad2.length, `袭人第78–85天不出场（含她的 ${EVS.filter(e => e.cast?.includes('xiren')).length} 条均避开）${bad2.length ? '：' + bad2.map(e => e.id).join(',') : ''}`);
  const xr = whereIs('xiren', { day: 80, hour: 5, nev: false });
  mark(2, xr.status === 'offstage', `作息：袭人第80天${xr.status === 'offstage' ? '不在场' : '仍在场'}；第86天${whereIs('xiren', { day: 86, hour: 10, nev: false }).status === 'offstage' ? '仍不在场' : '回园守孝'}`);
  // 3 卧病规则 —— 已在“四”里按统一规则执行
  mark(3, true, '卧病者只在自己住处的事件里出场（第四节逐时段执行；作息 index.js 同一规则）');
  // 4 第36天顺序 / 第42天
  const t = id => BYID[id]?.when;
  const seq = [['NEV-xiren-03', '错诉肺腑'], ['NEV-baochai-02', '托丸药'], ['NEV-xiren-04', '木樨清露'], ['NEV-qingwen-03', '送旧帕']];
  let ok4 = seq.every(([id]) => t(id) && t(id).dayMin === 36);
  for (let i = 0; i + 1 < seq.length; i++) if (ok4 && Math.max(...t(seq[i][0]).hours) >= Math.min(...t(seq[i + 1][0]).hours)) ok4 = false;
  const gy = whereIs('jiamu', { day: 36, hour: 6, nev: false });
  mark(4, ok4 && t('NEV-xiren-03').hours.every(h => h < 6) && t('NEV-baochai-02').hours.every(h => h >= 6 && h <= 7) && t('NEV-xiren-04').hours.every(h => h >= 8 && h <= 9) && t('NEV-qingwen-03').hours.every(h => h === 10),
    `第36天：错诉肺腑(辰巳)→挨打探伤园事(午未，贾母此刻在${gy.place})→托丸药(午未)→木樨清露(申酉，限第36天)→送旧帕(戌)`);
  const a42 = t('NEV-xiangling-01'), b42 = t('NEV-xiren-06');
  mark(4, a42 && b42 && !a42.hours.some(h => b42.hours.includes(h) || b42.hours.includes(h + 1)), `第42天 香菱01(${a42?.hours.map(h => HZ[h])}) 与 袭人06(${b42?.hours.map(h => HZ[h])}) 错开，中间隔一个时辰`);
  // 5 hang —— 第一节逐条执行
  mark(5, true, `配角事件 hang 齐全（${EVS.filter(e => e.owner in SUPPORT_HANG).length} 条），cast 只列出场者`);
  // 6 鸳鸯誓绝
  const vow = EVS.filter(e => allSetKeys(e).includes('nf_yuanyang_vow'));
  const SAFE_YY = [6, 7], SAFE_XF0 = [15, 16, 17, 18];
  let ok6 = vow.length > 0;
  for (const e of vow) for (const g of stageGroups(e.requires || {})) {
    const yy = g.stage.yuanyang; const xf = g.stage.xifeng;
    const safe = yy && (yy.every(v => SAFE_YY.includes(v)) || (yy.every(v => v === 0) && xf && xf.every(v => SAFE_XF0.includes(v))));
    if (!safe) ok6 = false;
  }
  const v03 = BYID['NEV-yuanyang-03'], v04 = BYID['NEV-yuanyang-04'];
  const mutex = v03 && v04 && v03.requires.flags?.nf_yuanyang_huimu === false && v04.requires.flags?.nf_yuanyang_huimu === false && v03.sets.nf_yuanyang_huimu && v04.sets.nf_yuanyang_huimu;
  const v04txt = v04 ? v04.lines.map(l => l[1]).join('') : '';
  mark(6, ok6 && mutex && !/不嫁人|当尼姑|剪了头/.test(v04txt) && !/剪了头发|不嫁男人/.test(BYID['NEV-yuanyang-02']?.lines.map(l => l[1]).join('') || ''),
    '誓绝(03)只在鸳鸯阶段6/7或(阶段0且凤姐15–18)触发——这些局里GEV0708夜访永不可能；不发誓版(04)在其余阶段；03/04 以 nf_yuanyang_huimu 互斥；枫树下(02)不含誓言');
  // 7 入画
  const x3 = BYID['NEV-xichun-03'];
  const bad7 = EVS.filter(e => e.id !== 'NEV-xichun-03' && e.cast?.includes('ruhua') && x3 && e.when.dayMax > x3.when.dayMin);
  mark(7, x3?.aftermath?.some(a => a.who === 'ruhua' && a.status === 'offstage') && !bad7.length, `惜春03 带 aftermath：入画次日起不在场；送走后再无入画出场的事件${bad7.length ? '：' + bad7.map(e => e.id) : ''}`);
  // 8 探春04
  const t4 = BYID['NEV-tanchun-04'];
  const sickDays = []; for (let d = 69; d <= 90; d++) if (whereIs('xifeng', { day: d, hour: 5, stage: { xifeng: 9 }, nev: false }).status === 'sick') sickDays.push(d);
  mark(8, t4 && t4.requires.status?.xifeng === 'sick' && sickDays.length && t4.when.dayMin >= sickDays[0] && t4.when.dayMax <= sickDays.at(-1) && !sickDays.includes(86) && sickDays[0] < t4.when.dayMin,
    `凤姐小月卧病第${sickDays[0]}–${sickDays.at(-1)}天（元宵第86天之后、探春04 第${t4?.when.dayMin}–${t4?.when.dayMax}天之前开始），探春04 requires.status 要求凤姐卧病`);
  // 9 可卿阶段
  const qk = stageVals('qinkeqing');
  mark(9, [3, 4, 6, 7].every(v => qk.includes(v)), `作息可卿阶段表 [${qk}]（含 3、4、6、7）`);
  // 10 司棋03
  const s3 = BYID['NEV-siqi-03'];
  mark(10, s3 && s3.when.dayMin === 65 && s3.when.hours.includes(0) && s3.baoyuPresent === false, '司棋03 第65天子时紫菱洲夜检，宝玉不在场的过场，接在第64天抄检之后');
  // 11 可卿05
  const k5 = BYID['NEV-qinkeqing-05'];
  mark(11, k5 && !/通灵/.test(k5.lines.map(l => l[1]).join('') + k5.summary + k5.video), '可卿05 结尾不点明通灵玉');
  // 12 迎春02
  const y2 = BYID['NEV-yingchun-02'];
  mark(12, y2 && y2.when.dayMin <= 55 && y2.when.dayMax >= 85 && (y2.season.length === 1 || y2.season.every(s => s === 'autumn' || y2.linesBySeason?.[s])), `迎春02 窗口第${y2?.when.dayMin}–${y2?.when.dayMax}天，季节 ${y2?.season}，冬天用 linesBySeason.winter`);
  // 13 李纨05
  const l5 = BYID['NEV-liwan-05'];
  mark(13, l5 && !/爷儿两个/.test(l5.lines.map(l => l[1]).join('')) && /我是必中的/.test(l5.lines.map(l => l[1]).join('')), '李纨05 只有宝玉一人赴考（贾兰只说“等我大了也下场”）');
}

// ---------- 八、结局分支专项（2026-12-20） ----------
{
  const endEvs = EVS.filter(e => e.requires?.ending);
  const girlEvs = endEvs.filter(e => typeof e.requires.ending.girl === 'string');
  const girls = Object.values(GIRL_OF_F31);
  const byGirl = Object.fromEntries(girls.map(g => [g, girlEvs.filter(e => e.requires.ending.girl === g).map(e => e.id)]));
  mark('结局', girls.every(g => byGirl[g].length === 1), `八位结局女主各一条收束戏：${girls.map(g => `${g}=${byGirl[g].join('/') || '无'}`).join('，')}`);
  const mutex = girlEvs.every(e => e.requires.flags?.nf_x_endgirl === false && e.sets?.nf_x_endgirl === true);
  mark('结局', mutex, `女主收束戏都 requires nf_x_endgirl:false 且写 nf_x_endgirl（一局只演一条）`);
  const notLeading = girlEvs.filter(e => !e.cast.includes(e.requires.ending.girl));
  mark('结局', !notLeading.length, `收束戏的女主本人都出场${notLeading.length ? '：' + notLeading.map(e => e.id).join(',') : ''}`);
  const late = endEvs.filter(e => e.when.dayMin < 80);
  mark('结局', !late.length, `结局向事件都在第80天后（${endEvs.length} 条：${endEvs.map(e => `${e.id} 第${e.when.dayMin}–${e.when.dayMax}天`).join('，')}）`);
  const echoN = EVS.reduce((a, e) => a + (e.echo?.length || 0), 0);
  mark('结局', true, `回响 echo 共 ${echoN} 段，分布在 ${EVS.filter(e => e.echo?.length).length} 条事件`);
}

// ---------- 汇总 ----------
const byOwner = {};
for (const ev of EVS) (byOwner[ev.owner] ||= []).push(ev);
console.log(`NEV 统一检查：${files.length} 个文件，${EVS.length} 条（${Object.entries(byOwner).map(([o, l]) => `${o} ${l.length}`).join('，')}）`);
console.log('主管决定落实：'); for (const [n, xs] of Object.entries(D)) for (const x of xs) console.log(`  [${n}] ${x}`);
console.log(`错误 ${errors.length}`); for (const e of errors) console.log('  ✗ ' + e);
console.log(`提示 ${warns.length}`); for (const x of warns) console.log('  · ' + x);
console.log(`说明 ${infos.length}`); if (process.argv.includes('--verbose')) for (const x of infos) console.log('  i ' + x);
if (process.argv.includes('--json')) writeFileSync(path.join(here, 'check_all_result.json'), JSON.stringify({ time: new Date().toISOString(), total: EVS.length, byOwner: Object.fromEntries(Object.entries(byOwner).map(([k, v]) => [k, v.length])), decisions: D, errors, warns, infos, slotOK: Object.fromEntries(Object.entries(slotOK).map(([k, v]) => [k, v.length])) }, null, 1));
process.exitCode = errors.length ? 1 : 0;
