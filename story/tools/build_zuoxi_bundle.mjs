// 重打包作息 + NEV 为浏览器单文件：story/zuoxi_bundle.js
// 用法：node work/build_zuoxi_bundle.mjs   （项目根目录下运行；方法同 2026-12-17：按固定顺序拼接、去 import/export、包 IIFE、挂 window.Zuoxi）
// 2026-12-19：加 standin.js（代演表，袭人第78–85天由麝月代说、GEV1301–1304 顺延），导出 STANDIN_RULES/standinFor/isDeferred/standinInfoOf/GEV1008_STD。
// 2026-12-19 fix4：再导出 standinsFor（条件代演：鸳鸯失踪 flag13=90 时 GEV1002 由琥珀代说；一场可能多人被代）；名册新增琥珀（hupo）。
// 2026-12-19 fix3：再导出 recordDeferral/makeupDue/markMadeUp（顺延场次第86天起补演）、RUNTIME_RULES/extraAreaClosed（flag19=98 天仙宝境关闭）。
// 2026-12-20 结局分支收尾：加入 剧本/ending_rule.js（结局判定只读复刻，在 standin 之后、NEV 之前），导出 evalEnding/matchEnding/endingKey/endingSpecErrors/endingSpecPossible/
//   GIRL_RULES/GIRL_OF_F31/F31_OF_GIRL/GIRL_CN/ENDING_KINDS/KIND_CN 与 index.js 的 nevLines/nevEndingSlots/nevEndingOk/nevEchoActive。
// 2026-12-18：在人物文件之后、index 之前加入 剧本/nev_*.js（各自包一层函数，避免 XF_OK 等同名常量冲突）与 作息/nev.js 汇总。
// 2026-12-20 剧本收官：在 index.js 之后加入 剧本/对白/dialogue_data.js 与 dialogue.js（对白层），导出 dialogueOf/dialogueEvents/dialogueSpeakerLines/gevSubtitle/DLG_TITLES/DLG_GEV_OVERRIDES/DLG_EMO_LIST。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZX = path.join(ROOT, '作息'), JB = path.join(ROOT, '剧本');
const OUT = path.join(ROOT, 'zuoxi_bundle.js');  // 仓库内：story/zuoxi_bundle.js
const PEOPLE_ORDER = ['places', 'xifeng', 'daiyu', 'miaoyu', 'baochai', 'yingchun', 'liwan', 'yuanyang', 'xiangyun', 'youerjie', 'yuanchun', 'xiren', 'qingwen', 'qinkeqing', 'maids', 'others', 'standin'];
const NEV_ORDER = ['qingwen', 'xiren', 'mingyan', 'qinkeqing', 'liwan', 'jialan', 'yuanchun', 'yingchun', 'siqi', 'miaoyu', 'baochai', 'yuanyang', 'zijuan', 'yinger', 'xiangling', 'pinger', 'tanchun', 'xichun', 'cross'];

function strip(src) {
  return src
    .replace(/^\s*import\s[^;]*;\s*$/gm, '')
    .replace(/^\s*export\s*\{[^}]*\}\s*;?\s*$/gm, '')
    .replace(/^export\s+(const|let|function|class)\s/gm, '$1 ');
}
const parts = ['// 大观园作息数据（打包版）  重打包 ' + new Date().toISOString().slice(0, 10) + '：含补写事件 NEV 层（剧本/nev_*.js）', '(function(){'];
for (const f of PEOPLE_ORDER) parts.push(`// ---- ${f}.js ----`, strip(fs.readFileSync(path.join(ZX, f + '.js'), 'utf8')));
parts.push('// ---- 剧本/ending_rule.js ----', strip(fs.readFileSync(path.join(JB, 'ending_rule.js'), 'utf8')));
// 确认 nev.js 汇总的文件顺序与这里一致
const nevAgg = fs.readFileSync(path.join(ZX, 'nev.js'), 'utf8');
for (const who of NEV_ORDER) if (!nevAgg.includes(`NEV_${who} }`)) throw new Error('nev.js 未汇总 ' + who);
for (const who of fs.readdirSync(JB).filter(f => /^nev_\w+\.js$/.test(f)).map(f => f.slice(4, -3))) if (!NEV_ORDER.includes(who)) throw new Error('打包顺序缺 nev_' + who + '.js');
for (const who of NEV_ORDER) {
  const body = strip(fs.readFileSync(path.join(JB, `nev_${who}.js`), 'utf8'));
  parts.push(`// ---- 剧本/nev_${who}.js ----`, `const NEV_${who} = (function(){\n${body}\nreturn NEV_${who};\n})();`);
}
parts.push('// ---- nev.js ----', strip(nevAgg));
parts.push('// ---- index.js ----', strip(fs.readFileSync(path.join(ZX, 'index.js'), 'utf8')));
parts.push('// ---- 剧本/对白/dialogue_data.js ----', strip(fs.readFileSync(path.join(JB, '对白/dialogue_data.js'), 'utf8')));
parts.push('// ---- 剧本/对白/dialogue.js ----', strip(fs.readFileSync(path.join(JB, '对白/dialogue.js'), 'utf8')));
const KEYS = ['whereIs', 'dayPlan', 'snapshot', 'roster', 'PEOPLE', 'ALL', 'HEROINES', 'PLACE_CN', 'PLACE_IDS', 'HOURS_CN', 'ACT_CN', 'seasonOf', 'PLACE_XZ', 'SPOTS_3D', 'NEW_PLACES', 'SEASONS', 'SEASON_CN', 'ENDING',
  'NEV_ALL', 'NEV_BY_ID', 'NEV_FILES', 'nevStandardRoute', 'nevStandardExcluded', 'nevAt', 'nevDays',
  'STANDIN_RULES', 'standinFor', 'isDeferred', 'standinInfoOf', 'GEV1008_STD',
  'recordDeferral', 'makeupDue', 'markMadeUp', 'RUNTIME_RULES', 'extraAreaClosed',
  'standinsFor',
  'evalEnding', 'matchEnding', 'endingKey', 'endingSpecErrors', 'endingSpecPossible', 'GIRL_RULES', 'GIRL_OF_F31', 'F31_OF_GIRL', 'GIRL_CN', 'ENDING_KINDS', 'KIND_CN',
  'nevLines', 'nevEndingSlots', 'nevEndingOk', 'nevEchoActive',
  'dialogueOf', 'dialogueEvents', 'dialogueSpeakerLines', 'gevSubtitle', 'DLG_TITLES', 'DLG_GEV_OVERRIDES', 'DLG_EMO_LIST'];
parts.push(`window.Zuoxi={${KEYS.join(',')}};})();`);
fs.writeFileSync(OUT, parts.join('\n'));
console.log(`写出 ${OUT}，${(fs.statSync(OUT).size / 1024).toFixed(0)} KB；window.Zuoxi 键 ${KEYS.length} 个`);
