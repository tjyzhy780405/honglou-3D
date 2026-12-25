# story/ —— 剧情数据

- `作息/`：45 人 90 天作息，入口 `index.js` 的 `whereIs()`；校验 `node check.js`。
- `剧本/`：NEV 补写事件、结局判定 `ending_rule.js`、对白 `对白/`；校验 `node check_all.js`，模拟 `node simulate.js`。
- `data/`：校验用的游戏数据（原游戏脚本文本、事件表、旧 3D 布局参考）。
- `tools/`：打包 `build_zuoxi_bundle.mjs`（→ `zuoxi_bundle.js`）与各类统计/生成脚本。
- `zuoxi_bundle.js`：浏览器单文件打包，挂到 `window.Zuoxi`。
- `红楼梦_事件时间表.xlsx`、`作息样板_黛玉.js`：早期时间表与作息样板（保留原样）。

各目录原有文档中的 `/workspace/work/...` 是旧工作区路径：`zuoxi_bundle.js` 现在在 `story/`，原游戏数据在 `story/data/`。详见 `docs/DEVELOPMENT.md` 第 3 节。
