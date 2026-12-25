// 校验脚本的自测：复制一份数据到临时目录，故意改坏一处，确认 check.js 能抓到。
// node selftest.js            → 跑全部（每例约 15 秒，全部约 5 分钟）
// node selftest.js 关键字      → 只跑名字含关键字的用例
// node selftest.js 1-6        → 只跑第 1–6 例
// 文件写 '*' 表示在所有数据文件里把片段全部替换；写 '../剧本/xxx.js' 表示改补写事件文件（2026-12-18 加 NEV 事件层后，临时目录里连同 剧本/ 一起复制）。
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CASES = [
  ['地点拼错', 'baochai.js', "at: 'dicui'", "at: 'dicuii'", '地点不存在'],
  ['时辰越出事件条件', 'baochai.js', "{ from: 6, to: 8, at: 'hengwu', room: '大厅', act: 'music'", "{ from: 6, to: 11, at: 'hengwu', room: '大厅', act: 'music'", '时辰与事件不符'],
  ['编造事件编号', 'liwan.js', "ev: ['GEV0612']", "ev: ['GEV0699']", '事件编号不存在'],
  ['地点与事件不符', 'miaoyu.js', "at: 'ouxiang', room: '藕香榭大厅'", "at: 'hengwu', room: '藕香榭大厅'", '地点与事件不符'],
  ['串门不写主人', 'yingchun.js', "act: 'chat', host: 'daiyu',", "act: 'chat',", '串门主人不在家'],
  ['编造阶段值', 'miaoyu.js', "{ v: 11, label: '心事'", "{ v: 13, label: '心事'", '阶段值无依据'],
  ['又写回园外', 'xiangyun.js', "at: 'hongxiang', room: '（奔丧未归，不在场）'", "at: 'outside', room: '（奔丧未归，不在场）'", '出现outside'],
  ['基础作息缺时辰', 'qingwen.js', "{ from: 9, to: 9, at: 'qinfangting', act: 'play', src: '☆', note: '黄昏到沁芳亭顽（原著第31回晴雯爱顽爱笑；3D 黄昏作息）' },", '', '基础作息缺时辰'],
  ['跟随对象不存在', 'maids.js', "follow: 'tanchun'", "follow: 'tanchunn'", '跟随对象不存在'],
  ['同层时辰重叠', 'liwan.js', "{ from: 10, to: 11, at: 'daoxiang', room: '大厅', act: 'sew'", "{ from: 9, to: 11, at: 'daoxiang', room: '大厅', act: 'sew'", '同层时辰重叠'],
  ['①季节无变化', 'yingchun.js', "{ day: 42, from: 5, to: 6, at: 'hongxiang'", "{ day: 142, from: 5, to: 6, at: 'hongxiang'", '①季节无变化'],
  ['②夜里不在住处', 'others.js', "{ from: 0, to: 2, at: 'qiushuang', room: '卧房', act: 'sleep'", "{ from: 0, to: 2, at: 'qinfangting', room: '卧房', act: 'sleep'", '②夜里不在住处睡'],
  ['③男子夜入姑娘住处', 'others.js', "{ from: 0, to: 2, at: 'liaoting', room: '惜福斋（蓼汀花溆旁）', act: 'sleep'", "{ from: 0, to: 2, at: 'xiaoxiang', room: '惜福斋（蓼汀花溆旁）', act: 'sleep'", '③长辈男子夜在姑娘住处'],
  ['④人多不写理由', '*', "crowd: '原著第37回秋爽斋结海棠社，姊妹带着丫鬟齐聚', ", '', '④人数过多'],
  ['⑤☆没写回目', 'xiren.js', "note: '在外间上夜（原著第6回、第21回袭人睡在宝玉外床伺候）'", "note: '在外间上夜'", '⑤☆缺原著依据'],
  ['⑥阶段标签与原文不符', 'check.js', "['yingchun', 7, 'GEV0508', ['地窖', '折磨']]", "['yingchun', 7, 'GEV0508', ['带走']]", '⑥阶段标签与原文不符'],
  ['NEV用离园期间的袭人', '../剧本/nev_xiren.js', "when: { dayMin: 77, dayMax: 77, hours: [8, 9], weather: null }", "when: { dayMin: 80, dayMax: 80, hours: [8, 9], weather: null }", '⑦NEV无标准时刻'],
  ['删掉凤姐卧病窗口', 'xifeng.js', "cond: { dayMin: 87, dayMax: 89 }, status: 'sick'", "cond: { dayMin: 97, dayMax: 99 }, status: 'sick'", '⑦NEV无标准时刻'],
  ['入画送走后又出场', '../剧本/nev_xichun.js', "cast: ['xichun'],\n    title: '宫花", "cast: ['xichun', 'ruhua'],\n    title: '宫花", '⑦NEV无标准时刻'],
  ['代演表写了不存在的场次', 'standin.js', "'GEV05021', 'GEV0706',", "'GEV05021', 'GEV0799',", '⑧代演场次不存在'],
  ['麝月代演那几天不在怡红院', 'maids.js', "{ from: 10, to: 11, at: 'yihong', room: '缀锦阁厢房', act: 'make_bed', src: '☆', note: '袭人不在，麝月铺床", "{ from: 10, to: 11, at: 'daoxiang', room: '缀锦阁厢房', act: 'make_bed', src: '☆', note: '袭人不在，麝月铺床", '⑧代演者不在'],
  ['补演步与原文不符', 'standin.js', "GEV1303: [3]", "GEV1303: [2]", '⑧补演步与原文不符'],
  ['运行时规则写了原文没有的值', 'standin.js', "closedAlso: [98]", "closedAlso: [97]", '⑧运行时规则取值'],
  ['运行时规则与原文重复', 'standin.js', "closedAlso: [98]", "closedAlso: [99]", '⑧运行时规则多余'],
  ['抱病出场没有原文依据', 'daiyu.js', "ev: ['GEV11011'], allowBlocked: true", "ref: ['GEV11011'], allowBlocked: true", '剧情冲突'],
  ['代演条件写了原文没有的值', 'standin.js', "in: [90], flag: 13", "in: [89], flag: 13", '⑧代演条件无原文依据'],
  // 2026-12-20 收尾：原写法是在 maids.js 把琥珀改名 hupo2；结局分支加了 NEV-X-26（cast 含琥珀）后，名册里没了琥珀，X-26 排不出标准时刻，check.js 的时刻搜索要跑 5 分钟以上。
  // 本例要测的是“代演规则指向名册里没有的人”，改为直接把 standin.js 的 by 写错，检查点（⑧代演人物）不变。
  ['代演者琥珀不在名册', 'standin.js', "by: 'hupo', byName: '琥珀'", "by: 'hupo2', byName: '琥珀'", '⑧代演人物'],
  ['结局向写了原判定不可能的结局', '../剧本/nev_cross.js', "ending: { girl: 'daiyu' }", "ending: { girl: 'daiyu', kind: 'BADEND1' }", '⑦NEV结局条件'],
  ['结局向条件取值类型错', '../剧本/nev_cross.js', "ending: { sibao: false }", "ending: { sibao: 'no' }", '⑦NEV结局条件'],
  ['回响指向不存在的事件', '../剧本/nev_cross.js', "ifNev: 'NEV-X-15',", "ifNev: 'NEV-X-99',", '⑦NEV回响'],
  ['新地点挤在旧地点旁', 'places.js', "miaohui: [112, -66], kaochang: [-46, 152],\n};\nexport const SPOTS_3D", "miaohui: [70, -95], kaochang: [-46, 152],\n};\nexport const SPOTS_3D", '坐标'],
];
const arg = process.argv[2];
let RUN = CASES.map((c, i) => [i + 1, ...c]);
if (arg && /^\d+-\d+$/.test(arg)) { const [a, b] = arg.split('-').map(Number); RUN = RUN.filter(c => c[0] >= a && c[0] <= b); }
else if (arg) RUN = RUN.filter(c => c[1].includes(arg));
let pass = 0;
for (const [n, name, file, a, b, expect] of RUN) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'zx-'));
  const tmp = path.join(root, '作息'), jb = path.join(root, '剧本'); fs.mkdirSync(tmp); fs.mkdirSync(jb);
  for (const f of fs.readdirSync(HERE)) if (f.endsWith('.js') || f === 'package.json') fs.copyFileSync(path.join(HERE, f), path.join(tmp, f));
  const JB = path.join(HERE, '..', '剧本');
  for (const f of fs.readdirSync(JB)) if (/^nev_\w+\.js$/.test(f) || f === 'package.json' || f === 'ending_rule.js') fs.copyFileSync(path.join(JB, f), path.join(jb, f));
  const files = file === '*' ? fs.readdirSync(tmp).filter(f => f.endsWith('.js') && f !== 'check.js' && f !== 'selftest.js') : [file];
  let found = false;
  for (const f of files) {
    const src = fs.readFileSync(path.join(tmp, f), 'utf8');
    if (!src.includes(a)) continue;
    found = true;
    fs.writeFileSync(path.join(tmp, f), file === '*' ? src.split(a).join(b) : src.replace(a, b));
  }
  if (!found) { console.log(`?? ${n}. ${name}：找不到要改的片段`); fs.rmSync(root, { recursive: true, force: true }); continue; }
  let out = '';
  try { out = execFileSync('node', ['check.js'], { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
  const ok = out.includes(expect);
  if (ok) pass++;
  console.log(`${ok ? '✓' : '✗'} ${n}. ${name} → 期望「${expect}」 ${ok ? '已抓到' : '没抓到'}`);
  fs.rmSync(root, { recursive: true, force: true });
}
console.log(`自测 ${pass}/${RUN.length} 通过`);
process.exit(pass === RUN.length ? 0 : 1);
