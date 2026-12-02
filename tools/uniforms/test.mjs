// Byte-level checks of a d3-uniforms run (default .build/uniforms/out):
//  - manifest sha1s match the files;
//  - every bigfile re-parses, every TOC hash is FNV-1a 64 of its name, it rebuilds byte-identically;
//  - entry names, scene name and scene size keep the donor's lengths; no donor slot code is left in names or scenes;
//  - every texture keeps the donor's format, size and mip count, holds a full chain, and its mips are a real chain
//    (each level is close to the 2x2 average of the one above);
//  - each XML has Home and Away official types and, for each, a helmet, jersey, pants, socks and shoes; every bigfile it
//    names exists in the output folder (or, for the generic socks/shoes, in the game archive, read only); the jersey's
//    kerning / number / name texture names are entries of its bigfile; Home jersey dark, Away jersey light.
//   node test.mjs [out dir] [--archive <qkl_fe2ig.ast>]
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { BUILD, DEFAULT_ARCHIVE } from './src/paths.mjs'; import { DONORS } from './src/donors.mjs'; import { C, loadStock } from './src/stock.mjs'; import { openArchive } from './src/archive.mjs';
const args = process.argv.slice(2), arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const OUT = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || path.join(BUILD, 'out');
let fails = 0, checks = 0; const ok = (c, msg) => { checks++; if (!c) { fails++; console.log(`FAIL ${msg}`); } };
const manifest = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8'));
const arc = fs.existsSync(arg('--archive') || DEFAULT_ARCHIVE) ? openArchive(arg('--archive') || DEFAULT_ARCHIVE) : null;
const donorOf = (scene) => (/_HELMET_/.test(scene) ? DONORS.helmet : /_JERSEY_/.test(scene) ? DONORS.jersey : /_GLOVES_/.test(scene) ? DONORS.gloves : DONORS.pants);
const donorBigs = {}; for (const d of Object.values(DONORS)) { donorBigs[d] = loadStock(d); for (const e of donorBigs[d].entries) await C.loadEntry(e); }
const suffix = (name, scene) => (name.toUpperCase().startsWith(scene.toUpperCase()) ? name.slice(scene.length) : `@${name}`);

for (const [rel, m] of Object.entries(manifest.files)) {
  const file = path.join(OUT, rel); ok(fs.existsSync(file), `${rel}: listed in the manifest and present`); if (!fs.existsSync(file)) continue;
  const bytes = fs.readFileSync(file);
  ok(createHash('sha1').update(bytes).digest('hex') === m.sha1, `${rel}: sha1 matches the manifest`);
  if (!/_big\.ast$/i.test(rel)) continue;
  const scene = path.basename(rel).replace(/_big\.ast$/i, ''), donor = donorOf(scene), db = donorBigs[donor];
  const big = C.parseBigfile(new Uint8Array(bytes), rel);
  ok(scene.length === donor.length, `${scene}: name length ${scene.length} = donor ${donor} ${donor.length}`);
  ok(big.entries.length === db.entries.length && big.prefix.join() === db.prefix.join(), `${scene}: ${big.entries.length} entries and prefix words as the donor`);
  for (const e of big.entries) {
    ok(C.fnv1a64(e.name) === e.hash, `${scene}: TOC hash of ${e.name}`);
    await C.loadEntry(e); ok(e.data.length === e.csize + e.delta, `${e.name}: inflates to its recorded size`);
    const de = db.entries.find((x) => suffix(x.name, donor) === suffix(e.name, scene));
    ok(!!de, `${e.name}: has a donor counterpart`); if (!de) continue;
    ok(e.name.length === de.name.length && e.flags === de.flags, `${e.name}: name length and flags as ${de.name}`);
    ok(!e.name.toUpperCase().startsWith(donor.toUpperCase()), `${e.name}: renamed from the donor ${donor}`); // (a team may sit on NOTDAM itself: Ohio Northern)
    const kind = C.entryKind(e.name);
    if (kind === 'scene') {
      ok(e.data.length === de.data.length, `${e.name}: scene size ${e.data.length} = donor ${de.data.length}`);
      const txt = Buffer.from(e.data).toString('latin1'); ok(!new RegExp(donor, 'i').test(txt) && new RegExp(scene, 'i').test(txt), `${e.name}: scene paths renamed (no ${donor} left)`);
    }
    if (kind === 'texture') {
      const t = C.parseTexture(e.data, e.name), dt = C.parseTexture(de.data, de.name);
      ok(t.fourcc === dt.fourcc && t.width === dt.width && t.height === dt.height && t.mips === dt.mips, `${e.name}: ${t.fourcc} ${t.width}x${t.height} ${t.mips} mips as the donor`);
      ok(e.data.length === 128 + C.chainBytes(t.width, t.height, t.mips, t.fourcc) + t.trailer.length && t.trailer.length === dt.trailer.length, `${e.name}: full mip chain present`);
      // mip chain: level k+1 ~ 2x2 average of level k (DXT error allowed); textures passed through untouched from the
      // stock donor keep EA's own chain and are compared byte for byte instead
      if (Buffer.from(e.data).equals(Buffer.from(de.data))) { ok(true, `${e.name}: stock texture kept as is`); continue; }
      let worst = 0;
      for (let k = 0; k + 1 < Math.min(t.mips, 6); k++) {
        // colour error weighted by alpha (DXT keeps arbitrary colour under transparent pixels; opaque textures weigh 1)
        const a = C.decodeMip(t, k), b = C.decodeMip(t, k + 1), avg = C.downsample(a.rgba, a.width, a.height), alpha = t.fourcc !== 'DXT1'; let se = 0, wsum = 0;
        // mean absolute error: a broken or missing level is wrong everywhere, while three-colour DXT blocks (fill,
        // outline, edge) only miss at a few edge pixels, which an RMS over-weights
        for (let i = 0; i < b.rgba.length; i += 4) { const w = alpha ? avg.rgba[i + 3] / 255 : 1; for (let j = 0; j < 3; j++) se += w * Math.abs(avg.rgba[i + j] - b.rgba[i + j]); wsum += 3 * w; }
        worst = Math.max(worst, wsum ? se / wsum : 0);
      }
      ok(worst < 40, `${e.name}: mips form a chain (worst mean error vs 2x2 average ${worst.toFixed(1)})`);
    }
  }
  const again = await C.buildBigfile(big); ok(again.length === bytes.length && Buffer.from(again).equals(bytes), `${scene}: rebuilds byte-identically`);
}

