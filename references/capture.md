# 页面状态与操作证据

仅在用户要求真实录屏、截图模式或验证当前产品行为时使用本参考。骨架屏重绘优先使用已有描述、素材与组件，不以登录或实站操作作为默认前置步骤。

优先用已连接的浏览器工具，遵守其文档；缺少能力再换可用方式，不依赖某台机器的调试端口、浏览器路径或登录信息。

## 浏览器采集

1. 固定 viewport，记录 CSS 宽高、DPR 与截图像素尺寸；改变 viewport 或页面缩放后重新采集。
2. 根据当前 DOM / 无障碍树或视觉定位控件，记录可见 label 和矩形。操作后重新定位，不复用过期节点标识。
3. 保存操作前后 viewport 截图，等结果条件成立后再采集。滚动后是新状态，重测坐标。通常不要把整个长页面截图当成一个场景。
4. 只记录必要状态，不导出 cookies、token 或无关账户信息。隐私内容在作为视频素材前处理。

工具允许脚本读 DOM 时，可读 `getBoundingClientRect()`、`innerWidth/innerHeight`、`devicePixelRatio` 和 `scrollX/scrollY`。工具禁止该能力时，用其支持的方式，不绕过限制。

## 统一坐标

cursor、clicks、camera 都使用 **scene 坐标**，不是视频像素或文档坐标。

- viewport 定位：`sceneX = clientX × scene.width / viewport.width`，Y 同理。
- 截图定位：`sceneX = pixelX × scene.width / imagePixelWidth`，Y 同理。
- 裁剪图先减裁剪原点，再缩放。DPR 只影响 CSS 像素到截图像素的映射，不要重复相乘。
- 截图比例必须与 scene 一致，不拉伸不同宽高比的图；统一尺寸或拆场景。
- camera 中心同样是 scene 坐标，zoom=1 为完整页面适配内容区。镜头同时变换场景和鼠标，字幕位于镜头之外。

## 录屏参考

```bash
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of json /absolute/input.mov
ffmpeg -i /absolute/input.mov -vf 'fps=2,scale=640:-1,tile=4x3' -frames:v 1 /absolute/contact-sheet.png
```

若动作短于采样间隔，围绕动作加密抽帧。分别记录鼠标到位、点击、结果和镜头稳定时刻，不把稀疏抽帧当成完整动作证据。

## evidence.json 例子

```json
{
  "source": {"type": "url", "url": "https://example.com/settings", "status": "observed"},
  "viewport": {"width": 1280, "height": 720, "dpr": 1},
  "steps": [{
    "action": "Click Select all",
    "target": {"x": 562, "y": 196, "width": 26, "height": 26},
    "before": "public/captures/before.png",
    "after": "public/captures/after.png",
    "result": "All visible checkboxes are checked", "verified": true
  }],
  "unverified": []
}
```

截图 / 录屏输入对应 source.type 为 `screenshots` / `recording`，记录本地素材路径；素材重现不能写成亲自操作真实网站。合成示例使用 `synthetic`。
