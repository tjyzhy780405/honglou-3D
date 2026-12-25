# 大观园全员 90 天作息数据

给《红楼梦之十二金钗》（1998 DOS）复刻用：游戏里的 NPC 本身没有作息，只在事件触发时出现。这套数据给每个人补上「第几天、几时、在哪、做什么」，剧情部分尽量贴着游戏脚本的事件条件写。

**2026-12-18 定稿**：季节改为四季（含冬天）；荣府各处全部搬进园中；新增两处园中地点（龙头寺、试院）；**数据里不再有“园外 / outside”**；加了合理性审校六条。原 10 项待定假设已全部按现方案定稿。

## 文件

| 文件 | 内容 |
|---|---|
| `places.js` | 园中 **22 处**地点（3D 的 20 处 SPOTS + 新增 `miaohui` 龙头寺、`kaochang` 试院）；坐标 `PLACE_XZ`（3D layout.js 建筑中心）与 `SPOTS_3D`（people.js 人物站位）；游戏 54 处地点 → 园中的映射表 `GAME_PLACE_MAP`（每条写明“原在荣府X，改到园中Y，理由”）；`HOME_OF` 常住者；`GIRL_HOMES` 女眷住处；`NEW_PLACES` 新增两处的说明 |
| `daiyu.js` | 黛玉（修正版样板，原文件 `../作息样板_黛玉.js` 没动） |
| `xifeng.js` `miaoyu.js` `baochai.js` `yingchun.js` `liwan.js` `yuanyang.js` `xiangyun.js` `youerjie.js` `yuanchun.js` `xiren.js` `qingwen.js` `qinkeqing.js` | 其余 12 位有剧情线的女角，每人完整四层 |
| `maids.js` | 丫鬟和小厮：只写跟随谁 + 例外 |
| `others.js` | 宝玉（玩家默认位置）、探春、惜春、香菱、长辈、男配、只在事件里出现的人 |
| `index.js` | 总入口：`whereIs()`、`dayPlan()`、`snapshot()`、`roster()`、`seasonOf()`、`SEASONS`、`ENDING` 等 |
| `check.js` | 校验 + 合理性审校：`node check.js`（加 `--verbose` 打印全部警告），结果写进 `check_result.json`；约 15 秒 |
| `selftest.js` | 校验脚本自测：故意改坏 17 处，看 check.js 能不能抓到。`node selftest.js`（全部约 6 分钟），或 `node selftest.js 1-6` 分段跑 |
| `viewer_data.json` | 给查看器用：全员列表、颜色、阶段选项、22 处地点与坐标、季节、状态说明、结局 |
| `验收报告.md` | 验收报告（含自检清单） |

浏览器打包版：`/workspace/work/zuoxi_bundle.js`（挂到 `window.Zuoxi`）。需要 Node 18 或更新版本（`package.json` 里设了 `"type": "module"`）。

## 季节（定稿）

| 季 | 天数 | `seasonOf(day)` 返回 |
|---|---|---|
| 春 | 1–23 | `'spring'` |
| 夏 | 24–45 | `'summer'` |
| 秋 | 46–68 | `'autumn'` |
| 冬 | 69–90 | `'winter'` |

## 地点：只有园中 22 处，没有“园外”

- 荣府各处已搬进园中：贾母处（忘秦舍）、荣府大殿、聚宝阁、梨香院 → 省亲别墅（大观楼、缀锦阁、含芳阁分院）；王夫人贾政（天然庄）→ 凸碧山庄嘉荫堂；贾赦（惜福斋）→ 蓼汀花溆；荣府前院 → 正门；凤姐理家的议事厅 → 正门南的议事厅。理由逐条写在 `places.js` 和各规则的 note 里。
- 府外的也搬进来了：家塾“东阳塾” → 新建 **试院**；贾敬炼丹房 → 新建 **龙头寺** 后院丹房；龙头寺庙会（第45天晚上）→ 龙头寺；游戏虚构的“终南仙境” → 凹晶馆。
- **新增两处**（3D 里还没有建筑，坐标单位米，x 向东、z 向南，园墙 x∈[-140,140]、z∈[-170,170]）：

