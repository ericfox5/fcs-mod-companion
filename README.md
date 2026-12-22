# FCS Online Dynasty

**FCS Football** is NCAA Football 14 with the FCS teams, built from TheFloridaMan's FCS mod on Fang's 14Forever
engine, for RPCS3. Since 3.0, FCS.exe installs the whole game, the FCS mod included. It brings back **Online
Dynasty**: leagues play on a shared league server, so nobody has to run one at home. A league website at
**[fcs-mod.online](https://fcs-mod.online)** follows along: scores, standings, rosters, stats, recruiting and news
update every time the league advances a week.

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
- **Create-A-Player** in Team Management, with every FCS school and any jersey number from 0 to 99.
- **The Walter Payton Award** instead of the Heisman in the end-of-season popup, goals and promises.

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
4. Check the RPCS3 folder it found (or click **Browse...** to choose it). To play in an online league, paste your
   join code (see [Join a league](#join-a-league)); leave it empty to play offline. Click **Install**.
5. When it says it is done, click **Finish**. Open RPCS3: **FCS Football** is where NCAA Football 14 was in the game
   list.

**What FCS.exe downloads:** the game data, from this repository's data releases (data-2.0.2 to data-4.0.1, and
data-retail-1 for an unmodded game). How much depends on your game:

| Your NCAA Football 14 | New install |
|---|---|
| with TheFloridaMan's FCS mod | about 7.2 GB |
| with College Football Revamped V21 | about 8.4 GB |
| unmodded | about 9.7 GB |

Updating from 4.0.0 downloads about 92 MB; from 3.0.1 about 216 MB; from 3.0.0, 2.0.7 or 2.0.6 about 227 MB. You do not need to
download those files yourself. FCS.exe checks every file before it uses it, and a download that stopped carries on
where it left off. The game itself needs about 12.6 GB of free space. The downloaded files are not needed to play and
may be deleted afterwards.

**Backups and your saves:** everything FCS.exe replaces is copied first to `%LOCALAPPDATA%\fcs-football\backups`.
Rosters and dynasties from FCS 1.0, the FCS mod or College Football Revamped do not load in FCS Football, so the
first install moves your BLUS31159 saves aside. Over College Football Revamped or another mod, that mod's DLC folders
are moved aside too. FCS 4.0 has its own save names, so start a new dynasty: 2.0 and 3.0 rosters and dynasties stay
on disk but do not show in 4.0 (FCS 3.0.1 stays downloadable). To go back to the game you had and your old saves, run
FCS.exe again and choose **Restore**.

### On a real PS3 (HEN or CFW)

FCS Football 2.0 is for RPCS3; the PS3 version is updated separately. For now, the
[FCS PS3 Patcher](https://github.com/ericfox5/fcs-ps3-patcher/releases/latest) patches your own `EBOOT.BIN` with
the FCS 1.0 game patches (90-man rosters, jersey #0, any number) and puts the FCS 2026 roster into a roster save, for
you to copy back to the console. Steps are in its [README](https://github.com/ericfox5/fcs-ps3-patcher#readme).

## Join a league

1. Sign up at [fcs-mod.online](https://fcs-mod.online). Your account page has your join code.
2. Run **FCS.exe**, paste the join code into **League join code** on the Destination page, and click **Install**.
   If FCS Football is already installed, this only writes your sign-in and the league's network settings.
3. Start FCS Football in RPCS3 and choose **Online Dynasty**. There is no PSN or RPCN sign-in.

Everyone in a league must play the same FCS version. Leagues made with FCS 4.0 are for FCS 4.0 only, and FCS 4.0
can't open or join a league made with FCS 3.x or earlier: the league server keeps them apart. To finish an older
league, play it with FCS 3.0.1; with FCS 4.0, start a new league.

## Known limits

- FCS Football 2.0 is for RPCS3. The PS3 version is updated separately.
- The ESPN "Heisman Winner" page keeps its old name.
- Advancing the off-season one stage at a time can stop from the second off-season on. Advance straight to
  Pre-Season and answer Yes instead.
- Southern's stadium has Alabama Crimson Tide signs on the wall, and its Play Now offense is called Alabama. This
  comes from the FCS mod and is the same in FCS 1.0.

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

- FCS Football 2.0 is built on Fang's 14Forever engine, used and shared with his permission, including its broadcast
  score bugs (ESPN, SEC Network, CBS, FOX and more). 14Forever is built on College Football Revamped.
- FCS mod work by TheFloridaMan and the Reborn Sports teams: the FCS teams, uniforms and art (including the cheer flag
  logos and Indiana State's cheerleaders) come from the FCS mod by TheFloridaManCustoms, used with permission.
- Since 3.0 the download includes the FCS mod by TheFloridaManCustoms and the Reborn Sports team, shared with their
  permission, so it no longer has to be downloaded separately.
- The download for an unmodded game carries uniform, stadium and video work from College Football Revamped (V21);
  all credit for that work goes to the CFBR team.
- West Florida and West Georgia uniforms from the CFB Underdogs uniform pack by Coach_Sparks & the CFB Underdogs team.
- Throwback helmets: uniform templates by Mith, stripe template by YD.
- FOX score bug nickname art set in Sedgwick Ave Display by Kevin Burke and Pedro Vergani (SIL Open Font License 1.1).
  Only the finished pictures are in the game, no font files.

---

Fan project. Not affiliated with, endorsed by, or sponsored by Electronic Arts, EA SPORTS, the NCAA, or any school or
conference. Not monetized. You must own NCAA Football 14 to use any of this. The FCS mod is TheFloridaMan's work,
included in FCS.exe's download with his permission; RPCN and other tools belong to their authors and are not included
here.
