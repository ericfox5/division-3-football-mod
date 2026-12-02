// D3 Football installer: copies the user's own NCAA Football 14 (PS3, BLUS31159, update 1.02) in RPCS3 to a new
// folder with its own title id (DIII00026) and sets the copy up in RPCS3. The original game is only read.
//
//   D3-Football-Installer.exe                        double-click: finds RPCS3, shows the plan, asks once, installs
//   D3-Football-Installer.exe [--rpcs3 <dir>] [--dest <dir>] [--yes]
//   D3-Football-Installer.exe --dry-run              print the plan, change nothing
//   D3-Football-Installer.exe --uninstall-config     take the copy out of RPCS3's lists (never deletes the copy)
//   --help lists the rest. Works on any NCAA Football 14 1.02 base (stock, the FCS mod, CFBR, other mods): entries
//   built from another base are replaced whole, art slots that keep their size and format are replaced, and what
//   differed is listed at the end.
//
// RPCS3 files it changes, each backed up first as <file>.bak-d3-<stamp>:
//   games.yml (or config/games.yml)        one line for DIII00026
//   config/custom_configs/config_DIII00026.yml   a copy of config_BLUS31159.yml, if that exists
//   patches/imported_patch.yml             the patch entries, listed for "D3 Football" DIII00026
//   config/patch_config.yml                those entries switched on for DIII00026
// It also creates the copy (the --dest folder) and dev_hdd0/game/DIII00026. NCAA Football 14's own lines are left
// as they are.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import knownJson from '../data/known-archives.json' with { type: 'json' };
import { baseName, classify, loadTable, sha256File, type Classification } from './base.ts';
import { Changes, stampNow } from './changes.ts';
import { OWN_SAVES, SHARED_PATCHES, SOURCE, TARGET, mayShip } from './constants.ts';
import { findGame, removeGame } from './games-yml.ts';
import { disablePatches, unlistPatches, type PatchEntry } from './patches.ts';
import { DATA_FOLDER, asset, inExe, store } from './payload.ts';
import { ID } from './division.ts';
import { StepRefused, type RosterPrefix } from './payload-steps.ts';
import os from 'node:os';
import { findRpcs3, locate, sfoTitleId, type Source } from './rpcs3.ts';
import { createHash } from 'node:crypto';
import { discSkip, hddSkip, planCopy } from './copy.ts';
import { readSfo } from './sfo.ts';
import { STEPS, type Ctx } from './steps.ts';
import { isRunning, pickFolder } from './system.ts';

const VERSION = '1.0.0';
declare const BUILD_VERSION: string | undefined;
const version = typeof BUILD_VERSION === 'string' ? BUILD_VERSION : VERSION;

