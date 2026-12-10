// Builds the division's installer exe (Division III: installer/dist/D3-Football-Installer.exe; a Node single
// executable application), modelled on the FCS mod's installer/build-phoenix.mjs.
//   node installer/build.mjs [--division d3] [--patches <rpcs3-patches.yml>] [--version 1.0.x] [--no-exe]
// Patch entries: read at build time from the private patch file (default: the football-sim-project checkout next to
// this repo, spike/blaze/private/rpcs3-patches.yml) into installer/generated/patches.json, which is gitignored. Only
// the names in src/constants.ts SHARED_PATCHES are taken; names matching NEVER_SHIP stop the build.
// Payload: installer/payload/<step>/ as filled by gather.mjs; see the payload section below.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { loadDivision } from '../tools/division/division.mjs';
import { assertNoLeaks } from './leak-guard.mjs';
// the division is fixed before the installer sources load (they read DIVISION when they are not bundled)
const DIV = loadDivision(); process.env.DIVISION = DIV.key; const ID = DIV.identity;
const { SHARED_PATCHES, SOURCE, OWN_SAVES, mayShip, ownSavesBlock } = await import('./src/constants.ts');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const run = (cmd, a) => { const r = spawnSync(cmd, a, { cwd: root, stdio: 'inherit', shell: false }); if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')} failed (exit ${r.status})`); };
const version = opt('version') ?? JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
if (!/^1\.0\.\d+$/.test(version)) throw new Error(`version ${version}: releases are 1.0.x`);
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

// ---- patches
const src = path.resolve(opt('patches') ?? process.env.D3_PATCH_SOURCE ?? DIV.pathOf('simProject', 'spike', 'blaze', 'private', 'rpcs3-patches.yml'));
if (!fs.existsSync(src)) throw new Error(`patch source not found: ${src} (pass --patches <file>)`);
const yml = fs.readFileSync(src, 'utf8');
const all = []; let hash = null, cur = null;
for (const line of yml.split(/\r?\n/)) {
  const top = /^(PPU-[0-9a-f]{40}):\s*$/.exec(line);
  if (top) { hash = top[1]; cur = null; continue; }
  if (/^\S/.test(line)) { hash = null; cur = null; continue; }
  const h = /^  "(.+)":\s*$/.exec(line);
  if (h) { cur = { hash, name: h[1], lines: [line] }; all.push(cur); } else if (cur && line.startsWith('    ')) cur.lines.push(line);
}
const patches = SHARED_PATCHES.map((name) => {
  if (!mayShip(name)) throw new Error(`"${name}" may never be shipped`);
  const p = all.find((x) => x.name === name && x.hash === SOURCE.ppuHash);
  if (!p) throw new Error(`"${name}" is not under ${SOURCE.ppuHash} in ${src}`);
  return { name, block: p.lines.join('\n') + '\n' };
});
// no two shipped entries may write the same address, except 0x453968: the 100-player entry re-emits a word inside the
// All-Conference fix's moved block and must come after it (football-sim-project spike/blaze/NOTES.md)
const KNOWN_OVERLAP = new Set([0x453968]);
const seen = new Map();
for (const p of [...patches, { name: OWN_SAVES.name, block: ownSavesBlock() }]) {
  for (const m of p.block.matchAll(/^\s*- \[ *[a-z0-9]+ *, *(0x[0-9a-fA-F]+),/gm)) {
    const va = Number(m[1]);
    if (seen.has(va) && seen.get(va) !== p.name && !KNOWN_OVERLAP.has(va)) throw new Error(`0x${va.toString(16)} written by "${seen.get(va)}" and "${p.name}"`);
    seen.set(va, p.name);
  }
}
// per-division folders: Division III keeps installer/payload, installer/generated and installer/dist; another division
// uses installer/payload-<key>, installer/generated-<key> and installer/dist/<key>, so builds of two divisions never mix
const D3 = DIV.key === 'd3';
const gen = path.join(here, D3 ? 'generated' : `generated-${DIV.key}`); fs.mkdirSync(gen, { recursive: true });
fs.writeFileSync(path.join(gen, 'patches.json'), JSON.stringify({ version, ppuHash: SOURCE.ppuHash, builtAt: new Date().toISOString().slice(0, 16).replace('T', ' '), patches }));
console.log(`patches: ${patches.length} entries from ${path.basename(src)} (+ "${OWN_SAVES.name}" ${OWN_SAVES.patchVersion}, made by the installer)`);

// ---- payload: installer/payload/<step>/ (filled by gather.mjs). Small steps go inside the exe as SEA assets; steps
// listed as "side" in division.json "payload" (and any step over SIDE_OVER bytes) go to dist/<data folder>/<step>/,
// which is shipped next to the exe.
const SIDE_OVER = 48 << 20;
const sources = { side: DIV.payload?.side ?? ['uniforms', 'fields'] };
const distRoot = D3 ? path.join(here, 'dist') : path.join(here, 'dist', DIV.key);
const payloadDir = path.join(here, D3 ? 'payload' : `payload-${DIV.key}`), dataDir = path.join(distRoot, ID.dataFolder);
const index = { steps: {} }, embedded = [];
fs.rmSync(dataDir, { recursive: true, force: true });
for (const step of fs.existsSync(payloadDir) ? fs.readdirSync(payloadDir) : []) {
  const dir = path.join(payloadDir, step); if (!fs.statSync(dir).isDirectory() || !fs.existsSync(path.join(dir, 'manifest.json'))) continue;
  const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name !== '.gitkeep') files.push(path.relative(dir, p).split(path.sep).join('/')); } };
  walk(dir);
  const bytes = files.reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0);
  const mode = (sources.side ?? []).includes(step) || bytes > SIDE_OVER ? 'side' : 'embedded';
  index.steps[step] = { mode, files, bytes };
  if (mode === 'side') fs.cpSync(dir, path.join(dataDir, step), { recursive: true, filter: (f) => path.basename(f) !== '.gitkeep' });
  else for (const f of files) embedded.push([`payload/${step}/${f}`, path.join(dir, f)]);
  console.log(`payload ${step}: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB, ${mode === 'side' ? `side folder ${path.relative(root, path.join(dataDir, step))}` : 'inside the exe'}`);
}
fs.writeFileSync(path.join(gen, 'payload-index.json'), JSON.stringify(index));

