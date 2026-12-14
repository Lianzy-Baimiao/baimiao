# [白描 · 桌面应用](https://baimiao-46q.pages.dev/)

LiteView、FluentCal、LiteTray、AirPlay3 和 WowAltBoard 的中文介绍站。项目图标与界面预览取自各项目公开仓库，软件包由各自的 GitHub Releases 或 Microsoft Store 提供。

## 发布与维护

Cloudflare Pages 连接本仓库的 `main` 分支，框架选择 None，构建命令填写 `node build.mjs`，输出目录填写 `dist`，根目录留空。无需环境变量。

修改 `projects.json` 中的文案或替换 `assets` 中的图片。推送到主分支后，Pages 会重新生成并发布页面。原软件仓库的提交不会触发本站构建，下载入口使用各项目的稳定链接。

本地运行 `node build.mjs` 后打开 `dist/index.html` 即可预览。构建仅用 Node.js 内置模块。

维护者 · lianzy