// ---- command line --------------------------------------------------------------------------------------------------
const VALUE_FLAGS = new Set(['rpcs3', 'dest', 'from-step', 'data', 'user', 'roster-prefix']);
const BOOL_FLAGS = new Set(['dry-run', 'resume', 'uninstall-config', 'allow-modded-base', 'skip-base-check', 'check-base', 'yes', 'help', 'force']);
export interface Opts { rpcs3?: string; dest?: string; data?: string; user?: string; rosterPrefix: RosterPrefix; force: boolean; fromStep: number; dryRun: boolean; resume: boolean; uninstallConfig: boolean; allowModdedBase: boolean; skipBaseCheck: boolean; checkBase: boolean; yes: boolean; help: boolean }
export function parseArgs(argv: string[]): Opts {
  const v = new Map<string, string>(), b = new Set<string>();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!, m = /^--([a-z0-9-]+)(?:=(.*))?$/.exec(a);
    if (!m) throw new Stop(`unexpected argument: ${a}`);
    const name = m[1]!;
    if (VALUE_FLAGS.has(name)) { const val = m[2] ?? argv[++i]; if (val === undefined || val.startsWith('--')) throw new Stop(`--${name} needs a value`); v.set(name, val); }
    else if (BOOL_FLAGS.has(name)) b.add(name);
    else throw new Stop(`unknown option --${name} (see --help)`);
  }
  const fromStep = v.has('from-step') ? Number(v.get('from-step')) : 1;
  if (!Number.isInteger(fromStep) || fromStep < 1 || fromStep > STEPS.length) throw new Stop(`--from-step must be 1 to ${STEPS.length}`);
  const rp = v.get('roster-prefix') ?? 'target';
  if (rp !== 'source' && rp !== 'target' && rp !== 'both') throw new Stop('--roster-prefix must be source, target or both');
  if (v.has('user') && !/^\d{8}$/.test(v.get('user')!)) throw new Stop('--user is an 8-digit RPCS3 user id, like 00000001');
  return { rpcs3: v.get('rpcs3'), dest: v.get('dest'), data: v.get('data'), user: v.get('user'), rosterPrefix: rp, force: b.has('force'), fromStep, dryRun: b.has('dry-run'), resume: b.has('resume'), uninstallConfig: b.has('uninstall-config'), allowModdedBase: b.has('allow-modded-base'), skipBaseCheck: b.has('skip-base-check'), checkBase: b.has('check-base'), yes: b.has('yes'), help: b.has('help') };
}
const HELP = `Options:
  --rpcs3 <dir>          the RPCS3 folder (the one with rpcs3.exe); found automatically when left out
  --dest <dir>           folder for the copy (default: "${TARGET.title}" next to the ${SOURCE.title} folder)
  --dry-run              print what would happen and change nothing
  --resume               update an existing copy (the default when one is found: you are asked)
  --from-step <n>        with --resume: start at step n (1 to ${STEPS.length})
  --check-base           hash the game archives and name the base they come from (takes a few minutes)
  --uninstall-config     take ${TARGET.serial} out of RPCS3's game list and patch files (backups first);
                         the copy itself and its saves are never deleted
  --force                replace a roster save folder that already exists (it is backed up first)
  --user <id>            the RPCS3 user for the roster save (default: found automatically)
  --roster-prefix <p>    roster save folder name: target (${TARGET.serial}-..., the default: the copy's own saves),
                         source (${SOURCE.serial}-..., where ${SOURCE.title} looks) or both
  --data <dir>           the ${DATA_FOLDER} folder or .zip (uniforms and fields), when it is not next to the exe
  --yes                  do not ask questions

Steps:
${STEPS.map((s) => `  ${String(s.n).padStart(2)}. ${s.title}`).join('\n')}`;

// ---- console -------------------------------------------------------------------------------------------------------
const say = (s = '') => console.log(s);
let rl: readline.Interface | null = null;
async function ask(q: string): Promise<string> {
  if (!process.stdin.isTTY) throw new Stop(`${q.trim()}\nNo console to ask in: pass --yes, and --rpcs3 / --dest when needed.`);
  rl ??= readline.createInterface({ input: process.stdin, output: process.stdout });
  return (await rl.question(q)).trim().replace(/^"|"$/g, '');
}
class Stop extends Error {}
const stop = (msg: string): never => { throw new Stop(msg); };

// ---- shipped patch entries -----------------------------------------------------------------------------------------
interface PatchPayload { version: string; ppuHash: string; patches: PatchEntry[] }
function loadPatches(): PatchEntry[] {
  const b = asset('generated/patches.json');
  if (!b) stop('the patch entries are missing (generated/patches.json): build the installer with "npm run build" first');
  const p = JSON.parse(b!.toString('utf8')) as PatchPayload;
  if (p.ppuHash !== SOURCE.ppuHash) stop(`the shipped patches are for ${p.ppuHash}, not ${SOURCE.ppuHash}`);
  const bad = p.patches.filter((e) => !mayShip(e.name)); if (bad.length) stop(`refusing to install: ${bad.map((e) => e.name).join(', ')}`);
  const names = p.patches.map((e) => e.name), missing = SHARED_PATCHES.filter((n) => !names.includes(n));
  if (missing.length) stop(`the build is missing patch entries: ${missing.join(', ')}`);
  return p.patches;
}

