// 收官·定向试跑：证明“随机/贪心从未触发”的原 GEV 可达（只读复用 simulate.js 的解释器；原 GEV 一字不改、不写任何游戏 flag 以外的东西）
// 用法：node reach.mjs <plan> <起始局号> <局数> [assume]
//   plan = mmzr（渺渺真人 GEV2810→2814）| qkq（可卿寻宝 GEV1112→1117）
//   assume：仅 qkq 用——在 GEV1116 当天把引擎炼丹产物『不夜莲』(物品31) 视为已炼成（ITEM.DAT 配方：蓮花瓣46+延年神驗聖水50→31；50=54+56；54=36+38；56=36+43），单独标注
import fs from 'node:fs';
import { Game, GEV_TRIG } from './sim_lib.mjs';
const [plan, i0s, ns, assume] = process.argv.slice(2);
const SEED = 20261218;
const TRIG = {}; for (const t of GEV_TRIG) (TRIG[t.id] ||= []).push(t);
const PLANS = {
  mmzr: { chain: ['GEV2810', 'GEV2811', 'GEV2812', 'GEV2813', 'GEV2814'], active: g => g.day >= 46,
    score: g => { const f = g.flag(27); return f === 99 ? -1e6 : f * 1000; }, focus: ['王熙凤', '贾迎春'] },
  qkq: { chain: ['GEV1112', 'GEV1113', 'GEV1114', 'GEV1115', 'GEV1116', 'GEV1117'], active: g => g.gev.has('GEV1112') || (g.day >= 75 && g.flag(33) > 7 && g.skill[2] + g.skill[5] + g.skill[7] > 1200 && g.flag(23) < 10),
    score: g => P_QKQ_SCORE(g), seedOff: 1 },   // 可卿：复现贪心局（同种子同编号），走到 GEV1112 后才接管
};
PLANS.qkq2 = { ...PLANS.qkq, seedOff: 9, addFocus: ['林黛玉', '秦可卿'] };   // 可卿全链：贪心局另把黛玉线（手绢，物品11）与可卿线加进主攻
const P = PLANS[plan];
// 可卿：按“链上触发了几条”打分（GEV1116 没有不夜莲/玉露水时会判 flag23=90，这也是触发；有两样就 13 更好）
function P_QKQ_SCORE(g) { return PLANS.qkq.chain.filter(id => g.gev.has(id)).length * 10000 + (g.flag(23) === 13 ? 5000 : 0); }
// 特殊触发：GEV1115 是“查看”(AREALOOK) 沁芳源卯时；GEV1117 在就寝 SLEEP 里（flag23=13）
const SPECIAL = {
  GEV1115: { area: 13, search: true, ok: (g, h) => h === 3 && g.flag(23) >= 10 && g.flag(23) < 20 },
  GEV1117: { sleep: true, ok: g => g.flag(23) === 13 },
};
class Directed extends Game {
  constructor(seed, idx) {
    super(seed, 'greedy', idx);
    if (P.addFocus) { for (const l of P.addFocus) if (!this.focus.includes(l)) this.focus.push(l); this.wantSkills = [...new Set([...(this.wantSkills || []), 2, 5, 7])]; }
    if (P.focus) { this.focus = [...P.focus]; this.wantSkills = Object.keys(P.skills || {}).map(Number).concat(this.wantSkills || []); }
    this.badGev = new Set(); this.variant = { girl: null }; this.trace = [];
  }
  endScore() { return P.score(this) + (this.over ? -1e7 : 0); }
  runArea(a) { if (!this.active) return super.runArea(a); this.strat = 'ending'; try { super.runArea(a); } finally { this.strat = 'greedy'; } }
  choose(n, proc) {
    if (this.active && proc === 'SLEEP' && n === 2 && !this._sleepWant && !this._chatWant) return this._early ? 2 : 1;
    return super.choose(n, proc);
  }
  okAt(t, h, a) { const sh = this.get('hour'), sa = this.get('areano'); this.set('hour', h); this.set('areano', a); const r = t.condsRaw.every(c => c(this)); this.set('hour', sh); this.set('areano', sa); return r; }
  next() { return P.chain.find(id => !this.gev.has(id)); }
  step() {
    if (!this.active && P.active(this)) { this.active = true; this.trace.push(`第${this.day}天${this.hour}时 定向开始`); }
    if (!this.active) return super.step();
    const h = this.hour, d = this.day;
    if (d > 90 || this.over) { this.ended = true; return; }
    if (h <= 2 && h >= 1) { this.skill[1] = Math.max(0, this.skill[1] - 5); this.sleep(); return; }
    const id = this.next(); if (!id) return super.step();
    this._early = false;
    const sp = SPECIAL[id];
    if (sp?.sleep) { if (sp.ok(this) && h >= 9) { this.sleep(); return; } return super.step(); }
    if (sp) {
      if (sp.ok(this, h)) {
        if (assume === 'assume' && id === 'GEV1115' && !this.items.has(11)) { this.items.add(11); this.trace.push(`第${this.day}天 假定：已有黛玉手绢(11)（黛玉线 GEV0204 所给，该线可达另证）`); }
        if (this.area === sp.area) this.search(); else this.move(sp.area); return; }
      if (sp.ok(this, 3) || (this.flag(23) >= 10 && this.flag(23) < 20)) { this._early = true; if (h >= 9) { this.sleep(); return; } }
      return super.step();
    }
    const ts = TRIG[id] || [];
    for (const t of ts) for (const a of t.areas) if (this.okAt(t, h, a)) { this.move(a); return; }
    // 今天稍后能触发：原地等（去 101/102 两处无原 GEV 的园中空地来回）
    for (let h2 = h + 1; h2 <= 11; h2++) for (const t of ts) for (const a of t.areas) if (this.okAt(t, h2, a)) { this.move(this.area === 101 ? 102 : 101); return; }
    // 明天卯时能触发（如 GEV2813 沁芳源 hour=3）：早睡、叫早
    for (const t of ts) for (const a of t.areas) if (this.okAt(t, 3, a) && !this.okAt(t, 4, a)) { this._early = true; if (h >= 9) { this.sleep(); return; } }
    return super.step();
  }
  sleep() {
    if (this.active && assume === 'assume' && plan.startsWith('qkq') && this.flag(24) === 1 && !this.items.has(31)) { this.items.add(31); this.trace.push(`第${this.day}天 假定：引擎炼丹得不夜莲(31)`); }
    return super.sleep();
  }
  move(a) {
    if (this.active && assume === 'assume' && plan.startsWith('qkq') && a === 51 && this.flag(24) === 1 && !this.items.has(31)) { this.items.add(31); this.trace.push(`第${this.day}天 假定：引擎炼丹得不夜莲(31)`); }
    // GEV1116：flag24=1 当天亥时进蓉珍丛才判定（非亥时只 gotoarea 49）
    if (this.active && plan.startsWith('qkq') && a === 51 && this.flag(24) === 1 && this.hour !== 11 && this.gev.has('GEV1115')) { const r = super.move(this.area === 101 ? 102 : 101); return r; }
    return super.move(a);
  }
}
const out = [];
const i0 = +i0s, n = +ns;
for (let i = i0; i < i0 + n; i++) {
  const g = new Directed(SEED * 7919 + i * 104729 + (P.seedOff ?? 7), i).play();
  const hit = [...P.chain, 'GEV1112'].filter(x => g.gev.has(x));
  if (plan.startsWith('qkq') && !g.gev.has('GEV1112')) continue;
  out.push({ i, hit, f27: g.flag(27), f23: g.flag(23), f33: g.flag(33), items: [...g.items].filter(x => [11, 26, 31, 32].includes(x)), log: g.evLog.filter(e => [...P.chain, 'GEV1112', 'GEV2810'].includes(e.id)).map(e => `${e.id}@${e.day}/${e.hour}`), trace: g.trace });
}
fs.writeFileSync(`reach_${plan}_${assume || 'nat'}_${i0}.json`, JSON.stringify(out));
const cnt = {}; for (const o of out) for (const x of o.hit) cnt[x] = (cnt[x] || 0) + 1;
console.log(plan, assume || 'nat', i0, n, JSON.stringify(cnt));
