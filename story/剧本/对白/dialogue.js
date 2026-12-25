// 对白查询接口（2026-12-20 收官）：给游戏/过场/字幕用的成品对白
// 数据：剧本/nev_*.js 的台词（经 作息/index.js NEV_BY_ID、nevLines、nevEchoActive）+ 本目录 dialogue_data.js（原著/补写、情绪、说话人 id 的紧凑元数据，
//       由 work/final/build_dialogue.mjs 生成）。只读：不改任何事件数据、不写任何游戏 flag。打包进 /workspace/work/zuoxi_bundle.js（window.Zuoxi）。
//
//   dialogueOf(evOrId, state = { nev, flags }, season)  → 这一场按季节版本 + 生效的回响插句排好的成品对白
//        每句 { who, whoId, inRoster, text（去掉括号动作的字幕台词）, cue（括号里的动作/神情）, emotion, src:'原著'|'补写', ref（回目）, echo（回响插句时为下标）, raw }
//   dialogueEvents({ owner, speaker, src })               → 符合条件的 NEV id 列表（speaker 用中文名；src '补写' 只要含补写句的）
//   dialogueSpeakerLines(name)                            → 某人在全部 NEV（基础版）里的台词 [{ id, n, text, cue, emotion, src }]
//   gevSubtitle(gev, speaker, text, { day, getFlag })     → 原 GEV 台词的字幕/对白层呈现：{ who, text, changedWho, changedText, note }
//        代演（作息/standin.js：袭人第78–85天→麝月、鸳鸯出走后 GEV1002→琥珀）换说话人；DLG_GEV_OVERRIDES 里的句子按条件改称（原文一字不改）
//   DLG_TITLES / DLG_GEV_OVERRIDES / DLG_EMO_LIST          → 称谓表、改称表、情绪列表
import { NEV_BY_ID, nevLines, nevEchoActive, standinsFor } from '../../作息/index.js';
import { DLG_META, DLG_EMO_LIST, DLG_SPEAKER_ID, DLG_OFF_ROSTER, DLG_GEV_OVERRIDES, DLG_TITLES } from './dialogue_data.js';

const DLG_SRC = { Y: '原著', B: '补写', U: '补写?' };
function dlgSplitCue(t) {
  const cues = [];
  const text = String(t).replace(/（([^）]*)）/g, (_, x) => { cues.push(x); return ''; }).trim();
  return { text, cue: cues.length ? cues.join('；') : null };
}
function dlgSplitSpeaker(raw) { const m = /^(.+?)（(.+)）$/.exec(raw); return m ? [m[1], m[2]] : [raw, null]; }
function dlgLine(ev, pair, meta, k, extra) {
  const [who, note] = dlgSplitSpeaker(pair[0]);
  const c = dlgSplitCue(pair[1]);
  const whoId = (meta && meta.w[k]) || DLG_SPEAKER_ID[who] || null;
  return {
    who, whoId, inRoster: !!whoId && !DLG_OFF_ROSTER.includes(whoId), ...(note ? { whoNote: note } : {}),
    text: c.text, cue: note ? (c.cue ? note + '；' + c.cue : note) : c.cue,
    emotion: meta ? DLG_EMO_LIST[parseInt(meta.e[k], 36)] : '平',
    src: meta ? DLG_SRC[meta.s[k]] : '补写', ref: ev.ref, raw: pair[1], ...extra,
  };
}
export function dialogueOf(evOrId, state = {}, season) {
  const ev = typeof evOrId === 'string' ? NEV_BY_ID[evOrId] : evOrId; if (!ev) return [];
  const M = DLG_META[ev.id] || {};
  const useSeason = season && ev.linesBySeason && ev.linesBySeason[season];
  const base = useSeason ? ev.linesBySeason[season] : ev.lines;
  const bm = useSeason ? (M.v || {})[season] : M.b;
  const act = nevEchoActive(ev, state);
  const at = e => (e.after == null || e.after > base.length ? base.length : e.after);
  const out = [];
  for (let k = 0; k <= base.length; k++) {
    if (k > 0) out.push(dlgLine(ev, base[k - 1], bm, k - 1, { n: k - 1 }));
    for (const j of act) if (at(ev.echo[j]) === k) ev.echo[j].lines.forEach((l, i) => out.push(dlgLine(ev, l, (M.x || [])[j], i, { echo: j, echoNote: ev.echo[j].note || null })));
  }
  // 与 nevLines 同序（自检：句数一致）
  if (out.length !== nevLines(ev, state, season).length) throw new Error('dialogueOf 与 nevLines 句数不一致：' + ev.id);
  return out;
}
export function dialogueEvents(q = {}) {
  const out = [];
  for (const ev of Object.values(NEV_BY_ID)) {
    if (q.owner && ev.owner !== q.owner) continue;
    if (q.speaker && !ev.lines.some(l => dlgSplitSpeaker(l[0])[0] === q.speaker)) continue;
    if (q.src === '补写' && !(DLG_META[ev.id]?.b.s || '').includes('B')) continue;
    out.push(ev.id);
  }
  return out;
}
export function dialogueSpeakerLines(name) {
  const out = [];
  for (const ev of Object.values(NEV_BY_ID)) {
    const M = DLG_META[ev.id];
    ev.lines.forEach((l, n) => { if (dlgSplitSpeaker(l[0])[0] === name) { const x = dlgLine(ev, l, M && M.b, n, {}); out.push({ id: ev.id, n, text: x.text, cue: x.cue, emotion: x.emotion, src: x.src }); } });
  }
  return out;
}
export function gevSubtitle(gev, speaker, text, ctx = {}) {
  const G = String(gev || '').toUpperCase();
  const day = ctx.day ?? 1, getFlag = ctx.getFlag;
  const rules = standinsFor(G, day, getFlag, ctx.getStage ? { getStage: ctx.getStage } : {});
  let who = speaker, changedWho = false, out = text, changedText = false; const notes = [];
  const sw = rules.find(r => r.whoName === speaker);
  if (sw) { who = sw.byName; changedWho = true; notes.push(sw.note); }
  for (const o of DLG_GEV_OVERRIDES) {
    if (o.gev !== G || o.speaker !== speaker || o.text !== text) continue;
    if (rules.some(r => r.rule === o.whenRule)) { out = o.subtitle; changedText = true; notes.push(o.note); }
  }
  return { who, text: out, changedWho, changedText, note: notes.join(' ') || null };
}
export { DLG_TITLES, DLG_GEV_OVERRIDES, DLG_EMO_LIST };
