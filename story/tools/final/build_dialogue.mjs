// 收官·对白层：把 114 条 NEV 的台词、回响 echo、季节版、补写句标记整理成可直接用的成品对白文件
// 用法（项目根目录）：node work/final/build_dialogue.mjs
// 输出：剧本/对白/<owner>_<中文名>.json（每位主角/配角线一份，交叉戏 cross_交叉戏.json）、对白总表.json、对白总表.csv、
//       dialogue_data.js（打包用的紧凑元数据）、README.md 由人写（不在这里生成）。
// 只读 剧本/nev_*.js（经 作息/index.js 的 NEV_ALL）与原著抄本，不改任何事件数据、不写游戏 flag。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, '剧本/对白');
fs.mkdirSync(OUT, { recursive: true });
const Z = await import(pathToFileURL(path.join(ROOT, '作息/index.js')).href);
const { NEV_ALL, PEOPLE } = Z;

// ---------- 说话人 → 名册 id ----------
const SPK = { 宝玉: 'baoyu', 旁白: 'narrator' };
for (const p of Object.values(PEOPLE)) { SPK[p.name] = p.id; SPK[p.short] = p.id; if (p.name.length === 3 && p.name[0] === '贾') SPK[p.name.slice(1)] = p.id; }
const EXTRA = { 凤姐: 'xifeng', 可卿: 'qinkeqing', 警幻: 'jinghuan' };
for (const [k, v] of Object.entries(EXTRA)) if (!SPK[k]) SPK[k] = PEOPLE[v] ? v : null;
// 名册外的配角（只在对白里出现，3D 名册没有）：给固定拼音 id，句子上标 inRoster:false
const OFF_ROSTER = { 秋纹: 'qiuwen', 警幻: 'jinghuan', 贾菌: 'jiajun', 绣桔: 'xiuju', 莲花儿: 'lianhuaer', 王善保家的: 'wangshanbaojia', 周瑞家的: 'zhouruijia', 贾环: 'jiahuan',
  春燕: 'chunyan', 春燕娘: 'chunyanniang', 赵姨娘: 'zhaoyiniang', 刘姥姥: 'liulaolao', 尤氏: 'youshi', 智能儿: 'zhinenger', 善姐: 'shanjie', 李嬷嬷: 'limama' };
const unknownSpk = new Set();
function splitSpeaker(raw) {
  const m = /^(.+?)（(.+)）$/.exec(raw);
  return m ? { who: m[1], spkNote: m[2] } : { who: raw, spkNote: null };
}

// ---------- 动作提示与情绪 ----------
function splitCue(t) {
  const cues = []; let lead = null, tail = null;
  let s = t;
  const ml = /^（([^）]*)）/.exec(s); if (ml) { lead = ml[1]; s = s.slice(ml[0].length); }
  const mt = /（([^）]*)）$/.exec(s); if (mt && s.length > mt[0].length) { tail = mt[1]; s = s.slice(0, -mt[0].length); }
  const mid = []; s = s.replace(/（([^）]*)）/g, (_, x) => { mid.push(x); return ''; });
  if (lead) cues.push(lead); cues.push(...mid); if (tail) cues.push(tail);
  return { text: s.trim(), cueBefore: lead, cueMid: mid.length ? mid : null, cueAfter: tail, cue: cues.join('；') || null };
}
const EMO_CUE = [
  [/冷笑/, '冷笑'], [/哭|泪|哽咽|啼|呜咽|抽噎/, '悲泣'], [/笑|嘻/, '笑'], [/怒|气的|生气|骂|踢|啐|恨/, '恼'],
  [/红了脸|羞|别过脸/, '羞'], [/叹|愁|闷|伤心|怔|呆/, '愁'], [/忙|急|慌|赶/, '急'], [/悄|低声|极轻|自言自语|独自/, '低语'],
  [/念|吟|诵|唱/, '吟诵'], [/正色|沉|板着/, '正色'], [/跪|磕头|作了个揖/, '恭'],
];
const EMO_TEXT = [
  [/呜|哭|伤心|苦命|可怜见/, '悲泣'], [/哈哈|好笑|笑死|有趣/, '笑'], [/混帐|下流|放屁|该死|了不得/, '恼'],
];
function emotionOf(text, cue, who) {
  if (who === '旁白') return { emotion: '叙述', by: 'rule' };
  if (cue) for (const [re, e] of EMO_CUE) if (re.test(cue)) return { emotion: e, by: 'cue' };
  for (const [re, e] of EMO_TEXT) if (re.test(text)) return { emotion: e, by: 'text' };
  const ex = (text.match(/！/g) || []).length, q = (text.match(/？/g) || []).length, el = /……|——$/.test(text);
  if (ex >= 2) return { emotion: '激动', by: 'punct' };
  if (q && q >= ex) return { emotion: '发问', by: 'punct' };
  if (ex) return { emotion: '扬声', by: 'punct' };
  if (el) return { emotion: '迟疑', by: 'punct' };
  return { emotion: '平', by: 'default' };
}