// ---- the game ------------------------------------------------------------------------------------------------------
async function chooseRpcs3(o: Opts): Promise<Source> {
  if (o.rpcs3) { const s = locate(path.resolve(o.rpcs3)); if ('error' in s) stop(s.error); return s as Source; }
  say('Looking for RPCS3 with NCAA Football 14...');
  const found = findRpcs3().map(locate).filter((s): s is Source => !('error' in s));
  if (found.length === 1 || (found.length > 1 && (o.yes || o.dryRun))) {
    if (found.length > 1) say(`Several RPCS3 folders have ${SOURCE.title}; using the first (pick one with --rpcs3):\n${found.map((f) => `  ${f.rpcs3}`).join('\n')}`);
    return found[0]!;
  }
  if (found.length > 1) {
    say(`${SOURCE.title} found in:`); found.forEach((f, i) => say(`  ${i + 1}. ${f.rpcs3}`));
    for (;;) { const n = Number((await ask('Which one? [1]: ')) || '1'); if (found[n - 1]) return found[n - 1]!; }
  }
  if (o.yes || !process.stdin.isTTY) stop(`No RPCS3 with ${SOURCE.title} (${SOURCE.serial}) was found. Run again with --rpcs3 <your RPCS3 folder>.`);
  say(`No RPCS3 with ${SOURCE.title} was found in the usual places.`);
  for (;;) {
    say('A folder picker opens: choose your RPCS3 folder (the one with rpcs3.exe).');
    let dir = pickFolder('Choose your RPCS3 folder (the one with rpcs3.exe)');
    if (!dir) dir = await ask('Or type the RPCS3 folder (Enter to stop): ');
    if (!dir) stop('No folder chosen.');
    const s = locate(path.resolve(dir));
    if (!('error' in s)) return s;
    say(`  ${s.error}`);
  }
}
/** Problems that stop the install: wrong game, no 1.02 update, archives missing. */
export function verifySource(src: Source): string[] {
  const bad: string[] = [];
  const discSfo = path.join(src.disc, 'PS3_GAME', 'PARAM.SFO'), hddSfo = path.join(src.hdd, 'PARAM.SFO');
  const tid = sfoTitleId(discSfo);
  if (tid !== SOURCE.serial) bad.push(`${discSfo}: ${tid ? `title id ${tid}, not ${SOURCE.serial}` : 'missing or unreadable'}`);
  let upd: Record<string, string | number> | null = null; try { upd = readSfo(fs.readFileSync(hddSfo)); } catch { /* below */ }
  if (!upd) bad.push(`${hddSfo}: missing. Install the ${SOURCE.appVer} update in RPCS3 first.`);
  else {
    if (upd.TITLE_ID !== SOURCE.serial) bad.push(`${hddSfo}: title id ${upd.TITLE_ID}, not ${SOURCE.serial}`);
    if (upd.APP_VER !== SOURCE.appVer) bad.push(`${hddSfo}: update ${upd.APP_VER}, the mod needs ${SOURCE.appVer}`);
  }
  if (!fs.existsSync(path.join(src.hdd, 'USRDIR', 'EBOOT.BIN'))) bad.push(`${path.join(src.hdd, 'USRDIR', 'EBOOT.BIN')}: missing (the update's executable)`);
  for (const a of SOURCE.archives) if (!fs.existsSync(path.join(src.disc, 'PS3_GAME', 'USRDIR', a))) bad.push(`${a}: missing in ${path.join(src.disc, 'PS3_GAME', 'USRDIR')}`);
  return bad;
}
/** The update's EBOOT.BIN compared with the 1.02 executable the patches are made for (RPCS3 applies them by its hash). */
function ebootNote(src: Source): string | null {
  const f = path.join(src.hdd, 'USRDIR', 'EBOOT.BIN');
  const want = (knownJson as { eboot?: { where: string; sha256: string }[] }).eboot?.find((e) => e.where === 'update')?.sha256;
  if (!want) return null;
  const sha = createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  return sha === want ? null : `the update's EBOOT.BIN (sha256 ${sha.slice(0, 12)}) is not the 1.02 executable the game patches were made for; RPCS3 will not apply them (100-player rosters, jersey #0, own saves)`;
}
/** The base, by file size (fast; the full hash check is --check-base). */
function baseBySize(src: Source): string {
  const t = loadTable(knownJson), names: string[] = [];
  for (const a of SOURCE.archives) {
    const size = fs.statSync(path.join(src.disc, 'PS3_GAME', 'USRDIR', a)).size;
    const hits = new Set(t.files.filter((f) => f.file === a && f.size === size).flatMap((f) => f.bases));
    names.push(hits.size === 1 ? [...hits][0]! : hits.size ? [...hits].join('/') : 'unknown');
  }
  const kinds = new Set(names.filter((n) => n !== 'unknown'));
  if (kinds.has('cfbr')) return 'College Football Revamped (by file size)';
  if (names.every((n) => n === 'unknown')) return 'not a known set of files (stock, or another mod)';
  if (kinds.has('fcs') || [...kinds].some((k) => k.includes('fcs'))) return 'the FCS mod (by file size)';
  return 'not a known set of files';
}
async function detectBase(src: Source): Promise<Classification> {
  const measured = [];
  for (const a of SOURCE.archives) {
    const f = path.join(src.disc, 'PS3_GAME', 'USRDIR', a), size = fs.statSync(f).size;
    process.stdout.write(`  hashing ${a} (${Math.round(size / 1048576)} MB)...`);
    const sha256 = await sha256File(f, (d, t) => process.stdout.write(` ${Math.round((d / t) * 100)}%`));
    process.stdout.write(' done\n');
    measured.push({ file: a, size, sha256 });
  }
  return classify(measured, loadTable(knownJson));
}
const gb = (n: number) => `${(n / 1073741824).toFixed(1)} GB`;
function freeOn(dir: string): number | null {
  for (let d = path.resolve(dir); ; d = path.dirname(d)) {
    try { const s = fs.statfsSync(d); return s.bavail * s.bsize; } catch { /* not there yet */ }
    if (path.dirname(d) === d) return null;
  }
}
/** Disk space the install needs: the copy (what is not there yet), the content written into it and the backups. */
function spaceNeeded(src: Source, dest: string, destHdd: string, data?: string): { copy: number; content: number; backups: number } {
  const missing = (p: ReturnType<typeof planCopy>) => p.items.reduce((a, it) => a + (fs.existsSync(it.dst) ? 0 : it.size), 0);
  const copy = missing(planCopy(src.disc, dest, discSkip)) + missing(planCopy(src.hdd, destHdd, hddSkip));
  const uni = store('uniforms', data).manifest<{ files: Record<string, { bytes: number }> }>();
  const uniformBytes = uni ? Object.values(uni.files).reduce((a, f) => a + f.bytes, 0) : 0;
  // content: uniforms + what the archive steps append (grown bigfiles, appended fields), measured on the test copy
  return { copy, content: uniformBytes + 400 * 1048576, backups: 700 * 1048576 };
}

