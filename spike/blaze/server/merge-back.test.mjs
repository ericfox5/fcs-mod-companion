// node --test spike/blaze/server/merge-back.test.mjs
// A joiner's own changes on their way back into the league file (2026-12-09): the team's change tables a joiner's
// console sends are kept apart from the league tables and handed to the commissioner's console when it asks for that
// member at the advance; a played game is listed for both; a joiner cannot move the week, change team or name
// another team's rows; a coach a joiner created is written into the file the commissioner's console is handed.
// Everything runs in this process against a temp data folder: never the real league. The dynasty file is the one of
// the 2026-11-04 console test (private/locker/299.bin); the tests that need it are skipped where it does not exist.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tmpDir } from './testkit.mjs';

const DIR = tmpDir('merge-back');
const PRIVATE = path.join(DIR, 'private');
for (const k of Object.keys(process.env)) if (/^NCAA_/i.test(k)) delete process.env[k];
process.env.NCAA_PRIVATE = PRIVATE; process.env.NCAA_CAPTURE = 'off'; process.env.NCAA_LOG_BODIES = '0';

const real = new URL('../private/locker/', import.meta.url);
const fixture = (cid) => { const u = new URL(`${cid}.bin`, real); return fs.existsSync(u) ? fs.readFileSync(u) : null; };
const base = fixture(299);
const have = !!base;

// A = the commissioner (team 40, coach 39 in the file), B joins with coach 55 (team 56), D creates a coach, C is nobody.
const A = 800001, B = 800002, C = 800003, D = 800004;
const DID = 20, FILE = 5;
fs.mkdirSync(path.join(PRIVATE, 'locker'), { recursive: true });
const tables = path.join(PRIVATE, 'dynasty-tables', String(DID));
fs.mkdirSync(tables, { recursive: true });
if (have) fs.writeFileSync(path.join(PRIVATE, 'locker', `${FILE}.bin`), base);
fs.writeFileSync(path.join(PRIVATE, 'locker', 'index.json'), JSON.stringify({ nextId: 6, contents: have ? {
  [FILE]: { cid: FILE, ccat: 'LeagueStorage', name: 'DYNASTY.dynasty', desc: `${DID};1`, perm: 0, coid: A, owner: A, persona: 'Alpha', attrs: [], tags: [], edat: 0, cdat: 1, udat: 1, size: base.length, status: 1, ucnt: 0, confirmed: true, uploadedBy: '', stst: 0, group: { component: 2148, type: 1, id: DID } },
} : {} }));
fs.writeFileSync(path.join(tables, 'COCH.json'), JSON.stringify({ table: 'COCH', columns: { INTC: ['CCID', 'TGID'] }, rows: [{ CCID: 39, TGID: 40 }, { CCID: 55, TGID: 56 }, { CCID: 60, TGID: 61 }], meta: {} }));
// the league's roster: players 5600 and 5601 are on team 56, 4000 on team 40
fs.writeFileSync(path.join(tables, 'PLAY.json'), JSON.stringify({ table: 'PLAY', columns: { INTC: ['PGID', 'TGID'] }, rows: [{ PGID: 5600, TGID: 56 }, { PGID: 5601, TGID: 56 }, { PGID: 4000, TGID: 40 }], meta: {} }));
fs.writeFileSync(path.join(PRIVATE, 'dynasties.json'), JSON.stringify({ nextId: 50, dynasties: {
  [DID]: { id: DID, request: { NAME: 'Joinable', MHUM: 12 }, createdAt: 1, createdBy: A, season: 1, week: 3, year: 0, state: 7, fileId: have ? FILE : 0, tables: {},
    members: [{ blazeId: A, persona: 'Alpha', ncId: 1, commissioner: true, team: 40, coach: 39 }] },
} }));

const logged = []; const realLog = console.log;
console.log = (...a) => { logged.push(a.join(' ')); };
test.after(() => { console.log = realLog; });

const { Writer, decode } = await import('./tdf.mjs');
const dod = await import('./dod.mjs');
const auth = await import('./league-auth.mjs');
const locker = await import('./locker.mjs');
const jf = await import('./joiner-file.mjs');
const { store, handleDod, pack4 } = dod;