// ---------- 原著逐句核对（同 work/endings/verify_yz.mjs 的规则） ----------
const YZDIRS = [path.join(ROOT, 'work/endings/yz'), path.join(ROOT, 'work/balance2/yz'), '/workspace/work/honglou/script/yuanzhu'];
const norm = s => s.replace(/（[^）]*）/g, '').replace(/[她祂它]/g, '他').replace(/着/g, '著').replace(/[“”‘’「」『』《》〈〉，。！？；：、…—\s,.!?;:'"()（）\-]/g, '').replace(/妳/g, '你').replace(/哪/g, '那').replace(/像/g, '象');
const yzCache = {};
function chapterText(n) {
  if (n in yzCache) return yzCache[n];
  for (const d of YZDIRS) { const f = path.join(d, `c${String(n).padStart(3, '0')}.txt`); if (fs.existsSync(f)) return (yzCache[n] = norm(fs.readFileSync(f, 'utf8'))); }
  return (yzCache[n] = null);
}
function lcs(a, b) { let best = 0; for (let i = 0; i < a.length; i++) for (let j = i + best + 1; j <= a.length; j++) { if (b.includes(a.slice(i, j))) best = j - i; else break; } return best; }
let _all = null; function allBook() { if (_all == null) { const a = []; for (let n = 1; n <= 120; n++) { const t = chapterText(n); if (t) a.push(t); } _all = a.join('|'); } return _all; }
function chaptersOf(ev) { return [...new Set(((ev.ref || '') + ' ' + (ev.bridgeNote || '')).match(/第(\d+)回/g) || [])].map(x => +x.slice(1, -1)); }

// ---------- 单句 ----------
function lineObj(ev, l, i, { variant, echo, autoTxt, missingCh }) {
  const { who, spkNote } = splitSpeaker(l[0]);
  const c = splitCue(l[1]);
  let whoId = SPK[who] ?? null, inRoster = whoId != null;
  if (whoId == null && OFF_ROSTER[who]) whoId = OFF_ROSTER[who];
  if (whoId == null) unknownSpk.add(who);
  let src, srcBy;
  if (echo) { src = '补写'; srcBy = 'echo（规格：回响一律是补写）'; }
  else if (!ev.bridge) {   // 事件标“整条取原著”：逐句再核一遍，抄本里找不到的句子如实标补写（衔接/改写句）
    const n = norm(l[1]); const thr = Math.min(8, Math.ceil(n.length * 0.6));
    const L = autoTxt ? lcs(n, autoTxt) : 0;
    if (!n || L >= thr) { src = '原著'; srcBy = 'bridge:false，抄本核对通过' + (n ? `（公共 ${L}/${n.length} 字）` : ''); }
    else { const L2 = lcs(n, allBook()); if (L2 >= thr) { src = '原著'; srcBy = `bridge:false，见于别回（公共 ${L2}/${n.length} 字）`; } else { src = '补写'; srcBy = `bridge:false 但抄本无此句（衔接/改写，公共 ${Math.max(L, L2)}/${n.length} 字）`; } }
  }
  else if (Array.isArray(ev.bridgeLines) && variant === 'base') { src = ev.bridgeLines.includes(i) ? '补写' : '原著'; srcBy = 'bridgeLines（逐句标注，已按抄本核对）'; }
  else if (autoTxt) { const n = norm(l[1]); const L = lcs(n, autoTxt); const orig = n.length > 0 && L >= Math.min(8, Math.ceil(n.length * 0.6)); src = orig ? '原著' : '补写'; srcBy = `抄本自动比对（最长公共 ${L}/${n.length} 字）`; }
  else { src = '补写?'; srcBy = '缺抄本，未核（' + missingCh.join('、') + '回）'; }
  const emo = emotionOf(c.text, (spkNote ? spkNote + '；' : '') + (c.cue || ''), who);
  return {
    n: i, who, whoId, ...(inRoster ? {} : { inRoster: false }), ...(spkNote ? { whoNote: spkNote } : {}), text: c.text, raw: l[1],
    cue: c.cue, ...(c.cueBefore ? { cueBefore: c.cueBefore } : {}), ...(c.cueAfter ? { cueAfter: c.cueAfter } : {}), ...(c.cueMid ? { cueMid: c.cueMid } : {}),
    emotion: emo.emotion, emotionBy: emo.by, kind: who === '旁白' ? 'narration' : (c.text ? 'speech' : 'action'),
    src, srcBy, ref: ev.ref, ...(src !== '原著' ? { bridge: true } : {}),
  };
}

const events = []; const stats = { events: 0, lines: 0, echoLines: 0, seasonLines: 0, src: {}, emotion: {}, emotionBy: {}, kind: {} };
const META = {};
const EMO_LIST = ['平', '叙述', '笑', '冷笑', '悲泣', '恼', '羞', '愁', '急', '低语', '吟诵', '正色', '恭', '激动', '发问', '扬声', '迟疑'];
const SRC_CODE = { 原著: 'Y', 补写: 'B', '补写?': 'U' };
for (const ev of NEV_ALL) {
  const chs = chaptersOf(ev); const txts = chs.map(chapterText); const missingCh = chs.filter((n, k) => txts[k] == null);
  const autoTxt = txts.filter(Boolean).join('|') || null;
  const base = ev.lines.map((l, i) => lineObj(ev, l, i, { variant: 'base', autoTxt, missingCh }));
  const seasons = {}; for (const [s, ls] of Object.entries(ev.linesBySeason || {})) seasons[s] = ls.map((l, i) => lineObj(ev, l, i, { variant: s, autoTxt, missingCh }));
  const echo = (ev.echo || []).map((e, j) => ({ idx: j, ifNev: e.ifNev ?? null, ifFlag: e.ifFlag ?? null, after: e.after ?? null, note: e.note || null, lines: e.lines.map((l, i) => lineObj(ev, l, i, { echo: true })) }));
  const rec = { id: ev.id, owner: ev.owner, hang: ev.hang ?? null, leads: ev.leads ?? null, title: ev.title, ref: ev.ref, bridge: !!ev.bridge, bridgeNote: ev.bridgeNote || null,
    bridgeLines: ev.bridgeLines || null, at: ev.at, room: ev.room || null, when: ev.when, cast: ev.cast, summary: ev.summary,
    lines: base, ...(Object.keys(seasons).length ? { linesBySeason: seasons } : {}), ...(echo.length ? { echo } : {}),
    choice: ev.choice ? { prompt: ev.choice.prompt, options: ev.choice.options.map(o => o.text) } : null, video: ev.video || null,
    yzChapters: chs, yzMissing: missingCh.length ? missingCh : null };
  events.push(rec);
  const pack = arr => ({ s: arr.map(x => SRC_CODE[x.src]).join(''), e: arr.map(x => EMO_LIST.indexOf(x.emotion).toString(36)).join(''), w: arr.map(x => x.whoId || '') });
  META[ev.id] = { b: pack(base), ...(Object.keys(seasons).length ? { v: Object.fromEntries(Object.entries(seasons).map(([k, a]) => [k, pack(a)])) } : {}), ...(echo.length ? { x: echo.map(e => pack(e.lines)) } : {}) };
  stats.events++;
  for (const x of [...base, ...Object.values(seasons).flat(), ...echo.flatMap(e => e.lines)]) {
    stats.src[x.src] = (stats.src[x.src] || 0) + 1; stats.emotion[x.emotion] = (stats.emotion[x.emotion] || 0) + 1; stats.emotionBy[x.emotionBy] = (stats.emotionBy[x.emotionBy] || 0) + 1; stats.kind[x.kind] = (stats.kind[x.kind] || 0) + 1;
  }
  stats.lines += base.length; stats.seasonLines += Object.values(seasons).flat().length; stats.echoLines += echo.reduce((a, e) => a + e.lines.length, 0);
}

// ---------- 原 GEV 的字幕/对白层改称（原文一字不改，只在呈现层） ----------
const GEV_OVERRIDES = [
  { id: 'GEV1002-yuanchun-hupo', gev: 'GEV1002', scriptLine: 9160, speaker: '元春', text: '好吧！鸳鸯我们走吧！', subtitle: '好吧！琥珀，我们走吧！',
    whenRule: 'yuanyang-hupo-gone',
    note: '鸳鸯出走（flag13=90）后 GEV1002 里来请元春的两句由琥珀代说（作息/standin.js yuanyang-hupo-gone）；同场元春这句仍叫“鸳鸯”是原文台词，原文不改，字幕与配音改称“琥珀”。条件不成立时照原文显示。' },
];

// ---------- 称谓表（NEV 对白里统一用的称呼；原 GEV 里“宝钗姊姊”“元春姊姊”等原文照旧） ----------
const TITLES = [
  { of: '宝钗', by: '宝玉、黛玉、探春、湘云', title: '宝姐姐' }, { of: '宝钗', by: '贾母、王夫人、李纨', title: '宝丫头' }, { of: '黛玉', by: '宝玉', title: '林妹妹 / 妹妹' },
  { of: '黛玉', by: '丫鬟、婆子', title: '林姑娘' }, { of: '黛玉', by: '宝钗', title: '颦儿' }, { of: '宝玉', by: '丫鬟、小厮', title: '二爷 / 宝二爷' }, { of: '宝玉', by: '宝钗、李纨、凤姐、迎春', title: '宝兄弟' },
  { of: '凤姐', by: '宝玉', title: '凤姐姐 / 二嫂子' }, { of: '凤姐', by: '下人', title: '二奶奶' }, { of: '凤姐', by: '李纨、贾母', title: '凤丫头' }, { of: '李纨', by: '宝玉', title: '大嫂子' },
  { of: '元春', by: '宝玉、黛玉', title: '大姐姐（宫中身份时“娘娘”）' }, { of: '迎春/探春/惜春', by: '宝玉', title: '二姐姐 / 三妹妹 / 四妹妹' }, { of: '迎春/探春/惜春', by: '丫鬟', title: '二姑娘 / 三姑娘 / 四姑娘' },
  { of: '可卿', by: '宝玉（梦中）', title: '可卿姐姐' },
];
const ORTHO = '用字：疑问义一律“哪里/哪怕”，比况义“像”；第三人称指女性“她”、指物“它”（原著抄本“他”兼指，2026-12-20 收官统一 32 处）；“罢/么/姊妹”属原著语气与词汇，保留。';

// ---------- 写文件 ----------
const CN = { cross: '交叉戏' }; for (const p of Object.values(PEOPLE)) CN[p.id] = p.name;
const byOwner = {}; for (const e of events) (byOwner[e.owner] ||= []).push(e);
const owners = Object.keys(byOwner);
for (const o of owners) {
  const f = path.join(OUT, `${o}_${CN[o] || o}.json`);
  fs.writeFileSync(f, JSON.stringify({ owner: o, name: CN[o] || o, generated: '2026-12-20 收官', note: '每句：who 说话人、text 字幕台词（已去动作提示）、cue 动作/神情提示（原文括号）、emotion 情绪（emotionBy 标明来源：cue=括号提示、text/punct/default=按台词自动推断）、src 原著/补写（srcBy 依据）、ref 原著回目。echo=回响插句（ifNev/ifFlag 生效、after=插在第几句之后）。', events: byOwner[o] }, null, 1));
}
const speakers = {};
for (const e of events) for (const x of [...e.lines, ...Object.values(e.linesBySeason || {}).flat(), ...(e.echo || []).flatMap(k => k.lines)]) { const s = (speakers[x.who] ||= { id: x.whoId, lines: 0, events: new Set() }); s.lines++; s.events.add(e.id); }
for (const s of Object.values(speakers)) s.events = [...s.events];
const total = { generated: '2026-12-20 收官', source: '剧本/nev_*.js（114 条 NEV）', stats, unknownSpeakers: [...unknownSpk], speakers, titles: TITLES, orthography: ORTHO, gevOverrides: GEV_OVERRIDES, files: owners.map(o => `${o}_${CN[o] || o}.json`), events };
fs.writeFileSync(path.join(OUT, '对白总表.json'), JSON.stringify(total, null, 1));
// CSV（一句一行，方便表格软件看）
const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';
const rows = [['事件', '标题', '版本', '序', '说话人', '台词', '动作提示', '情绪', '情绪来源', '出处', '原著/补写', '回目'].map(q).join(',')];
for (const e of events) {
  const put = (ver, arr) => arr.forEach(x => rows.push([e.id, e.title, ver, x.n, x.who, x.text, x.cue, x.emotion, x.emotionBy, x.srcBy, x.src, e.ref].map(q).join(',')));
  put('基础', e.lines); for (const [s, a] of Object.entries(e.linesBySeason || {})) put('季节:' + s, a); for (const k of e.echo || []) put(`回响#${k.idx}（after ${k.after ?? '末'}）`, k.lines);
}
fs.writeFileSync(path.join(OUT, '对白总表.csv'), '\ufeff' + rows.join('\n'));
// 打包用的紧凑元数据
const data = `// 对白层元数据（work/final/build_dialogue.mjs 生成，勿手改）：每条 NEV 每个版本一串——s=原著/补写（Y/B/U）、e=情绪（EMO_LIST 下标，36 进制）、w=说话人名册 id\n`
  + `export const DLG_EMO_LIST = ${JSON.stringify(EMO_LIST)};\n`
  + `export const DLG_SPEAKER_ID = ${JSON.stringify({ ...Object.fromEntries(Object.entries(SPK).filter(([, v]) => v)), ...OFF_ROSTER })};\n`
  + `export const DLG_OFF_ROSTER = ${JSON.stringify(Object.values(OFF_ROSTER))};\n`
  + `export const DLG_META = ${JSON.stringify(META)};\n`
  + `export const DLG_GEV_OVERRIDES = ${JSON.stringify(GEV_OVERRIDES)};\n`
  + `export const DLG_TITLES = ${JSON.stringify(TITLES)};\n`;
fs.writeFileSync(path.join(OUT, 'dialogue_data.js'), data);
console.log(JSON.stringify({ owners: owners.length, ...stats, unknownSpeakers: [...unknownSpk] }));