// ---- uninstall-config ----------------------------------------------------------------------------------------------
function uninstallConfig(src: Source, changes: Changes, names: string[]) {
  const g = changes.read(src.gamesYml), r = removeGame(g, TARGET.serial);
  if (r.removed) changes.write(src.gamesYml, r.text, { what: `${TARGET.serial} line removed` }); else say(`  ${src.gamesYml}: no ${TARGET.serial} line`);
  const pf = path.join(src.rpcs3, 'patches', 'imported_patch.yml'), cf = path.join(src.rpcs3, 'config', 'patch_config.yml');
  const u = unlistPatches(changes.read(pf), SOURCE.ppuHash, names, TARGET);
  if (u.removed.length || u.unlisted.length) changes.write(pf, u.text, { what: `${u.removed.length} entries removed, ${u.unlisted.length} kept for other games` }); else say(`  ${pf}: nothing listed for ${TARGET.serial}`);
  const d = disablePatches(changes.read(cf), SOURCE.ppuHash, names, TARGET);
  if (d.changed.length) changes.write(cf, d.text, { what: `${d.changed.length} switches for ${TARGET.serial} removed` }); else say(`  ${cf}: no switches for ${TARGET.serial}`);
  say(`  Not touched: the copy, dev_hdd0/game/${TARGET.serial}, its saves and config_${TARGET.serial}.yml. Delete them by hand if you want them gone.`);
}

