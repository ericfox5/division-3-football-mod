// Replacement archive entries <SLOT>_MIXANDMATCH for every slot we dress, so the archive's own definition of the slot is
// our XML too. The in-game uniform / helmet picker lists every part the slot's definitions declare, archive included:
// on 2026-11-30 cycling Mount Union's helmets reached the FCS mod's FCSXXX_HELMET_2042_BLUEX in the archive XML and
// crashed. New entry = our DLC XML for the slot, byte for byte, stored the way the original is (zlib in every case seen).
// Output: .build/uniforms/archive-xml/<SLOT>_MIXANDMATCH.bin + manifest.json in the league-entry format installer/gather.mjs
// reads ({ tool, entries: [{ archive, entryHash, originalSha256, alsoReplaces, newSha256, size, usize, file, what }] }).
//   node build-archive-xml.mjs [--out-dir <generated sets>] [--base <base USRDIR>] [--copy <D3 copy USRDIR>] [--extra <XML>,...]
// Read only on every archive.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto';
import { BUILD } from './src/paths.mjs'; import { openArchive } from './src/archive.mjs'; import { C } from './src/stock.mjs';
const args = process.argv.slice(2), arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const SETS = arg('--out-dir') || path.join(BUILD, 'd3', 'out');
const BASE = arg('--base') || 'C:/Users/YOU/OneDrive/Desktop/desktop2/Desktop1/rpcs3-v0.0.29-15767-57324f17_win64/dev_hdd0/disc/BLUS31159-[NCAA Football 14]/PS3_GAME/USRDIR';
const COPY = arg('--copy') || 'C:/Users/YOU/Games/D3 Football/D3 Football/PS3_GAME/USRDIR';
const extra = (arg('--extra') ?? path.join(BUILD, 'wpu', 'OLDDOM_Pack0_MixAndMatch.XML')).split(',').filter(Boolean);
const OUT = path.join(BUILD, 'archive-xml'), ARCHIVES = ['qkl_boot.ast', 'qkl_fe2ig.ast', 'qkl_interface.ast', 'qkl_misc.ast', 'qkl_stream.ast'];
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
// our XML per slot: the generated DLC folders, plus finished sets made elsewhere (WPU's patched copy)
const xmls = new Map();
for (const d of fs.readdirSync(SETS).filter((f) => f.startsWith('D3_DLC_'))) for (const f of fs.readdirSync(path.join(SETS, d))) { const m = /^([A-Z0-9]{6})_Pack0_MixAndMatch\.XML$/i.exec(f); if (m) xmls.set(m[1].toUpperCase(), path.join(SETS, d, f)); }
for (const f of extra) xmls.set(path.basename(f).slice(0, 6).toUpperCase(), f);
const base = Object.fromEntries(ARCHIVES.map((a) => [a, fs.existsSync(path.join(BASE, a)) ? openArchive(path.join(BASE, a)) : null]));
const copy = Object.fromEntries(ARCHIVES.map((a) => [a, fs.existsSync(path.join(COPY, a)) ? openArchive(path.join(COPY, a)) : null]));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const entries = [], none = [];
for (const [slot, file] of [...xmls].sort()) {
  const xml = fs.readFileSync(file); let found = 0;
  for (const a of ARCHIVES) {
    const b = base[a]?.find(`${slot}_MIXANDMATCH`), c = copy[a]?.find(`${slot}_MIXANDMATCH`); if (!b && !c) continue; found++;
    if (!b) throw new Error(`${slot}: ${a} of the D3 copy has the entry but the base does not`);
    const orig = base[a].raw(b), zipped = orig[0] === 0x78, cur = c ? copy[a].raw(c) : null;
    const usizeOrig = b.csize + b.delta; if (!zipped && b.delta) throw new Error(`${slot} ${a}: stored entry with csize != usize`);
    const bytes = zipped ? zlib.deflateSync(xml, { level: 9 }) : xml;
    if (zipped && !zlib.inflateSync(bytes).equals(xml)) throw new Error(`${slot}: zlib round trip`);
    const name = `${slot}_MIXANDMATCH.bin`; fs.writeFileSync(path.join(OUT, name), bytes);
    entries.push({ archive: `PS3_GAME/USRDIR/${a}`, entry: `${slot}_MIXANDMATCH`, entryHash: C.hex64(C.fnv1a64(`${slot}_MIXANDMATCH`)), entryIndex: b.index,
      originalSha256: sha256(orig), alsoReplaces: cur && sha256(cur) !== sha256(orig) ? [sha256(cur)] : [], newSha256: sha256(bytes), size: bytes.length,
      storage: zipped ? 'zlib' : 'stored', usize: xml.length, originalSize: orig.length, originalUsize: usizeOrig, xmlSha256: sha256(xml), xmlSource: path.relative(BUILD, file).replace(/\\/g, '/'), file: name,
      what: `${slot} uniform definition = the D3 DLC XML (so the uniform / helmet picker sees only D3 parts)` });
  }
  if (!found) none.push(slot);
}
const doc = { tool: 'tools/uniforms build-archive-xml.mjs', created: new Date().toISOString(), base: BASE, copy: COPY,
  note: 'zlib entries: the installer must write the record usize = entries[].usize (installer/src/bgfa.ts replaceEntry opts.usize); leagueStep does not pass it yet', entries };
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(doc, null, 1));
const grow = entries.filter((e) => e.size > e.originalSize).length;
console.log(`${entries.length} entries (${entries.filter((e) => e.storage === 'zlib').length} zlib) for ${xmls.size} slots; ${grow} larger than the original (appended at install), ${entries.length - grow} fit in place; ${entries.filter((e) => e.alsoReplaces.length).length} where the D3 copy differs from the base; no archive entry: ${none.join(', ') || 'none'}`);
console.log(`manifest ${path.join(OUT, 'manifest.json')}`);
