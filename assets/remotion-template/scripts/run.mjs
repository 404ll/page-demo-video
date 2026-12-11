import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {loadDemo, project} from './validate.mjs';

const [command = 'render', ...extra] = process.argv.slice(2);
if (!['render', 'still', 'studio'].includes(command)) throw new Error('Expected render, still or studio');
const propArg = extra.find((arg) => arg.startsWith('--props='));
const demo = loadDemo(propArg ? path.resolve(propArg.slice(8)) : undefined);
const out = path.join(project, 'out');
fs.mkdirSync(out, {recursive: true});
const propsFile = path.join(out, 'render-props.json');
fs.writeFileSync(propsFile, JSON.stringify({demo}));
const outputArg = extra.find((arg) => arg.startsWith('--output='));
const outputFile = outputArg ? path.resolve(outputArg.slice(9)) : path.join(out, command === 'render' ? 'demo.mp4' : 'poster.png');
if (command !== 'studio') fs.mkdirSync(path.dirname(outputFile), {recursive: true});
const args = [command, path.join(project, 'src/index.ts')];
if (command !== 'studio') args.push('PageDemo', outputFile);
args.push(`--props=${propsFile}`);
if (command !== 'studio' && !extra.some((arg) => arg.startsWith('--gl='))) args.push('--gl=swangle');
if (command === 'render') {
  args.push('--codec=h264', '--pixel-format=yuv420p', '--crf=18');
  if (!extra.some((arg) => arg.startsWith('--concurrency='))) args.push('--concurrency=1');
  if (!extra.some((arg) => arg.startsWith('--image-format='))) args.push('--image-format=png');
}
else if (command === 'still' && !extra.some((arg) => arg.startsWith('--frame='))) args.push(`--frame=${Math.floor(demo.fps * demo.duration / 2)}`);
args.push(...extra.filter((arg) => !arg.startsWith('--props=') && !arg.startsWith('--output=')));
const require = createRequire(import.meta.url);
const packageFile = require.resolve('@remotion/cli/package.json');
const bin = JSON.parse(fs.readFileSync(packageFile, 'utf8')).bin;
const cli = path.resolve(path.dirname(packageFile), typeof bin === 'string' ? bin : bin.remotion);
const result = spawnSync(process.execPath, [cli, ...args], {cwd: project, stdio: 'inherit'});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
