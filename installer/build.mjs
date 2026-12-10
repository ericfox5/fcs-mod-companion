// Builds installer/dist/FCS-online.exe: generates the payload from the project's private files, bundles src/main.ts
// with esbuild and injects it into a copy of node.exe as a single executable application (Node SEA). Writes the exe's
// SHA-256 next to it (dist/FCS-online.exe.sha256).
//   node installer/build.mjs [--roster <save folder, e.g. ...\2026\out\BLUS31159-ROSTER-FCS2026>] [--generics <plan.json>] [--rpcs3 DIR] [--elf <stock 1.02 EBOOT.elf>] [--no-exe]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { writeChecksum } from './checksum.mjs';
import { assertNoLocalPaths } from './no-local-paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
// no shell: node.exe usually sits in "C:\Program Files" and a shell would split the path at the space
const run = (cmd, a, cwd = root) => { const r = spawnSync(cmd, a, { cwd, stdio: 'inherit', shell: false }); if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')} failed (exit ${r.status})`); };

// ---- payload: patch entries (private/rpcs3-patches.yml), uniform XMLs, optional roster save
const ymlPath = path.join(root, 'spike', 'blaze', 'private', 'rpcs3-patches.yml');
const yml = fs.readFileSync(ymlPath, 'utf8');
const ppuHash = /^(PPU-[0-9a-f]{40}):/m.exec(yml)?.[1]; if (!ppuHash) throw new Error('no PPU hash in rpcs3-patches.yml');
const patches = []; let cur = null;
for (const line of yml.split(/\r?\n/)) {
  const h = /^  "(.+)":\s*$/.exec(line);
  if (h) { cur = { name: h[1], lines: [line] }; patches.push(cur); } else if (cur && (line.startsWith('    ') || line.trim() === '')) { if (line.trim()) cur.lines.push(line); }
}
const entries = patches.map((p) => ({ name: p.name, block: p.lines.join('\n') + '\n', words: p.lines.filter((l) => l.includes('be32')).length }));
// Uniform sets from make-coming-soon-sets.mjs: the file list is its dist/coming-soon copy (not in git), the bytes come
// from this PC's DLC folders when the file is there (studio touch-ups ship), else from dist. They travel as one SEA asset
// (generated/uniform-pack.bin, files back to back) indexed in the payload.
const uniformsDir = path.join(root, 'spike', 'blaze', 'tools', 'uniforms');
let rpcs3 = opt('rpcs3');
try { rpcs3 ??= JSON.parse(fs.readFileSync(path.join(os.homedir(), '.ncaa-bridge', 'config.json'), 'utf8')).rpcs3Root; } catch { /* no bridge config */ }
const liveDlc = rpcs3 ? path.join(rpcs3, 'dev_hdd0', 'game', 'BLUS31159', 'USRDIR', 'DLC') : null;
const packDir = path.join(uniformsDir, 'dist', 'coming-soon');
// a slot that carries an FBS swap ships its own XML in the swap pack; the uniform pack keeps the script's original
const swappedXml = new Set();
try { for (const s of Object.values(JSON.parse(fs.readFileSync(path.join(process.env.LOCALAPPDATA ?? path.join(os.homedir(), 'AppData', 'Local'), 'ncaa-bridge', 'swaps', 'state.json'), 'utf8')).slots)) if (s.uniforms) swappedXml.add(path.basename(s.uniforms.xmlPath).toLowerCase()); } catch { /* no swaps */ }
const uniformSets = [], chunks = []; let offset = 0, fromLive = 0, touched = 0;
if (fs.existsSync(packDir)) for (const folder of fs.readdirSync(packDir).filter((f) => /^FCS_DLC_/i.test(f)).sort()) {
  for (const name of fs.readdirSync(path.join(packDir, folder)).filter((f) => /(_big\.ast|_MixAndMatch\.XML)$/i.test(f)).sort()) {
    const live = liveDlc && path.join(liveDlc, folder, name), dist = fs.readFileSync(path.join(packDir, folder, name));
    const bytes = live && fs.existsSync(live) && !swappedXml.has(name.toLowerCase()) ? fs.readFileSync(live) : dist;
    if (bytes !== dist) { fromLive++; if (!bytes.equals(dist)) { touched++; console.log(`uniforms: ${folder}/${name} differs from the script's output (studio edit); shipping this PC's copy`); } }
    uniformSets.push({ folder, name, offset, size: bytes.length, sha1: createHash('sha1').update(bytes).digest('hex') }); chunks.push(bytes); offset += bytes.length;
  }
} else console.log(`uniforms: ${packDir} not found (run spike/blaze/tools/uniforms/make-coming-soon-sets.mjs); building with the stop-gap XMLs only`);
const packFile = path.join(here, 'generated', 'uniform-pack.bin');
fs.mkdirSync(path.dirname(packFile), { recursive: true }); fs.writeFileSync(packFile, Buffer.concat(chunks));
// stop-gap XMLs, except for slots a uniform set now covers (BALLST: Duquesne has its own set)
const covered = new Set(uniformSets.filter((f) => /_MixAndMatch\.XML$/i.test(f.name)).map((f) => f.name.toUpperCase()));
const uniforms = {};
for (const f of fs.readdirSync(uniformsDir)) if (/_Pack0_MixAndMatch\.XML$/i.test(f) && !covered.has(f.toUpperCase())) uniforms[f] = fs.readFileSync(path.join(uniformsDir, f), 'latin1');
let roster;
const rosterDir = opt('roster');
if (rosterDir) {
  const files = {}; for (const f of fs.readdirSync(rosterDir)) files[f] = fs.readFileSync(path.join(rosterDir, f)).toString('base64');
  const readme = path.join(rosterDir, '..', 'README.txt');
  roster = { dir: path.basename(rosterDir), files, note: fs.existsSync(readme) ? fs.readFileSync(readme, 'utf8').split('\n')[0] : '' };
}
// Real 2026 rosters for the generic teams: the roster tools' plan (Rosters/tools/src/generics.ts, not in git), which
// join writes into the generic rows. --generics FILE, else ..\FCS\Rosters\2026\generics\plan.json when it is there.
const genericsFile = opt('generics') ?? path.join(root, '..', 'FCS', 'Rosters', '2026', 'generics', 'plan.json');
let genericRosters;
if (fs.existsSync(genericsFile)) {
  const plan = JSON.parse(fs.readFileSync(genericsFile, 'utf8'));
  genericRosters = {
    built: plan.generated,
    teams: Object.entries(plan.teams).map(([tgid, t]) => ({ tgid: Number(tgid), team: t.team })),
    rows: Object.values(plan.teams).flatMap((t) => t.rows.map(({ pgid, tgid, ppos, povr, fields }) => ({ pgid, tgid, ppos, povr, fields }))),
  };
} else if (opt('generics')) throw new Error(`${genericsFile} not found`);
// Score bug fix: this PC's team names / colours in the DLC qkl_patch.ast (`ncaa-bridge scorebug export`), shipped when
// they differ from the FCS mod's; join writes them into a member's qkl_patch.ast that still has the original.
let scorebug;
if (rpcs3) {
  const out = path.join(here, 'generated', 'scorebug.json');
  run(process.execPath, ['--import', 'tsx', path.join(root, 'bridge', 'src', 'cli.ts'), 'scorebug', 'export', '--rpcs3', rpcs3, '--out', out]);
  const s = JSON.parse(fs.readFileSync(out, 'utf8')); if (s.stream) scorebug = s;
}
// The FBS donor roster for `FCS-online.exe swap` (PHOENIX26): --donors USR-DATA, else a BLUS31159-ROSTER-PHOENIX*
// folder on the Desktop / in Downloads (bridge/src/swap/find.ts looks in the same places at run time).
let swapDonors;
{
  let f = opt('donors');
  if (!f) for (const r of [path.join(os.homedir(), 'OneDrive', 'Desktop'), path.join(os.homedir(), 'Desktop'), path.join(os.homedir(), 'Downloads')].filter((p) => fs.existsSync(p)))
    for (const d of fs.readdirSync(r).filter((x) => /^BLUS31159-ROSTER-PHOENIX/i.test(x))) for (const p of [path.join(r, d, 'USR-DATA'), path.join(r, d, d, 'USR-DATA')]) if (!f && fs.existsSync(p)) f = p;
  if (f) swapDonors = { name: path.basename(path.dirname(f)), b64: fs.readFileSync(f).toString('base64') };
}
// FBS swaps and the generic home stadiums as this PC has them (`ncaa-bridge swap export`): the manifest goes in the
// payload, the files (uniform parts, logo streams) into the SEA asset swap-pack.bin
const swapBlob = path.join(here, 'generated', 'swap-pack.bin'); let swapPack;
if (rpcs3) {
  const m = path.join(here, 'generated', 'swap-pack.json');
  run(process.execPath, ['--import', 'tsx', path.join(root, 'bridge', 'src', 'cli.ts'), 'swap', 'export', '--rpcs3', rpcs3, '--out', m, '--blob', swapBlob]);
  swapPack = JSON.parse(fs.readFileSync(m, 'utf8'));
} else fs.writeFileSync(swapBlob, Buffer.alloc(0));
// Private playbooks the teams shaped on the site (`ncaa-bridge playbook sync` wrote them into this PC's archives; `playbook
// export` packs them, bridge/src/playbook-pack.ts): the manifest in the payload, the book entries in the SEA asset
// playbook-pack.bin. join writes each book into the same unused book slot of a member's qkl_fe2ig.ast, renames its list
// row and points the team at it.
const playbookBlob = path.join(here, 'generated', 'playbook-pack.bin'); let playbooks;
if (rpcs3) {
  const m = path.join(here, 'generated', 'playbook-pack.json');
  run(process.execPath, ['--import', 'tsx', path.join(root, 'bridge', 'src', 'cli.ts'), 'playbook', 'export', '--rpcs3', rpcs3, '--out', m, '--blob', playbookBlob]);
  const pm = JSON.parse(fs.readFileSync(m, 'utf8')); if (pm.books.length) playbooks = pm;
} else fs.writeFileSync(playbookBlob, Buffer.alloc(0));
// The online league's sign-in (docs/online-member-setup.md): the addresses the game-local NP adapter needs, read from
// the stock decrypted executable (spike/blaze/tools/np-adapter-rpcs3.mjs). The exe carries only these addresses; join
// assembles the adapter for the member's own profile on their PC. No mod patch word may touch what the adapter writes.
let npAdapter;
const stockElf = opt('elf') ?? path.join(root, 'spike', 'blaze', 'private', 'EBOOT.elf');
if (fs.existsSync(stockElf)) {
  const { extractTemplate } = await import('../spike/blaze/tools/np-adapter-rpcs3.mjs');
  npAdapter = extractTemplate(fs.readFileSync(stockElf));
  const taken = new Set([...Object.values(npAdapter.sites).flat(), 0x719560]);
  for (const e of entries) for (const m of e.block.matchAll(/^\s*- \[ *be32, *(0x[0-9a-fA-F]+),/gm)) {
    const va = Number(m[1]);
    if (taken.has(va) || (va >= npAdapter.codeVa && va < npAdapter.codeLimit) || (va >= npAdapter.stateVa && va < npAdapter.stateVa + 128)) throw new Error(`patch entry "${e.name}" writes 0x${va.toString(16)}, which the league sign-in uses`);
  }
  fs.writeFileSync(path.join(here, 'generated', 'np-adapter-template.json'), JSON.stringify(npAdapter));
} else console.log(`online sign-in: ${stockElf} not found; this build's join cannot set up the online league (pass --elf <stock decrypted 1.02 EBOOT.elf>)`);
const payload = { builtAt: new Date().toISOString().slice(0, 16).replace('T', ' '), site: 'https://fcs-mod.online', ppuHash, patches: entries, uniforms, uniformSets, ...(roster ? { roster } : {}), ...(genericRosters ? { genericRosters } : {}), ...(scorebug ? { scorebug } : {}), ...(swapDonors ? { swapDonors } : {}), ...(swapPack ? { swapPack } : {}), ...(playbooks ? { playbooks } : {}), ...(npAdapter ? { npAdapter } : {}) };
fs.writeFileSync(path.join(here, 'generated', 'payload.json'), JSON.stringify(payload));
console.log(`payload: ${entries.length} patch entries (${entries.reduce((a, e) => a + e.words, 0)} words), ${Object.keys(uniforms).length} stop-gap XMLs, ${uniformSets.length} uniform-set files (${(offset / 1048576).toFixed(1)} MB; ${fromLive} read from ${liveDlc ?? 'no DLC folder'}, ${touched} touched up)${roster ? `, roster save ${roster.dir} (${Object.keys(roster.files).length} files)` : ''}${genericRosters ? `, generic rosters ${genericRosters.rows.length} rows (${genericRosters.teams.map((t) => t.team).join(', ')})` : ', no generic roster plan'}${scorebug ? `, score bug fix (${scorebug.teams} teams)` : ''}${swapDonors ? `, swap donors ${swapDonors.name}` : ''}${playbooks ? `, ${playbooks.books.length} private playbook(s)` : ', no private playbooks'}${npAdapter ? `, online sign-in (${Object.values(npAdapter.sites).flat().length} call sites, code at 0x${npAdapter.codeVa.toString(16)})` : ', NO online sign-in'}`);

// ---- bundle
const dist = path.join(here, 'dist'); fs.mkdirSync(dist, { recursive: true });
const bundle = path.join(dist, 'fcs-online.cjs');
// Every program the exe starts goes through src/online/system.ts (Windows tools by full path under %SystemRoot%, no
// shell, never a bare name that the current folder could answer). The exe also carries bridge code that imports
// node:child_process itself, so that import is pointed at system.ts for every file but system.ts; the check after the
// build fails it if anything else still reaches the real module.
const guardFile = path.join(here, 'src', 'online', 'system.ts');
const guardChildProcess = { name: 'guard-child-process', setup(b) { b.onResolve({ filter: /^(node:)?child_process$/ }, (a) => (path.resolve(a.importer) === guardFile ? null : { path: guardFile })); } };
const built = await build({ entryPoints: [path.join(here, 'src', 'main.ts')], bundle: true, platform: 'node', format: 'cjs', target: 'node20', outfile: bundle, logLevel: 'warning', legalComments: 'none', loader: { '.html': 'text' }, plugins: [guardChildProcess], metafile: true });
const direct = Object.entries(built.metafile.inputs).filter(([file, i]) => path.resolve(file) !== guardFile && i.imports.some((m) => /^(node:)?child_process$/.test(m.path))).map(([file]) => file);
if (direct.length) throw new Error(`these files in the bundle start programs without src/online/system.ts: ${direct.join(', ')}`);
const viaGuard = Object.entries(built.metafile.inputs).filter(([, i]) => i.imports.some((m) => path.resolve(m.path) === guardFile)).map(([file]) => file);
console.log(`bundle: ${bundle} (${(fs.statSync(bundle).size / 1024).toFixed(0)} KB); programs are started through src/online/system.ts only (used by ${viaGuard.join(', ')})`);
if (args.includes('--no-exe')) process.exit(0);

// ---- single executable (Node SEA): blob, node.exe copy, inject
const seaCfg = path.join(dist, 'sea-config.json'); const blob = path.join(dist, 'sea-prep.blob');
// main without its folder (node runs in dist): the full path would put this PC's folder names into the exe
fs.writeFileSync(seaCfg, JSON.stringify({ main: path.basename(bundle), output: blob, disableExperimentalSEAWarning: true, assets: { 'uniform-pack.bin': packFile, 'swap-pack.bin': swapBlob, 'playbook-pack.bin': playbookBlob } }));
{ const r = spawnSync(process.execPath, ['--experimental-sea-config', seaCfg], { cwd: dist, stdio: 'inherit', shell: false }); if (r.status !== 0) throw new Error(`node --experimental-sea-config failed (exit ${r.status})`); }
const exe = path.join(dist, 'FCS-online.exe');
fs.copyFileSync(process.execPath, exe);
run(process.execPath, [path.join(root, 'node_modules', 'postject', 'dist', 'cli.js'), exe, 'NODE_SEA_BLOB', blob, '--sentinel-fuse', 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2']);
assertNoLocalPaths([exe]); // no folder or user names of this PC in the exe (installer/no-local-paths.mjs)
console.log(`exe: ${exe} (${(fs.statSync(exe).size / 1048576).toFixed(0)} MB, Node ${process.version})`);
// The exe is not code-signed: its SHA-256 goes next to it (FCS-online.exe.sha256) and is published with every release,
// so the site can show it and a member can compare (installer/checksum.mjs, installer/RELEASE.md).
const sum = writeChecksum(exe);
console.log(`sha256: ${sum.sha256}  (${sum.file})`);