for (const [slot, t] of Object.entries(manifest.teams)) {
  const rel = `${t.folder}/${slot}_Pack0_MixAndMatch.XML`, x = fs.readFileSync(path.join(OUT, rel), 'latin1');
  ok(/<officialType name="Home"\/>/.test(x) && /<officialType name="Away"\/>/.test(x), `${rel}: Home and Away official types`);
  const parts = [...x.matchAll(/<part name="([^"]*)"(?: shade="(\w+)")? type="(\w+)">([\s\S]*?)<\/part>/g)].map((m) => ({ name: m[1], shade: m[2], type: m[3], body: m[4], bigfile: /<bigfile name="([^"]+)"/.exec(m[4])[1], scene: /<scene name="([^"]+)"/.exec(m[4])[1], officials: [...m[4].matchAll(/<official name="([^"]+)"/g)].map((o) => o[1]) }));
  // every declared official (Home, Away, Alt #N) has every part type, gloves included, so nothing falls through to
  // another definition of the slot (the archive's XML)
  const officials = [...x.matchAll(/<officialType name="([^"]+)"/g)].map((m) => m[1]);
  for (const off of officials) for (const type of ['helmet', 'jersey', 'pants', 'socks', 'shoes', 'gloves']) ok(parts.some((p) => p.type === type && p.officials.includes(off)), `${rel}: ${off} has a ${type}`);
  ok(parts.find((p) => p.type === 'jersey' && p.officials.includes('Home'))?.shade === 'dark' && parts.find((p) => p.type === 'jersey' && p.officials.includes('Away'))?.shade === 'light', `${rel}: Home jersey dark, Away light`);
  for (const p of parts) {
    const local = path.join(OUT, t.folder, `${p.bigfile}.ast`);
    if (fs.existsSync(local)) {
      ok(p.bigfile.toUpperCase() === `${p.scene}_BIG`.toUpperCase(), `${rel}: ${p.name} ${p.type} bigfile/scene names agree`);
      const big = C.parseBigfile(new Uint8Array(fs.readFileSync(local))), names = new Set(big.entries.map((e) => e.name.toUpperCase()));
      ok(names.has(p.scene.toUpperCase()), `${rel}: ${p.scene} is the scene inside ${p.bigfile}.ast`);
      for (const tag of ['kerningTable', 'fontColorTexture', 'numberColorTexture']) { const m = new RegExp(`<${tag} name="([^"]+)"`).exec(p.body); if (m) ok(names.has(m[1].toUpperCase()), `${rel}: ${tag} ${m[1]} is an entry of ${p.bigfile}.ast`); }
    } else if (/^generic_/i.test(p.scene)) {
      if (arc) ok(!!arc.find(`${p.bigfile}`), `${rel}: ${p.bigfile} resolves in the game archive`); else console.log(`  (no archive to check ${p.bigfile})`);
    } else ok(false, `${rel}: ${p.bigfile}.ast is not in ${t.folder}`);
  }
}
console.log(`${checks} checks, ${fails} failure(s) over ${Object.keys(manifest.files).length} files / ${Object.keys(manifest.teams).length} teams`);
process.exit(fails ? 1 : 0);
