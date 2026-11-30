// Hand-made league data: conference short names, the two conference layouts, the 126 abbreviations (TSNA) and the
// name shortenings used where a school name does not fit its TEAM field. Everything here is for human review
// (control\review-*.csv list every value it produced).

// Conference (as written in d3-teams-locked.csv selected_as) -> short name for CONF.CNAM (20 bytes) and the 2-letter
// key used in the layouts below. Order = the locked list's strength order.
export const CONFERENCES: { key: string; csv: string; cnam: string }[] = [
  { key: 'WIAC', csv: 'Wisconsin Intercollegiate Athletic Conference', cnam: 'WIAC' },
  { key: 'ASC', csv: 'American Southwest Conference', cnam: 'ASC' },
  { key: 'CC', csv: 'Centennial Conference', cnam: 'Centennial' },
  { key: 'NESCAC', csv: 'New England Small College Athletic Conference', cnam: 'NESCAC' },
  { key: 'OAC', csv: 'Ohio Athletic Conference', cnam: 'OAC' },
  { key: 'MIAA', csv: 'Michigan Intercollegiate Athletic Association', cnam: 'MIAA' },
  { key: 'E8', csv: 'Empire 8', cnam: 'Empire 8' },
  { key: 'CCIW', csv: 'College Conference of Illinois and Wisconsin', cnam: 'CCIW' },
  { key: 'NJAC', csv: 'New Jersey Athletic Conference', cnam: 'NJAC' },
  { key: 'NCAC', csv: 'North Coast Athletic Conference', cnam: 'NCAC' },
  { key: 'SAA', csv: 'Southern Athletic Association', cnam: 'SAA' },
  { key: 'NEWMAC', csv: "New England Women's and Men's Athletic Conference", cnam: 'NEWMAC' },
  { key: 'PAC', csv: "Presidents' Athletic Conference", cnam: "Presidents' AC" },
  { key: 'AL', csv: 'at-large', cnam: 'Independents' },
];

// A layout puts every conference on a CONF slot (CGID) and optionally on a division (DGID, an existing DIVI row of
// that CGID). Several conferences may share a slot only as its two divisions. DGID 30 = no division (as in the base).
export interface Slot { cgid: number; cnam: string; members: { key: string; dgid: number }[] }
export interface Layout { name: string; note: string; slots: Slot[] }
const one = (cgid: number, key: string): Slot => ({ cgid, cnam: CONFERENCES.find((c) => c.key === key)!.cnam, members: [{ key, dgid: 30 }] });

export const LAYOUTS: Record<string, Layout> = {
  // Default. Only the 12 conference slots the dynasty template (qkl_misc.ast entry 90790d429152c000) has schedule
  // rows for: CSST (12 rows, full) covers CGID 0,1,2,3,4,5,7,9,10,11,13,14; SCRT (192 = 12 x 16) and CNFR (180 =
  // 12 x 15). 13 conferences + the at-large group are 14 groups, so two slots carry two conferences as divisions: the
  // two slots whose template schedule style already wants divisions (CSST "EvenDivsProtectedRivalsStyle" on 0 and 11,
  // the FCS build's CAA 7+7 and SWAC 6+6, the only slots that played a title game in week 16 together with Big Sky).
  slots12: {
    name: 'slots12',
    note: 'the 12 schedulable slots; ASC+SAA and Empire 8+NEWMAC share a slot as divisions',
    slots: [
      { cgid: 0, cnam: 'ASC-SAA', members: [{ key: 'ASC', dgid: 6 }, { key: 'SAA', dgid: 7 }] },
      one(1, 'NJAC'), one(2, 'WIAC'), one(3, 'CC'), one(4, 'NESCAC'), one(5, 'AL'), one(7, 'OAC'), one(9, 'MIAA'),
      one(10, 'CCIW'),
      { cgid: 11, cnam: 'Empire 8-NEWMAC', members: [{ key: 'E8', dgid: 4 }, { key: 'NEWMAC', dgid: 5 }] },
      one(13, 'PAC'), one(14, 'NCAC'),
    ],
  },
  // The brief's layout: 13 conferences on CGID 0..13 except 5, at-large on 5 (Independents). CGID 6, 8 and 12 are
  // FCS-league placeholders (CONF.LGID 1, "Division1/10/8") with no CSST/SCRT/CNFR rows in the dynasty template; the
  // tool sets their LGID to 0. Built for the in-game test of whether those slots can hold a conference at all.
  brief14: {
    name: 'brief14',
    note: 'one conference per CGID 0..13 (6, 8, 12 are unproven FCS-league slots), at-large on 5',
    slots: [
      one(0, 'WIAC'), one(1, 'ASC'), one(2, 'CC'), one(3, 'NESCAC'), one(4, 'OAC'), one(5, 'AL'), one(6, 'MIAA'),
      one(7, 'E8'), one(8, 'CCIW'), one(9, 'NJAC'), one(10, 'NCAC'), one(11, 'SAA'), one(12, 'NEWMAC'), one(13, 'PAC'),
    ],
  },
};

