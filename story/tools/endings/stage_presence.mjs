import { PEOPLE, whereIs } from '../../作息/index.js';
for (const id of ['daiyu','baochai','liwan','xiangyun','yingchun','xiren','yuanyang','miaoyu','xifeng','tanchun','jialan','zijuan','pinger','jiamu','sheyue','xichun']) {
  const p = PEOPLE[id]; if (!p) { console.log(id,'无'); continue; }
  const vals = (p.stages||[]).map(s=>s.v);
  const out = [];
  for (const v of (vals.length?vals:[null])) {
    const st = v==null?{}:{[id]:v};
    const row = [];
    for (const d of [86,88,89,90]) { const s = []; for (let h=4; h<=10; h++) { const r = whereIs(id,{day:d,hour:h,stage:st,nev:false}); s.push((r.status&&r.status!=='normal')? r.status[0] : (r.place||'?').slice(0,4)); } row.push(d+':'+s.join(',')); }
    out.push(`  ${v} ${(p.stages||[]).find(s=>s.v===v)?.label||''} | ${row.join(' ')}`);
  }
  console.log(id, p.home, p.stageFlag); console.log(out.join('\n'));
}
