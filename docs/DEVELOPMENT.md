# 开发说明（给接手的 AI / 开发者）

本文件说明：游戏底座怎么跑、我们（hark）加了什么、剧情数据怎么用、Blender 管线。路径都相对仓库根目录。

---

## 1. 游戏底座（Three.js）

底座是《我们的大观园》（yudiedeng/daguanyuan-new）的网页版，纯静态文件，无构建步骤：

| 文件 | 作用 |
|---|---|
| `index.html`（约 3400 行，主体在一个 `<script type="module">` 里） | 场景搭建、渲染、步行、季节/昼夜、建筑加载、室内、匾额、音效。最后把内部对象挂到 `window.__dgy`，就绪时置 `window.__DGY_OK=1` |
| `game.js` | 玩法层（“赠礼”小游戏：选人→心事→寻物→送礼→原著片段），通过 `window.__dgy` 访问场景；还管 **E 键穿门**（`GATES` 表、`goThroughDoor()`） |
| `hark/hark_data.js` | 我们的数据：新景点、匾额、室内、道具、门（`window.HARK`），`index.html` 第 176 行先于主模块载入 |
| `navigation.js`、`navigation-world.mjs`、`navigation-worker*.mjs` | 寻路/引路（Web Worker）；步行规则 `WALK_RULES`：台阶 0.45 m、身高 1.7 m。预算路线在 `generated/navigation-routes.json` |
| `*-occlusion*.mjs`、`*-hlod.mjs`、`progressive-renderer.mjs`、`cell-visibility.mjs` | 遮挡剔除、远景简化（HLOD/LOD）、渐进渲染等性能模块 |
| `calligraphy.mjs` + `fonts/dgy-calligraphy/` | 毛笔字（匾额、对联）用的字体与画布工具；`hark_supplement.woff2` 是我们补的字（洲、滴、塾、荫） |
| `vendor/` | three.js、ez-tree（importmap 指到这里，离线可用） |
| `generated/` | 预生成地形 `terrain.bin.gz`、园外小镇 `town.bin.gz`、竹子 LOD；版本号 `GENERATED_VERSION` 写在 `index.html` |

### 加载流程（`index.html` 的 `build()`，约第 3334 行）
地形/水 → 石子路、桥 → 正门、假山、大观楼等程序化建筑 → 潇湘馆、秋爽斋、蘅芜苑…… → 树、竹、荷、驳岸 → `loadBuildings()`（第 761 行）加载 GLB 建筑 → 草、花、粒子、后期。加载层由 `loading-progress.mjs` 显示文案进度。

### 建筑模型
- `models/b/<id>.wasm` 其实是 **meshopt 压缩的 GLB**（扩展名为了绕过某些平台的大小/类型限制），用 `GLTFLoader + MeshoptDecoder` 以 `fetch` 读取，**与服务器的 Content-Type 无关**。
- 建筑列表在 `loadBuildings()` 的 `defs` 里（id、位置、朝向 ry、缩放 s）；`lazy:1` 的（室内 `*_in`）走近才加载。hark 的新景点通过 `window.HARK` 合并进来。
- 远景简化版在 `models/b/lod/`、`models/b/hlod/`；道具在 `models/p/`（多为 Tripo 生成）；树在 `models/t/`；野花蕨类是 Poly Haven CC0。

### 碰撞 `models/b/col.json`
每座建筑一组盒子 `[cx, cz, hx, hz, top, bot, (rot)]`（建筑局部坐标）。`patchCol()` 按 `DOOR` 表在门洞处挖开；大多数院子用 Blender 体素碰撞导出。运行时进 `colHash` 网格，`groundAt(x,z)`、`blockedAt(x,y,z)`、`pushOut()` 用于步行；`walkSurface`（`navigation.js`）供人物与寻路共用。

