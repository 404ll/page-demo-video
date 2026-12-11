import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CustomScene} from './CustomScene';
import {Confetti} from './Confetti';
import {cameraTransform, sample, stateAt} from './timeline.mjs';
import type {Demo} from './types';
import {pointerAt, pointerOpacity, clickPress} from './pointer.mjs';

const Pointer = ({x, y, size, press}: {x: number; y: number; size: number; press: number}) => (
  <div style={{position: 'absolute', left: x, top: y, width: size, height: size * 1.35, transform: `scale(${1 - press * 0.13})`, transformOrigin: '0 0', filter: 'drop-shadow(0 3px 3px #0005)'}}>
    <svg width="100%" height="100%" viewBox="0 0 32 43" style={{overflow: 'visible'}}><path d="M1 1 29 23 17 25 11 37Z" fill="#121316" stroke="white" strokeWidth="2.5" strokeLinejoin="round" /></svg>
  </div>
);

export const DemoVideo = ({demo}: {demo: Demo}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const camera = sample(demo.camera, time, ['cx', 'cy', 'zoom']);
  const pointer = pointerAt(demo, time);
  const transform = cameraTransform(demo, camera);
  const state = stateAt(demo.states, time)?.value ?? {};
  const screen = stateAt(demo.screens, time);
  const caption = demo.captions.find((item) => time >= item.from && time < item.to);
  const press = clickPress(demo, time);
  return <AbsoluteFill style={{background: demo.appearance.background, fontFamily: demo.appearance.fontFamily}}>
    <div style={{position: 'absolute', left: demo.stage.x, top: demo.stage.y, width: demo.stage.width, height: demo.stage.height, overflow: 'hidden', borderRadius: 24, boxShadow: '0 28px 70px #0003'}}>
      <div style={{position: 'absolute', width: demo.scene.width, height: demo.scene.height, transformOrigin: '0 0', transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`}}>
        {demo.mode === 'custom' ? <CustomScene time={time} state={state} demo={demo} /> : screen ? <Img src={staticFile(screen.src)} style={{width: '100%', height: '100%'}} /> : null}
        <div style={{opacity: pointerOpacity(demo, time)}}><Pointer x={pointer.x} y={pointer.y} size={demo.appearance.cursorSize / transform.scale} press={press} /></div>
      </div>
      <Confetti demo={demo} time={time} />
    </div>
    {caption ? <div style={{position: 'absolute', left: 64, right: 64, bottom: 40, minHeight: 45, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', textAlign: 'center', fontSize: demo.appearance.captionSize, fontWeight: 500, lineHeight: 1.3, textShadow: '0 2px 9px #0007'}}>{caption.text}</div> : null}
  </AbsoluteFill>;
};
