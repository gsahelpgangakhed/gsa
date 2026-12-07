// Checks a question file before you upload it.
// Usage (from the project folder):  node scripts/check-mcq.js mcq-cet.json
const fs = require("fs");
const file = process.argv[2] || "mcq-cet.json";
let d;
try { d = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { console.log("NOT VALID JSON:", e.message); process.exit(1); }
if (!Array.isArray(d)) { console.log("The file must be a list [ ... ] of questions."); process.exit(1); }
const ok = { Biology: 0, Physics: 0, Chemistry: 0 }, other = {}, seen = new Set(), bad = [];
let dup = 0;
d.forEach((x, i) => {
  const n = i + 1;
  if (!x || typeof x.q !== "string" || !x.q.trim()) return bad.push(n + ": missing question text (q)");
  if (!Array.isArray(x.o) || x.o.length < 2 || x.o.length > 4) return bad.push(n + ": options (o) must be 2 to 4");
  if (!Number.isInteger(x.a) || x.a < 0 || x.a >= x.o.length) return bad.push(n + ": answer (a) must be the option position, starting at 0");
  const key = x.q + "|" + x.o.join("|");
  if (seen.has(key)) { dup++; return; }
  seen.add(key);
  if (x.s in ok) ok[x.s]++; else other[x.s] = (other[x.s] || 0) + 1;
});
console.log("File:", file, "(" + (fs.statSync(file).size / 1048576).toFixed(2) + " MB), entries:", d.length);
console.log("Usable questions:", ok);
if (dup) console.log("Duplicates (skipped by the site):", dup);
if (Object.keys(other).length) console.log("IGNORED subjects (spell exactly Biology, Physics, Chemistry):", other);
if (bad.length) { console.log("Problems (" + bad.length + "), first 20:"); bad.slice(0, 20).forEach(b => console.log(" -", b)); }
const need = { Biology: 50, Physics: 25, Chemistry: 25 };
Object.keys(need).forEach(k => { if (ok[k] < need[k]) console.log("Note: " + k + " has " + ok[k] + ", the mock needs " + need[k] + " per test (more is better: new questions every time)."); });
process.exit(bad.length ? 1 : 0);