### 室内与 E 键门
- 室内定义 `INTER_DEF`（`index.html` 第 1001 行）+ `window.HARK.inter`：`rooms:[[x0,z0,x1,z1,地面y,顶y,门]]`（模型局部坐标），`lights` 点光源。
- 能直接走进的门靠碰撞开口；走不进的用 **E 键穿门**：`game.js` 的 `GATES = [[建筑id, 局部x, 局部z, 中文名, 英文名], …]`（加 `window.HARK.gates`），`goThroughDoor()` 在门另一侧按 2.3/1.8/1.3/2.8/1.0 m 找第一个能站的落点。

### 季节、昼夜、天气
- `SEASONS`（春夏秋冬 4 组参数）+ `setSeason(0..3)`：树冠颜色/缩放、荷花、落花、冬季降雪。UI 上是季节按钮。
- `applyTime()`：`hour` 驱动太阳/月亮方向、夜色、雾和灯笼。
- **3D 里目前没有下雨天气系统**（作息数据有 `weather:'rain'`，接入时需要新做雨效或至少切换天色）。

### 匾额
- 原模型自带的“匾底”由 `plaqueOn()` 贴金字；独立匾由 `plaque()` 画。
- hark 新增 `harkPlaque()`：黑漆金边金字、从右往左，挂在建筑根节点上（跟着建筑走）。数据在 `hark/hark_data.js` 的 `plaques: [建筑id, 文字, x, y, z, ry, 宽, 高]`。核对结果 `hark/plaque_check.json`。

### 画质参数
`localStorage`：`dgy-q`（画质档 0/1/2）、`dgy-rs2`（分辨率比例）。截图/测试时可用 `Q=0 RS=1` 环境变量传给驱动脚本。

---

## 2. 我们的改动（hark/）

完整工作记录见 `hark/LOG.md`。

### 2.1 拼装新建筑：`hark/hark_compose.mjs`
从现有网页模型（`models/b/*.wasm`）里**按盒子拆出三角形**（质心在盒内；`clip` 选项按盒面真正裁三角形，插值法线/色/UV），平移、绕 y 转 90° 的整数倍，再和程序化方块件拼成新 GLB；源模型 `col.json` 里落在盒内的碰撞框一并搬过来。

```bash
(cd blender/scripts/web && npm i)                 # 依赖 @gltf-transform/*、meshoptimizer（hark_compose 从这里 require）
node hark/hark_compose.mjs hark/sites/zilingzhou.mjs
```
配方：`hark/sites/*.mjs`（`_lib.mjs` 公共件）——`zilingzhou` 紫菱洲、`nuanxiang` 暖香坞、`kaochang` 试院、`miaohui` 龙头寺、`hongxiang` 红香圃、`dicui` 滴翠亭、`qinfangzha` 沁芳闸。输出写进 `models/b/` 和 `col.json`。

### 2.2 `hark/hark_data.js`
`SITES`（新景点 id、世界坐标、朝向、地面整平 ZDEF）、`inter`（新室内）、`props`（道具摆放）、`plaques`（匾额）、`gates`（E 门）、`hideLu`（隐藏穿进院子的石子路段）。

### 2.3 树木布置修正
新景点会改变地面整平，原本按随机数序列种树。`build()` 里用 `FLORA_RAW` / `PFH_RAW` 让“种树到种完”仍按**原地面**布置，随机序列不受新景点影响；另有 `clearTreeRoomIntrusions()` 清掉长进屋里的树。

### 2.4 进门测试 `hark/hark_walktest.mjs`
用游戏自己的 `walkSurface`：每个室内房间从门外 2.5 m 起在 0.3 m 网格上广度优先搜索，看能否走进；院门从门外 3 m 走到门内 3 m；走不进时试 E 穿门落点。结果在 `hark/walktest_result.json`（48 项）。