const session = (userId, onlineId) => ({ userId, onlineId, personaId: userId, leagueAuthenticated: true, joinDynasties: [], active: true });
const sA = session(A, 'Alpha'), sB = session(B, 'Bravo'), sC = session(C, 'Charl'), sD = session(D, 'Delta');
function call(s, command, body = {}) {
  if (!auth.authorizeDod(command, body, s, store, locker.getContent)) return { denied: true };
  let out = {};
  handleDod({ p: { command }, body, session: s, reply: (_, build, note) => { const w = new Writer(); build?.(w); out = { body: decode(w.bytes()), note }; }, replyError: (code) => { out = { error: code }; } });
  return out;
}
const d = () => store.dynasties[DID];
const member = (id) => d().members.find((m) => m.blazeId === id);
// one table of an update: integer columns only, filtered on col = value
const table = (name, col, value, cols, rows) => ({ DYID: DID, TABL: pack4(name), TYPE: 1, FLTY: 1, PACK: 0, FILT: { COLM: pack4(col), VALU: value }, INTC: { items: cols.map(pack4) }, ROWS: { items: rows.map((r) => ({ INTV: { items: r } })) } });
const ask = (s, name, col, value) => call(s, 23, { DYNI: DID, TABL: pack4(name), UPDA: 0, FILT: { COLM: pack4(col), VALU: value } });
const got = (r) => (r.body?.ROWS?.items ?? []).map((x) => (x.INTV?.items ?? []).map(Number));
const teamUpdate = (s, team, tablesSent, end = {}) => {
  assert.ok(!call(s, 56, { DYID: DID, UPDT: 1 }).denied, 'a member may start a team update');
  for (const t of tablesSent) call(s, 12, t);
  return call(s, 57, { DYID: DID, FID: 0, NWST: 7, NWWK: 3, NWYR: 0, TMID: team, UPDT: 1, ...end });
};
const bTables = (ovr) => [
  table('PLYZ', 'PGID', 56, ['PGID', 'TGID', 'PPOS', 'POVR'], [[5600, 56, 3, ovr], [5601, 56, 7, 70], [4000, 40, 0, 99]]), // the last row is the commissioner's player
  table('TEMZ', 'TGID', 56, ['TGID', 'TRPA'], [[56, 1000]]),
  table('COCZ', 'CCID', 55, ['CCID', 'TGID', 'COPM'], [[55, 56, 12]]),
  table('PLSZ', 'TGID', 56, ['PGID', 'WTLS'], [[5600, 1], [4000, 1]]), // rows by player only: one theirs, one not
];

test('a joiner\'s team update is kept apart: no league table, week and team unchanged, counted as update 1', { skip: !have }, () => {
  assert.match(call(sB, 6, { DID, COCH: 55, CONT: 1023, DNF: 0, INID: 0, PASS: '' }).note, /joined DID 20 coach 55 team 56/);
  call(sB, 13); call(sB, 5, { DID });
  const r = teamUpdate(sB, 56, bTables(81), { NWWK: 9, NWST: 5 });
  assert.match(r.note, /UPDT 1/);
  assert.ok(!fs.existsSync(path.join(tables, 'PLYZ.json')), 'the league has no PLYZ table from a joiner');
  assert.equal(JSON.parse(fs.readFileSync(path.join(tables, 'PLAY.json'), 'utf8')).rows.length, 3);
  assert.equal(d().week, 3); assert.equal(d().state, 7);
  assert.equal(member(B).team, 56); assert.equal(member(B).pushGen, 1);
  assert.equal(d().update, null, 'the lock is back');
});

test('the commissioner\'s console is given those rows when it asks for that member; only rows that are the joiner\'s', { skip: !have }, () => {
  assert.deepEqual(got(ask(sA, 'PLYZ', 'PGID', 56)), [[5600, 56, 3, 81], [5601, 56, 7, 70]]);
  assert.deepEqual(got(ask(sA, 'TEMZ', 'TGID', 56)), [[56, 1000]]);
  assert.deepEqual(got(ask(sA, 'COCZ', 'CCID', 55)), [[55, 56, 12]]);
  assert.deepEqual(got(ask(sA, 'PLSZ', 'TGID', 56)), [[5600, 1]]);
  assert.equal(member(B).pushServed, 1);
  assert.deepEqual(got(ask(sA, 'PLYZ', 'PGID', 40)), [], 'nothing for the commissioner\'s own team');
  assert.deepEqual(got(ask(sA, 'REBZ', 'TGID', 56)), [], 'a table the joiner did not send');
});

