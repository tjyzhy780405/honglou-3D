# AGENTS.md —— 给 AI 协作者的规矩

先读 `README.md`、`docs/DEVELOPMENT.md`、`docs/ROADMAP.md`。本文件与 `CLAUDE.md` 内容相同，改一个要同步另一个。

## 语言
- 文档、提交说明、代码注释用**中文**（简体）。

## 剧情数据（story/）
- **原游戏 GEV 的文本、对白、flag 一字不改**（`story/data/GAME_SCR_简体.txt`、`events.json` 只读）。新剧情只能新增 NEV（编号 `NEV-<人物id>-NN`，交叉戏 `NEV-X-NN`）。
- 新状态变量一律用命名 flag `nf_<人物id>_<名>`，**不得写 flag00–flag99**；读原 flag 当条件可以。规矩全文见 `story/剧本/规格.md`。
- 改了 `story/作息/` 或 `story/剧本/` 之后**必须跑**：
  ```bash
  cd story/作息 && node check.js            # 必须“错误：0”
  cd ../剧本 && node check_all.js
  node simulate.js 200 200                   # 冒烟；大改后跑完整默认参数（或 --part 分段）
  git checkout simulate_result.json          # 只是冒烟测试时，还原仓库里的完整结果
  cd ../.. && node story/tools/build_zuoxi_bundle.mjs && node story/tools/verify_zuoxi_bundle.cjs
  ```
- 作息优先级（事件 > 阶段 > 天气 > 季节 > 基础）与季节天数（春1–23 夏24–45 秋46–68 冬69–90）不要随意改；要改先在文档里写明理由。

## 3D 场景
- 改了建筑、碰撞、门、室内（`models/b/`、`col.json`、`hark/hark_data.js`、`hark/sites/*.mjs`、`index.html` 的 `INTER_DEF`/`DOOR`、`game.js` 的 `GATES`）之后**跑进门测试**，对比 `hark/walktest_result.json`，不能有原来能进、改后进不去的：
  ```bash
  npx http-server -p 8765 -c-1 &
  mkdir -p /tmp/drv && node hark/hark_driver.mjs http://localhost:8765/index.html &
  # 等 /tmp/drv/status 变成 ready
  cp hark/hark_walktest.mjs /tmp/x.mjs && hark/drv.sh /tmp/x.mjs 600
  ```
- 截图/测试**同一时间只开一个游戏页面**（软件渲染，内存吃紧）。
- **保留所有匾额**（`hark/hark_data.js` 的 `plaques` 与模型自带匾），不要删；新景点要配匾。
- 资源路径一律用**相对路径**（Pages 在 `/honglou-3D/` 子路径下运行）。
- 不要改 `models/b/*.wasm` 的扩展名（它们是 meshopt GLB，故意用 .wasm）。
- 更新 `hark/LOG.md` 记录每轮做了什么。

## 安全
- **永远不要提交密钥**：API key、token、密码、cookie、`.env`、`kaggle.json`、网盘/云平台配置（Tripo、autodl、Agnes、Gitee、百度网盘等）。用环境变量，`.env` 已在 `.gitignore`。提交前自查：
  ```bash
  git diff --cached | grep -nEi "ghp_|github_pat_|sk-[A-Za-z0-9]{20}|hf_[A-Za-z0-9]{20}|AKIA|tsk_|bearer [A-Za-z0-9]|password *[:=]"
  ```
- GitHub 单文件上限 100 MB；视频超过 95 MB 先用 ffmpeg 压缩，不要提交。

## 部署（GitHub Pages）
Pages 从 **`gh-pages` 分支**根目录发布（只放游戏运行所需文件，不放 `blender/ media/ story/ references/ docs/`）。`main` 上改了游戏后重新部署：

```bash
git clone --branch gh-pages --depth 1 https://github.com/tjyzhy780405/honglou-3D.git /tmp/pages
# 把 main 里的游戏文件同步过去（根目录 *.html *.js *.mjs + models tex fonts vendor generated hark）
cd /path/to/honglou-3D   # main 工作区
for f in index.html *.js *.mjs; do cp "$f" /tmp/pages/; done
for d in models tex fonts vendor generated hark; do rm -rf "/tmp/pages/$d"; cp -r "$d" /tmp/pages/; done
rm -rf /tmp/pages/hark/shots          # 截图不必上 Pages
touch /tmp/pages/.nojekyll
cd /tmp/pages && git add -A && git commit -m "部署：<说明>" && git push origin gh-pages
```
推送后 1–3 分钟生效，检查 https://tjyzhy780405.github.io/honglou-3D/ 能加载。整个站点须小于 1 GB。

## 提交风格
- 一次提交做一件事，说明用中文，前缀标明范围：`3D: …`、`hark: …`、`作息: …`、`剧本: …`、`文档: …`、`部署: …`、`媒体: …`。
- 大文件（模型、视频、.blend）和代码分开提交。
