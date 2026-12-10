// node --test spike/blaze/server/join-flow.test.mjs
// Joining a dynasty (2026-12-08): the joiner's own copy of the dynasty file, the join update a new coach needs
// (UPDT 4), and what the search list says about members and the season.
// Everything runs in this process against a temp data folder: never the real league. The dynasty file is the one of
// the 2026-11-04 console test (private/locker/299.bin, with the hand-made joiner copy 311.bin to compare with); the
// tests that need it are skipped where those files do not exist.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { tmpDir } from './testkit.mjs';

const DIR = tmpDir('join-flow');
const PRIVATE = path.join(DIR, 'private');
for (const k of Object.keys(process.env)) if (/^NCAA_/i.test(k)) delete process.env[k];
process.env.NCAA_PRIVATE = PRIVATE; process.env.NCAA_CAPTURE = 'off'; process.env.NCAA_LOG_BODIES = '0';

const real = new URL('../private/locker/', import.meta.url);
const fixture = (cid) => { const u = new URL(`${cid}.bin`, real); return fs.existsSync(u) ? fs.readFileSync(u) : null; };
const base = fixture(299), handMade = fixture(311);
const have = !!base;

// A = the commissioner (team 40, coach 39 in the file), B joins with coach 55 (team 56), C and D are bystanders.
const A = 800001, B = 800002, C = 800003, D = 800004;
const DID = 20, FILE = 5;
fs.mkdirSync(path.join(PRIVATE, 'locker'), { recursive: true });
fs.mkdirSync(path.join(PRIVATE, 'dynasty-tables', String(DID)), { recursive: true });
if (have) fs.writeFileSync(path.join(PRIVATE, 'locker', `${FILE}.bin`), base);
fs.writeFileSync(path.join(PRIVATE, 'locker', 'index.json'), JSON.stringify({ nextId: 6, contents: have ? {
  [FILE]: { cid: FILE, ccat: 'LeagueStorage', name: 'DYNASTY.dynasty', desc: `${DID};1`, perm: 0, coid: A, owner: A, persona: 'Alpha', attrs: [], tags: [], edat: 0, cdat: 1, udat: 1, size: base.length, status: 1, ucnt: 0, confirmed: true, uploadedBy: '', stst: 0, group: { component: 2148, type: 1, id: DID } },
} : {} }));
const COCH = { table: 'COCH', columns: { INTC: ['CCID', 'TGID'] }, rows: [{ CCID: 39, TGID: 40 }, { CCID: 55, TGID: 56 }, { CCID: 60, TGID: 61 }], meta: {} };
fs.writeFileSync(path.join(PRIVATE, 'dynasty-tables', String(DID), 'COCH.json'), JSON.stringify(COCH));
fs.writeFileSync(path.join(PRIVATE, 'dynasties.json'), JSON.stringify({ nextId: 50, dynasties: {
  [DID]: { id: DID, request: { NAME: 'Joinable', MHUM: 12 }, createdAt: 1, createdBy: A, season: 1, week: 0, year: 0, state: 5, fileId: have ? FILE : 0, tables: {},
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
const member = (id, did = DID) => store.dynasties[did].members.find((m) => m.blazeId === id);
const unpack = (blob) => zlib.inflateSync(blob);

test('the joiner copy: DEID, the coach flag and the member id on team and coach change, nothing else; same bytes as the hand-made copy', { skip: !have }, () => {
  const before = Buffer.from(base);
  assert.deepEqual(jf.dynastyFileOwner(base), { coach: 39, team: 40 });
  const r = jf.buildJoinerDynastyFile(base, { coach: 55, team: 56, ncId: 3 });
  assert.deepEqual(jf.dynastyFileOwner(r.blob), { coach: 55, team: 56 });
  assert.equal(r.changes.length, 4); // DEID, COCH.CFUC, COCH.NCID (added 2026-12-08, see joiner-file.mjs), TEAM.NCID
  assert.ok(before.equals(base), 'the base file is not touched');
  const a = unpack(base), b = unpack(r.blob);
  assert.equal(a.length, b.length, 'the database keeps its size');
  assert.equal(b.readUInt32BE(0), jf.fnv1(b.subarray(4)), 'the prefix is the hash of the new database');
  let diff = 0; for (let i = 4; i < a.length; i++) if (a[i] !== b[i]) diff++;
  assert.ok(diff > 0 && diff < 64, `${diff} database bytes differ`);
  if (handMade) { // the copy the 2026-11-04 console test loaded, plus the coach's member id (that copy left it 0)
    const h = unpack(handMade); let d2 = 0; for (let i = 4; i < h.length; i++) if (h[i] !== b[i]) d2++;
    assert.ok(h.length === b.length && d2 > 0 && d2 <= 8, `${d2} bytes apart from the hand-made copy`);
  }
  // building again from the copy changes nothing more
  assert.ok(unpack(jf.buildJoinerDynastyFile(r.blob, { coach: 55, team: 56, ncId: 3 }).blob).equals(b));
});
test('the joiner copy is refused for a coach or team the file cannot give', { skip: !have }, () => {
  assert.throws(() => jf.buildJoinerDynastyFile(base, { coach: 55, team: 0 }), /no team/);
  assert.throws(() => jf.buildJoinerDynastyFile(base, { coach: 55, team: 1023 }), /no team/);
  assert.throws(() => jf.buildJoinerDynastyFile(base, { coach: 64999, team: 56 }), /not in COCH/);
  assert.throws(() => jf.buildJoinerDynastyFile(base, { coach: 55, team: 40 }), /is at team 56, not 40/);
  assert.throws(() => jf.buildJoinerDynastyFile(Buffer.from('not a file'), { coach: 55, team: 56 }));
});

test('the search list: members counted (CHUM), first season is season 0 there, loads keep SEAS as it was', () => {
  const found = call(sC, 22, { NAME: '', MAXR: 50 });
  const row = found.body.DLST.items.find((x) => Number(x.DID) === DID);
  assert.equal(Number(row.CHUM), 1); assert.equal(Number(row.MHUM), 12); assert.equal(Number(row.SEAS), 0);
  assert.equal(Number(call(sA, 5, { DID }).body.SEAS), 1, 'getDynasty is unchanged');
  store.dynasties[DID].season = 3;
  assert.equal(Number(call(sC, 22, { NAME: '', MAXR: 50 }).body.DLST.items.find((x) => Number(x.DID) === DID).SEAS), 2);
  store.dynasties[DID].season = 1;
});

test('a join update (UPDT 4) from someone who may join: accepted, kept apart from the league tables, lock released', () => {
  assert.ok(call(sC, 56, { DYID: DID, UPDT: 1 }).denied, 'no other kind of update from a non-member');
  assert.ok(call(sC, 56, { DYID: DID, UPDT: 0 }).denied);
  assert.ok(call(sC, 12, { DYID: DID, TABL: pack4('COCH') }).denied, 'no rows before the update is started');
  assert.ok(call(sC, 57, { DYID: DID, UPDT: 4, FID: 0 }).denied);
  assert.ok(!call(sC, 56, { DYID: DID, UPDT: 4 }).denied);
  assert.equal(store.dynasties[DID].update.byUser, C); assert.equal(store.dynasties[DID].update.updt, 4);
  assert.ok(call(sD, 56, { DYID: DID, UPDT: 4 }).denied, 'one join update at a time');
  assert.ok(call(sD, 12, { DYID: DID, TABL: pack4('COCH') }).denied, 'nobody writes into somebody else\'s');
  const rows = { DYID: DID, TABL: pack4('COCH'), INTC: { items: [pack4('CCID'), pack4('TGID')] }, ROWS: { items: [{ INTV: { items: [900, 61] } }] } };
  assert.ok(!call(sC, 12, rows).denied);
  assert.ok(call(sC, 57, { DYID: DID, UPDT: 1, FID: 0, TMID: 61 }).denied, 'it ends as the kind it started as');
  assert.ok(!call(sC, 57, { DYID: DID, UPDT: 4, FID: 0, NWST: 9, NWWK: 9, NWYR: 9, TMID: 61 }).denied);
  const d = store.dynasties[DID];
  assert.equal(d.update, null, 'the lock is back');
  assert.equal(d.state, 5); assert.equal(d.week, 0); assert.equal(d.year, 0); // a joiner's update never moves the league's week
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(PRIVATE, 'dynasty-tables', String(DID), 'COCH.json'), 'utf8')).rows, COCH.rows, 'the league COCH table is as it was');
  const mine = JSON.parse(fs.readFileSync(path.join(PRIVATE, 'dynasty-member-tables', String(DID), String(C), 'COCH.json'), 'utf8'));
  assert.deepEqual(mine.rows, [{ CCID: 900, TGID: 61 }]);
  assert.deepEqual(d.members.map((m) => m.blazeId), [A], 'sending the update is not joining');
  // the commissioner holding the lock keeps a joiner out
  assert.ok(!call(sA, 56, { DYID: DID, UPDT: 1 }).denied);
  assert.ok(call(sD, 56, { DYID: DID, UPDT: 4 }).denied);
  assert.ok(!call(sA, 57, { DYID: DID, UPDT: 1, FID: 0, TMID: 40 }).denied);
});
test('a join update is not open on a dynasty the caller could not join', () => {
  const priv = Number(call(sA, 2, { NAME: 'Closed', MHUM: 12, PRIV: 1 }).body.DID);
  assert.ok(call(sC, 56, { DYID: priv, UPDT: 4 }).denied, 'private, not invited');
  const pw = Number(call(sA, 2, { NAME: 'Locked', MHUM: 12, PASS: 'secret' }).body.DID);
  assert.ok(call(sC, 56, { DYID: pw, UPDT: 4 }).denied, 'a password nobody gave yet');
  assert.match(call(sC, 100, { DYID: pw, PENT: 'secret' }).note, /password accepted/);
  assert.ok(!call(sC, 56, { DYID: pw, UPDT: 4 }).denied);
  assert.ok(!call(sC, 57, { DYID: pw, UPDT: 4, FID: 0 }).denied);
  const full = Number(call(sA, 2, { NAME: 'Full', MHUM: 1 }).body.DID);
  assert.ok(call(sC, 56, { DYID: full, UPDT: 4 }).denied, 'full');
  store.dynasties[DID].removed = [{ blazeId: D, persona: 'Delta', at: 1, by: A }];
  assert.ok(call(sD, 56, { DYID: DID, UPDT: 4 }).denied, 'removed by the commissioner');
  store.dynasties[DID].removed = [];
});

test('joining with a coach of the file: the joiner gets their own copy, everybody else keeps the shared file', { skip: !have }, () => {
  const r = call(sB, 6, { DID, COCH: 55, CONT: 1023, DNF: 0, INID: 0, PASS: '' });
  assert.match(r.note, /joined DID 20 coach 55 team 56/);
  const m = member(B);
  // No copy at the join itself: a file id that changes right after the join sends the console back out (seen in game
  // 2026-12-08). The copy is made when the joiner next comes in through the hub.
  assert.equal(m.dynastyFileId, undefined);
  assert.equal(Number(call(sB, 58, { DYID: DID, TMID: 56, STAT: 5 }).body.DFID), FILE);
  call(sB, 13);
  assert.ok(m.dynastyFileId && m.dynastyFileId !== FILE); assert.equal(m.dynastyFileBase, FILE);
  const c = locker.getContent(m.dynastyFileId);
  assert.equal(c.name, 'DYNASTY.dynasty'); assert.equal(c.uploadedBy, 'league'); assert.equal(c.group.id, DID);
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(m.dynastyFileId)), { coach: 55, team: 56 });
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(FILE)), { coach: 39, team: 40 }, 'the shared file is untouched');
  assert.equal(Number(call(sB, 5, { DID }).body.FID), m.dynastyFileId);
  assert.equal(Number(call(sB, 58, { DYID: DID, TMID: 56, STAT: 5 }).body.DFID), m.dynastyFileId);
  // The commissioner's console is handed the league file with the joiner's team marked as a user's (FCS online round
  // 2026-12-09: a team joined with a coach of the file stayed a CPU team, TEAM.NCID 0, in the file that advances).
  const pub = Number(call(sA, 5, { DID }).body.FID);
  assert.notEqual(pub, FILE);
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(pub)), { coach: 39, team: 40 }, 'still the commissioner\'s file');
  const ncid = (blob, table, col, v) => { const t = jf.openDynastyBlob(blob).file.table(table); for (let i = 0; i < t.recordCount; i++) if (Number(t.get(i, col)) === v) return Number(t.get(i, 'NCID')); return null; };
  const joinerNcid = ncid(locker.readContentBlob(m.dynastyFileId), 'TEAM', 'TGID', 56);
  assert.ok(joinerNcid > 0);
  assert.equal(ncid(locker.readContentBlob(pub), 'TEAM', 'TGID', 56), joinerNcid, 'the joiner\'s team is a user team in the league file');
  assert.equal(ncid(locker.readContentBlob(pub), 'COCH', 'CCID', 55), joinerNcid, 'and so is their coach');
  assert.equal(ncid(locker.readContentBlob(FILE), 'TEAM', 'TGID', 56), 0, 'the console\'s own upload is untouched');
  assert.ok(logged.some((l) => new RegExp(`dynasty file ${pub} published = file 5 \\+ .*TEAM 56: NCID 0 -> ${joinerNcid}`).test(l)));
  assert.equal(Number(call(sA, 58, { DYID: DID, TMID: 40, STAT: 5 }).body.DFID), pub);
  assert.equal(Number(call(sA, 5, { DID }).body.FID), pub, 'a second load publishes nothing new');
  assert.equal(Number(call(sC, 22, { NAME: '', MAXR: 50 }).body.DLST.items.find((x) => Number(x.DID) === DID).FID), pub, 'a visitor previews the league file');
  assert.equal(Number(call(sC, 22, { NAME: '', MAXR: 50 }).body.DLST.items.find((x) => Number(x.DID) === DID).CHUM), 2);
  assert.ok(logged.some((l) => /dynasty file \d+ published for Bravo = file 5 with DEID: coach 39 -> 55, team 40 -> 56/.test(l)));
  // the joiner's copy follows that league file at their next hub visit; after that the hub and a second join do not
  // build it again
  call(sB, 13); assert.equal(member(B).dynastyFileBase, pub);
  const cid = m.dynastyFileId;
  call(sB, 13); call(sB, 6, { DID, COCH: 55 }); call(sB, 13);
  assert.equal(member(B).dynastyFileId, cid);
});
test('the copy follows the commissioner\'s uploads, but only when the joiner comes in through the hub', { skip: !have }, () => {
  const d = store.dynasties[DID], m = member(B), old = m.dynastyFileId;
  const next = locker.publishContent(FILE, base); // stands for the commissioner's next upload
  d.fileId = d.consoleFileId = next.cid;
  assert.equal(Number(call(sB, 5, { DID }).body.FID), old, 'inside the dynasty the file id holds still');
  assert.equal(Number(call(sB, 58, { DYID: DID, TMID: 56, STAT: 5 }).body.DFID), old);
  call(sB, 13);
  assert.notEqual(m.dynastyFileId, old); assert.equal(m.dynastyFileBase, next.cid);
  assert.equal(locker.getContent(old), undefined, 'the superseded copy is removed');
  assert.ok(locker.getContent(FILE), 'a file a console uploaded is never removed that way');
  assert.equal(locker.discardPublished(FILE), false);
  assert.equal(Number(call(sB, 5, { DID }).body.FID), m.dynastyFileId);
  assert.deepEqual(jf.dynastyFileOwner(locker.readContentBlob(m.dynastyFileId)), { coach: 55, team: 56 });
});
test('a joiner who leaves takes their copy with them; a taken team gives no team and no copy', { skip: !have }, () => {
  const r = call(sC, 6, { DID, COCH: 55 });
  assert.match(r.note, /joined DID 20 coach 55 team 0/, 'the team already has a user');
  assert.equal(member(C).dynastyFileId, undefined);
  const cid = member(B).dynastyFileId;
  assert.ok(!call(sB, 14, { DID }).denied);
  assert.equal(member(B), undefined); assert.equal(locker.getContent(cid), undefined);
  assert.ok(!call(sC, 14, { DID }).denied);
});
test('joining with the coach sent in the join update takes the team from that row', () => {
  // C's update above carried coach 900 at team 61 (a team with a CPU coach, 60, in the league table)
  const r = call(sC, 6, { DID, COCH: 900 });
  assert.match(r.note, /joined DID 20 coach 900 team 61/);
  assert.equal(member(C).team, 61); assert.equal(member(C).coach, 900);
  assert.ok(!call(sC, 14, { DID }).denied);
});