test('nobody else is given them: not the joiner, not a stranger', { skip: !have }, () => {
  assert.deepEqual(got(ask(sB, 'PLYZ', 'PGID', 56)), []);
  const c = ask(sC, 'PLYZ', 'PGID', 56);
  assert.ok(c.denied || got(c).length === 0);
});

test('after the commissioner\'s upload the rows are in the league file and are not sent again; a newer update is', { skip: !have }, () => {
  assert.ok(!call(sA, 56, { DYID: DID, UPDT: 0 }).denied);
  call(sA, 57, { DYID: DID, FID: FILE, NWST: 7, NWWK: 4, NWYR: 0, TMID: 1023, UPDT: 0 });
  assert.equal(d().week, 4); assert.equal(member(B).pushMerged, 1);
  assert.deepEqual(got(ask(sA, 'PLYZ', 'PGID', 56)), [], 'last week\'s rows do not come back over the new week');
  teamUpdate(sB, 56, bTables(85), { NWWK: 4 });
  assert.equal(member(B).pushGen, 2);
  assert.deepEqual(got(ask(sA, 'PLYZ', 'PGID', 56))[0], [5600, 56, 3, 85]);
});

test('an upload the rows were never served before does not mark them merged', { skip: !have }, () => {
  teamUpdate(sB, 56, bTables(86), { NWWK: 4 });
  assert.equal(member(B).pushGen, 3);
  call(sA, 56, { DYID: DID, UPDT: 0 }); call(sA, 57, { DYID: DID, FID: FILE, NWST: 7, NWWK: 4, NWYR: 0, TMID: 1023, UPDT: 0 });
  assert.notEqual(member(B).pushMerged, 3);
  assert.deepEqual(got(ask(sA, 'PLYZ', 'PGID', 56))[0], [5600, 56, 3, 86]);
});

test('a joiner cannot move to another team with a team update, or name rows under another team\'s filter', { skip: !have }, () => {
  teamUpdate(sB, 61, [table('TEMZ', 'TGID', 61, ['TGID', 'TRPA'], [[61, 5]])], { NWWK: 4 });
  assert.equal(member(B).team, 56);
  assert.deepEqual(got(ask(sA, 'TEMZ', 'TGID', 61)), []);
  // their own table again, so the next tests start from a good one
  teamUpdate(sB, 56, bTables(86), { NWWK: 4 });
});

test('a game the joiner played: kept, listed for the commissioner and the joiner, in the week\'s results', { skip: !have }, () => {
  assert.ok(!call(sB, 56, { DYID: DID, UPDT: 2 }).denied);
  call(sB, 12, { DYID: DID, TABL: pack4('GINF'), TYPE: 0, FLTY: 2, GHID: 77, RTID: 56, PACK: 0, INTC: { items: ['GATG', 'GHTG', 'GASC', 'GHSC', 'GQTR', 'SGNM'].map(pack4) }, ROWS: { items: [{ INTV: { items: [56, 61, 24, 17, 4, 12] } }] } });
  assert.ok(!call(sB, 24, { DYID: DID, ATID: 56, HTID: 61, ATSC: 24, HTSC: 17, GMWK: 4, TMID: 56, CRCT: 0, STCT: 0, OTFL: 0 }).denied);
  call(sB, 57, { DYID: DID, FID: 0, NWST: 7, NWWK: 4, NWYR: 0, TMID: 56, UPDT: 2 });
  const kept = d().gameData?.['4'] ?? [];
  assert.equal(kept.length, 1); assert.equal(kept[0].team, 56);
  const games = (r) => (r.body.GAME?.items ?? []).map((g) => Number(g.TMID));
  assert.deepEqual(games(call(sA, 58, { DYID: DID, TMID: 1023, STAT: 7 })), [56], 'the console that advances is told there is game data for team 56');
  assert.deepEqual(games(call(sB, 58, { DYID: DID, TMID: 56, STAT: 7 })), [56]);
  const res = call(sA, 25, { DYID: DID, WKID: 4 });
  assert.match(res.note, /1 result\(s\) for team\(s\) 56/);
  assert.equal(d().week, 4);
});

