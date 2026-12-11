import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateDemo} from '../src/timeline.mjs';

export const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const loadDemo = (file = path.join(project, 'demo.json')) => {
  const demo = validateDemo(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (demo.mode === 'screenshots') for (const screen of demo.screens) {
    const asset = path.join(project, 'public', screen.src);
    if (!fs.existsSync(asset)) throw new Error(`Missing screenshot: ${asset}`);
  }
  return demo;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const demo = loadDemo(process.argv[2]);
  console.log(`Valid timeline: ${demo.width}x${demo.height}, ${demo.fps}fps, ${demo.duration}s`);
}
