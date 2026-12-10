// A joiner's own copy of the dynasty file (2026-12-08).
// The shared DYNASTY.dynasty is the commissioner's: its DEID row names the commissioner's coach and team. A member who
// joined loads the file, compares DEID.TGID with the team the server reports for them (the restart check) and gives up
// with "Unable to continue the Online Dynasty at this time" when they differ. So each joiner is handed a copy of the
// current file with three things changed, the same three the hand-made copy of the 2026-11-04 console test carried:
//   DEID row 0      CCID, TGID = the joiner's coach and team
//   COCH[CCID]      CFUC = 1 (a user's coach)
//   TEAM[TGID]      NCID = the joiner's NCID
// Everything else is the commissioner's file, byte for byte in content. A .dynasty blob is zlib of a 4-byte FNV-1 hash
// (over the first 0x7e5000 bytes of the database) followed by the EA DB.
import { deflateSync } from 'node:zlib';
import { parseTdb, serializeTdb, verifyTdb } from '../../../packages/tdb/dist/index.js';
import { inflateCapped, DYNASTY_FILE_MAX_BYTES } from './team-package.mjs';

const HASHED = 0x7e5000;
export function fnv1(bytes, n = HASHED) {
  let h = 0x811c9dc5;
  for (let i = 0; i < n; i++) { h = Math.imul(h, 0x01000193) >>> 0; h = (h ^ (bytes[i] ?? 0)) >>> 0; }
  return h >>> 0;
}
const DB_MAGIC = (b, i) => b[i] === 0x44 && b[i + 1] === 0x42 && b[i + 2] === 0 && b[i + 3] === 8;
export function openDynastyBlob(blob) {
  const z = inflateCapped(blob, DYNASTY_FILE_MAX_BYTES, 'the dynasty file');
  let off = -1;
  for (let i = 0; i < Math.min(z.length - 4, 256); i++) if (DB_MAGIC(z, i)) { off = i; break; }
  if (off < 0) throw new Error('no EA DB header in the dynasty file');
  const db = new Uint8Array(z.buffer, z.byteOffset + off, z.length - off);
  return { prefix: new Uint8Array(z.buffer, z.byteOffset, off), db, file: parseTdb(db) };
}
const findRow = (t, col, v) => { for (let i = 0; i < t.recordCount; i++) if (Number(t.get(i, col)) === v) return i; return -1; };

// Whether each of these coaches has a COCH row in a dynasty file: [true, false, ...].
export function dynastyFileHasCoaches(blob, coaches) {
  const { file } = openDynastyBlob(blob);
  if (!file.hasTable('COCH')) return coaches.map(() => false);
  const t = file.table('COCH'); const have = new Set();
  for (let i = 0; i < t.recordCount; i++) have.add(Number(t.get(i, 'CCID')));
  return coaches.map((c) => have.has(Number(c)));
}

// What a dynasty file says about who it belongs to: { coach, team } from DEID, or null.
export function dynastyFileOwner(blob) {
  const { file } = openDynastyBlob(blob);
  if (!file.hasTable('DEID') || !file.table('DEID').recordCount) return null;
  const t = file.table('DEID');
  return { coach: Number(t.get(0, 'CCID')), team: Number(t.get(0, 'TGID')) };
}