test('a joiner cannot upload game data for a team that is not theirs', { skip: !have }, () => {
  call(sB, 56, { DYID: DID, UPDT: 2 });
  call(sB, 12, { DYID: DID, TABL: pack4('GINF'), TYPE: 0, FLTY: 2, GHID: 78, RTID: 40, PACK: 0, INTC: { items: ['GATG', 'GHTG', 'GASC', 'GHSC', 'GQTR', 'SGNM'].map(pack4) }, ROWS: { items: [{ INTV: { items: [40, 61, 70, 0, 4, 13] } }] } });
  call(sB, 57, { DYID: DID, FID: 0, NWST: 7, NWWK: 4, NWYR: 0, TMID: 40, UPDT: 2 }); // refused as a request, or its data is
  call(sB, 57, { DYID: DID, FID: 0, NWST: 7, NWWK: 4, NWYR: 0, TMID: 56, UPDT: 2 }); // and under their own team it is still not their game
  assert.equal((d().gameData?.['4'] ?? []).length, 1);
  assert.equal(d().gameData['4'][0].team, 56);
  assert.equal(d().update, null, 'the lock is back');
});

test('a coach a joiner created is written into the file the commissioner\'s console is handed, once', { skip: !have }, () => {
  const o = jf.openDynastyBlob(base); const cont = o.file.table('CONT');
  let pick = null; for (let r = 0; r < cont.recordCount && !pick; r++) { const t = Number(cont.get(r, 'TGID')), c = Number(cont.get(r, 'CCID')); if (Number(cont.get(r, 'COPS')) === 0 && t !== 40 && t !== 56 && t < 1023 && c < 1023) pick = { cnid: Number(cont.get(r, 'CNID')), team: t, holder: c }; }
  assert.ok(pick);
  assert.ok(!call(sD, 56, { DYID: DID, UPDT: 4 }).denied);
  call(sD, 12, { DYID: DID, TABL: pack4('COCH'), INTC: { items: [pack4('CCID'), pack4('TGID'), pack4('CNID'), pack4('CFUC')] }, ROWS: { items: [{ INTV: { items: [901, 1023, 1023, 1] } }] } });
  assert.match(call(sD, 6, { DID, COCH: 65535, CONT: pick.cnid, DNF: 0, INID: 0, PASS: '' }).note, new RegExp(`joined DID 20 coach 901 team ${pick.team}`));
  assert.equal(d().fileId, FILE, 'nothing changes for a console that is inside');
  // the commissioner comes in through the hub and loads
  call(sA, 13); call(sA, 5, { DID });
  const pub = d().fileId;
  assert.notEqual(pub, FILE); assert.equal(d().patch?.base, FILE); assert.match(d().patch.key, /^join\|/);
  const f = jf.openDynastyBlob(locker.readContentBlob(pub)).file;
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(pub)), { coach: 39, team: 40 }, 'still the commissioner\'s file');
  const coch = f.table('COCH'); let row = -1; for (let i = 0; i < coch.recordCount; i++) if (Number(coch.get(i, 'CCID')) === 901) row = i;
  assert.ok(row >= 0, 'the created coach has a row'); assert.equal(Number(coch.get(row, 'TGID')), pick.team); assert.equal(Number(coch.get(row, 'CFUC')), 1);
  assert.deepEqual(jf.dynastyFileHasCoaches(locker.readContentBlob(pub), [901, pick.holder]), [true, false], 'in place of the coach who held the job');
  assert.equal(f.table('COCH').recordCount, o.file.table('COCH').recordCount, 'no row added or lost');
  // a second load publishes nothing new
  call(sA, 13); call(sA, 5, { DID }); assert.equal(d().fileId, pub);
  // the joiner's copy is made from that file
  call(sD, 13);
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(member(D).dynastyFileId)), { coach: 901, team: pick.team });
  // the commissioner's console uploads (here: the published file again): the coach is in the league file, nothing more to publish
  call(sA, 56, { DYID: DID, UPDT: 0 }); call(sA, 57, { DYID: DID, FID: pub, NWST: 7, NWWK: 5, NWYR: 0, TMID: 1023, UPDT: 0 });
  assert.equal(d().patch, null);
  call(sA, 13); call(sA, 5, { DID });
  assert.equal(d().fileId, pub); assert.equal(d().patch, null);
});

