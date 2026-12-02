// League data of the division (divisions/<key>/division.json and its data CSVs, read through tools/division): the
// conference list, the layouts, the abbreviations (TSNA) and the name shortenings used where a school name does not fit
// its TEAM field. Everything a build produced from it is listed for human review (control\review-*.csv).
import { loadDivision } from '../division/division.mjs';

export const DIV = loadDivision();
// Conference (as written in the team list's selected_as) -> short name for CONF.CNAM (20 bytes) and the key used in the
// layouts. Order = the config's order (strength order); the at-large group, when the division has one, comes last.
export const CONFERENCES: { key: string; csv: string; cnam: string }[] = DIV.groups.map((g) => ({ key: g.key, csv: g.name, cnam: g.cnam }));
export const AT_LARGE_KEY: string | null = DIV.atLarge?.key ?? null;

// A layout puts every conference on a CONF slot (CGID) and optionally on a division (DGID, an existing DIVI row of
// that CGID). Several conferences may share a slot only as its two divisions. DGID 30 = no division (as in the base).
// Layouts are written in division.json ("layouts"); the notes on why the Division III ones look as they do:
// * slots12 (default): only the 12 conference slots the dynasty template (qkl_misc.ast entry 90790d429152c000) has
//   schedule rows for: CSST (12 rows, full) covers CGID 0,1,2,3,4,5,7,9,10,11,13,14; SCRT (192 = 12 x 16) and CNFR
//   (180 = 12 x 15). More groups than slots means two groups share a slot as its divisions: the slots whose template
//   schedule style already wants divisions (CSST "EvenDivsProtectedRivalsStyle" on 0 and 11).
// * brief14: one conference per CGID 0..13. CGID 6, 8 and 12 are FCS-league placeholders (CONF.LGID 1) with no
//   CSST/SCRT/CNFR rows in the dynasty template; the tool sets their LGID to 0. Built only for an in-game test.
// A member with "division" is one of its conference's own divisions (the teams whose notes say division=<name>).
export interface Slot { cgid: number; cnam: string; members: { key: string; dgid: number; division?: string }[]; atLarge?: boolean }
export interface Layout { name: string; note: string; cgidNote?: string; cgidRange?: [number, number] | null; slots: Slot[] }
export const DEFAULT_LAYOUT = DIV.defaultLayout;
export const LAYOUTS: Record<string, Layout> = Object.fromEntries(DIV.layoutNames.map((n) => [n, DIV.layout(n)]));

// TSNA (7 bytes in the DB; kept to 2-4 characters): data/abbreviations.csv. Every one is reviewed by hand
// (control\review-abbreviations.csv).
export const ABBR: Record<string, string> = DIV.map('abbreviations', 'team', 'abbr');

// Shorter forms for names longer than their field (TDNA 22 bytes, TLNA 17): data/short-names.csv. A name that is
// still too long after this is cut to the field and reported as a truncation.
const shortOf = (field: string) => Object.fromEntries(DIV.table('short-names').filter((r) => r.field === field).map((r) => [r.team!, r.value!]));
export const SHORT_TDNA: Record<string, string> = shortOf('TDNA');
export const SHORT_TLNA: Record<string, string> = shortOf('TLNA');

// Ported teams keep fixed slots (division.json "ported"; none is fine).
export const FIXED_SLOTS: { team: string; csat: string; why: string }[] = (DIV.ported ?? []).map((p) => ({ team: p.team, csat: p.csat, why: p.why }));

// The 126 real team slots (TEAM.TTYP 0) and the rows that must not change.
export const REAL_TGIDS = [...Array.from({ length: 115 }, (_, i) => i + 1), 143, 144, 181, 211, 218, 229, 230, 232, 233, 234, 235];
export const GENERIC_TGIDS = [160, 161, 162, 163, 164];
export const TMCC_TEXT = DIV.identity.teamClassText; // TEAM.TMCC (23 bytes): the base has "D1-AA Football" on every real row

// Dynasty-template schedule styles (CSST.STNA, 41 bytes). The 1.02 ELF names nine styles (strings at 0x174df14 and
// 0x1881720): NoDivsAllConfOppsPlayedStyle, NoDivsRotatingGamesStyle, NoDivsProtectedRivalsStyle,
// NoDivsMiniConfForcedFcsGamesStyle, EvenDivsProtectedRivalsStyle, EvenDivsNoProtectedRivalsStyle,
// EvenDivsProtectedRivalsLessConfGamesStyle, EvenDivsOverlappingGamesStyle, UnevenDivsStyle. None says anything about a
// title game; in the FCS dynasties only the slots with divisions played one. '' = no style (Independents, as in the
// template). RVPF (protected-rival flag) is set to 0 everywhere since CNFR's rival pairs are cleared.
export const KNOWN_STYLES = [
  'NoDivsAllConfOppsPlayedStyle', 'NoDivsRotatingGamesStyle', 'NoDivsProtectedRivalsStyle', 'NoDivsMiniConfForcedFcsGamesStyle',
  'EvenDivsProtectedRivalsStyle', 'EvenDivsNoProtectedRivalsStyle', 'EvenDivsProtectedRivalsLessConfGamesStyle', 'EvenDivsOverlappingGamesStyle', 'UnevenDivsStyle',
];
// per layout: CGID -> style, from each slot's "style" in division.json (a layout without styles cannot build a template)
export const SCHEDULE_STYLES: Record<string, Record<number, string>> = Object.fromEntries(DIV.layoutNames
  .map((n) => [n, DIV.layout(n).slots] as const).filter(([, slots]) => slots.every((s) => s.style !== undefined))
  .map(([n, slots]) => [n, Object.fromEntries(slots.map((s) => [s.cgid, s.style!]))]));
// CNFR rows per conference are RUID 2..16; RUID 6..12 hold protected-rival TGID pairs (still the stock FBS crossover
// rivals in the FCS build, e.g. CGID 0: 13/108, 21/31, 28/49, 47/107, 63/62, 109/24, 77/88 = BC-VT, Clemson-GT, FSU-Miami,
// Maryland-Virginia, NC State-UNC, Wake-Duke, Pitt-Syracuse). The other RUIDs are left as they are (meaning unknown;
// RUID 5 CRV1 looks like the title-game site SGID, 1023 = higher seed hosts).
export const RIVAL_RUIDS = [6, 7, 8, 9, 10, 11, 12];
