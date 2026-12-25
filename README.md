# 红楼梦 · 金陵十二钗 3D 复刻（honglou-3D）

把 1998 年 DOS 游戏《红楼梦之十二金钗》复刻成一座**可以走进去的 3D 大观园**：

- 玩家是**宝玉**，在园中度过 **90 天**，每天 **12 个时辰**（子…亥）。
- 园里 **45 位人物**按作息表活动（谁、哪天、哪个时辰、在哪、做什么），由 `story/作息/` 的 `whereIs()` 给出。
- 剧情由原游戏 **GEV 事件**（原文一字不改）加补写的 **NEV 事件**（114 条，`story/剧本/nev_*.js`）组成；沿用原游戏变量：`flag90–97` 为各女角好感，`skill1–7` 为宝玉七项属性。
- **第 91 天巳时，试院赴考** → 按原游戏 `CHECKHIGH` 结算 **8 个结局**：黛玉、宝钗、李纨、湘云、迎春、袭人、鸳鸯、妙玉（送别／出家）；另有中举无知己、落榜等分支（见 `story/剧本/ending_rule.js`）。
- 已做好的 **AI 真人风短剧**片段（`media/episodes/`）计划作为过场动画；人物用**定妆图立牌**（standee）在园中出场。

> 当前状态：3D 园林、22 处地点、室内、匾额可玩；作息与剧本数据完成并通过校验；**NPC 上场、对白/事件运行器、时钟存档、结局、过场播放尚未接进游戏**（见 [docs/ROADMAP.md](docs/ROADMAP.md)）。

## 在线试玩

https://tjyzhy780405.github.io/honglou-3D/ （GitHub Pages，`gh-pages` 分支；首次加载约 200 MB，需支持 WebGL2 的浏览器）

## 本地运行

```bash
git clone https://github.com/tjyzhy780405/honglou-3D.git
cd honglou-3D
npx http-server -p 8765 -c-1        # 必须用 http 服务，直接双击 index.html 不行
# 浏览器打开 http://localhost:8765/index.html
```

校验剧情数据（Node 18+）：

```bash
cd story/作息 && node check.js          # 作息校验，约 15 秒，应为“错误：0”
cd ../剧本 && node check_all.js         # NEV 全量校验
node simulate.js 200 200                 # 剧情模拟（完整跑默认 2500+2500 局，较慢，可分段，见文件头）
```

## 仓库结构

| 路径 | 内容 |
|---|---|
| `/`（`index.html`、`game.js`、`*.mjs`、`models/`、`tex/`、`fonts/`、`vendor/`、`generated/`） | Three.js 游戏本体，可直接从仓库根目录跑 |
| `hark/` | 我们加的工具与数据：新景点拼装 `hark_compose.mjs` + 配方 `sites/*.mjs`、匾额/室内数据 `hark_data.js`、22 处地点表 `places_map.json`、进门测试、截图工具、`LOG.md`、截图 `shots/` |
| `blender/` | 各院落 `.blend` 源文件与建模/导出脚本（见 `blender/README.md`） |
| `story/作息/` | 45 人 90 天作息（`index.js` 的 `whereIs()`），`check.js` 校验 |
| `story/剧本/` | NEV 补写事件、结局判定、`check_all.js`、`simulate.js`、`对白/` |
| `story/data/` | 校验用的游戏数据：原游戏脚本文本、事件表、3D 布局参考 |
| `story/tools/` | 作息/剧本的打包与统计脚本（`build_zuoxi_bundle.mjs` 等） |
| `story/zuoxi_bundle.js` | 浏览器单文件打包（挂到 `window.Zuoxi`） |
| `media/` | 短剧成片 mp4（+srt）、关键帧联系图、定妆对比图 |
| `references/`、`ref/` | 原作者收集的建筑/地图参考图 |
| `tools/` | 原游戏的模型处理、H5 打包脚本；`tools/original-workflows/` 是原仓库的 GitHub Actions（已停用） |
| `docs/` | [DEVELOPMENT.md](docs/DEVELOPMENT.md) 架构与开发说明、[ROADMAP.md](docs/ROADMAP.md) 进度与下一步 |
| `AGENTS.md` / `CLAUDE.md` | 给 AI 协作者的规矩（同一份内容） |

## 致谢与版权

- **游戏底座**：《我们的大观园》，作者 **邓雨蝶（yudiedeng）**，https://github.com/yudiedeng/daguanyuan-new 。原仓库**没有开源许可证**，本仓库的再发布版权问题由仓库所有者负责与原作者协商解决；在获得许可前请勿用于商业用途。
- **原作**：1998 DOS 游戏《红楼梦之十二金钗》（游戏脚本、事件文本版权归原权利人，`story/data/GAME_SCR_简体.txt` 等仅供研究复刻）；曹雪芹《红楼梦》（公有领域）。
- **字体**：Ma Shan Zheng、Noto Serif SC 等，SIL Open Font License（OFL）。
- **贴图与植物模型**：Poly Haven，CC0。部分道具由 Tripo AI 生成。
- `story/data/dgy_layout.js`、`dgy_people.js` 来自 mizzlelover/daguanyuan-3d（MIT，见 `story/data/dgy_LICENSE.txt`），只作校验参考。
- 短剧视频为 AI 生成（图生视频），部分角色音色参考了 87 版电视剧，**仅供个人学习，公开传播前需处理音色与 AI 标识**。
