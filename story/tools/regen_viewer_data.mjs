// 重生成 作息/viewer_data.json 的 roster，并写入结局判定说明（2026-12-20 结局分支收尾）。其余键原样保留。
import fs from 'node:fs';
import { roster, GIRL_RULES, GIRL_CN, KIND_CN, ENDING_KINDS, nevEndingSlots, NEV_ALL } from '../作息/index.js';
const P = new URL('../作息/viewer_data.json', import.meta.url);
const d = JSON.parse(fs.readFileSync(P, 'utf8'));
const before = JSON.stringify(d.roster);
d.roster = roster();
d.endingRules = {
  note: '结局判定（只读复刻原游戏 CHECKHIGH/ENDTHEME，见 剧本/ending_rule.js；打包版 window.Zuoxi.evalEnding）。女主按 order 依次判定，后成立者覆盖前者；daiyu/baochai 只在中举且四宝在（HAPPYEND1）时出场，miaoyu 要四宝在，HAPPYEND2/BADEND2 只认 3–7 号（BADEND2 另认妙玉送别）。',
  kinds: ENDING_KINDS.map(k => ({ kind: k, label: KIND_CN[k] })),
  girls: GIRL_RULES.map((r, i) => ({ order: i + 1, girl: r.girl, name: GIRL_CN[r.girl], f31: r.f31, favorFlag: 'flag' + r.favor, lineFlag: r.line ? 'flag' + String(r.line).padStart(2, '0') : null, needSibao: r.needSibao, needPass: r.needPass, cond: r.desc })),
};
const slots = nevEndingSlots();
d.displayHints.endingNev = `结局向 NEV（requires.ending，共 ${NEV_ALL.filter(e => e.requires?.ending).length} 条：X-20–X-31）只在“此刻若结算”的结局相符时演（evalEnding + matchEnding；运行时用 nevEndingOk(ev, get)）；不在标准路线上，各自时刻见 nevEndingSlots()。台词用 nevLines(ev, {nev, flags}, season)：会按已演 NEV / 命名 flag 插入回响（echo）句。`;
d.note = d.note.replace(/。没有“园外”/, '；2026-12-20 结局分支收尾：重生成 roster（湘云阶段14 改为逐槽标不在场，黄昏终南仙境那一槽在场），新增 endingRules、displayHints.endingNev。没有“园外”');
fs.writeFileSync(P, JSON.stringify(d, null, 1));
console.log('roster', d.roster.length, '人；roster 变化：', before === JSON.stringify(d.roster) ? '无' : '有', '；endingRules.girls', d.endingRules.girls.length, '；结局向时刻', Object.keys(slots).length);
