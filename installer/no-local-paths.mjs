// Stops a build or a release when a file that ships still carries this PC's folder names or user name. A Node single
// executable keeps the name its main script had in sea-config.json and prints it in error traces, so an absolute
// "main" put C:\Users\<name>\OneDrive\Desktop\... into every copy of FCS-online.exe up to v1.0.5.
// Looked for, ignoring case, as ASCII and as UTF-16LE (Windows resources and .NET strings are UTF-16):
//   - this PC's home folder (os.homedir()), written with \, / or \\ between the folders
//   - the user name (os.userInfo().username); a name under 5 letters only as a folder (\name\, /name/), since a short
//     name turns up inside ordinary words
//   - C:\Users\ (also C:/Users/ and C:\\Users\\)
//   - OneDrive\ and OneDrive/ (a bare "OneDrive" is fine: the installers look in <home>\OneDrive\Desktop at run time
//     through path.join(home, 'OneDrive', 'Desktop'))
// build.mjs, build-wizard.mjs, build-phoenix.mjs and build-phoenix-wizard.mjs run it on the exe they make; release.mjs
// runs it on every file before it is uploaded.
//   node installer/no-local-paths.mjs <file> [<file> ...]   lists what it finds; exit code 1 when anything is found
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const userName = () => { try { return os.userInfo().username; } catch { return process.env.USERNAME ?? process.env.USER ?? ''; } };
// a path as written with \, with / and with \\ (a JSON or JS string)
const spellings = (p) => { const b = p.replaceAll('/', '\\'); return [b, b.replaceAll('\\', '/'), b.replaceAll('\\', '\\\\')]; };

// the strings that must not be in a shipped file, lower case
export function localPathNeedles({ home = os.homedir(), user = userName() } = {}) {
  const words = ['c:\\users\\', 'onedrive\\'];
  if (home) words.push(home);
  if (user && user.length >= 5) words.push(user); else if (user) words.push(`\\${user}\\`);
  return [...new Set(words.flatMap(spellings).map((w) => w.toLowerCase()))].filter((w) => w.length >= 3);
}

const LOWER = new Uint8Array(256).map((_, i) => (i >= 65 && i <= 90 ? i + 32 : i));
const printable = (s) => s.replace(/[^\x20-\x7e]/g, '.');

// every place a needle occurs in the file: { needle, encoding, offset, context }
export function findLocalPaths(file, needles = localPathNeedles(), { max = 20 } = {}) {
  const pats = needles.flatMap((n) => [{ needle: n, encoding: 'ascii', bytes: Buffer.from(n, 'latin1') }, { needle: n, encoding: 'utf16le', bytes: Buffer.from(n, 'utf16le') }]);
  const keep = Math.max(...pats.map((p) => p.bytes.length)) + 160;
  const CHUNK = 16 << 20, raw = Buffer.alloc(CHUNK + keep), low = Buffer.alloc(CHUNK + keep), hits = [];
  const fd = fs.openSync(file, 'r');
  try {
    let carry = 0, pos = 0;
    for (let n; (n = fs.readSync(fd, raw, carry, CHUNK, pos)) > 0; pos += n) {
      const len = carry + n, base = pos - carry;
      for (let i = carry; i < len; i++) low[i] = LOWER[raw[i]];
      const view = low.subarray(0, len);
      for (const p of pats) {
        for (let at = view.indexOf(p.bytes); at !== -1; at = view.indexOf(p.bytes, at + 1)) {
          if (at + p.bytes.length <= carry) continue; // found in the previous chunk already
          const around = raw.subarray(Math.max(0, at - 40), Math.min(len, at + p.bytes.length + 80));
          hits.push({ needle: p.needle, encoding: p.encoding, offset: base + at, context: printable(p.encoding === 'utf16le' ? around.toString('utf16le') : around.toString('latin1')) });
          if (hits.length >= max) return hits;
        }
      }
      carry = Math.min(keep, len);
      raw.copy(raw, 0, len - carry, len); low.copy(low, 0, len - carry, len);
    }
  } finally { fs.closeSync(fd); }
  return hits;
}

// throws when any of the files carries one of the needles
export function assertNoLocalPaths(files, needles = localPathNeedles()) {
  const bad = [];
  for (const f of files) for (const h of findLocalPaths(f, needles)) bad.push(`${path.basename(f)} @${h.offset} (${h.encoding} "${h.needle}"): ${h.context}`);
  if (bad.length) throw new Error(`this PC's folder or user names are inside a file that ships; nothing was published:\n  ${bad.join('\n  ')}`);
  console.log(`no local paths: ${files.map((f) => path.basename(f)).join(', ')}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('usage: node installer/no-local-paths.mjs <file> [<file> ...]'); process.exit(2); }
  let found = 0;
  for (const f of files) {
    const hits = findLocalPaths(path.resolve(f));
    console.log(`${hits.length ? 'FOUND' : 'clean'}  ${f}`);
    for (const h of hits) console.log(`  @${h.offset} ${h.encoding} "${h.needle}": ${h.context}`);
    found += hits.length;
  }
  process.exit(found ? 1 : 0);
}
