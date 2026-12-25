// 结局判定（只读求值）— 照原游戏 GAME_SCR_简体.txt 的 PROC CHECKHIGH（第12156行起）与 ENDTHEME / HAPPYEND1/2 / BADEND1/2 一字不差地复刻，
// 不改原判定、不写任何游戏 flag。2026-12-20 结局分支轮。
//
// 用法：evalEnding(get) —— get(name) 返回游戏变量当前值（'flag13'、'skill7' 等；没有的按 0）。
//       返回 { f31, f32, pass, kind, girl, sub, monk, lonely }：
//         f31   CHECKHIGH 求出的 flag31（0 无、1 黛玉 2 宝钗 3 李纨 4 湘云 5 迎春 6 袭人 7 鸳鸯 8 妙玉）
//         f32   CHECKHIGH 求出的 flag32（四宝：flag01≥90 为 1）
//         pass  skill3>500（ENDTHEME：中举）
//         kind  'HAPPYEND1'（中举且 f32=1）| 'HAPPYEND2'（中举、f32=0）| 'BADEND2'（落榜、f32=1）| 'BADEND1'（落榜、f32=0，抄家）
//         girl  结局里真正出场收尾的女主 id（BADEND1 没有女主；HAPPYEND2/BADEND2 只认 3–7、BADEND2 另认 8）；没有为 null
//         sub   结局里调用的收尾过程名：HENDGIRLn / LONELY1 / LONELY2 / BENDGIRLn / 'BADEND2-出家' / 'BADEND1-抄家'
//         monk  宝玉出家（HAPPYEND1 且 f31=8 的 HENDGIRL8，或 BADEND2 一律“顿悟离府”）
//         lonely 中举却无知己（LONELY1/LONELY2）
//       matchEnding(spec, res) —— NEV 的 requires.ending 用：spec 各键都须相符
//         { girl: 'daiyu' | null | [ids], kind: 'HAPPYEND1' | [kinds], sibao: true|false（= f32===1）, pass: bool, monk: bool, lonely: bool }
//
// CHECKHIGH 原文要点（覆盖顺序 鸳鸯7→袭人6→李纨3→妙玉8→迎春5→湘云4→宝钗2→黛玉1，后成立者覆盖前者）：
//   flag00>0：f32=0、f31=0（并扣学养，本作模拟不出现）。
//   f32 = flag01>=90 ? 1 : 0。
//   鸳鸯：0<flag13<90 且 flag97>85 且 skill7+skill6+skill4>650
//   袭人：flag92>85 且 skill2…skill7 都 >150
//   李纨：0<flag11<90 且 flag94>85 且 skill2+skill7+skill3>1000
//   妙玉：f32=1 且 0<flag05<90 且 flag93>85 且 skill5>500 且 skill2+skill7>400 且 skill6<350
//   迎春：0<flag09<90 且 flag96>85 且 skill7>400 且 skill4+skill6>500
//   湘云：0<flag15<90 且 flag95>85 且 skill6>550 且 skill5+skill4>500
//   以下要 f32=1 且 skill3>500：
//   宝钗：0<flag07<90 且 flag91>85 且 skill2+skill4+skill7>1300
//   黛玉：0<flag03<90 且 flag90>85 且 skill2…skill7 都 >200 且 skill2+skill4+skill5>1400
// 注：CHECKHIGH 在 ENDTHEME 里 IF skill3>500 之前调用，skill3 在两处取同一值。

