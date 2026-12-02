// The division this installer is for: the "identity" block of divisions/<key>/division.json (title id, title, DLC
// folder prefix, names of the data folder and of the backups).
//   - in the exe: build.mjs puts the JSON text into the bundle (BUILD_DIVISION), so the exe is one division's;
//   - from source (tests, a dry run with node): read from divisions/<key>, key = the DIVISION environment variable
//     or "d3".
import fs from 'node:fs';
import path from 'node:path';

export interface DivisionIdentity {
  titleId: string; title: string; wordLong: string; wordShort: string; wordSentence: string;
  dlcPrefix: string; backupTag: string; installerExe: string; dataFolder: string; dataZip: string; toolName: string;
  /** the real-PS3 installer (installer/src/ps3); absent for a division without one */
  ps3?: { dataName: string; installerExe: string; installerBundle: string };
}
declare const BUILD_DIVISION: string | undefined;

function load(): { key: string; identity: DivisionIdentity } {
  if (typeof BUILD_DIVISION === 'string') return JSON.parse(BUILD_DIVISION) as { key: string; identity: DivisionIdentity };
  const key = process.env.DIVISION || 'd3';
  return JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', '..', 'divisions', key, 'division.json'), 'utf8')) as { key: string; identity: DivisionIdentity };
}
const d = load();
export const DIVISION_KEY = d.key;
export const ID: DivisionIdentity = d.identity;
if (!/^[A-Z]{4}[0-9]{5}$/.test(ID.titleId)) throw new Error(`division ${d.key}: title id "${ID.titleId}" must be 4 letters and 5 digits`);
/** DLC folder names of this division: <prefix><NAME>. */
export const DLC_FOLDER = new RegExp(`^${ID.dlcPrefix.replace(/[^A-Za-z0-9_]/g, '\\$&')}[A-Z0-9_]+$`);