// coachRow: column values for a coach the base file does not have yet (a coach the joiner created; sent by the
// console in its join update). Only columns the COCH table has are written.
// Returns { blob, changes } or throws; the base blob is not modified.
// contract: the CONT row (CNID) a created coach signed. The game's own "create a coach" (seen in the commissioner's
// uploads) removes the coach who held that job and gives the contract to the new coach; here the new coach's row is
// written over the old holder's row, which leaves the same set of coaches without moving any other row.
// owner: false leaves DEID alone: the same coach, contract and member ids written into the LEAGUE's file (the one the
// commissioner's console is handed), so a coach a joiner created exists for the console that advances the week.
export function buildJoinerDynastyFile(blob, { coach, team, ncId = 0, coachRow = null, contract = null, owner = true }) {
  coach = Number(coach); team = Number(team); ncId = Number(ncId) || 0;
  if (!Number.isInteger(team) || team <= 0 || team >= 1023) throw new Error(`joiner file: no team (${team})`);
  if (!Number.isInteger(coach) || coach < 0 || coach >= 65535) throw new Error(`joiner file: no coach (${coach})`);
  const o = openDynastyBlob(blob);
  if (o.prefix.length !== 4) throw new Error(`joiner file: a ${o.prefix.length}-byte prefix, not the 4-byte hash`);
  const f = o.file; const changes = [];
  for (const name of ['DEID', 'COCH', 'TEAM']) if (!f.hasTable(name)) throw new Error(`joiner file: the dynasty file has no ${name} table`);
  const deid = f.table('DEID'), coch = f.table('COCH'), tm = f.table('TEAM');
  if (!deid.recordCount) throw new Error('joiner file: DEID is empty');
  const ti = findRow(tm, 'TGID', team);
  if (ti < 0) throw new Error(`joiner file: team ${team} is not in TEAM`);
  let ci = findRow(coch, 'CCID', coach);
  if (ci < 0 && coachRow) {
    const names = new Set(coch.fields.map((x) => x.name));
    const vals = {}; for (const [k, v] of Object.entries(coachRow)) if (names.has(k)) vals[k] = v;
    vals.CCID = coach; vals.TGID = team; if (names.has('NCID')) vals.NCID = ncId;
    let slot = -1;
    if (contract != null) {
      if (!f.hasTable('CONT')) throw new Error('joiner file: the dynasty file has no CONT table');
      const cont = f.table('CONT'); const ki = findRow(cont, 'CNID', Number(contract));
      if (ki < 0) throw new Error(`joiner file: contract ${contract} is not in CONT`);
      if (Number(cont.get(ki, 'TGID')) !== team) throw new Error(`joiner file: contract ${contract} is with team ${cont.get(ki, 'TGID')}, not ${team}`);
      const old = Number(cont.get(ki, 'CCID')); slot = findRow(coch, 'CCID', old);
      vals.CNID = Number(contract); vals.COPS = Number(cont.get(ki, 'COPS'));
      cont.set(ki, 'CCID', coach);
      changes.push(`CONT ${contract}: coach ${old} -> ${coach}`);
    }
    if (slot >= 0) { for (const [k, v] of Object.entries(vals)) coch.set(slot, k, v); ci = slot; changes.push(`COCH: coach ${coach} takes the row of the coach who held the job`); }
    else {
      if (coch.recordCount >= coch.header.maxRecords) throw new Error('joiner file: COCH is full, the new coach does not fit');
      coch.appendRecord(vals); ci = findRow(coch, 'CCID', coach);
      changes.push(`COCH: coach ${coach} added`);
    }
  }
  if (ci < 0) throw new Error(`joiner file: coach ${coach} is not in COCH`);
  if (Number(coch.get(ci, 'TGID')) !== team) {
    if (!coachRow) throw new Error(`joiner file: coach ${coach} is at team ${coch.get(ci, 'TGID')}, not ${team}`);
    coch.set(ci, 'TGID', team);
  }
  const was = { coach: Number(deid.get(0, 'CCID')), team: Number(deid.get(0, 'TGID')) };
  if (owner) {
    deid.set(0, 'CCID', coach); deid.set(0, 'TGID', team);
    changes.push(`DEID: coach ${was.coach} -> ${coach}, team ${was.team} -> ${team}`);
  }
  if (Number(coch.get(ci, 'CFUC')) !== 1) { coch.set(ci, 'CFUC', 1); changes.push(`COCH ${coach}: CFUC 1`); }
  // The coach carries the member's NCID like the team does (the commissioner's own coach row has theirs). Seen in game
  // 2026-12-08: with the real member maps a joiner whose coach row said NCID 0 was sent back with "the commissioner
  // has made changes"; with it set they are inside as their own team.
  if (coch.fields.some((x) => x.name === 'NCID') && Number(coch.get(ci, 'NCID')) !== ncId) { changes.push(`COCH ${coach}: NCID ${coch.get(ci, 'NCID')} -> ${ncId}`); coch.set(ci, 'NCID', ncId); }
  if (Number(tm.get(ti, 'NCID')) !== ncId) { changes.push(`TEAM ${team}: NCID ${tm.get(ti, 'NCID')} -> ${ncId}`); tm.set(ti, 'NCID', ncId); }
  const db = serializeTdb(f, { padTo: o.db.length });
  const problems = verifyTdb(db, f);
  if (problems.length) throw new Error(`joiner file does not verify: ${JSON.stringify(problems.slice(0, 2))}`);
  if (db.length !== o.db.length) throw new Error(`joiner file: the database changed size (${o.db.length} -> ${db.length})`);
  const out = new Uint8Array(4 + db.length);
  new DataView(out.buffer).setUint32(0, fnv1(db), false);
  out.set(db, 4);
  const packed = new Uint8Array(deflateSync(out, { level: 6 }));
  // read it back the way the console will
  const back = openDynastyBlob(packed);
  if (new DataView(back.prefix.buffer, back.prefix.byteOffset, 4).getUint32(0, false) !== fnv1(back.db)) throw new Error('joiner file: prefix hash mismatch after re-read');
  const bd = back.file.table('DEID');
  const want = owner ? { coach, team } : was;
  if (Number(bd.get(0, 'CCID')) !== want.coach || Number(bd.get(0, 'TGID')) !== want.team) throw new Error('joiner file: DEID did not read back');
  return { blob: packed, changes };
}