| id | 中文名 | 坐标 (x, z) | 位置与理由 |
|---|---|---|---|
| `miaohui` | 龙头寺 | (112, -66) | 园东空地，沁芳溪东岸、栊翠庵与秋爽斋之间；游戏 GEV1501“我们府上附近的龙头寺今天晚上有庙会”。平日是寺（贾敬在寺后丹房炼丹），第45天晚上办庙集。离最近的栊翠庵 55.5–58.8 米（两套坐标），其次沁芳闸 60.8 米以上 |
| `kaochang` | 试院 | (-46, 152) | 正门内西侧空地，考完即出正门；平日兼家塾（贾代儒授课、贾兰上学）。离最近的正门 46.4–48.1 米，曲径通幽 48.7 米，潇湘馆 51.0 米以上 |

两处与现有 20 处（两套坐标）都相距 ≥20 米，`check.js` 会核对。

- **不在场**：一个人不在任何场景时（黛玉第1–3天在途、元春未回府或已回去、湘云奔丧未归、可卿已故、尤二姐失踪/远走/已故、鸳鸯失踪、薛蟠外出吃酒、孙绍祖/贾琏/渺渺真人平时只在事件里出现、元春被各家邀去应酬的时辰），规则给 `status: 'offstage'`，`whereIs` 结果 `visible: false`，`place` 只是锚点（多为住处）。**查看器应把 visible=false 的人隐藏或置灰。**
- **结局**：游戏 ENDGAME 在第90天夜里，“隔日清晨”（第91天巳时）宝玉赴考——在 90 天之外，单独导出为 `ENDING = { day: 91, hour: 5, place: 'kaochang', who: ['baoyu'] }`。

## 每个人的格式（和黛玉样板一样）

```js
export const daiyu = {
  id, name, short, home, color,
  stageFlag: 'flag03', cooldownFlag: 'flag04', favorFlag: 'flag90', defaultStage: 3,
  stages: [{ v, label, ev: ['GEVxxxx'], src, minDay? }],   // 阶段取值都来自游戏 flag；ev 是用到这个值的事件
  base:    [槽…],                     // ① 基础作息，12 个时辰都要覆盖到
  season:  { spring|summer|autumn|winter: [槽…] },
  weather: { rain: [槽…] },
  stage:   [{ when: 's=10' | 's in 3..5' | 's in [5,11]', override: [槽…], status?, rule?, note? }],
  events:  [{ day | days: '1..90', ...槽, requires: { stageNotIn: [...] } }],
};
```

一个「槽」：

```js
{ from: 6, to: 8,                 // 时辰 0–11（子…亥），首尾都算
  at: 'xiaoxiang',                // 园中 22 处之一；丫鬟可以写 'home'
  room: '厢房', act: 'nap',        // 屋里的位置、动作（index.js 的 ACT_CN 有中文）
  host: 'yingchun',               // 去别人家：主人得在场，不在（含不在场）就跳过这条（有 alt 就改去 alt）
  alt: { at, room, act, note },   // 主人不在时改去的地方
  atCycle: [{ at, host }], cyclePeriod: 4,   // 几处轮换
  cond: { dayMin, dayMax, dayMod: [m, r], notDayMod, dayHourMod: 4, weather, favorMin,
          stageIn, stageNotIn, stageOf: { who, in: [...] }, masterAct: [...] },
  status: 'offstage' | 'sick' | 'pending' | 'held' | 'apparition' | null,
  crowd: '…',                     // 这一时辰一处 >8 人时的理由（原著回目）
  nightOk: '…',                   // 子–寅不在住处睡、或长辈男子在姑娘住处时的理由（游戏原文或原著）
  src: '★' | '☆',                 // ★ 有游戏依据；☆ 补充，note 里必须写原著回目“第N回”
  ev: ['GEV0203'],                // 严格依据：check.js 核对触发地点和时辰
  ref: ['GEV0211'],               // 旁证：只核对编号存在
  note: '…' }
```

