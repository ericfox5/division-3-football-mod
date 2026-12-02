# Uniform generator (d3-uniforms)

Builds a placeholder uniform set for each Division III team from one CSV row: a helmet, a dark home jersey, a white
away jersey, home and away pants, and the team's `<SLOT>_Pack0_MixAndMatch.XML`. Everything is painted onto stock
NCAA Football 14 art. No FCS-mod or CFBR art is used.

The tools only read the game archive. They write to `.build/uniforms` and nowhere else: no game folder, DLC folder,
save or RPCS3 file. Installing the output is a separate step.

## Run

Node 24, no packages. You need an NCAA Football 14 `qkl_fe2ig.ast`. The default path is the D3 copy under
`~/Games/D3 Football`; set another with `--archive` or the `D3_ARCHIVE` environment variable.

```
node extract-stock.mjs [--archive <qkl_fe2ig.ast>] [--also <other copy>,...]   # stock scenes -> .build/uniforms/stock
node build-template.mjs                                                         # masks, shading, numbers, brands -> .build/uniforms/template
node d3-uniforms.mjs [teams.csv] [--only SLOT,SLOT]                             # sets -> .build/uniforms/out
node test.mjs                                                                   # byte-level checks of .build/uniforms/out
```

`find-donors.mjs` lists every uniform bigfile in an archive that is still EA's own packing, extracts it and decodes
it to PNG, with contact sheets in `.build/uniforms/donor-candidates`. That survey is how the donors below were picked.

Output, all in `.build/uniforms/out` (EA-derived art, never commit it):

- `<dlc folder>/<SLOT>_HELMET_2030_xxxx_big.ast`, `_JERSEY_2030_xxxxx` (two), `_PANTSX_2030_xxxxx` (one or two),
  plus `<SLOT>_Pack0_MixAndMatch.XML`.
- `previews/<SLOT>/*.png`, `contact-sheet.png`, and `manifest.json` (sha1 and size per file, parts per team).

## The D3 league run

The steps run in this order:

```
node map-research.mjs        # Rosters/d3-2026 research -> .build/uniforms/d3/d3-uniforms.csv, review.csv, skipped.csv
node d3-uniforms.mjs ../../.build/uniforms/d3/d3-uniforms.csv --out ../../.build/uniforms/d3/out
node test.mjs ../../.build/uniforms/d3/out
node check-names.mjs ../../.build/uniforms/d3/out --archive <a.ast,b.ast> --dlc <DLC dir,DLC dir>
```

`map-research.mjs` reads three research files:

- `research/d3-uniforms.csv`
- `research/d3-logos.csv`
- `control/slots.csv`, which gives each team's CSAT and conference. The conference becomes the folder `D3_DLC_<SHORT>`.

It skips the two finished teams: William Paterson (OLDDOM) and Saint Francis (WMICHI).

**Brand.** `other` (New Balance) and `unknown` paint no mark, and neither does a low-confidence brand.

**Helmet logo.** The team logo is used unless the research calls the mark a letter mark or wordmark. Those become
`text:` marks in the stock block font, using the quoted or capitalised letters with the colour and outline words of the
description.

**Free text.** Helmet and pants stripes marked "other" are read from the notes. Jersey trim text becomes a sleeve
style, a trim colour and a collar colour.

**Defaults.** Blank or unusable fields fall back to defaults built from the team colours.

**Review.** Every fallback, interpretation and override is a line in `review.csv`, whose `kind` column says which.

Per-team corrections go in `divisions/<key>/data/uniform-overrides.csv` (team, column, value, reason), never in code.

The generator draws a contrasting outline round a helmet logo when 30% or more of its ink is near the shell colour. It
writes `contact-<folder>.png` per conference folder.

### Gloves

Every set defines its own glove parts. They are the stock Air Force 2013 pair from `qkl_misc.ast`
(`AIRFOR_GLOVES_2013_BLUE`), recoloured with its swoosh replaced by the team's brand mark:

- **Home** (and any alternate official): gloves in the home jersey colour.
- **Away:** white gloves.

