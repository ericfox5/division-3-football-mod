# D3 Football: a Division III mod for NCAA Football 14 (PS3, RPCS3)

Turns your own copy of **NCAA Football 14 for PS3** into **D3 Football**, a separate game with Division III college
football. Your NCAA Football 14 install and its saves are not changed.

**D3 Football 5.1** (244 teams) is the current version. One installer, D3.exe, puts it in RPCS3 or makes it for
a [real PS3 with HEN or CFW](#real-ps3-hen-or-cfw). New in 5.1: uniforms rebuilt for 179 teams. New in 5.0:
[Road to Glory](#road-to-glory), a career mode from high school to college, with a Transfer Portal to our other mods.

![Gameplay](docs/img/screens/01.png)

| Team select | On the field |
|---|---|
| ![Team select](docs/img/screens/02.png) | ![Gameplay](docs/img/screens/03.png) |

## What you get

- **244 Division III teams** in 22 whole conferences plus 55 independents, with names, colors and logos. 4.0 adds
  14 programs from the UMAC, the SCAC and USA South, and Keystone, as independents.
- **2026 rosters:** 90-man rosters and coaching staffs taken from the schools' own athletics sites.
- **Uniforms and home fields** for every team, in small-school stadiums. 5.1 rebuilds the uniforms of 179 teams
  from 2024-2026 photos: real matte, satin and metallic helmets, number outlines and sizes, outfitter marks where each
  brand puts them, more alternates, and helmets and pants you can pick in the uniform screen.
- **Dynasty:** the D3 conferences, the polls, ten conference title games and the D3 playoffs ("NCAA D3 First Round",
  "NCAA D3 Playoffs" and a title game at Salem Football Stadium).
- **Road to Glory** (new in 5.0): create a player at any position, play a high school season, sign with a D3 school
  and play his career season after season. Move him to another school, or to one of our other mods, through the
  **Transfer Portal**. See [Road to Glory](#road-to-glory).
- **The Gagliardi Trophy** instead of the Heisman in the end-of-season popup and coach goals, and a "Gagliardi
  Watch" on the ESPN tab, in the news and on the news ticker.
- **Create-A-Player** in Team Management, with every D3 school and any jersey number from 0 to 99.
- **Menus:** D3 conference logos, title, credits and loading screens, menu art and the game's icon in RPCS3.
- **Its own game:** D3 Football has its own title id (DIII00026) and its own saves. It can be installed next to
  [D2 Football](https://github.com/ericfox5/division-2-football-mod) and the [FCS mod](https://fcs-mod.online).
- **Built on 14Forever** by Fang, the engine that lets the game hold more than 126 teams. It comes with the download.

## What you need (RPCS3)

(For a real PS3, see [Real PS3 (HEN or CFW)](#real-ps3-hen-or-cfw).)

- Windows 10 or 11 and [RPCS3](https://rpcs3.net) with **NCAA Football 14 (BLUS31159)** and its **1.02 update**
  installed and working.
- The game can be unmodded or have College Football Revamped, 14Forever, the FCS mod or another mod on it. The
  installer reads only the parts of the game that mods leave alone and does not change your game. If it stops and
  says a game file is missing or changed, please open an issue.
- About 13 GB of free disk space for the game, plus about 14 GB for the data the installer downloads (about 15 GB
  from an unmodded game).

## Downloads

The [latest release](https://github.com/ericfox5/division-3-football-mod/releases/latest) has:

- **D3.exe**: the installer, for RPCS3 and for a real PS3. It downloads the game data itself: about 15.3 GB for a new
  install (16.6 GB from an unmodded game), about 0.8 GB to update 5.0, about 2.5-2.6 GB from 4.0.x and about 3.5 GB from
  3.0.x. The data files are in a separate `data-` release; you do not need to download them.
- **SHA256SUMS**: the checksum of D3.exe.

## Install (RPCS3)

1. Download **D3.exe** from the
   [latest release](https://github.com/ericfox5/division-3-football-mod/releases/latest).
2. Close RPCS3.
3. Double-click **D3.exe**, choose **RPCS3 on this PC** and press **Next**. If Windows says "Windows protected your PC", click **More info**, then
   **Run anyway**.
4. Choose your RPCS3 folder with **Browse...** if the installer did not find it.
5. Press **Install**. It downloads the game data, checks your files and builds the game. This takes several
   minutes plus the download.
6. Press **Finish**, open RPCS3 and start **D3 Football** from the game list.

Your NCAA Football 14 and its saves are not changed. Running D3.exe again repairs or finishes an install. The
downloaded files are not needed to play and may be deleted afterwards.

### Coming from D3 Football 5.0

Run the new D3.exe: it downloads about 0.8 GB and builds the new uniform patch from the one 5.0 installed. Your 5.0
dynasties and Road to Glory careers keep working and keep their save names. Dynasties and careers started before 5.1
keep the old team names in their menus (Salisbury "Seagulls", Crown "CROWN"); new ones get the fixes.

### Coming from D3 Football 4.0.x

Run the new D3.exe: it downloads only what changed. Your 4.0 dynasties keep working in 5.1 and keep their save names,
and so do your roster files. If you edited the roster file that came with D3 Football, the update leaves your file as
it is.

### Coming from D3 Football 3.0.x

D3.exe updates a 3.0.x install to 5.1. 4.0 and later keep their own dynasty and roster saves (`DIII00026-DYNA244-...`
and `DIII00026-ROS244-...`): your 3.0 dynasties and rosters (230 teams) stay on disk as they are, but 5.1 does not
show them. Start a new dynasty.

### Coming from D3 Football 2.0.x

D3.exe updates a 2.0.x install to 5.1. Your 2.0 dynasties and rosters (192 teams) stay on disk as they are, but 5.1
does not show them. Start a new dynasty.

### Coming from D3 Football 1.0.x

Dynasties and rosters from D3 Football 1.0.x (126 teams) do not work in 2.0 or later. Start a new dynasty. The 1.0.2
installer for RPCS3 is still in the [1.0.2 release](https://github.com/ericfox5/division-3-football-mod/releases/tag/v1.0.2).

## Road to Glory

Road to Glory is the third tile on the main menu, next to Play Now and Dynasty.

![Road to Glory on the main menu](docs/img/rtg/01-menu.jpg)

| | |
|---|---|
| ![Create a player and pick your high school](docs/img/rtg/02-create-player.jpg) | ![A high school game](docs/img/rtg/03-high-school.jpg) |
| ![Signing Day offers](docs/img/rtg/04-signing-day.jpg) | ![Playing as a kicker](docs/img/rtg/05-kicker.jpg) |
| ![Transfer Portal: Choose Your New School](docs/img/rtg/07-new-school.jpg) | ![Gagliardi Watch on the ESPN tab](docs/img/rtg/09-gagliardi-watch.jpg) |

**Start a career:**

1. On the main menu choose **Road to Glory**, then **Create New Player**.
2. Pick any position, kicker, punter and offensive line included. Under **Your School**, pick one of 64 made-up high
   schools; each has its own uniform and logo, and the preview shows your player in it.
   Kickers, punters and linemen play high school with ratings that fit the Tendency you pick here (Power, Balanced,
   Accurate; Run Block, Balanced, Pass Block), and start college with them.
3. Play your high school season. Good games earn recruiting points and scholarship offers.
4. On **Signing Day**, pick one of the D3 schools that offered you a roster spot and sign.
5. Play his college career week by week: practice, play the games and reach the goals for his position. Kickers,
   punters and linemen get their own goals and earn Skill XP in practice too, and the camera stays close behind them
   from the first snap.

**Use Existing Player** starts a career as any player on any team's roster instead.

Save with **RTG SETUP > Save Road to Glory**. Road to Glory saves (`DIII00026-RG3-...`) are separate from your
dynasties. A career carries on into the next season; between seasons the game works through the off-season on its
own, which takes about 10 to 15 minutes.

![Year two of a career](docs/img/rtg/08-year-two.jpg)

### Transfer Portal

1. After your team's last regular-season game, choose **RTG SETUP > Transfer** and pick a save slot. Your player goes
   into the transfer portal.
2. On the main menu choose **Road to Glory > Transfer Portal**. It shows the players in the portal from D3 Football
   and from [D2 Football](https://github.com/ericfox5/division-2-football-mod),
   [NAIA Football](https://github.com/ericfox5/naia-football-mod), the [FCS mod](https://fcs-mod.online) and
   [Fang's 14Forever](https://github.com/ericfox5/fangs-14forever-football), when they are installed in the same
   RPCS3. The other mods join the portal as their Road to Glory versions come out (NAIA Football 3.0, D2 Football
   3.0, FCS 5.0 and Fang's 14Forever 2.0).
3. Pick a player. **Choose Your New School** shows his last season, his class for next season and the schools that
   offer him a spot; the School row lets you pick any other school too, and the preview shows him in its uniform.
4. Commit. His new career starts the next season at that school. His ratings are scaled by position to his new
   division, he keeps his class (a junior becomes a senior), and he takes his place on the depth chart by rating.

## Uninstall (RPCS3)

1. Delete the `D3 Football` game folder (the installer shows where it is).
2. Delete `dev_hdd0\game\DIII00026` in your RPCS3 folder. D3 saves are the `DIII00026-...` folders in
   `dev_hdd0\home\00000001\savedata`.
3. In RPCS3, right-click D3 Football and remove it from the game list.

## Real PS3 (HEN or CFW)

D3.exe also makes D3 Football 5.1 for a real PS3. Choose **A real PS3 (HEN or CFW)** on its first page. It uses the
same data as the RPCS3 install and also updates an earlier PS3 install.

What you need:

- A PS3 with **HEN or custom firmware (CFW)** and **webMAN MOD** or **multiMAN**.
- Your own **NCAA Football 14 game folder**: the one with `PS3_DISC.SFB` and `PS3_GAME`, copied from your PS3, the
  folder RPCS3 uses, or an ISO you have opened. Unmodded or modded, as for RPCS3.
- The **update 01.02 EBOOT.BIN** from your PS3, unmodified: `/dev_hdd0/game/BLUS31159/USRDIR/EBOOT.BIN` (copy it with
  webMAN's FTP or multiMAN). If NCAA Football 14 is in RPCS3 on this PC, the installer can take both from there.
- About 12 GB free on the PS3, and as much on this PC for the folder.

Install:

1. Run **D3.exe**, choose **A real PS3 (HEN or CFW)**, and pick your game folder and the EBOOT.BIN.
2. The installer makes a folder on your PC (by default `D3 Football for PS3` on your Desktop) with the game folder and
   the game data. `WHAT-NEXT.txt` in it says how to copy them to the PS3: by FTP, or on a USB drive (FAT32 is fine for
   D3). You can also type the PS3's IP address instead, and the installer sends the files over your network
   (leave the PS3 on the XMB with no game running).
3. Copy the game folder to `/dev_hdd0/GAMES/` and start **D3 Football** once (the game makes its own game-data
   folder), quit to the XMB, then copy the game data.

D3 Football on the PS3 is its own game with its own saves (`DIII00026-...`). Your NCAA Football 14 and its saves are
not changed. Uninstall on the PS3: delete `/dev_hdd0/GAMES/DIII00026-[D3 Football]` and its game-data folder; delete
the `DIII00026-...` saves in the Saved Data Utility if you want them gone too.

The old 1.0.2 PS3 installer (126 teams) is still in the
[1.0.2 release](https://github.com/ericfox5/division-3-football-mod/releases/tag/v1.0.2).

## Known limits

- The real-PS3 option is new in 5.1. The files it makes match the D3 build that runs on one PS3 with HEN, but the
  installer itself has not yet been run against a PS3.
- The ESPN "Heisman Winner" page keeps its old name and picture.
- The playoff first-round games still show an original bowl logo.
- Yankee Stadium, Arrowhead Stadium and a few other original stadiums are still in the Play Now stadium list.
- Some Play Now screens still show names left over from the original game: a few rivalry game titles, stadium cities and playbook names.
- NIL ratings still show on player cards. (The engine's weekly NIL pass is skipped, which makes weeks advance faster.)
- In the off-season, the step to Recruiting takes about 8 minutes. The screen keeps changing while it works; let it
  finish.
- Road to Glory on a real PS3: the off-season between seasons takes a long time (about an hour and a half in
  testing). The game is not frozen; let it finish.
- In a long dynasty the game drops the oldest career stats to make room for new ones (3.0's bigger stats tables
  make this start later).
- News and recruiting photos are still the game's own.
- Road to Glory: in a long career, team rosters get a little smaller each season, and the high school coin toss
  still says "College Football".

## Build from source

The source in this repository builds the 1.0.x installers. The source of the 2.0 and later installers is not here yet.

You need Node 24 and npm. The payload is built from other tools' outputs and your own game files, so a build only
works on a machine that has them.

```
npm install
npm test
npm run gather
npm run build
```

`npm run build` writes `installer/dist/release/` with the exe, the data zip and `SHA256SUMS`.

`node installer/build-ps3.mjs` then writes `installer/dist/d3/ps3/D3-Football-PS3-Installer.exe`. It needs files
that are not in this repository: the stock 1.02 program and the PS3 signing, save and EDAT keys (see the top of
`installer/build-ps3.mjs`). The keys end up inside the exe.

## Credits

- D3 Football is made by Eric Fox and builds on the [FCS mod](https://fcs-mod.online) project.
- Game engine (2.0 and later): 14Forever by Fang, used and shared with his permission. 14Forever is built on College Football
  Revamped.
- The download for an unmodded game carries uniform, stadium and video work from College Football Revamped (V21);
  all credit for that work goes to the CFBR team.
- Art from TheFloridaManCustoms, used with permission. D3 Football 1.0.x also starts its dynasty and roster data from
  the FCS mod by TheFloridaManCustoms.
- Uniform templates by Mith, stripe template by YD, adidas WVN A1/Tiretread templates by Slab (also used for the
  Road to Glory high schools).
- Road to Glory and Transfer Portal menu art by Eric Fox.
- Road to Glory high school wordmarks are lettered with open-license fonts (SIL Open Font License): Graduate (Eduardo
  Tunni), Black Ops One (James Grieshaber and Eben Sorkin), Anton and Bowlby One SC and Holtwood One SC (Vernon Adams),
  Bungee (David Jonathan Ross), Alfa Slab One (JM Sole), Teko (Indian Type Foundry), Rye (Sorkin Type), Racing Sans
  One (Pablo Impallari and Rodrigo Fuenzalida), Russo One (Jovanny Lemonad), Squada One (Admix Designs), Lobster and
  Kaushan Script (Pablo Impallari), Staatliches (Brian LaRossa and Erica Carras), Saira Stencil One (Omnibus-Type)
  and Mr Dafoe (Sudtipos). Only the finished pictures are in the game, no font files. The high school names and logos
  are made up; the outfitter marks on their uniforms (Nike, adidas, Under Armour, New Balance, Jordan) belong to
  their owners.
- Title lettering: Alfa Slab One by JM Sole (SIL Open Font License).
- Score bug nicknames: Sedgwick Ave Display by Kevin Burke and Pedro Vergani (SIL Open Font License 1.1). Only the
  finished pictures are in the game, no font files.
- Thanks to the NCAA Football 14 modding community and the RPCS3 team.

Not affiliated with or endorsed by EA, the NCAA, any conference or any school. This repository holds no game files.
The installer needs your own copy of the game; the release download adds the mod's rosters, uniforms, fields and art
to a copy of it.
