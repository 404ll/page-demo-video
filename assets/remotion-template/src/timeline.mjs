export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const ease = (value) => {
  const p = clamp(value, 0, 1);
  return p * p * p * (p * (p * 6 - 15) + 10);
};
export const ramp = (time, start, duration) => ease((time - start) / duration);

// 单次点击默认庆祝；多次点击仅庆祝显式标记的关键动作。
export const celebrationClicks = (clicks) => {
  const marked = clicks.filter((click) => click.effect === 'confetti');
  if (marked.length) return marked;
  return clicks.length === 1 && clicks[0].effect !== 'none' ? clicks : [];
};

export const stateAt = (keys, time) => {
  let result = keys[0];
  for (const key of keys) {
    if (key.at > time) break;
    result = key;
  }
  return result;
};

// 位置与镜头共用平滑插值，布尔可见性保持阶跃。
export const sample = (keys, time, fields) => {
  const first = keys[0];
  if (time <= first.at) return {...first};
  const last = keys[keys.length - 1];
  if (time >= last.at) return {...last};
  const nextIndex = keys.findIndex((key) => key.at > time);
  const from = keys[nextIndex - 1];
  const to = keys[nextIndex];
  const raw = clamp((time - from.at) / (to.at - from.at), 0, 1);
  const p = ease(raw);
  const result = {...from};
  for (const field of fields) result[field] = from[field] + (to[field] - from[field]) * p;
  return result;
};

export const cameraTransform = (demo, camera) => {
  const base = Math.min(demo.stage.width / demo.scene.width, demo.stage.height / demo.scene.height);
  const scale = base * camera.zoom;
  return {scale, x: demo.stage.width / 2 - camera.cx * scale,
    y: demo.stage.height / 2 - camera.cy * scale};
};

export const validateDemo = (demo) => {
  const fail = (message) => {throw new Error(message);};
  const number = (n, label, min = 0, strict = false) => {
    if (!Number.isFinite(n) || (strict ? n <= min : n < min)) fail(`Invalid ${label}`);
  };
  for (const field of ['width', 'height', 'fps', 'duration']) number(demo[field], field, 0, true);
  for (const field of ['width', 'height']) {
    if (!Number.isInteger(demo[field]) || demo[field] % 2) fail(`${field} must be an even integer`);
    number(demo.scene?.[field], `scene.${field}`, 0, true);
    number(demo.stage?.[field], `stage.${field}`, 0, true);
  }
  for (const field of ['x', 'y']) number(demo.stage?.[field], `stage.${field}`);
  if (demo.stage.x + demo.stage.width > demo.width || demo.stage.y + demo.stage.height > demo.height) fail('Stage exceeds video');
  if (!['custom', 'screenshots'].includes(demo.mode)) fail('Invalid mode');
  const series = (name, required) => {
    const keys = demo[name];
    if (!Array.isArray(keys) || (required && (!keys.length || keys[0].at !== 0))) fail(`${name} must start at 0`);
    let previous = -1;
    for (const key of keys) {
      number(key.at, `${name}.at`);
      if (key.at <= previous || key.at >= demo.duration) fail(`Invalid ${name} order or time`);
      previous = key.at;
    }
    return keys;
  };
  for (const key of series('camera', true)) {
    number(key.cx, 'camera.cx'); number(key.cy, 'camera.cy'); number(key.zoom, 'camera.zoom', 0, true);
    if (key.cx > demo.scene.width || key.cy > demo.scene.height) fail('Camera center exceeds scene');
  }
  for (const key of [...series('cursor', true), ...series('clicks', false)]) {
    number(key.x, 'pointer.x'); number(key.y, 'pointer.y');
    if (key.x > demo.scene.width || key.y > demo.scene.height) fail('Pointer exceeds scene');
    if (key.visible !== undefined && typeof key.visible !== 'boolean') fail('Invalid pointer visibility');
    if (key.curve !== undefined && !Number.isFinite(key.curve)) fail('Invalid pointer curve');
  }
  for (const click of demo.clicks) {
    if (click.effect !== undefined && !['none', 'confetti'].includes(click.effect)) fail('Invalid click effect');
  }
  for (const key of series('states', demo.mode === 'custom')) {
    if (!key.value || typeof key.value !== 'object' || Array.isArray(key.value)) fail('Invalid scene state');
  }
  for (const key of series('screens', demo.mode === 'screenshots')) {
    if (typeof key.src !== 'string' || !key.src || key.src.startsWith('/') || key.src.includes('..') || /[:\\]/.test(key.src)) fail('Screens must use local public paths');
  }
  if (!Array.isArray(demo.captions)) fail('Invalid captions');
  let captionEnd = 0;
  for (const caption of demo.captions) {
    number(caption.from, 'caption.from'); number(caption.to, 'caption.to');
    if (caption.from < captionEnd || caption.to <= caption.from || caption.to > demo.duration || typeof caption.text !== 'string') fail('Invalid or overlapping captions');
    captionEnd = caption.to;
  }
  for (const field of ['background', 'accent', 'fontFamily']) {
    if (typeof demo.appearance?.[field] !== 'string' || !demo.appearance[field]) fail(`Invalid appearance.${field}`);
  }
  for (const field of ['cursorSize', 'captionSize']) number(demo.appearance?.[field], `appearance.${field}`, 0, true);
  return demo;
};