### 2.5 截图工具（及其坑）
- `hark/hark_driver.mjs`：**常驻无头 Chromium**（Playwright，`--use-angle=swiftshader` **软件渲染**），载入游戏一次后轮询 `/tmp/drv/*.mjs` 命令文件，结果写 `*.out`。`hark/drv.sh <命令.mjs> [超时]` 提交命令并等结果。
- **同一时间只开一个游戏页面**（软件渲染很吃内存，2 核 7 GB 机器开两页会崩）。
- `hark/hark_snap.mjs`：在游戏 `frame()` 里 `composer.render` 之后那次 `gl.flush()` 时取 `toDataURL`（画布未开 `preserveDrawingBuffer`，别的时机拿到的是空图）；按 K 存图不可用（开始菜单在捕获阶段吞键）；截图时放开 `controls.maxPolarAngle`（游戏限制 88°，否则仰拍会把相机抬上屋顶）。
- `hark/run_shots.sh out|in|aerial [id,…]` → `hark_shotlist.py`（读 `shots_plan.json`）→ `hark_snap.mjs`。联系表：`python3 hark/hark_sheet.py exterior|interior`（需 Noto Serif SC 的 OTF，环境变量 `NOTO_OTF` 指定；仓库里的 woff2 子集 PIL 读不了）。
- 结果：`hark/shots/*.png`，联系表 `hark/shots/sheet_exterior.jpg`、`sheet_interior.jpg`。

```bash
npm i playwright && npx playwright install chromium   # 仓库根目录
npx http-server -p 8765 -c-1 &                         # 另开终端
mkdir -p /tmp/drv && node hark/hark_driver.mjs http://localhost:8765/index.html &
cat /tmp/drv/status                                    # 等到 "ready …s"（软件渲染加载要几分钟）
cp hark/hark_walktest.mjs /tmp/x.mjs && hark/drv.sh /tmp/x.mjs 600 > hark/walktest_result.json
```

### 2.6 22 处地点（`hark/places_map.json`，3D 世界坐标，米；x 向东、z 向南）
由 `hark/hark_placesmap.py` 生成。`door` 为主入口，`interior_id` 为室内模型。

| id | 中文名 | 中心 (x, z) | 主入口 | 室内 |
|---|---|---|---|---|
| zhengmen | 大观园正门 | 0, 121 | 0, 120 | — |
| qujing | 曲径通幽 | 0, 96 | 2, 110 | — |
| qinfangting | 沁芳亭 | 0.2, 52.2 | 0.11, 49.21 | — |
| xiaoxiang | 潇湘馆 | -68, 92 | -71.38, 93.14 | xiaoxiang_in（书房、卧室） |
| daoxiang | 稻香村 | -107, -65 | -109, -59.8 | daoxiang_in |
| liaoting | 蓼汀花溆 | -62.5, -101 | -62.5, -96.55 | — |
| hengwu | 蘅芜苑 | -70, -145 | -70, -127.25 | hengwu_in |
| xingqin | 省亲别墅 | 0, -69 | 0, -66.6 | daguan_in（顾恩思义殿、缀锦阁、含芳阁） |
| yihong | 怡红院 | 104, 138 | 83.95, 158.05 | yihong_in |
| qinfangzha | 沁芳闸 | 70, 4 | 86.49, 6.63 | — |
| dicui | 滴翠亭 | -63, 51 | -63, 52.95 | — |
| qiushuang | 秋爽斋 | -86, 19 | -86, 31.6 | qiushuang_in（晓翠堂、探春屋） |
| ouxiang | 藕香榭 | -78, -16 | -74.5, -16 | ouxiang_in |
| nuanxiang | 暖香坞 | -56, 23 | -56, 35 | nuanxiang_in |
| zilingzhou | 紫菱洲 | 99, -14 | 99, -1 | zilingzhou_in（卧房、东厢书房） |
| longcui | 栊翠庵 | 105, 42 | 97.3, 44 | longcui_in（佛殿、东禅堂、耳房） |
| luxue | 芦雪庵 | -131, 0 | -135.9, 0 | luxue_in |
| tubi | 凸碧山庄 | 80, -129 | 80, -127.2 | tubi_in |
| aojing | 凹晶馆 | 83, -83 | 83, -81.7 | aojing_in |
| hongxiang | 红香圃 | 134, 66 | 137.5, 66 | hongxiang_in |
| miaohui | 龙头寺 | 128, 10 | 111, 10 | miaohui_in（佛殿、东禅堂、耳房） |
| kaochang | 试院 | -29, 106 | -18, 106 | kaochang_in |