// 2026-12-09 (FCS online round, C7): TEMZ carries a blob column (TPIP). The advancing console froze copying it, first
// sent empty ('0x...' text read as bare hex), then sent as the 7 bytes. Blobs are now written correctly (blobBytes), but
// a joiner's blob column is left out of the rows handed to the commissioner's console; the rest of the row still goes.
test('a joiner\'s TEMZ goes to the commissioner\'s console without its blob column (TPIP)', { skip: !have }, () => {
  assert.equal(dod.blobBytes('0x08010000800000').toString('hex'), '08010000800000', 'as tdf.mjs reads a blob');
  assert.equal(dod.blobBytes('08010000800000').toString('hex'), '08010000800000', 'bare hex (web edits)');
  assert.equal(dod.blobBytes(undefined).length, 0);
  const temz = { DYID: DID, TABL: pack4('TEMZ'), TYPE: 1, FLTY: 1, PACK: 0, FILT: { COLM: pack4('TGID'), VALU: 56 },
    SINT: { items: ['TRPA', 'TGID'].map(pack4) }, INTC: { items: [pack4('NCID')] }, BINC: { items: [pack4('TPIP')] },
    ROWS: { items: [{ SINT: { items: [6000, 56] }, INTV: { items: [2] }, BINY: { items: ['0x08010000800000'] } }] } };
  teamUpdate(sB, 56, [temz], { NWWK: 5 });
  const r = ask(sA, 'TEMZ', 'TGID', 56);
  const rows = r.body?.ROWS?.items ?? [];
  assert.equal(rows.length, 1);
  assert.equal(rows[0].BINY, undefined, 'no blob list in the row');
  assert.deepEqual(r.body.BINC?.items ?? [], [], 'no blob column named');
  assert.deepEqual(rows[0].SINT.items.map(Number), [6000, 56]);
  assert.deepEqual(rows[0].INTV.items.map(Number), [2]);
  assert.match(r.note, /blob column TPIP left out/);
  const kept = JSON.parse(fs.readFileSync(path.join(PRIVATE, 'dynasty-member-tables', String(DID), String(B), 'TEMZ.json'), 'utf8'));
  assert.equal(kept.rows[0].TPIP, '0x08010000800000', 'what the joiner sent is kept as it was');
});

// 2026-12-09 (FCS online round, C7): the joiner's console sends PLYZ filtered on PGID = its team id; the console that
// advances asks for PLYZ on TGID = that team id. Both name the same team: the rows go out either way.
test('a joiner\'s PLYZ reaches the commissioner\'s console when it asks on TGID, the way the console does', { skip: !have }, () => {
  teamUpdate(sB, 56, bTables(87), { NWWK: 5 });
  assert.deepEqual(got(ask(sA, 'PLYZ', 'TGID', 56)), [[5600, 56, 3, 87], [5601, 56, 7, 70]]);
  assert.deepEqual(got(ask(sA, 'PLYZ', 'PGID', 56)), [[5600, 56, 3, 87], [5601, 56, 7, 70]]);
  assert.deepEqual(got(ask(sA, 'PLYZ', 'TGID', 40)), [], 'nothing for the commissioner\'s own team');
  assert.deepEqual(got(ask(sB, 'PLYZ', 'TGID', 56)), [], 'not the joiner');
  assert.deepEqual(got(ask(sA, 'TEMZ', 'PGID', 56)), [], 'other tables still need their own filter column');
});