状态：`offstage` 不在场（隐藏）；`sick` 卧病（在自己住处）；`pending` 黛玉未入园、在贾母处待引见；`held` 迎春阶段 7 夜里在紫菱洲密室；`apparition` 可卿阶段 99 显形。`offstage`/`sick`/`pending` 时园内当天事件一律不触发。

## whereIs

```js
import { whereIs } from './作息/index.js';
whereIs('黛玉', { day: 44, hour: 4, weather: 'clear', stage: { daiyu: 10 }, favor: 50 });
// → { place, room, action, layer, note, src, ev, host, status, visible, season, crowd, nightOk, … }
```

- `name`：id、全名、简称都可以。`stage`：各人的阶段（键可用 id 或中文名），没给的人用自己的 `defaultStage`。`favor`：数字或 `{ daiyu: 50 }`。
- 优先级：**当天事件 > 剧情阶段 > 天气 > 季节 > 基础**。丫鬟：自己的事件 > 阶段 > 例外 > 跟随主子（主子不在场，丫鬟也不在场）。
- `layer` 告诉你结果来自哪一层：`event`、`stage`、`weather`、`season`、`base`、`follow`、`follow-except`。

其他导出：`dayPlan`、`snapshot`、`roster`、`HEROINES`、`ALL`、`PEOPLE`、`PLACE_CN`、`PLACE_IDS`、`PLACE_XZ`、`SPOTS_3D`、`NEW_PLACES`、`GIRL_HOMES`、`HOURS_CN`、`ACT_CN`、`SEASONS`、`SEASON_CN`、`seasonOf`、`ENDING`。

## 校验与审校（check.js）

硬校验：地点合法、无兜底、★事件地点时辰核对、阶段值有游戏依据、串门主人在场、同层不重叠、剧情冲突、全园 22 处都有人去。
合理性审校：① 每位女角每季至少 1 处与基础不同；② 子–寅除事件外在自己住处睡；③ 长辈男子子–寅不在姑娘住处；④ 一处 >8 人须有理由；⑤ ☆ 都写原著回目；⑥ 阶段标签对照 GAME_SCR 原文抽查（每位女角 ≥3 条）。另：出现 `outside` 即报错；新地点坐标核对。

## 定稿的假设（2026-12-18）

1. 季节：春 1–23、夏 24–45、秋 46–68、冬 69–90。游戏本身没有季节和天气，这两层是补充。
2. 地点映射：见 `places.js`。凤姐、尤二姐住的蓼风轩 → 暖香坞；宝玉的缀锦阁 → 怡红院；湘云的枕霞居 → 红香圃；探春的荇叶渚 → 秋爽斋；惜春按游戏住藕香榭；天仙宝境、含芳阁 → 省亲别墅；蓉珍丛 → 凸碧山庄；沁芳源 → 沁芳闸；终南仙境 → 凹晶馆；荣府与府外各处见上文。
3. 剧情阶段高于天气（游戏没有天气）；好感只作条件，不随天数衰减；原作写不进来的条件（`flag72`、`MIN`、`IT`、“上次选第N项”）已简化，注释里写明。
4. 原著补充的园事日期、丫鬟例外、元春在园时午–申常出去应酬（这几个时辰记“不在场”），都按现方案定稿。
5. 游戏里找不到含义的阶段值（黛玉 flag03=92、宝钗 flag07=15）按基础作息处理，没有编造事件编号。

## NEV 补写事件层（2026-12-18 加）

补写事件放在 `剧本/nev_*.js`（规格：`剧本/规格.md`），由 `作息/nev.js` 汇总，`index.js` 叠加在作息之上：NEV 触发的那个时辰，出场人物（梦境事件除外）被放到事件地点，`layer: 'nev'`、`nev: 'NEV-…'`。

