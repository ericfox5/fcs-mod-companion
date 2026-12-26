# FCS Online Dynasty

**FCS Football** is NCAA Football 14 with the FCS teams, built from TheFloridaMan's FCS mod on Fang's 14Forever
engine, for RPCS3. Since 3.0, FCS.exe installs the whole game, the FCS mod included. It brings back **Online
Dynasty**: leagues play on a shared league server, so nobody has to run one at home. A league website at
**[fcs-mod.online](https://fcs-mod.online)** follows along: scores, standings, rosters, stats, recruiting and news
update every time the league advances a week.

**FCS Football 5.1** is for RPCS3. New in 5.1: FCS Football has its own entry in RPCS3, next to NCAA Football 14 and
College Football Revamped (see [FCS Football next to NCAA Football 14](#fcs-football-next-to-ncaa-football-14)). New in
5.0: [Road to Glory](#road-to-glory), a career mode from high school to an FCS school, with a Transfer Portal to our
other mods.

<p align="center">
  <a href="https://github.com/ericfox5/fcs-mod-companion/releases/latest"><img alt="Download FCS.exe" src="https://img.shields.io/github/v/release/ericfox5/fcs-mod-companion?label=Download%20FCS.exe&style=for-the-badge&color=145a33"></a>
</p>

<p align="center">
  <a href="https://fcs-mod.online"><img alt="fcs-mod.online" src="https://img.shields.io/badge/site-fcs--mod.online-145a33"></a>
  <img alt="PlayStation 3 game" src="https://img.shields.io/badge/NCAA_Football_14-BLUS31159-003791?logo=playstation3&logoColor=white">
  <img alt="Node.js 20+" src="https://img.shields.io/badge/host_needs-Node.js_20%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/site_runs_on-Cloudflare_Workers-F38020?logo=cloudflareworkers&logoColor=white">
</p>

<p align="center"><img src="docs/img/FloridaMan FCS thank-you banner.png" alt="The fcs-mod.online home page" width="90%"></p>

## What you get

- **All 128 FCS teams with 2026 rosters**, 90 players a team, and the FCS playoffs, on Fang's 14Forever engine. The
  roster and crash fixes are built into the game, so there are no RPCS3 patches to turn on. You do not need to install
  14Forever.
- **A real FCS schedule** in the 2026 conferences: conference games, regional non-conference games and a rivalry week,
  12 games a team (10 in the Ivy League).
- **Online Dynasty works again.** Create a dynasty, join one, play your games and advance weeks, just like before EA
  shut the servers down.
- **A league website.** Every member gets an account on [fcs-mod.online](https://fcs-mod.online) with the league's
  schedule, scores, rankings, rosters, depth charts, player stats, awards, recruiting boards and news stories.
- **Your own playbook.** Shape your team's book on the site (formations from any stock book, the sets and plays you
  want, in your order, and plays you draw yourself). The site's game sim uses it at once.
- **Road to Glory** (new in 5.0): create a player at any position, play a high school season, sign with an FCS school
  and play his career season after season. Move him to another school, or to one of our other mods, through the
  **Transfer Portal**. See [Road to Glory](#road-to-glory).
- **Create-A-Player** in Team Management, with every FCS school and any jersey number from 0 to 99.
- **The Walter Payton Award** instead of the Heisman in the end-of-season popup, goals and promises, and a
  "W. Payton Watch" on the ESPN tab, in the news and on the news ticker.
- **Default uniforms completed** for Penn, Dartmouth and Samford (new in 5.0).
- **Its own entry in RPCS3** (new in 5.1): FCS Football sits next to NCAA Football 14 and College Football Revamped
  with its own game data and saves; an install of an earlier version is moved over by itself.

<p align="center"><img src="docs/img/site-league.jpg" alt="A league page on fcs-mod.online: this week's games, a news story and last week's scores" width="90%"></p>

## Install

You need: a Windows PC and RPCS3 (tested with version 0.0.29, build 15767) with your own NCAA Football 14
(BLUS31159) and its 1.02 update. The game can be unmodded, or have College Football Revamped V21 or TheFloridaMan's
FCS mod on it. You do not need to download the FCS mod: FCS.exe brings it.

1. Close RPCS3.
2. Download **FCS.exe** from the [latest release](https://github.com/ericfox5/fcs-mod-companion/releases/latest)
   and double-click it. If Windows says "Windows protected your PC", click **More info**, then **Run anyway**.
3. Click **Next**. The page says which NCAA Football 14 it found. Choose **No, this is a fresh install** (if it found
   more than one copy, choose the one to install from) and click **Next** again.
4. Check the RPCS3 folder it found (or click **Browse...** to choose it) and the folder for FCS Football. To play in an
   online league, paste your join code (see [Join a league](#join-a-league)); leave it empty to play offline. Click
   **Install**.
5. When it says it is done, click **Finish**. Open RPCS3: **FCS Football** is in the game list, next to NCAA Football 14.

### FCS Football next to NCAA Football 14

FCS Football is its own game in RPCS3: its own entry **FCS Football** in the game list (title ID FCSF00026), its own
game data and its own saves. Your NCAA Football 14, with or without College Football Revamped, stays as it is and keeps
working next to it.

FCS 2.0 to 5.0 took NCAA Football 14's place in RPCS3 instead. If you have one of those, run the new FCS.exe and choose
**Yes, update my install**: it moves FCS Football to its own entry by itself. Your FCS dynasties, roster and Road to
Glory careers come along, and NCAA Football 14 gets back its own game data, the saves the first install moved aside
and its line in the game list. An online league set up in 5.0 stays set up.

**What FCS.exe downloads:** the game data, from this repository's data releases (data-2.0.2 to data-5.1, and
data-retail-1 for an unmodded game). How much depends on your game:

| Your NCAA Football 14 | New install |
|---|---|
| with TheFloridaMan's FCS mod | about 8.0 GB |
| with College Football Revamped V21 | about 9.2 GB |
| unmodded | about 10.5 GB |

Updating from 5.0 downloads about 34 MB; from 4.0.1 about 800 MB; from 4.0.0 about 890 MB; from 3.0.1, 3.0.0, 2.0.7,
2.0.6 or 2.0.5 about 1.0 GB. You do not need to download those files yourself. FCS.exe checks every file before it uses it, and a download
that stopped carries on where it left off. The game itself needs about 12.9 GB of free space. The downloaded files are
not needed to play and may be deleted afterwards.

**Your saves:** FCS Football's saves are its own (`FCSF00026-...`). Rosters and dynasties from FCS 1.0, the FCS mod
or College Football Revamped do not load in FCS Football; 2.0 and 3.0 rosters and dynasties do not show in 4.0 or
later (FCS 3.0.1 stays downloadable). When FCS.exe moves a 2.0 to 5.0 install over, what that install had copied to
`%LOCALAPPDATA%\fcs-football\backups` goes back into NCAA Football 14, and a record of every file it moves stays
there. Draft classes for Madden 25 stay where Madden 25 looks for them.

**Updating from 5.0 or earlier:** run the new FCS.exe; it downloads only what changed. Your dynasties keep working
and carry their names over (`BLUS31159-DYNA128-...` becomes `FCSF00026-DYNA128-...`). If you edited the roster file
that came with FCS Football, the update leaves your file as it is.

**Removing FCS Football:** delete its game folder, `dev_hdd0\game\FCSF00026` in your RPCS3 folder and the
`FCSF00026-...` saves. `FCS.exe --uninstall-config` (from a command prompt) takes it out of RPCS3's game list. Your
NCAA Football 14 is not affected.

### On a real PS3 (HEN or CFW)

FCS Football 5.1 is for RPCS3; the PS3 version is updated separately. For now, the
[FCS PS3 Patcher](https://github.com/ericfox5/fcs-ps3-patcher/releases/latest) patches your own `EBOOT.BIN` with
the FCS 1.0 game patches (90-man rosters, jersey #0, any number) and puts the FCS 2026 roster into a roster save, for
you to copy back to the console. Steps are in its [README](https://github.com/ericfox5/fcs-ps3-patcher#readme).

## Road to Glory

Road to Glory is the third tile on the main menu, next to Play Now and Dynasty.

![Road to Glory on the main menu](docs/img/rtg/01-menu.jpg)

| | |
|---|---|
| ![Create a player and pick your high school](docs/img/rtg/02-create-player.jpg) | ![A high school game](docs/img/rtg/03-high-school.jpg) |
| ![Signing Day offers](docs/img/rtg/04-signing-day.jpg) | ![Playing as a lineman](docs/img/rtg/05-lineman.jpg) |
| ![Transfer Portal: Choose Your New School](docs/img/rtg/07-new-school.jpg) | ![W. Payton Watch on the ESPN tab](docs/img/rtg/09-payton-watch.jpg) |

**Start a career:**

1. On the main menu choose **Road to Glory**, then **Create New Player**.
2. Pick any position, kicker, punter and offensive line included. Under **Your School**, pick one of 64 made-up high
   schools; each has its own uniform and logo, and the preview shows your player in it.
   Kickers, punters and linemen play high school with ratings that fit the Tendency you pick here (Power, Balanced,
   Accurate; Run Block, Balanced, Pass Block), and start college with them.
3. Play your high school season. Good games earn recruiting points and scholarship offers.
4. On **Signing Day**, pick one of the FCS schools that offered you a scholarship and sign.
5. Play his college career week by week: practice, play the games and reach the goals for his position. Kickers,
   punters and linemen get their own goals and earn Skill XP in practice too, and the camera stays close behind them
   from the first snap.

**Use Existing Player** starts a career as any player on any team's roster instead.

Save with **RTG SETUP > Save Road to Glory**. Road to Glory saves (`FCSF00026-RG8-...`) are separate from your
dynasties. A career carries on into the next season; between seasons the game works through the off-season on its
own. Road to Glory is played offline.

### Transfer Portal

1. After your team's last regular-season game, choose **RTG SETUP > Transfer** and pick a save slot. Your player goes
   into the transfer portal.
2. On the main menu choose **Road to Glory > Transfer Portal**. It shows the players in the portal from FCS Football
   and from [D2 Football](https://github.com/ericfox5/division-2-football-mod),
   [D3 Football](https://github.com/ericfox5/division-3-football-mod),
   [NAIA Football](https://github.com/ericfox5/naia-football-mod) and
   [Fang's 14Forever](https://github.com/ericfox5/fangs-14forever-football), when they are installed in the same
   RPCS3. The other mods join the portal as their Road to Glory versions come out (D2 Football 3.0, D3 Football 5.0,
   NAIA Football 3.0 and Fang's 14Forever 2.0).
3. Pick a player. **Choose Your New School** shows his last season, his class for next season and the schools that
   offer him a spot; the School row lets you pick any other school too, and the preview shows him in its uniform.
4. Commit. His new career starts the next season at that school. His ratings are scaled by position to his new
   division, he keeps his class (a junior becomes a senior), and he takes his place on the depth chart by rating.

## Join a league

1. Sign up at [fcs-mod.online](https://fcs-mod.online). Your account page has your join code.
2. Run **FCS.exe**, paste the join code into **League join code** on the Destination page, and click **Install**.
   If FCS Football is already installed, this only writes your sign-in and the league's network settings.
3. Start FCS Football in RPCS3 and choose **Online Dynasty**. There is no PSN or RPCN sign-in.

FCS 5.1 and 5.0 join the same leagues as FCS 4.0. Everyone in a league should play the same FCS version, so update
together. FCS 4.0 and later can't open or join a league made with FCS 3.x or earlier: the league server keeps them
apart. To finish an older league, play it with FCS 3.0.1.

## Known limits

- FCS Football 5.1 is for RPCS3. The PS3 version is updated separately.
- Draft classes are saved as `FCSF00026-DRAFT-...`. For Madden 25 to list one, rename its folder in RPCS3's savedata
  folder to `BLUS31159-DRAFT-...`.
- The ESPN "Heisman Winner" page keeps its old name.
- Advancing the off-season one stage at a time can stop from the second off-season on. Advance straight to
  Pre-Season and answer Yes instead.
- Southern's stadium has Alabama Crimson Tide signs on the wall, and its Play Now offense is called Alabama. This
  comes from the FCS mod and is the same in FCS 1.0.
- Road to Glory: in a long career, team rosters get a little smaller each season, and the high school coin toss
  still says "College Football".

## FCS 1.0 (FCS-online.exe)

Leagues that play on the FCS mod itself use **FCS-online.exe**, the 1.0 add-on, from the
[v1.0.6 release](https://github.com/ericfox5/fcs-mod-companion/releases/tag/v1.0.6). It needs RPCS3 version 0.0.29
(build 15767) and keeps its backups in `%LOCALAPPDATA%\ncaa-bridge`. It adds these game patches to RPCS3 and turns
them on; every player in a 1.0 league needs them. FCS.exe 2.0 needs none of them.

| Patch | What it does |
|---|---|
| FCS mod: preseason All-Conference crash fix | Stops the crash at "Generating All-Americans" when a season rolls over |
| Online Dynasty: commissioner of up to 5 dynasties | Lets one person run up to five online dynasties |
| FCS mod: jersey #0 | Lets players wear #0 |
| FCS mod: Create-a-Player and Edit Player any jersey number | Lets you pick any number from 0 to 99 for a player, even one a teammate already wears |
| FCS mod: 100-player rosters (and its capacity, player table and offseason parts) | 90-man rosters everywhere: the Rosters screen, new dynasties, games and the offseason |
| FCS mod: long snapper recruiting fix | Stops the freeze at "generating recruits" |
| FCS mod: generic opponents host | In Custom Schedules, games against the generic teams can be home or away |

## Host a league

Most leagues use the shared server and need none of this. To run a league server of your own (FCS 1.0):

1. Install [Node.js](https://nodejs.org) 20 or newer and Git, then:
   ```
   git clone https://github.com/ericfox5/fcs-mod-companion
   cd fcs-mod-companion
   npm install
   ```
2. Set up the private RPCN server once (the free PSN replacement RPCS3 uses): see
   [spike/blaze/README.md](spike/blaze/README.md).
3. Start the league with `spike\blaze\server\start-league.cmd`. `league-status.cmd` shows what is running and
   `stop-league.cmd` stops it.
4. Build the installer and publish it as a GitHub release (needs the [GitHub CLI](https://cli.github.com), logged
   in). Then send your players your address and an RPCN token:
   ```
   npm run release
   ```
   It builds `installer\dist\FCS-online.exe` and uploads it with the install guide (`installer\RELEASE.md`) as
   the release notes. `npm run build:installer -- --roster "<save folder>"` only builds it.

## For developers

- `npm test` runs the tests. `cd worker && npx wrangler dev` runs the website locally.
- [docs/roster-stride-inventory.md](docs/roster-stride-inventory.md) explains how the roster patches were built;
  [spike/blaze/NOTES.md](spike/blaze/NOTES.md) is the full research log.

| Folder | What's in it |
|---|---|
| `installer/` | FCS-online.exe (FCS 1.0) |
| `spike/blaze/server/` | the league server |
| `spike/blaze/tools/` | patch generators and the uniform editor |
| `bridge/` | syncs each league's data to the website and sends website edits back to the game |
| `worker/` | the website |
| `packages/` | reading and writing the game's save files |

Game data, saves and anything taken from the game's files stay out of this repository. The patches are generated
from your own copy of the game.

## Credits

- FCS Football is built on Fang's 14Forever engine, used and shared with his permission, including its broadcast
  score bugs (ESPN, SEC Network, CBS, FOX and more). 14Forever is built on College Football Revamped.
- FCS mod work by TheFloridaMan and the Reborn Sports teams: the FCS teams, uniforms and art (including the cheer flag
  logos and Indiana State's cheerleaders) come from the FCS mod by TheFloridaManCustoms, used with permission.
- Since 3.0 the download includes the FCS mod by TheFloridaManCustoms and the Reborn Sports team, shared with their
  permission, so it no longer has to be downloaded separately.
- The download for an unmodded game carries uniform, stadium and video work from College Football Revamped (V21);
  all credit for that work goes to the CFBR team.
- West Florida and West Georgia uniforms from the CFB Underdogs uniform pack by Coach_Sparks & the CFB Underdogs team.
- Throwback helmets: uniform templates by Mith, stripe template by YD.
- Road to Glory and Transfer Portal menu art by Eric Fox. Road to Glory high school uniforms use the uniform templates
  by Mith, the stripe template by YD and adidas WVN A1/Tiretread templates by Slab.
- Road to Glory high school wordmarks are lettered with open-license fonts (SIL Open Font License): Graduate (Eduardo
  Tunni), Black Ops One (James Grieshaber and Eben Sorkin), Anton and Bowlby One SC and Holtwood One SC (Vernon Adams),
  Bungee (David Jonathan Ross), Alfa Slab One (JM Sole), Teko (Indian Type Foundry), Rye (Sorkin Type), Racing Sans
  One (Pablo Impallari and Rodrigo Fuenzalida), Russo One (Jovanny Lemonad), Squada One (Admix Designs), Lobster and
  Kaushan Script (Pablo Impallari), Staatliches (Brian LaRossa and Erica Carras), Saira Stencil One (Omnibus-Type)
  and Mr Dafoe (Sudtipos). Only the finished pictures are in the game, no font files. The high school names and logos
  are made up; the outfitter marks on their uniforms (Nike, adidas, Under Armour, New Balance, Jordan) belong to
  their owners.
- FOX score bug nickname art set in Sedgwick Ave Display by Kevin Burke and Pedro Vergani (SIL Open Font License 1.1).
  Only the finished pictures are in the game, no font files.

---

Fan project. Not affiliated with, endorsed by, or sponsored by Electronic Arts, EA SPORTS, the NCAA, or any school or
conference. Not monetized. You must own NCAA Football 14 to use any of this. The FCS mod is TheFloridaMan's work,
included in FCS.exe's download with his permission; RPCN and other tools belong to their authors and are not included
here.
