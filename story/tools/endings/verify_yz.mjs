// 结局交叉戏 X-20–X-31 对白逐条核对抄本（2026-12-20）
// 用法：node work/endings/verify_yz.mjs   （项目根目录下）
// 每句去掉括号里的动作提示、标点，统一“她/他”“着/著”等，与 ref 里各回的抄本（work/endings/yz/cNNN.txt）求最长公共子串；
// ≥8 字（短句≥句长 60%）算“原文”，否则算“补写”；与事件的 bridgeLines 对照，不符的列出。echo 回响句一律视为补写（规格：回响是补写）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const YZ = path.join(ROOT, 'work/endings/yz');
const { NEV_cross } = await import(pathToFileURL(path.join(ROOT, '剧本/nev_cross.js')).href);
const norm = s => s.replace(/（[^）]*）/g, '').replace(/[她祂]/g, '他').replace(/着/g, '著').replace(/[“”‘’「」『』《》〈〉，。！？；：、…—\s,.!?;:'"()（）\-]/g, '').replace(/妳/g, '你').replace(/哪/g, '那').replace(/像/g, '象');   // 2026-12-20 收官：对白改用“哪里/像”，抄本是“那里/象”
function lcs(a, b) { // 最长公共子串（a 短）
  let best = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + best + 1; j <= a.length; j++) { if (b.includes(a.slice(i, j))) best = j - i; else break; }
  return best;
}
const out = []; let bad = 0, total = 0;
for (const ev of NEV_cross.filter(e => +e.id.slice(6) >= 20)) {
  const chs = [...new Set((ev.ref.match(/第(\d+)回/g) || []).map(x => +x.slice(1, -1)))];
  const txt = chs.map(n => { const f = path.join(YZ, `c${String(n).padStart(3, '0')}.txt`); return fs.existsSync(f) ? norm(fs.readFileSync(f, 'utf8')) : ''; }).join('|');
  const missing = chs.filter(n => !fs.existsSync(path.join(YZ, `c${String(n).padStart(3, '0')}.txt`)));
  const bl = new Set(ev.bridgeLines || []);
  const rows = ev.lines.map(([sp, t], i) => { const n = norm(t); const L = lcs(n, txt); const orig = L >= Math.min(8, Math.ceil(n.length * 0.6)); total++; const ok = orig !== bl.has(i); if (!ok) bad++; return { i, sp, L, len: n.length, orig, bridge: bl.has(i), ok }; });
  out.push({ id: ev.id, chapters: chs, missing, lines: rows.length, original: rows.filter(r => r.orig).length, bridge: rows.filter(r => r.bridge).length, mismatch: rows.filter(r => !r.ok).map(r => `#${r.i}${r.sp}（公共${r.L}/${r.len}字，${r.orig ? '像原文却标了补写' : '没找到原文却没标补写'}）`) });
}
for (const r of out) console.log(`${r.id} 回目${r.chapters.join('、')}${r.missing.length ? '（缺抄本 ' + r.missing.join('、') + '）' : ''}：${r.lines} 句，原文 ${r.original}、补写 ${r.bridge}${r.mismatch.length ? '；不符：' + r.mismatch.join('；') : ''}`);
console.log(`合计 ${total} 句，标注不符 ${bad}`);
fs.writeFileSync(path.join(YZ, '..', 'verify_yz_result.json'), JSON.stringify(out, null, 1));
process.exitCode = bad ? 1 : 0;
