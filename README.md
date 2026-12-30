# Signal · AI Monthly Intelligence Briefing

[正式站](https://signal-ai-brief-2612.vercel.app/) · [研究记录](docs/research.md) · [新闻数据](data/news.json) · [设计系统](docs/design-system.md) · [测试与部署](docs/qa.md)

简体中文月报，2026-11-24 至 2026-12-23，北京时间。Signal 是本项目自定刊名。HTML、CSS 和原生 JavaScript，无构建依赖、无定时更新。目录可直达 12 章。点击新闻展开，演示模式用左右键翻页、Esc 退出。手机长页可纵向滚动。

## 本地运行

从解压目录执行以下命令，然后打开 [本地站点](http://127.0.0.1:8197/)。页面用 fetch 读取 JSON，双击 HTML 会受浏览器本地文件限制。

```sh
python3 -m http.server 8197 --bind 127.0.0.1
```

## 实际工具

- last30days 4.10.0 完成本地诊断、英文查询计划、公开社区检索和缓存摘要导出。社区相关性不足，另用网页检索、官方 RSS、公告与论文交叉核对。详见 [底稿](docs/research.md)。
- slides 读取 create、布局、策略、文案与 HTML 模板，采用管理层回顾叙事、双栏和时间线，输出 [分镜](docs/storyboard.md)。按项目要求用原生图表，避免额外前端依赖。
- ui-ux-pro-max 执行 technology news editorial dark 的设计系统搜索与持久化，并查询深色、图表、焦点和响应式。保留 [生成母版](design-system/signal-ai/MASTER.md) 和 [深色页面覆盖](design-system/signal-ai/pages/report.md)。中文网站以覆盖文件为准。
- vercel:deployments-cicd 与 vercel:verification 配合 Vercel MCP 完成独立项目、构建、线上检查。未依赖本地全局 Vercel CLI。

## 换期维护

1. 按本地日期确定 30 个日历日，核对事件与刊发时间、原始材料和独立报道。更新 docs/research.md 及本期证据。不要公开原始检索缓存。
2. 编辑 data/news.json 的 edition、start、end、updated、theme 及 categories。时间按 Asia/Shanghai 填写。sources 以键引用 HTTPS 原文，动态页可将 published 设为 null。events 使用稳定的英文短 ID，refs 只填存在的来源键。points 按 weights 属性顺序给出 5 项 0–10 分，score 填加权总和除以 10 后四舍五入的整数。
3. 同步替换 summary、四个 features、trends 和 watch 的文字和关联 ID。复核自定义图表的标签、数值、单位、上限与来源。统计栏、类别图、排名、事件时间线和演示页数均从数据生成。若调整章节数量，同时修改 js/app.js 的 chapters、topLinks、buildSlides 和测试期望。
4. 在另一终端执行以下检查。Node 及 Chrome 仅供开发测试。测试依赖安装于临时目录。脚本默认使用本机 Google Chrome。
```sh
node scripts/check.cjs
QA_DIR=$(mktemp -d)
npm install --prefix "$QA_DIR" --ignore-scripts playwright-core@1.66.1 axe-core@4.14.1
NODE_PATH="$QA_DIR/node_modules" node scripts/qa.cjs
```
5. Vercel 使用现有独立项目，框架选 Other，无构建命令。仅发布 index.html、assets/、css/、data/news.json、js/。先预览，检查日志及内容后再发布。可用 `NODE_PATH="$QA_DIR/node_modules" node scripts/qa.cjs https://signal-ai-brief-2612.vercel.app/` 复测生产。不要上传 .env、.vercel、证据库或整个工作目录。

## 封面

静态插画由 scripts/globe.cjs 绘制，地形源自 [world-atlas / Natural Earth](https://github.com/topojson/world-atlas)，[许可](docs/world-atlas-LICENSE.txt)。光点和弧线只用于装饰。日常换期不必重新生成。如需重绘，在上述 QA_DIR 加装 world-atlas@2.0.2 与 topojson-client@3.1.0，然后用同一 NODE_PATH 运行 `node scripts/globe.cjs`，会更新 assets/globe.webp。