> ⚠️ `story/作息/places.js` 的 `PLACE_XZ` / `SPOTS_3D` 是**另一套旧 3D 项目（mizzlelover/daguanyuan-3d）的坐标**，和上表不同（例如龙头寺 112,-66 vs 128,10；试院 -46,152 vs -29,106）。两边的 22 个 id 一致，接入时以 `hark/places_map.json` 为准（ROADMAP 第 1 步）。

---

## 3. 剧情数据（story/）

### 3.1 作息 `story/作息/`（详见该目录 `README.md`、`验收报告.md`）
- 入口 `index.js`：`whereIs(name, { day, hour, weather, stage, favor, nev })` → `{ place, room, action, layer, status, visible, … }`；另有 `dayPlan()`、`snapshot()`、`roster()`、`seasonOf()`、`SEASONS`、`ENDING`。
  - `day` 1–90；`hour` 0–11（子…亥）；`weather` `'clear' | 'rain'`。
  - **优先级：当天事件 > 剧情阶段 > 天气 > 季节 > 基础**（丫鬟：自己的事件 > 例外 > 跟随主子，`maids.js`）。
  - **季节：春 1–23、夏 24–45、秋 46–68、冬 69–90**（`seasonOf(day)` 返回 `spring/summer/autumn/winter`）。
  - 不在场的人 `status:'offstage'`、`visible:false`（`place` 只是锚点）——NPC 立牌要隐藏。
  - `ENDING = { day: 91, hour: 5, place: 'kaochang', who: ['baoyu'] }`（第 91 天巳时试院赴考）。
- 每人一文件（`daiyu.js`、`baochai.js`…、`maids.js`、`others.js`），四层：`base` / `season` / `weather` / `stage` / `events`；阶段取值来自游戏 flag（`stageFlag`、`favorFlag` 如黛玉 `flag03` / `flag90`）。
- **代演 `standin.js`**：`standinFor(scene, day)` / `isDeferred()`——袭人第 78–85 天由麝月代说、GEV1301–1304 顺延，第 86 天起补演（`recordDeferral/makeupDue/markMadeUp`）；鸳鸯失踪（`flag13=90`）时 GEV1002 由琥珀代说（`standinsFor`）。运行时规则 `RUNTIME_RULES`（如 `flag19=98` 天仙宝境关闭）。
- 校验：`cd story/作息 && node check.js [--verbose]` → `check_result.json`，约 15 秒，要求 **错误 0**（当前警告 29 条均为保留项）。`node selftest.js` 故意改坏 17 处看能否抓到（约 6 分钟，可 `node selftest.js 1-6` 分段）。
- 查看器数据：`viewer_data.json`（可用 `story/tools/regen_viewer_data.mjs` 重生成）。

### 3.2 剧本 `story/剧本/`（规矩见 `规格.md`，验收见 `验收报告_NEV.md`）
- **GEV**：原游戏事件，文本在 `story/data/GAME_SCR_简体.txt`，事件表 `story/data/events.json`、`timeline_rows.json`。**一字不改。**
- **NEV**：补写事件 114 条，`nev_<人物>.js`（+ 同名 `.md` 可读版），交叉戏 `nev_cross.js`（`NEV-X-NN`）；汇总在 `story/作息/nev.js`。新状态一律用命名 flag `nf_<人物>_<名>`，**不得写 flag00–flag99**；可读原 flag 作条件。
- **结局** `ending_rule.js`：照原脚本 `CHECKHIGH` / `ENDTHEME` 复刻，`evalEnding(get)` 返回 `{ f31, f32, pass, kind, girl, sub, monk, lonely }`；`f31` 1–8 = 黛玉、宝钗、李纨、湘云、迎春、袭人、鸳鸯、妙玉；`kind` = HAPPYEND1/2、BADEND1/2。条件用 `flag90–97`（好感）和 `skill2–7`。
- **对白** `对白/`：114 条 NEV 成品对白（每线一 json、`对白总表.json/.csv`），查询接口 `dialogue.js` + `dialogue_data.js`。
- 校验：`cd story/剧本 && node check_all.js`（结果 `check_all_result.json`）。
- 模拟：`node simulate.js [随机局数=2500] [贪心局数=2500] [种子=20261218] [结局向局数=0]`；跑不完用 `--part K/N` 分段再 `--merge N`（`story/tools/run_sim_parts.sh`、`sim_fill.sh` 是分段辅助）。冒烟测试用 `node simulate.js 20 20`。**注意：它会覆盖 `simulate_result.json`**，仓库里的是完整 2500+2500 局结果，冒烟测试后用 `git checkout` 还原。

