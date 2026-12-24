# D3 Football: a Division III mod for NCAA Football 14 (PS3, RPCS3)

Turns your own copy of **NCAA Football 14 for PS3** into **D3 Football**, a separate game with Division III college
football. Your NCAA Football 14 install and its saves are not changed.

**D3 Football 5.0** (244 teams, for RPCS3) is the current version. New in 5.0: [Road to Glory](#road-to-glory), a
career mode from high school to college, with a Transfer Portal to our other mods. On a real PS3 with HEN or CFW,
use [D3 Football 1.0.2](#real-ps3-hen-or-cfw) (126 teams).

![Gameplay](docs/img/screens/01.png)

| Team select | On the field |
|---|---|
| ![Team select](docs/img/screens/02.png) | ![Gameplay](docs/img/screens/03.png) |

## What you get

- **244 Division III teams** in 22 whole conferences plus 55 independents, with names, colors and logos. 4.0 adds
  14 programs from the UMAC, the SCAC and USA South, and Keystone, as independents.
- **2026 rosters:** 90-man rosters and coaching staffs taken from the schools' own athletics sites.
- **Uniforms and home fields** for every team, in small-school stadiums.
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

- Windows 10 or 11 and [RPCS3](https://rpcs3.net) with **NCAA Football 14 (BLUS31159)** and its **1.02 update**
  installed and working.
- The game can be unmodded or have College Football Revamped, 14Forever, the FCS mod or another mod on it. The
  installer reads only the parts of the game that mods leave alone and does not change your game. If it stops and
  says a game file is missing or changed, please open an issue.
- About 13 GB of free disk space for the game, plus about 14 GB for the data the installer downloads (about 15 GB
  from an unmodded game).

## Downloads

The [latest release](https://github.com/ericfox5/division-3-football-mod/releases/latest) has:

- **D3.exe**: the installer. It downloads the game data itself: about 13.8 GB for a new install (15.1 GB from an
  unmodded game), about 980 MB to update 4.0.3 or 4.0.2, about 1.1 GB from 4.0.0 or 4.0.1 and about 2.0 GB from
  3.0.x. The data files are in a separate `data-` release; you do not need to download them.
- **SHA256SUMS**: the checksum of D3.exe.

## Install (RPCS3)

1. Download **D3.exe** from the
   [latest release](https://github.com/ericfox5/division-3-football-mod/releases/latest).
2. Close RPCS3.
3. Double-click **D3.exe** and press **Next**. If Windows says "Windows protected your PC", click **More info**, then
   **Run anyway**.
4. Choose your RPCS3 folder with **Browse...** if the installer did not find it.
5. Press **Install**. It downloads the game data, checks your files and builds the game. This takes several
   minutes plus the download.
6. Press **Finish**, open RPCS3 and start **D3 Football** from the game list.

Your NCAA Football 14 and its saves are not changed. Running D3.exe again repairs or finishes an install. The
downloaded files are not needed to play and may be deleted afterwards.

### Coming from D3 Football 4.0.x

Run the new D3.exe: it downloads only what changed. Your 4.0 dynasties keep working in 5.0 and keep their save names,
and so do your roster files. If you edited the roster file that came with D3 Football, the update leaves your file as
it is.

### Coming from D3 Football 3.0.x

D3.exe updates a 3.0.x install to 5.0. 4.0 and 5.0 keep their own dynasty and roster saves (`DIII00026-DYNA244-...`
and `DIII00026-ROS244-...`): your 3.0 dynasties and rosters (230 teams) stay on disk as they are, but 5.0 does not
show them. Start a new dynasty.

### Coming from D3 Football 2.0.x

D3.exe updates a 2.0.x install to 5.0. Your 2.0 dynasties and rosters (192 teams) stay on disk as they are, but 5.0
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

**The PS3 version is still D3 Football 1.0.2 (126 teams).** D3 Football 2.0 and later (5.0 with Road to Glory too)
are for RPCS3 only for now. Use the files
from the [1.0.2 release](https://github.com/ericfox5/division-3-football-mod/releases/tag/v1.0.2) for a PS3.

**D3-Football-PS3-Installer.exe** makes D3 Football for a real PS3 from your own game files. It uses
**D3-Football-data.zip** from the same release. Your NCAA Football 14 on the PS3 and its saves are not changed.

What you need:

- A PS3 with **HEN or custom firmware (CFW)** and **webMAN MOD** (it lists and starts the games in
  `/dev_hdd0/GAMES` and has the FTP server the installer uses).
- Your **NCAA Football 14 game folder**: the folder that holds `PS3_DISC.SFB` and `PS3_GAME`, copied to your PC
  (for example your game's folder in `/dev_hdd0/GAMES` on the PS3, or the game folder RPCS3 uses). Unmodded or
  modded, as for RPCS3.
- Your **1.02 update program**, unmodified: `/dev_hdd0/game/BLUS31159/USRDIR/EBOOT.BIN` on the PS3. If you used
  the FCS mod PS3 patcher, take `EBOOT.BIN.original` from the same folder. If NCAA Football 14 is in RPCS3 on this
  PC, the installer finds the game folder and the update there.
- About 8 GB of free disk space on the PC.

Install:

1. Download **D3-Football-PS3-Installer.exe** and **D3-Football-data.zip** from the
   [1.0.2 release](https://github.com/ericfox5/division-3-football-mod/releases/tag/v1.0.2) and put them in the same
   folder. Do not unzip the zip. Copy `EBOOT.BIN` from the PS3 into that folder too (or the installer asks for it).
2. Double-click **D3-Football-PS3-Installer.exe** and choose **1** (build). Choose your game folder when it asks.
   It makes a `D3 Football PS3` folder next to the exe. This takes a few minutes.
3. When it asks, type your PS3's IP address (XMB > Settings > Network Settings > Settings and Connection Status
   List). Leave the PS3 on the XMB with no game mounted while it sends. It sends the game to
   `/dev_hdd0/GAMES/DIII00026-[D3 Football]` over FTP. Over Wi-Fi this takes about an hour; a network cable is faster. If it stops, run the exe again and choose **2**: it goes on where it stopped.
   To copy it yourself instead, copy `D3 Football PS3\dev_hdd0\GAMES\DIII00026-[D3 Football]` to
   `/dev_hdd0/GAMES/` with any FTP program or file manager.
4. On the PS3, start **D3 Football** once. Wait for the main menu, then quit to the XMB. The first start makes the
   game's data folder, `/dev_hdd0/game/DIIIDATA2`.
5. Run the exe again and choose **3** to send the uniforms. (By hand: copy the `D3_DLC_...` folders from
   `D3 Football PS3\dev_hdd0\game\DIIIDATA2\USRDIR\DLC` to `/dev_hdd0/game/DIIIDATA2/USRDIR/DLC/`.)
6. Roster: in D3 Football, save a roster (any name) and quit to the XMB. Run the exe, choose **4** and type the
   PS3's IP address. It puts the 90-man D3 roster into that save. (Without FTP: copy the save to a USB stick with
   XMB > Game > Saved Data Utility > Triangle > Copy, drag the save folder into the installer, then copy it back
   to the PS3.) In the game: Rosters > Load your roster, then start a dynasty from it.

D3 Football keeps its own saves (`DIII00026-...`), apart from NCAA Football 14's.

Uninstall on the PS3: delete `/dev_hdd0/GAMES/DIII00026-[D3 Football]` and `/dev_hdd0/game/DIIIDATA2`. Delete the
`DIII00026-...` saves in the Saved Data Utility if you want them gone too.

## Known limits

- D3 Football 5.0 is for RPCS3 only for now. The real-PS3 installer is still 1.0.2 with 126 teams; it has been tested
  on one PS3 with HEN.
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
