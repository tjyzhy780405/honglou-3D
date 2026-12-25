// 每人事件数统计：原 GEV（按 GAME_SCR 过程名前缀计，含分支子过程）+ 新 NEV（owner）+ 交叉戏（出场）
import fs from 'node:fs';
import { NEV_ALL, PEOPLE } from '../作息/index.js';
const scr = fs.readFileSync(new URL('../data/GAME_SCR_简体.txt', import.meta.url), 'utf8');
const procs = [...scr.matchAll(/^\s*PROC\s+(GEV\d+)/gim)].map(m => m[1].toUpperCase());
const PREFIX = { xifeng: '01', daiyu: '02', miaoyu: '03', baochai: '04', yingchun: '05', liwan: '06', yuanyang: '07', xiangyun: '08', youerjie: '09', yuanchun: '10', qinkeqing: '11', xiren: '13', qingwen: '15', mingyan: '17', tanchun: '19', xichun: '20' };
const TARGET = { qingwen: '合计≈12', xiren: '合计≈12', qinkeqing: '+4–6', liwan: '+4–6', yuanchun: '+4–6', baochai: '+2–3', miaoyu: '+2–3', yingchun: '+2–3', yuanyang: '+2–3',
  daiyu: '只加交叉戏', xifeng: '只加交叉戏', xiangyun: '只加交叉戏', youerjie: '只加交叉戏', zijuan: '配角 3–5', pinger: '配角 3–5', yinger: '配角 3–5', xiangling: '配角 3–5', siqi: '配角 3–5', tanchun: '配角 3–5', xichun: '配角 3–5' };
const ids = [...new Set([...Object.keys(TARGET), 'mingyan', 'jialan'])];
const rows = ids.map(id => {
  const gev = PREFIX[id] ? procs.filter(p => p.slice(3, 5) === PREFIX[id]).length : 0;
  const nev = NEV_ALL.filter(e => e.owner === id).length;
  const cross = NEV_ALL.filter(e => e.owner === 'cross' && e.cast.includes(id)).length;
  const t = TARGET[id] || '—';
  let ok = '—';
  if (t === '合计≈12') ok = gev + nev + cross >= 11 ? '达到' : '不足';
  else if (t.startsWith('+')) { const [a] = t.slice(1).split('–').map(Number); ok = nev >= a ? '达到' : '不足'; }
  else if (t === '只加交叉戏') ok = nev === 0 && cross >= 1 ? '达到' : '不符';
  else if (t.startsWith('配角')) ok = nev >= 3 && nev <= 5 ? '达到' : (nev > 5 ? '超出' : '不足');
  return { id, name: PEOPLE[id]?.name || id, gev, nev, cross, total: gev + nev + cross, target: t, ok };
});
fs.writeFileSync(new URL('./nev_stats.json', import.meta.url), JSON.stringify(rows, null, 1));
console.log('| 人物 | 原 GEV 过程 | 补写前合计 | 新 NEV | 交叉戏出场 | 补写后合计 | 规格目标 | 结论 |\n|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.name} | ${r.gev} | ${r.gev} | ${r.nev} | ${r.cross} | ${r.total} | ${r.target} | ${r.ok} |`);
console.log(`\nNEV 共 ${NEV_ALL.length} 条（单人 ${NEV_ALL.filter(e => e.owner !== 'cross').length}，交叉 ${NEV_ALL.filter(e => e.owner === 'cross').length}）`);
