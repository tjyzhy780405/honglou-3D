// 通关模拟：原游戏脚本 GEV（解释执行 GAME_SCR_简体.txt）+ 补写事件 NEV（剧本/nev_*.js，经作息包判断出场）
// 用法：cd 剧本 && node simulate.js [随机局数=2500] [贪心局数=2500] [种子=20261218]
//       输出 simulate_result.json（同目录）与控制台摘要。只读，不改任何数据。
//
// 一、原游戏规则（按 GAME_SCR 原文解释执行，EXE 引擎部分按下列假定补齐）：
//   · 天 1–90，时辰 0–11（子…亥）；每时辰 8 刻（脚本 INCTIME h,m 的 m 按“刻”算）。
//   · 宝玉每次换地点耗 2 刻；先跑 BEFOREMOVE（areaNo 被置 0 = 进不去），再跑 AREAnn；脚本里 CALL/EXIT/GOTO/IF/ELSE、赋值、
//     ASK（玩家选项，it=第几项）、CHECKITEM/GIVEITEM/GETITEM、ADDSKILL、TRAINSKILL、INCTIME、GOTOAREA、GAMEOVER 照原文执行；
//     SAY/MSG/画面/音乐类指令忽略。“查看”(SEARCH→AREALOOK) 在缀锦阁厢房=就寝、书房=叫茗烟、缀锦阁=问晴雯、沁芳源寅时、草药热点。
//   · 过了亥时进入子时：引擎 INCDAY；到丑时强制 GOODNIGHT（回厢房就寝）。就寝走原文 SLEEP（DREAM、INCDAY、袭人四场等）。
//   · 体力 skill1 每走一步 -1，≤0 时走原文 SICK；TRAINSKILL n：skill n +10～20、体力 -5、耗 1 时辰（引擎小游戏，按此近似）。
//   · 初始：skill1=100，其余 skill=60；flag 全 0（开场 GEV0101 由 AREA 脚本自然触发）。
//   · 物品 23（风月宝鉴）有在手、酉时以后会被使用（走原文 USEITEM）。
// 二、本作补齐：天气每天随机（晴 75%/雨 25%）；补写事件 NEV 在玩家到达其地点、且该次移动没有触发主线 GEV（GEV01xx–15xx）时检查：
//   窗口/时辰/天气、requires（阶段取游戏 flag、stageNot、anyOf、好感、命名 flag、前置、gameFlags、status），出场者用作息包判断在场
//   （不在场/待引见不行，卧病只在自己住处，撞别处园事不行，aftermath 生效）。梦境 NEV（子–寅）在就寝时检查；
//   过场 NEV（baoyuPresent:false）到点自动检查。NEV 触发耗 4 刻；选项随机。
// 三、策略：随机（到处乱走、随机就寝时刻、随机选项）；贪心（每局挑 1–3 条主线，优先赶“此刻可触发”的 NEV，再按事件表去
//   主线下一步的地点，空闲时去练功处；酉–亥就寝）。
// 四、统计与检出：每条 NEV / GEV 的触发局数与可达率；永不触发；前置链断裂（前置都触发了而它从不触发）；互斥对
//   （窗口重叠、各自常见却从不同局出现）；同一局矛盾（誓绝后又 GEV0708、出场者不在场却出场、元春告别戏 GEV1008 之后出场、
//   元春 NEV 超出第60天、袭人第78–85天、入画送走后、晴雯卧病在别处）；原 GEV 与作息的冲突（只列不修）。
// 五、代演与顺延（2026-12-19，用户 2026-12-18 批准，规则在 作息/standin.js，原文一字不动、只在运行时处理）：
//   · 第78–85天原 GEV 里袭人的台词：代演范围（SLEEP、SICK、GEV0101、GEV0108、GEV04121、GEV05021、GEV0706、GEV1001）记“麝月代演”，
//     不记冲突；不在范围内仍有袭人台词的才记冲突（并计入“袭人78–85出场次数”）。SLEEP 取就寝当天（台词在 INCDAY 前），SICK 取醒来那天。
//   · GEV1301–1304：第78–85天遇到 CALL 时跳过不演（不执行其中任何语句，flag 不动）并计数；第86天起条件仍在则自然触发。
//   · 统计：袭人78–85出场次数（目标0）、GEV1301–1304 第86天后触发的局数、GEV1002–1008/10021 元春台词与作息冲突数（元春此刻按作息不在场，目标0；
//     地点不同另列供参考）、GEV1008 最早触发时刻（作息里元春“已回去”的界）。
// 六、补演与天仙宝境（2026-12-19 fix3，规则同在 作息/standin.js）：
//   · 补演：GEV1301–1304 第78–85天被顺延时记下（场次, 当时 flag21）；第86天起就寝醒来，原文晨起戏（GEV04121、GEV1301–1304、GEV1117）都没触发、
//     本该普通叫起时，若 flag21 仍停在那一步就补演那场（不看 flag33），演完 EXIT；每条只补一次；原文条件先成立自然演了也算补上。
//     统计：顺延条目数、自然补上/补演补上/到第90天仍未补上（细分原因）、第86天后补上率；同一场同一步演两次（重复）计矛盾。
//   · 天仙宝境：BEFOREMOVE 跑完 areaNo 仍为 40 且 flag19=98（秦钟分支 GEV1008 后）时照原文关闭（areaNo=0）。统计拦下次数、GEV1008 后 GEV10021 次数（目标 0）。
// 七、fix4（2026-12-19，用户授权按最佳判断）：
//   · 条件代演：鸳鸯失踪（flag13=90）后 GEV1002 里鸳鸯的 2 句由琥珀代说（standin.js yuanyang-hupo-gone）。通查里按演出前阶段判断：
//     被代演者不记冲突，改记“条件代演”并查代演者此刻在场（不在场计同局矛盾）。统计：用到的局数/次数、代演者不在场次数（目标 0）。
//   · 尤二姐：凤姐回到盗宝线（flag01=15–19）时阶段 51–55 不再记“下落不明”（youerjie.js 阶段层），GEV01173 照常。统计：走到这条路线的 GEV01173 次数/局数、
//     其中作息仍记她不在场的次数（目标 0）。
// 八、天数均衡（2026-12-19 balance）：每局在玩家经过的每个 (天, 时辰) 扫一遍“此刻可触发的新事件”——NEV 用 nevEligible（不限地点），
//   原 GEV 用主线触发条件（MAJOR、本局尚未演过、events.json 原文条件求值，同贪心）；另记每次实际触发的新事件（NEV、首次演出的主线 GEV）。
//   统计：每天/每季可触发与实际触发的密度、空档日（这一天一件可触发的新事件也没有）、扎堆（同一时辰 ≥3 件可触发 / 一天 ≥DAY_CROWD 件）、
//   NEV 可触发过却没演（被挤掉）及其可触发时辰里有别的事件同时可触发的比例、各人物（13 线 + 主要配角）在场日里的最长无戏天数。
// 九、结局分支（2026-12-20）：
//   · 补跑 ENDGAME：第90天后还没进结局（没在第90天夜就寝、过子时直接到第91天）的局，照原文“丑时强制就寝”补走 SLEEP→ENDGAME→CHECKHIGH。
//   · 结局向策略（strat 'ending'）：每局盯一位女主并定好“中举/落榜、四宝在/失”（END_VARIANTS 轮流），主攻她那条线，
//     要四宝的连带凤姐线（依赖迎春线）；按她的 CHECKHIGH 条件缺多少练多少学识（妙玉局不练豪气 skill6）；袭人局每晚就寝前与袭人聊天（原文 SLEEP 选项2）；
//     原 GEV 有选项时“试演”：同一处脚本按每个选项各演一遍（快照/恢复，含随机数状态），取目标女主好感最高者（同分看线是否保住、四宝进度）再真演。
//   · 结局统计按策略单独记：各结局（kind/收尾）局数、目标结局命中率；CHECKHIGH 前用 剧本/ending_rule.js 预测，与原文求值对账（目标 0 不符）。
//   · 结局向 NEV（requires.ending）：运行时用 ending_rule 求“此刻若结算”的结局；记触发时预测、最终结局，统计对应路线出现率与不符率。
//   · 回响（echo）：NEV 触发时按已演 NEV / 已写命名 flag 统计哪几段回响生效。
//   用法追加：第4个数字 = 结局向局数（默认 0，不跑）；分段同样按编号取模。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PEOPLE, ALL, GAME_PLACE_MAP, whereIs, NEV_ALL, NEV_BY_ID, nevDays, nevCastOk, nevFlagsOk, seasonOf,
  standinFor, standinsFor, isDeferred, recordDeferral, makeupDue, markMadeUp, extraAreaClosed,
  evalEnding, matchEnding, endingKey, nevEchoActive, GIRL_RULES, GIRL_CN,
} from '../作息/index.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCR = new URL('../data/GAME_SCR_简体.txt', import.meta.url);
const ROWS = JSON.parse(fs.readFileSync(new URL('../data/timeline_rows.json', import.meta.url), 'utf8'));
// 分段：一次跑不完时 node simulate.js --part K/N [随机] [贪心]（只跑编号 ≡K mod N 的局，写 simulate_part_K.json），
//       最后 node simulate.js --merge N [随机] [贪心] 合并出 simulate_result.json；不带参数则一次跑完。
const ARGS = process.argv.slice(2);
const PART = ARGS[0] === '--part' ? ARGS[1].split('/').map(Number) : null;
const MERGE = ARGS[0] === '--merge' ? +ARGS[1] : null;
const NUMS = ARGS.filter(a => /^\d+$/.test(a)).map(Number).slice(MERGE != null ? 1 : 0);
const N_RAND = NUMS[0] ?? 2500, N_GREEDY = NUMS[1] ?? 2500, SEED = NUMS[2] ?? 20261218, N_END = NUMS[3] ?? 0;
const HZ = '子丑寅卯辰巳午未申酉戌亥';

// ---------- 随机数（mulberry32，固定种子） ----------
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- 解析 GAME_SCR ----------
const srcLines = fs.readFileSync(SCR, 'utf8').replace(/\u3000/g, ' ').split('\n');
const PROCS = {};           // NAME → { body: [stmt], labels }
const AREA_NAME = {};       // areaNo → 游戏地名
const SPEAKERS = {};        // NAME → Set(说话人)
{
  let cur = null;
  for (let i = 0; i < srcLines.length; i++) {
    let line = srcLines[i].replace(/\r/g, '').trim();
    const am = /^\*(\d+)\s+(\S+)/.exec(line); if (am && !cur) { AREA_NAME[+am[1]] = am[2].replace(/\*+$/, ''); }
    if (!line || line.startsWith('*')) continue;
    const pm = /^proc\s+(\S+)/i.exec(line);
    if (pm) { cur = { name: pm[1].toUpperCase(), raw: [] }; PROCS[cur.name] = cur; continue; }
    if (/^endp\b/i.test(line)) { cur = null; continue; }
    if (cur) cur.raw.push({ text: line, ln: i + 1 });
  }
}
// 表达式
function tokenize(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/\d/.test(c)) { let j = i; while (j < s.length && /\d/.test(s[j])) j++; t.push({ k: 'n', v: +s.slice(i, j) }); i = j; continue; }
    if (/[A-Za-z_]/.test(c)) { let j = i; while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++; const w = s.slice(i, j).toLowerCase(); t.push(['and', 'or', 'not', 'mod'].includes(w) ? { k: 'op', v: w } : { k: 'id', v: w }); i = j; continue; }
    const two = s.slice(i, i + 2);
    if (['<>', '<=', '>=', '=<', '=>'].includes(two)) { t.push({ k: 'op', v: two === '=<' ? '<=' : two === '=>' ? '>=' : two }); i += 2; continue; }
    if ('=<>+-*/()'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }
    if (c === "'" || c === '"') { let j = s.indexOf(c, i + 1); if (j < 0) j = s.length; i = j + 1; continue; }
    i++; // 其他字符忽略
  }
  return t;
}
function parseExpr(s) {
  const t = tokenize(s); let p = 0;
  const peek = () => t[p], eat = v => { if (t[p] && t[p].v === v) { p++; return true; } return false; };
  function prim() {
    const x = t[p++];
    if (!x) return () => 0;
    if (x.k === 'n') return () => x.v;
    if (x.k === 'id') { const n = x.v; return S => S.get(n); }
    if (x.v === '(') { const e = or(); eat(')'); return e; }
    if (x.v === '-') { const e = prim(); return S => -e(S); }
    if (x.v === 'not') { const e = cmp(); return S => (e(S) ? 0 : 1); }
    return () => 0;
  }
  function mul() { let a = prim(); for (;;) { const o = peek(); if (o && o.k === 'op' && ['*', '/', 'mod'].includes(o.v)) { p++; const b = prim(), l = a; a = o.v === '*' ? S => l(S) * b(S) : o.v === '/' ? S => { const d = b(S); return d ? Math.trunc(l(S) / d) : 0; } : S => { const d = b(S); return d ? l(S) % d : 0; }; } else return a; } }
  function add() { let a = mul(); for (;;) { const o = peek(); if (o && o.k === 'op' && (o.v === '+' || o.v === '-')) { p++; const b = mul(), l = a; a = o.v === '+' ? S => l(S) + b(S) : S => l(S) - b(S); } else return a; } }
  function cmp() { let a = add(); const o = peek(); if (o && o.k === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(o.v)) { p++; const b = add(), l = a; const f = { '=': (x, y) => x === y, '<>': (x, y) => x !== y, '<': (x, y) => x < y, '>': (x, y) => x > y, '<=': (x, y) => x <= y, '>=': (x, y) => x >= y }[o.v]; return S => (f(l(S), b(S)) ? 1 : 0); } return a; }
  function and() { let a = cmp(); while (peek() && peek().v === 'and') { p++; const b = cmp(), l = a; a = S => (l(S) && b(S) ? 1 : 0); } return a; }
  function or() { let a = and(); while (peek() && peek().v === 'or') { p++; const b = and(), l = a; a = S => (l(S) || b(S) ? 1 : 0); } return a; }
  return or();
}
const splitArgs = s => s.split(',').map(x => x.trim());
// 语句 → 树
function compileProc(pr) {
  const out = []; const stack = [out]; const labels = {};
  for (const { text } of pr.raw) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)\s*(.*)$/.exec(text);
    if (text.startsWith(':')) { labels[text.slice(1).trim().toLowerCase()] = { list: stack[stack.length - 1], idx: stack[stack.length - 1].length }; continue; }
    if (!m) continue;
    const kw = m[1].toLowerCase(), rest = m[2];
    const top = stack[stack.length - 1];
    if (kw === 'if') { const node = { t: 'if', c: parseExpr(rest), a: [], b: null }; top.push(node); stack.push(node.a); node._ = true; continue; }
    if (kw === 'else') { if (stack.length < 2) { (SCRIPT_WARN[pr.name] ||= []).push('多余的 ELSE'); continue; } stack.pop(); const parent = findIf(stack[stack.length - 1]); parent.b = []; stack.push(parent.b); continue; }
    if (kw === 'endif') { if (stack.length > 1) stack.pop(); else (SCRIPT_WARN[pr.name] ||= []).push('多余的 ENDIF'); continue; }
    const asg = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/.exec(text);
    if (asg && !['say', 'msg', 'ask'].includes(kw)) { top.push({ t: 'set', n: asg[1].toLowerCase(), e: parseExpr(asg[2]) }); continue; }
    switch (kw) {
      case 'call': top.push({ t: 'call', n: rest.trim().toUpperCase() }); break;
      case 'exit': top.push({ t: 'exit' }); break;
      case 'goto': top.push({ t: 'goto', n: rest.trim().toLowerCase() }); break;
      case 'ask': { const opts = (rest.match(/'([^']*)'/g) || []).slice(1).map(x => x.slice(1, -1)).filter(Boolean); top.push({ t: 'ask', n: opts.length, opts }); break; }
      case 'checkitem': top.push({ t: 'checkitem', e: parseExpr(splitArgs(rest)[0]) }); break;
      case 'giveitem': top.push({ t: 'giveitem', e: parseExpr(splitArgs(rest)[0]) }); break;
      case 'getitem': top.push({ t: 'getitem', e: parseExpr(splitArgs(rest)[0]) }); break;
      case 'addskill': { const a = splitArgs(rest); top.push({ t: 'addskill', k: parseExpr(a[0]), v: parseExpr(a[1] || '0') }); break; }
      case 'trainskill': top.push({ t: 'train', k: parseExpr(splitArgs(rest)[0]) }); break;
      case 'inctime': { const a = splitArgs(rest); top.push({ t: 'inctime', h: parseExpr(a[0]), m: parseExpr(a[1] || '0') }); break; }
      case 'gotoarea': top.push({ t: 'goto_area', e: parseExpr(rest) }); break;
      case 'gameover': top.push({ t: 'gameover' }); break;
      case 'openend': top.push({ t: 'openend', e: parseExpr(rest) }); break;
      case 'getherb': case 'mixherb': case 'girllike': case 'viewallevent': case 'savegame': case 'loadgame': break;
      case 'say': { const m2 = /^[^,]+,\s*'([^']+)'/.exec(rest); if (m2) top.push({ t: 'say', n: m2[1] }); break; }   // 只记说话人（通查用），台词不执行
      default: break; // MSG/画面/音乐等
    }
  }
  if (stack.length > 1) (SCRIPT_WARN[pr.name] ||= []).push(`缺 ${stack.length - 1} 个 ENDIF`);
  pr.body = out; pr.labels = labels;
  function findIf(list) { for (let i = list.length - 1; i >= 0; i--) if (list[i].t === 'if') return list[i]; throw new Error('ELSE 无对应 IF：' + pr.name); }
}
const SCRIPT_WARN = {};
for (const pr of Object.values(PROCS)) compileProc(pr);
// 补演挂点：SLEEP 里“IF flag23=13 → CALL GEV1117”那个 IF（原文晨起戏的最后一个）；它不成立时才轮到普通叫起，补演就演在这里
{
  let marked = 0;
  const walk = list => { for (const n of list) if (n.t === 'if') { if (n.a.some(x => x.t === 'call' && x.n === 'GEV1117')) { n.mk = true; marked++; } walk(n.a); if (n.b) walk(n.b); } };
  walk(PROCS.SLEEP.body);
  if (marked !== 1) throw new Error('SLEEP 补演挂点应恰有 1 个，实得 ' + marked);
}
for (const pr of Object.values(PROCS)) {
  SPEAKERS[pr.name] = new Set(pr.raw.map(r => /^say\s+[^,]+,\s*'([^']+)'/i.exec(r.text)?.[1]).filter(Boolean));
}
const MAJOR = n => /^GEV(0[1-9]|1[0-5])\d/.test(n);   // 主线 GEV（王熙凤…晴雯 15 条线）
const ALL_GEV = Object.keys(PROCS).filter(n => /^GEV\d/.test(n)).sort();