// TSNA (7 bytes in the DB; kept to 2-4 characters). Every one is a guess for review (control\review-abbreviations.csv).
export const ABBR: Record<string, string> = {
  'Wisconsin-Eau Claire': 'UWEC', 'Wisconsin-La Crosse': 'UWL', 'Wisconsin-Oshkosh': 'UWO', 'Wisconsin-Platteville': 'UWP',
  'Wisconsin-River Falls': 'UWRF', 'Wisconsin-Stevens Point': 'UWSP', 'Wisconsin-Stout': 'UWS', 'Wisconsin-Whitewater': 'UWW',
  'East Texas Baptist': 'ETBU', 'Hardin-Simmons': 'HSU', 'Howard Payne': 'HPU', 'Mary Hardin-Baylor': 'UMHB', 'McMurry': 'MCM', 'Schreiner': 'SCHR',
  'Carnegie Mellon': 'CMU', 'Dickinson': 'DICK', 'Franklin & Marshall': 'F&M', 'Gettysburg': 'GBRG', 'Johns Hopkins': 'JHU',
  'McDaniel': 'MCD', 'Muhlenberg': 'MUHL', 'Ursinus': 'URS',
  'Amherst': 'AMH', 'Bates': 'BATE', 'Bowdoin': 'BOW', 'Colby': 'COLB', 'Hamilton': 'HAM', 'Middlebury': 'MIDD', 'Trinity (CT)': 'TRIN',
  'Tufts': 'TUFT', 'Wesleyan': 'WES', 'Williams': 'WILL',
  'Baldwin Wallace': 'BW', 'Capital': 'CAP', 'Heidelberg': 'HEID', 'Marietta': 'MAR', 'Mount Union': 'MTU', 'Muskingum': 'MUSK',
  'Ohio Northern': 'ONU', 'Otterbein': 'OTT', 'Wilmington': 'WILM',
  'Adrian': 'ADR', 'Albion': 'ALB', 'Alma': 'ALMA', 'Calvin': 'CALV', 'Hope': 'HOPE', 'Kalamazoo': 'KZOO', 'Olivet': 'OLIV', 'Trine': 'TRNE',
  'Alfred': 'ALF', 'Alfred State': 'ALFS', 'Brockport': 'BRPT', 'Cortland': 'CORT', 'Hartwick': 'HART', 'Morrisville': 'MORR',
  'St. John Fisher': 'SJF', 'Utica': 'UTI',
  'Augustana (IL)': 'AUG', 'Carroll (WI)': 'CARR', 'Carthage': 'CART', 'Elmhurst': 'ELM', 'Illinois Wesleyan': 'IWU', 'Millikin': 'MILL',
  'North Central (IL)': 'NCC', 'North Park': 'NPU', 'Wheaton (IL)': 'WHE',
  'Christopher Newport': 'CNU', 'Kean': 'KEAN', 'Montclair State': 'MSU', 'Rowan': 'ROW', 'Salisbury': 'SAL', 'TCNJ': 'TCNJ',
  'Vermont State Castleton': 'VTSU', 'William Paterson': 'WPU',
  'DePauw': 'DPU', 'Denison': 'DEN', 'John Carroll': 'JCU', 'Kenyon': 'KEN', 'Oberlin': 'OBER', 'Ohio Wesleyan': 'OWU', 'Wabash': 'WAB',
  'Washington (St. Louis)': 'WUSL', 'Wittenberg': 'WITT', 'Wooster': 'WOO',
  'Berry': 'BERR', 'Centre': 'CENT', 'Maryville (TN)': 'MVC', 'Millsaps': 'MILS', 'Rhodes': 'RHOD', 'Sewanee': 'SEW', 'Southwestern': 'SWU',
  'Trinity (TX)': 'TRTX',
  'Coast Guard': 'CGA', 'MIT': 'MIT', 'Merchant Marine': 'USMM', 'Norwich': 'NOR', 'SUNY-Maritime': 'SUNM', 'Salve Regina': 'SRU',
  'Springfield': 'SPR', 'WPI': 'WPI',
  'Allegheny': 'ALLG', 'Bethany': 'BETH', 'Case Western Reserve': 'CWRU', 'Geneva': 'GEN', 'Grove City': 'GCC', 'Hiram': 'HIR',
  'Saint Francis': 'SFU', 'St. Vincent': 'SVC', 'Thiel': 'THL', 'Washington & Jefferson': 'W&J', 'Waynesburg': 'WAY', 'Westminster (PA)': 'WCPA',
  'Bethel': 'BTHL', 'Coe': 'COE', 'Concordia (Moorhead)': 'CORD', 'Endicott': 'END', 'Hampden-Sydney': 'H-SC', 'Hanover': 'HAN',
  'Hobart': 'HOB', 'Ithaca': 'ITH', 'Linfield': 'LIN', 'RPI': 'RPI', 'Randolph-Macon': 'RMC', "Saint John's (MN)": 'SJU',
  'Susquehanna': 'SUSQ', 'Wartburg': 'WART',
};