```js
whereIs('晴雯', { day: 35, hour: 8 });                         // 默认 nev:'standard'：按标准路线（每条 NEV 取最早可触发时刻）
whereIs('晴雯', { day: 35, hour: 8, nev: false });             // 只看作息
whereIs('晴雯', { day: 35, hour: 8, nev: ['NEV-X-07'] });      // 传入已触发集合（时刻取标准路线）
whereIs('晴雯', { day: 50, hour: 9, nev: { 'NEV-qingwen-04': { day: 50, hour: 9 } } });   // 或给定时刻
snapshot({ day: 36, hour: 6 }).nev;                             // 此刻正在发生的 NEV 列表
```

- 标准路线：按前置顺序给每条 NEV 找最早时刻——出场者都在场（不在场/待引见不行，卧病只在自己住处，撞别处园事不行），宝玉同一时辰只赶一场（过场、梦境除外），命名 flag 按顺序累积；同一场戏的两版（如 NEV-X-01/NEV-miaoyu-02、NEV-yuanyang-03/04）只演先到的一版，另一版见 `nevStandardExcluded()`。
- 调用者在 `stage` 里明确给了某人阶段、而不满足某 NEV 的 requires.stage 时，标准路线不显示那条。
- `aftermath`：如 NEV-xichun-03 触发次日起入画不在场。
- 卧病规则统一：卧病者在自己住处的事件照常触发（含作息园事，如晴雯第80天病补雀金裘），其他地点不触发；丫鬟跟随卧病的主子时在旁伺候，自己不算卧病。
- 新导出：`NEV_ALL`、`NEV_BY_ID`、`NEV_FILES`、`nevStandardRoute`、`nevStandardExcluded`、`nevAt`、`nevDays`、`nevCastOk`、`nevStatusOk`、`nevStageOk`、`nevFlagsOk`、`nevAssumedStage`。
- check.js 加 ⑦ NEV 事件层校验；selftest.js 加 3 例 NEV 自测（临时目录里连同 剧本/ 一起复制）。全部自测约 9 分钟，分段跑：`node selftest.js 1-6` 等。
- 浏览器单文件：`node work/build_zuoxi_bundle.mjs` 重打包 `/workspace/work/zuoxi_bundle.js`，`node work/verify_zuoxi_bundle.cjs` 验证。

## 代演与元春告别界（2026-12-19 加，用户 2026-12-18 批准）

- `standin.js` 代演表：袭人第78–85天离园，原 GEV（SLEEP、SICK、GEV0101、GEV0108、GEV04121、GEV05021、GEV0706、GEV1001）里她的台词由麝月（`sheyue`，maids.js，常驻怡红院、单写全天作息）代说；GEV1301–1304 这几天跳过不演、flag 不动，第86天起自然触发。原文不动，纯运行时规则。
```js
standinFor('SLEEP', 80);   // → { who:'xiren', whoName:'袭人', by:'sheyue', byName:'麝月', rule, note }；不代演 → null
isDeferred('GEV1304', 85); // → { who:'xiren', resumeDay:86, rule, note }；不顺延 → null
whereIs('袭人', { day: 80, hour: 11 }).standin;   // { by, byName, scenes, deferred, resumeDay, days, rule }
whereIs('麝月', { day: 80, hour: 11 }).standinFor; // { who, whoName, scenes, days, rule }
snapshot({ day: 80, hour: 11 }).standin;          // 当天生效的代演规则数组（其余日子为空数组）
```
- 元春：在园直到告别戏 GEV1008。`GEV1008_STD = { day: 61, hour: 0 }`（标准路线最早时刻，取自模拟）。没明确给元春阶段 → 按此时刻起“已回去”；明确给了 0–22 阶段 → 告别戏还没演，仍在园；98/99 → 不在场。新条件 `fromDayHour`、`unlessStageIn`；阶段对象可带不可枚举 `_defaults` 标记表示“默认值”。
- check.js 加 ⑧ 代演表校验，⑦ 元春按 GEV1008 为界（NEV 元春仍限第60天前）；selftest 22 例。

## 补演、天仙宝境 98、抱病出场（2026-12-19 fix3）