// ---- main ----------------------------------------------------------------------------------------------------------
export async function main(argv: string[]): Promise<void> {
  say(`${TARGET.title} installer ${version}: a ${ID.wordSentence} football mod for ${SOURCE.title} (PS3) in RPCS3`);
  const o = parseArgs(argv);
  if (o.help) { say(HELP); return; }
  if (o.dryRun) say('DRY RUN: nothing will be changed.');
  say();
  const patches = loadPatches();
  const src = await chooseRpcs3(o);
  say(`RPCS3:            ${src.rpcs3}`);
  say(`${SOURCE.title}: ${src.disc}`);

  // RPCS3 must be closed: it holds the game list and patch files, and may read the archives. (Tests on scratch copies
  // set D3_SCRATCH_TEST and may run while another RPCS3 is open, only for an RPCS3 folder inside a .scratch folder.)
  const scratchTest = process.env.D3_SCRATCH_TEST === '1' && /[\\/]\.scratch[\\/]/.test(src.rpcs3);
  const running = scratchTest ? false : isRunning('rpcs3.exe');
  if (running) { if (o.dryRun) say('NOTE: RPCS3 is running. A real install would stop here: close RPCS3 first.'); else stop('RPCS3 is running. Close RPCS3 (all its windows), then start the installer again.'); }
  else if (running === null) say('NOTE: could not check whether RPCS3 is running. Make sure it is closed.');

  const changes = new Changes(o.dryRun, stampNow(), say);
  if (o.uninstallConfig) {
    say(`\nTaking ${TARGET.title} (${TARGET.serial}) out of RPCS3's lists`);
    uninstallConfig(src, changes, [OWN_SAVES.name, ...patches.map((p) => p.name)]);
    finish(changes, o); return;
  }

  const bad = verifySource(src);
  if (bad.length) stop(`This is not a usable ${SOURCE.title} ${SOURCE.appVer} install:\n${bad.map((b) => `  - ${b}`).join('\n')}`);
  const differ: string[] = [];
  const eboot = ebootNote(src); if (eboot) differ.push(eboot);
  say(`Game files:       ${baseBySize(src)}; update ${SOURCE.appVer}`);
  if (o.checkBase) {
    const c = await detectBase(src);
    say(c.summary.split('\n').map((l) => `  ${l}`).join('\n'));
    say(`  Base: ${baseName(c.base)}`);
  }

  // default: where RPCS3's game list already has D3 Football, else a "D3 Football" folder next to the game folder
  const listed = findGame(fs.existsSync(src.gamesYml) ? fs.readFileSync(src.gamesYml, 'utf8') : null, TARGET.serial);
  const listedDir = listed && fs.existsSync(path.join(listed, 'PS3_GAME')) ? listed : null;
  const dest = path.resolve(o.dest ?? listedDir ?? path.join(path.dirname(src.disc), TARGET.title));
  const destHdd = path.join(src.hdd0, 'game', TARGET.serial);
  const inside = (a: string, b: string) => { const r = path.relative(b, a); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); };
  if (inside(dest, src.disc) || inside(src.disc, dest)) stop(`the copy may not be inside the original game folder or hold it: ${dest}`);
  if (o.fromStep > 1 && !o.resume) stop('--from-step needs --resume (it reuses an existing copy)');
  let resume = o.resume;
  const exists = [path.join(dest, 'PS3_GAME'), destHdd].filter((p) => fs.existsSync(p));
  if (exists.length && !resume) {
    if (o.dryRun) say(`NOTE: ${TARGET.title} is already installed (${exists.join(', ')}); a real run would update it.`);
    else if (o.yes || !process.stdin.isTTY) { say(`${TARGET.title} is already installed there: updating it.`); resume = true; }
    else {
      const a = (await ask(`\n${TARGET.title} is already installed at ${dest}.\nUpdate it (only what is missing or changed is written)? [Y/n] `)).toLowerCase();
      if (a && !a.startsWith('y')) stop('Cancelled. To install somewhere else, run again with --dest <folder>.');
      resume = true;
    }
  }

  // disk space, checked before anything is written
  const need = spaceNeeded(src, dest, destHdd, o.data);
  const backupBase = process.env.D3_BACKUP_ROOT || path.join(process.env.LOCALAPPDATA || os.homedir(), ID.toolName, 'backups');
  const destDrive = path.parse(path.resolve(dest)).root.toLowerCase(), backupDrive = path.parse(path.resolve(backupBase)).root.toLowerCase();
  const onDest = need.copy + need.content + (destDrive === backupDrive ? need.backups : 0), free = freeOn(dest);

  say(`\n${TARGET.title} will be installed as a separate game (title id ${TARGET.serial}); your ${SOURCE.title} is not changed.`);
  say(`  Game folder:    ${dest}`);
  say(`  Game data:      ${destHdd}`);
  say(`  Disk space:     about ${gb(onDest)} on ${destDrive.toUpperCase()}${free !== null ? ` (${gb(free)} free)` : ''}${destDrive !== backupDrive ? `, and ${gb(need.backups)} for backups on ${backupDrive.toUpperCase()}` : ''}`);
  say(`  Backups:        ${backupBase}`);
  if (free !== null && free < onDest) stop(`Not enough free disk space: about ${gb(onDest)} is needed on ${destDrive.toUpperCase()}, ${gb(free)} is free. Free some space or choose another folder with --dest.`);
  const steps = STEPS.filter((s) => s.n >= o.fromStep);
  say(`\n${o.dryRun ? 'Plan' : 'Steps'}:`); for (const s of steps) say(`  ${String(s.n).padStart(2)}. ${s.title}`);
  if (!o.dryRun && !o.yes) { const a = (await ask('\nInstall now? [Y/n] ')).toLowerCase(); if (a && !a.startsWith('y')) stop('Cancelled. Nothing was changed.'); }

  const backupRoot = path.join(backupBase, changes.stamp);
  const backupDir = (what: string) => { const d = path.join(backupRoot, what); if (!o.dryRun) { fs.mkdirSync(d, { recursive: true }); backupsUsed.add(d); } return d; };
  const confirm = async (q: string) => { if (o.yes || o.dryRun || !process.stdin.isTTY) return false; const a = (await ask(`${q} [y/N] `)).toLowerCase(); return a.startsWith('y'); };
  const ctx: Ctx = { src, dest, destHdd, dry: o.dryRun, changes, patches, say, payload: (step) => store(step, o.data), backupDir, force: o.force, user: o.user, rosterPrefix: o.rosterPrefix, differ: (s) => { differ.push(s); }, confirm };
  for (const s of steps) {
    say(`\n[${s.n}/${STEPS.length}] ${s.title}`);
    try { await s.run(ctx); } catch (e) {
      if (e instanceof StepRefused) { finish(changes, o); stop(`Stopped at step ${s.n}: ${e.message}\nFix that, then run the installer again (it continues where it stopped).`); }
      throw e;
    }
  }
  finish(changes, o);
  say(`\n${differ.length ? 'Differences from the game files this mod was built from (the FCS mod for NCAA Football 14):' : 'Your game files matched the ones this mod was built from.'}`);
  for (const d of differ) say(`  - ${d}`);
  if (!o.dryRun) {
    say(`\nDone. Open RPCS3: "${TARGET.title}" is in the game list. Double-click it to play.`);
    say(`  Game folder: ${dest}`);
    say(`  Your ${SOURCE.title} and its saves were not changed.`);
  }
}
const backupsUsed = new Set<string>();
function finish(changes: Changes, o: Opts) {
  if (o.dryRun) return;
  const dirs = [...backupsUsed].filter((d) => fs.readdirSync(d).length);
  if (!changes.backups.length && !dirs.length) return;
  say(`\nBackups of what was changed:`);
  for (const b of changes.backups) say(`  ${b}`);
  for (const d of dirs) say(`  ${d}${path.sep}`);
}

// started by double-click (the exe with no options): keep the window open at the end
const holdWindow = async () => { if (inExe() && process.argv.length <= 2 && process.stdin.isTTY) { try { await ask('\nPress Enter to close.'); } catch { /* no console */ } } };
main(process.argv.slice(2)).then(async () => { await holdWindow(); rl?.close(); }, async (e: unknown) => {
  console.error(`\n${e instanceof Stop ? e.message : e instanceof Error ? e.stack ?? e.message : String(e)}`);
  process.exitCode = 1;
  await holdWindow(); rl?.close();
});