// ---------- 地点映射 ----------
const AREA_PLACE = {};
for (const [no, nm] of Object.entries(AREA_NAME)) AREA_PLACE[no] = GAME_PLACE_MAP[nm]?.at || null;
const AREAS = Object.keys(AREA_NAME).map(Number).filter(n => n >= 1 && n <= 54);
const PSEUDO = { 101: 'dicui', 102: 'luxue' };   // 园中没有游戏地点对应的两处（3D 里可走到，无原 GEV）
for (const [k, v] of Object.entries(PSEUDO)) AREA_PLACE[k] = v;
const ALL_AREAS = [...AREAS, ...Object.keys(PSEUDO).map(Number)];
const PLACE_AREAS = {}; for (const a of ALL_AREAS) (PLACE_AREAS[AREA_PLACE[a]] ||= []).push(a);
// 草药热点（AREALOOK 里的鼠标矩形）
const HERB = {};
for (const r of PROCS.AREALOOK.raw) { const m = /areaNo=(\d+)\)\s*AND\s*\(\(MouseX>(\d+)\)\s*and\s*\(MouseX<(\d+)\)\s*and\s*\(MOUSEY>(\d+)\)\s*and\s*\(MOUSEY<(\d+)\)/i.exec(r.text); if (m) HERB[+m[1]] = [(+m[2] + +m[3]) >> 1, (+m[4] + +m[5]) >> 1]; }

// 事件表：线 → 阶段 flag；每行：地点 area、时辰、前置阶段
const LINE_FLAG = { 王熙凤: 1, 林黛玉: 3, 妙玉: 5, 薛宝钗: 7, 贾迎春: 9, 李纨: 11, 鸳鸯: 13, 史湘云: 15, 尤二姐: 17, 贾元春: 19, 袭人: 21, 秦可卿: 33, 晴雯: 29 };
const NAME_AREA = {}; for (const [no, nm] of Object.entries(AREA_NAME)) (NAME_AREA[nm] ||= []).push(+no);
function hoursOf(str) { if (!str || str === '任意' || str === '—') return null; const set = new Set(); for (const part of str.replace(/时/g, '').split('、')) { const m = part.split('–'); const a = HZ.indexOf(m[0]); const b = m[1] ? HZ.indexOf(m[1]) : a; if (a < 0 || b < 0) return null; for (let h = a; h <= b; h++) set.add(h); } return set; }
const ROWHINT = [];
for (const r of ROWS) {
  const fl = LINE_FLAG[r['线']]; if (!fl) continue;
  const areas = NAME_AREA[String(r['地点']).replace(/（[^）]*）/g, '')]; if (!areas) continue;
  const pre = String(r['前置阶段']);
  let test;
  if (/^\d+$/.test(pre)) test = v => v === +pre; else if (/^>(\d+)$/.test(pre)) test = v => v >= +pre.slice(1); else if (/^(\d+)-(\d+)$/.test(pre)) { const [a, b] = pre.split('-').map(Number); test = v => v >= a && v <= b; } else test = () => true;
  ROWHINT.push({ line: r['线'], flag: fl, areas, hours: hoursOf(r['时辰']), test, ev: r['事件'] });
}
// 练功处（AREA 里 CALL 的带 TRAINSKILL 的过程）：天然庄 王夫人(才华2)、荇叶渚 探春(学养3)、藕香榭 惜春(人缘7)、梨香院 薛蟠(体力1)、
// 东阳塾(气质4)、炼丹房(8)、枕霞居 湘云(豪气6)、曲径通幽 柳湘莲(豪气6)、含芳阁客房(灵气5)
const TRAIN_AREAS = [4, 19, 21, 32, 37, 38, 44, 46, 54];
const TRAIN_SKILL = { 4: 2, 19: 3, 21: 7, 32: 1, 37: 4, 38: 8, 44: 6, 46: 6, 54: 5 };
// 各线用得着的学识（据原文条件：迎春 skill6>250、妙玉 skill5≥550、可卿 GEV1112 skill2+5+7>1200、黛玉 skill2+7、湘云 skill6+7、宝钗 skill3/4、李纨 skill3/7…）
const LINE_SKILLS = { 贾迎春: [6, 7], 王熙凤: [6, 7], 鸳鸯: [6, 7, 4], 妙玉: [5], 秦可卿: [2, 5, 7], 林黛玉: [2, 7], 史湘云: [6, 7, 2], 薛宝钗: [3, 4], 李纨: [3, 7], 尤二姐: [6, 7], 贾元春: [3, 2], 袭人: [2, 7], 晴雯: [7] };
// 线的前置依赖：凤姐线过 13 要迎春获救（GEV01131），鸳鸯线要凤姐线 GEV0114
const LINE_DEPS = { 王熙凤: ['贾迎春'], 鸳鸯: ['王熙凤', '贾迎春'], 尤二姐: ['王熙凤', '贾迎春'] };
const TRAINERS = new Set(['GEV2301', 'GEV1901', 'GEV2001', 'GEV1601', 'GEV2901', 'GEV3201', 'GEV0818', 'GEV3102', 'GEV2701']);
// 原 GEV 触发条件（events.json 的原文条件，按脚本表达式求值）——贪心策略用来判断“去哪儿此刻会触发主线”
const EVJ = JSON.parse(fs.readFileSync(new URL('../data/events.json', import.meta.url), 'utf8'))['事件'];
const GEV_TRIG = [];
for (const e of EVJ) {
  const id = e.id.toUpperCase(); const line = +id.slice(3, 5);
  if (!(e['设定'] || []).length) continue;   // 不改任何状态的日常小过场不算“推进”
  for (const t of e['触发'] || []) {
    const nm = String(t['地点'] || '').replace(/（[^）]*）/g, '');
    const areas = NAME_AREA[nm]; if (!areas) continue;
    const raw = (t['条件'] || []).filter(c => !/^非|it=|上次/.test(c)); const raw0 = [...raw];
    // 事件会写冷却 flag（偶数 flag02–28）而条件里没提它的，多半在过程里按冷却判断：贪心只在冷却为 0 时去
    for (const st of e['设定'] || []) { const m = /^flag(\d+)\s*=/i.exec(st); if (m && +m[1] % 2 === 0 && +m[1] <= 28 && !raw.some(c => new RegExp(`flag0*${+m[1]}\\b`, 'i').test(c))) raw.push(`flag${m[1]}=0`); }
    GEV_TRIG.push({ id, line, areas, conds: raw.map(c => parseExpr(c)), condsRaw: raw0.map(c => parseExpr(c)) });   // condsRaw：不加推测冷却（结局向用）
  }
}
const GEV_TRIG_NEW = GEV_TRIG.filter(t => MAJOR(t.id));   // 天数均衡：主线 GEV 的触发条件
const LINE_NO = { 王熙凤: 1, 林黛玉: 2, 妙玉: 3, 薛宝钗: 4, 贾迎春: 5, 李纨: 6, 鸳鸯: 7, 史湘云: 8, 尤二姐: 9, 贾元春: 10, 秦可卿: 11, 袭人: 13, 晴雯: 15 };
// ---------- 结局向策略（2026-12-20） ----------
const GIRL_LINE = { daiyu: '林黛玉', baochai: '薛宝钗', liwan: '李纨', xiangyun: '史湘云', yingchun: '贾迎春', xiren: '袭人', yuanyang: '鸳鸯', miaoyu: '妙玉' };
const GIRL_HOME_AREAS = { daiyu: 'xiaoxiang', baochai: 'hengwu', liwan: 'daoxiang', xiangyun: 'hongxiang', yingchun: 'zilingzhou', xiren: 'yihong', yuanyang: 'xingqin', miaoyu: 'longcui' };
// 学识目标（CHECKHIGH 门槛 + 余量；pass 另按变体定 skill3）
const GIRL_SKILL_TGT = {
  daiyu: { 2: 500, 3: 230, 4: 500, 5: 500, 6: 230, 7: 230 }, baochai: { 2: 460, 4: 460, 7: 460 }, liwan: { 2: 360, 3: 360, 7: 360 },
  xiangyun: { 6: 580, 4: 270, 5: 270 }, yingchun: { 7: 430, 4: 270, 6: 270 }, xiren: { 2: 170, 3: 170, 4: 170, 5: 170, 6: 170, 7: 170 },
  yuanyang: { 7: 240, 6: 240, 4: 240 }, miaoyu: { 5: 570, 2: 220, 7: 220 },   // GEV0308（禅房叙谈→修禅）要 skill5>=550
};
const END_VARIANTS = [
  { girl: 'daiyu', pass: true, sibao: true }, { girl: 'baochai', pass: true, sibao: true },
  { girl: 'miaoyu', pass: true, sibao: true }, { girl: 'miaoyu', pass: false, sibao: true },
  ...['liwan', 'xiangyun', 'yingchun', 'xiren', 'yuanyang'].flatMap(girl => [{ girl, pass: true, sibao: true }, { girl, pass: true, sibao: false }, { girl, pass: false, sibao: true }]),
  { girl: null, pass: true, sibao: true }, { girl: null, pass: false, sibao: true },   // 四宝在而无知己：LONELY2、BADEND2 只出家（随机/贪心局几乎走不到四宝）
];
const variantKey = v => `${v.girl || '无女主'}|${v.pass ? '中举' : '落榜'}|${v.sibao ? '四宝在' : '四宝失'}`;
const variantKind = v => v.pass ? (v.sibao ? 'HAPPYEND1' : 'HAPPYEND2') : (v.sibao ? 'BADEND2' : 'BADEND1');
const NEV_END = new Set(NEV_ALL.filter(e => e.requires?.ending).map(e => e.id));

// ---------- NEV 预处理 ----------
const STAGE_PEOPLE = ALL.filter(p => p.stageFlag).map(p => [p.id, parseInt(p.stageFlag.slice(4), 10)]);
const FAVOR_FLAG = Object.fromEntries(ALL.filter(p => p.favorFlag).map(p => [p.id, parseInt(p.favorFlag.slice(4), 10)]));
const NEVS = NEV_ALL.map(ev => ({ ev, days: new Set(nevDays(ev)), hours: new Set(ev.when.hours), night: ev.when.hours.every(h => h <= 2), cut: ev.baoyuPresent === false, dream: !!(ev.dream && ev.offstageOk) }));
const NEV_AT = {}; for (const x of NEVS) (NEV_AT[x.ev.at] ||= []).push(x);
// 同一地点同时可触发时：交叉戏优先（它和单人版是同一场的两版时，人多的那版先演），其次窗口先结束的
for (const k of Object.keys(NEV_AT)) NEV_AT[k].sort((a, b) => (b.ev.owner === 'cross') - (a.ev.owner === 'cross') || a.ev.when.dayMax - b.ev.when.dayMax);
// 天数均衡：跟踪的人物（13 条线 + 主要配角）与每件事件涉及的人
const TRACK = ['daiyu', 'baochai', 'yuanchun', 'xiangyun', 'miaoyu', 'yingchun', 'liwan', 'xifeng', 'qinkeqing', 'youerjie', 'yuanyang', 'xiren', 'qingwen',
  'zijuan', 'pinger', 'yinger', 'xiangling', 'siqi', 'tanchun', 'xichun', 'mingyan', 'jialan', 'sheyue'];