// What the consoles really do (FCS 2.0 and 1.0 in RPCS3, 2026-12-08): a new coach is pushed as one COCH row with no
// team (TGID 1023), then the join names the CONTRACT signed (CONT = CNID) and COCH 65535.
const push = (s, did, rows) => {
  assert.ok(!call(s, 56, { DYID: did, UPDT: 4 }).denied);
  for (const r of rows) call(s, 12, r);
};
test('the builder with a contract: the new coach takes the job, the row and the team of the coach who held it', { skip: !have }, () => {
  const o = jf.openDynastyBlob(base); const cont = o.file.table('CONT'), coch = o.file.table('COCH');
  let pick = null; for (let r = 0; r < cont.recordCount && !pick; r++) { const t = Number(cont.get(r, 'TGID')), c = Number(cont.get(r, 'CCID')); if (Number(cont.get(r, 'COPS')) === 0 && t !== 40 && t < 1023 && c < 1023) pick = { cnid: Number(cont.get(r, 'CNID')), team: t, holder: c }; }
  assert.ok(pick, 'the file has a head coach contract on another team');
  const rows = coch.recordCount;
  const r = jf.buildJoinerDynastyFile(base, { coach: 901, team: pick.team, ncId: 7, coachRow: { CCID: 901, TGID: 1023, CNID: 1023, CFUC: 1 }, contract: pick.cnid });
  assert.deepEqual(jf.dynastyFileOwner(r.blob), { coach: 901, team: pick.team });
  const n = jf.openDynastyBlob(r.blob); const c2 = n.file.table('COCH'), k2 = n.file.table('CONT');
  assert.equal(c2.recordCount, rows, 'the coach table keeps its size: the new coach replaces the old holder');
  let mine = -1, old = -1; for (let i = 0; i < c2.recordCount; i++) { if (Number(c2.get(i, 'CCID')) === 901) mine = i; if (Number(c2.get(i, 'CCID')) === pick.holder) old = i; }
  assert.ok(mine >= 0); assert.equal(old, -1, 'the coach who held the job is gone');
  assert.equal(Number(c2.get(mine, 'TGID')), pick.team); assert.equal(Number(c2.get(mine, 'CNID')), pick.cnid); assert.equal(Number(c2.get(mine, 'CFUC')), 1);
  let holder = -1; for (let i = 0; i < k2.recordCount; i++) if (Number(k2.get(i, 'CNID')) === pick.cnid) holder = Number(k2.get(i, 'CCID'));
  assert.equal(holder, 901);
  assert.throws(() => jf.buildJoinerDynastyFile(base, { coach: 901, team: 40, ncId: 7, coachRow: { CCID: 901 }, contract: pick.cnid }), 'a contract of another team is refused');
  globalThis.__pick = pick;
});
test('a created coach (COCH 65535 + the contract signed): placed on the team of the contract, copy at the hub, both members in the maps', { skip: !have }, () => {
  const pick = globalThis.__pick;
  push(sD, DID, [{ DYID: DID, TABL: pack4('COCH'), INTC: { items: [pack4('CCID'), pack4('TGID'), pack4('CNID'), pack4('CFUC')] }, ROWS: { items: [{ INTV: { items: [901, 1023, 1023, 1] } }] } }]);
  const d = store.dynasties[DID]; const before = d.fileId;
  const r = call(sD, 6, { DID, COCH: 65535, CONT: pick.cnid, DNF: 0, INID: 0, PASS: '' });
  assert.match(r.note, new RegExp(`joined DID 20 coach 901 team ${pick.team}`));
  const m = member(D);
  assert.equal(m.team, pick.team); assert.equal(m.contract, pick.cnid); assert.equal(m.dynastyFileId, undefined);
  assert.equal(d.fileId, before);
  call(sD, 13);
  assert.ok(m.dynastyFileId);
  assert.equal(jf.dynastyFileOwner(locker.readContentBlob(m.dynastyFileId)).team, pick.team);
  assert.ok(!call(sD, 14, { DID }).denied);
});
test('a joiner is given the same member maps as the commissioner, and the load of a joiner does not hide the dynasty from the search', { skip: !have }, () => {
  const r = call(sB, 6, { DID, COCH: 55, CONT: 1023, DNF: 0, INID: 0, PASS: '' });
  assert.match(r.note, /joined DID 20 coach 55 team 56/);
  call(sB, 13); call(sB, 5, { DID });
  const a = call(sA, 58, { DYID: DID, TMID: 40, STAT: 5 }), b = call(sB, 58, { DYID: DID, TMID: 56, STAT: 5 });
  assert.match(a.note, /T2B \[\[800001,40\],\[800002,56\]\]/); assert.match(b.note, /T2B \[\[800001,40\],\[800002,56\]\]/);
  assert.equal(a.note.replace(/DFID \d+/, '').replace(/TMID \d+/, ''), b.note.replace(/DFID \d+/, '').replace(/TMID \d+/, ''));
  const row = call(sC, 22, { NAME: '', MAXR: 50 }).body.DLST.items.find((x) => Number(x.DID) === DID);
  assert.ok(row, 'still listed'); assert.equal(Number(row.CHUM), 2);
  assert.ok(!call(sB, 14, { DID }).denied);
});