// 2026-12-09 (FCS online round, C8): the advance kept a joiner's board but not their depth chart (DCHT has no change
// table; the joiner's console sends its chart as a .userdepth XML upload). The league file the commissioner's console
// is handed now carries each joiner's latest chart, slot by slot, players on that team only.
test('a joiner\'s .userdepth goes into the league file the commissioner\'s console is handed', { skip: !have }, () => {
  const base0 = d().fileId; assert.equal(d().patch, null, 'starting from a console upload');
  const dc = jf.openDynastyBlob(locker.readContentBlob(base0)).file.table('DCHT');
  const qb = (blob) => { const t = jf.openDynastyBlob(blob).file.table('DCHT'); const a = []; for (let i = 0; i < t.recordCount; i++) if (Number(t.get(i, 'TGID')) === 56 && Number(t.get(i, 'PPOS')) === 0) a.push([Number(t.get(i, 'ddep')), Number(t.get(i, 'PGID'))]); return a.sort((x, y) => x[0] - y[0]).map((x) => x[1]); };
  const before = qb(locker.readContentBlob(base0));
  assert.ok(before.length >= 2 && before[0] !== before[1]);
  let stranger = 0; for (let i = 0; i < dc.recordCount && !stranger; i++) if (Number(dc.get(i, 'TGID')) === 40) stranger = Number(dc.get(i, 'PGID'));
  const xml = `<OnlineDynastyDepthChart><team id="56"><player id="${before[1]}" position="0" depth="0"/><player id="${before[0]}" position="0" depth="1"/><player id="${stranger}" position="0" depth="2"/></team></OnlineDynastyDepthChart>`;
  // B's console uploads it (createContent, the bytes, confirmed and tied to the dynasty)
  let info = null;
  locker.handleLocker({ p: { command: 1 }, body: { CCAT: 'LeagueStorage', NAME: 'Bravo;20;0;0.userdepth' }, session: sB, reply: (b) => { info = b; }, replyError: () => {} });
  const cid = Number(info?.INFO?.CID ?? info?.CID ?? Math.max(...[...Array(200).keys()].filter((k) => locker.getContent(k)?.name === 'Bravo;20;0;0.userdepth')));
  assert.ok(locker.replaceContentBlob(cid, Buffer.from(xml, 'latin1')));
  Object.assign(locker.getContent(cid), { confirmed: true, status: 1, group: { component: 2148, type: 1, id: DID } });
  assert.deepEqual(jf.parseUserDepth(Buffer.from(xml)).slots.length, 3);
  // the commissioner comes in through the hub and loads
  call(sA, 13); call(sA, 5, { DID });
  const pub = d().fileId;
  assert.notEqual(pub, base0); assert.equal(d().patch?.base, base0);
  const after = qb(locker.readContentBlob(pub));
  assert.deepEqual(after.slice(0, 2), [before[1], before[0]], 'QB1 and QB2 as the joiner set them');
  assert.equal(after[2], before[2], 'a player of another team is left out: the slot keeps the file\'s player');
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(pub)), { coach: 39, team: 40 }, 'still the commissioner\'s file');
  assert.ok(logged.some((l) => /team 56 depth chart from Bravo: 2 slot\(s\) changed, 1 player\(s\) not on the team left out/.test(l)));
  call(sA, 13); call(sA, 5, { DID }); assert.equal(d().fileId, pub, 'a second load publishes nothing new');
  // the console's next upload carries it: nothing more to publish
  call(sA, 56, { DYID: DID, UPDT: 0 }); call(sA, 57, { DYID: DID, FID: pub, NWST: 7, NWWK: 6, NWYR: 0, TMID: 1023, UPDT: 0 });
  call(sA, 13); call(sA, 5, { DID });
  assert.equal(d().fileId, pub); assert.equal(d().patch, null);
});

test('member edits on their own: user marks for a joiner\'s team and coach, nothing for a coach at another team', { skip: !have }, () => {
  const blob = locker.readContentBlob(FILE);
  const o = jf.openDynastyBlob(blob).file;
  const coch = o.table('COCH'); let other = null;
  for (let i = 0; i < coch.recordCount && !other; i++) { const t = Number(coch.get(i, 'TGID')); if (t > 0 && t < 1023 && t !== 56 && t !== 40) other = { coach: Number(coch.get(i, 'CCID')), team: t }; }
  const r = jf.applyMemberEdits(blob, [{ team: 56, coach: 55, ncId: 7, depth: null, who: 'B' }, { team: 56 === other.team ? 57 : 56, coach: other.coach, ncId: 8, depth: null, who: 'X' }]);
  assert.ok(r.changes.some((c) => c === 'TEAM 56: NCID 0 -> 7'));
  assert.ok(r.notes.some((n) => /X: coach \d+ is at team \d+, not 56 \(left alone\)/.test(n)));
  const f = jf.openDynastyBlob(r.blob).file; const tm = f.table('TEAM'); let n = null;
  for (let i = 0; i < tm.recordCount; i++) if (Number(tm.get(i, 'TGID')) === 56) n = Number(tm.get(i, 'NCID'));
  assert.equal(n, 7);
  assert.equal(jf.applyMemberEdits(r.blob, [{ team: 56, coach: 55, ncId: 7, depth: null }], { dryRun: true }).changes.length, 0, 'applied once, nothing left to do');
  assert.equal(jf.parseUserDepth(Buffer.from('<html>')), null);
  assert.equal(jf.parseUserDepth(Buffer.from('<OnlineDynastyDepthChart><team id="1"></team><team id="2"></team></OnlineDynastyDepthChart>')), null, 'one team per file');
});