// ---- bundle
const dist = distRoot; fs.mkdirSync(dist, { recursive: true });
const bundle = path.join(dist, ID.installerBundle);
await build({
  entryPoints: [path.join(here, 'src', 'main.ts')], bundle: true, platform: 'node', format: 'cjs', target: 'node24', outfile: bundle,
  logLevel: 'warning', legalComments: 'none', define: { BUILD_VERSION: JSON.stringify(version), BUILD_DIVISION: JSON.stringify(JSON.stringify({ key: DIV.key, identity: ID })), 'import.meta.dirname': '__dirname' },
});
console.log(`bundle: ${bundle} (${(fs.statSync(bundle).size / 1024).toFixed(0)} KB)`);
if (args.includes('--no-exe')) process.exit(0);

// ---- single executable
const assets = { 'generated/patches.json': path.join(gen, 'patches.json'), 'generated/payload-index.json': path.join(gen, 'payload-index.json') };
for (const [key, file] of embedded) assets[key] = file;
const seaCfg = path.join(dist, 'sea-config.json'), blob = path.join(dist, 'sea-prep.blob');
// main is named without its folder (node runs in dist): the exe keeps that name for its error messages, and a full
// path would put this PC's user name and folders into every copy
fs.writeFileSync(seaCfg, JSON.stringify({ main: path.basename(bundle), output: blob, disableExperimentalSEAWarning: true, useCodeCache: false, assets }, null, 1));
{ const r = spawnSync(process.execPath, ['--experimental-sea-config', seaCfg], { cwd: dist, stdio: 'inherit', shell: false }); if (r.status !== 0) throw new Error(`node --experimental-sea-config failed (exit ${r.status})`); }
const exe = path.join(dist, ID.installerExe);
fs.copyFileSync(process.execPath, exe);
run(process.execPath, [path.join(root, 'node_modules', 'postject', 'dist', 'cli.js'), exe, 'NODE_SEA_BLOB', blob, '--sentinel-fuse', 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2']);
assertNoLeaks([exe], [root]); // stops the build: no home folder, user name, C:\Users\ or OneDrive in the exe
const sum = sha256(fs.readFileSync(exe));
fs.writeFileSync(`${exe}.sha256`, `${sum} *${path.basename(exe)}\n`);
console.log(`exe: ${exe} (${(fs.statSync(exe).size / 1048576).toFixed(0)} MB) version ${version}; sha256 ${sum}`);

// ---- release assets: dist/release/ = the exe, the data zip (the side payloads, under <data folder>/), SHA256SUMS
// GitHub allows 2 GiB per release asset; the build stops if either file is larger.
const rel = path.join(dist, 'release'); fs.rmSync(rel, { recursive: true, force: true }); fs.mkdirSync(rel, { recursive: true });
fs.copyFileSync(exe, path.join(rel, path.basename(exe)));
const zipFile = path.join(rel, ID.dataZip);
{
  const { writeZip } = await import('./src/zip.ts');
  const list = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else list.push(p); } };
  if (fs.existsSync(dataDir)) walk(dataDir);
  await writeZip(zipFile, list.map((f) => ({ name: [ID.dataFolder, ...path.relative(dataDir, f).split(path.sep)].join('/'), file: f })));
}
const assetsOut = [path.join(rel, path.basename(exe)), zipFile];
assertNoLeaks([zipFile], [root], { user: false }); // the data zip (the exe was checked above with the user name too)
const sums = assetsOut.map((f) => { const h = createHash('sha256'), fd = fs.openSync(f, 'r'), b = Buffer.alloc(1 << 22); for (let n; (n = fs.readSync(fd, b, 0, b.length, null)) > 0;) h.update(b.subarray(0, n)); fs.closeSync(fd); return `${h.digest('hex')}  ${path.basename(f)}`; });
fs.writeFileSync(path.join(rel, 'SHA256SUMS'), sums.join('\n') + '\n');
for (const f of assetsOut) { const size = fs.statSync(f).size; if (size >= 2 ** 31) throw new Error(`${path.basename(f)} is ${size} bytes: over GitHub's 2 GiB per-asset limit`); console.log(`release: ${path.basename(f)} ${(size / 1048576).toFixed(1)} MB`); }
console.log(`release: SHA256SUMS\n${sums.map((s) => `  ${s}`).join('\n')}`);
