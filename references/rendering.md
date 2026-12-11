# Remotion 工程

模板有「截图序列」和「React 自定义页面」两种场景，复用同一 `demo.json` 的鼠标、点击、字幕和镜头。需要 Node.js 22+，首次运行安装公开 npm 依赖和可供 Remotion 使用的 Chromium。

## 命令

```bash
python3 <skill-dir>/scripts/create_project.py /absolute/output/project
cd /absolute/output/project
npm ci
npm run check
npm run still -- --frame=180
npm run render
npm run verify
npm run studio
```

still 输出 `out/poster.png`，render 输出 `out/demo.mp4`，verify 输出 `out/video-validation.json`。另一个时间线文件：`node scripts/run.mjs render --props=/absolute/other.json`；自定义输出：`--output=/absolute/video.mp4`；只有需要排查浏览器兼容性时再显式指定 `--browser-executable=/absolute/browser`。脚本通过参数传值，不把素材路径拼成 shell 代码。

初始 7 秒例子点击全选框，让三个控件同步更新；这是无外部服务的合成示例，用于验证引擎，实际任务应替换页面与时间线。

## demo.json

| 字段 | 约定 |
| --- | --- |
| width / height / fps / duration | 输出像素、帧率、秒数；MP4 宽高为偶数 |
| scene.width / height | 页面坐标空间；截图比例与此一致 |
| stage.x / y / width / height | 内容区在视频中的矩形，不含字幕 |
| mode | custom 或 screenshots |
| camera[] | `{at, cx, cy, zoom}`，关键帧之间平滑插值 |
| cursor[] | `{at, x, y, visible?, curve?}`，位置为鼠标尖端；可设置曲线移动与可见性淡入淡出 |
| clicks[] | `{at, x, y, effect?}`，轻微鼠标按压；effect 可为 confetti 或 none |
| states[] | `{at, value}`，自定义页面状态，如 `{selected:true}` |
| screens[] | `{at, src}`，public 下的相对素材路径 |
| captions[] | `{from, to, text}`，同一时刻只显示一条 |
| appearance | 背景、强调色、鼠标大小、字幕字号与字体 |

时间均为秒；关键帧严格递增。camera、cursor 和当前模式的状态序列从 0 秒开始。相同位置、不同时间的关键帧表示停留。可增加多个操作。

示例在 3.2 秒点击并更新状态，结果停留后拉远。复杂操作用多个状态或片段，禁止提前展示结果。

## 彩带规则

单次点击默认触发一次彩带；设置 `effect: "none"` 可关闭。多次点击只有显式标记 `effect: "confetti"` 的关键 CTA 触发彩带，其他点击无涟漪和庆祝特效。通常只标记这段演示的目标操作，而非中间导航。

```json
"clicks": [
  {"at": 2, "x": 483, "y": 321},
  {"at": 3.6, "x": 566, "y": 433},
  {"at": 5.2, "x": 647, "y": 321},
  {"at": 7, "x": 661, "y": 366, "effect": "confetti"}
]
```

`Confetti.tsx` 用固定粒子编号和点击时间计算短促彩带，不依赖随机运行状态或计时器。发射点取点击时的镜头变换；粒子在内容区像素空间运动，避免镜头缩放导致重复变换和漂移。

## 自定义场景

`src/CustomScene.tsx` 接收 time、state、demo。默认例子的选框读取 state.selected。替换全部示例内容，避免把权限文案带入无关页面。

按用户描述、截图、录屏或已有代码建立操作所需的关键组件；保留关键文字与状态，其余用灰条和占位块。品牌素材用用户提供或可靠的现有资产，不画一个相似 logo 当成真 logo。无需为简化重绘复跑网站操作。

动画由 `useCurrentFrame()` / fps 推导。纯状态直接读取 state；不运行业务请求、计时器或 effect，不从渲染过程读取实时网页或修改真实产品源码。

截图使用 Remotion `Img` / `staticFile`，按 screens 切换。连续输入、展开、滚动需补中间帧或按帧重绘；两张截图不能恢复任意连续交互。

## 验收

检查全貌、点击前、关键 CTA 彩带、结果、最终帧；点击时镜头稳定，尖端命中，结果跟随。单次点击只放一次彩带；多次点击只在指定 CTA 放彩带。鼠标只随场景移动一次，尺寸保持稳定。字幕留独立区域；开头结尾无黑帧，结果有阅读时间。

用 ffmpeg 从最终 MP4 抽关键帧并 view_image，ffprobe 核对编码与时长。默认无音频；如需音频使用用户提供或获准素材。

官方 API：[render](https://www.remotion.dev/docs/cli/render)、[still](https://www.remotion.dev/docs/cli/still)、[calculateMetadata](https://www.remotion.dev/docs/calculate-metadata)。升级全部 Remotion 包时保持版本一致，重新验证真实渲染。

## 稳定渲染

默认使用锁定版本配套的 headless Chrome，不自动改用系统 Chrome。render / still 使用 `--gl=swangle`；render 默认 `--concurrency=1` 和 `--image-format=png`。显式传入这些参数可以覆盖默认值。

`pointer.mjs` 用五次平滑插值、移动中段的轻微弧线和帧驱动可见性，避免突然出现或消失。需要节奏停顿时，添加坐标相同而时间不同的关键帧。

`npm run verify` 依赖 FFmpeg / FFprobe，不需要额外 Python 包。它完整解码视频，检查帧数、画幅和帧率，筛出孤立的亮度跳变供人工查看。硬切、全屏转场也可能触发候选；没有候选不代表所有视觉问题都被排除。
