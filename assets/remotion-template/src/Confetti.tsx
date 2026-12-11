import {cameraTransform, clamp, sample, celebrationClicks} from './timeline.mjs';
import type {Demo} from './types';

const colors = ['#ff577e', '#ffc94d', '#58c8fa', '#9b7bf3', '#54d8b1', '#ff8c50'];
const noise = (index: number, salt: number) => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

// 彩带只由点击时间和粒子编号推导，逐帧重渲染保持一致。
export const Confetti = ({demo, time}: {demo: Demo; time: number}) => <>
  {celebrationClicks(demo.clicks).map((click: Demo['clicks'][number], eventIndex: number) => {
    const age = time - click.at;
    if (age < 0 || age > 1.25) return null;
    const camera = sample(demo.camera, click.at, ['cx', 'cy', 'zoom']);
    const anchor = cameraTransform(demo, camera);
    const originX = anchor.x + click.x * anchor.scale;
    const originY = anchor.y + click.y * anchor.scale;
    return Array.from({length: 44}, (_, index) => {
      const seed = index + eventIndex * 47;
      const t = age - noise(seed, 1) * .035;
      if (t < 0) return null;
      const angle = -Math.PI * (.12 + noise(seed, 2) * .76);
      const speed = 260 + noise(seed, 3) * 260;
      const drag = (1 - Math.exp(-1.5 * t)) / 1.5;
      const x = originX + Math.cos(angle) * speed * drag;
      const y = originY + Math.sin(angle) * speed * t + 390 * t * t;
      const rotation = noise(seed, 4) * 360 + t * (noise(seed, 5) - .5) * 1100;
      const color = colors[index % colors.length];
      const ribbon = index % 3 !== 0;
      const width = ribbon ? 9 : 5 + noise(seed, 6) * 4;
      const height = ribbon ? 20 + noise(seed, 7) * 15 : 7 + noise(seed, 7) * 6;
      const opacity = clamp((1.25 - age) / .35, 0, 1) * clamp(t / .035, 0, 1);
      return <div key={`${eventIndex}-${index}`} style={{position: 'absolute', left: x, top: y, width, height, opacity, transformOrigin: '50% 50%', transform: `translate(-50%, -50%) rotate(${rotation}deg) rotateY(${t * 460 + noise(seed, 8) * 120}deg)`, pointerEvents: 'none'}}>
        {ribbon ? <svg width="100%" height="100%" viewBox="0 0 10 32" fill="none"><path d="M3 1C13 6-3 11 4 17S12 25 4 31" stroke={color} strokeWidth="3.5" strokeLinecap="round" /></svg> : <div style={{width: '100%', height: '100%', borderRadius: 1, background: color}} />}
      </div>;
    });
  })}
</>;
