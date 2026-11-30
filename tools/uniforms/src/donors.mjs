// The stock NCAA Football 14 art this tool builds on. Every entry is read from the game archive by name (FNV-1a 64 of
// "<SCENE>_BIG") and checked to be EA's own packing (see README, Donor provenance) before use.
export const DONORS = {
  helmet: 'NOTDAM_HELMET_2013_GOLD',   // plain metallic-gold shell: no side logos, no stripe; IRISH bumper + rear leprechaun stickers erased
  jersey: 'D1AANW_JERSEY_2007_GREEN',  // the 2007 generic "FCS Northwest" dark jersey: plain body, no marks at all
  pants: 'D1AAWX_PANTSX_2007_WHITE',   // the 2007 generic "FCS West" white pants: two side pinstripes + belt, no marks
  gloves: 'AIRFOR_GLOVES_2013_BLUE',   // Air Force 2013 gloves (qkl_misc.ast): plain white, one Nike swoosh per glove, erased
};
// Scenes that live in qkl_misc.ast (team gloves) rather than qkl_fe2ig.ast.
export const MISC_SCENES = new Set(['AIRFOR_GLOVES_2013_BLUE']);
// Geometry sources: stock art whose marks are reduced to masks (shape only; their colours are never used).
export const GEOMETRY = {
  helmetStripe: 'GEORGA_HELMET_2007_RED',     // the white centre stripe (arch) and the two side-logo ovals
  sleeveOhio: 'OHIOST_JERSEY_2007_RED',       // three-stripe sleeve band (two colours)
  sleeveSingle: 'D1AASE_JERSEY_2007_RED',     // one tapered sleeve stripe
  sleeveOutlined: 'D1AAWX_JERSEY_2007_BLACK', // wide sleeve stripe with a pinline
  collar: 'UTAHXX_JERSEY_2007_BLACK',         // the contrasting collar ring
  uaMark: 'UTAHXX_PANTSX_2007_RED',           // Under Armour mark (no UA art in archive/logos/brands)
};
// Helmet finishes: the shell material parameters of one stock helmet per finish (read by build-template.mjs).
export const FINISHES = {
  gloss: 'GEORGA_HELMET_2007_RED',        // the common gloss shell (18 stock helmets share it)
  metallic: 'FLORST_HELMET_2007_GOLD',    // vegas-gold metallic (21 stock gold helmets share it); colour terms re-tinted per team
  silver: 'OHIOST_HELMET_2007_SILVER',    // metallic silver (8 stock silver helmets): used for metallic grey / silver shells
  chrome: 'NOTDAM_HELMET_2012_GOLD',      // the strongest stock shine (ND 2012 gold): specular and reflection near 1 / 16
  matte: 'AIRFOR_HELMET_2012_GRAY',       // 2012-13 matte alternates (Air Force grey, Maryland black): low gain, reflect 0.2
};
// Number sheets (_NUMS_DECAL) + name fonts (_NAME_DECAL + _NAME kerning), all 256x4096 / 128x4096 DXT5.
export const NUMBER_STYLES = {
  block: { from: 'D1AANW_JERSEY_2007_GREEN', note: 'plain block, one colour (outline is added when asked for)' },
  'block-outline': { from: 'FAUXXX_JERSEY_2010_BLUE', note: 'square block with a thin outline' },
  varsity: { from: 'UTAHXX_JERSEY_2007_BLACK', note: 'rounded varsity block' },
  modern: { from: 'COLOST_JERSEY_2013_WHITE', note: 'modern angular, outlined' },
};
// Every stock scene the template needs (extract-stock.mjs pulls exactly these).
export const ALL_SCENES = [...new Set([...Object.values(DONORS), ...Object.values(GEOMETRY), ...Object.values(FINISHES), ...Object.values(NUMBER_STYLES).map((s) => s.from)])];
// Jersey XML parameters for this jersey template. The vanilla D1AANW XML is overwritten in every archive copy on this PC;
// these are its sibling's (D1AAWX_MIXANDMATCH, vanilla 2007, same template): needs an in-game check.
export const JERSEY_XML = { uvSet: 2, decalUV: '-0.09600000083,0.2809999883,0.0700000003,0.03500000015' };
// Gloss (non-metallic) shell values, identical in the stock Georgia 2007 and Ohio State 2011 helmet scenes.
export const GLOSS = { specColor: [0.784, 0.784, 0.784], metalSpecColor: [0.745, 0.745, 0.745], specGainPower: [5, 250], tileUV_sparkleStrength: [10, 10, 0.3],
  reflect_ScaleOffsetFresnelNightmult: [5, 0.4, 4, 0.8], metalSpecGainPower_xyDay_zwNight: [0.5, 20, 0.3, 1.2] };