// Shorter forms for names longer than their field (TDNA 22 bytes, TLNA 17). A name that is still too long after this
// is cut to the field and reported as a truncation.
export const SHORT_TDNA: Record<string, string> = {
  'Wisconsin-Stevens Point': 'UW-Stevens Point',
  'Vermont State Castleton': 'Vermont St. Castleton',
};
export const SHORT_TLNA: Record<string, string> = {
  'Wisconsin-Eau Claire': 'UW-Eau Claire', 'Wisconsin-La Crosse': 'UW-La Crosse', 'Wisconsin-Platteville': 'UW-Platteville',
  'Wisconsin-River Falls': 'UW-River Falls', 'Wisconsin-Stevens Point': 'UW-Stevens Point', 'Wisconsin-Whitewater': 'UW-Whitewater',
  'East Texas Baptist': 'E. Texas Baptist', 'Mary Hardin-Baylor': 'M. Hardin-Baylor', 'Franklin & Marshall': 'Franklin&Marshall',
  'Christopher Newport': 'Chris. Newport', 'Vermont State Castleton': 'VTSU Castleton', 'Washington (St. Louis)': 'Washington (STL)',
  'North Central (IL)': 'North Central IL', 'Case Western Reserve': 'Case Western', 'Washington & Jefferson': 'Wash. & Jefferson',
  'Concordia (Moorhead)': 'Concordia (MN)',
};

// The two ported teams keep fixed slots (plan Phase 2 / Phase 5).
export const FIXED_SLOTS: { team: string; csat: string; why: string }[] = [
  { team: 'William Paterson', csat: 'OLDDOM', why: 'finished Xbox 360 art was made for the Old Dominion slot' },
  { team: 'Saint Francis', csat: 'WMICHI', why: 'its FCS-mod slot (TGID 113, CSAT WMICHI in BLUS31159-ROSTER-FCS2026)' },
];

// The 126 real team slots (TEAM.TTYP 0) and the rows that must not change.
export const REAL_TGIDS = [...Array.from({ length: 115 }, (_, i) => i + 1), 143, 144, 181, 211, 218, 229, 230, 232, 233, 234, 235];
export const GENERIC_TGIDS = [160, 161, 162, 163, 164];
export const TMCC_TEXT = 'D3 Football'; // TEAM.TMCC (23 bytes): the base has "D1-AA Football" on every real row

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
const RR = 'NoDivsAllConfOppsPlayedStyle';
export const SCHEDULE_STYLES: Record<string, Record<number, string>> = {
  slots12: {
    0: 'UnevenDivsStyle',                 // ASC 6 + SAA 8 (stock 2013 MAC was 7+6; FCS CAA 7+7 used EvenDivsProtectedRivals)
    11: 'EvenDivsNoProtectedRivalsStyle', // Empire 8 8 + NEWMAC 8, no protected rivals
    5: '',                                // Independents / at-large
    1: RR, 2: RR, 3: RR, 4: RR, 7: RR, 9: RR, 10: RR, 13: RR, 14: RR,
  },
};
// CNFR rows per conference are RUID 2..16; RUID 6..12 hold protected-rival TGID pairs (still the stock FBS crossover
// rivals in the FCS build, e.g. CGID 0: 13/108, 21/31, 28/49, 47/107, 63/62, 109/24, 77/88 = BC-VT, Clemson-GT, FSU-Miami,
// Maryland-Virginia, NC State-UNC, Wake-Duke, Pitt-Syracuse). The other RUIDs are left as they are (meaning unknown;
// RUID 5 CRV1 looks like the title-game site SGID, 1023 = higher seed hosts).
export const RIVAL_RUIDS = [6, 7, 8, 9, 10, 11, 12];
