// 生成本批 nev_<id>.md（人物弧线说明）。node work/gen_nev_md_b.mjs
import { writeFileSync } from 'node:fs';
import { PEOPLE, PLACE_CN } from '../作息/index.js';
const HZ = '子丑寅卯辰巳午未申酉戌亥';
const NAME = id => PEOPLE[id]?.name || ({ baoyu: '宝玉' })[id] || id;
const hrs = hs => hs.map(h => HZ[h]).join('、');
const DIR = new URL('../剧本/', import.meta.url);

const OVERVIEW = {
  qinkeqing: `- 游戏设定：可卿已故，只在宝玉梦中以“警幻仙子”出现。作息包全程 \`offstage\`（锚点凸碧山庄蓉珍丛）。阶段 flag33，冷却 flag34。
- 梦境事件（就寝时由 DREAM 过程按条件调用，不定天数）：GEV0106 初梦（看风月宝鉴后，flag33=1）；GEV1102（flag33=1 且 flag24=0）；GEV1103（凤姐线）；GEV1104（与黛玉闹别扭当晚）；GEV1105；GEV1106（迎春阶段7，“你想帮助某个女孩”）；GEV1108（妙玉阶段5，梦中得句“身如聚沫心如风”）；GEV1109（湘云线）；GEV1110（“可卿姊姊不要嘛”）；GEV1111（李纨阶段3）。每次 flag33+1。内容是“黄帝秘中秘九法”，按项目尺度另行改写，本批不碰。
- 起床事件 GEV1301–1304（袭人叫醒，宝玉喊“神仙姊姊”）。
- 蓉珍丛（凸碧山庄）：GEV1101 每天按 day mod 7 一句追忆；GEV11011 第20天冥诞，与黛玉同来。
- 结局支线：GEV1112（第75天后、flag33>7、亥时附近）渺渺真人点破“警幻就是可卿的魂体”，要宝玉五天内找齐女娲石、不夜莲、朝晨玉露水；GEV1113 问贾敬、GEV1114 问贾赦、GEV1115 沁芳源取露、GEV1116 交差（女娲石即通灵玉，flag23=13）；GEV1117 次日可卿下凡“再续一日之缘”（flag33=99）。
- 缺口：原线只有“神功”与寻宝，原著里可卿本人（太虚幻境、红楼梦曲、病中、托梦、兼美）一概没有。补五场梦，从春到冬，与 GEV1112 的揭破接上。`,
  liwan: `- 游戏原线（阶段 flag11，好感 flag94）：GEV0601 贾兰吓人、初见（→1）；GEV0602 答应替她照看贾兰（→2）；GEV0603 头回教贾兰（→3）；GEV0604/06041/06042 天天来教（→4）；GEV0605 临帖被画花脸（→5）；GEV0606 闯入厢房（两种走向，→10）；GEV0607/0608/0609/0610 日常往来；GEV0611 贾兰盼宝玉当爹（第90天）；GEV0612 凹晶馆带贾兰上学（day mod 4=2）；GEV0613 陪王夫人（day mod 3=1）。
- 作息园事：第12天宝钗生日戏、第22天饯花会、第42天红香圃寿宴、第50天海棠社（自荐掌坛）、第66天芦雪庵赏芦、第74天芦雪庵联句与制灯谜、第86天元宵。
- 缺口：原线全在“帮她带孩子”，原著里李纨自己的身世、守节的心事、诗社东道、晚年的“凤冠霞帔”都没有。补五条，春夏秋冬各有，冬天一条作第74天芦雪庵的前置。配角贾兰另见 nev_jialan.md。`,
  jialan: `- 游戏里贾兰只在李纨线出现：GEV0601 吓人、GEV0603/0604/06042 被宝玉教书时耍滑、GEV0605 把宝玉画成大花猫、GEV0611 第90天夜里盼宝玉当爹、GEV0612 随母上学。作息（others.js）跟随李纨，逢 day mod 4=2 去试院家塾。
- 缺口：只有“顽皮”一面。原著里他是“省事的”（第9回）、好武（第26回）、少年能诗（第78回），后来中举（第119回，已化入李纨第05条）。补三条，挂李纨线（hang: 'liwan'，cast 都含李纨）。`,
  yuanchun: `- 游戏原线（阶段 flag19，无好感值）：GEV1000 第15–30天茗烟报省亲（→1）；GEV1001 第31天袭人领元春到缀锦阁（→2）；GEV1002 大厅讲宫中如囚室（→3）；GEV10021 白天常被各家邀去；GEV1003 讲宫中寂寞（→4）；GEV1004 来书房督读书、赠书（→5）；GEV1005 撞见秦钟（→11 决裂 / →21 悄悄离开）；GEV1007 姐弟谈心（21→22）；GEV1008 第60天后回宫（11 时不辞而别 →98，否则辞行 →99）。
- 作息：第31–60天在园，午–申被邀去应酬（不在场）；园事第35天端午赐礼（第28回）、第58天中秋凸碧山庄赏月。
- 缺口：原线几乎只有“宫里苦闷”和秦钟一事；原著第18回省亲里元春最动人的姐弟情、游园改匾、当面试诗、点戏赏龄官、回銮叮咛都没有。补五条，全在第32–60天、避开午–申；阶段 11（决裂）时温情戏不触发。`,
  yingchun: `- 游戏原线（阶段 flag09，好感 flag96）：迎春已嫁孙绍祖、夫妇住紫菱洲。GEV0501 初探（→1）；GEV05011/0502/0503 孙绍祖赶人、打宝玉（→2/3）；GEV05021 晴雯袭人上药（→4）；GEV0504 探望；GEV0505 再被打（→5）；GEV0506 撞见她哭（→6）；GEV0507 诉苦；GEV0508 领看紫菱洲密室（→7，夜里 held）；GEV0509 薛蟠 / GEV0510 湘云相救（→20/10）；GEV0511/0512 救回；GEV0513 第90天哭（10/20 闻将出嫁；99 薛蟠线）。GEV0516/0517 黄昏去凸碧山庄、蓼汀花溆。
- 作息园事：第12、22、42、50（限韵）、74、86天。
- 缺口：原线只有受虐与救援，原著里迎春“懦”而自有分寸的性子（第73回累金凤）、获救后的心境（第79–80回）没有。补两条：一条在任何非密室阶段，一条只在救回后（10/20）。司棋小弧线另见 nev_siqi.md。`,
  siqi: `- 游戏里司棋只是名字；作息（maids.js）跟随迎春，迎春阶段7夜里被关密室时司棋在厢房守着。
- 已有园事：第64天抄检大观园（怡红院、秋爽斋）；原著抄检最后到紫菱洲、从司棋箱中搜出东西，作息与他人 NEV 都没写这一站。
- 补四条（hang: 'yingchun'，cast 都含迎春）：大闹厨房（性子）→ 表弟逃走、气病（心事）→ 紫菱洲夜检（败露）→ 被逐出园（结局）。尺度：不写私会、不描写香囊，只写人情；第71回“鸳鸯撞见”属鸳鸯交叉戏，留整合阶段。`,
  miaoyu: `- 游戏原线（阶段 flag05，好感 flag93）：GEV0301/03011 栊翠庵初遇被逐（→1）；GEV0302 藕香榭惜春处再遇（→2）；GEV0303 出上联（→3）；GEV03031/03032/03033 未对出；GEV0304 对出第一联、坐禅（→4）；GEV0305（→5）；GEV1108 梦中得句（→6）；GEV0306 对出第二联（→7）；GEV0307 风动叶动（→8）；GEV0308/03081 禅房叙谈（→9/10）；GEV0309/0310/0311 修禅、心事；GEV0312 黛玉阶段≤4 时 day mod 3=0 午–申在藕香榭。
- 作息园事：第58天凹晶馆听联诗；（宝玉侧）第74天栊翠庵乞红梅。
- 缺口：原线是对句、坐禅、机锋，原著里妙玉对宝玉“青眼”的三件私事（拜帖、绿玉斗、“你从何处来”）都没有。补三条，阶段 ≥3 / ≥8 才触发，与对句进度相配。`,
};

