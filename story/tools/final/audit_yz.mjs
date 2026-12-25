// 收官·复核：bridge:false 的事件逐句比对原著抄本（规则同 verify_yz），统计找不到出处的句子
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync('剧本/对白/对白总表.json', 'utf8'));
const YZ = ['work/endings/yz', 'work/balance2/yz', '/workspace/work/honglou/script/yuanzhu'];
const norm = s => s.replace(/（[^）]*）/g, '').replace(/[她祂它]/g, '他').replace(/着/g, '著').replace(/[“”‘’「」『』《》〈〉，。！？；：、…—\s,.!?;:'"()（）\-]/g, '').replace(/妳/g, '你').replace(/哪/g, '那').replace(/像/g, '象');
const ch = n => { for (const d of YZ) { const f = `${d}/c${String(n).padStart(3, '0')}.txt`; if (fs.existsSync(f)) return norm(fs.readFileSync(f, 'utf8')); } return null; };
const all = []; for (let n = 1; n <= 120; n++) { const t = ch(n); if (t) all.push(t); } const ALL = all.join('|');
function lcs(a, b) { let best = 0; for (let i = 0; i < a.length; i++) for (let j = i + best + 1; j <= a.length; j++) { if (b.includes(a.slice(i, j))) best = j - i; else break; } return best; }
let tot = 0, miss = [], missAny = [];
for (const e of T.events.filter(e => !e.bridge)) {
  const txt = e.yzChapters.map(ch).filter(Boolean).join('|');
  for (const x of e.lines) { const n = norm(x.raw); if (!n) continue; tot++; const L = lcs(n, txt); if (L < Math.min(8, Math.ceil(n.length * 0.6))) { const L2 = lcs(n, ALL); (L2 >= Math.min(8, Math.ceil(n.length * 0.6)) ? miss : missAny).push(`${e.id}#${x.n} ${x.who}：${x.raw.slice(0, 40)}（本回公共${L}/${n.length}，全书${L2}）`); } }
}
fs.writeFileSync('work/final/audit_yz.json', JSON.stringify({ tot, otherChapter: miss, notFound: missAny }, null, 1));
console.log('bridge:false 句', tot, '在别回找到', miss.length, '全书都找不到', missAny.length); console.log(missAny.slice(0, 40).join('\n'));