The reason: with no glove parts in our XML, the game used the glove parts of the FCS mod's archive XML for the slot.
On 2026-11-30 Wisconsin-Eau Claire (COLORA) crashed on `SACSTX_GLOVES_HORNET_*`, which that XML names but which no
longer exist.

The glove donor's provenance is weaker than the others:

- It has 4-byte TOC fields, as 119 of the 127 stock gloves in `qkl_misc` do.
- Its evidence is that it is byte-identical in all four archive copies and every entry is named for its scene.

### Conference patches

Research columns used when present (Division II has them): `helmet_mark_file` (the helmet mark itself, a file in the
roster folder; blank = no decal) replaces the description-based logo choice, and `helmet_finish` sets the finish
(`data/helmet-finish.csv` still overrides it). A chest text written for both jerseys ("CHARGERS (home); HILLSDALE
(away)") uses the home text. Part names carry `identity.uniformYear` (D3 2030, D2 2031). Before a division's game copy
exists, stock art and checks read the base game's archive (`paths.baseGame`).

Patch modes: `ink` (default), `silhouette`, and `light` (the light parts are the patch: badge marks with bright letters
on a dark disc, e.g. Gulf South). One-line wordmarks (wider than 2.5:1) may use 30% more width.

Each team wears its real conference's logo (`control/slots.csv`, through the conference list of `divisions/<key>/division.json`) on the left chest. At-large
teams have none.

- **Placement:** the patch mirrors the brand mark across the front's centre line, as in the FCS generator. It fits
  50 x 38 px, with its bottom no lower than y 1601, which keeps it clear of the raised chest wordmark.
- **Colour:** one colour, the same one the brand mark uses. That is the FCS rule for one-colour patches (they took the
  UA logo's colour).
- **Ink mode:** the logo's dark or saturated parts become the patch and white parts are knocked out, so badge marks
  keep their letters.

`add-patch.mjs` does the same for finished jerseys this generator did not make (the WPU port). It writes patched copies.

### Other tools

- **`audit-slots.mjs`** decodes the archive's own `<SLOT>_MIXANDMATCH` for every slot we dress and lists each part with
  where it resolves. It fails if any official we declare leaves a part type open, because that type would fall through
  to the archive's parts. Output: `audit-slots.csv`.
- **`add-gloves.mjs`** adds glove parts to a set this generator did not make. It writes the glove bigfiles and a
  patched XML copy and leaves the original set untouched.
- **`divisions/<key>/data/uniform-custom-sets.csv`** holds hand-designed rows that replace the research mapping. Saint Francis's set is one:
  - a side decal (`helmet_decal`);
  - an alternate helmet and jersey worn as `Alt #1`;
  - chest bands;
  - a spare pants colour on no official row (`extra_pants`).

`check-names.mjs` fails on any bigfile or entry name that already exists in an archive, in a bigfile inside one, or in a
DLC folder. It only reports XML names that also exist elsewhere: an XML's name is fixed by its slot, so the rule there is
that `FCS_DLC_*` folders must not be installed beside the D3 set.

## Donors and why they are stock

| Part | Stock entry | What is removed |
| --- | --- | --- |
| Helmet | `NOTDAM_HELMET_2013_GOLD` (#1740) | Two rear leprechaun stickers, IRISH on both bumper textures. The metallic-gold shell materials are set to the gloss values that Georgia 2007 and Ohio State 2011 share. |
| Jersey (dark and white) | `D1AANW_JERSEY_2007_GREEN` (#1094), the 2007 generic "FCS Northwest" | Nothing: plain body, no marks. The white jersey is the same template repainted. |
| Pants | `D1AAWX_PANTSX_2007_WHITE` (#2010), the 2007 generic "FCS West" | Two purple side pinstripes, the black hem flare and the purple belt. |

Evidence, written to `.build/uniforms/stock/provenance.json`:

1. **EA packing.** EA's packer writes the narrowest TOC fields that fit (3-byte or 2-byte offsets and sizes, header
   words such as `0x03080100/0x303`). Every community tool, including `codec.cjs`, writes 4-byte fields
   (`0x04080100/0x404`). Of 1,456 uniform bigfiles in the D3 copy's archive, 225 still have narrow fields. All donors
   and geometry sources come from those 225.
2. **Names match.** Every entry inside the donor is named for the donor's scene. The one exception is ND's shared
   `NOTDAM_METALLICPATTERN_NORM` sparkle map. The archive resolves `<SCENE>_BIG` to that exact entry.
3. **Same bytes in every copy.** Each extracted bigfile is byte-identical (sha1) in four archive copies on this PC:
   the D3 copy, `E:\fcs`, the RPCS3 0.0.32 disc copy and `Desktop\FCS\FCS`. Each of those carries different mod work,
   so these entries were never touched.

The FCS notes found some generic-slot names in the modded archive pointing at other teams' art. The donors here were
checked by decoding them (`template/review-donors.png`). Their content matches their names.

The vanilla `D1AANW_MIXANDMATCH` XML has been overwritten in every copy found. Its `uvSet`/`decalUV` therefore come
from the sibling 2007 generic `D1AAWX` XML (same template): `uvSet 2`, `decalUV -0.096,0.281,0.07,0.035`, set in
`src/donors.mjs`. **This needs an in-game check** of where names and numbers land.

## Region masks (template)

`build-template.mjs` derives these from the art by thresholding, flood fill, morphology and distance transforms. It
writes PNGs plus `template.json` (boxes, key colours, sources) and review sheets `review-masks.png`,
`review-numbers.png` and `review-donors.png`.

**Helmet** (1024x512):

- Shell: a flood fill over painted, shell-coloured pixels.
- Bumper: the large alpha-0 sticker at the bottom middle.
- Erased stickers.
- Shading map.
- Centre stripe path: the skeleton of Georgia 2007's white stripe. Each pixel stores its distance from the stripe's
  centreline, legs cut flat at their feet. Stripes of any pattern are painted symmetrically about it, up to 63 px
  from the centre.
- Side logo boxes: Georgia's two G ovals.
- High-resolution bumper (`HELMETRIDDELLBAKED_COL`, 512x512): a shell-colour strip, then front and back lettering
  areas. Their boxes come from Georgia's GEORGIA / DAWGS.
- The facemask is a material, not a texture: `facemask_mat baseColor`, which ND 2013's scene has and the 2007
  helmets do not.

**Jersey** (1024x2048):

- Holes, shading, the sleeve block and stripe zone, and the body.
- Collar ring: Utah 2007's red collar.
- Three sleeve stripe styles, each split into two colour layers:
  - `ohio`: Ohio State 2007's three stripes.
  - `single`: D1AASE 2007's tapered stripe.
  - `outlined`: D1AAWX 2007's wide stripe with pinline.
- Boxes measured on stock jerseys of this template:
  - Chest wordmark: centre (511,1633), from Minnesota 2008, Utah 2007 and Ole Miss 2013.
  - Brand mark: centre (604,1582), from Nike on Ohio State 2007 and UA on Utah 2007.
  - Conference patch: the brand box mirrored.
- Numbers and names are decals with no region in the colour texture.

**Pants** (2048x1024):

- The pinstripe lines, and the band between them row by row (carried up to the waistband).
- A centre line, the belt, and the black hem flare (its shading is inpainted from the surrounding fabric).
- Brand box: centre (745,186), from Nike on Arkansas 2008, UA on Utah 2007 and adidas on FAU 2010.
- Hip logo box: centre (1305,186).

Cuffs and sleeve-end trim are **not** separate masks. The stock jerseys of this template show no consistent cuff
band, so trim colour is carried by the sleeve stripes and the collar.

## Number styles

Each style is a stock `_NUMS_DECAL` sheet (256x4096 DXT5), split into coverage and outline share so any fill and
outline colours can be applied. Each comes with the matching `_NAME_DECAL` name font and its `_NAME` kerning table.

| Style | Stock entry | Notes |
| --- | --- | --- |
| `block` | `D1AANW_JERSEY_2007_GREEN` | One colour. A 6 px outline is grown when an outline colour is given. |
| `block-outline` | `FAUXXX_JERSEY_2010_BLUE` | Square block, thin outline. |
| `varsity` | `UTAHXX_JERSEY_2007_BLACK` | Rounded varsity block, outlined. |
| `modern` | `COLOST_JERSEY_2013_WHITE` | Angular, outlined. |

Chest wordmarks, helmet lettermarks (`helmet_logo` = `text:ABC`) and bumper lettering use the style's name font.

## Brand marks

| Brand | Art | Placement |
| --- | --- | --- |
| `nike` | `football-sim-project/archive/logos/brands/nike.png` (Wikimedia, see its SOURCES.txt) | Jersey right chest and left hip, in one colour picked to contrast. |
| `adidas` | same folder, the three bars only | Same placement. |
| `ua` | Cut as a coverage mask from the stock `UTAHXX_PANTSX_2007_RED` | Same placement. No UA file exists in `archive/logos/brands`. |
| `other` | none | No mark. |

If a mark's file is missing, the generator draws a neutral placeholder shape and prints FLAG.

## CSV columns

Required: `slot` (TEAM.CSAT, 6 characters) and `primary`. Everything else is optional. Colours are `#RRGGBB`.

| Group | Columns |
| --- | --- |
| Team | `team`, `dlc_folder`, `secondary`, `third` |
| Helmet | `helmet` (shell colour), `helmet_logo` (PNG path relative to the CSV, or `text:XYZ`), `helmet_logo_facing` (none, left, right: the art's direction; the other side is mirrored), `helmet_logo_scale`, `helmet_logo_outline`, `helmet_stripe` (none, single, double, triple, outlined, wide), `helmet_stripe_1`, `helmet_stripe_2`, `facemask`, `bumper`, `bumper_text_color`, `bumper_front`, `bumper_back` |
| Jerseys | `home_jersey` (must be dark), `away_jersey` (default white), `home_num_fill`, `home_num_outline`, `away_num_fill`, `away_num_outline`, `home_sleeve_1`, `home_sleeve_2`, `away_sleeve_1`, `away_sleeve_2`, `home_collar`, `away_collar`, `chest` (text or `logo:path`), `sleeve_stripe` (none, ohio, single, outlined) |
| Pants | `pants_home`, `pants_away`, `pants_stripe` (none, double, single, outlined, triple), `pants_home_stripe_1`, `pants_home_stripe_2`, `pants_away_stripe_1`, `pants_away_stripe_2`, `belt`, `pants_logo` (`helmet` or a PNG) |
| Style | `brand` (nike, ua, adidas, other), `number_style` (block, block-outline, varsity, modern) |

Defaults pick the first team colour that contrasts with the ground, else white or black. `samples/d3-uniforms-sample.csv`
holds six made-up sets that cover every brand and number style.

## Naming and XML

Part names keep the donor's length because scenes embed texture paths: `<SLOT>_HELMET_2030_` + 4 characters,
`<SLOT>_JERSEY_2030_` / `<SLOT>_PANTSX_2030_` + 5. The year is 2030 because no stock part uses it (stock is 1930-2013)
and the FCS project's generator already uses 2026 in the FCS mod's DLC folders; `check-names.mjs` verifies no clash. The XML follows the FCS generator's `xml()`: Home and Away
officials, the dark jersey Home and the white one Away, and generic socks and shoes from the archive. Identical home
and away pants become one part.

## Needs an in-game check

- Jersey `uvSet`/`decalUV`: where the number and name decals land.
- The gloss values on ND's 2013 shell: ND's own sparkle map is kept, at Georgia's low strength.
- Whether `D3_DLC_*` folders are scanned. Only `FCS_DLC_*` is proven; this is Phase 0 item 4.
- How the helmet stripe reads where the two halves meet at the front, and how big the side logos are (1.45x
  Georgia's ovals).
- Brand mark size on the jersey (about 46x28 px on a 1024x2048 texture, Nike-sized).
