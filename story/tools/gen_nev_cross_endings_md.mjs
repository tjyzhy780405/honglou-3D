// 生成 nev_cross.md 的“结局分支（X-20–X-31）”一节，打印到 stdout（2026-12-20 收尾）。node work/gen_nev_cross_endings_md.mjs > /tmp/x.md
import fs from 'node:fs';
import { NEV_ALL, PEOPLE, PLACE_CN, GIRL_CN, KIND_CN } from '../作息/index.js';
const HZ = '子丑寅卯辰巳午未申酉戌亥';
const NAME = id => PEOPLE[id]?.short || PEOPLE[id]?.name || ({ baoyu: '宝玉' })[id] || id;
const R = JSON.parse(fs.readFileSync(new URL('../剧本/simulate_result.json', import.meta.url), 'utf8'));
const SC = R.endingBranch.scenes;
const endTxt = sp => Object.entries(sp).map(([k, v]) => {
  const vs = [].concat(v);
  if (k === 'girl') return '结局女主=' + vs.map(x => x === null ? '无' : GIRL_CN[x]).join('/');
  if (k === 'kind') return '结局=' + vs.map(x => `${x}（${KIND_CN[x]}）`).join('/');
  if (k === 'sibao') return vs[0] ? '四宝在' : '四宝失';
  if (k === 'pass') return vs[0] ? '中举' : '落榜';
  if (k === 'monk') return vs[0] ? '宝玉出家' : '不出家';
  if (k === 'lonely') return vs[0] ? '中举无知己' : '有知己';
  return k + '=' + JSON.stringify(v);
}).join('、');
const ev = NEV_ALL.filter(e => /^NEV-X-(2\d|3[01])$/.test(e.id));
const out = [];
out.push('## 结局分支（2026-12-20）：X-20–X-31 结局交叉戏', '');
out.push('八位结局女主各一场收束戏（X-20–X-27，按“此刻若结算”的结局女主互斥，另以 `nf_x_endgirl` 保证一局只演一条）、家运两场（X-28 四宝追回 / X-29 未追回，`nf_x_jiayun` 互斥）、寄生草出家预兆（X-30）、贾兰温书（X-31）。触发条件 `requires.ending` 按 剧本/ending_rule.js（照原文 CHECKHIGH/ENDTHEME 只读复刻，不改判定、不写游戏 flag）。抄本 work/endings/yz/cNNN.txt；`bridgeLines` 列补写句的下标（0 起），其余句逐条在抄本里核对过（work/endings/verify_yz.mjs）。`echo` 为回响：演过某条 NEV 或写过某命名 flag 时在第 after 句后插入的句子。', '');
out.push('| 编号 | 标题 | 窗口 | 地点 | 结局条件 | 对应路线演出率 | 与最终结局不符 |', '|---|---|---|---|---|---|---|');
for (const e of ev) { const S = SC[e.id] || {}; out.push(`| ${e.id} | ${e.title} | 第${e.when.dayMin}${e.when.dayMax !== e.when.dayMin ? '–' + e.when.dayMax : ''}天 ${e.when.hours.map(h => HZ[h]).join('、')}时 | ${PLACE_CN[e.at]}·${e.room || ''} | ${endTxt(e.requires.ending)} | ${S.route ? `${S.routeFired}/${S.route}（${(100 * S.routeFired / S.route).toFixed(1)}%）` : '-'} | ${S.fired ? `${S.mismatch}/${S.fired}（${(100 * S.mismatch / S.fired).toFixed(1)}%）` : '-'} |`); }
out.push('', '（演出率、不符率取自 2026-12-20 收尾全量模拟 5420 局：随机 2500、贪心 2500、结局向 420，种子 20261218，`剧本/simulate_result.json` 的 endingBranch.scenes。）', '');
for (const e of ev) {
  const rq = e.requires; const { ending, ...rest } = rq;
  out.push(`### ${e.id} ${e.title}`);
  out.push(`- 原著：${e.ref}`);
  out.push(`- 剧情：${e.summary}`);
  out.push(`- 触发：第${e.when.dayMin}–${e.when.dayMax}天 ${e.when.hours.map(h => HZ[h]).join('、')}时，${PLACE_CN[e.at]}·${e.room || ''}；结局条件 ${endTxt(ending)}（requires.ending ${JSON.stringify(ending)}）；其余 requires ${JSON.stringify(rest)}`);
  out.push(`- 出场：${e.cast.map(NAME).join('、')}（leads：${e.leads.map(NAME).join('、')}）`);
  out.push(`- 写入：${JSON.stringify(e.sets || {})}`);
  if (e.bridge) out.push(`- 桥段：${e.bridgeNote || ''}${e.bridgeLines?.length ? `（补写句下标 bridgeLines：${e.bridgeLines.join('、')}）` : ''}`);
  if (e.echo?.length) out.push(`- 回响：${e.echo.map((x, i) => `#${i} ${x.ifNev ? '演过 ' + [].concat(x.ifNev).join('/') : ''}${x.ifFlag ? '命名 flag ' + JSON.stringify(x.ifFlag) : ''} → 第 ${x.after ?? '末'} 句后插入 ${x.lines.length} 句（${x.note || ''}）`).join('；')}`);
  if (e.video) out.push(`- 拍摄要点：${e.video}`);
  out.push('');
}
console.log(out.join('\n'));