// A console's .userdepth upload (LeagueStorage "<persona>;<DID>;0;0.userdepth", sent with every team update): plain XML
// <OnlineDynastyDepthChart><team id="T"><player id="PGID" position="POS" depth="D"/>...</team></OnlineDynastyDepthChart>,
// one row per depth-chart slot the console holds. Returns { team, slots: [{ pgid, pos, depth }] } or null.
export function parseUserDepth(bytes, { maxSlots = 400 } = {}) {
  if (!bytes) return null;
  const text = Buffer.from(bytes).toString('latin1');
  if (!text.startsWith('<OnlineDynastyDepthChart>')) return null;
  const teams = [...text.matchAll(/<team id="(\d{1,4})">/g)];
  if (teams.length !== 1) return null;
  const slots = [];
  for (const m of text.matchAll(/<player id="(\d{1,6})" position="(\d{1,3})" depth="(\d{1,3})"\s*\/>/g)) {
    if (slots.length >= maxSlots) break;
    slots.push({ pgid: Number(m[1]), pos: Number(m[2]), depth: Number(m[3]) });
  }
  return { team: Number(teams[0][1]), slots };
}

// The LEAGUE's file (the one the commissioner's console is handed and advances) with what only the joiners' consoles
// knew (FCS online round 2026-12-09, C8): the advance kept a joiner's recruiting board and coach but not their depth
// chart, and a team joined with a coach already in the file stayed a CPU team there (TEAM.NCID 0).
//  - each joiner's team and coach marked as a user's: TEAM.NCID and COCH.NCID = the member's NCID, COCH.CFUC 1
//    (what buildJoinerDynastyFile writes for a coach the joiner created); a coach not in the file, or at another
//    team, is left alone and reported;
//  - each joiner's latest depth chart (parseUserDepth) written slot by slot into DCHT the way the site's depth page
//    does (bridge/src/dynasty-patch.ts applyDepth): only slots DCHT has, only players on that team in this file.
// members: [{ team, coach, ncId, depth: { team, slots } | null, who }]. dryRun: only count what would change.
// Returns { changes, blob } with blob null when nothing changes (or on a dry run). The base blob is not modified.
export function applyMemberEdits(blob, members, { dryRun = false } = {}) {
  const o = openDynastyBlob(blob);
  if (o.prefix.length !== 4) throw new Error(`member edits: a ${o.prefix.length}-byte prefix, not the 4-byte hash`);
  const f = o.file;
  for (const name of ['COCH', 'TEAM', 'DCHT', 'PLAY']) if (!f.hasTable(name)) throw new Error(`member edits: the dynasty file has no ${name} table`);
  const coch = f.table('COCH'), tm = f.table('TEAM'), dcht = f.table('DCHT'), play = f.table('PLAY');
  const hasCoachNcid = coch.fields.some((x) => x.name === 'NCID');
  const changes = [], notes = [];
  let slots = null; // "tgid:pos:depth" -> DCHT row
  for (const mb of members) {
    const team = Number(mb.team), coach = Number(mb.coach), ncId = Number(mb.ncId) || 0, who = mb.who ?? `team ${team}`;
    if (!Number.isInteger(team) || team <= 0 || team >= 1023) continue;
    const ti = findRow(tm, 'TGID', team);
    if (ti < 0) { notes.push(`${who}: team ${team} is not in TEAM`); continue; }
    const ci = Number.isInteger(coach) && coach > 0 && coach < 65535 ? findRow(coch, 'CCID', coach) : -1;
    if (ci < 0) notes.push(`${who}: coach ${coach} is not in this file (left alone)`);
    else if (Number(coch.get(ci, 'TGID')) !== team) notes.push(`${who}: coach ${coach} is at team ${coch.get(ci, 'TGID')}, not ${team} (left alone)`);
    else if (ncId) {
      if (Number(coch.get(ci, 'CFUC')) !== 1) { coch.set(ci, 'CFUC', 1); changes.push(`COCH ${coach}: CFUC 1`); }
      if (hasCoachNcid && Number(coch.get(ci, 'NCID')) !== ncId) { changes.push(`COCH ${coach}: NCID ${coch.get(ci, 'NCID')} -> ${ncId}`); coch.set(ci, 'NCID', ncId); }
      if (Number(tm.get(ti, 'NCID')) !== ncId) { changes.push(`TEAM ${team}: NCID ${tm.get(ti, 'NCID')} -> ${ncId}`); tm.set(ti, 'NCID', ncId); }
    }
    const dep = mb.depth;
    if (!dep || Number(dep.team) !== team || !Array.isArray(dep.slots) || !dep.slots.length) continue;
    if (!slots) { slots = new Map(); for (let i = 0; i < dcht.recordCount; i++) slots.set(`${dcht.get(i, 'TGID')}:${dcht.get(i, 'PPOS')}:${dcht.get(i, 'ddep')}`, i); }
    const roster = new Set(); for (let i = 0; i < play.recordCount; i++) if (Number(play.get(i, 'TGID')) === team) roster.add(Number(play.get(i, 'PGID')));
    let set = 0, missing = 0, strangers = 0;
    for (const s of dep.slots) {
      if (!roster.has(Number(s.pgid))) { strangers++; continue; }
      const row = slots.get(`${team}:${s.pos}:${s.depth}`); if (row === undefined) { missing++; continue; }
      if (Number(dcht.get(row, 'PGID')) !== Number(s.pgid)) { dcht.set(row, 'PGID', Number(s.pgid)); set++; }
    }
    if (set) changes.push(`team ${team} depth chart from ${who}: ${set} slot(s) changed${missing ? `, ${missing} not in DCHT` : ''}${strangers ? `, ${strangers} player(s) not on the team left out` : ''}`);
    else if (missing || strangers) notes.push(`${who}: depth chart unchanged (${missing} slot(s) not in DCHT, ${strangers} player(s) not on the team)`);
  }
  if (dryRun || !changes.length) return { changes, notes, blob: null };
  const db = serializeTdb(f, { padTo: o.db.length });
  const problems = verifyTdb(db, f);
  if (problems.length) throw new Error(`member edits: the file does not verify: ${JSON.stringify(problems.slice(0, 2))}`);
  if (db.length !== o.db.length) throw new Error(`member edits: the database changed size (${o.db.length} -> ${db.length})`);
  const out = new Uint8Array(4 + db.length);
  new DataView(out.buffer).setUint32(0, fnv1(db), false);
  out.set(db, 4);
  const packed = new Uint8Array(deflateSync(out, { level: 6 }));
  const back = openDynastyBlob(packed); // read back the way the console will
  if (new DataView(back.prefix.buffer, back.prefix.byteOffset, 4).getUint32(0, false) !== fnv1(back.db)) throw new Error('member edits: prefix hash mismatch after re-read');
  if (applyMemberEdits(packed, members, { dryRun: true }).changes.length) throw new Error('member edits: the written file does not read back as edited');
  return { changes, notes, blob: packed };
}