export const GIRL_OF_F31 = { 1: 'daiyu', 2: 'baochai', 3: 'liwan', 4: 'xiangyun', 5: 'yingchun', 6: 'xiren', 7: 'yuanyang', 8: 'miaoyu' };
export const F31_OF_GIRL = Object.fromEntries(Object.entries(GIRL_OF_F31).map(([k, v]) => [v, +k]));
export const GIRL_CN = { daiyu: '黛玉', baochai: '宝钗', liwan: '李纨', xiangyun: '湘云', yingchun: '迎春', xiren: '袭人', yuanyang: '鸳鸯', miaoyu: '妙玉' };
export const ENDING_KINDS = ['HAPPYEND1', 'HAPPYEND2', 'BADEND2', 'BADEND1'];
export const KIND_CN = { HAPPYEND1: '中举·四宝在', HAPPYEND2: '中举·四宝失（父被押）', BADEND2: '落榜·四宝在（顿悟离府）', BADEND1: '落榜·抄家' };
// 每位女主的条件（与 CHECKHIGH 同序；needSibao/needPass 为 CHECKHIGH 本身要求，不含结局过程里的显示限制）
export const GIRL_RULES = [
  { girl: 'yuanyang', f31: 7, line: 13, favor: 97, needSibao: false, needPass: false, test: g => inLine(g('flag13')) && g('flag97') > 85 && g('skill7') + g('skill6') + g('skill4') > 650, desc: '0<flag13<90、flag97>85、skill7+6+4>650' },
  { girl: 'xiren', f31: 6, line: null, favor: 92, needSibao: false, needPass: false, test: g => g('flag92') > 85 && [2, 3, 4, 5, 6, 7].every(k => g('skill' + k) > 150), desc: 'flag92>85、skill2–7 都>150' },
  { girl: 'liwan', f31: 3, line: 11, favor: 94, needSibao: false, needPass: false, test: g => inLine(g('flag11')) && g('flag94') > 85 && g('skill2') + g('skill7') + g('skill3') > 1000, desc: '0<flag11<90、flag94>85、skill2+7+3>1000' },
  { girl: 'miaoyu', f31: 8, line: 5, favor: 93, needSibao: true, needPass: false, test: g => sibao(g) && inLine(g('flag05')) && g('flag93') > 85 && g('skill5') > 500 && g('skill2') + g('skill7') > 400 && g('skill6') < 350, desc: '四宝、0<flag05<90、flag93>85、skill5>500、skill2+7>400、skill6<350' },
  { girl: 'yingchun', f31: 5, line: 9, favor: 96, needSibao: false, needPass: false, test: g => inLine(g('flag09')) && g('flag96') > 85 && g('skill7') > 400 && g('skill4') + g('skill6') > 500, desc: '0<flag09<90、flag96>85、skill7>400、skill4+6>500' },
  { girl: 'xiangyun', f31: 4, line: 15, favor: 95, needSibao: false, needPass: false, test: g => inLine(g('flag15')) && g('flag95') > 85 && g('skill6') > 550 && g('skill5') + g('skill4') > 500, desc: '0<flag15<90、flag95>85、skill6>550、skill5+4>500' },
  { girl: 'baochai', f31: 2, line: 7, favor: 91, needSibao: true, needPass: true, test: g => sibao(g) && g('skill3') > 500 && inLine(g('flag07')) && g('flag91') > 85 && g('skill2') + g('skill4') + g('skill7') > 1300, desc: '四宝、skill3>500、0<flag07<90、flag91>85、skill2+4+7>1300' },
  { girl: 'daiyu', f31: 1, line: 3, favor: 90, needSibao: true, needPass: true, test: g => sibao(g) && g('skill3') > 500 && inLine(g('flag03')) && g('flag90') > 85 && [2, 3, 4, 5, 6, 7].every(k => g('skill' + k) > 200) && g('skill2') + g('skill4') + g('skill5') > 1400, desc: '四宝、skill3>500、0<flag03<90、flag90>85、skill2–7 都>200、skill2+4+5>1400' },
];
function inLine(v) { return v > 0 && v < 90; }
function sibao(g) { return g('flag01') >= 90; }

