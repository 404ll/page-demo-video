export type CameraKey = {at: number; cx: number; cy: number; zoom: number};
export type CursorKey = {at: number; x: number; y: number; visible?: boolean; curve?: number};
export type Demo = {
  width: number; height: number; fps: number; duration: number;
  scene: {width: number; height: number};
  stage: {x: number; y: number; width: number; height: number};
  mode: 'custom' | 'screenshots';
  appearance: {background: string; accent: string; cursorSize: number; captionSize: number; fontFamily: string};
  camera: CameraKey[]; cursor: CursorKey[];
  clicks: {at: number; x: number; y: number; effect?: 'none' | 'confetti'}[];
  states: {at: number; value: Record<string, unknown>}[];
  screens: {at: number; src: string}[];
  captions: {from: number; to: number; text: string}[];
};