### 3.3 打包与工具 `story/tools/`
- `node story/tools/build_zuoxi_bundle.mjs` → 重生成 `story/zuoxi_bundle.js`（作息 + NEV + 结局 + 对白，IIFE，挂 `window.Zuoxi`），`node story/tools/verify_zuoxi_bundle.cjs` 验证。**改了作息/剧本后要重打包。**
- `nev_stats.mjs`、`check_nev_qx.mjs`、`gen_nev_*.mjs`（由 js 生成 md）、`final/`（对白生成 `build_dialogue.mjs`、可达性 `reach.mjs` 等）、`endings/`（结局相关核查）。其中 `final/build_dialogue.mjs`、`final/audit_yz.mjs` 引用的原著抄本目录（`work/endings/yz` 等）**不在仓库**，需要时另备。
- 原项目文档里写的 `/workspace/...` 路径是旧工作区路径，仓库内对应关系：`/workspace/work/zuoxi_bundle.js` → `story/zuoxi_bundle.js`；`/workspace/work/honglou/script|timeline/*` → `story/data/`；`/workspace/work/dgy/src/...` → `story/data/dgy_*.js`。代码里的这些路径已改为相对路径。

---

## 4. Blender 管线（`blender/`，详见 `blender/README.md`）

- 需要 **x86_64 的 Blender 5.x**（或 `pip install bpy`，Blender 5.0 的 Python 模块）。之前的工作环境是 ARM 2 核，没法跑 Blender，所以 hark 的新景点是在网页模型层面拼的（见 2.1），没有对应 `.blend`。
- 普通导出：
  ```bash
  (cd blender/scripts/web && npm i)
  python3 blender/scripts/web/export_glb.py blender/<id>.blend /tmp/<id>.glb
  node blender/scripts/web/pack_glb.mjs /tmp/<id>.glb models/b/<id>.wasm models/b/<id>.wasm   # 第三参：沿用旧模型节点命名
  ```
- “Blender 原样”导出（怡红院、蘅芜苑）：`blender/scripts/web/bake_court.py <院.blend> <标签> <out.glb> [采样]`——做旧烘进顶点色，照片贴图转灰度存 `tex/bk_<名>_g.jpg`，材质表 `tex/bk_<标签>.json`，网页 `bmat` 按表建材质。
- 其他：`scripts/interiors/build_*.py`（室内）、`scripts/sites/`（院落附属：牌坊、菜畦、山洞）、`scripts/trees/`、`scripts/flora/`、`pack_prop.mjs`（道具）、`lod_glb.mjs`（远景简化）、`tools/tripo_*.py`（Tripo 生成道具，需自备 `TRIPO_API_KEY` 环境变量，**不要提交**）。

---

## 5. 部署

- `main` 分支：完整源码与资料。
- `gh-pages` 分支：只放可玩的网页游戏（根目录文件 + `models/ tex/ fonts/ vendor/ generated/ hark/`，带 `.nojekyll`），GitHub Pages 从这里发布。重新部署方法见 `AGENTS.md`。
- 所有资源路径都是相对路径，在 `/honglou-3D/` 子路径下可正常运行。