export function evalEnding(get) {
  const g = n => +(get(n) || 0);
  let f31 = 0, f32;
  if (g('flag00') > 0) { f32 = 0; f31 = 0; }
  else {
    f32 = g('flag01') >= 90 ? 1 : 0;
    for (const r of GIRL_RULES) if (r.test(g)) f31 = r.f31;
  }
  const pass = g('skill3') > 500 && !(g('flag00') > 0);   // flag00>0 时原文 addskill 3,-999，必落榜
  const kind = pass ? (f32 === 1 ? 'HAPPYEND1' : 'HAPPYEND2') : (f32 === 1 ? 'BADEND2' : 'BADEND1');
  let girl = null, sub;
  if (kind === 'HAPPYEND1') { girl = GIRL_OF_F31[f31] || null; sub = f31 ? `HENDGIRL${f31}` : 'LONELY2'; }
  else if (kind === 'HAPPYEND2') { girl = f31 >= 3 && f31 <= 7 ? GIRL_OF_F31[f31] : null; sub = girl ? `HENDGIRL${f31}` : 'LONELY1'; }
  else if (kind === 'BADEND2') { girl = f31 >= 3 && f31 <= 8 ? GIRL_OF_F31[f31] : null; sub = f31 >= 3 && f31 <= 7 ? `BENDGIRL${f31}+出家` : f31 === 8 ? '出家·妙玉送别' : '出家'; }
  else { girl = null; sub = '抄家'; }
  const monk = kind === 'BADEND2' || (kind === 'HAPPYEND1' && f31 === 8);
  const lonely = (kind === 'HAPPYEND1' || kind === 'HAPPYEND2') && !girl;
  return { f31, f32, pass, kind, girl, sub, monk, lonely };
}

// 结局键（统计用）：kind + 收尾
export function endingKey(res) { return `${res.kind}/${res.sub}`; }

const SPEC_KEYS = ['girl', 'kind', 'sibao', 'pass', 'monk', 'lonely'];
export function matchEnding(spec, res) {
  if (!spec) return true;
  for (const [k, want] of Object.entries(spec)) {
    const have = k === 'sibao' ? res.f32 === 1 : res[k];
    if (Array.isArray(want)) { if (!want.includes(have)) return false; }
    else if (want !== have) return false;
  }
  return true;
}
// 规格检查用：requires.ending 只认这些键、取值合法
export function endingSpecErrors(spec) {
  const errs = [];
  if (spec == null || typeof spec !== 'object' || Array.isArray(spec)) return ['requires.ending 应为对象'];
  for (const [k, v] of Object.entries(spec)) {
    if (!SPEC_KEYS.includes(k)) { errs.push(`requires.ending 不认识的键 ${k}`); continue; }
    const vals = Array.isArray(v) ? v : [v];
    if (!vals.length) errs.push(`requires.ending.${k} 为空`);
    for (const x of vals) {
      if (k === 'girl' && !(x === null || F31_OF_GIRL[x])) errs.push(`requires.ending.girl=${x} 不是八位结局女主`);
      if (k === 'kind' && !ENDING_KINDS.includes(x)) errs.push(`requires.ending.kind=${x} 不合法`);
      if (['sibao', 'pass', 'monk', 'lonely'].includes(k) && typeof x !== 'boolean') errs.push(`requires.ending.${k} 应为布尔`);
    }
  }
  return errs;
}
// 某结局规格在原判定下能否成立（静态：如 girl:'daiyu' 只能在 HAPPYEND1）
export function endingSpecPossible(spec) {
  const girls = [null, ...Object.values(GIRL_OF_F31)];
  for (const kind of ENDING_KINDS) for (const girl of girls) {
    const f32 = kind === 'HAPPYEND1' || kind === 'BADEND2' ? 1 : 0, pass = kind.startsWith('HAPPY');
    const f31 = girl ? F31_OF_GIRL[girl] : 0;
    if (girl && (f31 === 1 || f31 === 2) && kind !== 'HAPPYEND1') continue;
    if (girl === 'miaoyu' && !(kind === 'HAPPYEND1' || kind === 'BADEND2')) continue;
    if (kind === 'BADEND1' && girl) continue;
    const res = { f31, f32, pass, kind, girl, monk: kind === 'BADEND2' || (kind === 'HAPPYEND1' && f31 === 8), lonely: pass && !girl };
    if (matchEnding(spec, res)) return true;
  }
  return false;
}