- 补演：第78–85天被顺延的 GEV1301–1304，第86天起就寝醒来、原文晨起戏（GEV04121、GEV1301–1304、GEV1117）都没触发时，只要袭人 flag21 仍停在顺延时那一步就补演一次（不看 flag33），演完 EXIT。引擎用法：
```js
const log = [];                                   // 存档里要带上
// SLEEP 里遇到 CALL GEV130x 且 isDeferred(scene, day) 时：跳过，并
recordDeferral(log, 'GEV1304', day, flag(21));
// 醒来、原文晨起戏都没触发、本该普通叫起时：
const due = makeupDue(log, day, n => flag(n));    // → { scene:'GEV1304', entry, rule, note } 或 null
if (due) { runScene(due.scene); markMadeUp(due.entry, day); /* 然后 EXIT */ }
```
- 运行时规则：`extraAreaClosed(40, n => flag(n))` 在 flag19=98（秦钟分支 GEV1008 后、GEV2401 前）返回 `{ closed:true, msg, say, rule, note }`，引擎在 BEFOREMOVE 之后照原文把 areaNo 置 0。规则表 `RUNTIME_RULES`。
- SLEEP 里袭人的台词按“说出那一刻的 day”问 `standinFor('SLEEP', day)`：就寝前几句取就寝当天，醒来后的叫起取醒来那天。
- `whereIs` 结果可能多一个 `allowBlocked:true`（原游戏 GEV 让她此刻出场，即使卧病；目前只有黛玉第20天可卿冥诞），此时 `status` 仍为 `'sick'`。
- `snapshot().standin[]` 每条多 `makeup:{ fromDay, flag, steps }`；`whereIs('袭人',{day:78..85}).standin` 多 `makeupFromDay`。
- 元春阶段 0–1（回府后、与宝玉相见前）第31–60天午–申在天仙宝境，不算“被邀出去”。
- check.js ⑧b 校验补演与运行时规则；selftest 26 例。

## 条件代演（琥珀）、尤二姐放回西厢（2026-12-19 fix4）

- 条件代演：`STANDIN_RULES` 新增 `yuanyang-hupo-gone`，带 `when: { stageOf:'yuanyang', in:[90], flag:13 }`——鸳鸯失踪（flag13=90）后，GEV1002 里鸳鸯来请元春的 2 句由琥珀（`hupo`，maids.js，跟随贾母，in3D:false）代说，台词不动。引擎用法：
```js
standinFor('GEV1002', day, n => flag(n));            // flag13=90 → { who:'yuanyang', by:'hupo', byName:'琥珀', when, rule, note }；否则 null
standinFor('GEV1002', day);                          // 不给 flag 函数 → 条件代演不成立（null）；袭人那条无条件照旧
standinsFor(scene, day, n => flag(n));               // 新：返回全部命中（一场可能不止一人被代）
standinFor(scene, day, undefined, { who:'yuanyang', getStage: id => stage[id] });   // 按阶段问（查看器/模拟用）
whereIs('鸳鸯', { day, hour, stage:{ yuanyang:90 } }).standin;      // { by:'hupo', scenes:['GEV1002'], when, ... }
whereIs('琥珀', { day, hour, stage:{ yuanyang:90 } }).standinFor;   // { who:'yuanyang', scenes:['GEV1002'], when, ... }
snapshot({ day, hour, stage:{ yuanyang:90 } }).standin;             // 条件成立时才列出该规则（每条多 when）
```
- 已知残留：同场元春那句“好吧！鸳鸯我们走吧！”是元春的台词，原文不改就仍叫“鸳鸯”。
- 尤二姐：阶段 51–55（下落不明/关在酒窖）只在凤姐不在盗宝线时不在场；凤姐 flag01=15–19（GEV0125 宝玉把四宝交给凤姐后回到盗宝线）时按西厢作息（凤姐阶段17时午–申到怡红院，GEV01173）。
- `viewer_data.json` 新增 `standinRules`、`displayHints`（代演、抱病出场、新人物麝月/琥珀怎么显示），roster 45 人。
- check.js ⑧ 支持条件代演（条件值须是原文写入的阶段值、条件不满足/没给时不代演、代演者在场）；selftest 28 例。