const LINE_OWNER = { 1: 'xifeng', 2: 'daiyu', 3: 'miaoyu', 4: 'baochai', 5: 'yingchun', 6: 'liwan', 7: 'yuanyang', 8: 'xiangyun', 9: 'youerjie', 10: 'yuanchun', 11: 'qinkeqing', 13: 'xiren', 15: 'qingwen' };
const DAY_CROWD = 3, SLOT_CROWD = 2;   // 扎堆：一天 ≥3 件 NEV 可触发 / 同一时辰 ≥2 件 NEV 可触发（玩家只能去一处）
const NEV_PASSIVE = new Set(NEV_ALL.filter(e => e.baoyuPresent === false || e.dream).map(e => e.id));   // 过场/梦境：自动播放，不算玩家要赶的
let EV_PEOPLE = null;   // 惰性：SPEAKER_ID 在后面定义
function evPeople(id) {
  if (!EV_PEOPLE) {
    EV_PEOPLE = {};
    for (const ev of NEV_ALL) EV_PEOPLE[ev.id] = [...new Set([...(ev.cast || []), ...(ev.owner !== 'cross' ? [ev.owner] : [])])].filter(p => TRACK.includes(p));
    for (const g of ALL_GEV) { const s = new Set(); const lo = LINE_OWNER[+g.slice(3, 5)]; if (MAJOR(g) && lo) s.add(lo); for (const nm of SPEAKERS[g] || []) { const pid = SPEAKER_ID[nm]; if (pid && TRACK.includes(pid)) s.add(pid); } EV_PEOPLE[g] = [...s]; }
  }
  return EV_PEOPLE[id] || [];
}
const DEBUG = {};
const VOW = 'nf_yuanyang_vow';