const files = ['qinkeqing', 'liwan', 'jialan', 'yuanchun', 'yingchun', 'siqi', 'miaoyu'];
for (const who of files) {
  const mod = await import(new URL(`nev_${who}.js`, DIR).href);
  const evs = mod['NEV_' + who];
  const p = PEOPLE[who];
  // 作息里本人已有的定天事件（园事）
  const old = (p.events || []).filter(e => e.day).map(e => ({ d: String(e.day), dn: e.day, h: `${HZ[e.from]}–${HZ[e.to]}`, at: PLACE_CN[e.at], t: (e.note || '').replace(/（.*$/, '').slice(0, 40), src: e.src === '★' ? '作息·游戏原事件 ★' : '作息园事 ☆' }));
  const neu = evs.map(e => ({ d: e.when.dayMin === e.when.dayMax ? `${e.when.dayMin}` : `${e.when.dayMin}–${e.when.dayMax}`, dn: e.when.dayMin, h: hrs(e.when.hours), at: `${PLACE_CN[e.at]}·${e.room}`, t: `**${e.id}** ${e.title}`, src: `${(e.ref.match(/第\d+回/) || [''])[0]}${e.bridge ? '（桥段）' : ''}${e.dream ? '·梦境' : ''}${e.baoyuPresent === false ? '·过场' : ''}` }));
  const rows = [...old, ...neu].sort((a, b) => a.dn - b.dn);
  let md = `# ${p.name}（${who}）· 补写事件说明\n\n2026-12-18。事件数据见同目录 \`nev_${who}.js\`（\`export const NEV_${who}\`）；本批检查脚本 \`check_nev_b.js\`（\`node check_nev_b.js\`，0 错误）。\n\n`;
  md += `## 一、原有事件概览\n\n${OVERVIEW[who]}\n\n`;
  md += `## 二、补写后完整弧线（按天排序）\n\n游戏阶段驱动、不定天数的原有事件见上文第一节，不进此表。\n\n| 天 | 时辰 | 地点 | 事件 | 来源 |\n|---|---|---|---|---|\n`;
  for (const r of rows) md += `| ${r.d} | ${r.h} | ${r.at} | ${r.t} | ${r.src} |\n`;
  md += `\n## 三、每条新事件依据\n`;
  for (const e of evs) {
    const st = Object.entries(e.requires.stage || {}).map(([k, v]) => `${NAME(k)}阶段 ∈ [${v}]`);
    const fl = Object.entries(e.requires.flags || {}).map(([k, v]) => `${k}=${v}`);
    const gf = Object.entries(e.requires.gameFlags || {}).map(([k, v]) => `${k} ∈ [${v}]（只读）`);
    const af = (e.requires.after || []).map(a => `在 ${a} 之后`);
    const cond = [...st, ...fl, ...gf, ...af];
    const sets = Object.entries(e.sets || {}).map(([k, v]) => `${k}=${v}`);
    const ch = e.choice ? e.choice.options.map(o => `“${o.text}”→ ${Object.entries(o.sets).map(([k, v]) => `${k}=${v}`).join('、')}`).join('；') : '';
    md += `\n### ${e.id} ${e.title}\n\n`;
    md += `- 回目：${e.ref}\n`;
    md += `- 时间地点：第${e.when.dayMin === e.when.dayMax ? e.when.dayMin : `${e.when.dayMin}–${e.when.dayMax}`}天 ${hrs(e.when.hours)}时${e.when.dayMod ? `（day mod ${e.when.dayMod[0]}=${e.when.dayMod[1]}）` : ''}${e.when.weather === 'clear' ? '（晴天）' : ''}，${PLACE_CN[e.at]}·${e.room}\n`;
    md += `- 出场：${e.cast.map(NAME).join('、')}${e.baoyuPresent === false ? '（宝玉不在场，过场）' : '（宝玉为玩家）'}${e.hang ? `；挂线：${NAME(e.hang)}` : ''}\n`;
    md += `- 触发条件：${cond.length ? cond.join('；') : '无'}\n`;
    md += `- 写入 flag：${sets.join('、')}${ch ? `；选项：${ch}` : ''}\n`;
    md += `- 剧情：${e.summary}\n`;
    if (e.dream) md += `- 梦境：${e.offstageOk}\n`;
    if (e.cutscene) md += `- 过场：${e.cutscene}\n`;
    md += `- 桥段：${e.bridge ? '是。' + e.bridgeNote : '否，对白照原著。'}\n`;
    if (e.video) md += `- 拍摄要点：${e.video}\n`;
  }
  writeFileSync(new URL(`nev_${who}.md`, DIR), md);
  console.log(who, evs.length, md.length);
}
