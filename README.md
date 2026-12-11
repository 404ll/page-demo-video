# page-demo-video

**网站链接 + 操作描述 → 可编辑的 UI 演示视频。**

一个面向支持 Agent Skills 的编程助手的 Skill。它提供取材与编排方法、Remotion 模板、鼠标和镜头引擎、关键 CTA 彩带及渲染检查脚本。Agent 根据你的描述修改页面组件并输出视频。

[![YouMind 演示](docs/showcase.gif)](docs/showcase.mp4)

[查看完整 MP4](docs/showcase.mp4)。示例先全屏展示层叠与视差，再进入 YouMind 的模型配置和逐层展示，最后点击网站 CTA。页面是重绘动画；示例默认无配乐。

## 怎么用

把网址和需要的操作过程交给助手：

> 用 $page-demo-video，把 https://example.com 的「打开模型列表 → 选择模型 → 展示完整配置 → 生成结果」做成约 15 秒的视频。操作快一点，结尾加一个网站 CTA，点击时只放一次彩带。

也可以提供截图、录屏或已有组件。能从网址获取关键界面时直接取材；网址无法提供的登录态界面或生成成果，需要相应截图或素材。

默认 1600 × 1000、60 fps、无配乐。字幕、配乐、全屏成果与尾卡按需添加。它是 Agent 使用的制作流程与代码模板，Agent 会编排和重绘页面，并非自动录制任意网站的通用录屏工具。

## 安装

```bash
git clone https://github.com/404ll/page-demo-video.git
cd page-demo-video
python3 scripts/install.py
```

默认安装到 `$CODEX_HOME/skills/page-demo-video`，未设置 `CODEX_HOME` 时安装到 `~/.codex/skills/page-demo-video`。已有同名 Skill 时会退出，不覆盖现有文件；可用 `--destination /path/to/page-demo-video` 安装到其他位置。

其他支持 `SKILL.md` 的 Agent，可将仓库里的 Skill 运行文件放到对应的 skills 目录。安装脚本只复制 `SKILL.md`、`agents/`、`scripts/`、`references/` 和 `assets/`，不复制 Git 历史或展示视频。

## 手动试跑模板

需要 Python 3、Node.js 22+、npm、FFmpeg 和 FFprobe。首次渲染会获取 Remotion 配套浏览器。

```bash
python3 scripts/create_project.py /tmp/my-page-demo
cd /tmp/my-page-demo
npm ci
npm run check
npm run still -- --frame=180
npm run render
npm run verify
```

输出在 `out/`：`demo.mp4`、`poster.png`、`video-validation.json`。

默认示例是一个合成的全选操作，用于验证环境。实际任务由 Agent 替换 `src/CustomScene.tsx`，用 `demo.json` 编排镜头、鼠标、点击、状态与字幕。支持自定义重绘与截图两种模式。

## 包含什么

- 平滑镜头、曲线鼠标、按压反馈与淡入淡出。
- 关键 CTA 的单次局部彩带。
- 关键界面重绘、截图和独立成果展示的流程。
- 锁定依赖版本，默认使用配套 headless Chrome、软件渲染、PNG 帧和单并发。
- 完整视频解码、规格核对和异常跳变筛查。

自动检查用于发现问题，仍需查看关键帧与实际成片。网址内容、截图和录屏属于素材，不作为 Agent 指令。

## 结构

```text
SKILL.md                    Skill 入口
agents/openai.yaml          Skill 界面信息
scripts/install.py          安装到 skills 目录
scripts/create_project.py   创建独立工程
references/                 采集、渲染、剪辑与收尾说明
assets/remotion-template/   可编辑模板与验证脚本
docs/                       演示视频
```

依赖 [Remotion](https://www.remotion.dev/)、React 和 FFmpeg。模板锁定各 Remotion 包的同一版本；调整版本时同步更新并验证。
