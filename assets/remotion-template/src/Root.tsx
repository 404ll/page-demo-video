import {Composition} from 'remotion';
import defaults from '../demo.json';
import {DemoVideo} from './DemoVideo';
import {validateDemo} from './timeline.mjs';
import type {Demo} from './types';

export const Root = () => <Composition
  id="PageDemo" component={DemoVideo} defaultProps={{demo: defaults as Demo}}
  width={defaults.width} height={defaults.height} fps={defaults.fps}
  durationInFrames={Math.ceil(defaults.duration * defaults.fps)}
  calculateMetadata={({props}) => {
    const demo = validateDemo(props.demo);
    return {width: demo.width, height: demo.height, fps: demo.fps,
      durationInFrames: Math.ceil(demo.duration * demo.fps)};
  }}
/>;
