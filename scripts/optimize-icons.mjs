#!/usr/bin/env node
// Shrinks the SVG inside every --nds-icon-* token of _sass/_icons.scss: 2 decimals, the same limit
// as optimize-assets.py. The settings are gentle on purpose: SVGO also joins paths and redraws
// curves as arcs by default, which moves edge pixels more than the rounding does.
// An icon already at 2 decimals is skipped, so a second run changes nothing.
//
//   node scripts/optimize-icons.mjs          # add-icon.mjs runs it for a new icon
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';

const FILE = path.join(import.meta.dirname, '..', '_sass', '_icons.scss');
const CONFIG = `export default { multipass: true, plugins: [{ name: 'preset-default', params: { overrides: {
  mergePaths: false, convertPathData: { makeArcs: false } } } }] };`;
const encode = (svg) => svg.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23')
  .replace(/{/g, '%7B').replace(/}/g, '%7D').replace(/</g, '%3C').replace(/>/g, '%3E');

const source = fs.readFileSync(FILE, 'utf8');
const tokens = [...source.matchAll(/--nds-icon-([a-z0-9-]+): url\("data:image\/svg\+xml;utf8,([^"]+)"\)/g)]
  .map(([, name, uri]) => ({ name, uri }))
  .filter(({ uri }) => /\.\d{3}/.test(uri));
if (!tokens.length) { console.log('icons: nothing to shrink'); process.exit(0); }

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nds-icons-'));
let output = source;
try {
  const [input, result] = ['in', 'out'].map((name) => path.join(dir, name));
  fs.mkdirSync(input);
  const config = path.join(dir, 'svgo.config.mjs');
  fs.writeFileSync(config, CONFIG);
  for (const { name, uri } of tokens) fs.writeFileSync(path.join(input, `${name}.svg`), decodeURIComponent(uri));
  execSync(`npx --yes svgo -f "${input}" -o "${result}" -p 2 --config "${config}"`, { stdio: 'pipe' });
  for (const { name, uri } of tokens) {
    const small = encode(fs.readFileSync(path.join(result, `${name}.svg`), 'utf8').trim());
    if (!small.includes('viewBox=')) throw new Error(`${name}: SVGO dropped the viewBox`);
    if (small.length < uri.length) output = output.replace(uri, () => small);
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
fs.writeFileSync(FILE, output);
console.log(`icons: ${tokens.length} shrunk, ${source.length} -> ${output.length} characters`);