// ---------- 一局 ----------
class Game {
  constructor(seed, strat, idx = 0) {
    this.idx = idx;
    this._rs = seed >>> 0; this.strat = strat;
    this.R = () => { const a = this._rs = (this._rs + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // 同 mulberry32，状态可存取（试演用）
    this.v = new Map(); this.items = new Set(); this.skill = [0, 100, 60, 60, 60, 60, 60, 60, 60];
    this.set('day', 1); this.set('hour', 4); this.set('min', 0); this.set('areano', 28);
    this.area = 28; this.over = false; this.ended = false;
    this.gev = new Map(); this.nev = new Map(); this.nf = {}; this.after = {};
    this.weather = {}; for (let d = 1; d <= 91; d++) this.weather[d] = this.R() < 0.25 ? 'rain' : 'clear';
    this.contra = []; this.gevConflict = []; this.calledMajor = false; this.lastNevPlayerSlot = -1;
    this.standins = []; this.deferSkips = []; this.xirenOn = []; this.ycConf = []; this.ycPlace = []; this.gevAt = {};
    this.evLog = []; this.elig = {}; this.seenSlot = new Set(); this.nevSlots = {};
    this.presence = []; this.condStandins = []; this.yejBack = []; this.standinPlace = []; this.deferLog = []; this.plays130 = []; this.makeups = []; this.closed98 = 0; this.y10021after = 0;
    this.endScenes = []; this.echoHits = [];
    this.focus = strat === 'greedy' ? this.pickFocus() : strat === 'ending' ? this.pickEndingFocus() : [];
    this.choiceBias = this.R();
  }
  pickFocus() {
    const lines = Object.keys(LINE_FLAG); const n = 1 + Math.floor(this.R() * 3); const f = [];
    // 每 4 局有 1 局走“深线”（凤姐线→迎春获救→聚宝阁→鸳鸯线，游戏里最长的一条依赖链），其余随机挑 1–3 条线
    if (this.idx % 4 === 0) f.push(this.idx % 8 === 0 ? '王熙凤' : '鸳鸯');
    else while (f.length < n) { const l = lines[Math.floor(this.R() * lines.length)]; if (!f.includes(l)) f.push(l); }
    for (const l of [...f]) for (const d of LINE_DEPS[l] || []) if (!f.includes(d)) f.unshift(d);   // 依赖的线排前面先推
    this.wantSkills = [...new Set(f.flatMap(l => LINE_SKILLS[l] || []))];
    return f;
  }
  pickEndingFocus() {
    const v = this.variant = END_VARIANTS[this.idx % END_VARIANTS.length];
    const f = [GIRL_LINE[v.girl]].filter(l => l && LINE_FLAG[l]);
    if (v.sibao && !f.includes('王熙凤')) f.push('王熙凤');
    for (const l of [...f]) for (const d of LINE_DEPS[l] || []) if (!f.includes(d)) f.unshift(d);
    const tgt = { ...GIRL_SKILL_TGT[v.girl] };
    if (v.pass) tgt[3] = Math.max(tgt[3] || 0, 530); else tgt[3] = Math.min(tgt[3] || 0, 470);
    if (f.includes('贾迎春')) { tgt[6] = Math.max(tgt[6] || 0, 270); this.gateSkills = { 6: 270 }; }   // 迎春线 GEV0508（揭出密室）要 skill6>250（凤姐线问迎春、四宝都卡在这里）
    this.skillTgt = tgt; this.wantSkills = Object.keys(tgt).map(Number).filter(k => tgt[k] > 0);
    this.endRule = GIRL_RULES.find(r => r.girl === v.girl) || null;
    // 四宝要鸳鸯线定情（GEV0123 的条件 flag13=10），所以要四宝的局连带鸳鸯线
    if (v.sibao && !f.includes('鸳鸯')) f.push('鸳鸯');
    this.badGev = new Set([...(v.sibao ? ['GEV0129'] : []), ...(v.girl === 'xiangyun' ? ['GEV08051', 'GEV08052'] : []), ...(v.girl === 'miaoyu' ? ['GEV03031', 'GEV03082'] : [])]);   // 03031/03082 妙玉冷却中去打扰(好感-1)   // 0129 尤二姐投井(四宝路断)；08051 湘云晨练没按时来(好感-5)
    return f;
  }
  // 进展签名：游戏 flag 与学识（不含体力、时刻）——到了地方签名没变 = 白跑（原文条件里还有表外的冷却/时辰/日常闲话）
  progSig() { let o = ''; for (const [k, v] of this.v) if (k[0] === 'f') o += k + '=' + v + ';'; return o + this.skill.slice(2, 8).join(','); }
  // 结局向：选项试演的打分（目标女主好感为主；她的线断了重罚；要四宝的看凤姐线；妙玉局压住豪气；GAMEOVER 最差）
  endScore() {
    const v = this.variant, r = this.endRule; let sc = 0;
    if (r) sc += 100 * this.flag(r.favor);
    if (r && r.line) { const st = this.flag(r.line); if (st >= 90) sc -= 20000; else if (st > 0) sc += 50; }
    const f1 = this.flag(1), f13 = this.flag(13);
    if (v.sibao) {   // 四宝只有一条路：GEV0114 不动宝物(20)→西厢(21)→卯时大厅(22)→鸳鸯定情(flag13=10)后得库房清单(23)→聚宝阁取宝(24)→忘秦舍(99)
      if (f1 === 99) sc += 8000; else if (f1 >= 20 && f1 < 30) sc += 4000 + 300 * (f1 - 20); else if (f1 >= 15 && f1 <= 19) sc -= 4000;
    } else if (f1 === 99) sc -= 4000;
    // 鸳鸯线：3/4/5 → 沁芳亭 GEV0704 → 8 → 忘秦舍 0707 → 9 → 夜访 0708 → 10（定情）；走惜福斋 0705(→6)/0707051(→7) 是死路（之后进缀锦阁就失踪=90）
    if (v.sibao || v.girl === 'yuanyang') sc += 300 * ({ 6: -5, 7: -5, 90: -30 }[f13] ?? Math.min(f13, 10));
    if (v.girl === 'yingchun' && this.flag(9) === 20) sc -= 300;   // 薛蟠救回的迎春第90天会被欺负(flag09=99)
    if (v.girl === 'miaoyu') sc -= 50 * Math.max(0, this.skill[6] - 320);
    if (!v.pass) sc -= 30 * Math.max(0, this.skill[3] - 470);
    sc += this.gev.size;
    for (const [k, t] of Object.entries(this.skillTgt || {})) sc += 2 * Math.min(this.skill[+k], t);   // 学识缺口（练到目标为止）
    if (this.over) sc -= 1e7;
    return sc;
  }
  runArea(a) {
    const name = 'AREA' + String(a).padStart(2, '0');
    if (this.strat !== 'ending') { this.run(name); return; }
    const snap = this.snapshot(), base = this.endScore(); const f16pre = this.flag(16);
    this._policy = 1; this._askSeen = 0; this._askMax = 0; this.run(name);
    // 熟知剧情的玩家：进门就会坏事（目标女主线断、鸳鸯失踪、四宝路断……）且没有选项可挽回的，就不进这道门
    const hitBad = () => [...this.badGev].some(n => (this.gev.get(n) || 0) > (snap.gev.get(n) || 0) && !(n === 'GEV08051' && f16pre === 0));   // 晨练断了(flag16=0)只能吃一次 08051 重新约
    const markAvoid = () => { this.avoided = (this.avoided || 0) + 1; (this._avoidArea ||= {})[a] = this.day; };
    if (!this._askSeen) { this._policy = null; if (this.endScore() < base - 2500 || hitBad()) { this.restore(snap); markAvoid(); } return; }
    let best = { sc: this.endScore(), j: 1 }; const maxN = Math.min(4, this._askMax || 2);
    for (let j = 2; j <= maxN; j++) { this.restore(snap); this._policy = j; this._askSeen = 0; this._askMax = 0; this.run(name); const sc = this.endScore(); if (sc > best.sc) best = { sc, j }; }
    this.restore(snap);
    if (best.sc < base - 2500) { this._policy = null; this._askMax = 0; markAvoid(); return; }
    this._policy = best.j; this.run(name); this._policy = null; this._askMax = 0;
    if (best.j !== 1) this.trialPicks = (this.trialPicks || 0) + 1;
  }
  get(n) {
    if (n.startsWith('skill')) return this.skill[+n.slice(5)] || 0;
    if (n.startsWith('flag')) return this.v.get('f' + (+n.slice(4))) || 0;
    if (n === 'mousex') return this._mx || 0; if (n === 'mousey') return this._my || 0;
    return this.v.get(n) || 0;
  }
  set(n, x) {
    if (n.startsWith('skill')) { this.skill[+n.slice(5)] = x; return; }
    if (n.startsWith('flag')) { this.v.set('f' + (+n.slice(4)), x); return; }
    this.v.set(n, x);
  }
  flag(n) { return this.v.get('f' + n) || 0; }
  get day() { return this.get('day'); } get hour() { return this.get('hour'); }
  // ----- 解释执行 -----
  run(name, depth = 0) {
    const pr = PROCS[name]; if (!pr || depth > 40 || this.over) return;
    if (name === 'SICK') this.sickN = (this.sickN || 0) + 1;
    if (/^GEV\d/.test(name)) { if (MAJOR(name) && !this.gev.has(name)) this.evLog.push({ id: name, day: this.day, hour: this.hour }); this.gev.set(name, (this.gev.get(name) || 0) + 1); if (MAJOR(name)) this.calledMajor = true; this.onGev(name); }
    if (/^GEV130[1-4]$/.test(name)) this.on130x(name);
    if (name === 'SLEEP') this.onXirenScene('SLEEP', this.day);        // 就寝时袭人的台词在 INCDAY 之前
    if (name === 'CHECKHIGH') this._predCH = evalEnding(n => this.get(n));   // 2026-12-20：原文求值前，用 ending_rule 预测（对账）
    (this._stack ||= []).push(name);
    const isG = /^GEV\d/.test(name), saved = this._said, d0 = this.day, h0 = this.hour, a0 = this.area, c0 = isG && d0 >= 1 && d0 <= 90 ? this.ctx(d0, h0) : null;   // 阶段取演出前
    // 每个 GEV 单独记它自己（含其中非 GEV 小过程）的说话人；子 GEV、SLEEP、SICK 各自另查（SLEEP/SICK 里的袭人归代演表），不并进父场
    const iso = isG || name === 'SLEEP' || name === 'SICK';
    if (iso) this._said = new Set();
    try { this.exec(pr, pr.body, 0, depth); } catch (e) { if (e !== EXIT) throw e; } finally { this._stack.pop(); }
    if (iso) { const said = this._said; this._said = saved; if (isG) this.presenceCheck(name, said, d0, h0, a0, c0); }
    if (name === 'CHECKHIGH') { const actual = { f31: this.flag(31), f32: this.flag(32) }; const p = this._predCH; this.endRes = p; this.predMismatch = !p || p.f31 !== actual.f31 || p.f32 !== actual.f32 || p.pass !== (this.skill[3] > 500); }
    if (name === 'CHECKHIGH') this.endRec = { f31: this.flag(31), f32: this.flag(32), sk: [...this.skill], fav: [90,91,92,93,94,95,96,97].map(n => this.flag(n)), st: [3,5,7,9,11,13,15,1].map(n => this.flag(n)), nev: [...this.nev.keys()], nf: { ...this.nf } };   // 2026-12-19 结局：原文 CHECKHIGH 求值后的结局变量
    if (name === 'SICK') this.onXirenScene('SICK', this.day);          // 病倒醒来（INCDAY 之后）袭人说话
  }
  exec(pr, list, start, depth) {
    for (let i = start; i < list.length; i++) {
      if (this.over) return;
      const s = list[i];
      switch (s.t) {
        case 'if': { const r = s.c(this); if (r) this.exec(pr, s.a, 0, depth); else if (s.b) this.exec(pr, s.b, 0, depth); if (!r && s.mk) { if (this.tryMakeup(depth)) throw EXIT; this.onXirenScene('SLEEP', this.day); } break; }   // 普通叫起：袭人的几句在 INCDAY 之后，取醒来那天
        case 'set': this.set(s.n, s.e(this)); break;
        case 'call': if (isDeferred(s.n, this.day)) { this.deferSkips.push([s.n, this.day]); recordDeferral(this.deferLog, s.n, this.day, this.flag(21)); break; } this.run(s.n, depth + 1); break;   // 顺延：跳过不演、flag 不动（记下以备第86天起补演）
        case 'exit': throw EXIT;
        case 'goto': { const L = pr.labels[s.n]; if (L) { this.exec(pr, L.list, L.idx, depth); throw EXIT; } break; }
        case 'ask': this.set('it', this.choose(s.n, pr.name)); break;
        case 'checkitem': this.set('it', this.items.has(s.e(this)) ? 1 : 0); break;
        case 'giveitem': this.items.add(s.e(this)); break;
        case 'getitem': this.items.delete(s.e(this)); break;
        case 'addskill': { const k = s.k(this); this.skill[k] = Math.max(0, Math.min(999, (this.skill[k] || 0) + s.v(this))); break; }
        case 'train': { const k = s.k(this); (this.trainN ||= {})[k] = (this.trainN[k] || 0) + 1; this.skill[k] = Math.min(999, (this.skill[k] || 0) + 10 + Math.floor(this.R() * 11)); this.skill[1] = Math.max(0, this.skill[1] - 5); this.addTime(8); break; }
        case 'inctime': this.addTime(s.h(this) * 8 + s.m(this)); break;
        case 'goto_area': { const a = s.e(this); this.area = a; this.set('areano', a); break; }
        case 'gameover': this.over = true; break;
        case 'say': if (this._said) this._said.add(s.n); break;
        case 'openend': this.ending = s.e(this); break;
      }
    }
  }
  choose(n, proc) {
    if (n <= 1) return 1;
    if (proc === 'SLEEP' && this._chatWant) { this._chatWant = false; return 2; }   // 结局向袭人局：就寝前聊天
    if (proc === 'SLEEP' && this._sleepWant) { this._sleepWant = false; return 1; }
    if (proc === 'SLEEP' && n === 2 && this.strat === 'ending') return this.variant?.girl === 'xiangyun' ? 2 : 1;   // “明天要不要早点叫您”：湘云局早起（卯时去枕霞居看晨练）
    if (TRAINERS.has(proc) && (this.strat === 'greedy' || (this.strat === 'ending' && proc !== 'GEV0818'))) return 1;   // GEV0818 湘云处：练剑/聊天，结局向试演定
    if (this._policy) { this._askSeen = (this._askSeen || 0) + 1; this._askMax = Math.max(this._askMax || 0, n); return Math.min(this._policy, n); }
    return 1 + Math.floor(this.R() * n);
  }
  addTime(units) {
    let m = this.get('min') + units, h = this.hour;
    while (m >= 8) { m -= 8; h++; if (h >= 12) { h = 0; this.set('hour', 0); this.run('INCDAY'); this.tickCut(); } this.set('hour', h); this.tickCut(); }
    this.set('min', m); this.set('hour', h);
  }
  // ----- 作息 / NEV -----
  stageObj() { const st = {}; for (const [id, f] of STAGE_PEOPLE) st[id] = this.flag(f); return st; }
  ctx(day, hour) { return { day, hour, weather: this.weather[day] || 'clear', stage: this.stageObj(), _after: this.after }; }
  reqOk(ev, day, hour) {
    const rq = ev.requires || {};
    const st = id => { const p = PEOPLE[id]; return p?.stageFlag ? this.flag(parseInt(p.stageFlag.slice(4), 10)) : undefined; };
    const grp = q => { for (const [w, vals] of Object.entries(q.stage || {})) if (!vals.includes(st(w))) return false; for (const [w, vals] of Object.entries(q.stageNot || {})) if (vals.includes(st(w))) return false; return true; };
    if (!grp(rq)) return false;
    if (rq.anyOf?.length && !rq.anyOf.some(grp)) return false;
    for (const [w, min] of Object.entries(rq.favor || {})) if (this.flag(FAVOR_FLAG[w]) < min) return false;
    if (!nevFlagsOk(ev, this.nf)) return false;
    for (const a of rq.after || []) if (!this.nev.has(a)) return false;
    for (const [k, vals] of Object.entries(rq.gameFlags || {})) if (!vals.includes(this.flag(parseInt(k.slice(4), 10)))) return false;
    if (rq.ending && !matchEnding(rq.ending, evalEnding(n => this.get(n)))) return false;   // 结局向（2026-12-20）
    return true;
  }
  nevEligible(x, place, day, hour) {
    const ev = x.ev;
    if (this.nev.has(ev.id) || (place && ev.at !== place) || !x.days.has(day) || !x.hours.has(hour)) return false;
    if (ev.when.weather && ev.when.weather !== (this.weather[day] || 'clear')) return false;
    if (!this.reqOk(ev, day, hour)) return false;
    const ctx = this.ctx(day, hour);
    for (const [w, want] of Object.entries(ev.requires?.status || {})) if ((whereIs(w, { ...ctx, nev: false }).status || 'normal') !== want) return false;
    if (!x.dream) for (const c of ev.cast) if (!nevCastOk(c, ev, ctx).ok) return false;
    return true;
  }
  fireNev(x, day, hour) {
    const ev = x.ev;
    // 独立复核（矛盾检出）
    const ctx = this.ctx(day, hour);
    for (const c of ev.cast) {
      if (x.dream) break;
      const r = whereIs(c, { ...ctx, nev: false });
      if (this.after[c] && day > this.after[c].day) this.contra.push(`${ev.id}：${c} 已被 ${this.after[c].ev} 送走后又出场（第${day}天）`);
      if (r.status === 'offstage' || r.status === 'pending') this.contra.push(`${ev.id}：${c} 第${day}天${HZ[hour]}时${r.status}却出场`);
      if (r.status === 'sick' && ev.at !== PEOPLE[c].home) this.contra.push(`${ev.id}：${c} 卧病却在${ev.at}出场`);
      if (c === 'yuanchun' && this.gev.has('GEV1008')) this.contra.push(`${ev.id}：元春告别戏GEV1008后第${day}天出场`);
      if (c === 'yuanchun' && day > 60) this.contra.push(`${ev.id}：元春NEV超出第60天（第${day}天）`);
      if (c === 'xiren' && day >= 78 && day <= 85) { this.contra.push(`${ev.id}：袭人离园期间第${day}天出场`); this.xirenOn.push(ev.id); }
    }
    if (ev.echo?.length) for (const i of nevEchoActive(ev, { nev: this.nev, flags: this.nf })) this.echoHits.push(`${ev.id}#${i}`);
    if (ev.requires?.ending) this.endScenes.push({ id: ev.id, day, hour, pred: evalEnding(n => this.get(n)) });
    this.nev.set(ev.id, { day, hour }); this.evLog.push({ id: ev.id, day, hour });
    if (ev.id === 'NEV-yuanyang-04' || ev.id === 'NEV-yuanyang-02') { const k = `${ev.id} yy=${this.flag(13)} xf=${this.flag(1)}`; DEBUG[k] = (DEBUG[k] || 0) + 1; }
    for (const [k, v] of Object.entries(ev.sets || {})) this.nf[k] = v;
    if (ev.choice?.options?.length) { const o = ev.choice.options[Math.floor(this.R() * ev.choice.options.length)]; for (const [k, v] of Object.entries(o.sets || {})) this.nf[k] = v; }
    for (const a of ev.aftermath || []) this.after[a.who] = { day, ev: ev.id };
  }
  tryNevAt(place) {
    const day = this.day, hour = this.hour; if (day > 90) return false;
    for (const x of NEV_AT[place] || []) { if (x.cut || (x.night && x.dream)) continue; if (this.nevEligible(x, place, day, hour)) { this.fireNev(x, day, hour); this.addTime(4); return true; } }
    return false;
  }
  tickCut() {
    const day = this.day, hour = this.hour; if (day > 90) return;
    for (const x of NEVS) if (x.cut && this.nevEligible(x, null, day, hour)) this.fireNev(x, day, hour);
  }
  dreamNevs(day) {
    if (day > 90) return;
    for (const x of NEVS) if (x.dream && x.night) for (const h of x.ev.when.hours) if (this.nevEligible(x, null, day, h)) { this.fireNev(x, day, h); return; }
  }
  // 通查（fix3）：原 GEV 里这次真说了话的人（按实际走到的分支），作息此刻不在场 / 待引见 / 卧病在别处——只列不修，供人工核对。
  // 梦里的戏不算；代演范围内的袭人不算；元春另有专项（ycConf）也一并列出。
  presenceCheck(name, said, day, hour, area, c0) {
    if (!c0 || !(day >= 1 && day <= 90) || (this._stack || []).includes('DREAM')) return;
    const place = AREA_PLACE[area];
    for (const nm of said) {
      const id = SPEAKER_ID[nm]; if (!id) continue;
      if (id === 'xiren' && standinFor(name, day)) continue;
      // 条件代演（fix4）：按演出前阶段判断（如鸳鸯阶段 90 时 GEV1002 由琥珀代说）
      const sb = standinFor(name, day, undefined, { who: id, getStage: w => c0.stage[w] });
      if (sb) {
        const rb = whereIs(sb.by, { ...c0, nev: false });
        this.condStandins.push(`${name}|${sb.whoName}→${sb.byName}`);
        if (!rb.visible) this.contra.push(`${name}：代演者${sb.byName}第${day}天${HZ[hour]}时不在场`);
        continue;
      }
      const r = whereIs(id, { ...c0, nev: false });
      if (name === 'GEV01173' && id === 'youerjie' && c0.stage.youerjie >= 51 && c0.stage.youerjie <= 55) this.yejBack.push(`${r.visible ? '在场' : '仍不在场'}|尤二姐${c0.stage.youerjie}/凤姐${c0.stage.xifeng}`);
      const st = r.status || 'normal';
      if (st === 'offstage' || st === 'pending') this.presence.push(`${name}|${nm}${c0.stage[id] != null ? '(阶段' + c0.stage[id] + ')' : ''}|${st}|${r.room || ''}`);
      else if (st === 'sick' && place && place !== PEOPLE[id].home && !(r.allowBlocked && r.place === place)) this.presence.push(`${name}|${nm}${c0.stage[id] != null ? '(阶段' + c0.stage[id] + ')' : ''}|卧病在别处|${r.room || ''}@${place}`);
    }
  }
  // GEV1301–1304 每次演出：查重复（同场同一步 flag21 演两次）、补演/自然补上对账
  on130x(name) {
    const day = this.day, f21 = this.flag(21), mk = !!this._makingUp;
    // GEV1304 原文就会重演：选“还是不要吧”或 flag92<60 时 flag21 仍为 4，次日条件仍在就再演（原设计，不算重复）；补演的 1304 只补一次。
    // 1301–1303 每演一次 flag21 必前进，同一步演两次才是重复。另查：补演的 1304 不得落在原文已自己重演过这一步之后的同一天（同日两次）。
    const dup = this.plays130.some(p => p.n === name && p.f21 === f21 && (name !== 'GEV1304' || p.day === day));
    if (dup) this.contra.push(`${name}：同一步（flag21=${f21}）重复演出（第${day}天${mk ? '，补演' : ''}）`);
    if (mk && day < 86) this.contra.push(`${name}：补演落在第${day}天（应≥86）`);
    this.plays130.push({ n: name, f21, day, mk });
    if (!mk && day >= 86) for (const e of this.deferLog) if (!e.done && e.scene === name && e.flagVal === f21) { e.done = true; e.natural = true; e.madeUpDay = day; }
  }
  // 补演：SLEEP 醒来、原文晨起戏都没触发时调用；演了返回 true（调用方随即 EXIT，与原文晨起戏 CALL 后 EXIT 同）
  tryMakeup(depth) {
    const day = this.day; if (day > 90 || this.over) return false;
    const due = makeupDue(this.deferLog, day, n => this.flag(n)); if (!due) return false;
    this._makingUp = true; this.run(due.scene, depth + 1); this._makingUp = false;
    markMadeUp(due.entry, day); this.makeups.push([due.scene, day]);
    return true;
  }
  // 原文有袭人台词的场次：第78–85天在代演范围内记“麝月代演”，否则记冲突
  onXirenScene(name, day) {
    if (!(day >= 78 && day <= 85)) return;
    if (standinFor(name, day)) {
      this.standins.push(name);
      // 代演者此刻须在场、且就在这场戏的地点（怡红院的戏）——fix3 加
      const sb = standinFor(name, day).by, r = whereIs(sb, { ...this.ctx(day, this.hour), nev: false }), place = AREA_PLACE[this.area];
      if (!r.visible) this.contra.push(`${name}：代演者${PEOPLE[sb].short}第${day}天${HZ[this.hour]}时不在场`);
      else if (place && r.place !== place && place === 'yihong') this.standinPlace.push(`${name}：作息${PEOPLE[sb].short}在${r.place}、戏在${place}`);
    }
    else { this.gevConflict.push(['袭人离园期间原GEV用袭人', name]); this.xirenOn.push(name); }
  }
  onGev(name) {
    const day = this.day, hour = this.hour, place = AREA_PLACE[this.area];
    if (name === 'GEV0708' && this.nf[VOW]) this.contra.push(`GEV0708 夜访（以身相许）发生在鸳鸯誓绝（${this.nev.get('NEV-yuanyang-03') ? '第' + this.nev.get('NEV-yuanyang-03').day + '天' : ''}）之后`);
    const sp = SPEAKERS[name] || new Set();
    if (/^GEV(130[1-4]|1008)$/.test(name)) (this.gevAt[name] ||= { day, hour });
    if (sp.has('袭人')) this.onXirenScene(name, day);
    if (sp.has('元春') && name !== 'GEV1008' && this.gevAt.GEV1008 && this.gev.get('GEV1008') && (this.gevAt.GEV1008.day * 12 + this.gevAt.GEV1008.hour) <= day * 12 + hour && this._yc1008Done) {
      // GEV10021 在 hour<=9 时元春并不露面（宝玉只说“不在，被邀去了”），与作息“已回去”不矛盾，只记参考；hour>9 元春露面才算冲突
      if (name === 'GEV10021' && hour <= 9) this.gevConflict.push([`参考（不算冲突）：告别戏GEV1008后宝玉去天仙宝境扑空(flag19=${this.flag(19)})`, name]);
      else this.gevConflict.push([`元春告别戏GEV1008后原GEV元春露面(flag19=${this.flag(19)})`, name]);
    }
    if (name === 'GEV10021' && this._yc1008Done && hour > 9) this.y10021after++;
    if (name === 'GEV1008') this._yc1008Done = true;
    // GEV1002–1008、10021 里元春的台词 vs 作息（阶段取当时游戏 flag，即这场演之前的值）
    // 元春真露面的分支：GEV10021 只在 hour>9（其余时辰是“不在，被邀去了”）；GEV1008 只在 flag19≠11（=11 是晴雯来报“已回去了”的秦钟分支）
    const ycShown = name === 'GEV10021' ? hour > 9 : name === 'GEV1008' ? this.flag(19) !== 11 : true;
    if (name === 'GEV1008') { const k = this.flag(19) === 11 ? 'GEV1008(秦钟分支)' : 'GEV1008(辞行)'; (this.gevAt[k] ||= { day, hour, area: this.area }); }
    if (day <= 90 && /^GEV100[2-8]$|^GEV10021$/.test(name) && sp.has('元春') && ycShown) {   // 2026-12-19 天数均衡二轮：第90天后（结局后）不再查作息，免 whereIs 越界
      const r = whereIs('yuanchun', { ...this.ctx(day, hour), nev: false });
      if (r.status === 'offstage') this.ycConf.push(`${name}(flag19=${this.flag(19)})@第${day}天${HZ[hour]}时 作息：${r.room}`);
      else if (place && r.place !== place) this.ycPlace.push(`${name}：作息在${r.place}、戏在${place}`);
    }
    if (day <= 90 && (sp.has('熙凤') || sp.has('凤姐')) && place && place !== 'nuanxiang') { const r = whereIs('xifeng', { ...this.ctx(day, hour), nev: false }); if (r.status === 'sick') this.gevConflict.push(['凤姐卧病时在别处的原GEV', name]); }
    if (day <= 90 && sp.has('晴雯') && place && place !== 'yihong') { const r = whereIs('qingwen', { ...this.ctx(day, hour), nev: false }); if (r.status === 'sick') this.gevConflict.push(['晴雯卧病时在别处的原GEV', name]); }
  }
  // ----- 动作 -----
  move(a) {
    this.calledMajor = false;
    this.skill[1] -= 1; if (this.skill[1] <= 0) { this.run('SICK'); this.skill[1] = Math.max(this.skill[1], 30); return; }
    if (a >= 100) { this.area = a; this.set('areano', a); this.addTime(2); this.tryNevAt(AREA_PLACE[a]); return; }
    this.set('areano', a); this.run('BEFOREMOVE');
    if (this.get('areano') === a && extraAreaClosed(a, n => this.flag(n))) { this.set('areano', 0); this.closed98++; }   // 运行时规则：flag19=98 天仙宝境也关（standin.js RUNTIME_RULES）
    if (this.get('areano') === 0) { this.addTime(1); return; }
    this.area = a; this.addTime(2);
    const place = AREA_PLACE[a];
    // 此地此刻若有可触发的 NEV：先“试演”一遍原脚本看会不会触发主线 GEV——会，原 GEV 优先；不会，演 NEV（顶替该处的日常小过场）
    const nevHere = this.day <= 90 && (NEV_AT[place] || []).some(x => !x.cut && !(x.night && x.dream) && this.nevEligible(x, place, this.day, this.hour));
    if (nevHere) {
      const snap = this.snapshot();
      this.calledMajor = false;
      this.run('AREA' + String(a).padStart(2, '0'));
      const major = this.calledMajor;
      this.restore(snap);
      if (!major) { this.tryNevAt(place); return; }
    }
    this.calledMajor = false;
    this.runArea(a);
  }
  search() {
    this.calledMajor = false; this.set('areano', this.area); this.set('personno', 0);
    const hz = HERB[this.area]; if (hz && this.R() < 0.6) { this._mx = hz[0]; this._my = hz[1]; } else { this._mx = 0; this._my = 0; }
    this.run('SEARCH'); this.addTime(1);
  }
  sleep() {
    // 结局向袭人局：就寝前先跟袭人聊一个时辰（原文 SLEEP 选项2，亥时以后、寅时以前不许；flag22 冷却当天只加一次好感）
    if (this.strat === 'ending' && this.variant?.girl === 'xiren' && this.hour >= 3 && this.hour <= 10 && this.flag(22) === 0 && this.day <= 90) {
      this.area = 28; this.set('areano', 28); this._chatWant = true; this.run('SLEEP'); this._chatWant = false; this.chats = (this.chats || 0) + 1;
      if (this.over || this.day > 90) return;
    }
    const preDay = this.day, preHour = this.hour;
    this.area = 28; this.set('areano', 28); this._sleepWant = true;
    const nightDay = preHour >= 2 ? preDay + 1 : preDay;       // 子–寅属于下一天
    this.run('SLEEP');
    if (this.day <= 90 && !this.over) this.dreamNevs(Math.min(nightDay, 90));
    // 就寝跳过的子–卯：过场 NEV 补查
    for (let h = 0; h < this.hour; h++) { const d = this.day; if (d > 90) break; for (const x of NEVS) if (x.cut && this.nevEligible(x, null, d, h)) this.fireNev(x, d, h); }
    if (preDay === this.day && preHour >= 2 && !this.over) { this.run('INCDAY'); this.set('hour', 4); }   // 防卡死（SLEEP 里 ASK 没选就寝时）
  }
  snapshot() { return { v: new Map(this.v), items: new Set(this.items), skill: [...this.skill], area: this.area, gev: new Map(this.gev), nc: this.contra.length, gc: this.gevConflict.length,
    ls: [this.standins.length, this.deferSkips.length, this.xirenOn.length, this.ycConf.length, this.ycPlace.length, this.plays130.length, this.makeups.length, this.presence.length, this.standinPlace.length, this.condStandins.length, this.yejBack.length, this.evLog.length], gevAt: { ...this.gevAt }, y8: this._yc1008Done,
    dl: this.deferLog.map(e => ({ ...e })), c98: this.closed98, y21: this.y10021after, nev: new Map(this.nev), nf: { ...this.nf }, after: { ...this.after }, over: this.over, ending: this.ending,
    rs: this._rs, endRec: this.endRec, endRes: this.endRes, es: this.endScenes.length, eh: this.echoHits.length, hour: this.hour }; }
  restore(s) { [this.standins, this.deferSkips, this.xirenOn, this.ycConf, this.ycPlace, this.plays130, this.makeups, this.presence, this.standinPlace, this.condStandins, this.yejBack, this.evLog].forEach((a, i) => { a.length = s.ls[i]; }); this.deferLog = s.dl.map(e => ({ ...e })); this.closed98 = s.c98; this.y10021after = s.y21; this.gevAt = { ...s.gevAt }; this._yc1008Done = s.y8; this.v = new Map(s.v); this.items = new Set(s.items); this.skill = [...s.skill]; this.area = s.area; this.gev = new Map(s.gev); this.contra.length = s.nc; this.gevConflict.length = s.gc; this.nev = new Map(s.nev); this.nf = { ...s.nf }; this.after = { ...s.after }; this.over = s.over; this.ending = s.ending;
    this._rs = s.rs; this.endRec = s.endRec; this.endRes = s.endRes; this.endScenes.length = s.es; this.echoHits.length = s.eh; }   // 2026-12-20：恢复时复制（可多次恢复同一快照，试演用）
  useItem23() { this.set('itemno', 23); this.run('USEITEM'); }
  // 天数均衡：此 (天, 时辰) 可触发的新事件
  scanSlot(d, h) {
    const E = (this.elig[d] ||= { nev: new Set(), gev: new Set(), slotMax: 0, present: null });
    const nowN = [];
    for (const x of NEVS) { const id = x.ev.id; if (!x.days.has(d) || !x.hours.has(h) || this.nev.has(id)) continue; if (this.nevEligible(x, null, d, h)) nowN.push(id); }
    const nowG = [];   // 原 GEV 的可触发扫描太慢（每时辰 200+ 条件），默认关；SIM_GEVSCAN=1 才开。空档/扎堆/各人最长无戏都只用 NEV 可触发 + 实际触发
    const save = this.get('areano');
    if (process.env.SIM_GEVSCAN) for (const t of GEV_TRIG_NEW) {
      if (this.gev.has(t.id) || nowG.includes(t.id)) continue;
      for (const a of t.areas) { this.set('areano', a); if (t.conds.every(c => c(this))) { nowG.push(t.id); break; } }
    }
    this.set('areano', save);
    for (const id of nowN) E.nev.add(id); for (const id of nowG) E.gev.add(id);
    const n = nowN.length + nowG.length; if (n > E.slotMax) E.slotMax = n;
    const key = d * 12 + h; E.nevSlotMax = Math.max(E.nevSlotMax || 0, nowN.filter(id => !NEV_PASSIVE.has(id)).length);
    for (const id of nowN) if (!NEV_PASSIVE.has(id)) { (this.nevSlots[id] ||= []).push(key); (this.slotN ||= {})[key] = (this.slotN[key] || 0) + 1; }
    if (!E.present) { E.present = new Set(); const c = this.ctx(d, h); for (const p of TRACK) { const st = whereIs(p, { ...c, nev: false }).status || 'normal'; if (st !== 'offstage' && st !== 'pending') E.present.add(p); } }
  }
  // ----- 策略 -----
  step() {
    const h = this.hour, d = this.day;
    if (d > 90 || this.over) { this.ended = true; return; }
    { const key = d * 12 + h; if (!this.seenSlot.has(key)) { this.seenSlot.add(key); this.scanSlot(d, h); } }
    if (h <= 2 && h >= 1) { this.skill[1] = Math.max(0, this.skill[1] - 5); this.sleep(); return; }   // 原文 GOODNIGHT：回厢房、体力-5、就寝
    if (this.items.has(23) && h >= 9 && this.R() < 0.5) { this.useItem23(); }
    if (this.strat === 'random') {
      if ((h >= 9 && this.R() < 0.25) || h === 11 || h === 0) { this.sleep(); return; }
      if (this.R() < 0.12) { this.search(); return; }
      this.move(ALL_AREAS[Math.floor(this.R() * ALL_AREAS.length)]); return;
    }
    if (this.strat === 'ending') return this.stepEnding();
    // 贪心
    const target = this.greedyTarget();
    if (target != null && target !== this.area) { this.move(target); return; }
    if (target === this.area) { this._stuck = (this._stuck || 0) + 1; if (this._stuck < 3) { this.search(); return; } }
    this._stuck = 0;
    if (h >= 10 || h === 0) { this.sleep(); return; }
    if (this._trainDay !== d) { this._trainDay = d; this._trained = new Set(); }
    let tr = TRAIN_AREAS.filter(a => !this._trained.has(a) && (this.wantSkills || []).includes(TRAIN_SKILL[a]));
    if (!tr.length || this.R() < 0.2) tr = TRAIN_AREAS.filter(a => !this._trained.has(a));
    if (tr.length && this.R() < 0.75) { const a = tr[Math.floor(this.R() * tr.length)]; this._trained.add(a); this.move(a); return; }
    if (this.R() < 0.1) { this.search(); return; }
    this.move(ALL_AREAS[Math.floor(this.R() * ALL_AREAS.length)]);
  }
  // 结局向：主线（目标女主线 + 依赖/凤姐线）优先；其次按缺口练学识；学识够了就多去她住处（原文好感多在她那里的日常戏）；酉时后就寝
  stepEnding() {
    const h = this.hour, d = this.day;
    // 体力：原文体力≤0 就病倒（昏睡一天、各学识 -10），所以体力见底就早睡（就寝回体力 25）；辰–申之间体力偏低且今天还没跟薛蟠练过，去梨香院练体力
    if (this.skill[1] <= 12) { this.sleep(); return; }
    if (this.skill[1] < 35 && h >= 7 && h <= 9 && this.flag(83) === 0 && this._lxDay !== d) { this._lxDay = d; this.move(32); return; }
    // 湘云晨练（GEV0806–0812）：约好每天早来——flag16=1 时卯时（hour≤3）进枕霞居
    if (this.variant.girl === 'xiangyun' && this.flag(15) >= 4 && this.flag(15) <= 10 && ((h <= 3 && this.flag(16) === 1) || this.flag(16) === 0) && this._xyTried !== d * 12 + h) { this._xyTried = d * 12 + h; this.move(43); return; }
    // 练功：各练功处原文多是一天一次（有的限时辰），缺口大的先练；本时辰练不成的下个时辰再试（一天最多试 3 次），练成了当天不再去
    if (this._trainDay !== d) { this._trainDay = d; this._tr = {}; }
    const tryTrain = () => {
      const tgt = this.skillTgt || {};
      const gate = this.gateSkills || {};   // 卡别的线的门槛学识（迎春线 skill6>250）先练
      const need = Object.entries(tgt).map(([k, t]) => [+k, t - this.skill[+k] + (gate[k] && this.skill[+k] < gate[k] ? 1000 : 0)]).filter(([k, g]) => tgt[k] - this.skill[k] > 0).sort((a, b) => b[1] - a[1]);
      for (const [k] of need) {
        const as = TRAIN_AREAS.filter(a => TRAIN_SKILL[a] === k && !(this._tr[a]?.done) && (this._tr[a]?.n || 0) < 3 && this._tr[a]?.h !== h);
        if (!as.length) continue;
        const a = as[Math.floor(this.R() * as.length)], before = this.skill[k];
        this.move(a);
        const T = (this._tr[a] ||= { n: 0 }); T.n++; T.h = h; if (this.skill[k] > before) T.done = true;
        return true;
      }
      return false;
    };
    if (h < 10 && h !== 0 && this.skill[1] >= 15 && this.R() < 0.5 && tryTrain()) return;
    const target = this.greedyTarget();
    const now = d * 12 + h;
    // 赶主线：到了地方没演出新戏（原文条件里还有表外的冷却/时辰），这处先搁两个时辰
    if (target != null && target !== this.area) { const sig0 = this.progSig(); this.move(target); if (this.progSig() === sig0) (this._blk ||= {})[target] = now + 2; return; }
    if (target === this.area) { this._stuck = (this._stuck || 0) + 1; if (this._stuck < 2) { this.search(); return; } (this._blk ||= {})[target] = now + 2; }
    this._stuck = 0;
    if (h >= 10 || h === 0) { this.sleep(); return; }
    if (this.skill[1] >= 15 && tryTrain()) return;
    const home = (this.variant.girl && PLACE_AREAS[GIRL_HOME_AREAS[this.variant.girl]]) || [];
    if (home.length && this.R() < 0.6) { const a = home[Math.floor(this.R() * home.length)]; if (a !== this.area) { this.move(a); return; } this.search(); return; }
    if (this.R() < 0.1) { this.search(); return; }
    this.move(ALL_AREAS[Math.floor(this.R() * ALL_AREAS.length)]);
  }
  greedyTarget() {
    const d = this.day, h = this.hour;
    // ① 此刻可触发的 NEV：每一步按本局的偏好概率先赶 NEV（深线局 25%，其余 35%–85%），否则先推主线
    const nevPref = this.strat === 'ending' ? 0.12 : this.idx % 4 === 0 ? 0.25 : 0.35 + 0.5 * this.choiceBias;
    if (this.R() < nevPref) {
      const cands = [];
      for (const x of NEVS) { if (x.cut || x.night) continue; if (!x.days.has(d) || !x.hours.has(h) || this.nev.has(x.ev.id)) continue; if (this.nevEligible(x, null, d, h)) cands.push(x); }
      if (cands.length) { const x = cands[Math.floor(this.R() * cands.length)]; const as = PLACE_AREAS[x.ev.at]; return as[Math.floor(this.R() * as.length)]; }
      // 下一时辰会开窗的 NEV：先去等
      if (this.R() < 0.3) for (const x of NEVS) { if (x.cut || x.night || this.nev.has(x.ev.id)) continue; if (x.days.has(d) && x.hours.has(h + 1) && this.reqOk(x.ev, d, h + 1)) { const as = PLACE_AREAS[x.ev.at]; return as[0]; } }
    }
    // ② 主线：按原文触发条件求值，此刻去哪儿会触发（主攻线全看，其余线 30% 看）
    const focusNo = this.focus.map(l => LINE_NO[l]);
    const byLine = {};
    for (const t of GEV_TRIG) {
      if (!focusNo.includes(t.line) && !this._peek) continue;
      const save = this.get('areano');
      const cs = this.strat === 'ending' && t.id === 'GEV0125' ? t.condsRaw : t.conds;   // GEV0125 的冷却是推测加的（原文 AREA03 不看 flag02），结局向按原文
      if (this.strat === 'ending' && this.badGev?.has(t.id)) continue;
      for (const a of t.areas) { if (this._avoidArea && this._avoidArea[a] === this.day) continue; if (this._blk && this._blk[a] > this.day * 12 + this.hour) continue; this.set('areano', a); if (cs.every(c => c(this))) { (byLine[t.line] ||= []).push(a); break; } }
      this.set('areano', save);
    }
    this._peek = this.R() < 0.3;
    if (process.env.SIM_TRACE2 && this.day % 10 === 0 && this.hour <= 6) { const t = GEV_TRIG.find(t => t.id === 'GEV0504'); console.log('504', t && t.areas, t && t.conds.map(c => c(this)), this.gev.get('GEV0504'), this.flag(9)); }
    if (process.env.SIM_TRACE2 && this.day % 10 === 0 && this.hour <= 6) console.log('T', this.day, this.hour, this.area, JSON.stringify(byLine), this.focus.join(','));
    if (this.strat === 'ending') { const ls = focusNo.filter(ln => byLine[ln]?.length); if (ls.length && this.R() < 0.95) { const ln = ls[Math.floor(this.R() * ls.length)]; return byLine[ln][Math.floor(this.R() * byLine[ln].length)]; } }   // 结局向：几条主攻线随机轮着推（不让排在前面的线的日常戏占满）
    else for (const ln of focusNo) if (byLine[ln]?.length && this.R() < 0.8) return byLine[ln][Math.floor(this.R() * byLine[ln].length)];
    if (this.strat === 'ending' && this.R() < 0.7) return null;   // 结局向：非主攻线的戏少赶，把时间留给练功与她住处
    const all = Object.values(byLine).flat();
    if (all.length) return all[Math.floor(this.R() * all.length)];
    return null;
  }
  play() {
    this.run('GEV0101');   // 开场（游戏启动即演）
    let guard = 0;
    while (!this.ended && !this.over && guard++ < 6000) this.step();
    // 2026-12-20：第90天后还没进结局（没在第90天夜就寝，过子时直接到第91天）——照原文丑时强制就寝补走 SLEEP（day>90 → ENDGAME → CHECKHIGH）
    if (!this.over && !this.endRec && this.day > 90) {
      this.endFilled = true; this.area = 28; this.set('areano', 28); this._sleepWant = true; this._chatWant = false; this._policy = null;
      this.run('SLEEP');
      if (!this.over && !this.endRec) { this.endFilledDirect = true; this.run('ENDGAME'); }
    }
    return this;
  }
}
const EXIT = Symbol('exit');
// 通查分类：设计如此（不算矛盾）的几类——园外男子/真人只在事件里出现；登场/离场戏（演出前作息记不在场，这场戏本身就是她来/走）；
// 尤二姐被关在酒窖（阶段55“仍无消息”，酒窖不在园中22处，只有宝玉找得到）的戏。其余进“待核对”。
const PRESENCE_DESIGNED = [
  [/\|(贾琏|薛蟠|孙绍组|孙绍祖|孙浩祖|渺渺真人|柳湘莲|秦钟|贾赦|贾敬|贾瑞|贾雨村|包勇|贾政|贾代儒)[^|]*\|offstage\|/, '园外男子/真人只在事件里出现（作息记不在园）'],
  [/^GEV0200\|(黛玉|紫鹃)/, '登场戏：黛玉进府引见（作息阶段0“待引见”）'],
  [/^GEV0803\|湘云\(阶段1\)/, '登场戏：湘云冷却期满回到枕霞居（作息阶段1“奔丧未归”，冷却到0即本场）'],
  [/^GEV(0123|0124|0126|0907)\|尤二姐\(阶段55\)/, '酒窖里的戏：尤二姐被关在酒窖（作息阶段55“下落不明”=不在园中，宝玉找到/救出她就是本场）'],
  [/^GEV0816\|湘云\(阶段14\)/, '石室里的戏：湘云阶段14“外出不见”其实闭在石室练九阳真经（作息记不在场），宝玉循声下石室找到她就是本场（2026-12-20 收尾）'],
  [/^GEV11011\|黛玉\(阶段[12]\)\|卧病在别处/, '仅时辰差：冥诞作息收在卯–申，原文不限时辰（卯–申以外进蓉珍丛时作息仍记她在潇湘馆卧病）'],
];
const presenceClass = k => (PRESENCE_DESIGNED.find(([re]) => re.test(k)) || [null, '待核对'])[1];
// 原文说话人名 → 作息人物 id（含原文错字：熙姐、孙绍组、孙浩祖）
const SPEAKER_ID = (() => { const m = {}; for (const p of Object.values(PEOPLE)) { m[p.name] = p.id; m[p.short] = p.id; if (p.name.length === 3 && p.name[0] === '贾') m[p.name.slice(1)] = p.id; }
  Object.assign(m, { 熙凤: 'xifeng', 熙姐: 'xifeng', 凤姊: 'xifeng', 孙绍组: 'sunshaozu', 孙浩祖: 'sunshaozu', '尤--姐': 'youerjie' }); delete m['宝玉']; return m; })();

// ---------- 跑 ----------
if (process.env.SIM_DEBUG) {
  const g = new Game(+process.env.SIM_DEBUG, process.env.SIM_STRAT || 'greedy', +(process.env.SIM_IDX || 1));
  if (process.env.SIM_TRACE) { const os = g.step.bind(g); let lastD = 0; g.step = () => { if (g.day !== lastD) { lastD = g.day; console.log(`d${g.day} f9=${g.flag(9)} f10=${g.flag(10)} f96=${g.flag(96)} sk6=${g.skill[6]} sk7=${g.skill[7]} f1=${g.flag(1)} f2=${g.flag(2)} f15=${g.flag(15)}`); } return os(); }; }
  const log = []; const orig = g.run.bind(g);
  g.run = (n, d) => { if (/^GEV\d/.test(n)) log.push(`d${g.day}h${g.hour}@${g.area}:${n}`); return orig(n, d); };
  let steps = 0; g.run('GEV0101'); while (!g.ended && !g.over && steps++ < 6000) g.step();
  console.log('train', JSON.stringify(g.trainN), 'sick', g.gev.get('SICK'), 'avoided', g.avoided, 'trialPicks', g.trialPicks);
  console.log('steps', steps, 'day', g.day, 'hour', g.hour, 'over', g.over, 'skills', g.skill.join(','), 'focus', g.focus.join(','));
  console.log('flags', [...g.v.entries()].filter(([k]) => k.startsWith('f')).map(([k, v]) => k + '=' + v).join(' '));
  console.log('GEV', log.length, log.slice(0, 400).join(' '));
  console.log('NEV', [...g.nev.entries()].map(([k, v]) => k + '@' + v.day + '/' + v.hour).join(' '));
  process.exit(0);
}
const t0 = Date.now();
const stats = { runs: 0, byStrat: {}, nev: {}, gev: {}, nevDays: {}, co: {}, contra: {}, contraSamples: {}, gevConflict: {}, gevConflictSamples: {}, preds: {}, vow: { vow: 0, alt: 0, vowThen0708: 0, gev0708: 0 }, endings: {}, finalStageHist: {},
  standin: { scenes: {}, scenesGames: {}, games: 0 }, defer: { skips: {}, games: 0, total: 0, resumedGames: 0 }, xiren7885: { total: 0, games: 0, by: {} },
  gev130x86: { any: 0, by: {} }, gev130x7885: 0,
  makeup: { entries: 0, games: 0, natural: 0, madeUp: 0, pending: 0, pendingWhy: {}, by: {}, madeUpBy: {}, reached86: 0, reached86Done: 0, gamesReached86: 0, gamesAllDone: 0, dayHist: {} },
  presence: {}, presenceGames: {}, standinPlace: {}, condStandin: { total: 0, games: 0, by: {} }, yejBack: { total: 0, games: 0, by: {} },
  tianxian98: { closedHits: 0, closedGames: 0, y10021After1008: 0, y10021Games: 0, f98Games: 0 }, ycConf: { total: 0, games: 0, by: {} }, ycPlace: { total: 0, by: {} }, gev1008At: {} };
const nevIds = NEV_ALL.map(e => e.id);
for (const id of nevIds) { stats.nev[id] = { random: 0, greedy: 0, ending: 0 }; stats.nevDays[id] = {}; stats.preds[id] = { predsAll: 0, fired: 0 }; }
for (const g of ALL_GEV) stats.gev[g] = { random: 0, greedy: 0, ending: 0 };
const coCount = {};  // 'a|b' → 同局次数
function runOne(i, strat) {
  const g = new Game(SEED * 7919 + i * 104729 + (strat === 'greedy' ? 1 : strat === 'ending' ? 2 : 0), strat, i).play();
  endingStats(g, strat, i);
  densityOf(g, strat);
  stats.runs++; stats.byStrat[strat] = (stats.byStrat[strat] || 0) + 1;
  const fired = [...g.nev.keys()];
  for (const id of fired) { stats.nev[id][strat]++; const d = g.nev.get(id).day; stats.nevDays[id][d] = (stats.nevDays[id][d] || 0) + 1; }
  for (const [n] of g.gev) if (stats.gev[n]) stats.gev[n][strat]++;
  for (const id of nevIds) { const preds = NEV_BY_ID[id].requires?.after || []; if (strat !== 'ending' && preds.length && preds.every(p => g.nev.has(p))) { stats.preds[id].predsAll++; if (g.nev.has(id)) stats.preds[id].fired++; } }
  if (strat !== 'ending') for (let a = 0; a < fired.length; a++) for (let b = a + 1; b < fired.length; b++) { const k = fired[a] < fired[b] ? fired[a] + '|' + fired[b] : fired[b] + '|' + fired[a]; coCount[k] = (coCount[k] || 0) + 1; }
  for (const c of g.contra) { const k = c.replace(/第\d+天/g, '第N天').replace(/[子丑寅卯辰巳午未申酉戌亥]时/g, ''); stats.contra[k] = (stats.contra[k] || 0) + 1; stats.contraSamples[k] ||= `${strat}#${i}：${c}`; }
  for (const k of new Set(g.gevConflict.map(([kind, ev]) => `${kind}：${ev}`))) stats.gevConflict[k] = (stats.gevConflict[k] || 0) + 1;   // 按局计
  if (g.nev.has('NEV-yuanyang-03')) stats.vow.vow++; if (g.nev.has('NEV-yuanyang-04')) stats.vow.alt++;
  if (g.gev.has('GEV0708')) stats.vow.gev0708++;
  if (g.contra.some(c => c.startsWith('GEV0708'))) stats.vow.vowThen0708++;
  const e = g.ending ?? '无'; stats.endings[e] = (stats.endings[e] || 0) + 1;
  if (process.env.SIM_ENDDUMP) fs.appendFileSync(process.env.SIM_ENDDUMP, JSON.stringify({ strat, i, over: g.over, day: g.day, rec: g.endRec || null, focus: g.focus }) + '\n');
  // 代演 / 顺延 / 元春
  if (g.standins.length) stats.standin.games++;
  for (const n of g.standins) stats.standin.scenes[n] = (stats.standin.scenes[n] || 0) + 1;
  for (const n of new Set(g.standins)) stats.standin.scenesGames[n] = (stats.standin.scenesGames[n] || 0) + 1;
  if (g.deferSkips.length) stats.defer.games++;
  stats.defer.total += g.deferSkips.length;
  for (const [n] of g.deferSkips) stats.defer.skips[n] = (stats.defer.skips[n] || 0) + 1;
  if (g.xirenOn.length) stats.xiren7885.games++;
  stats.xiren7885.total += g.xirenOn.length;
  for (const n of g.xirenOn) stats.xiren7885.by[n] = (stats.xiren7885.by[n] || 0) + 1;
  let any86 = false, in7885 = false;
  for (const n of ['GEV1301', 'GEV1302', 'GEV1303', 'GEV1304']) { const t = g.gevAt[n]; if (!t) continue; if (t.day >= 86) { any86 = true; stats.gev130x86.by[n] = (stats.gev130x86.by[n] || 0) + 1; } if (t.day >= 78 && t.day <= 85) in7885 = true; }
  // 注：gevAt 只记每场首次；一场在本局多次演时也检查（原文每场改 flag21，同一场不会重演）
  if (any86) stats.gev130x86.any++;
  if (in7885) stats.gev130x7885++;
  if (g.deferSkips.length && any86) stats.defer.resumedGames++;
  // 补演对账（每条顺延条目：自然补上 / 补演 / 未补上及原因）
  const M = stats.makeup;
  if (g.deferLog.length) {
    M.games++;
    const lastDay = g.day;                              // 本局结束时的天（>90 表示走到了第90天就寝）
    const reached86 = lastDay >= 86;
    let allDone = true;
    for (const e of g.deferLog) {
      M.entries++; M.by[e.scene] = (M.by[e.scene] || 0) + 1;
      const ok = e.done && !e.void;
      if (e.natural) M.natural++; else if (ok) { M.madeUp++; M.madeUpBy[e.scene] = (M.madeUpBy[e.scene] || 0) + 1; }
      if (ok) M.dayHist[e.madeUpDay] = (M.dayHist[e.madeUpDay] || 0) + 1;
      if (reached86) { M.reached86++; if (ok) M.reached86Done++; }
      if (!ok) {
        allDone = false; M.pending++;
        const why = e.void ? 'flag21被别处改走' : g.over ? '游戏提前结束(GAMEOVER)' : !reached86 ? '没活到第86天' : '第86天后没有空出的晨起（每天都被别的晨起戏占）';
        M.pendingWhy[why] = (M.pendingWhy[why] || 0) + 1;
      }
    }
    if (reached86) { M.gamesReached86++; if (allDone) M.gamesAllDone++; }
  }
  if (g.condStandins.length) stats.condStandin.games++; stats.condStandin.total += g.condStandins.length;
  for (const k of g.condStandins) stats.condStandin.by[k] = (stats.condStandin.by[k] || 0) + 1;
  if (g.yejBack.length) stats.yejBack.games++; stats.yejBack.total += g.yejBack.length;
  for (const k of g.yejBack) stats.yejBack.by[k] = (stats.yejBack.by[k] || 0) + 1;
  for (const k of g.standinPlace) stats.standinPlace[k] = (stats.standinPlace[k] || 0) + 1;
  for (const k of g.presence) stats.presence[k] = (stats.presence[k] || 0) + 1;
  for (const k of new Set(g.presence)) stats.presenceGames[k] = (stats.presenceGames[k] || 0) + 1;
  const T = stats.tianxian98;
  T.closedHits += g.closed98; if (g.closed98) T.closedGames++;
  T.y10021After1008 += g.y10021after; if (g.y10021after) T.y10021Games++;
  if (g.flag(19) === 98) T.f98Games++;
  if (g.ycConf.length) stats.ycConf.games++;
  stats.ycConf.total += g.ycConf.length;
  for (const c of g.ycConf) { const k = c.split('@')[0]; stats.ycConf.by[k] = (stats.ycConf.by[k] || 0) + 1; stats.ycConfSample ||= `${strat}#${i}：${c}`; }
  stats.ycPlace.total += g.ycPlace.length;
  for (const c of g.ycPlace) stats.ycPlace.by[c] = (stats.ycPlace.by[c] || 0) + 1;
  for (const br of ['GEV1008(辞行)', 'GEV1008(秦钟分支)']) if (g.gevAt[br]) { const k = br + '|' + (g.gevAt[br].day * 12 + g.gevAt[br].hour); stats.gev1008At[k] = (stats.gev1008At[k] || 0) + 1; }
}
// ---------- 结局统计（每局，2026-12-20；按策略单独记） ----------
function endingStats(g, strat, i) {
  const E = ((stats.end ||= {})[strat] ||= { games: 0, early: 0, filled: 0, filledDirect: 0, noEnd: 0, predMismatch: 0, byKey: {}, byKind: {}, byGirl: {}, chats: 0, trialPicks: 0 });
  E.games++; E.chats += g.chats || 0; E.trialPicks += g.trialPicks || 0; E.avoided = (E.avoided || 0) + (g.avoided || 0);
  if (g.endFilled) E.filled++; if (g.endFilledDirect) E.filledDirect++;
  let fin = null;
  if (g.endRes) { fin = g.endRes; if (g.predMismatch) E.predMismatch++; }
  else if (g.over) E.early++; else E.noEnd++;
  const key = fin ? endingKey(fin) : g.over ? '提前结束(GAMEOVER)' : '未进结局';
  E.byKey[key] = (E.byKey[key] || 0) + 1;
  if (fin) { E.byKind[fin.kind] = (E.byKind[fin.kind] || 0) + 1; const gk = fin.girl || '无'; E.byGirl[gk] = (E.byGirl[gk] || 0) + 1; }
  if (strat === 'ending' && g.variant) {
    const vk = variantKey(g.variant), V = ((stats.endVariant ||= {})[vk] ||= { games: 0, hitGirl: 0, hitKind: 0, hitBoth: 0, byKey: {}, near: {} });
    V.games++; V.byKey[key] = (V.byKey[key] || 0) + 1;
    const want = fin && fin.girl === g.variant.girl && fin.kind === variantKind(g.variant);
    if (fin) { if (fin.f31 === (g.endRule ? g.endRule.f31 : 0)) V.hitGirl++; if (fin.kind === variantKind(g.variant)) V.hitKind++; if (want) V.hitBoth++; }
    // 没成的局差在哪：逐条看 CHECKHIGH 条件（记缺项，便于调策略）
    if (g.endRec && !want && g.endRule) {
      const r = g.endRule, sk = g.endRec.sk, fv = g.endRec.fav[r.favor - 90];
      const miss = [];
      if (r.line && !(g.flag(r.line) > 0 && g.flag(r.line) < 90)) miss.push(`线flag${r.line}=${g.flag(r.line)}`);
      if (!(fv > 85)) miss.push(`好感≤85`);
      if (g.variant.sibao && g.endRec.f32 !== 1) miss.push('四宝');
      if (!g.variant.sibao && g.endRec.f32 === 1) miss.push('四宝多了');
      if (g.variant.pass !== (sk[3] > 500)) miss.push(g.variant.pass ? '学养≤500' : '学养>500');
      const getS = n => n.startsWith('skill') ? sk[+n.slice(5)] : n === 'flag01' ? 99 : n === 'flag' + r.favor ? 99 : r.line && n === 'flag' + String(r.line).padStart(2, '0') ? 10 : g.flag(+n.slice(4));
      if (!r.test(getS)) miss.push('学识');
      if (fin && fin.f31 && fin.f31 !== r.f31) miss.push(`被${fin.girl || fin.f31}覆盖`);
      for (const m of miss) V.near[m] = (V.near[m] || 0) + 1;
    }
  }
  // 结局向 NEV：触发时预测 vs 最终
  const R = (stats.endScene ||= {});
  for (const id of NEV_END) {
    const ev = NEV_BY_ID[id]; const S = (R[id] ||= { route: 0, routeFired: 0, fired: 0, firedByStrat: {}, mismatch: 0, mismatchBy: {}, predDays: {}, noFinal: 0 });
    const onRoute = !!fin && matchEnding(ev.requires.ending, fin) && Object.entries(ev.requires.gameFlags || {}).every(([k, vals]) => vals.includes(g.flag(parseInt(k.slice(4), 10))));
    if (onRoute) S.route++;
    const fx = g.endScenes.find(x => x.id === id);
    if (fx) {
      S.fired++; S.firedByStrat[strat] = (S.firedByStrat[strat] || 0) + 1; S.predDays[fx.day] = (S.predDays[fx.day] || 0) + 1;
      if (onRoute) S.routeFired++;
      else if (!fin) S.noFinal++;
      else { S.mismatch++; const k = endingKey(fin); S.mismatchBy[k] = (S.mismatchBy[k] || 0) + 1; }
    }
  }
  // 互斥：同局两条女主收束戏
  const girlScenes = g.endScenes.filter(x => typeof NEV_BY_ID[x.id].requires.ending.girl === 'string');
  if (girlScenes.length > 1) stats.endGirlDup = (stats.endGirlDup || 0) + 1;
  for (const h of g.echoHits) (stats.echo ||= {})[h] = (stats.echo[h] || 0) + 1;
}
// ---------- 天数均衡统计（每局） ----------
function densityOf(g, strat) {
  const D = ((stats.dens ||= {})[strat] ||= { games: 0, reached: {}, nevElig: {}, gevElig: {}, anyElig: {}, firedNev: {}, firedGev: {}, firedAny: {}, emptyElig: {}, emptyFired: {}, crowdDay: {}, crowdSlot: {},
    gapDaysSum: 0, longestEmptyHist: {}, longestNoFiredHist: {}, gamesWithGap2: 0, gamesCrowd: 0, crowdDaysSum: 0, slotCrowdDaysSum: 0,
    person: {}, nevMiss: {} });
  D.games++;
  const last = Math.min(90, g.day > 90 ? 90 : g.day - 1);   // 完整过完的最后一天
  const firedBy = {}; for (const e of g.evLog) if (e.day >= 1 && e.day <= 90) (firedBy[e.day] ||= []).push(e.id);
  let run = 0, best = 0, runF = 0, bestF = 0, gapDays = 0, crowdDays = 0, slotCrowdDays = 0;
  const pEvDays = {}; for (const p of TRACK) pEvDays[p] = { e: new Set(), f: new Set() };
  for (let d = 1; d <= last; d++) {
    const E = g.elig[d]; const fired = firedBy[d] || [];
    D.reached[d] = (D.reached[d] || 0) + 1;
    const nN = E ? E.nev.size : 0, nG = E ? E.gev.size : 0;
    const allIds = new Set([...(E ? E.nev : []), ...(E ? E.gev : []), ...fired]);
    D.nevElig[d] = (D.nevElig[d] || 0) + nN; D.gevElig[d] = (D.gevElig[d] || 0) + nG;
    if (allIds.size) D.anyElig[d] = (D.anyElig[d] || 0) + 1;
    const fN = fired.filter(x => x.startsWith('NEV')).length, fG = fired.length - fN;
    D.firedNev[d] = (D.firedNev[d] || 0) + fN; D.firedGev[d] = (D.firedGev[d] || 0) + fG;
    if (fired.length) D.firedAny[d] = (D.firedAny[d] || 0) + 1;
    if (!nN && !fired.length) { D.emptyElig[d] = (D.emptyElig[d] || 0) + 1; gapDays++; run++; best = Math.max(best, run); } else run = 0;
    if (!fired.length) { D.emptyFired[d] = (D.emptyFired[d] || 0) + 1; runF++; bestF = Math.max(bestF, runF); } else runF = 0;
    const nevActive = E ? [...E.nev].filter(id => !NEV_PASSIVE.has(id)).length : 0;
    if (nevActive >= DAY_CROWD) { D.crowdDay[d] = (D.crowdDay[d] || 0) + 1; crowdDays++; }
    if (E && (E.nevSlotMax || 0) >= SLOT_CROWD) { D.crowdSlot[d] = (D.crowdSlot[d] || 0) + 1; slotCrowdDays++; }
    for (const id of allIds) for (const p of evPeople(id)) pEvDays[p].e.add(d);
    for (const id of fired) for (const p of evPeople(id)) pEvDays[p].f.add(d);
    // 在场：当天扫过就按扫描结果；没扫到（整天睡/病）按前一天
    if (E && E.present) g._lastPresent = E.present;
    const pres = (E && E.present) || g._lastPresent || new Set();
    for (const p of TRACK) {
      const P = (D.person[p] ||= { present: {}, elig: {}, fired: {}, gapEligHist: {}, gapFiredHist: {}, gapEligSum: 0, gapFiredSum: 0, n: 0 });
      if (pres.has(p)) P.present[d] = (P.present[d] || 0) + 1;
      if (pEvDays[p].e.has(d)) P.elig[d] = (P.elig[d] || 0) + 1;
      if (pEvDays[p].f.has(d)) P.fired[d] = (P.fired[d] || 0) + 1;
      (pEvDays[p].pres ||= []).push(pres.has(p) || pEvDays[p].e.has(d));
    }
  }
  D.gapDaysSum += gapDays; D.longestEmptyHist[best] = (D.longestEmptyHist[best] || 0) + 1; D.longestNoFiredHist[bestF] = (D.longestNoFiredHist[bestF] || 0) + 1;
  if (best >= 2) D.gamesWithGap2++; D.crowdDaysSum += crowdDays; D.slotCrowdDaysSum += slotCrowdDays; if (crowdDays) D.gamesCrowd++;
  if (last >= 80) for (const p of TRACK) {      // 只算过完第80天的局：在场日里最长连续无戏（可触发 / 实际触发）
    const P = D.person[p]; P.n++;
    for (const key of ['e', 'f']) {
      let r = 0, b = 0; const set = pEvDays[p][key], pres = pEvDays[p].pres || [];
      for (let d = 1; d <= last; d++) { if (!pres[d - 1]) continue; if (set.has(d)) r = 0; else { r++; b = Math.max(b, r); } }
      const H = key === 'e' ? P.gapEligHist : P.gapFiredHist; H[b] = (H[b] || 0) + 1; if (key === 'e') P.gapEligSum += b; else P.gapFiredSum += b;
    }
  }
  const firedSlot = {}; for (const e of g.evLog) { const k = e.day * 12 + e.hour; (firedSlot[k] ||= new Set()).add(e.id); }
  for (const [id, keys] of Object.entries(g.nevSlots)) {
    const M = (D.nevMiss[id] ||= { eligGames: 0, firedGames: 0, missGames: 0, missSlots: 0, missCrowded: 0, missOtherFired: 0, missNevClash: 0 });
    M.eligGames++; if (g.nev.has(id)) { M.firedGames++; continue; }
    M.missGames++; M.missSlots += keys.length;
    for (const k of keys) { const of = firedSlot[k] && [...firedSlot[k]].some(x => x !== id), nc = (g.slotN[k] || 0) >= 2; if (of) M.missOtherFired++; if (nc) M.missNevClash++; if (of || nc) M.missCrowded++; }
  }
}
const inPart = i => !PART || i % PART[1] === PART[0];
if (MERGE == null) {
  for (let i = 0; i < N_RAND; i++) if (inPart(i)) runOne(i, 'random');
  for (let i = 0; i < N_GREEDY; i++) if (inPart(i)) runOne(i, 'greedy');
  for (let i = 0; i < N_END; i++) if (inPart(i)) runOne(i, 'ending');
}
if (PART) {
  fs.writeFileSync(path.join(process.env.SIM_DIR || HERE, `simulate_part_${PART[0]}.json`), JSON.stringify({ stats, coCount, debug: DEBUG, secs: (Date.now() - t0) / 1000 }));
  console.log(`第 ${PART[0]}/${PART[1]} 段：${stats.runs} 局，${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
  process.exit(0);
}
let partSecs = 0;
if (MERGE != null) {
  const addTo = (A, B) => { for (const [k, v] of Object.entries(B)) { if (typeof v === 'number') A[k] = (A[k] || 0) + v; else if (v && typeof v === 'object') { A[k] ||= {}; addTo(A[k], v); } else if (A[k] == null) A[k] = v; } };
  for (let k = 0; k < MERGE; k++) {
    const P = JSON.parse(fs.readFileSync(path.join(process.env.SIM_DIR || HERE, `simulate_part_${k}.json`), 'utf8'));
    for (const key of ['contraSamples', 'gevConflictSamples']) for (const [kk, vv] of Object.entries(P.stats[key] || {})) stats[key][kk] ||= vv;
    stats.ycConfSample ||= P.stats.ycConfSample;
    const { contraSamples, gevConflictSamples, ycConfSample, ...rest } = P.stats; addTo(stats, rest); addTo(coCount, P.coCount); addTo(DEBUG, P.debug); partSecs += P.secs;
  }
}
const secs = MERGE != null ? partSecs : (Date.now() - t0) / 1000;

// ---------- 汇总 ----------
const tot = id => stats.nev[id].random + stats.nev[id].greedy;
const RG = Math.max(1, (stats.byStrat.random || 0) + (stats.byStrat.greedy || 0));   // 2026-12-20：可达率只按随机+贪心局算，结局向局另记
const nevTable = NEV_ALL.map(ev => ({ id: ev.id, ending: stats.nev[ev.id].ending || 0, title: ev.title, owner: ev.owner, window: `${ev.when.dayMin}–${ev.when.dayMax}`, random: stats.nev[ev.id].random, greedy: stats.nev[ev.id].greedy,
  rate: +(tot(ev.id) / RG).toFixed(4), endingRate: +((stats.nev[ev.id].ending || 0) / Math.max(1, N_END)).toFixed(4), randRate: +(stats.nev[ev.id].random / Math.max(1, N_RAND)).toFixed(4), greedyRate: +(stats.nev[ev.id].greedy / Math.max(1, N_GREEDY)).toFixed(4),
  earliestDay: Math.min(...Object.keys(stats.nevDays[ev.id]).map(Number), Infinity), predsAll: stats.preds[ev.id].predsAll, firedGivenPreds: stats.preds[ev.id].fired }));
const never = nevTable.filter(r => r.random + r.greedy === 0).map(r => r.id);
const neverAll = nevTable.filter(r => r.random + r.greedy + r.ending === 0).map(r => r.id);   // 2026-12-20：含结局向局（X-20–X-27 只在结局向局能稳定走到）
const chainBreak = nevTable.filter(r => r.predsAll > 20 && r.firedGivenPreds === 0).map(r => `${r.id}（前置全齐 ${r.predsAll} 局，从未触发）`);
// 互斥：窗口重叠、各自≥5% 却从不同局
const exclusive = [];
for (let a = 0; a < NEV_ALL.length; a++) for (let b = a + 1; b < NEV_ALL.length; b++) {
  const A = NEV_ALL[a], B = NEV_ALL[b];
  if (A.when.dayMax < B.when.dayMin || B.when.dayMax < A.when.dayMin) continue;
  const ra = tot(A.id) / RG, rb = tot(B.id) / RG; if (ra < 0.02 || rb < 0.02 || ra * rb * RG < 5) continue;
  const k = A.id < B.id ? A.id + '|' + B.id : B.id + '|' + A.id; const c = coCount[k] || 0;
  const expect = ra * rb * RG;
  if (c === 0) exclusive.push({ a: A.id, b: B.id, ra: +ra.toFixed(3), rb: +rb.toFixed(3), expect: +expect.toFixed(1), designed: designedExclusive(A, B) });
}
function designedExclusive(A, B) { const fa = Object.entries(A.requires?.flags || {}).filter(([, v]) => v === false).map(([k]) => k), fb = Object.entries(B.requires?.flags || {}).filter(([, v]) => v === false).map(([k]) => k); const sa = Object.keys(A.sets || {}), sb = Object.keys(B.sets || {}); return fa.some(k => sb.includes(k)) || fb.some(k => sa.includes(k)); }
// 设计上互斥的两版（同一场戏）：应当从不同局
const designedPairs = [['NEV-X-01', 'NEV-miaoyu-02'], ['NEV-yuanyang-03', 'NEV-yuanyang-04']].map(([a, b]) => ({ a, b, ra: tot(a), rb: tot(b), together: coCount[a < b ? a + '|' + b : b + '|' + a] || 0 }));
// 从未触发的原 GEV：脚本里有没有人 CALL 它（没有 = 死代码，本就不可达）
const CALLERS = {}; for (const pr of Object.values(PROCS)) for (const r of pr.raw) { const m = /^call\s+(\S+)/i.exec(r.text); if (m) (CALLERS[m[1].toUpperCase()] ||= new Set()).add(pr.name); }
const gevTable = ALL_GEV.map(g => ({ id: g, random: stats.gev[g].random, greedy: stats.gev[g].greedy, rate: +((stats.gev[g].random + stats.gev[g].greedy) / RG).toFixed(4), ending: stats.gev[g].ending || 0 }));
const gevNever = gevTable.filter(r => r.random + r.greedy === 0).map(r => r.id);
const gevNeverDetail = gevNever.map(id => ({ id, callers: [...(CALLERS[id] || [])], dead: !(CALLERS[id]?.size) }));
const g1008 = {};
for (const br of ['GEV1008(辞行)', 'GEV1008(秦钟分支)']) {
  const ks = Object.entries(stats.gev1008At).filter(([k]) => k.startsWith(br + '|')); if (!ks.length) { g1008[br] = null; continue; }
  const m = Math.min(...ks.map(([k]) => +k.split('|')[1]));
  g1008[br] = { day: Math.floor(m / 12), hour: m % 12, games: ks.reduce((a, [, n]) => a + n, 0) };
}
const out = {
  time: new Date().toISOString(), seed: SEED, runs: stats.runs, byStrat: stats.byStrat, seconds: secs,
  assumptions: '每时辰8刻、换地点2刻、NEV 4刻、TRAINSKILL +10～20/1时辰、初始体力100/其余60、天气晴75%雨25%、过亥入子 INCDAY、丑时强制就寝',
  nev: nevTable, never, neverAll, chainBreak, exclusive, designedPairs, gevNeverDetail, contradictions: stats.contra, contraSamples: stats.contraSamples,
  vow: stats.vow, gevConflicts: stats.gevConflict,
  standin: stats.standin, defer: stats.defer, makeup: stats.makeup, tianxian98: stats.tianxian98, presence: stats.presence, presenceGames: stats.presenceGames, standinPlace: stats.standinPlace, condStandin: stats.condStandin, youerjieBackToWestWing: stats.yejBack,
  presenceClassified: Object.fromEntries(Object.entries(stats.presenceGames).map(([k, n]) => [k, { games: n, class: presenceClass(k) }])), xiren7885: stats.xiren7885, gev130x86: stats.gev130x86, gev130x7885: stats.gev130x7885,
  yuanchunGevConflict: { ...stats.ycConf, sample: stats.ycConfSample || null }, yuanchunGevPlaceDiff: stats.ycPlace, gev1008Earliest: g1008, gev1008Hist: stats.gev1008At,
  density: stats.dens,
  gev: gevTable, gevNever, endings: stats.endings,
  endingBranch: { byStrat: stats.end, variants: stats.endVariant, scenes: stats.endScene, girlSceneDup: stats.endGirlDup || 0, echo: stats.echo || {}, nEnd: N_END }, scriptWarnings: SCRIPT_WARN, debug: DEBUG,
};
fs.writeFileSync(path.join(process.env.SIM_DIR || HERE, 'simulate_result.json'), JSON.stringify(out, null, 1));
console.log(`模拟 ${stats.runs} 局（随机 ${N_RAND}、贪心 ${N_GREEDY}、结局向 ${N_END}，种子 ${SEED}），用时 ${secs.toFixed(0)} 秒`);
for (const [st, E] of Object.entries(stats.end || {})) console.log(`结局[${st}] ${E.games} 局：提前结束 ${E.early}、补跑ENDGAME ${E.filled}（直接 ${E.filledDirect}）、未进结局 ${E.noEnd}、ending_rule 与原文不符 ${E.predMismatch}；${Object.entries(E.byKey).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join('，')}`);
for (const [vk, V] of Object.entries(stats.endVariant || {})) console.log(`  结局向 ${vk}：${V.games} 局，命中 ${V.hitBoth}（女主 ${V.hitGirl}、结局类 ${V.hitKind}）；差：${Object.entries(V.near).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}×${n}`).join(' ')}`);
for (const [id, S] of Object.entries(stats.endScene || {})) console.log(`  结局戏 ${id}：对应路线 ${S.route} 局、其中演了 ${S.routeFired}（${S.route ? (100 * S.routeFired / S.route).toFixed(1) : '-'}%）；共演 ${S.fired}，与最终结局不符 ${S.mismatch}（${S.fired ? (100 * S.mismatch / S.fired).toFixed(1) : '-'}%）${S.mismatch ? JSON.stringify(S.mismatchBy) : ''}`);
console.log(`同局两条女主收束戏：${stats.endGirlDup || 0} 局；回响生效：${JSON.stringify(stats.echo || {})}`);
console.log(`NEV ${NEV_ALL.length} 条：可达 ${NEV_ALL.length - never.length}，永不触发 ${never.length}${never.length ? '：' + never.join('、') : ''}（随机+贪心）；含结局向局：可达 ${NEV_ALL.length - neverAll.length}，永不触发 ${neverAll.length}${neverAll.length ? '：' + neverAll.join('、') : ''}`);
console.log(`可达率最低 10 条：${[...nevTable].sort((a, b) => a.rate - b.rate).slice(0, 10).map(r => `${r.id} ${(r.rate * 100).toFixed(1)}%`).join('，')}`);
console.log(`前置链断裂：${chainBreak.length ? chainBreak.join('；') : '无'}`);
console.log(`窗口重叠却从不同局（各≥5%）：${exclusive.length} 对；其中设计互斥 ${exclusive.filter(x => x.designed).length} 对：${exclusive.map(x => `${x.a}×${x.b}${x.designed ? '(设计)' : ''}`).join('，') || '无'}`);
console.log(`设计互斥（同一场两版）同局次数：${designedPairs.map(p => `${p.a}(${p.ra})×${p.b}(${p.rb})=${p.together}`).join('，')}`);
console.log(`同局矛盾：${Object.keys(stats.contra).length ? Object.entries(stats.contra).map(([k, n]) => `${k} ×${n}`).join('；') : '无'}`);
console.log(`鸳鸯：誓绝版 ${stats.vow.vow} 局、不发誓版 ${stats.vow.alt} 局、GEV0708 ${stats.vow.gev0708} 局、誓绝后又0708 ${stats.vow.vowThen0708} 局`);
console.log(`原 GEV ${ALL_GEV.length} 个：从未触发 ${gevNever.length} 个：${gevNever.join('、')}`);
console.log('原 GEV 与作息的冲突（只列不修）：' + (Object.keys(stats.gevConflict).length ? Object.entries(stats.gevConflict).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ×${n}局`).join('；') : '无'));
console.log(`代演（麝月代袭人，第78–85天）：${stats.standin.games} 局用到；按场：${Object.entries(stats.standin.scenesGames).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}局`).join('、') || '无'}`);
console.log(`顺延 GEV1301–1304：跳过 ${stats.defer.total} 次（${stats.defer.games} 局：${Object.entries(stats.defer.skips).map(([k, n]) => `${k}×${n}`).join('、') || '无'}），其中之后第86天起又触发的 ${stats.defer.resumedGames} 局；第78–85天仍演出的局 ${stats.gev130x7885}`);
console.log(`GEV1301–1304 第86天后触发：${stats.gev130x86.any} 局（${Object.entries(stats.gev130x86.by).map(([k, n]) => `${k} ${n}`).join('、') || '无'}）`);
console.log(`袭人第78–85天出场：${stats.xiren7885.total} 次 / ${stats.xiren7885.games} 局${stats.xiren7885.total ? '：' + JSON.stringify(stats.xiren7885.by) : ''}（目标 0）`);
console.log(`GEV1002–1008/10021 元春与作息冲突（作息不在场）：${stats.ycConf.total} 次 / ${stats.ycConf.games} 局${stats.ycConf.total ? '：' + JSON.stringify(stats.ycConf.by) + ' 例 ' + stats.ycConfSample : ''}（目标 0）；地点不同（仅参考）${stats.ycPlace.total} 次：${JSON.stringify(stats.ycPlace.by)}`);
console.log(`GEV1008 最早触发：${Object.entries(g1008).map(([br, x]) => `${br} ${x ? `第${x.day}天${HZ[x.hour]}时（${x.games} 局）` : '从未'}`).join('；')}`);
{ const M = stats.makeup, T = stats.tianxian98;
  console.log(`补演：顺延条目 ${M.entries} 条 / ${M.games} 局（${Object.entries(M.by).map(([k, n]) => `${k} ${n}`).join('、')}）；补上 ${M.natural + M.madeUp}（原文自然 ${M.natural}、补演 ${M.madeUp}：${Object.entries(M.madeUpBy).map(([k, n]) => `${k} ${n}`).join('、') || '无'}），未补上 ${M.pending}${M.pending ? '：' + JSON.stringify(M.pendingWhy) : ''}`);
  console.log(`  活到第86天后的条目 ${M.reached86} 条，补上 ${M.reached86Done}（${M.reached86 ? (100 * M.reached86Done / M.reached86).toFixed(1) : '-'}%）；局 ${M.gamesReached86}，全补上 ${M.gamesAllDone}；补上日分布 ${JSON.stringify(M.dayHist)}`);
  console.log(`天仙宝境 flag19=98 关闭：拦下 ${T.closedHits} 次 / ${T.closedGames} 局（结局 flag19=98 的局 ${T.f98Games}）；GEV1008 后 GEV10021 元春露面 ${T.y10021After1008} 次 / ${T.y10021Games} 局（目标 0）`); }
{ const cls = {}; for (const [k, n] of Object.entries(stats.presenceGames)) (cls[presenceClass(k)] ||= []).push([k, n]);
  for (const [c, list] of Object.entries(cls).sort((a, b) => (a[0] === '待核对' ? -1 : b[0] === '待核对' ? 1 : 0))) console.log(`通查·原GEV说话人作息不在场〔${c}〕：${list.sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ×${n}局`).join('；')}`);
  if (!cls['待核对']) console.log('通查·待核对：无'); }
console.log(`代演者在场：不在场的已计入同局矛盾；在场但不在戏的地点（仅参考）${Object.keys(stats.standinPlace).length ? JSON.stringify(stats.standinPlace) : '无'}`);
console.log(`条件代演（fix4，鸳鸯失踪后琥珀代说 GEV1002）：${stats.condStandin.total} 次 / ${stats.condStandin.games} 局${stats.condStandin.total ? '：' + JSON.stringify(stats.condStandin.by) : ''}（代演者不在场计入同局矛盾）`);
console.log(`尤二姐盗宝线放回西厢（fix4，GEV01173 时阶段51–55）：${stats.yejBack.total} 次 / ${stats.yejBack.games} 局${stats.yejBack.total ? '：' + JSON.stringify(stats.yejBack.by) : ''}（“仍不在场”目标 0）`);
